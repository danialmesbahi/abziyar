import {
  type Change,
  MAX_CHANGES_PER_PULL,
  MAX_OPS_PER_PUSH,
  type OpResult,
  PROTOCOL_VERSION,
  type PullResponse,
  type PushRequest,
  type PushResponse,
  type SyncOp,
} from './protocol';

/**
 * The phone side of sync, independent of where the phone keeps its data.
 * apps/mobile implements LocalStore on SQLite; tests use MemoryStore.
 */

export type OutboxStatus = 'pending' | 'applied' | 'rejected' | 'conflict' | 'held';

export interface LocalStore {
  /** Ops still waiting for the server, oldest first. */
  pending(farmId: string, limit: number): Promise<SyncOp[]>;
  /** Stores the server's answer for each op. Rejected and conflicting ops stay, with their reason. */
  saveResults(farmId: string, results: OpResult[]): Promise<void>;
  /** Applies pulled changes and moves the cursor, in one local transaction. */
  applyChanges(farmId: string, changes: Change[], next: number, epoch: string): Promise<void>;
  cursor(farmId: string): Promise<{ after: number; epoch: string | null }>;
  /**
   * The server was restored from backup: forget the cursor, send applied ops
   * again (the server may have lost them; it answers repeats safely) and pull
   * everything from the start.
   */
  restart(farmId: string, epoch: string): Promise<void>;
  /** «همگام‌سازی موفق»: the queue was emptied and every change was received. */
  markSynced(farmId: string, at: Date): Promise<void>;
}

export interface Transport {
  push(req: PushRequest): Promise<PushResponse>;
  pull(q: { protocol: number; farmId: string; after: number; epoch?: string; limit?: number }): Promise<PullResponse>;
}

export type SyncReport = {
  applied: number;
  rejected: number;
  conflicts: number;
  /** Delivered after access was revoked; waiting for the owner (م۶). */
  held: number;
  received: number;
  /** True only when nothing is left to send and nothing left to receive. */
  complete: boolean;
};

/** One sync of one farm: send the queue, then receive until up to date. */
export async function syncFarm(farmId: string, store: LocalStore, transport: Transport, now = () => new Date()): Promise<SyncReport> {
  const report: SyncReport = { applied: 0, rejected: 0, conflicts: 0, held: 0, received: 0, complete: false };
  let restarted = false;

  const restartOnce = async (epoch: string) => {
    if (restarted) throw new Error('epoch changed twice in one sync');
    restarted = true;
    await store.restart(farmId, epoch);
  };

  for (let pass = 0; pass < 2; pass++) {
    // 1. Send.
    let epochMoved = false;
    for (;;) {
      const ops = await store.pending(farmId, MAX_OPS_PER_PUSH);
      if (ops.length === 0) break;
      const res = await transport.push({ protocol: PROTOCOL_VERSION, farmId, ops });
      const answered = new Set(res.results.map((r) => r.opId));
      if (!ops.every((o) => answered.has(o.opId))) throw new Error('server did not answer every op');
      const { epoch: known, after } = await store.cursor(farmId);
      await store.saveResults(farmId, res.results);
      for (const r of res.results) {
        if (r.status === 'applied') report.applied++;
        else if (r.status === 'rejected') report.rejected++;
        else if (r.status === 'conflict') report.conflicts++;
        else report.held++;
      }
      // A new change numbered at or below our cursor: the server went back to a
      // backup without a new epoch, so changes we already pulled are gone there.
      const behind = res.results.some((r) => r.status === 'applied' && !r.repeated && r.seq <= after);
      if ((known !== null && res.epoch !== known) || behind) {
        await restartOnce(res.epoch);
        epochMoved = true;
        break;
      }
    }
    if (epochMoved) continue;

    // 2. Receive.
    for (;;) {
      const { after, epoch } = await store.cursor(farmId);
      const res = await transport.pull({
        protocol: PROTOCOL_VERSION,
        farmId,
        after,
        ...(epoch ? { epoch } : {}),
        limit: MAX_CHANGES_PER_PULL,
      });
      if (res.epochChanged) {
        await restartOnce(res.epoch);
        epochMoved = true;
        break;
      }
      await store.applyChanges(farmId, res.changes, res.next, res.epoch);
      report.received += res.changes.length;
      if (!res.hasMore) break;
    }
    if (epochMoved) continue;

    const left = await store.pending(farmId, 1);
    if (left.length === 0) {
      report.complete = true;
      await store.markSynced(farmId, now());
    }
    return report;
  }
  return report;
}

// ---------------------------------------------------------------------------
// In-memory store: the reference implementation, used by tests.
// ---------------------------------------------------------------------------

export type LocalRecord = Record<string, unknown> & { id: string; version: number };

type Entry = { farmId: string; op: SyncOp; status: OutboxStatus; result?: OpResult };

export class MemoryStore implements LocalStore {
  readonly outbox: Entry[] = [];
  /** entity → id → record, as the server last sent it (or as written locally before sync). */
  readonly records = new Map<string, Map<string, LocalRecord>>();
  readonly state = new Map<string, { after: number; epoch: string | null; syncedAt: Date | null }>();

  /** Records locally and queues the op, as one step (the phone does this in one SQLite transaction). */
  enqueue(farmId: string, op: SyncOp, local?: LocalRecord) {
    if (local) this.table(op.entity).set(local.id, local);
    this.outbox.push({ farmId, op, status: 'pending' });
  }

  table(entity: string) {
    let t = this.records.get(entity);
    if (!t) this.records.set(entity, (t = new Map()));
    return t;
  }

  async pending(farmId: string, limit: number) {
    return this.outbox
      .filter((e) => e.farmId === farmId && e.status === 'pending')
      .slice(0, limit)
      .map((e) => e.op);
  }

  async saveResults(_farmId: string, results: OpResult[]) {
    for (const r of results) {
      const e = this.outbox.find((x) => x.op.opId === r.opId);
      if (e) Object.assign(e, { status: r.status, result: r });
    }
  }

  async applyChanges(farmId: string, changes: Change[], next: number, epoch: string) {
    for (const c of changes) this.table(c.entity).set(String(c.record.id), c.record as LocalRecord);
    const s = this.st(farmId);
    this.state.set(farmId, { ...s, after: next, epoch });
  }

  async cursor(farmId: string) {
    const { after, epoch } = this.st(farmId);
    return { after, epoch };
  }

  async restart(farmId: string, epoch: string) {
    for (const t of this.records.values()) for (const [id, r] of t) if (r.farmId === farmId) t.delete(id);
    for (const e of this.outbox) if (e.farmId === farmId && e.status === 'applied') Object.assign(e, { status: 'pending', result: undefined });
    this.state.set(farmId, { after: 0, epoch, syncedAt: this.st(farmId).syncedAt });
  }

  async markSynced(farmId: string, at: Date) {
    this.state.set(farmId, { ...this.st(farmId), syncedAt: at });
  }

  private st(farmId: string) {
    return this.state.get(farmId) ?? { after: 0, epoch: null, syncedAt: null };
  }
}
