import { ForbiddenException, HttpException, Inject, Injectable } from '@nestjs/common';
import {
  biometries,
  type Db,
  farmSync,
  farms,
  feedings,
  harvests,
  heldOps,
  transfers,
  memberships,
  waterExchanges,
  pondNotes,
  farmDayClosures,
  mortalities,
  nextSyncSeq,
  pgConstraint,
  pgErrorCode,
  pgErrorMessage,
  pondCycles,
  survivalEstimates,
  sessions,
  syncOps,
  type Tx,
  waterReadings,
  withUser,
} from '@abziyar/db';
import {
  type Change,
  CLOCK_GRACE_MS,
  ENTITIES,
  type Entity,
  MAX_CHANGES_PER_PULL,
  type OpResult,
  parseOpData,
  PROTOCOL_VERSION,
  protocolSupported,
  type PullResponse,
  type PushRequest,
  type PushResponse,
  type RejectReason,
  type SyncOp,
} from '@abziyar/sync';
import { and, asc, eq, gt, isNull, sql } from 'drizzle-orm';
import { DB } from '../db/db.module';

export const TABLES = {
  pond_cycles: pondCycles,
  water_readings: waterReadings,
  feedings,
  water_exchanges: waterExchanges,
  pond_notes: pondNotes,
  mortalities,
  biometries,
  survival_estimates: survivalEstimates,
  harvests,
  transfers,
} as const;
type SyncTable = (typeof TABLES)[Entity];

/** Thrown inside an op's savepoint to undo it (including its change number). */
class OpOutcome extends Error {
  constructor(readonly result: OpResult) {
    super(result.status);
  }
}

/** Maps a database refusal to the reason the phone shows. */
function reasonFor(e: unknown): RejectReason | null {
  const code = pgErrorCode(e);
  const msg = pgErrorMessage(e);
  if (code === '42501') return 'not_allowed';
  if (code === '22023' && (msg === 'before_stocking' || msg === 'cycle_closed')) return msg;
  if (code === '23503') return 'unknown_pond_or_cycle';
  if (code === '23514') return 'invalid_data';
  if (code === '23505')
    return pgConstraint(e)?.endsWith('_pkey') ? 'already_exists' : pgConstraint(e) === 'pond_cycles_open_uq' ? 'cycle_open' : 'duplicate_slot';
  return null;
}

@Injectable()
export class SyncService {
  constructor(@Inject(DB) private readonly db: Db) {}

  async push(userId: string, req: PushRequest, sessionId?: string): Promise<PushResponse> {
    this.checkProtocol(req.protocol);
    const response = await withUser(this.db, userId, async (tx) => {
      const held = await this.revokedEpoch(tx, req.farmId);
      if (held) return { protocol: PROTOCOL_VERSION, epoch: held, results: await this.hold(tx, req) };
      const { epoch } = await this.epoch(tx, req.farmId);
      const role = await this.role(tx, userId, req.farmId);
      // Serialize retries before reading their receipts, including concurrent requests.
      await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${req.farmId}, 0))`);
      const results: OpResult[] = [];
      for (const op of req.ops) results.push(await this.apply(tx, userId, role, req.farmId, op));
      return { protocol: PROTOCOL_VERSION, epoch, results };
    });
    if (sessionId && req.queued != null)
      await this.db.update(sessions).set({ queued: req.queued, queuedAt: new Date(), ...(req.appVersion ? { appVersion: req.appVersion } : {}) })
        .where(and(eq(sessions.id, sessionId), eq(sessions.userId, userId)));
    return response;
  }

  async pull(
    userId: string,
    protocol: number,
    farmId: string,
    after: number,
    epoch: string | undefined,
    limit: number,
  ): Promise<PullResponse> {
    this.checkProtocol(protocol);
    const take = Math.min(Math.max(limit, 1), MAX_CHANGES_PER_PULL);
    return withUser(
      this.db,
      userId,
      async (tx) => {
        const { epoch: serverEpoch, seq } = await this.epoch(tx, farmId);
        // A cursor past the farm's last change means the server went back to a
        // backup without a new epoch: the phone must start over all the same.
        const epochChanged = (epoch !== undefined && epoch !== serverEpoch) || after > seq;
        const from = epochChanged ? 0 : after;
        // Each table gives its first take+1 changes after the cursor; the
        // smallest take of their union are the farm's next changes.
        const all: Change[] = [];
        for (const entity of ENTITIES) {
          const t = TABLES[entity] as SyncTable;
          const rows = await tx
            .select()
            .from(t)
            .where(and(eq(t.farmId, farmId), gt(t.seq, from)))
            .orderBy(asc(t.seq))
            .limit(take + 1);
          for (const r of rows) all.push({ entity, seq: r.seq, record: r as Record<string, unknown> });
        }
        all.sort((a, b) => a.seq - b.seq);
        const changes = all.slice(0, take);
        return {
          protocol: PROTOCOL_VERSION,
          epoch: serverEpoch,
          epochChanged,
          changes,
          next: changes.at(-1)?.seq ?? from,
          hasMore: all.length > take,
        };
      },
      { snapshot: true },
    );
  }

  private checkProtocol(version: number) {
    if (!protocolSupported(version)) {
      throw new HttpException({ code: 'update_required', protocol: PROTOCOL_VERSION }, 426);
    }
  }

  /** The farm's epoch and last change number; also proves the user is a member (RLS hides other farms). */
  private async epoch(tx: Tx, farmId: string): Promise<{ epoch: string; seq: number }> {
    const [s] = await tx.select({ epoch: farmSync.epoch, seq: farmSync.seq }).from(farmSync).where(eq(farmSync.farmId, farmId));
    if (!s) throw new ForbiddenException({ code: 'not_a_member' });
    return s;
  }

  /** The farm's epoch when this user's access to it was revoked; null for members and strangers. */
  private async revokedEpoch(tx: Tx, farmId: string): Promise<string | null> {
    const res = await tx.execute<{ epoch: string | null }>(sql`select app.revoked_farm_epoch(${farmId}) as epoch`);
    return res.rows[0]?.epoch ?? null;
  }

  /**
   * Board م۶ and the offline decision of 27 Oct: what a phone still sends after its user was revoked is received but
   * changes nothing until the owner approves it. Only new records are kept; an edit was never the expert's to make.
   */
  private async hold(tx: Tx, req: PushRequest): Promise<OpResult[]> {
    const results: OpResult[] = [];
    for (const op of req.ops) {
      const data = op.kind === 'create' ? parseOpData(op) : null;
      if (op.kind !== 'create') results.push({ opId: op.opId, status: 'rejected', reason: 'not_allowed' });
      else if (!data) results.push({ opId: op.opId, status: 'rejected', reason: 'invalid_data' });
      else {
        const res = await tx.execute<{ status: string }>(
          sql`select app.hold_op(${req.farmId}, ${op.opId}, ${op.entity}, ${op.recordId}, ${JSON.stringify(data)}::jsonb, ${op.occurredAt}) as status`,
        );
        const status = res.rows[0]?.status;
        results.push(
          status === 'mismatch'
            ? { opId: op.opId, status: 'rejected', reason: 'invalid_data' }
            : { opId: op.opId, status: 'held', ...(status === 'repeat' && { repeated: true }) },
        );
      }
    }
    return results;
  }

  /**
   * The owner approves a held record (م۶): it is checked as the expert's own entry would have been, then written under
   * the expert's name with the farm's next change number. Returns why it could not be written, if so.
   */
  async approveHeld(ownerId: string, farmId: string, held: { userId: string; opId: string }): Promise<RejectReason | 'gone' | null> {
    return withUser(this.db, ownerId, async (tx) => {
      await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${farmId}, 0))`);
      try {
        return await tx.transaction(async (sp) => {
          const [row] = await sp.update(heldOps)
            .set({ decision: 'approved', decidedBy: ownerId, decidedAt: new Date() })
            .where(and(eq(heldOps.farmId, farmId), eq(heldOps.userId, held.userId), eq(heldOps.opId, held.opId), isNull(heldOps.decision)))
            .returning();
          if (!row) return 'gone' as const;
          const op = { opId: row.opId, kind: 'create', entity: row.entity, recordId: row.recordId, occurredAt: row.occurredAt.toISOString(), data: row.data } as SyncOp;
          const data = parseOpData(op);
          if (!data) throw new OpOutcome({ opId: op.opId, status: 'rejected', reason: 'invalid_data' });
          if (typeof data.roundId === 'string') {
            const reason = await this.roundProblem(sp, row.userId, farmId, op, data);
            if (reason) throw new OpOutcome({ opId: op.opId, status: 'rejected', reason });
          }
          const r = await this.write(sp, 'owner', farmId, op, { ...data, createdBy: row.userId });
          if (r.status !== 'applied') throw new OpOutcome(r);
          return null;
        });
      } catch (e) {
        if (e instanceof OpOutcome) return e.result.status === 'rejected' ? e.result.reason : 'invalid_data';
        const reason = reasonFor(e);
        if (!reason) throw e;
        return reason;
      }
    });
  }

  /** Board م۸-۲: an owner's correction, applied like a pushed update but inside the caller's transaction. */
  async applyIn(tx: Tx, userId: string, farmId: string, op: SyncOp): Promise<OpResult> {
    return this.apply(tx, userId, await this.role(tx, userId, farmId), farmId, op);
  }

  private async role(tx: Tx, userId: string, farmId: string) {
    const [m] = await tx
      .select({ role: memberships.role })
      .from(memberships)
      .where(and(eq(memberships.farmId, farmId), eq(memberships.userId, userId), isNull(memberships.revokedAt)));
    return m?.role ?? null;
  }

  private async apply(tx: Tx, userId: string, role: string | null, farmId: string, op: SyncOp): Promise<OpResult> {
    // The same op sent again (the phone missed our answer) gets the same answer.
    const [seen] = await tx.select().from(syncOps).where(and(eq(syncOps.farmId, farmId), eq(syncOps.userId, userId), eq(syncOps.opId, op.opId)));
    if (seen) {
      if (seen.entity !== op.entity || seen.kind !== op.kind || seen.recordId !== op.recordId) {
        return { opId: op.opId, status: 'rejected', reason: 'invalid_data' };
      }
      return { ...this.stored(seen), repeated: true };
    }

    let result: OpResult;
    const data = parseOpData(op);
    if (!data) {
      result = { opId: op.opId, status: 'rejected', reason: 'invalid_data' };
    } else if (typeof data.submittedAt === 'string' && Date.parse(op.occurredAt) > Date.parse(data.submittedAt)) {
      result = { opId: op.opId, status: 'rejected', reason: 'after_submission' };
    } else {
      try {
        result = await tx.transaction(async (sp) => {
          if (role !== 'owner' && op.kind === 'create' && typeof data.localDate === 'string') {
            const [closed] = await sp.select().from(farmDayClosures).where(and(eq(farmDayClosures.farmId,farmId), eq(farmDayClosures.day,data.localDate)));
            if (closed && !(closed.closedBy===userId && closed.pendingIds.includes(op.opId))) {
              // An offline phone may deliver a previously persisted operation after another device closes the day.
              const idTime = op.opId[14] === '7' ? Number.parseInt(op.opId.replaceAll('-','').slice(0,12),16) : Infinity;
              const recorded = typeof data.submittedAt === 'string' ? Date.parse(data.submittedAt) : Date.parse(op.occurredAt);
              if (Math.max(idTime,recorded) > closed.closedAt.getTime()) throw new OpOutcome({opId:op.opId,status:'rejected',reason:'day_closed'});
            }
          }
          if (typeof data.roundId === 'string' && op.kind === 'create') {
            const reason = await this.roundProblem(sp, userId, farmId, op, data);
            if (reason) throw new OpOutcome({ opId: op.opId, status: 'rejected', reason });
          }
          const r = await this.write(sp, role, farmId, op, data);
          if (r.status !== 'applied') throw new OpOutcome(r); // undo the change number
          return r;
        });
      } catch (e) {
        if (e instanceof OpOutcome) result = e.result;
        else {
          const reason = reasonFor(e);
          if (!reason) throw e;
          result = { opId: op.opId, status: 'rejected', reason };
        }
      }
    }
    await tx.insert(syncOps).values({
      opId: op.opId,
      farmId,
      userId,
      entity: op.entity,
      recordId: op.recordId,
      kind: op.kind,
      // A member's op is applied, rejected or in conflict; «held» is only answered to a revoked user (hold()).
      status: result.status as Exclude<OpResult['status'], 'held'>,
      reason: result.status === 'rejected' ? result.reason : null,
      seq: result.status === 'applied' ? result.seq : null,
      version: result.status === 'applied' ? result.version : result.status === 'conflict' ? result.currentVersion : null,
      baseVersion: op.kind === 'create' ? null : op.baseVersion,
      proposed: result.status === 'conflict' ? (data ?? {}) : null,
    });
    return result;
  }

  private async roundProblem(tx: Tx, user: string, farm: string, op: SyncOp, data: Record<string, unknown>): Promise<RejectReason | null> {
    const submitted = Date.parse(String(data.submittedAt));
    const occurred = Date.parse(op.occurredAt);
    if (!Number.isFinite(submitted) || !Number.isFinite(occurred)) return 'invalid_data';
    if (submitted > Date.now() + CLOCK_GRACE_MS) return 'clock_ahead';
    const [settings] = await tx.select({ zone: farms.timeZone }).from(farms).where(eq(farms.id, farm));
    if (!settings || new Intl.DateTimeFormat('sv-SE', {timeZone:settings.zone}).format(occurred) !== data.localDate) return 'invalid_data';
    const [first] = await tx.select({ owner:waterReadings.createdBy, day:waterReadings.localDate,
      slot:waterReadings.slot, submitted:waterReadings.submittedAt }).from(waterReadings)
      .where(and(eq(waterReadings.farmId, farm), eq(waterReadings.roundId, String(data.roundId)))).limit(1);
    if (first && (first.owner !== user || first.day !== data.localDate || first.slot !== data.slot ||
        Date.parse(first.submitted!) !== submitted)) return 'round_mismatch';
    return null;
  }

  private async write(
    tx: Tx,
    role: string | null,
    farmId: string,
    op: SyncOp,
    data: Record<string, unknown>,
  ): Promise<OpResult> {
    const t = TABLES[op.entity] as SyncTable;
    if (op.kind === 'create') {
      const seq = await nextSyncSeq(tx, farmId);
      await tx.insert(t).values({ ...data, id: op.recordId, farmId, seq, occurredAt: new Date(op.occurredAt) } as never);
      return { opId: op.opId, status: 'applied', seq, version: 1 };
    }

    const [cur] = await tx
      .select({ version: t.version, deletedAt: t.deletedAt })
      .from(t)
      .where(and(eq(t.id, op.recordId), eq(t.farmId, farmId)));
    if (!cur || cur.deletedAt) return { opId: op.opId, status: 'rejected', reason: 'not_found' };
    if (role !== 'owner') return { opId: op.opId, status: 'rejected', reason: 'not_allowed' };
    // Edited elsewhere since the phone saw it: keep both, never overwrite silently.
    if (cur.version !== op.baseVersion) return { opId: op.opId, status: 'conflict', currentVersion: cur.version };

    const seq = await nextSyncSeq(tx, farmId);
    const now = new Date();
    const set = op.kind === 'delete' ? { deletedAt: now } : data;
    const updated = await tx
      .update(t)
      .set({ ...set, version: cur.version + 1, seq, updatedAt: now } as never)
      .where(and(eq(t.id, op.recordId), eq(t.version, op.baseVersion)))
      .returning({ version: t.version });
    // The owner's update policy hides records past the edit window.
    if (updated.length === 0) return { opId: op.opId, status: 'rejected', reason: 'edit_window_passed' };
    return { opId: op.opId, status: 'applied', seq, version: updated[0]!.version };
  }

  private stored(s: typeof syncOps.$inferSelect): OpResult {
    if (s.status === 'applied') return { opId: s.opId, status: 'applied', seq: s.seq ?? 0, version: s.version ?? 1 };
    if (s.status === 'conflict') return { opId: s.opId, status: 'conflict', currentVersion: s.version ?? 1 };
    return { opId: s.opId, status: 'rejected', reason: (s.reason ?? 'invalid_data') as RejectReason };
  }
}
