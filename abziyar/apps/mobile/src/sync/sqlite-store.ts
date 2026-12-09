import {
  type Change,
  type Entity,
  type LocalStore,
  type OpResult,
  type OutboxStatus,
  type ServerRecord,
  type SyncOp,
  type ViewRecord,
  viewRecords,
} from '@abziyar/sync';
import type { SQLiteDatabase } from 'expo-sqlite';

/** Applied ops are kept this long so they can be sent again if the server is restored from backup. */
const KEEP_APPLIED_DAYS = 30;

export type Refused = { op: SyncOp; result: OpResult; answeredAt: string };

/**
 * LocalStore on the phone's SQLite database. All access goes through one
 * queue, so a sync and a new entry never run inside each other's transaction
 * (on web, withTransactionAsync is the only transaction there is).
 */
export class SqliteStore implements LocalStore {
  private queue: Promise<unknown> = Promise.resolve();

  constructor(private readonly db: SQLiteDatabase) {}

  private run<T>(fn: () => Promise<T>): Promise<T> {
    const next = this.queue.then(fn, fn);
    this.queue = next.catch(() => undefined);
    return next;
  }

  /** Queues an op. The screens see it at once through view(). */
  enqueue(farmId: string, op: SyncOp): Promise<void> {
    return this.run(async () => {
      await this.db.runAsync(
        'INSERT INTO outbox (op_id, farm_id, entity, record_id, op, status, queued_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
        op.opId,
        farmId,
        op.entity,
        op.recordId,
        JSON.stringify(op),
        'pending',
        new Date().toISOString(),
      );
    });
  }

  /** One entity's records as the phone shows them (server copy plus the phone's own ops). */
  view(farmId: string, entity: Entity): Promise<ViewRecord[]> {
    return this.run(async () => {
      const server = await this.db.getAllAsync<{ data: string }>(
        'SELECT data FROM records WHERE farm_id = ? AND entity = ?',
        farmId,
        entity,
      );
      const queued = await this.db.getAllAsync<{ op: string; status: OutboxStatus; result: string | null }>(
        'SELECT op, status, result FROM outbox WHERE farm_id = ? AND entity = ? ORDER BY rowid',
        farmId,
        entity,
      );
      return viewRecords(
        entity,
        server.map((r) => JSON.parse(r.data) as ServerRecord),
        queued.map((q) => ({
          op: JSON.parse(q.op) as SyncOp,
          status: q.status,
          result: q.result ? (JSON.parse(q.result) as OpResult) : null,
        })),
      );
    });
  }

  /** Ops the server refused or found in conflict, newest first, with the reason. */
  refused(farmId: string): Promise<Refused[]> {
    return this.run(async () => {
      const rows = await this.db.getAllAsync<{ op: string; result: string; answered_at: string }>(
        "SELECT op, result, answered_at FROM outbox WHERE farm_id = ? AND status IN ('rejected', 'conflict') ORDER BY rowid DESC",
        farmId,
      );
      return rows.map((r) => ({
        op: JSON.parse(r.op) as SyncOp,
        result: JSON.parse(r.result) as OpResult,
        answeredAt: r.answered_at,
      }));
    });
  }

  pending(farmId: string, limit: number): Promise<SyncOp[]> {
    return this.run(async () => {
      const rows = await this.db.getAllAsync<{ op: string }>(
        "SELECT op FROM outbox WHERE farm_id = ? AND status = 'pending' ORDER BY rowid LIMIT ?",
        farmId,
        limit,
      );
      return rows.map((r) => JSON.parse(r.op) as SyncOp);
    });
  }

  saveResults(farmId: string, results: OpResult[]): Promise<void> {
    return this.run(() =>
      this.db.withTransactionAsync(async () => {
        const at = new Date().toISOString();
        for (const r of results) {
          await this.db.runAsync(
            'UPDATE outbox SET status = ?, result = ?, answered_at = ? WHERE op_id = ? AND farm_id = ?',
            r.status,
            JSON.stringify(r),
            at,
            r.opId,
            farmId,
          );
        }
      }),
    );
  }

  applyChanges(farmId: string, changes: Change[], next: number, epoch: string): Promise<void> {
    return this.run(() =>
      this.db.withTransactionAsync(async () => {
        for (const c of changes) {
          const r = c.record as ServerRecord;
          await this.db.runAsync(
            'INSERT OR REPLACE INTO records (entity, id, farm_id, version, seq, deleted_at, data) VALUES (?, ?, ?, ?, ?, ?, ?)',
            c.entity,
            r.id,
            farmId,
            r.version,
            c.seq,
            r.deletedAt ?? null,
            JSON.stringify(r),
          );
        }
        await this.db.runAsync(
          'INSERT INTO sync_state (farm_id, after, epoch) VALUES (?, ?, ?) ON CONFLICT (farm_id) DO UPDATE SET after = excluded.after, epoch = excluded.epoch',
          farmId,
          next,
          epoch,
        );
      }),
    );
  }

  cursor(farmId: string): Promise<{ after: number; epoch: string | null }> {
    return this.run(async () => {
      const s = await this.db.getFirstAsync<{ after: number; epoch: string | null }>(
        'SELECT after, epoch FROM sync_state WHERE farm_id = ?',
        farmId,
      );
      return { after: s?.after ?? 0, epoch: s?.epoch ?? null };
    });
  }

  restart(farmId: string, epoch: string): Promise<void> {
    return this.run(() =>
      this.db.withTransactionAsync(async () => {
        // The server's copy may be older now: drop ours and pull it again from the start.
        await this.db.runAsync('DELETE FROM records WHERE farm_id = ?', farmId);
        await this.db.runAsync(
          "UPDATE outbox SET status = 'pending', result = NULL, answered_at = NULL WHERE farm_id = ? AND status = 'applied'",
          farmId,
        );
        await this.db.runAsync(
          'INSERT INTO sync_state (farm_id, after, epoch) VALUES (?, 0, ?) ON CONFLICT (farm_id) DO UPDATE SET after = 0, epoch = excluded.epoch',
          farmId,
          epoch,
        );
      }),
    );
  }

  markSynced(farmId: string, at: Date): Promise<void> {
    return this.run(() =>
      this.db.withTransactionAsync(async () => {
        await this.db.runAsync(
          'INSERT INTO sync_state (farm_id, synced_at) VALUES (?, ?) ON CONFLICT (farm_id) DO UPDATE SET synced_at = excluded.synced_at',
          farmId,
          at.toISOString(),
        );
        const cutoff = new Date(at.getTime() - KEEP_APPLIED_DAYS * 86_400_000).toISOString();
        await this.db.runAsync(
          "DELETE FROM outbox WHERE farm_id = ? AND status = 'applied' AND answered_at < ?",
          farmId,
          cutoff,
        );
      }),
    );
  }

  /** Farms this phone holds data or queued ops for (used when the farm list cannot be loaded). */
  knownFarms(): Promise<string[]> {
    return this.run(async () => {
      const rows = await this.db.getAllAsync<{ farm_id: string }>(
        'SELECT farm_id FROM sync_state UNION SELECT farm_id FROM outbox',
      );
      return rows.map((r) => r.farm_id);
    });
  }

  /** Farms with ops still waiting to be sent, including one this account no longer has access to (م۶). */
  farmsWithPending(): Promise<string[]> {
    return this.run(async () => {
      const rows = await this.db.getAllAsync<{ farm_id: string }>("SELECT DISTINCT farm_id FROM outbox WHERE status = 'pending'");
      return rows.map((r) => r.farm_id);
    });
  }

  /** For the home screen: ops not yet sent, ops refused, and when the last full sync finished. */
  status(farmId: string): Promise<{ pending: number; refused: number; syncedAt: string | null }> {
    return this.run(async () => {
      const c = await this.db.getFirstAsync<{ pending: number | null; refused: number | null }>(
        "SELECT SUM(status = 'pending') AS pending, SUM(status IN ('rejected', 'conflict')) AS refused FROM outbox WHERE farm_id = ?",
        farmId,
      );
      const s = await this.db.getFirstAsync<{ synced_at: string | null }>(
        'SELECT synced_at FROM sync_state WHERE farm_id = ?',
        farmId,
      );
      return { pending: c?.pending ?? 0, refused: c?.refused ?? 0, syncedAt: s?.synced_at ?? null };
    });
  }
}
