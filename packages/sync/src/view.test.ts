import { describe, expect, it } from 'vitest';
import { type OpResult, type QueuedOp, type ServerRecord, type SyncOp, viewRecords } from './index';

const a = '019a8f6e-0000-7000-8000-00000000000a';
const b = '019a8f6e-0000-7000-8000-00000000000b';
let n = 0;
const opId = () => `019a8f6e-0000-7000-8000-${String(++n).padStart(12, '1')}`;
const at = '2026-11-16T05:30:00+03:30';

const create = (recordId: string, data: Record<string, unknown>): SyncOp => ({
  kind: 'create',
  opId: opId(),
  recordId,
  occurredAt: at,
  entity: 'feedings',
  data,
});
const update = (recordId: string, baseVersion: number, data: Record<string, unknown>): SyncOp => ({
  kind: 'update',
  opId: opId(),
  recordId,
  occurredAt: at,
  entity: 'feedings',
  baseVersion,
  data,
});
const del = (recordId: string, baseVersion: number): SyncOp => ({
  kind: 'delete',
  opId: opId(),
  recordId,
  occurredAt: at,
  entity: 'feedings',
  baseVersion,
});
const pending = (op: SyncOp): QueuedOp => ({ op, status: 'pending' });
const applied = (op: SyncOp, version: number): QueuedOp => ({
  op,
  status: 'applied',
  result: { opId: op.opId, status: 'applied', seq: 1, version },
});
const answered = (op: SyncOp, result: OpResult): QueuedOp => ({ op, status: result.status, result });
const server = (id: string, version: number, extra: Record<string, unknown> = {}): ServerRecord => ({
  id,
  version,
  deletedAt: null,
  feedKg: 10,
  ...extra,
});

describe('viewRecords', () => {
  it('shows a record entered offline at once, marked pending', () => {
    expect(viewRecords('feedings', [], [pending(create(a, { feedKg: 12 }))])).toEqual([
      { id: a, feedKg: 12, version: 1, deletedAt: null, pending: true },
    ]);
  });

  it('counts each queued edit, so the next edit carries the version the server will have', () => {
    const v = viewRecords('feedings', [server(a, 3)], [pending(update(a, 3, { feedKg: 11 })), pending(update(a, 4, { feedKg: 12 }))]);
    expect(v).toEqual([{ id: a, feedKg: 12, version: 5, deletedAt: null, pending: true }]);
  });

  it('keeps an applied op until the phone pulls it back, then the server copy wins', () => {
    const q = [applied(update(a, 3, { feedKg: 11 }), 4)];
    expect(viewRecords('feedings', [server(a, 3)], q)).toEqual([{ ...server(a, 4), feedKg: 11, pending: false }]);
    expect(viewRecords('feedings', [server(a, 5, { feedKg: 20 })], q)).toEqual([{ ...server(a, 5, { feedKg: 20 }), pending: false }]);
  });

  it('shows the server copy for refused and conflicting ops', () => {
    const q = [
      answered(update(a, 3, { feedKg: 99 }), { opId: 'x', status: 'conflict', currentVersion: 4 }),
      answered(create(b, { feedKg: 1 }), { opId: 'y', status: 'rejected', reason: 'duplicate_slot' }),
    ];
    expect(viewRecords('feedings', [server(a, 4)], q)).toEqual([{ ...server(a, 4), pending: false }]);
  });

  it('hides deleted records, whether deleted here or on the server', () => {
    expect(viewRecords('feedings', [server(a, 2)], [pending(del(a, 2))])).toEqual([]);
    expect(viewRecords('feedings', [server(a, 2, { deletedAt: '2026-11-16T08:00:00.000Z' })], [])).toEqual([]);
  });

  it('ignores other entities and edits to records it does not have', () => {
    const other: SyncOp = { ...create(b, {}), entity: 'mortalities' };
    expect(viewRecords('feedings', [], [pending(other), pending(update(a, 1, { feedKg: 3 }))])).toEqual([]);
  });
});
