import 'reflect-metadata';
import type { INestApplication } from '@nestjs/common';
import { createDb, createFarmWithOwner, type Db, memberships, ponds, upsertUserByMobile, withUser } from '@abziyar/db';
import { uuidv7 } from '@abziyar/domain';
import { MemoryStore, syncFarm, type Transport } from '@abziyar/sync';
import { Test } from '@nestjs/testing';
import pg from 'pg';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, inject, it } from 'vitest';
import { AppModule } from '../src/app.module';
import { DevSmsSender, SMS } from '../src/auth/sms';
import { loadConfig } from '../src/config';

/** The sync protocol end to end: two phones on one farm, one phone on another. */
let app: INestApplication;
let sms: DevSmsSender;
let db: Db;
let closeDb: () => Promise<void>;
let admin: pg.Client; // test-only: moves clocks back
const http = () => request(app.getHttpServer());

let ownerToken: string; // farm owner, farm F
let expertToken: string; // farm expert, farm F
let otherToken: string; // owner of farm G
let farmF: string;
let farmG: string;
let pond1: string;
let cycle1: string;
const at = '2026-11-16T05:30:00+03:30';

async function signIn(mobile: string): Promise<string> {
  const r = await http().post('/auth/otp/request').send({ mobile }).expect(200);
  const code = sms.sent.filter((s) => s.mobile === mobile).at(-1)!.code;
  const v = await http().post('/auth/otp/verify').send({ challengeId: r.body.challengeId, code }).expect(200);
  return v.body.accessToken as string;
}

const push = (token: string, farmId: string, ops: object[], protocol = 1) =>
  http().post('/sync/push').set('Authorization', `Bearer ${token}`).send({ protocol, farmId, ops });
const pull = (token: string, query: Record<string, string | number>) =>
  http()
    .get('/sync/pull')
    .set('Authorization', `Bearer ${token}`)
    .query({ protocol: 1, ...query });

const create = (entity: string, data: object, recordId = uuidv7()) => ({
  opId: uuidv7(),
  recordId,
  occurredAt: at,
  kind: 'create',
  entity,
  data,
});
const day = (localDate = '2026-11-16') => ({ pondId: pond1, cycleId: cycle1, localDate });

beforeAll(async () => {
  const config = loadConfig({
    NODE_ENV: 'test',
    DATABASE_APP_URL: inject('appUrl'),
    JWT_SECRET: 'test-secret-test-secret-test-secret-1234',
    OTP_PEPPER: 'test-pepper-123456',
  });
  const mod = await Test.createTestingModule({ imports: [AppModule.forRoot(config)] }).compile();
  app = mod.createNestApplication({ logger: false });
  await app.init();
  sms = app.get(SMS);
  admin = new pg.Client({ connectionString: inject('ownerUrl') });
  await admin.connect();
  const c = createDb(inject('appUrl'), 2);
  db = c.db;
  closeDb = () => c.pool.end();

  // Farm F: owner + expert. Farm G: another owner.
  const owner = await upsertUserByMobile(db, '+989123330001');
  const expert = await upsertUserByMobile(db, '+989123330002');
  const other = await upsertUserByMobile(db, '+989123330003');
  farmF = await withUser(db, owner, (tx) => createFarmWithOwner(tx, { accountName: 'ف', farmName: 'مزرعه ف' }));
  farmG = await withUser(db, other, (tx) => createFarmWithOwner(tx, { accountName: 'گ', farmName: 'مزرعه گ' }));
  await withUser(db, owner, (tx) => tx.insert(memberships).values({ farmId: farmF, userId: expert, role: 'farm_expert' }));
  pond1 = await withUser(db, owner, async (tx) => {
    const [p] = await tx.insert(ponds).values({ farmId: farmF, label: '1' }).returning({ id: ponds.id });
    return p!.id;
  });
  ownerToken = await signIn('+989123330001');
  expertToken = await signIn('+989123330002');
  otherToken = await signIn('+989123330003');
});

afterAll(async () => {
  await closeDb();
  await admin.end();
  await app.close();
});

describe('push and pull', () => {
  it('the owner starts a cycle and the expert records the morning round', async () => {
    cycle1 = uuidv7();
    const c = await push(ownerToken, farmF, [
      create('pond_cycles', { pondId: pond1, stockedOn: '2026-05-01', stockedCount: 400000, targetHarvestG: 20, closedOn: null }, cycle1),
    ]).expect(200);
    expect(c.body.results).toEqual([{ opId: expect.any(String), status: 'applied', seq: 1, version: 1 }]);

    const r = await push(expertToken, farmF, [
      create('water_readings', { ...day(), slot: 'morning', oxygenMgL: 4.2, tempC: 29.5 }),
      create('feedings', { ...day(), meal: 1, feedKg: 12.5 }),
    ]).expect(200);
    expect(r.body.results.map((x: { status: string; seq: number }) => [x.status, x.seq])).toEqual([
      ['applied', 2],
      ['applied', 3],
    ]);

    const p = await pull(ownerToken, { farmId: farmF, after: 0 }).expect(200);
    expect(p.body.changes.map((x: { entity: string; seq: number }) => [x.entity, x.seq])).toEqual([
      ['pond_cycles', 1],
      ['water_readings', 2],
      ['feedings', 3],
    ]);
    expect(p.body).toMatchObject({ next: 3, hasMore: false, epochChanged: false });
    expect(p.body.changes[1].record).toMatchObject({ oxygenMgL: 4.2, tempC: 29.5, slot: 'morning', localDate: '2026-11-16' });
  });

  it('the same op sent twice is applied once and answered the same', async () => {
    const op = create('mortalities', { ...day(), count: 14 });
    const a = await push(expertToken, farmF, [op]).expect(200);
    const b = await push(expertToken, farmF, [op]).expect(200);
    expect(b.body.results[0]).toEqual({ ...a.body.results[0], repeated: true });
    const p = await pull(ownerToken, { farmId: farmF, after: 3 }).expect(200);
    expect(p.body.changes.filter((x: { entity: string }) => x.entity === 'mortalities')).toHaveLength(1);
  });

  it('a refused op keeps its reason and does not use up a change number', async () => {
    const before = (await pull(ownerToken, { farmId: farmF, after: 0 })).body.next as number;
    const r = await push(expertToken, farmF, [
      create('water_readings', { ...day(), slot: 'morning', oxygenMgL: 99, tempC: null }),
      create('water_readings', { ...day(), slot: 'morning', oxygenMgL: 3.9, tempC: null }),
      create('feedings', { ...day('2026-04-01'), meal: 1, feedKg: 1 }),
      create('pond_cycles', { pondId: pond1, stockedOn: '2026-06-01', stockedCount: 5, targetHarvestG: null, closedOn: null }),
      create('feedings', { ...day(), meal: 2, feedKg: 13 }),
    ]).expect(200);
    expect(r.body.results.map((x: { status: string; reason?: string; seq?: number }) => x.reason ?? x.seq)).toEqual([
      'invalid_data',
      'duplicate_slot',
      'before_stocking',
      'not_allowed',
      before + 1,
    ]);
  });

  it('pages through changes in order', async () => {
    const seen: number[] = [];
    let after = 0;
    for (;;) {
      const p = await pull(expertToken, { farmId: farmF, after, limit: 2 }).expect(200);
      seen.push(...p.body.changes.map((x: { seq: number }) => x.seq));
      after = p.body.next;
      if (!p.body.hasMore) break;
    }
    expect(seen).toEqual([...seen].sort((a, b) => a - b));
    expect(new Set(seen).size).toBe(seen.length);
    expect(seen.at(-1)).toBe(after);
  });
});

describe('edits', () => {
  let rec: string;
  it('the expert cannot edit; the owner can, once, from the version they saw', async () => {
    rec = uuidv7();
    await push(expertToken, farmF, [create('feedings', { ...day(), meal: 3, feedKg: 10 }, rec)]).expect(200);
    const edit = (token: string, baseVersion: number, feedKg: number) =>
      push(token, farmF, [
        { opId: uuidv7(), recordId: rec, occurredAt: at, kind: 'update', entity: 'feedings', baseVersion, data: { feedKg } },
      ]);
    expect((await edit(expertToken, 1, 11)).body.results[0]).toMatchObject({ status: 'rejected', reason: 'not_allowed' });
    expect((await edit(ownerToken, 1, 11)).body.results[0]).toMatchObject({ status: 'applied', version: 2 });
    // A second phone still holding version 1 gets a conflict, not a silent overwrite.
    expect((await edit(ownerToken, 1, 12)).body.results[0]).toMatchObject({ status: 'conflict', currentVersion: 2 });
    const p = await pull(ownerToken, { farmId: farmF, after: 0 });
    const row = p.body.changes.find((x: { record: { id: string } }) => x.record.id === rec);
    expect(row.record).toMatchObject({ feedKg: 11, version: 2 });
  });

  it('a delete becomes a tombstone that every phone receives', async () => {
    const r = await push(ownerToken, farmF, [
      { opId: uuidv7(), recordId: rec, occurredAt: at, kind: 'delete', entity: 'feedings', baseVersion: 2 },
    ]).expect(200);
    expect(r.body.results[0]).toMatchObject({ status: 'applied', version: 3 });
    const p = await pull(expertToken, { farmId: farmF, after: r.body.results[0].seq - 1 });
    expect(p.body.changes[0].record).toMatchObject({ id: rec, deletedAt: expect.any(String) });
  });

  it('after 48 hours even the owner cannot edit', async () => {
    const old = uuidv7();
    await push(expertToken, farmF, [create('feedings', { ...day('2026-11-14'), meal: 1, feedKg: 9 }, old)]).expect(200);
    await admin.query(`update feedings set created_at = now() - interval '49 hours' where id = $1`, [old]);
    const r = await push(ownerToken, farmF, [
      { opId: uuidv7(), recordId: old, occurredAt: at, kind: 'update', entity: 'feedings', baseVersion: 1, data: { feedKg: 8 } },
    ]).expect(200);
    expect(r.body.results[0]).toMatchObject({ status: 'rejected', reason: 'edit_window_passed' });
  });
});

describe('boundaries', () => {
  it('another farm’s owner can neither read nor write this farm', async () => {
    await pull(otherToken, { farmId: farmF, after: 0 }).expect(403);
    await push(otherToken, farmF, [create('feedings', { ...day(), meal: 5, feedKg: 1 })]).expect(403);
    const own = await pull(otherToken, { farmId: farmG, after: 0 }).expect(200);
    expect(own.body.changes).toEqual([]);
  });

  it('a phone that knew another epoch is told to start over', async () => {
    const p = await pull(expertToken, { farmId: farmF, after: 5, epoch: uuidv7() }).expect(200);
    expect(p.body.epochChanged).toBe(true);
    expect(p.body.changes[0].seq).toBe(1);
  });

  it('an unsupported protocol asks for an update', async () => {
    const r = await push(expertToken, farmF, [create('feedings', { ...day(), meal: 6, feedKg: 1 })], 99).expect(426);
    expect(r.body.code).toBe('update_required');
  });

  it('a request without a token is refused', async () => {
    await http().get('/sync/pull').query({ protocol: 1, farmId: farmF }).expect(401);
  });
});

describe('two phones with the sync engine', () => {
  const transport = (token: string): Transport => ({
    push: async (req) => (await http().post('/sync/push').set('Authorization', `Bearer ${token}`).send(req).expect(200)).body,
    pull: async (q) =>
      (await http().get('/sync/pull').set('Authorization', `Bearer ${token}`).query(q).expect(200)).body,
  });

  it('records made offline on two phones reach the server once and both phones end up the same', async () => {
    const expertPhone = new MemoryStore();
    const ownerPhone = new MemoryStore();
    // Both phones start from the farm as it is.
    await syncFarm(farmF, expertPhone, transport(expertToken));
    await syncFarm(farmF, ownerPhone, transport(ownerToken));

    // Offline: the expert records the evening round, the owner a survival estimate.
    const evening = create('water_readings', { ...day('2026-11-17'), slot: 'evening', oxygenMgL: 6.1, tempC: 30 });
    const feed = create('feedings', { ...day('2026-11-17'), meal: 1, feedKg: 14 });
    const twice = create('feedings', { ...day('2026-11-17'), meal: 1, feedKg: 15 }); // same meal, second entry
    expertPhone.enqueue(farmF, evening as never);
    expertPhone.enqueue(farmF, feed as never);
    expertPhone.enqueue(farmF, twice as never);
    ownerPhone.enqueue(farmF, create('survival_estimates', { ...day('2026-11-17'), survivalPct: 82 }) as never);

    const a = await syncFarm(farmF, expertPhone, transport(expertToken));
    expect(a).toMatchObject({ applied: 2, rejected: 1, conflicts: 0, complete: true });
    // The refused entry stays on the phone with its reason; nothing is dropped silently.
    const refused = expertPhone.outbox.find((e) => e.op.opId === twice.opId);
    expect(refused).toMatchObject({ status: 'rejected', result: { reason: 'duplicate_slot' } });

    // Lost answer: the phone resends an op the server already applied.
    expertPhone.outbox.find((e) => e.op.opId === evening.opId)!.status = 'pending';
    const again = await syncFarm(farmF, expertPhone, transport(expertToken));
    expect(again.applied).toBe(1);
    expect(expertPhone.outbox.find((e) => e.op.opId === evening.opId)?.result).toMatchObject({ repeated: true });

    await syncFarm(farmF, ownerPhone, transport(ownerToken));
    await syncFarm(farmF, expertPhone, transport(expertToken));
    const snapshot = (s: MemoryStore) =>
      [...s.records.entries()]
        .map(([entity, rows]) => [entity, [...rows.values()].map((r) => JSON.stringify(r)).sort()] as const)
        .sort(([x], [y]) => x.localeCompare(y));
    expect(snapshot(ownerPhone)).toEqual(snapshot(expertPhone));
    expect(ownerPhone.state.get(farmF)?.after).toBe(expertPhone.state.get(farmF)?.after);
    const evenings = [...ownerPhone.table('water_readings').values()].filter((r) => r.slot === 'evening');
    expect(evenings).toHaveLength(1);
  });

  it('after a server restore the phone starts over and resends what it had sent', async () => {
    const phone = new MemoryStore();
    await syncFarm(farmF, phone, transport(expertToken));
    const op = create('mortalities', { ...day('2026-11-17'), count: 3 });
    phone.enqueue(farmF, op as never);
    await syncFarm(farmF, phone, transport(expertToken));
    // Simulate a restore: a new epoch.
    await admin.query(`update farm_sync set epoch = uuidv7() where farm_id = $1`, [farmF]);
    const r = await syncFarm(farmF, phone, transport(expertToken));
    expect(r.complete).toBe(true);
    expect(phone.outbox.find((e) => e.op.opId === op.opId)?.result).toMatchObject({ status: 'applied', repeated: true });
    const server = await pull(expertToken, { farmId: farmF, after: 0 });
    expect(phone.state.get(farmF)).toMatchObject({ epoch: server.body.epoch, after: server.body.next });
  });
});

describe('morning round submission', () => {
  it('returns one receipt per pond operation, serializes retries and preserves measurement time', async () => {
    const roundId = uuidv7();
    const base = { ...day('2026-11-24'), roundId, slot: 'morning', submittedAt: '2026-11-24T06:31:00+03:30' };
    const skip = { ...create('water_readings', { ...base, oxygenMgL: null, tempC: null, skipReason: 'other', skipNote: 'دستگاه در دسترس نبود' }),
      occurredAt: '2026-11-24T06:20:00+03:30' };
    const late = { ...create('water_readings', { ...base, oxygenMgL: 2.8, tempC: 28 }), occurredAt: '2026-11-24T07:00:00+03:30' };
    const [a, b] = await Promise.all([push(expertToken, farmF, [skip, late]).expect(200), push(expertToken, farmF, [skip, late]).expect(200)]);
    for (const response of [a,b]) expect(response.body.results).toMatchObject([
      { opId: skip.opId, status: 'applied' }, { opId: late.opId, status: 'rejected', reason: 'after_submission' },
    ]);
    expect([a,b].filter(r => r.body.results[0].repeated)).toHaveLength(1);
    const pulled = await pull(ownerToken, { farmId: farmF, after: 0 }).expect(200);
    const row = pulled.body.changes.find((c: {record:{id:string}}) => c.record.id === skip.recordId);
    expect(row.record).toMatchObject({ skipReason: 'other', roundId, occurredAt: '2026-11-24T02:50:00.000Z' });
    await push(otherToken, farmF, [skip]).expect(403);
    const unrelated = await push(otherToken, farmG, [skip]).expect(200);
    expect(unrelated.body.results[0]).toMatchObject({ status: 'rejected' });
    expect(unrelated.body.results[0].repeated).toBeUndefined();
  });
});

it('pins the accepted farm day, author and submission time for subsequent round rows', async () => {
  const submittedAt = '2026-11-25T07:00:00+03:30';
  const data = {...day('2026-11-25'), roundId:uuidv7(), submittedAt, slot:'morning', oxygenMgL:5.5, tempC:28.5};
  const row = { ...create('water_readings',data), occurredAt:'2026-11-25T06:42:00+03:30' };
  const a = await push(expertToken,farmF,[row]).expect(200);
  expect(a.body.results[0].status).toBe('applied');
  const changed = {...row,opId:uuidv7(),recordId:uuidv7(),data:{...data,submittedAt:'2026-11-25T07:02:00+03:30'}};
  const invalidDay = {...row,opId:uuidv7(),recordId:uuidv7(),data:{...data,localDate:'2026-11-24'}};
  const b = await push(expertToken,farmF,[changed,invalidDay]).expect(200);
  expect(b.body.results).toMatchObject([{reason:'round_mismatch'},{reason:'invalid_data'}]);
  const c = await push(ownerToken,farmF,[{...row,opId:uuidv7(),recordId:uuidv7()}]).expect(200);
  expect(c.body.results[0]).toMatchObject({reason:'round_mismatch'});
  await http().get('/me/farms/' + farmF + '/morning').set('authorization','Bearer ' + otherToken).expect(403);
});
