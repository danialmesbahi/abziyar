import type { Entity } from './entities';
import type { OpResult, SyncOp } from './protocol';
import type { OutboxStatus } from './client';

/** A record as the server sent it: its columns plus id, version and deletedAt. */
export type ServerRecord = Record<string, unknown> & { id: string; version: number; deletedAt?: string | null };

export type QueuedOp = { op: SyncOp; status: OutboxStatus; result?: OpResult | null };

/**
 * A record as the phone shows it. `pending` means the phone has a change for
 * it the server has not answered yet. `version` is the version the server
 * will have once every queued op is applied, so it is the right baseVersion
 * for the next edit.
 */
export type ViewRecord = Record<string, unknown> & { id: string; version: number; pending: boolean };

/**
 * The records of one entity as the phone shows them: what the server last
 * sent, with the phone's own ops on top in queue order.
 *
 * - An applied op the phone has not pulled back yet still counts, at the
 *   version the server gave it.
 * - A pending op counts and raises the version by one, as the server will.
 * - Rejected and conflicting ops do not count: the server's record stands and
 *   the op stays in the queue with its reason, for the expert to see.
 * - Deleted records are left out.
 */
export function viewRecords(entity: Entity, server: Iterable<ServerRecord>, queue: Iterable<QueuedOp>): ViewRecord[] {
  const rows = new Map<string, ViewRecord & { deletedAt?: unknown }>();
  for (const r of server) rows.set(r.id, { ...r, pending: false });

  for (const { op, status, result } of queue) {
    if (op.entity !== entity) continue;
    const cur = rows.get(op.recordId);
    let version: number;
    if (status === 'applied') {
      if (result?.status !== 'applied') continue;
      if (cur && cur.version >= result.version) continue; // already pulled back
      version = result.version;
    } else if (status === 'pending') {
      version = op.kind === 'create' ? 1 : (cur?.version ?? 0) + 1;
    } else {
      continue;
    }
    const pending = status === 'pending';
    if (op.kind === 'create') {
      if (cur && status === 'pending') continue; // the id is taken; the server will refuse it
      rows.set(op.recordId, { ...op.data, id: op.recordId, version, deletedAt: null, pending });
    } else if (cur) {
      const change = op.kind === 'update' ? op.data : { deletedAt: op.occurredAt };
      rows.set(op.recordId, { ...cur, ...change, version, pending: pending || cur.pending });
    }
  }

  return [...rows.values()].filter((r) => r.deletedAt == null);
}
