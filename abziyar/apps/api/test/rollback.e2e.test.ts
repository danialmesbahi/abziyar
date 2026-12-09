import 'reflect-metadata';
import type { INestApplication } from '@nestjs/common';
import { createDb, createFarmWithOwner, type Db, feedItems, memberships, ponds, upsertUserByMobile, withUser } from '@abziyar/db';
import { uuidv7 } from '@abziyar/domain';
import { MemoryStore, syncFarm, type Transport } from '@abziyar/sync';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, inject, it } from 'vitest';
import { AppModule } from '../src/app.module';
import { DevSmsSender, SMS } from '../src/auth/sms';
import { loadConfig } from '../src/config';

/**
 * DAN-24 rollback drill, server side. A phone's offline queue may hold entries
 * written by today's app or by the previous release (after the app is rolled
 * back, or on a phone that was never updated). Today's server must accept both,
 * and anything it refuses must stay on the phone with its reason, never vanish.
 * Shapes come from the git history of packages/sync/src/entities.ts.
 */
let app: INestApplication;
let sms: DevSmsSender;
let db: Db;
let closeDb: () => Promise<void>;
const http = () => request(app.getHttpServer());

let ownerToken: string;
let expertToken: string;
let farm: string;
let pond: string;
let cycle: string;
let feedItem: string;

async function signIn(mobile: string): Promise<string> {
  const r = await http().post('/auth/otp/request').send({ mobile }).expect(200);
  const code = sms.sent.filter((s) => s.mobile === mobile).at(-1)!.code;
  const v = await http().post('/auth/otp/verify').send({ challengeId: r.body.challengeId, code }).expect(200);
  return v.body.accessToken as string;
}

const push = (token: string, ops: object[]) =>
  http().post('/sync/push').set('Authorization', `Bearer ${token}`).send({ protocol: 1, farmId: farm, ops });
const create = (entity: string, data: object, occurredAt = '2026-12-01T06:20:00+03:30') => ({
  opId: uuidv7(),
  recordId: uuidv7(),
  occurredAt,
  kind: 'create',
  entity,
  data,
});
const day = (localDate: string) => ({ pondId: pond, cycleId: cycle, localDate });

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
  const c = createDb(inject('appUrl'), 2);
  db = c.db;
  closeDb = () => c.pool.end();

  const owner = await upsertUserByMobile(db, '+989124440001');
  const expert = await upsertUserByMobile(db, '+989124440002');
  farm = await withUser(db, owner, (tx) => createFarmWithOwner(tx, { accountName: 'ب', farmName: 'مزرعه بازگشت' }));
  await withUser(db, owner, (tx) => tx.insert(memberships).values({ farmId: farm, userId: expert, role: 'farm_expert' }));
  pond = await withUser(db, owner, async (tx) => {
    const [p] = await tx.insert(ponds).values({ farmId: farm, label: '1' }).returning({ id: ponds.id });
    return p!.id;
  });
  feedItem = uuidv7();
  // Feed items are added by the expert or store keeper, not the owner.
  await withUser(db, expert, (tx) => tx.insert(feedItems).values({ id: feedItem, farmId: farm, name: 'خوراک ۱', bagKg: 25 }));
  ownerToken = await signIn('+989124440001');
  expertToken = await signIn('+989124440002');

  cycle = uuidv7();
  const c1 = await push(ownerToken, [
    { ...create('pond_cycles', { pondId: pond, stockedOn: '2026-10-01', stockedCount: 300000, targetHarvestG: 20, closedOn: null }), recordId: cycle },
  ]).expect(200);
  expect(c1.body.results[0].status).toBe('applied');
});

afterAll(async () => {
  await closeDb();
  await app.close();
});

describe('queue entries from the previous release', () => {
  it('are all applied by today’s server', async () => {
    const ops = [
      // cebe660: a water reading without a round
      create('water_readings', { ...day('2026-12-01'), slot: 'morning', oxygenMgL: 4.2, tempC: null }),
      // before 309b0dc: a meal without a feed item
      create('feedings', { ...day('2026-12-01'), meal: 1, feedKg: 12.5 }),
      // before 76a80da: survival without a method
      create('survival_estimates', { ...day('2026-12-01'), survivalPct: 73 }),
      create('mortalities', { ...day('2026-12-01'), count: 14 }),
      create('biometries', { ...day('2026-12-01'), sampleCount: 50, avgWeightG: 6.2 }),
    ];
    const r = await push(expertToken, ops).expect(200);
    expect(r.body.results.map((x: { status: string }) => x.status)).toEqual(ops.map(() => 'applied'));
  });

  it('known gap: a 0% survival queued before 76a80da is refused, with a reason the phone keeps', async () => {
    const op = create('survival_estimates', { ...day('2026-12-02'), survivalPct: 0 });
    const r = await push(expertToken, [op]).expect(200);
    expect(r.body.results[0]).toMatchObject({ opId: op.opId, status: 'rejected', reason: 'invalid_data' });
    // Sent again after a retry or a roll-forward: the same answer, not a silent drop.
    const again = await push(expertToken, [op]).expect(200);
    expect(again.body.results[0]).toMatchObject({ status: 'rejected', reason: 'invalid_data', repeated: true });
  });
});

describe('queue entries from today’s app', () => {
  it('are all applied, including the morning round, survival method and meal item', async () => {
    const roundId = uuidv7();
    const round = { ...day('2026-12-03'), slot: 'morning', roundId, submittedAt: '2026-12-03T06:31:00+03:30' };
    const ops = [
      create('water_readings', { ...round, oxygenMgL: 4.2, tempC: 29.5, aeratorStartedAt: '2026-12-03T06:25:00+03:30' }, '2026-12-03T06:20:00+03:30'),
      create('survival_estimates', { ...day('2026-12-03'), survivalPct: 71, method: 'cast_net' }, '2026-12-03T08:00:00+03:30'),
      create('feedings', { ...day('2026-12-03'), meal: 1, feedKg: 12.5, feedItemId: feedItem }, '2026-12-03T08:00:00+03:30'),
      create('feedings', { ...day('2026-12-03'), meal: 2, feedKg: 0, skipReason: 'آب کدر' }, '2026-12-03T12:00:00+03:30'),
      create('water_exchanges', { ...day('2026-12-03'), percent: 15 }, '2026-12-03T09:00:00+03:30'),
    ];
    const r = await push(expertToken, ops).expect(200);
    expect(r.body.results.map((x: { status: string; reason?: string }) => x.reason ?? x.status)).toEqual(ops.map(() => 'applied'));
  });

  it('a mixed queue from an old and a new phone, sent through the sync engine, ends with nothing lost', async () => {
    const transport = (token: string): Transport => ({
      push: async (req) => (await http().post('/sync/push').set('Authorization', `Bearer ${token}`).send(req).expect(200)).body,
      pull: async (q) =>
        (await http().get('/sync/pull').set('Authorization', `Bearer ${token}`).query({ ...q }).expect(200)).body,
    });
    const phone = new MemoryStore();
    const queued = [
      create('mortalities', { ...day('2026-12-04'), count: 3 }, '2026-12-04T07:00:00+03:30'), // both releases
      create('survival_estimates', { ...day('2026-12-04'), survivalPct: 70 }, '2026-12-04T07:00:00+03:30'), // previous
      create('water_exchanges', { ...day('2026-12-04'), percent: 10 }, '2026-12-04T07:00:00+03:30'), // today
      create('survival_estimates', { ...day('2026-12-05'), survivalPct: 0 }, '2026-12-05T07:00:00+03:30'), // refused today
    ];
    for (const op of queued) phone.enqueue(farm, op as never);

    const report = await syncFarm(farm, phone, transport(expertToken));
    expect(report).toMatchObject({ applied: 3, rejected: 1, conflicts: 0, complete: true });
    expect(phone.outbox).toHaveLength(queued.length);
    expect(phone.outbox.map((e) => e.status)).toEqual(['applied', 'applied', 'applied', 'rejected']);
    expect(phone.outbox[3]!.op).toEqual(queued[3]);
    // Everything applied came back down to the phone.
    for (const op of queued.slice(0, 3)) expect(phone.table(op.entity).get(op.recordId)).toBeDefined();
  });
});
