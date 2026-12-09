import 'reflect-metadata';
import type { INestApplication } from '@nestjs/common';
import { createDb, createFarmWithOwner, type Db, memberships, ponds, upsertUserByMobile, withUser } from '@abziyar/db';
import { fcr, survivalFraction, uuidv7 } from '@abziyar/domain';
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
  it('limits the farm staff directory and sync receipts to the active owner', async () => {
    const path = '/me/farms/' + farmF + '/staff';
    const result = await http().get(path).auth(ownerToken, { type: 'bearer' }).expect(200);
    expect(result.body.map((m: { mobile: string }) => m.mobile).sort())
      .toEqual(['+989123330001', '+989123330002']);
    expect(result.body.every((m: { lastReceivedAt: string | null }) => m.lastReceivedAt === null)).toBe(true);
    await http().get(path).auth(expertToken, { type: 'bearer' }).expect(403);
    await http().get(path).auth(otherToken, { type: 'bearer' }).expect(403);
  });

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
      'cycle_open',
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

  it('a phone whose cursor is past the last change is told to start over, even with the same epoch', async () => {
    const now = await pull(expertToken, { farmId: farmF, after: 0 }).expect(200);
    const p = await pull(expertToken, { farmId: farmF, after: now.body.next + 50, epoch: now.body.epoch }).expect(200);
    expect(p.body).toMatchObject({ epochChanged: true, epoch: now.body.epoch });
    expect(p.body.changes[0].seq).toBe(1);
    const same = await pull(expertToken, { farmId: farmF, after: now.body.next, epoch: now.body.epoch }).expect(200);
    expect(same.body).toMatchObject({ epochChanged: false, changes: [] });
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

it('accepts a phone clock a few minutes ahead and names a clock far ahead', async () => {
  const data = (ahead: number) => ({ ...day('2026-11-26'), roundId: uuidv7(), slot: 'evening', oxygenMgL: 5.1, tempC: 29,
    submittedAt: new Date(Date.now() + ahead).toISOString() });
  const row = (ahead: number) => ({ ...create('water_readings', data(ahead)), occurredAt: '2026-11-26T18:00:00+03:30' });
  const r = await push(expertToken, farmF, [row(2 * 60_000)]).expect(200);
  expect(r.body.results[0]).toMatchObject({ status: 'applied' });
  const far = await push(expertToken, farmF, [row(60 * 60_000)]).expect(200);
  expect(far.body.results[0]).toMatchObject({ status: 'rejected', reason: 'clock_ahead' });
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

it('delivers an independent oxygen alert before submission, merging retries without undoing action or correction', async () => {
  const path = '/me/farms/' + farmF;
  const id = uuidv7();
  const url = path + '/oxygen-alerts/' + id;
  const entered = new Date(Date.now() - 60000).toISOString();
  const acted = new Date(Date.now() - 30000).toISOString();
  const closed = new Date().toISOString();
  const body = { pondId: pond1, occurredAt: entered, oxygen: 2.8, threshold: 4 };
  const write = (token: string, data: object) => http().put(url).auth(token, { type: 'bearer' }).send(data);
  await http().put(path + '/critical-steps').auth(expertToken, { type: 'bearer' }).send({steps:['تست']}).expect(403);
  await http().put(path + '/critical-steps').auth(ownerToken, { type: 'bearer' }).send({steps:['گام تأییدشده']}).expect(200);
  const form = await http().get(path + '/morning').auth(expertToken, { type: 'bearer' }).expect(200);
  expect(form.body.criticalSteps).toEqual(['گام تأییدشده']);
  await write(otherToken, body).expect(403);
  await write(expertToken, body).expect(200);
  const first = await http().get(path + '/oxygen-alerts').auth(ownerToken, { type: 'bearer' }).expect(200);
  expect(first.body.find((a: {id: string}) => a.id === id)).toMatchObject({ oxygen: 2.8, actionAt: null, closedAt: null });
  await Promise.all([write(expertToken, {...body, actionAt: acted}).expect(200), write(expertToken, body).expect(200)]);
  await write(expertToken, {...body, closedAt: closed}).expect(200);
  await write(expertToken, body).expect(200);
  await write(expertToken, {...body, oxygen: 2.5}).expect(409);
  await http().get(path + '/oxygen-alerts').auth(otherToken, { type: 'bearer' }).expect(403);
  const delivered = await http().get(path + '/oxygen-alerts').auth(ownerToken, { type: 'bearer' }).expect(200);
  expect(delivered.body.filter((a: {id: string}) => a.id === id)).toEqual([expect.objectContaining({ actionAt: acted, closedAt: closed })]);
});

it('lists the oxygen alert in «اعلان‌ها» for the owner, keeps read marks and settings per person (ع۲)', async () => {
  const auth = (t: string) => ({ authorization: 'Bearer ' + t });
  const owner = await http().get('/me/notifications').set(auth(ownerToken)).expect(200);
  const alert = owner.body.items.find((i: { kind: string; detail: { oxygen: number } }) => i.kind === 'alert' && i.detail.oxygen === 2.8);
  expect(alert).toMatchObject({ farmId: farmF, read: false, detail: { pond: '1', threshold: 4 } });
  expect(owner.body.unread).toBeGreaterThan(0);
  // The expert recorded it, so it is not news to them; another farm's owner never sees it.
  const expert = await http().get('/me/notifications').set(auth(expertToken)).expect(200);
  expect(expert.body.items.some((i: { id: string }) => i.id === alert.id)).toBe(false);
  const other = await http().get('/me/notifications').set(auth(otherToken)).expect(200);
  expect(other.body.items.some((i: { id: string }) => i.id === alert.id)).toBe(false);
  await http().post('/me/notifications/read').set(auth(ownerToken)).send({ ids: [alert.id] }).expect(204);
  const one = await http().get('/me/notifications').set(auth(ownerToken)).expect(200);
  expect(one.body.items.find((i: { id: string }) => i.id === alert.id).read).toBe(true);
  await http().post('/me/notifications/read').set(auth(ownerToken)).send({}).expect(204);
  expect((await http().get('/me/notifications').set(auth(ownerToken)).expect(200)).body.unread).toBe(0);
  await http().put('/me/notification-settings').set(auth(ownerToken)).send({ critical: false }).expect(400);
  await http().put('/me/notification-settings').set(auth(ownerToken)).send({ day: false, quiet: { on: true, from: '23:00', to: '05:00' } }).expect(200);
  await http().put('/me/notification-settings').set(auth(ownerToken)).send({ other: false }).expect(200);
  expect((await http().get('/me/notification-settings').set(auth(ownerToken)).expect(200)).body)
    .toEqual({ day: false, other: false, quiet: { on: true, from: '23:00', to: '05:00' } });
  expect((await http().get('/me/notification-settings').set(auth(expertToken)).expect(200)).body).toEqual({});
});

it('saves the name, moves sign-in to a confirmed new number and signs other devices out (ع۱)', async () => {
  const auth = (t: string) => ({ authorization: 'Bearer ' + t });
  await http().post('/me/profile').set(auth(otherToken)).send({ fullName: 'x' }).expect(400);
  await http().post('/me/profile').set(auth(otherToken)).send({ fullName: 'رضا نادری' }).expect(201);
  const me = await http().get('/me').set(auth(otherToken)).expect(200);
  expect(me.body.user.fullName).toBe('رضا نادری');
  await http().post('/auth/mobile/request').set(auth(otherToken)).send({ mobile: '09123330001' }).expect(409);
  const r = await http().post('/auth/mobile/request').set(auth(otherToken)).send({ mobile: '09123330009' }).expect(200);
  const code = sms.sent.filter((s) => s.mobile === '+989123330009').at(-1)!.code;
  await http().post('/auth/mobile/verify').set(auth(otherToken)).send({ challengeId: r.body.challengeId, code: code === '00000' ? '11111' : '00000' }).expect(401);
  await http().post('/auth/mobile/verify').set(auth(otherToken)).send({ challengeId: r.body.challengeId, code }).expect(200);
  expect((await http().get('/me').set(auth(otherToken)).expect(200)).body.user.mobile).toBe('+989123330009');
  // A new code to the same number waits out its resend time; the test skips that wait.
  await admin.query('delete from otp_challenges where mobile = $1', ['+989123330009']);
  const second = await signIn('+989123330009');
  await http().post('/auth/devices/revoke-others').set(auth(second)).expect(204);
  const devices = await http().get('/auth/devices').set(auth(second)).expect(200);
  expect(devices.body).toHaveLength(1);
  otherToken = second;
});

it('serves only published meal targets for the current farm day and active cycle', async () => {
  const load = () => http().get('/me/farms/' + farmF + '/morning').auth(expertToken, {type:'bearer'}).expect(200);
  const original = (await admin.query('select daily_schedule from farms where id = $1',[farmF])).rows[0].daily_schedule;
  const { body: farm } = await load();
  const target = {cycleId:cycle1, meal:12, kg:6.5};
  const plan = {day:farm.day,items:[],publishedFeedTargets:[target, {...target,cycleId:uuidv7()}, {...target,meal:13}, {...target,kg:-1}]};
  try {
    await admin.query('update farms set daily_schedule=$1 where id=$2',[plan,farmF]);
    const served = (await load()).body;
    expect(served.feedTargets).toEqual([target]);
    // Oxygen twice a day: the evening round is on the list even when the owner's plan leaves it out.
    expect(served.schedule).toContainEqual({ title: 'اکسیژن و دمای عصر' });
    await admin.query('update farms set daily_schedule=$1 where id=$2',[{...plan,day:'2000-01-01'},farmF]);
    expect((await load()).body.feedTargets).toEqual([]);
  } finally {
    await admin.query('update farms set daily_schedule=$1 where id=$2',[original,farmF]);
  }
});

it('shows a round sent from another phone as done (today on each pond, per slot)', async () => {
  const get = (q = '') => http().get('/me/farms/' + farmF + '/morning' + q).auth(expertToken, { type: 'bearer' }).expect(200);
  const farmDay = (await get()).body.day;
  const op = create('water_readings', { ...day(farmDay), slot: 'morning', oxygenMgL: 5.1, tempC: 28.2 });
  try {
    expect((await push(ownerToken, farmF, [op])).body.results[0].status).toBe('applied');
    const pond = (b: { ponds: { id: string; today: unknown }[] }) => b.ponds.find((p) => p.id === pond1)!.today;
    expect(pond((await get()).body)).toMatchObject({ oxygen: 5.1, temp: 28.2, skipped: null });
    expect(pond((await get('?slot=evening')).body)).toBeNull();
  } finally {
    await admin.query('delete from water_readings where id = $1', [op.recordId]);
  }
});

it('projects the latest dated survival method and restricts corrections to the farm owner', async () => {
  const context = async () => (await http().get('/me/farms/' + farmF + '/morning')
    .auth(ownerToken, { type: 'bearer' }).expect(200)).body;
  const latest = (body: { directory: { cycleId: string; survival: unknown }[] }) =>
    body.directory.find(p => p.cycleId === cycle1)?.survival;
  const op = create('survival_estimates', { ...day('2026-11-21'), survivalPct: 73, method: 'cast_net' });
  expect((await push(expertToken, farmF, [op])).body.results[0].status).toBe('applied');
  expect(latest(await context())).toEqual({ day: '2026-11-21', percent: 73, method: 'cast_net' });
  const edit = { opId: uuidv7(), recordId: op.recordId, occurredAt: at, kind: 'update',
    entity: 'survival_estimates', baseVersion: 1, data: { method: 'harvest_count' } };
  expect((await push(expertToken, farmF, [edit])).body.results[0]).toMatchObject({ status: 'rejected', reason:'not_allowed' });
  expect((await push(ownerToken, farmF, [{...edit, opId: uuidv7()}])).body.results[0]).toMatchObject({ status:'applied', version:2 });
  expect(latest(await context())).toEqual({ day: '2026-11-21', percent: 73, method: 'harvest_count' });
});

it('keeps what the expert sent locked: only the owner corrects a meal, a loss or a reading (Mahdi 2026-12-09)', async () => {
  const when = '2026-11-22T17:30:00+03:30';
  const sent = [
    create('feedings', { ...day('2026-11-22'), meal: 2, feedKg: 9 }),
    create('mortalities', { ...day('2026-11-22'), weightKg: 1.5 }),
    create('water_readings', { ...day('2026-11-22'), slot: 'evening', roundId: uuidv7(), submittedAt: when, oxygenMgL: 5.1, tempC: 28 }),
  ].map((op) => ({ ...op, occurredAt: when }));
  const results = (await push(expertToken, farmF, sent).expect(200)).body.results as { status: string }[];
  expect(results.map((r) => r.status)).toEqual(['applied', 'applied', 'applied']);
  const edits = [{ feedKg: 10 }, { weightKg: 2 }, { oxygenMgL: 6 }].map((data, i) => ({ opId: uuidv7(), recordId: sent[i]!.recordId,
    occurredAt: when, kind: 'update', entity: sent[i]!.entity, baseVersion: 1, data }));
  for (const edit of edits)
    expect((await push(expertToken, farmF, [edit]).expect(200)).body.results[0]).toMatchObject({ status: 'rejected', reason: 'not_allowed' });
  expect((await push(ownerToken, farmF, [{ ...edits[0]!, opId: uuidv7() }]).expect(200)).body.results[0]).toMatchObject({ status: 'applied', version: 2 });
});

it('summarises a pond over a chosen span for the owner (boards م۳-۱ to م۳-۳)', async () => {
  const path = '/me/farms/' + farmF + '/ponds/' + pond1 + '/summary';
  const get = (query: Record<string, string>, token = ownerToken) => http().get(path).query(query).auth(token, { type: 'bearer' });
  const { body } = await get({ from: '2026-11-15', to: '2026-11-21' }).expect(200);
  expect(body).toMatchObject({ range: 'custom', cycle: { id: cycle1, stockedOn: '2026-05-01', stockedCount: 400000 }, harvestKg: 0 });
  expect(body.survival).toMatchObject({ day: '2026-11-21', pct: 73 });
  expect(body.facts).toEqual({ stockedBiomassKg: expect.any(Number), harvests: [], transfersIn: [], transfersOut: [],
    mortalities: expect.any(Array), biometries: expect.any(Array) });
  expect(body.days.map((d: { day: string }) => d.day)).toEqual(['2026-11-15', '2026-11-16', '2026-11-17', '2026-11-18', '2026-11-19', '2026-11-20', '2026-11-21']);
  expect(body.days[1]).toMatchObject({ morning: 4.2, evening: null });
  expect(body.days[1].feedKg).toBeGreaterThanOrEqual(12.5);
  expect(body.feedTotalKg).toBeGreaterThanOrEqual(12.5);
  const reading = body.records.find((r: { kind: string; data: { oxygenMgL?: number } }) => r.kind === 'water_readings' && r.data.oxygenMgL === 4.2);
  expect(reading).toMatchObject({ data: { slot: 'morning' }, version: expect.any(Number) });
  expect(reading).toHaveProperty('actor');
  expect(reading.receivedAt).toEqual(expect.any(String));
  // The default span is the last seven farm days, here after the records above.
  const week = (await get({}).expect(200)).body;
  expect(week.range).toBe('7');
  expect(week.days).toHaveLength(7);
  expect(week.records.filter((r: { kind: string }) => r.kind === 'water_readings')).toEqual([]);
  expect(reading.at).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  await get({}, otherToken).expect(403);
});

describe('reports and corrections (boards ک۶-۳, ک۶-۴, م۸)', () => {
  it('a colleague reports, the owner corrects with a reason within the window, and the history keeps both', async () => {
    const as = (token: string) => ({ Authorization: 'Bearer ' + token });
    const base = '/me/farms/' + farmF;
    const op = create('mortalities', { ...day('2026-11-25'), weightKg: 50 });
    expect((await push(expertToken, farmF, [op])).body.results[0].status).toBe('applied');
    const report = { id: uuidv7(), entity: 'mortalities', recordId: op.recordId, proposed: { weightKg: 5 }, note: 'یک صفر اضافه', occurredAt: at };
    const sent = await http().post(base + '/reports').set(as(expertToken)).send(report).expect(200);
    expect((await http().post(base + '/reports').set(as(expertToken)).send(report).expect(200)).body).toEqual(sent.body);
    await http().post(base + '/reports').set(as(expertToken)).send({ ...report, id: uuidv7(), note: ' ' }).expect(400);
    await http().post(base + '/reports').set(as(expertToken)).send({ ...report, id: uuidv7(), proposed: { feedKg: 2 } }).expect(400);
    await http().post('/me/farms/' + farmG + '/reports').set(as(otherToken)).send({ ...report, id: uuidv7() }).expect(404);

    const open = (await http().get(base + '/reports').set(as(ownerToken)).expect(200)).body;
    expect(open.find((r: { id: string }) => r.id === report.id)).toMatchObject({
      entity: 'mortalities', note: 'یک صفر اضافه', proposed: { weightKg: 5 }, resolution: null, mine: false, version: 1,
      record: { weight_kg: 50 }, deadline: expect.any(String),
    });

    const fix = { entity: 'mortalities', recordId: op.recordId, baseVersion: 1, data: { weightKg: 5 }, reason: 'گزارش کارشناس: یک صفر اضافه', reportId: report.id };
    await http().post(base + '/corrections').set(as(expertToken)).send(fix).expect(403);
    await http().post(base + '/corrections').set(as(ownerToken)).send({ ...fix, reason: '' }).expect(400);
    expect((await http().post(base + '/corrections').set(as(ownerToken)).send(fix).expect(200)).body).toMatchObject({ status: 'applied', version: 2 });
    // A second correction from the version the owner saw before is a conflict, never a silent overwrite.
    expect((await http().post(base + '/corrections').set(as(ownerToken)).send({ ...fix, reportId: null, data: { weightKg: 6 } }).expect(200)).body)
      .toMatchObject({ status: 'conflict', currentVersion: 2 });
    await http().post(base + '/reports/' + report.id + '/keep').set(as(ownerToken)).expect(404);

    const mine = (await http().get(base + '/reports').set(as(expertToken)).expect(200)).body;
    expect(mine.find((r: { id: string }) => r.id === report.id)).toMatchObject({ resolution: 'corrected', mine: true, record: { weight_kg: 5 }, version: 2 });
    const history = (await http().get(base + '/records/mortalities/' + op.recordId + '/history').set(as(expertToken)).expect(200)).body;
    expect(history.versions).toEqual([
      expect.objectContaining({ version: 2, values: { weightKg: 5 }, reason: 'گزارش کارشناس: یک صفر اضافه', report: report.id, kind: 'corrected' }),
      expect.objectContaining({ version: 1, values: { weightKg: 50 }, reason: null, kind: 'recorded' }),
    ]);

    // م۸-۴: after the window nobody corrects it, the owner included.
    await admin.query("update mortalities set created_at = now() - interval '49 hours' where id = $1", [op.recordId]);
    expect((await http().post(base + '/corrections').set(as(ownerToken)).send({ ...fix, reportId: null, baseVersion: 2, data: { weightKg: 4 } }).expect(200)).body)
      .toMatchObject({ status: 'rejected', reason: 'edit_window_passed' });
    const keepMe = { ...report, id: uuidv7() };
    await http().post(base + '/reports').set(as(expertToken)).send(keepMe).expect(200);
    expect((await http().post(base + '/reports/' + keepMe.id + '/keep').set(as(ownerToken)).expect(200)).body).toEqual({ id: keepMe.id, resolution: 'kept' });
  });
});

describe('cycles, harvests and thresholds (boards ک۹, ک۱۱)', () => {
  it('the expert starts a cycle, a partial harvest keeps it open and a final one closes it', async () => {
    const pond = await withUser(db, (await admin.query("select user_id from memberships where farm_id = $1 and role = 'owner'", [farmF])).rows[0].user_id,
      async (tx) => (await tx.insert(ponds).values({ farmId: farmF, label: '7', areaM2: 3000 }).returning({ id: ponds.id }))[0]!.id);
    const cycle = uuidv7();
    const start = create('pond_cycles', { pondId: pond, stockedOn: '2026-11-01', stockedCount: 180000, targetHarvestG: null, closedOn: null,
      hatchery: 'تکثیر نمونه، بوشهر', batch: null, initialWeightMg: null }, cycle);
    expect((await push(expertToken, farmF, [start])).body.results[0].status).toBe('applied');
    const again = create('pond_cycles', { pondId: pond, stockedOn: '2026-11-02', stockedCount: 5, targetHarvestG: null, closedOn: null });
    expect((await push(ownerToken, farmF, [again])).body.results[0]).toMatchObject({ status: 'rejected', reason: 'cycle_open' });
    const on = (localDate: string) => ({ pondId: pond, cycleId: cycle, localDate });
    const r = await push(expertToken, farmF, [
      create('harvests', { ...on('2026-11-20'), kind: 'partial', weightKg: 450, avgWeightG: 13.5 }),
      create('harvests', { ...on('2026-11-21'), kind: 'partial', weightKg: 450 }),
      create('harvests', { ...on('2026-11-22'), kind: 'final', weightKg: 1200, countPerKg: 70, buyer: 'خریدار', pricePerKg: 350000 }),
      create('mortalities', { ...on('2026-11-23'), count: 3 }),
    ]);
    expect(r.body.results.map((x: { status: string; reason?: string }) => x.reason ?? x.status)).toEqual(['applied', 'invalid_data', 'applied', 'cycle_closed']);
    expect((await admin.query('select closed_on::text from pond_cycles where id = $1', [cycle])).rows[0].closed_on).toBe('2026-11-22');
    const context = (await http().get('/me/farms/' + farmF + '/morning').auth(expertToken, { type: 'bearer' }).expect(200)).body;
    expect(context.hatcheries).toContain('تکثیر نمونه، بوشهر');
    expect(context.directory.find((p: { id: string }) => p.id === pond)).toMatchObject({ cycleId: null, lastClosedOn: '2026-11-22', harvest: null });
  });

  it('the owner and the expert set thresholds within range, and the last change is named', async () => {
    const base = '/me/farms/' + farmF + '/thresholds';
    await http().put(base).auth(expertToken, { type: 'bearer' }).send({ pondId: null, field: 'oxygen', value: 4 }).expect(200);
    await http().put(base).auth(ownerToken, { type: 'bearer' }).send({ pondId: null, field: 'mortality', value: 40 }).expect(200);
    await http().put(base).auth(ownerToken, { type: 'bearer' }).send({ pondId: pond1, field: 'oxygen', value: 4.5 }).expect(200);
    await http().put(base).auth(ownerToken, { type: 'bearer' }).send({ pondId: pond1, field: 'oxygen', value: 9 }).expect(400);
    // Only the owner removes a threshold (Mahdi, 2026-12-09).
    await http().put(base).auth(expertToken, { type: 'bearer' }).send({ pondId: pond1, field: 'oxygen', value: null }).expect(403);
    await http().put('/me/farms/' + farmG + '/thresholds').auth(expertToken, { type: 'bearer' }).send({ pondId: null, field: 'oxygen', value: 4 }).expect(403);
    const t = (await http().get(base).auth(expertToken, { type: 'bearer' }).expect(200)).body;
    expect(t).toMatchObject({ oxygen: 4, mortality: 40 });
    expect(t.ponds.find((p: { id: string }) => p.id === pond1)).toMatchObject({ oxygen: 4.5, mortality: null });
    expect(t.last).toMatchObject({ pondId: pond1, field: 'oxygen', at: expect.any(String) });
    await http().put(base).auth(ownerToken, { type: 'bearer' }).send({ pondId: pond1, field: 'oxygen', value: null }).expect(200);
    expect((await http().get(base).auth(ownerToken, { type: 'bearer' }).expect(200)).body.ponds.find((p: { id: string }) => p.id === pond1).oxygen).toBeNull();
    await http().put(base).auth(expertToken, { type: 'bearer' }).send({ pondId: null, field: 'mortality', value: null }).expect(403);
    await http().put(base).auth(ownerToken, { type: 'bearer' }).send({ pondId: null, field: 'mortality', value: null }).expect(200);
    expect((await http().get(base).auth(ownerToken, { type: 'bearer' }).expect(200)).body.mortality).toBeNull();
    await http().put(base).auth(ownerToken, { type: 'bearer' }).send({ pondId: null, field: 'mortality', value: 40 }).expect(200);
  });

  it('only the owner reorders the ponds, and the expert sees the new order (Mahdi, 2026-12-09)', async () => {
    const base = '/me/farms/' + farmF;
    const ids = (await admin.query('select id from ponds where farm_id = $1 order by sort_order, label, id', [farmF])).rows.map((r: { id: string }) => r.id);
    const flipped = [...ids].reverse();
    await http().put(base + '/ponds/order').auth(expertToken, { type: 'bearer' }).send({ ids: flipped }).expect(403);
    await http().put(base + '/ponds/order').auth(ownerToken, { type: 'bearer' }).send({ ids: flipped.slice(1) }).expect(400);
    await http().put(base + '/ponds/order').auth(ownerToken, { type: 'bearer' }).send({ ids: flipped }).expect(200);
    const seen = (await http().get(base + '/thresholds').auth(expertToken, { type: 'bearer' }).expect(200)).body.ponds.map((p: { id: string }) => p.id);
    expect(seen).toEqual(flipped);
    await http().put(base + '/ponds/order').auth(ownerToken, { type: 'bearer' }).send({ ids }).expect(200);
  });

  it('the owner adds a pond, split into sections, and a taken name is refused (boards م۱۰-۲, م۱۰-۴)', async () => {
    const base = '/me/farms/' + farmF + '/ponds';
    const body = { label: '9', type: 'earthen', areaM2: 2500, depthM: 1.4, sections: 4 };
    await http().post(base).auth(expertToken, { type: 'bearer' }).send(body).expect(403);
    const r = (await http().post(base).auth(ownerToken, { type: 'bearer' }).send(body).expect(201)).body;
    expect(r.ponds.map((p: { label: string }) => p.label)).toEqual(['9a', '9b', '9c', '9d']);
    expect((await admin.query("select area_m2::float8 as a from ponds where farm_id = $1 and label = '9c'", [farmF])).rows[0].a).toBe(625);
    expect((await http().post(base).auth(ownerToken, { type: 'bearer' }).send({ ...body, sections: 2 }).expect(409)).body.code).toBe('label_taken');
    await http().post(base).auth(ownerToken, { type: 'bearer' }).send({ ...body, sections: 1 }).expect(400);
    const one = (await http().post(base).auth(ownerToken, { type: 'bearer' }).send({ label: 'نرسری 1', type: 'nursery', areaM2: 400, depthM: 1, sections: null }).expect(201)).body;
    expect(one.ponds).toHaveLength(1);
  });

  it('a nursery moves into ponds: each destination starts its cycle, the source closes and its feed is shared (boards ک۱۲)', async () => {
    const owner = (await admin.query("select user_id from memberships where farm_id = $1 and role = 'owner'", [farmF])).rows[0].user_id;
    const [nursery, a, b] = await withUser(db, owner, async (tx) =>
      (await tx.insert(ponds).values([{ farmId: farmF, label: 'N1', type: 'nursery' }, { farmId: farmF, label: 'T1' }, { farmId: farmF, label: 'T2' }])
        .returning({ id: ponds.id })).map((p) => p.id)) as [string, string, string];
    const source = uuidv7();
    expect((await push(expertToken, farmF, [create('pond_cycles', { pondId: nursery, stockedOn: '2026-10-01', stockedCount: 1000000,
      targetHarvestG: null, closedOn: null, hatchery: 'تکثیر جنوب' }, source)])).body.results[0].status).toBe('applied');
    expect((await push(expertToken, farmF, [create('feedings', { pondId: nursery, cycleId: source, localDate: '2026-10-20', meal: 1, feedKg: 520 })]))
      .body.results[0].status).toBe('applied');
    const ca = uuidv7(); const cb = uuidv7();
    const start = (pondId: string, id: string, count: number) => create('pond_cycles', { pondId, stockedOn: '2026-10-01', stockedCount: count,
      targetHarvestG: null, closedOn: null, hatchery: 'تکثیر جنوب', sourceCycleId: source }, id);
    const move = (toPondId: string, toCycleId: string, count: number, closesSource: boolean) => create('transfers', { pondId: nursery, cycleId: source,
      localDate: '2026-11-06', toPondId, toCycleId, closesSource, weightKg: count * 0.0024, count, avgWeightG: 2.4 });
    const bad = create('transfers', { pondId: nursery, cycleId: source, localDate: '2026-11-06', toPondId: nursery, toCycleId: source,
      closesSource: false, count: 1 });
    const r = await push(expertToken, farmF, [start(a, ca, 175000), start(b, cb, 525000), bad, move(a, ca, 175000, false), move(b, cb, 525000, true)]);
    expect(r.body.results.map((x: { status: string; reason?: string }) => x.reason ?? x.status)).toEqual(['applied', 'applied', 'invalid_data', 'applied', 'applied']);
    expect((await admin.query('select closed_on::text from pond_cycles where id = $1', [source])).rows[0].closed_on).toBe('2026-11-06');
    const context = (await http().get('/me/farms/' + farmF + '/morning').auth(ownerToken, { type: 'bearer' }).expect(200)).body;
    const dest = context.directory.find((p: { id: string }) => p.id === a);
    expect(dest).toMatchObject({ cycleId: ca, stockedCount: 175000 });
    expect(dest.transferIn).toMatchObject({ from: 'N1', fromType: 'nursery', day: '2026-11-06', count: 175000, avgWeightG: 2.4,
      sourceStockedOn: '2026-10-01', sourceHatchery: 'تکثیر جنوب', sourceCount: 1000000, feedTotalKg: 520, share: 0.25 });
    expect(context.directory.find((p: { id: string }) => p.id === nursery)).toMatchObject({ cycleId: null, lastClosedOn: '2026-11-06' });
  });
});

it("reports the caller's own last receipt for the sent line of frame پ-۱", async () => {
  const context = async (token: string) => (await http().get('/me/farms/' + farmF + '/morning')
    .auth(token, { type: 'bearer' }).expect(200)).body;
  const op = create('survival_estimates', { ...day('2026-11-22'), survivalPct: 71, method: 'cast_net' });
  expect((await push(expertToken, farmF, [op])).body.results[0].status).toBe('applied');
  const expert = (await admin.query('select max(received_at) as at from sync_ops where farm_id = $1 and user_id = ' +
    '(select user_id from sync_ops where op_id = $2)', [farmF, op.opId])).rows[0].at;
  expect((await context(expertToken)).lastReceivedAt).toBe(new Date(expert).toISOString());
  const owner = (await context(ownerToken)).lastReceivedAt;
  expect(owner === null || Date.parse(owner) <= Date.now()).toBe(true);
  expect(owner).not.toBe(undefined);
});

describe('feed store and recorded meals', () => {
  it('counts a delivery or meal once, includes negative stock, and detects a stale recount', async () => {
    const path='/me/farms/'+farmF+'/inventory';
    const get=(token:string)=>http().get(path).set('Authorization','Bearer '+token);
    const add=(token:string,body:object)=>http().post(path+'/entries').set('Authorization','Bearer '+token).send(body);
    const {body:initial}=await get(expertToken).expect(200);
    const delivery={id:uuidv7(),item:{name:'خوراک آزمایش',bagKg:25},kind:'received',quantity:20,localDate:initial.day};
    await add(expertToken,delivery).expect(201);
    await add(expertToken,delivery).expect(201);
    await add(expertToken,{...delivery,quantity:21}).expect(409);
    await get(otherToken).expect(403);
    const {body:result}=await get(ownerToken).expect(200);
    const item=result.items.find((i:{name:string})=>i.name===delivery.item.name);
    expect(item.balance).toBe(20);
    const op=create('feedings',{...day(),meal:12,feedKg:25,feedItemId:item.id});
    expect((await push(expertToken,farmF,[op])).body.results[0].status).toBe('applied');
    expect((await push(expertToken,farmF,[op])).body.results[0].repeated).toBe(true);
    expect((await get(ownerToken)).body.items.find((i:{id:string})=>i.id===item.id).balance).toBe(-5);
    const round=(await get(ownerToken)).body.movements.find((m:{kind:string;meal:number})=>m.kind==='consumed'&&m.meal===12);
    expect(round).toMatchObject({kg:-25,ponds:1});
    expect(typeof round.at).toBe('string');
    const keeper=await upsertUserByMobile(db,'+989123330008');
    await admin.query("insert into memberships(farm_id,user_id,role) values($1,$2,'storekeeper')",[farmF,keeper]);
    const keeperToken=await signIn('+989123330008');
    const count={id:uuidv7(),localDate:initial.day,item:{id:item.id},kind:'counted',quantity:10,reason:'شمارش واقعی',expectedBalance:0};
    await add(expertToken,count).expect(403);
    await add(keeperToken,count).expect(409);
    await add(keeperToken,{...count,expectedBalance:-5}).expect(201);
    expect((await get(keeperToken)).body.items.find((i:{id:string})=>i.id===item.id).balance).toBe(10);

    const me = () => http().get('/me').auth(expertToken, { type: 'bearer' }).expect(200);
    expect((await me()).body.farms).toContainEqual(expect.objectContaining({
      id: farmF, role: 'farm_expert', hasStorekeeperRole: false,
    }));
    await expect(admin.query(
      "update memberships set has_storekeeper_role = true where farm_id = $1 and role = 'owner'", [farmF],
    )).rejects.toMatchObject({ code: '23514' });
    await admin.query(
      "update memberships set has_storekeeper_role = true where farm_id = $1 and role = 'farm_expert'", [farmF],
    );
    expect((await me()).body.farms).toContainEqual(expect.objectContaining({
      id: farmF, role: 'farm_expert', hasStorekeeperRole: true,
    }));
    const recount = { ...count, id: uuidv7(), quantity: 12, expectedBalance: 10 };
    await add(expertToken, recount).expect(201);
    await admin.query(
      "update memberships set has_storekeeper_role = false where farm_id = $1 and role = 'farm_expert'", [farmF],
    );
    await add(expertToken, { ...recount, id: uuidv7(), expectedBalance: 12 }).expect(403);
  });
});

it('closes the farm day once with omissions, accepts queued work, and locks new expert entries', async () => {
  const now=new Date();
  const day=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tehran'}).format(now);
  const url='/me/farms/'+farmF+'/days/'+day;
  const before=await http().get(url).auth(expertToken,{type:'bearer'}).expect(200);
  expect(before.body.closure).toBeNull();
  expect(before.body.rows.find((r:{task:string})=>r.task==='mortality').missing).toContain(pond1);
  await http().get(url).auth(otherToken,{type:'bearer'}).expect(403);
  const at=now.toISOString();
  const mortality={opId:uuidv7(),recordId:uuidv7(),kind:'create',entity:'mortalities',occurredAt:at,data:{pondId:pond1,cycleId:cycle1,localDate:day,weightKg:0}};
  const exchange={...mortality,opId:uuidv7(),recordId:uuidv7(),entity:'water_exchanges',data:{pondId:pond1,cycleId:cycle1,localDate:day,percent:15}};
  const closure={closedAt:new Date().toISOString(),pendingIds:[mortality.opId],missingAtClose:[{task:'evening',missing:[pond1]}]};
  await http().put(url+'/closure').auth(expertToken,{type:'bearer'}).send({...closure,missingAtClose:[{task:'evening',missing:[uuidv7()]}]}).expect(400);
  await http().put(url+'/closure').auth(ownerToken,{type:'bearer'}).send(closure).expect(403);
  const close=()=>http().put(url+'/closure').auth(expertToken,{type:'bearer'}).send(closure).expect(200);
  const [first,repeated]=await Promise.all([close(),close()]);
  expect(first.body.closure).toMatchObject({closedAt:closure.closedAt,waiting:1});
  expect(repeated.body.closure.receivedAt).toBe(first.body.closure.receivedAt);
  const sent=await push(expertToken,farmF,[mortality,exchange]).expect(200);
  expect(sent.body.results.map((r:{status:string})=>r.status)).toEqual(['applied','applied']);
  const owner=await http().get(url).auth(ownerToken,{type:'bearer'}).expect(200);
  expect(owner.body.closure).toMatchObject({waiting:0,rejected:0});
  expect(owner.body.rows.find((r:{task:string})=>r.task==='mortality').missing).not.toContain(pond1);
  expect(owner.body.ponds.find((p:{id:string})=>p.id===pond1)).toMatchObject({mortality:0,previousExchange:15});
  const evening=create('water_readings',{pondId:pond1,cycleId:cycle1,localDate:day,slot:'evening',oxygenMgL:5.4,tempC:29});
  expect((await push(ownerToken,farmF,[{...evening,occurredAt:at}])).body.results[0].status).toBe('applied');
  const afterOwnerEntry=await http().get(url).auth(ownerToken,{type:'bearer'}).expect(200);
  expect(afterOwnerEntry.body.rows.find((r:{task:string})=>r.task==='evening').missing).toContain(pond1);
  const late=await push(expertToken,farmF,[{...mortality,opId:uuidv7(Date.now()+1000),recordId:uuidv7()}]).expect(200);
  expect(late.body.results[0]).toMatchObject({status:'rejected',reason:'day_closed'});
});

describe('staff invitations (م۵-۱ to م۵-۴)', () => {
  it('the owner invites, the colleague signs in, and revoking ends access', async () => {
    const path = '/me/farms/' + farmF + '/staff';
    const r = await http().post(path).auth(ownerToken, { type: 'bearer' })
      .send({ mobile: '۰۹۳۵ ۲۲۲ ۴۴۵۵', name: 'رضا موسوی', role: 'farm_expert', storekeeper: true }).expect(201);
    expect(r.body).toMatchObject({ status: 'invited', sms: true });
    expect(sms.invites.at(-1)).toEqual({ mobile: '+989352224455', farm: 'مزرعه ف', role: 'کارشناس مزرعه و انباردار' });
    await http().post(path).auth(ownerToken, { type: 'bearer' })
      .send({ mobile: '09352224455', role: 'storekeeper' }).expect(409);
    await http().post(path).auth(expertToken, { type: 'bearer' })
      .send({ mobile: '09352224466', role: 'storekeeper' }).expect(403);
    let list = (await http().get(path).auth(ownerToken, { type: 'bearer' }).expect(200)).body as
      { id: string; name: string; signedIn: boolean; hasStorekeeperRole: boolean; revokedAt: string | null }[];
    const reza = list.find((m) => m.id === r.body.id)!;
    expect(reza).toMatchObject({ name: 'رضا موسوی', signedIn: false, hasStorekeeperRole: true, revokedAt: null });
    await http().post(path + '/' + reza.id + '/invite').auth(ownerToken, { type: 'bearer' }).expect(200, { sms: true });

    const rezaToken = await signIn('+989352224455');
    list = (await http().get(path).auth(ownerToken, { type: 'bearer' }).expect(200)).body;
    expect(list.find((m) => m.id === reza.id)!.signedIn).toBe(true);

    await http().post(path + '/' + reza.id + '/revoke').auth(ownerToken, { type: 'bearer' }).expect(200);
    await http().post(path + '/' + reza.id + '/revoke').auth(ownerToken, { type: 'bearer' }).expect(404);
    await http().get('/me/farms/' + farmF + '/morning').auth(rezaToken, { type: 'bearer' }).expect((res) => {
      expect(res.status).toBeGreaterThanOrEqual(403);
    });
    // The owner's own access cannot be revoked here.
    const ownerId = list.find((m) => (m as { role?: string }).role === 'owner')!.id;
    await http().post(path + '/' + ownerId + '/revoke').auth(ownerToken, { type: 'bearer' }).expect(404);
    // Inviting a revoked colleague again restores access.
    await http().post(path).auth(ownerToken, { type: 'bearer' })
      .send({ mobile: '09352224455', role: 'storekeeper' }).expect(201);
  });

  it('a push reports what the phone still holds for the owner\'s «در صف»', async () => {
    const path = '/me/farms/' + farmF + '/staff';
    await http().post('/sync/push').auth(expertToken, { type: 'bearer' })
      .send({ protocol: 1, farmId: farmF, ops: [], queued: 3 }).expect(400);
    let list = (await http().get(path).auth(ownerToken, { type: 'bearer' }).expect(200)).body as { mobile: string; queued: number | null }[];
    expect(list.find((m) => m.mobile === '+989123330002')!.queued).toBeNull();
    const op = create('mortalities', { ...day('2026-11-18'), count: 2 });
    await http().post('/sync/push').auth(expertToken, { type: 'bearer' })
      .send({ protocol: 1, farmId: farmF, ops: [op], queued: 3 }).expect(200);
    list = (await http().get(path).auth(ownerToken, { type: 'bearer' }).expect(200)).body;
    expect(list.find((m) => m.mobile === '+989123330002')!.queued).toBe(3);
  });
  it('records sent after a revoke wait for the owner (م۶): approve counts them under the author, dismiss keeps them out', async () => {
    const staff = '/me/farms/' + farmF + '/staff';
    const review = '/me/farms/' + farmF + '/review';
    const invited = await http().post(staff).auth(ownerToken, { type: 'bearer' })
      .send({ mobile: '09135551020', name: 'امیر نادری', role: 'farm_expert' }).expect(201);
    const amirToken = await signIn('+989135551020');
    await http().post(staff + '/' + invited.body.id + '/revoke').auth(ownerToken, { type: 'bearer' }).expect(200);
    const members = (await http().get(staff).auth(ownerToken, { type: 'bearer' }).expect(200)).body as { id: string; name: string | null }[];
    expect(members.find((m) => m.id === invited.body.id)!.name).toBe('امیر نادری');

    const loss = create('mortalities', { ...day('2026-11-19'), count: 40 });
    const meal = create('feedings', { ...day('2026-11-19'), meal: 4, feedKg: 5 });
    const third = create('mortalities', { ...day('2026-11-20'), count: 3 });
    const edit = { ...create('mortalities', {}), kind: 'update', baseVersion: 1, data: { count: 1 } };
    const sent = await push(amirToken, farmF, [loss, meal, third, edit]).expect(200);
    expect(sent.body.results.map((r: { status: string }) => r.status)).toEqual(['held', 'held', 'held', 'rejected']);
    expect((await push(amirToken, farmF, [loss]).expect(200)).body.results[0]).toMatchObject({ status: 'held', repeated: true });
    // Still nothing for the revoked phone to read, and nothing in the farm's numbers.
    await pull(amirToken, { farmId: farmF, after: 0 }).expect(403);
    const before = (await pull(ownerToken, { farmId: farmF, after: 0, limit: 500 }).expect(200)).body.changes as { record: { id: string } }[];
    expect(before.some((c) => c.record.id === loss.recordId)).toBe(false);

    await http().get(review).auth(expertToken, { type: 'bearer' }).expect(200, []);
    const queue = (await http().get(review).auth(ownerToken, { type: 'bearer' }).expect(200)).body as
      { userId: string; opId: string; name: string; entity: string; pond: string; data: { count?: number } }[];
    expect(queue.map((h) => [h.entity, h.pond, h.name])).toEqual([
      ['mortalities', '1', 'امیر نادری'], ['feedings', '1', 'امیر نادری'], ['mortalities', '1', 'امیر نادری'],
    ]);
    const [first, second] = queue;
    await http().post(review + '/' + first!.userId + '/' + first!.opId + '/approve').auth(expertToken, { type: 'bearer' }).expect(404);
    await http().post(review + '/' + first!.userId + '/' + first!.opId + '/approve').auth(ownerToken, { type: 'bearer' }).expect(204);
    await http().post(review + '/' + first!.userId + '/' + first!.opId + '/approve').auth(ownerToken, { type: 'bearer' }).expect(404);
    await http().post(review + '/' + second!.userId + '/' + second!.opId + '/dismiss').auth(ownerToken, { type: 'bearer' }).expect(204);
    const all = await http().post(review + '/approve-all').auth(ownerToken, { type: 'bearer' }).expect(201);
    expect(all.body).toEqual({ approved: 1, failed: [] });
    await http().get(review).auth(ownerToken, { type: 'bearer' }).expect(200, []);

    const after = (await pull(ownerToken, { farmId: farmF, after: 0, limit: 500 }).expect(200)).body.changes as
      { record: { id: string; createdBy: string } }[];
    const written = after.filter((c) => [loss.recordId, meal.recordId, third.recordId].includes(c.record.id));
    expect(written.map((c) => c.record.id).sort()).toEqual([loss.recordId, third.recordId].sort());
    expect(new Set(written.map((c) => c.record.createdBy))).toEqual(new Set([invited.body.id]));
  });
});

describe('consultants (م۷, م۱۱)', () => {
  it('an owner asks, the consultant accepts or declines, the owner pays, renews and ends early', async () => {
    const as = (t: string) => ({ Authorization: `Bearer ${t}` });
    const base = '/me/farms/' + farmG;
    const ids = ['+989123330101', '+989123330102', '+989123330103'].map((m) => upsertUserByMobile(db, m));
    const [sadeghi, kazemi, fallahi] = await Promise.all(ids);
    const add = (id: string, name: string, specialty: string, capacity: number, extra: boolean) =>
      admin.query(
        `insert into consultants (user_id, full_name, specialty, city, years, fee_per_pond, capacity, accepts_extra, verified_at)
         values ($1, $2, $3, 'بوشهر', 10, 2500000, $4, $5, now())`, [id, name, specialty, capacity, extra]);
    await add(sadeghi!, 'محمد صادقی', 'کیفیت آب', 10, false);
    await add(kazemi!, 'نرگس کاظمی', 'کیفیت آب', 2, true);
    await add(fallahi!, 'مهدی فلاحی', 'کیفیت آب', 6, false);
    const made = (await http().post(base + '/ponds').set(as(otherToken)).send({ label: 'ک', type: 'earthen', areaM2: 1000, depthM: 1, sections: 4 }).expect(201)).body;
    const pondIds = made.ponds.map((p: { id: string }) => p.id) as string[];

    await http().get(base + '/consultants').set(as(ownerToken)).expect(403);
    const list = (await http().get(base + '/consultants').set(as(otherToken)).expect(200)).body.items;
    expect(list.map((c: { fullName: string }) => c.fullName)).toEqual(['محمد صادقی', 'مهدی فلاحی', 'نرگس کاظمی']);
    expect(list[0]).toMatchObject({ capacity: 10, used: 0, free: 10, fee: 2500000 });

    const body = { consultantId: kazemi, kind: 'new', pondIds, months: 3, sections: ['water', 'feed'], message: 'رشد کند' };
    expect((await http().post(base + '/consult-requests').set(as(otherToken)).send(body).expect(409)).body.code).toBe('full');
    const extra = (await http().post(base + '/consult-requests').set(as(otherToken)).send({ ...body, kind: 'extra' }).expect(201)).body.id;
    expect((await http().post(base + '/consult-requests').set(as(otherToken)).send({ ...body, consultantId: sadeghi }).expect(409)).body.code).toBe('pond_taken');
    const kToken = await signIn('+989123330102');
    await http().post(`/me/consult/requests/${extra}/decline`).set(as(kToken)).send({ reason: 'این ماه ظرفیت اضافه ندارم' }).expect(204);
    let rs = (await http().get(base + '/consult-requests').set(as(otherToken)).expect(200)).body.requests;
    expect(rs[0]).toMatchObject({ status: 'declined', declineReason: 'این ماه ظرفیت اضافه ندارم' });
    expect(rs[0].suggestions.map((c: { fullName: string }) => c.fullName)).toEqual(['محمد صادقی', 'مهدی فلاحی']);

    const sent = (await http().post(base + '/consult-requests').set(as(otherToken)).send({ ...body, consultantId: sadeghi }).expect(201)).body.id;
    expect((await http().get(base + '/consultants/' + sadeghi).set(as(otherToken)).expect(200)).body).toMatchObject({ used: 4, free: 6 });
    const sToken = await signIn('+989123330101');
    await http().post(`/me/consult/requests/${sent}/accept`).set(as(kToken)).expect(409);
    await http().post(`/me/consult/requests/${sent}/accept`).set(as(sToken)).expect(204);
    rs = (await http().get(base + '/consult-requests').set(as(otherToken)).expect(200)).body.requests;
    const accepted = rs.find((r: { id: string }) => r.id === sent);
    expect(accepted).toMatchObject({ status: 'accepted', ponds: ['کa', 'کb', 'کc', 'کd'] });
    expect(accepted.payments).toMatchObject([{ month: 1, amount: 10000000, status: 'due' }]);
    const notes = (await http().get('/me/notifications').set(as(otherToken)).expect(200)).body.items;
    expect(notes.filter((n: { kind: string }) => n.kind === 'consult').map((n: { detail: { status: string } }) => n.detail.status).sort()).toEqual(['accepted', 'declined']);

    const paid = (await http().post(`${base}/consult-payments/${accepted.payments[0].id}/pay`).set(as(otherToken)).expect(201)).body;
    expect(paid.tracking).toMatch(/^\d{9}$/);
    await http().post(`${base}/consult-payments/${accepted.payments[0].id}/pay`).set(as(otherToken)).expect(409);
    rs = (await http().get(base + '/consult-requests').set(as(otherToken)).expect(200)).body.requests;
    const active = rs.find((r: { id: string }) => r.id === sent);
    expect(active.status).toBe('active');
    expect(active.payments.map((p: { month: number; status: string }) => [p.month, p.status])).toEqual([[1, 'paid'], [2, 'due']]);
    expect(Date.parse(active.endsAt) - Date.parse(active.startsAt)).toBeGreaterThan(88 * 86400e3);

    const renewal = (await http().post(base + '/consult-requests').set(as(otherToken))
      .send({ ...body, consultantId: sadeghi, kind: 'renewal', renews: sent, months: 1 }).expect(201)).body.id;
    await http().post(base + '/consult-requests').set(as(otherToken))
      .send({ ...body, consultantId: sadeghi, kind: 'renewal', renews: sent, months: 1 }).expect(409);
    await http().post(`${base}/consult-requests/${sent}/end`).set(as(otherToken)).expect(204);
    rs = (await http().get(base + '/consult-requests').set(as(otherToken)).expect(200)).body.requests;
    expect(rs.find((r: { id: string }) => r.id === sent).status).toBe('ended');
    expect(rs.find((r: { id: string }) => r.id === sent).payments.map((p: { status: string }) => p.status)).toEqual(['paid', 'cancelled']);
    expect(rs.find((r: { id: string }) => r.id === renewal).status).toBe('cancelled');

    // Deadlines: a request left 3 days unanswered closes, and so does an accepted one left unpaid for 48 hours.
    const late = (await http().post(base + '/consult-requests').set(as(otherToken)).send({ ...body, consultantId: fallahi }).expect(201)).body.id;
    await admin.query("update consult_requests set sent_at = now() - interval '4 days' where id = $1", [late]);
    const again = (await http().post(base + '/consult-requests').set(as(otherToken)).send({ ...body, consultantId: sadeghi }).expect(201)).body.id;
    await http().post(`/me/consult/requests/${again}/accept`).set(as(sToken)).expect(204);
    await admin.query("update consult_requests set pay_by = now() - interval '1 minute' where id = $1", [again]);
    rs = (await http().get(base + '/consult-requests').set(as(otherToken)).expect(200)).body.requests;
    expect(rs.find((r: { id: string }) => r.id === late)).toMatchObject({ status: 'no_response' });
    expect(rs.find((r: { id: string }) => r.id === again)).toMatchObject({ status: 'payment_expired' });
    expect(rs.find((r: { id: string }) => r.id === again).payments[0].status).toBe('cancelled');
    await http().post(`${base}/consult-requests/${late}/cancel`).set(as(otherToken)).expect(409);

    await http().post(base + '/consult-invites').set(as(otherToken)).send({ mobile: '09121112233' }).expect(204);
    await http().post(`${base}/consultants/${sadeghi}/watch`).set(as(otherToken)).expect(204);
    expect((await http().get(base + '/consultants/' + sadeghi).set(as(otherToken)).expect(200)).body.watched).toBe(true);
  });
});

describe('history from Excel (م۱۲)', () => {
  it('an owner imports, fixes the rows left, sees the cycles and takes the import back', async () => {
    const as = (t: string) => ({ Authorization: `Bearer ${t}` });
    const base = '/me/farms/' + farmG + '/history-imports';
    const made = (await http().post('/me/farms/' + farmG + '/ponds').set(as(otherToken)).send({ label: 'ه', type: 'earthen', areaM2: 1000, depthM: 1, sections: 2 }).expect(201)).body;
    const [p1, p2] = made.ponds.map((p: { id: string }) => p.id) as string[];
    const records = [
      { kind: 'cycle', pondId: p1, date: '2025-04-21', data: { stockedOn: '2025-04-21', endedOn: '2025-09-01', stockedCount: 250000 } },
      { kind: 'cycle', pondId: p2, date: '2025-04-22', data: { stockedOn: '2025-04-22', endedOn: null, stockedCount: null }, warning: 'تعداد ذخیره‌سازی خالی' },
      { kind: 'feeding', pondId: p1, date: '2025-05-06', data: { kg: 5.5 } },
      { kind: 'feeding', pondId: p1, date: '2025-05-07', data: { kg: 6 } },
      { kind: 'water', pondId: p1, date: '2025-05-06', data: { oxygenAm: 3.1, oxygenPm: 2.8 } },
      { kind: 'biometry', pondId: p1, date: '2025-06-01', data: { avgG: 4.2 } },
      { kind: 'harvest', pondId: p1, date: '2025-09-01', data: { kg: 1250 } },
      { kind: 'stock', pondId: null, date: '2025-05-01', data: { item: 'خوراک ۲', kg: -125 } },
    ];
    const problems = [{ id: 'انبار:70', sheet: 'انبار', row: 70, where: 'انبار، سطر ۷۰', value: '۱۴۴۰/۰۸/۰۱', issue: 'تاریخ ناممکن', suggestion: '۱۴۰۴/۰۸/۰۱',
      draft: { kind: 'stock', item: 'خوراک ۲', kg: 40 } }];
    const body = { fileName: 'دفتر مزرعه ۱۴۰۴', fileKind: 'xlsx', sheets: 4, sizeBytes: 3_100_000, rowsOk: 8, rowsWarn: 1, rowsSkipped: 52, records, problems };

    await http().post(base).set(as(ownerToken)).send(body).expect(403);
    await http().post(base).set(as(otherToken)).send({ ...body, records: [{ ...records[2], pondId: crypto.randomUUID() }] }).expect(400);
    await http().post(base).set(as(otherToken)).send({ ...body, records: [{ ...records[2], data: { kg: -1 } }] }).expect(400);
    const one = (await http().post(base).set(as(otherToken)).send(body).expect(201)).body;
    expect(one).toMatchObject({ rowsOk: 8, canUndo: true, revertedAt: null, years: ['1404'],
      counts: { ponds: 2, cycles: 2, feeding: 2, water: 1, biometry: 1, harvest: 1, stock: 1 } });
    expect(one.problems).toHaveLength(1);

    const cycles = (await http().get(`${base}/${one.id}/cycles`).set(as(otherToken)).expect(200)).body.items;
    expect(cycles[0]).toMatchObject({ pond: 'هa', stockedCount: 250000, feedKg: 11.5, lastG: 4.2, harvestKg: 1250 });

    const fixed = (await http().post(`${base}/${one.id}/fix`).set(as(otherToken))
      .send({ rowsOk: 1, problems: [], records: [{ kind: 'stock', pondId: null, date: '2025-10-23', data: { item: 'خوراک ۲', kg: 40 } }] }).expect(200)).body;
    expect(fixed).toMatchObject({ rowsOk: 9, problems: [], counts: { stock: 2 } });
    expect((await http().get(base).set(as(otherToken)).expect(200)).body.items.map((i: { id: string }) => i.id)).toEqual([one.id]);

    const back = (await http().post(`${base}/${one.id}/revert`).set(as(otherToken)).expect(200)).body;
    expect(back).toMatchObject({ canUndo: false, counts: { cycles: 0, feeding: 0, stock: 0 } });
    expect(back.revertedAt).toBeTruthy();
    await http().post(`${base}/${one.id}/revert`).set(as(otherToken)).expect(409);
    await http().post(`${base}/${one.id}/fix`).set(as(otherToken)).send({ rowsOk: 0, problems: [], records: [] }).expect(409);

    // Seven days on, an import stays.
    const two = (await http().post(base).set(as(otherToken)).send(body).expect(201)).body;
    await admin.query("update history_imports set created_at = now() - interval '8 days' where id = $1", [two.id]);
    expect((await http().post(`${base}/${two.id}/revert`).set(as(otherToken)).expect(409)).body.error).toBe('too_late');
    await http().post(base + '/link').set(as(otherToken)).expect(204);
  });
});

describe('alert history (م۹)', () => {
  it('lists low oxygen, a day over the loss limit and a phone that sent late, for the owner only', async () => {
    const path = '/me/farms/' + farmF + '/alert-history';
    await http().get(path).auth(expertToken, { type: 'bearer' }).expect(403);
    await admin.query('update farms set mortality_threshold = 40 where id = $1', [farmF]);
    const op = create('mortalities', { ...day('2026-11-20'), weightKg: 120 });
    await http().post('/sync/push').auth(expertToken, { type: 'bearer' }).send({ protocol: 1, farmId: farmF, ops: [op] }).expect(200);
    await admin.query(`update mortalities set occurred_at = now() - interval '6 hours', created_at = now() - interval '1 hour' where id = $1`, [op.recordId]);
    const items = (await http().get(path).auth(ownerToken, { type: 'bearer' }).expect(200)).body as { kind: string; value: number; threshold: number; open: boolean; by: string | null; until: string | null }[];
    const loss = items.find((i) => i.kind === 'mortality' && i.value >= 120);
    expect(loss).toMatchObject({ threshold: 40, open: false });
    const late = items.find((i) => i.kind === 'sync');
    expect(late?.until).toBeTruthy();
    await admin.query('update farms set mortality_threshold = null where id = $1', [farmF]);
  });
});

describe('subscription (ع۳)', () => {
  it('bills each month for its active ponds and keeps the owner\'s deposit until the team confirms it', async () => {
    const path = '/me/farms/' + farmF + '/subscription';
    await http().get(path).auth(expertToken, { type: 'bearer' }).expect(403);
    const joined = (await admin.query('select created_at from farms where id = $1', [farmF])).rows[0].created_at;
    await admin.query(`update farms set created_at = now() - interval '75 days' where id = $1`, [farmF]);
    type B = { month: string; current: boolean; active: number; amount: number; status: string; dueOn: string; ponds: { from: string | null }[] };
    const state = (await http().get(path).auth(ownerToken, { type: 'bearer' }).expect(200)).body as { price: number; today: string; bills: B[] };
    expect(state.bills[0]!.current).toBe(true);
    const past = state.bills.find((b) => !b.current && b.active > 0)!;
    expect(past.amount).toBe(past.active * state.price);
    expect(['due', 'overdue']).toContain(past.status);
    const send = (body: object) => http().post(`${path}/${past.month}/payment`).auth(ownerToken, { type: 'bearer' }).send(body);
    await send({ tracking: '77', paidOn: state.today }).expect(400);
    await send({ tracking: '772019', paidOn: '2999-01-01' }).expect(400);
    await http().post(`${path}/${state.bills[0]!.month}/payment`).auth(ownerToken, { type: 'bearer' }).send({ tracking: '772019', paidOn: state.today }).expect(400);
    const after = (await send({ tracking: '772019', paidOn: state.today }).expect(200)).body as { bills: B[] };
    expect(after.bills.find((b) => b.month === past.month)!.status).toBe('waiting');
    await admin.query('update subscription_payments set confirmed_at = now() where farm_id = $1', [farmF]);
    await send({ tracking: '772020', paidOn: state.today }).expect(409);
    await admin.query('update farms set created_at = $2 where id = $1', [farmF, joined]);
  });
});

describe('cycle reports (ع۴)', () => {
  it('works out harvest, survival, weight and feed conversion from the cycle\'s records', async () => {
    const path = '/me/farms/' + farmF + '/cycle-reports';
    await http().get(path).auth(expertToken, { type: 'bearer' }).expect(403);
    const op = create('harvests', { ...day('2026-11-22'), kind: 'partial', weightKg: 100, avgWeightG: 20 });
    const sample = create('biometries', { ...day('2026-11-22'), sampleCount: 50, avgWeightG: 18 });
    const pushed = (await http().post('/sync/push').auth(expertToken, { type: 'bearer' }).send({ protocol: 1, farmId: farmF, ops: [op, sample] }).expect(200)).body;
    expect(pushed.results.map((x: { status: string }) => x.status)).toEqual(['applied', 'applied']);
    const body = (await http().get(path).auth(ownerToken, { type: 'bearer' }).expect(200)).body as { cycles: { cycleId: string; harvestKg: number; feedKg: number; survival: number; avgG: number; fcr: number; closedOn: string | null }[] };
    const r = body.cycles.find((c) => c.cycleId === cycle1)!;
    expect(r).toMatchObject({ harvestKg: 100, avgG: 20, closedOn: null });
    const records = (await http().get(`${path}/${cycle1}/records`).auth(ownerToken, { type: 'bearer' }).expect(200)).body as { kind: string }[];
    expect(records.some((x) => x.kind === 'harvest')).toBe(true);
    // The owner's pond page gets the harvest as an input of the population model (count = 100 kg ÷ 20 g = 5000).
    const pond = (await http().get('/me/farms/' + farmF + '/ponds/' + pond1 + '/summary').auth(ownerToken, { type: 'bearer' }).expect(200)).body;
    expect(pond.facts.harvests).toEqual([{ date: '2026-11-22', weightKg: 100, final: false, sampleAvgWeightG: 20 }]);
    // An open cycle: survival worked out from the losses, and the feed conversion of the population model, the same
    // figures the owner's pond page works out from the same records.
    const worked = survivalFraction({ stockedCount: pond.cycle.stockedCount, ...pond.facts, totalFeedKg: pond.feedTotalKg,
      latestSurvival: null, latestBiometry: pond.biometry && { date: pond.biometry.day, avgWeightG: pond.biometry.avgWeightG } });
    expect(r.survival).toBe(worked.ok ? worked.value * 100 : null);
    const expected = fcr({ stockedCount: pond.cycle.stockedCount, ...pond.facts, totalFeedKg: pond.feedTotalKg,
      latestSurvival: { date: pond.survival.day, fraction: pond.survival.pct / 100 },
      latestBiometry: pond.biometry && { date: pond.biometry.day, avgWeightG: pond.biometry.avgWeightG } });
    expect(expected.ok).toBe(true);
    expect(r.fcr).toBe(expected.ok ? expected.value : null);
    await http().get(`${path}/${crypto.randomUUID()}/records`).auth(ownerToken, { type: 'bearer' }).expect(404);
    expect((r as unknown as { forecast: unknown }).forecast).toBeNull();
    // د۴: the advisor's forecast for the final day, from the one made nearest ten days before, times the shrimp alive then.
    await admin.query(`insert into advisor_forecasts (farm_id, cycle_id, pond_id, made_on, for_day, weight_g)
      values ($1, $2, $3, '2026-11-21', '2026-11-24', 22), ($1, $2, $3, '2026-11-22', '2026-11-24', 30)`, [farmF, cycle1, pond1]);
    const fin = create('harvests', { ...day('2026-11-24'), kind: 'final', weightKg: 6000, avgWeightG: 22 });
    await http().post('/sync/push').auth(expertToken, { type: 'bearer' }).send({ protocol: 1, farmId: farmF, ops: [fin] }).expect(200);
    const after = (await http().get(path).auth(ownerToken, { type: 'bearer' }).expect(200)).body as { cycles: { cycleId: string; forecast: unknown }[] };
    expect(after.cycles.find((c) => c.cycleId === cycle1)!.forecast).toEqual({ kg: 6424, daysBefore: 3 });
  });
});

describe('feed loans (ب۳)', () => {
  it('lends feed to the owner\'s other farm, which confirms arrival and gives it back in parts', async () => {
    const owner = (await admin.query("select user_id from memberships where farm_id = $1 and role = 'owner'", [farmF])).rows[0].user_id;
    const farmB = await withUser(db, owner, (tx) => createFarmWithOwner(tx, { accountName: 'ف', farmName: 'مزرعه بندر' }));
    const keeper = await upsertUserByMobile(db, '+989123330201');
    await admin.query("insert into memberships(farm_id,user_id,role) values($1,$3,'storekeeper'),($2,$3,'storekeeper')", [farmF, farmB, keeper]);
    const kToken = await signIn('+989123330201');
    const as = { type: 'bearer' as const };
    const inv = (f: string) => http().get('/me/farms/' + f + '/inventory').auth(kToken, as).expect(200);
    const day = (await inv(farmF)).body.day as string;
    const item = { id: uuidv7() };
    await http().post('/me/farms/' + farmF + '/inventory/entries').auth(kToken, as)
      .send({ id: item.id, localDate: day, item: { name: 'دانه ۳', bagKg: 25 }, kind: 'received', quantity: 2000 }).expect(201);
    const waybill = '/me/farms/' + farmF + '/inventory/entries/';
    await http().put(waybill + uuidv7() + '/waybill/' + uuidv7()).auth(kToken, as).send({ mime: 'application/pdf', data: 'JVBERi0=' }).expect(409);
    await http().put(waybill + item.id + '/waybill/' + uuidv7()).auth(kToken, as).send({ mime: 'text/plain', data: 'aGk=' }).expect(400);
    await http().put(waybill + item.id + '/waybill/' + uuidv7()).auth(kToken, as).send({ mime: 'application/pdf', data: 'JVBERi0=' }).expect(204);
    const base = '/me/farms/' + farmF + '/feed-loans';
    const list = (await http().get(base).auth(kToken, as).expect(200)).body as { peers: { id: string }[] };
    expect(list.peers.map((p) => p.id)).toEqual([farmB]);
    await http().get(base).auth(otherToken, as).expect(403);
    const loan = { id: uuidv7(), kind: 'loan', peer: { farmId: farmB }, itemId: item.id, kg: 1000, localDate: day, dueOn: day };
    await http().post(base).auth(expertToken, as).send(loan).expect(403);
    await http().post(base).auth(kToken, as).send({ ...loan, peer: { farmId: farmG } }).expect(400);
    await http().post(base).auth(kToken, as).send(loan).expect(201);
    const stock = async (f: string) => ((await inv(f)).body.items as { name: string; balance: number }[]).find((i) => i.name === 'دانه ۳')?.balance;
    expect(await stock(farmF)).toBe(1000);
    const there = '/me/farms/' + farmB + '/feed-loans';
    type L = { id: string; incoming: boolean; status: string; remaining: number; canReturn: boolean };
    const incoming = ((await http().get(there).auth(kToken, as).expect(200)).body.loans as L[])[0]!;
    expect(incoming).toMatchObject({ incoming: true, status: 'transit', canReturn: false });
    expect(await stock(farmB)).toBeUndefined();
    await http().post(there + '/' + loan.id + '/arrive').auth(kToken, as).send({ kg: 980 }).expect(400);
    await http().post(there + '/' + loan.id + '/arrive').auth(kToken, as).send({ kg: 980, reason: 'کیسه پاره' }).expect(200);
    await http().post(there + '/' + loan.id + '/arrive').auth(kToken, as).send({ kg: 980, reason: 'کیسه پاره' }).expect(403);
    expect(await stock(farmB)).toBe(980);
    await http().post(base + '/' + loan.id + '/returns').auth(kToken, as).send({ id: uuidv7(), kg: 100, localDate: day }).expect(403);
    const back = { id: uuidv7(), kg: 300, localDate: day };
    await http().post(there + '/' + loan.id + '/returns').auth(kToken, as).send({ ...back, kg: 2000 }).expect(400);
    const after = (await http().post(there + '/' + loan.id + '/returns').auth(kToken, as).send(back).expect(200)).body.loans as L[];
    expect(after[0]).toMatchObject({ remaining: 680, status: 'open' });
    await http().post(there + '/' + loan.id + '/returns').auth(kToken, as).send(back).expect(200);
    expect(await stock(farmB)).toBe(680);
    expect(await stock(farmF)).toBe(1300);
    const moved = (await inv(farmF)).body.movements as { kind: string; reason: string }[];
    expect(moved.filter((m) => m.kind === 'loan').map((m) => m.reason)).toEqual(expect.arrayContaining(['قرض به مزرعه بندر', 'برگشت قرض از مزرعه بندر']));
    const outside = { id: uuidv7(), kind: 'loan', side: 'took', peer: { name: 'مزرعه همسایه', phone: '09120000000' }, itemId: item.id, kg: 500, localDate: day };
    const mine = (await http().post(base).auth(kToken, as).send(outside).expect(201)).body.loans as L[];
    expect(mine.find((l) => l.id === outside.id)).toMatchObject({ canReturn: true, status: 'open' });
    expect(await stock(farmF)).toBe(1800);
  });
});

describe('consultant side (ش۱ to ش۴)', () => {
  it('an invited consultant sends a profile, then answers, reads the farm, writes notes and sees earnings', async () => {
    const as = (t: string) => ({ Authorization: `Bearer ${t}` });
    const base = '/me/farms/' + farmG;
    await http().post(base + '/consult-invites').set(as(otherToken)).send({ mobile: '09121114455' }).expect(204);
    const cToken = await signIn('+989121114455');
    expect((await http().get('/me').set(as(cToken)).expect(200)).body).toMatchObject({ farms: [], consultant: 'new' });
    const fresh = (await http().get('/me/consultant').set(as(cToken)).expect(200)).body;
    expect(fresh).toMatchObject({ state: 'new', profile: null, files: [], share: 0.15 });
    expect(fresh.invitedBy[0].farm).toBeTruthy();
    const profile = { fullName: 'لیلا احمدی', city: 'بوشهر', topics: ['کیفیت آب', 'تغذیه و رشد'], years: 10, maxPonds: 1, maxFarms: 1,
      fee: 1800000, iban: 'IR120570000000001234567801' };
    await http().post('/me/consultant/submit').set(as(cToken)).send(profile).expect(400);
    const png = { mime: 'image/png', data: Buffer.from('png').toString('base64') };
    await http().put('/me/consultant/files/passport').set(as(cToken)).send(png).expect(400);
    for (const kind of ['id_front', 'id_back', 'degree']) await http().put('/me/consultant/files/' + kind).set(as(cToken)).send(png).expect(204);
    await http().put('/me/consultant/files/photo').set(as(cToken)).send(png).expect(204);
    expect((await http().get('/me/consultant').set(as(cToken)).expect(200)).body.files.map((f: { kind: string }) => f.kind)).toContain('photo');
    await http().delete('/me/consultant/files/photo').set(as(cToken)).expect(204);
    await http().delete('/me/consultant/files/degree').set(as(cToken)).expect(404);
    expect((await http().get('/me/consultant').set(as(cToken)).expect(200)).body.files.map((f: { kind: string }) => f.kind).sort()).toEqual(['degree', 'id_back', 'id_front']);
    await http().post('/me/consultant/submit').set(as(cToken)).send(profile).expect(204);
    await http().post('/me/consultant/submit').set(as(cToken)).send(profile).expect(403);
    const sent = (await http().get('/me/consultant').set(as(cToken)).expect(200)).body;
    expect(sent).toMatchObject({ state: 'review', profile: { fee: null, feeProposed: 1800000, iban: 'IR** **** **** **** 7801', maxPonds: 1 } });
    // ت۴-۱ (not built yet): the team verifies and approves the fee.
    const me = (await http().get('/me').set(as(cToken)).expect(200)).body.user.id;
    await admin.query(`update consultants set verified_at = now(), review_state = null, fee_per_pond = fee_proposed, fee_proposed = null,
      fee_proposed_at = null where user_id = $1`, [me]);
    await http().post('/me/consultant/settings').set(as(cToken)).send({ maxPonds: 1, maxFarms: 1, acceptsExtra: true, listed: true }).expect(204);

    const made = (await http().post(base + '/ponds').set(as(otherToken)).send({ label: 'ش', type: 'earthen', areaM2: 1000, depthM: 1, sections: 2 }).expect(201)).body;
    const pondIds = made.ponds.map((p: { id: string }) => p.id) as string[];
    const asked = (await http().post(base + '/consult-requests').set(as(otherToken))
      .send({ consultantId: me, kind: 'extra', pondIds, months: 3, sections: ['water', 'feed'], message: 'اکسیژن صبح پایین است' }).expect(201)).body.id;
    const open = (await http().get('/me/consultant').set(as(cToken)).expect(200)).body;
    expect(open.requests).toMatchObject([{ id: asked, status: 'pending', ponds: ['شa', 'شb'], fee: 1800000 }]);
    expect((await http().post(`/me/consult/requests/${asked}/accept`).set(as(cToken)).send({}).expect(409)).body.code).toBe('over_capacity');
    await http().post(`/me/consult/requests/${asked}/accept`).set(as(cToken)).send({ raise: true }).expect(204);
    expect((await http().get('/me/consultant').set(as(cToken)).expect(200)).body).toMatchObject({ profile: { maxPonds: 2, maxFarms: 1 }, load: { ponds: 2, farms: 1 } });
    await http().post('/me/consultant/settings').set(as(cToken)).send({ maxPonds: 1, maxFarms: 1, acceptsExtra: true, listed: false }).expect(400);
    await http().post('/me/consultant/settings').set(as(cToken)).send({ maxPonds: 3, maxFarms: 2, acceptsExtra: true, listed: false }).expect(204);
    expect((await http().get(base + '/consultants').set(as(otherToken)).expect(200)).body.items.some((c: { id: string }) => c.id === me)).toBe(false);

    await http().get(`/me/consultant/requests/${asked}/today`).set(as(cToken)).expect(403);
    const pay = (await http().get(base + '/consult-requests').set(as(otherToken)).expect(200)).body.requests.find((r: { id: string }) => r.id === asked).payments[0];
    await http().post(`${base}/consult-payments/${pay.id}/pay`).set(as(otherToken)).expect(201);
    const today = (await http().get(`/me/consultant/requests/${asked}/today`).set(as(cToken)).expect(200)).body;
    expect(today.ponds.map((p: { label: string }) => p.label)).toEqual(['شa', 'شb']);
    expect(today.ponds[0]).toMatchObject({ feed: { kg: 0, meals: 0 }, mortality: null, threshold: expect.any(Number) });

    const note = { id: '019a0000-0000-7000-8000-00000000c001', requestId: asked, pondId: pondIds[0], body: 'تا ۳ روز غذای صبح را ۲۰٪ کم کنید.' };
    await http().post('/me/consultant/notes').set(as(cToken)).send({ ...note, pondId: '019a0000-0000-7000-8000-00000000c0ff' }).expect(403);
    await http().post('/me/consultant/notes').set(as(cToken)).send(note).expect(204);
    await http().post('/me/consultant/notes').set(as(cToken)).send(note).expect(204);
    const farmNotes = (await http().get(base + '/consult-notes').set(as(otherToken)).expect(200)).body.items;
    expect(farmNotes).toMatchObject([{ id: note.id, consultant: 'لیلا احمدی', seenAt: null }]);
    await http().post(`${base}/consult-notes/${note.id}/seen`).set(as(otherToken)).expect(204);
    const mine = (await http().get('/me/consultant/notes').set(as(cToken)).expect(200)).body.items;
    expect(mine).toMatchObject([{ id: note.id, pond: 'شa', seenAt: expect.any(String) }]);

    await http().post('/me/consultant/fee').set(as(cToken)).send({ fee: 2400000 }).expect(204);
    expect((await http().get('/me/consultant').set(as(cToken)).expect(200)).body.profile).toMatchObject({ fee: 1800000, feeProposed: 2400000 });
    await http().post('/me/consultant/fee').set(as(cToken)).send({ fee: null }).expect(204);

    let earn = (await http().get('/me/consultant/earnings').set(as(cToken)).expect(200)).body;
    expect(earn.items).toMatchObject([{ amount: 3600000, share: 540000, net: 3060000, state: 'running' }]);
    await admin.query("update consult_payments set period_to = now() - interval '1 day' where request_id = $1", [asked]);
    earn = (await http().get('/me/consultant/earnings').set(as(cToken)).expect(200)).body;
    expect(earn).toMatchObject({ iban: 'IR** **** **** **** 7801', items: [{ state: 'ready' }] });
  });
});

describe('smart advisor (د۱ to د۴)', () => {
  it('makes tomorrow’s plan from 19:00, lets the owner change it, forecasts, compares scenarios and measures itself', async () => {
    // A farm clock of 20:00 whatever the hour of the test, so tomorrow's plan is due.
    const offset = (20 - new Date().getUTCHours() + 24) % 24;
    const tz = offset <= 12 ? `Etc/GMT-${offset}` : `Etc/GMT+${24 - offset}`;
    const before = (await admin.query('select time_zone from farms where id = $1', [farmF])).rows[0].time_zone;
    await admin.query('update farms set time_zone = $2 where id = $1', [farmF, tz]);
    const owner = (await admin.query(`select user_id from memberships where farm_id = $1 and role = 'owner'`, [farmF])).rows[0].user_id;
    const pond = (await admin.query(`insert into ponds (farm_id, label, area_m2) values ($1, 'هوشمند', 4800) returning id`, [farmF])).rows[0].id;
    const cycle = uuidv7();
    await admin.query(`
      with t as (select (now() at time zone $4)::date as today)
      insert into pond_cycles (id, farm_id, seq, created_by, occurred_at, pond_id, stocked_on, stocked_count)
      select $1, $2, 990000, $3, now(), $5, today - 44, 200000 from t`, [cycle, farmF, owner, tz, pond]);
    await admin.query(`
      with t as (select (now() at time zone $4)::date as today), d as (select generate_series(0, 20) as i)
      insert into water_readings (id, farm_id, seq, created_by, occurred_at, pond_id, cycle_id, local_date, slot, oxygen_mg_l, temp_c)
      select gen_random_uuid(), $1, 990100 + i, $3, now(), $5, $2, today - i, 'morning', case i when 0 then 2.8 when 1 then 3.6 else 5.2 end, 28.6
      from t, d`, [farmF, cycle, owner, tz, pond]);
    await admin.query(`
      with t as (select (now() at time zone $4)::date as today), d as (select generate_series(0, 20) as i), m as (select generate_series(1, 4) as meal)
      insert into feedings (id, farm_id, seq, created_by, occurred_at, pond_id, cycle_id, local_date, meal, feed_kg)
      select gen_random_uuid(), $1, 991000 + i * 4 + meal, $3, now(), $5, $2, today - i, meal, 5.5 from t, d, m`, [farmF, cycle, owner, tz, pond]);
    await admin.query(`
      with t as (select (now() at time zone $4)::date as today)
      insert into biometries (id, farm_id, seq, created_by, occurred_at, pond_id, cycle_id, local_date, sample_count, avg_weight_g)
      select gen_random_uuid(), $1, 992000 + k, $3, now(), $5, $2, today - d, 50, g from t, (values (1, 16, 9.2), (2, 6, 11.2)) v(k, d, g)`,
      [farmF, cycle, owner, tz, pond]);
    const base = '/me/farms/' + farmF + '/advisor';

    const plan = (await http().get(base + '/plan').auth(expertToken, { type: 'bearer' }).expect(200)).body;
    expect(plan.tomorrow).toBe(true);
    const row = plan.rows.find((r: { pondId: string }) => r.pondId === pond);
    expect(row).toMatchObject({ kg: 19.4, todayKg: 22, oxygenMin: 5, extraHours: 2, important: true, started: false });
    expect(row.reasons[0]).toMatchObject({ kind: 'oxygen', today: 2.8, yesterday: 3.6 });

    // د۱-۴: only the owner changes it, with a reason.
    await http().post(`${base}/plan/${pond}`).auth(expertToken, { type: 'bearer' }).send({ day: plan.day, kg: 17, reason: 'برداشت' }).expect(403);
    await http().post(`${base}/plan/${pond}`).auth(ownerToken, { type: 'bearer' }).send({ day: plan.day, kg: 17 }).expect(400);
    await http().post(`${base}/plan/${pond}`).auth(ownerToken, { type: 'bearer' }).send({ day: plan.day, kg: 17, reason: 'برداشت جزئی' }).expect(200);
    const again = (await http().get(base + '/plan').auth(expertToken, { type: 'bearer' }).expect(200)).body;
    expect(again.rows.find((r: { pondId: string }) => r.pondId === pond)).toMatchObject({ kg: 19.4, ownerKg: 17, ownerReason: 'برداشت جزئی' });

    // د۲: the owner's view; the pond with two low mornings needs action first.
    await http().get(base + '/overview').auth(expertToken, { type: 'bearer' }).expect(403);
    const o = (await http().get(base + '/overview?h=10').auth(ownerToken, { type: 'bearer' }).expect(200)).body;
    expect(o.rows[0]).toMatchObject({ pondId: pond, status: 'action', riskFrom: 0 });
    const f = (await http().get(`${base}/ponds/${pond}?h=10`).auth(ownerToken, { type: 'bearer' }).expect(200)).body;
    expect(f.day).toBe(45);
    expect(f.points.at(-1).day).toBe(95);
    expect(f.solutions.map((s: { kind: string }) => s.kind)).toEqual(['aeration', 'eveningFeed']);

    // د۳: a scenario, then one solution added to tomorrow's plan with the owner's name.
    await http().post(`${base}/ponds/${pond}/scenario`).auth(ownerToken, { type: 'bearer' }).send({ aerationHours: 99 }).expect(400);
    const s = (await http().post(`${base}/ponds/${pond}/scenario`).auth(ownerToken, { type: 'bearer' })
      .send({ feedPct: -10, feedDays: 3, aerationHours: 2, waterPct: 20, save: true }).expect(200)).body;
    expect(s.with.survival).toBeGreaterThan(s.now.survival);
    expect(s.id).toBeTruthy();
    const added = (await http().post(`${base}/ponds/${pond}/actions`).auth(ownerToken, { type: 'bearer' }).send({ kind: 'aeration' }).expect(200)).body;
    expect(added.title).toContain('هوادهی شبانه');

    // د۴: today's forecast is kept; nothing to measure yet.
    const a = (await http().get(base + '/accuracy').auth(ownerToken, { type: 'bearer' }).expect(200)).body;
    expect(a).toMatchObject({ checks: 0, scenarios: { applied: 1, running: 1 } });
    expect((await admin.query('select count(*)::int as n from advisor_forecasts where cycle_id = $1', [cycle])).rows[0].n).toBe(1);

    // ش۱-۴ note 3: a consultant reads the forecast and the plan of the allowed ponds, only when oxygen and losses are shared.
    await http().post(`/me/farms/${farmF}/consult-invites`).auth(ownerToken, { type: 'bearer' }).send({ mobile: '09121117788' }).expect(204);
    const cToken = await signIn('+989121117788');
    const cId = (await http().get('/me').auth(cToken, { type: 'bearer' }).expect(200)).body.user.id;
    await admin.query(`insert into consultants (user_id, full_name, specialty, city, verified_at) values ($1, 'مشاور', 'کیفیت آب', 'بوشهر', now())`, [cId]);
    const req = (await admin.query(`insert into consult_requests (farm_id, consultant_id, kind, pond_ids, sections, fee_per_pond, status, created_by)
      values ($1, $2, 'new', $3, '["water","feed"]', 1000000, 'active', $4) returning id`, [farmF, cId, JSON.stringify([pond]), owner])).rows[0].id;
    const cBase = `/me/consultant/requests/${req}/advisor`;
    await http().get(cBase + '/overview').auth(cToken, { type: 'bearer' }).expect(403);
    await admin.query(`update consult_requests set sections = '["water","feed","mortality"]' where id = $1`, [req]);
    const co = (await http().get(cBase + '/overview?h=10').auth(cToken, { type: 'bearer' }).expect(200)).body;
    expect(co.rows).toMatchObject([{ pondId: pond, status: 'action', solutions: [] }]);
    expect(co.rows[0].survivalAt).toBe(o.rows[0].survivalAt);
    expect((await http().get(`${cBase}/ponds/${pond}`).auth(cToken, { type: 'bearer' }).expect(200)).body).toMatchObject({ day: 45, solutions: [] });
    const cp = (await http().get(cBase + '/plan').auth(cToken, { type: 'bearer' }).expect(200)).body;
    expect(cp.rows).toMatchObject([{ pondId: pond, kg: 19.4, ownerKg: 17 }]);
    await http().get(`/me/farms/${farmF}/advisor/plan`).auth(cToken, { type: 'bearer' }).expect(403);

    await admin.query('update farms set time_zone = $2 where id = $1', [farmF, before]);
  });
});

describe('farm workbook (اکسل غذادهی)', () => {
  it('works out the daily sheet from the records, and only the owner or staff set the team’s numbers', async () => {
    const owner = (await admin.query(`select user_id from memberships where farm_id = $1 and role = 'owner'`, [farmF])).rows[0].user_id;
    const pond = (await admin.query(`insert into ponds (farm_id, label) values ($1, 'اکسل') returning id`, [farmF])).rows[0].id;
    const cycle = uuidv7();
    await admin.query(`
      insert into pond_cycles (id, farm_id, seq, created_by, occurred_at, pond_id, stocked_on, stocked_count, initial_weight_mg)
      select $1, $2, 995000, $3, now(), $4, app.farm_day($2) - 2, 800000, 30`, [cycle, farmF, owner, pond]);
    await admin.query(`
      insert into feedings (id, farm_id, seq, created_by, occurred_at, pond_id, cycle_id, local_date, meal, feed_kg)
      select gen_random_uuid(), $1, 995100 + i, $3, now(), $4, $2, app.farm_day($1) - 2 + i, 1, (array[5.5, 6, 7])[i + 1]
      from generate_series(0, 2) i`, [farmF, cycle, owner, pond]);
    const url = `/me/farms/${farmF}/cycles/${cycle}/feed-sheet`;
    const s = (await http().get(url).auth(expertToken, { type: 'bearer' }).expect(200)).body;
    // The workbook's first rows of «لاینر 1a»: 5.5 kg at 0.03 g is 183,333 shrimp, 20 % → 1.1 kg suggested, 0.06 g tomorrow.
    expect(s.days).toHaveLength(3);
    expect(s.days[0]).toMatchObject({ biomassKg: 5.5, feedingPct: 20, suggestedKg: 1.1, variancePct: 500 });
    expect(s.days[0].nextWeightG).toBeCloseTo(0.06, 9);
    expect(s.days[1].suggestedKg).toBeCloseTo(2.3, 9);
    expect(s.days[2].nextWeightG).toBeCloseTo(0.12585193889541715, 9);
    expect(s.tomorrowKg).toBeGreaterThan(0);

    const day2 = s.days[1].date;
    await http().put(url).auth(expertToken, { type: 'bearer' }).send({ day: day2, feedingFcr: 1.2 }).expect(403);
    await http().put(url).auth(ownerToken, { type: 'bearer' }).send({ day: day2, targetGainG: 1 }).expect(400);
    await http().put(url).auth(ownerToken, { type: 'bearer' }).send({ day: day2, feedingFcr: 1.2 }).expect(200);
    const t = (await http().get(url).auth(expertToken, { type: 'bearer' }).expect(200)).body;
    expect(t.days.map((d: { fcr: number }) => d.fcr)).toEqual([1, 1.1, (1 + 1.2 + 1.2) / 3]);
    expect(t.inputs[0]).toMatchObject({ feedingFcr: 1.2 });
    await http().get(`/me/farms/${farmG}/cycles/${cycle}/feed-sheet`).auth(otherToken, { type: 'bearer' }).expect(404);
    await admin.query('update pond_cycles set closed_on = app.farm_day($1) where id = $2', [farmF, cycle]);
  });
});

