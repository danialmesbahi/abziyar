import { ForbiddenException, HttpException, Inject, Injectable } from '@nestjs/common';
import {
  biometries,
  type Db,
  farmSync,
  farms,
  feedings,
  memberships,
  waterExchanges,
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

const TABLES = {
  pond_cycles: pondCycles,
  water_readings: waterReadings,
  feedings,
  water_exchanges: waterExchanges,
  mortalities,
  biometries,
  survival_estimates: survivalEstimates,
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
  if (code === '23505') return pgConstraint(e)?.endsWith('_pkey') ? 'already_exists' : 'duplicate_slot';
  return null;
}

@Injectable()
export class SyncService {
  constructor(@Inject(DB) private readonly db: Db) {}

  async push(userId: string, req: PushRequest, sessionId?: string): Promise<PushResponse> {
    this.checkProtocol(req.protocol);
    const response = await withUser(this.db, userId, async (tx) => {
      const epoch = await this.epoch(tx, req.farmId);
      const role = await this.role(tx, userId, req.farmId);
      // Serialize retries before reading their receipts, including concurrent requests.
      await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${req.farmId}, 0))`);
      const results: OpResult[] = [];
      for (const op of req.ops) results.push(await this.apply(tx, userId, role, req.farmId, op));
      return { protocol: PROTOCOL_VERSION, epoch, results };
    });
    if (sessionId && req.queued != null)
      await this.db.update(sessions).set({ queued: req.queued, queuedAt: new Date() })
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
        const serverEpoch = await this.epoch(tx, farmId);
        const epochChanged = epoch !== undefined && epoch !== serverEpoch;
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

  /** The farm's epoch; also proves the user is a member (RLS hides other farms). */
  private async epoch(tx: Tx, farmId: string): Promise<string> {
    const [s] = await tx.select({ epoch: farmSync.epoch }).from(farmSync).where(eq(farmSync.farmId, farmId));
    if (!s) throw new ForbiddenException({ code: 'not_a_member' });
    return s.epoch;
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
      status: result.status,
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
    if (!Number.isFinite(submitted) || !Number.isFinite(occurred) || submitted > Date.now()) return 'invalid_data';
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
