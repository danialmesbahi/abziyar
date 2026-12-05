import { describe, expect, it } from 'vitest';
import { parseOpData, protocolSupported, pushRequest, type SyncOp } from './index';

const ids = {
  op: '019a8f6e-0000-7000-8000-000000000001',
  rec: '019a8f6e-0000-7000-8000-000000000002',
  pond: '019a8f6e-0000-7000-8000-000000000003',
  cycle: '019a8f6e-0000-7000-8000-000000000004',
};
const at = '2026-11-16T05:30:00+03:30';

const create = (entity: SyncOp['entity'], data: Record<string, unknown>): SyncOp => ({
  opId: ids.op,
  recordId: ids.rec,
  occurredAt: at,
  kind: 'create',
  entity,
  data,
});
const day = { pondId: ids.pond, cycleId: ids.cycle, localDate: '2026-11-16' };

describe('op data', () => {
  it('accepts a morning oxygen reading without temperature', () => {
    expect(parseOpData(create('water_readings', { ...day, slot: 'morning', oxygenMgL: 4.2, tempC: null }))).toEqual({
      ...day,
      slot: 'morning',
      oxygenMgL: 4.2,
      tempC: null,
    });
  });

  it('rejects an empty reading and impossible numbers', () => {
    expect(parseOpData(create('water_readings', { ...day, slot: 'morning', oxygenMgL: null, tempC: null }))).toBeNull();
    expect(parseOpData(create('water_readings', { ...day, slot: 'morning', oxygenMgL: 42, tempC: null }))).toBeNull();
    expect(parseOpData(create('biometries', { ...day, sampleCount: 50, avgWeightG: 0 }))).toBeNull();
    expect(parseOpData(create('mortalities', { ...day, count: 2.5 }))).toBeNull();
    expect(parseOpData(create('survival_estimates', { ...day, survivalPct: 101 }))).toBeNull();
  });

  it('persists supported survival methods, rejects invalid estimates and accepts previously queued percentages', () => {
    const data = { ...day, survivalPct: 73 };
    expect(parseOpData(create('survival_estimates', data))).toEqual(data);
    for (const method of ['cast_net', 'harvest_count', 'estimate']) {
      expect(parseOpData(create('survival_estimates', { ...data, method }))).toEqual({ ...data, method });
    }
    expect(parseOpData(create('survival_estimates', { ...data, method: 'unknown' }))).toBeNull();
    expect(parseOpData(create('survival_estimates', { ...data, survivalPct: 0 }))).toBeNull();
  });

  it('rejects unknown fields, so a typo never passes silently', () => {
    expect(parseOpData(create('feedings', { ...day, meal: 1, feedKg: 12, feed_kg: 12 }))).toBeNull();
  });

  it('an update may change values but never the pond, cycle or day', () => {
    const upd = (data: Record<string, unknown>): SyncOp => ({
      opId: ids.op,
      recordId: ids.rec,
      occurredAt: at,
      kind: 'update',
      entity: 'feedings',
      baseVersion: 1,
      data,
    });
    expect(parseOpData(upd({ feedKg: 14 }))).toEqual({ feedKg: 14 });
    expect(parseOpData(upd({ localDate: '2026-11-15' }))).toBeNull();
    expect(parseOpData(upd({}))).toBeNull();
  });

  it('a cycle cannot close before it was stocked', () => {
    const base = { pondId: ids.pond, stockedOn: '2026-05-01', stockedCount: 400000, targetHarvestG: 20 };
    expect(parseOpData(create('pond_cycles', { ...base, closedOn: '2026-04-30' }))).toBeNull();
    expect(parseOpData(create('pond_cycles', { ...base, closedOn: null }))).not.toBeNull();
  });
});

describe('push request', () => {
  it('caps the batch size and needs a delete to name its version', () => {
    const op = { opId: ids.op, recordId: ids.rec, occurredAt: at, kind: 'delete', entity: 'feedings' };
    expect(pushRequest.safeParse({ protocol: 1, farmId: ids.pond, ops: [op] }).success).toBe(false);
    expect(pushRequest.safeParse({ protocol: 1, farmId: ids.pond, ops: [{ ...op, baseVersion: 1 }] }).success).toBe(true);
    expect(pushRequest.safeParse({ protocol: 1, farmId: ids.pond, ops: [] }).success).toBe(false);
  });
});

describe('protocol window', () => {
  it('supports the current protocol and refuses unknown ones', () => {
    expect(protocolSupported(1)).toBe(true);
    expect(protocolSupported(0)).toBe(false);
    expect(protocolSupported(99)).toBe(false);
  });
});

describe('morning round rows', () => {
  const key = '019bdab0-0000-7000-8000-000000000011';
  const base = { roundId: key, submittedAt: '2026-12-05T07:00:00+03:30', localDate: '2026-12-05', slot: 'morning',
    pondId: key, cycleId: key };
  const parse = (data: Record<string, unknown>) => parseOpData({ kind: 'create', entity: 'water_readings', opId: key,
    recordId: key, occurredAt: '2026-12-05T06:45:00+03:30', data: { ...base, ...data } });
  it('accepts both boundary readings and a reason with no measurements', () => {
    expect(parse({ oxygenMgL: 0, tempC: 45 })).not.toBeNull();
    expect(parse({ oxygenMgL: null, tempC: null, skipReason: 'equipment_failure' })).not.toBeNull();
  });
  it('requires a valid whole row and an explanation for other', () => {
    for (const row of [{ oxygenMgL: 21, tempC: 28 }, { oxygenMgL: 2, tempC: null },
      { oxygenMgL: -1, tempC: 28 }, { oxygenMgL: null, tempC: null, skipReason: 'other' },
      { oxygenMgL: 2, tempC: 28, skipReason: 'empty_pond' }]) expect(parse(row)).toBeNull();
  });
});
