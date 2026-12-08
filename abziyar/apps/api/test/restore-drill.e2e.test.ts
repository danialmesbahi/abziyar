import 'reflect-metadata';
import { execFile } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import type { INestApplication } from '@nestjs/common';
import { createDb, createFarmWithOwner, memberships, ponds, rotateSyncEpochs, upsertUserByMobile, withUser } from '@abziyar/db';
import { bootstrap, createTestDatabase } from '@abziyar/db/testing';
import { uuidv7 } from '@abziyar/domain';
import { MemoryStore, syncFarm, type Transport } from '@abziyar/sync';
import { Test } from '@nestjs/testing';
import pg from 'pg';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from '../src/app.module';
import { DevSmsSender, SMS } from '../src/auth/sms';
import { loadConfig } from '../src/config';

/**
 * DAN-20 restore drill. A farm syncs, a logical backup (pg_dump) is taken, the
 * farm keeps working, the server is lost and the backup is restored into an
 * empty database. Phones that are ahead of the backup reconnect; the drill
 * checks records, feed stock and continued sync by counts, and times each
 * step. Report: handoff/verification/dan-20/README.fa.md.
 *
 * Needs pg_dump and pg_restore of the server's major version (PG_BIN or PATH).
 * Databases: dan20_*_test on TEST_DATABASE_ADMIN_URL.
 */
const run = promisify(execFile);
const adminUrl = process.env.TEST_DATABASE_ADMIN_URL ?? 'postgres://postgres:postgres@localhost:5432/postgres';
const bin = (name: string) => {
  const dirs = [process.env.PG_BIN, ...(process.env.PATH ?? '').split(':'), '/opt/homebrew/opt/postgresql@16/bin'];
  for (const d of dirs) if (d && existsSync(join(d, name))) return join(d, name);
  return null;
};
const pgDump = bin('pg_dump');
const pgRestore = bin('pg_restore');
const dbUrl = (name: string, user = '', password = '') => {
  const u = new URL(adminUrl);
  if (user) [u.username, u.password] = [user, password];
  u.pathname = `/${name}`;
  return u.toString();
};
const ownerUrlOf = (name: string) => dbUrl(name, 'abziyar_owner', 'owner-test');
const appUrlOf = (name: string) => dbUrl(name, 'abziyar_app', 'app-test');
const ms = (t0: number) => Math.round(performance.now() - t0);

type Api = { app: INestApplication; sms: DevSmsSender };
async function startApi(dbName: string): Promise<Api> {
  const config = loadConfig({
    NODE_ENV: 'test',
    DATABASE_APP_URL: appUrlOf(dbName),
    JWT_SECRET: 'test-secret-test-secret-test-secret-1234',
    OTP_PEPPER: 'test-pepper-123456',
  });
  const mod = await Test.createTestingModule({ imports: [AppModule.forRoot(config)] }).compile();
  const app = mod.createNestApplication({ logger: false });
  await app.init();
  return { app, sms: app.get(SMS) };
}

/** A phone's local store copied, so one phone state can meet two restored servers. */
function clonePhone(s: MemoryStore): MemoryStore {
  const c = new MemoryStore();
  for (const e of s.outbox) c.outbox.push(structuredClone(e));
  for (const [entity, rows] of s.records) c.records.set(entity, structuredClone(rows));
  for (const [farm, st] of s.state) c.state.set(farm, structuredClone(st));
  return c;
}

/** Counts read as the owner role (no row security), for one farm. */
async function counts(ownerUrl: string, farmId: string) {
  const c = new pg.Client({ connectionString: ownerUrl });
  await c.connect();
  try {
    const one = async (q: string) => Number((await c.query(q, [farmId])).rows[0].n);
    const sync = (await c.query('select seq, epoch from farm_sync where farm_id = $1', [farmId])).rows[0];
    return {
      cycles: await one('select count(*) n from pond_cycles where farm_id = $1'),
      waterReadings: await one('select count(*) n from water_readings where farm_id = $1'),
      feedings: await one('select count(*) n from feedings where farm_id = $1'),
      mortalities: await one('select count(*) n from mortalities where farm_id = $1'),
      mortalitySum: await one('select coalesce(sum(count), 0) n from mortalities where farm_id = $1 and deleted_at is null'),
      feedItems: await one('select count(*) n from feed_items where farm_id = $1'),
      stockEntries: await one('select count(*) n from feed_stock_entries where farm_id = $1'),
      stockInKg: await one('select coalesce(sum(delta_kg), 0) n from feed_stock_entries where farm_id = $1'),
      feedUsedKg: await one('select coalesce(sum(feed_kg), 0) n from feedings where farm_id = $1 and feed_item_id is not null'),
      syncOps: await one('select count(*) n from sync_ops where farm_id = $1'),
      seq: Number(sync.seq),
      epoch: String(sync.epoch),
    };
  } finally {
    await c.end();
  }
}
type Counts = Awaited<ReturnType<typeof counts>>;
const records = (c: Counts) => c.cycles + c.waterReadings + c.feedings + c.mortalities;

/** Rows a phone holds for the farm, per entity. */
const phoneCounts = (s: MemoryStore) =>
  Object.fromEntries([...s.records.entries()].map(([e, rows]) => [e, rows.size]).sort());
const snapshot = (s: MemoryStore) =>
  [...s.records.entries()]
    .map(([entity, rows]) => [entity, [...rows.values()].map((r) => JSON.stringify(r)).sort()] as const)
    .sort(([x], [y]) => x.localeCompare(y));

const report: Record<string, unknown> = {};

describe.skipIf(!pgDump || !pgRestore)('restore drill (DAN-20)', () => {
  const work = mkdtempSync(join(tmpdir(), 'dan20-'));
  const dumpFile = join(work, 'farm.dump');
  const SOURCE = 'dan20_source_test';
  const RESTORED = 'dan20_restored_test';
  const PLAIN = 'dan20_plain_test'; // restored without the epoch step, to prove the phones' guard

  let source: Api;
  let restored: Api | null = null;
  let plain: Api | null = null;
  let farm: string;
  let pondIds: string[] = [];
  let cycleIds: string[] = [];
  let ownerToken: string;
  let expertToken: string;
  let keeperToken: string;
  let itemId: string;
  const expertPhone = new MemoryStore();
  const ownerPhone = new MemoryStore();
  let plainExpert: MemoryStore;
  let plainOwner: MemoryStore;
  /** Inventory entries the expert's phone still holds unsent at the failure (mobile keeps pending entries only). */
  const pendingStock: object[] = [];
  let atBackup: Counts;
  let atFailure: Counts;
  let lostByDesign: { webOps: number; sentStockEntries: number; stockKg: number; sessions: number };

  const http = (api: Api) => request(api.app.getHttpServer());
  const transport = (api: () => Api, token: () => string): Transport => ({
    push: async (req) => (await http(api()).post('/sync/push').auth(token(), { type: 'bearer' }).send(req).expect(200)).body,
    pull: async (q) => (await http(api()).get('/sync/pull').auth(token(), { type: 'bearer' }).query(q).expect(200)).body,
  });
  let current: () => Api = () => source;
  const expertT = transport(() => current(), () => expertToken);
  const ownerT = transport(() => current(), () => ownerToken);
  const inventory = (token: string) => http(current()).get(`/me/farms/${farm}/inventory`).auth(token, { type: 'bearer' });
  const addStock = (token: string, body: object) =>
    http(current()).post(`/me/farms/${farm}/inventory/entries`).auth(token, { type: 'bearer' }).send(body);

  async function signIn(api: Api, mobile: string): Promise<string> {
    const r = await http(api).post('/auth/otp/request').send({ mobile }).expect(200);
    const code = api.sms.sent.filter((s) => s.mobile === mobile).at(-1)!.code;
    const v = await http(api).post('/auth/otp/verify').send({ challengeId: r.body.challengeId, code }).expect(200);
    return v.body.accessToken as string;
  }

  const date = (d: number) => `2026-11-${String(d).padStart(2, '0')}`;
  /** A day's work on every pond: morning reading, two meals from the store, one mortality count. */
  function dayOps(d: number) {
    return pondIds.flatMap((pondId, i) => {
      const base = { pondId, cycleId: cycleIds[i], localDate: date(d) };
      const op = (entity: string, data: object) => ({
        opId: uuidv7(),
        recordId: uuidv7(),
        occurredAt: `${date(d)}T05:30:00+03:30`,
        kind: 'create',
        entity,
        data: { ...base, ...data },
      });
      return [
        op('water_readings', { slot: 'morning', oxygenMgL: 4 + d / 10, tempC: 29 }),
        op('feedings', { meal: 1, feedKg: 10, feedItemId: itemId }),
        op('feedings', { meal: 2, feedKg: 12, feedItemId: itemId }),
        op('mortalities', { count: d }),
      ];
    });
  }
  const delivery = (quantity: number, day: string) => ({ id: uuidv7(), item: { id: itemId }, kind: 'received', quantity, localDate: day });

  beforeAll(async () => {
    report.tools = { pgDump, pgRestore };
    const t0 = performance.now();
    await createTestDatabase(SOURCE);
    for (const n of [RESTORED, PLAIN]) {
      const a = new pg.Client({ connectionString: adminUrl });
      await a.connect();
      await a.query(`drop database if exists ${n} with (force)`);
      await a.end();
    }
    source = await startApi(SOURCE);
    report.sourceSetupMs = ms(t0);

    const { db, pool } = createDb(appUrlOf(SOURCE), 2);
    const owner = await upsertUserByMobile(db, '+989124440001');
    const expert = await upsertUserByMobile(db, '+989124440002');
    const keeper = await upsertUserByMobile(db, '+989124440003');
    farm = await withUser(db, owner, (tx) => createFarmWithOwner(tx, { accountName: 'مانور', farmName: 'مزرعهٔ مانور' }));
    await withUser(db, owner, (tx) =>
      tx.insert(memberships).values([
        { farmId: farm, userId: expert, role: 'farm_expert' },
        { farmId: farm, userId: keeper, role: 'storekeeper' },
      ]),
    );
    pondIds = await withUser(db, owner, async (tx) =>
      (await tx.insert(ponds).values([{ farmId: farm, label: '1' }, { farmId: farm, label: '2' }]).returning({ id: ponds.id })).map((p) => p.id),
    );
    // Optional ballast for timing (DAN20_BULK_ROWS): water readings on a second farm, so the
    // dump and restore carry a realistic size. The drill's own farm is unaffected.
    const bulk = Number(process.env.DAN20_BULK_ROWS ?? 0);
    if (bulk > 0) {
      const ballast = await withUser(db, owner, (tx) => createFarmWithOwner(tx, { accountName: 'بار', farmName: 'مزرعهٔ بار' }));
      const c = new pg.Client({ connectionString: ownerUrlOf(SOURCE) });
      await c.connect();
      const P = 20;
      const days = Math.ceil(bulk / (2 * P));
      await c.query(
        `insert into ponds (farm_id, label) select $1, 'b' || g from generate_series(1, ${P}) g;
         insert into pond_cycles (id, farm_id, seq, created_by, occurred_at, pond_id, stocked_on, stocked_count)
           select uuidv7(), $1, row_number() over (), $2, '2024-01-01', id, '2024-01-01', 300000 from ponds where farm_id = $1;
         insert into water_readings (id, farm_id, seq, created_by, occurred_at, pond_id, cycle_id, local_date, slot, oxygen_mg_l, temp_c)
           select uuidv7(), $1, ${P} + row_number() over (), $2, d, c.pond_id, c.id, d::date, s::reading_slot, 5.1, 29
           from pond_cycles c, generate_series('2024-01-02'::date, '2024-01-01'::date + ${days}, '1 day') d,
                unnest(array['morning', 'evening']) s
           where c.farm_id = $1;
         update farm_sync set seq = (select max(seq) from water_readings where farm_id = $1) where farm_id = $1;`
          .replaceAll('$1', `'${ballast}'`)
          .replaceAll('$2', `'${owner}'`),
      );
      report.bulkRows = Number((await c.query('select count(*) n from water_readings where farm_id = $1', [ballast])).rows[0].n);
      await c.end();
    }
    await pool.end();
    ownerToken = await signIn(source, '+989124440001');
    expertToken = await signIn(source, '+989124440002');
  }, 120_000);

  afterAll(async () => {
    for (const a of [source, restored, plain]) await a?.app.close().catch(() => undefined);
    rmSync(work, { recursive: true, force: true });
    // DAN20_REPORT=<file> keeps the measured numbers for the drill report.
    if (process.env.DAN20_REPORT) writeFileSync(process.env.DAN20_REPORT, JSON.stringify(report, null, 2));
  });

  it('1. the farm works and syncs before the backup', async () => {
    // Owner starts both cycles from the phone; the store receives the first delivery.
    cycleIds = pondIds.map(() => uuidv7());
    pondIds.forEach((pondId, i) =>
      ownerPhone.enqueue(farm, {
        opId: uuidv7(),
        recordId: cycleIds[i]!,
        occurredAt: '2026-05-01T08:00:00+03:30',
        kind: 'create',
        entity: 'pond_cycles',
        data: { pondId, stockedOn: '2026-05-01', stockedCount: 300000, targetHarvestG: 20, closedOn: null },
      } as never),
    );
    expect(await syncFarm(farm, ownerPhone, ownerT)).toMatchObject({ applied: 2, complete: true });
    const { body: inv } = await inventory(expertToken).expect(200);
    await addStock(expertToken, { id: uuidv7(), item: { name: 'خوراک ۳۸٪', bagKg: 25 }, kind: 'received', quantity: 1000, localDate: inv.day }).expect(201);
    itemId = (await inventory(expertToken).expect(200)).body.items[0].id;
    await addStock(expertToken, delivery(500, inv.day)).expect(201);

    // Five days of rounds from the expert's phone.
    for (let d = 1; d <= 5; d++) for (const op of dayOps(d)) expertPhone.enqueue(farm, op as never);
    expect(await syncFarm(farm, expertPhone, expertT)).toMatchObject({ applied: 40, rejected: 0, complete: true });
    await syncFarm(farm, ownerPhone, ownerT);
    atBackup = await counts(ownerUrlOf(SOURCE), farm);
    expect(atBackup).toMatchObject({ cycles: 2, waterReadings: 10, feedings: 20, mortalities: 10, stockEntries: 2, seq: 42 });
    report.atBackup = atBackup;
  });

  it('2. a logical backup is taken (pg_dump)', async () => {
    const t0 = performance.now();
    await run(pgDump!, ['--format=custom', '--file', dumpFile, dbUrl(SOURCE)]);
    report.dumpMs = ms(t0);
    report.dumpBytes = statSync(dumpFile).size;
  });

  it('3. the farm keeps working after the backup; then the server is lost', async () => {
    const { body: inv } = await inventory(expertToken).expect(200);
    // Two more days synced (the backup will not have them, the phone keeps them as applied).
    for (let d = 6; d <= 7; d++) for (const op of dayOps(d)) expertPhone.enqueue(farm, op as never);
    expect(await syncFarm(farm, expertPhone, expertT)).toMatchObject({ applied: 16, complete: true });
    // The owner corrects a mortality count from day 5 (before the backup) on his phone.
    const [day5] = [...ownerPhone.table('mortalities').values()].filter((r) => r.localDate === date(5));
    ownerPhone.enqueue(farm, {
      opId: uuidv7(),
      recordId: day5!.id,
      occurredAt: `${date(5)}T09:00:00+03:30`,
      kind: 'update',
      entity: 'mortalities',
      baseVersion: 1,
      data: { count: 50 },
    } as never);
    expect(await syncFarm(farm, ownerPhone, ownerT)).toMatchObject({ applied: 1, complete: true });
    // A change made on the web: it is on no phone, so only the backup could keep it.
    const web = dayOps(8)[0]!;
    const w = await http(source).post('/sync/push').auth(ownerToken, { type: 'bearer' }).send({ protocol: 1, farmId: farm, ops: [web] }).expect(200);
    expect(w.body.results[0].status).toBe('applied');
    // A delivery sent and accepted: the phone drops an inventory entry once the server has it.
    await addStock(expertToken, delivery(250, inv.day)).expect(201);
    // A new sign-in after the backup: its session will not exist on the restored server.
    keeperToken = await signIn(source, '+989124440003');
    await inventory(keeperToken).expect(200);
    // Offline at the pond when the server fails: day 9 rounds and a delivery wait on the phone.
    for (const op of dayOps(9)) expertPhone.enqueue(farm, op as never);
    pendingStock.push(delivery(300, inv.day));

    atFailure = await counts(ownerUrlOf(SOURCE), farm);
    report.atFailure = atFailure;
    lostByDesign = { webOps: 1, sentStockEntries: 1, stockKg: 250, sessions: 1 };
    report.phoneAtFailure = {
      expert: { records: phoneCounts(expertPhone), cursor: expertPhone.state.get(farm)?.after, pending: (await expertPhone.pending(farm, 500)).length },
      owner: { records: phoneCounts(ownerPhone), cursor: ownerPhone.state.get(farm)?.after },
    };
    expect(atFailure.seq).toBe(atBackup.seq + 16 + 1 + 1);
    // The disaster: the server and its database are gone.
    await source.app.close();
    const a = new pg.Client({ connectionString: adminUrl });
    await a.connect();
    await a.query(`drop database ${SOURCE} with (force)`);
    await a.end();
  });

  it('4. the backup is restored into an empty database and the API starts on it', async () => {
    const t0 = performance.now();
    await bootstrap({ adminUrl, dbName: RESTORED, ownerPassword: 'owner-test', appPassword: 'app-test' });
    const tBootstrap = ms(t0);
    await run(pgRestore!, ['--exit-on-error', '--single-transaction', '--dbname', dbUrl(RESTORED), dumpFile]);
    const tRestore = ms(t0);
    const rotated = await rotateSyncEpochs(ownerUrlOf(RESTORED));
    const tEpoch = ms(t0);
    const after = await counts(ownerUrlOf(RESTORED), farm);
    const tVerify = ms(t0);
    restored = await startApi(RESTORED);
    current = () => restored!;
    await http(restored).get('/sync/pull').expect(401); // up and guarding
    const tUp = ms(t0);
    report.restore = { bootstrapMs: tBootstrap, pgRestoreMs: tRestore - tBootstrap, epochMs: tEpoch - tRestore, verifyMs: tVerify - tEpoch, apiStartMs: tUp - tVerify, totalMs: tUp, rotatedFarms: rotated };
    report.afterRestore = after;

    // Same content as the backup, a new epoch.
    expect(rotated).toBeGreaterThanOrEqual(1);
    const { epoch: _a, ...restoredRest } = after;
    const { epoch: _b, ...backupRest } = atBackup;
    expect(restoredRest).toEqual(backupRest);
    expect(after.epoch).not.toBe(atBackup.epoch);
    // Exactly what came after the backup is missing.
    report.lostAtRestore = {
      records: records(atFailure) - records(after),
      changes: atFailure.seq - after.seq,
      stockEntries: atFailure.stockEntries - after.stockEntries,
      stockKg: atFailure.stockInKg - after.stockInKg,
    };
  });

  it('5. a session made after the backup must sign in again', async () => {
    await inventory(keeperToken).expect(401);
    keeperToken = await signIn(restored!, '+989124440003');
    await inventory(keeperToken).expect(200);
  });

  it('6. phones ahead of the backup resend, start over and match the server', async () => {
    plainExpert = clonePhone(expertPhone); // the same phones meet the restore of step 8
    plainOwner = clonePhone(ownerPhone);

    const t0 = performance.now();
    const e = await syncFarm(farm, expertPhone, expertT);
    const tExpert = ms(t0);
    const o = await syncFarm(farm, ownerPhone, ownerT);
    const tOwner = ms(t0) - tExpert;
    // The expert's next sync (the app syncs every minute) brings the owner's replayed edit.
    expect(await syncFarm(farm, expertPhone, expertT)).toMatchObject({ applied: 0, received: 1, complete: true });
    // Stock entries still waiting on the phone go out now.
    for (const s of pendingStock) await addStock(expertToken, s).expect(201);
    report.resync = { expert: e, expertMs: tExpert, owner: o, ownerMs: tOwner };
    expect(e.complete && o.complete).toBe(true);

    const now = await counts(ownerUrlOf(RESTORED), farm);
    report.afterResync = now;
    // Every phone op is back: days 1–7 and 9 from the expert, the owner's two cycles and his edit.
    expect(now).toMatchObject({ cycles: 2, waterReadings: 16, feedings: 32, mortalities: 16 });
    expect(now.mortalitySum).toBe([1, 2, 3, 4, 6, 7, 9].reduce((a, d) => a + 2 * d, 0) + 5 + 50);
    // Only what was on no phone is lost: the web entry and the delivery already sent.
    expect(records(now)).toBe(records(atFailure) - lostByDesign.webOps + 8);
    expect(now.stockEntries).toBe(atFailure.stockEntries - lostByDesign.sentStockEntries + 1);
    expect(now.stockInKg).toBe(atFailure.stockInKg - lostByDesign.stockKg + 300);
    expect(now.feedUsedKg).toBe(8 * 2 * 22); // days 1–7 and 9; day 8 was web only
    const { body: inv } = await inventory(ownerToken).expect(200);
    expect(inv.items.find((i: { id: string }) => i.id === itemId).balance).toBe(now.stockInKg - now.feedUsedKg);

    // Both phones hold exactly the server's records, and each other's.
    expect(phoneCounts(expertPhone)).toEqual({ feedings: 32, mortalities: 16, pond_cycles: 2, water_readings: 16 });
    expect(snapshot(ownerPhone)).toEqual(snapshot(expertPhone));
    expect(expertPhone.state.get(farm)).toMatchObject({ epoch: now.epoch, after: now.seq });
    expect(ownerPhone.state.get(farm)).toMatchObject({ epoch: now.epoch, after: now.seq });
    report.lostAfterResync = {
      records: records(atFailure) + 8 - records(now),
      stockEntries: atFailure.stockEntries + 1 - now.stockEntries,
      stockKg: atFailure.stockInKg + 300 - now.stockInKg,
    };
  });

  it('7. resending is idempotent and sync carries on', async () => {
    const before = await counts(ownerUrlOf(RESTORED), farm);
    // Sync again: nothing to send or receive.
    expect(await syncFarm(farm, expertPhone, expertT)).toMatchObject({ applied: 0, received: 0, complete: true });
    // Every op the phone ever sent, sent again: same answers, nothing new.
    const all = expertPhone.outbox.map((x) => x.op);
    let repeated = 0;
    for (let i = 0; i < all.length; i += 200) {
      const r = await http(restored!).post('/sync/push').auth(expertToken, { type: 'bearer' }).send({ protocol: 1, farmId: farm, ops: all.slice(i, i + 200) }).expect(200);
      repeated += r.body.results.filter((x: { repeated?: boolean }) => x.repeated).length;
    }
    expect(repeated).toBe(all.length);
    for (const s of pendingStock) await addStock(expertToken, s).expect(201);
    const same = await counts(ownerUrlOf(RESTORED), farm);
    expect(same).toEqual(before);

    // A new day after the restore reaches the other phone.
    for (const op of dayOps(10)) expertPhone.enqueue(farm, op as never);
    expect(await syncFarm(farm, expertPhone, expertT)).toMatchObject({ applied: 8, complete: true });
    expect(await syncFarm(farm, ownerPhone, ownerT)).toMatchObject({ received: 8, complete: true });
    expect(snapshot(ownerPhone)).toEqual(snapshot(expertPhone));
    report.continued = { repeatedOnResend: repeated, newOps: 8, final: await counts(ownerUrlOf(RESTORED), farm) };
  });

  it('8. restored without the epoch step, phones still notice they are ahead and recover', async () => {
    await bootstrap({ adminUrl, dbName: PLAIN, ownerPassword: 'owner-test', appPassword: 'app-test' });
    await run(pgRestore!, ['--exit-on-error', '--single-transaction', '--dbname', dbUrl(PLAIN), dumpFile]);
    plain = await startApi(PLAIN);
    current = () => plain!;
    expect((await counts(ownerUrlOf(PLAIN), farm)).epoch).toBe(atBackup.epoch); // the phones see no new epoch

    // The owner's phone has nothing to send: its cursor is past the server's last change.
    const o = await syncFarm(farm, plainOwner, ownerT);
    // The expert's phone sends day 9 first: fresh changes numbered below its cursor.
    const e = await syncFarm(farm, plainExpert, expertT);
    await syncFarm(farm, plainOwner, ownerT);
    report.withoutEpochStep = { owner: o, expert: e };
    const now = await counts(ownerUrlOf(PLAIN), farm);
    expect(now).toMatchObject({ cycles: 2, waterReadings: 16, feedings: 32, mortalities: 16 });
    expect(phoneCounts(plainExpert)).toEqual({ feedings: 32, mortalities: 16, pond_cycles: 2, water_readings: 16 });
    expect(snapshot(plainOwner)).toEqual(snapshot(plainExpert));
    expect(plainExpert.state.get(farm)?.after).toBe(now.seq);
  });
});
