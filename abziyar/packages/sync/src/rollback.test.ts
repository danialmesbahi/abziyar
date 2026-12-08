import { z } from 'zod';
import { describe, expect, it } from 'vitest';
import {
  MemoryStore,
  type OpResult,
  parseOpData,
  type PullResponse,
  type PushRequest,
  type PushResponse,
  type SyncOp,
  syncFarm,
  syncOp,
  type Transport,
} from './index';

/**
 * DAN-24 rollback drill, phone side. Queue entries written by today's app and
 * by the previous release must be accepted by today's server, and a rolled-back
 * server must never make the phone lose what it queued. The server end of the
 * same cases runs against PostgreSQL in apps/api/test/rollback.e2e.test.ts.
 */

const farm = '019a8f6e-0000-7000-8000-0000000000f1';
const pond = '019a8f6e-0000-7000-8000-0000000000a1';
const cycle = '019a8f6e-0000-7000-8000-0000000000c1';
let n = 0;
const uuid = () => `019a8f6e-0000-7000-8000-${String(++n).padStart(12, '0')}`;
const day = { pondId: pond, cycleId: cycle, localDate: '2026-11-24' };
const at = '2026-11-24T06:20:00+03:30';
const create = (entity: SyncOp['entity'], data: Record<string, unknown>): SyncOp => ({
  kind: 'create',
  opId: uuid(),
  recordId: uuid(),
  occurredAt: at,
  entity,
  data,
});

/** What today's app queues (apps/mobile: morning/model.ts, pond-survival.tsx, observation.tsx, meal rounds). */
const current = () => [
  create('water_readings', { ...day, slot: 'morning', roundId: uuid(), submittedAt: '2026-11-24T06:31:00+03:30', oxygenMgL: 4.2, tempC: 29.5 }),
  create('water_readings', { ...day, slot: 'evening', roundId: uuid(), submittedAt: '2026-11-24T18:31:00+03:30', oxygenMgL: null, tempC: null, skipReason: 'other', skipNote: 'دستگاه خراب بود' }),
  create('survival_estimates', { ...day, survivalPct: 73, method: 'cast_net' }),
  create('feedings', { ...day, meal: 1, feedKg: 12.5, feedItemId: uuid() }),
  create('feedings', { ...day, meal: 2, feedKg: 0, skipReason: 'آب کدر' }),
  create('water_exchanges', { ...day, percent: 15 }),
  create('mortalities', { ...day, count: 14 }),
];

/**
 * What the previous releases queued, from the git history of entities.ts:
 * water readings without a round (cebe660), meals without a feed item and
 * survival without a method (before 76a80da).
 */
const previous = () => [
  create('water_readings', { ...day, slot: 'morning', oxygenMgL: 4.2, tempC: null }),
  create('feedings', { ...day, meal: 1, feedKg: 12.5 }),
  create('survival_estimates', { ...day, survivalPct: 73 }),
  create('mortalities', { ...day, count: 14 }),
  create('biometries', { ...day, sampleCount: 50, avgWeightG: 6.2 }),
];

describe('today’s server accepts both queue shapes', () => {
  it('every entry today’s app queues passes the server’s checks', () => {
    for (const op of current()) {
      expect(syncOp.safeParse(op).success, op.entity).toBe(true);
      expect(parseOpData(op), op.entity).not.toBeNull();
    }
  });

  it('every entry the previous release queued still passes', () => {
    for (const op of previous()) {
      expect(syncOp.safeParse(op).success, op.entity).toBe(true);
      expect(parseOpData(op), op.entity).not.toBeNull();
    }
  });

  it('known gap: a survival of 0% queued before 76a80da is now refused', () => {
    // The previous release allowed 0..100; today 0 is refused (positive()). The
    // phone keeps the entry with reason invalid_data; the expert enters it again.
    expect(parseOpData(create('survival_estimates', { ...day, survivalPct: 0 }))).toBeNull();
  });
});

/** The survival check of the server before 76a80da, kept here as it was released. */
const previousSurvival = z.object({ ...{ pondId: z.uuid(), cycleId: z.uuid(), localDate: z.iso.date() }, survivalPct: z.number().min(0).max(100) }).strict();

/** A stand-in for a rolled-back API: the previous release's checks, or a protocol it does not know. */
class RolledBackServer implements Transport {
  knowsProtocol = true;
  /** False once the server is rolled forward to today's release. */
  previousChecks = true;
  applied = new Set<string>();

  async push(req: PushRequest): Promise<PushResponse> {
    if (!this.knowsProtocol) throw Object.assign(new Error('update_required'), { status: 426 });
    const results = req.ops.map((o): OpResult => {
      const ok = !this.previousChecks || o.kind !== 'create' || o.entity !== 'survival_estimates' || previousSurvival.safeParse(o.data).success;
      if (!ok) return { opId: o.opId, status: 'rejected', reason: 'invalid_data' };
      this.applied.add(o.opId);
      return { opId: o.opId, status: 'applied', seq: this.applied.size, version: 1 };
    });
    return { protocol: 1, epoch: farm, results };
  }

  async pull(q: { after: number }): Promise<PullResponse> {
    return { protocol: 1, epoch: farm, epochChanged: false, changes: [], next: q.after, hasMore: false };
  }
}

describe('a rolled-back server never makes the phone lose its queue', () => {
  it('an entry the previous server does not understand stays on the phone with its reason', async () => {
    const phone = new MemoryStore();
    const ops = current();
    for (const op of ops) phone.enqueue(farm, op);
    const server = new RolledBackServer();

    const r = await syncFarm(farm, phone, server);
    expect(r).toMatchObject({ applied: ops.length - 1, rejected: 1, complete: true });
    expect(phone.outbox).toHaveLength(ops.length);
    const held = phone.outbox.find((e) => e.op.entity === 'survival_estimates')!;
    expect(held).toMatchObject({ status: 'rejected', result: { reason: 'invalid_data' } });
    expect(held.op).toEqual(ops[2]); // the entry itself is unchanged, ready to be entered again
  });

  it('a server that does not know the phone’s protocol refuses the whole push; everything stays pending', async () => {
    const phone = new MemoryStore();
    for (const op of current()) phone.enqueue(farm, op);
    const server = new RolledBackServer();
    server.knowsProtocol = false;

    await expect(syncFarm(farm, phone, server)).rejects.toMatchObject({ status: 426 });
    expect(phone.outbox.every((e) => e.status === 'pending')).toBe(true);

    // Rolled forward again: the same queue goes through, all of it.
    Object.assign(server, { knowsProtocol: true, previousChecks: false });
    const r = await syncFarm(farm, phone, server);
    expect(r).toMatchObject({ applied: 7, rejected: 0, complete: true });
    expect(phone.outbox.every((e) => e.status === 'applied')).toBe(true);
  });
});
