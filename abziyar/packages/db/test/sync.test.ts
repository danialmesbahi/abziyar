import { eq, sql } from 'drizzle-orm';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, inject, it } from 'vitest';
import {
  createDb,
  createFarmWithOwner,
  type Db,
  farmSync,
  feedings,
  memberships,
  nextSyncSeq,
  pgErrorCode,
  pgErrorMessage,
  pondCycles,
  ponds,
  upsertUserByMobile,
  waterReadings,
  withUser,
} from '../src/index';

/** Database rules behind offline sync: ordering, who writes what, edit window, cycle bounds. */
let db: Db;
let end: () => Promise<void>;
let owner: pg.Pool;
let maryam: string; // owner of farm S
let hamid: string; // farm expert on farm S
let nima: string; // owner of farm T
let farmS: string;
let farmT: string;
let pondS: string;
let cycleS: string;

const at = new Date('2026-11-16T02:00:00Z');
const uuid = async () => (await db.execute<{ id: string }>(sql`select uuidv7() as id`)).rows[0]!.id;

beforeAll(async () => {
  const c = createDb(inject('appUrl'), 6);
  db = c.db;
  end = () => c.pool.end();
  owner = new pg.Pool({ connectionString: inject('ownerUrl'), max: 1 });
  maryam = await upsertUserByMobile(db, '+989122220001');
  hamid = await upsertUserByMobile(db, '+989122220002');
  nima = await upsertUserByMobile(db, '+989122220003');
  farmS = await withUser(db, maryam, (tx) => createFarmWithOwner(tx, { accountName: 'شرکت س', farmName: 'مزرعه س' }));
  farmT = await withUser(db, nima, (tx) => createFarmWithOwner(tx, { accountName: 'شرکت ت', farmName: 'مزرعه ت' }));
  await withUser(db, maryam, (tx) => tx.insert(memberships).values({ farmId: farmS, userId: hamid, role: 'farm_expert' }));
  pondS = await withUser(db, maryam, async (tx) => {
    const [p] = await tx.insert(ponds).values({ farmId: farmS, label: '1' }).returning({ id: ponds.id });
    return p!.id;
  });
  cycleS = await uuid();
  await withUser(db, maryam, async (tx) =>
    tx.insert(pondCycles).values({
      id: cycleS,
      farmId: farmS,
      pondId: pondS,
      seq: await nextSyncSeq(tx, farmS),
      occurredAt: at,
      stockedOn: '2026-05-01',
      stockedCount: 400_000,
    }),
  );
});

afterAll(async () => {
  await end();
  await owner.end();
});

const feeding = async (userId: string, meal: number, localDate = '2026-11-16') => {
  const id = await uuid();
  await withUser(db, userId, async (tx) =>
    tx.insert(feedings).values({
      id,
      farmId: farmS,
      pondId: pondS,
      cycleId: cycleS,
      localDate,
      meal,
      feedKg: 12,
      seq: await nextSyncSeq(tx, farmS),
      occurredAt: at,
    }),
  );
  return id;
};

describe('sync state', () => {
  it('every new farm gets a change counter and an epoch', async () => {
    const r = await withUser(db, nima, (tx) => tx.select().from(farmSync));
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ farmId: farmT, seq: 0 });
  });

  it('a member of another farm cannot take a change number there', async () => {
    await expect(withUser(db, nima, (tx) => nextSyncSeq(tx, farmS))).rejects.toSatisfy((e) => pgErrorCode(e) === '42501');
  });

  it('a second writer waits until the first commits, so seq follows commit order', async () => {
    const order: string[] = [];
    let release!: () => void;
    const hold = new Promise<void>((r) => (release = r));
    const first = withUser(db, maryam, async (tx) => {
      const s = await nextSyncSeq(tx, farmS);
      await hold;
      order.push(`first:${s}`);
      return s;
    });
    await new Promise((r) => setTimeout(r, 50));
    const second = withUser(db, hamid, async (tx) => {
      const s = await nextSyncSeq(tx, farmS);
      order.push(`second:${s}`);
      return s;
    });
    await new Promise((r) => setTimeout(r, 150));
    expect(order).toEqual([]); // the second is blocked on the farm's row lock
    release();
    const [a, b] = await Promise.all([first, second]);
    expect(b).toBe(a + 1);
    expect(order).toEqual([`first:${a}`, `second:${b}`]);
  });
});

describe('who writes what', () => {
  it('the expert records daily data as themselves', async () => {
    const id = await feeding(hamid, 1);
    const [row] = await withUser(db, maryam, (tx) => tx.select().from(feedings).where(eq(feedings.id, id)));
    expect(row).toMatchObject({ createdBy: hamid, version: 1, deletedAt: null });
  });

  it('nobody can record in another person’s name', async () => {
    const id = await uuid();
    await expect(
      withUser(db, hamid, async (tx) =>
        tx.insert(feedings).values({
          id,
          farmId: farmS,
          pondId: pondS,
          cycleId: cycleS,
          localDate: '2026-11-16',
          meal: 2,
          feedKg: 12,
          seq: await nextSyncSeq(tx, farmS),
          occurredAt: at,
          createdBy: maryam,
        }),
      ),
    ).rejects.toSatisfy((e) => pgErrorCode(e) === '42501');
  });

  it('the owner and the farm expert start a cycle (ک۹-۱); someone outside the farm cannot', async () => {
    const cycle = async (userId: string) => {
      const [p] = await withUser(db, maryam, (tx) => tx.insert(ponds).values({ farmId: farmS, label: 'c' + userId.slice(-4) }).returning({ id: ponds.id }));
      const pondId = p!.id;
      return withUser(db, userId, async (tx) =>
        tx.insert(pondCycles).values({
          id: await uuid(), farmId: farmS, pondId, seq: await nextSyncSeq(tx, farmS), occurredAt: at, stockedOn: '2026-05-01', stockedCount: 1000,
        }),
      );
    };
    await expect(cycle(hamid)).resolves.toBeDefined();
    await expect(cycle(nima)).rejects.toSatisfy((e) => pgErrorCode(e) === '42501');
  });

  it('the expert cannot edit their own record', async () => {
    const id = await feeding(hamid, 3);
    const r = await withUser(db, hamid, (tx) =>
      tx.update(feedings).set({ feedKg: 99 }).where(eq(feedings.id, id)).returning(),
    );
    expect(r).toEqual([]);
  });

  it('the owner edits within the window, not after it', async () => {
    const id = await feeding(hamid, 4);
    const edited = await withUser(db, maryam, (tx) =>
      tx.update(feedings).set({ feedKg: 13 }).where(eq(feedings.id, id)).returning({ feedKg: feedings.feedKg }),
    );
    expect(edited).toEqual([{ feedKg: 13 }]);
    await owner.query(`update feedings set created_at = now() - interval '49 hours' where id = $1`, [id]);
    const late = await withUser(db, maryam, (tx) =>
      tx.update(feedings).set({ feedKg: 14 }).where(eq(feedings.id, id)).returning(),
    );
    expect(late).toEqual([]);
  });

  it('an edit cannot move a record to another pond, cycle or day', async () => {
    const id = await feeding(hamid, 5);
    await expect(
      withUser(db, maryam, (tx) => tx.update(feedings).set({ localDate: '2026-11-15' }).where(eq(feedings.id, id))),
    ).rejects.toSatisfy((e) => pgErrorCode(e) === '42501');
  });

  it('the app role may change only values and sync bookkeeping, never ids, pond, cycle, day or author', async () => {
    const sync = ['deleted_at', 'seq', 'updated_at', 'version'];
    const expected: Record<string, string[]> = {
      // ک۹-۲: hatchery, batch and starting weight are corrected after the cycle starts.
      pond_cycles: ['batch', 'closed_on', 'hatchery', 'initial_weight_mg', 'stocked_count', 'stocked_on', 'target_harvest_g', ...sync],
      water_readings: ['oxygen_mg_l', 'temp_c', ...sync],
      feedings: ['feed_kg', ...sync],
      mortalities: ['count', 'weight_kg', ...sync],
      biometries: ['avg_weight_g', 'sample_count', ...sync],
      survival_estimates: ['survival_pct', 'method', ...sync],
      farm_sync: [],
      sync_ops: [],
    };
    const { rows } = await owner.query<{ table_name: string; column_name: string }>(
      `SELECT table_name, column_name FROM information_schema.column_privileges
       WHERE grantee = 'abziyar_app' AND privilege_type = 'UPDATE' AND table_name = ANY($1)`,
      [Object.keys(expected)],
    );
    const granted: Record<string, string[]> = Object.fromEntries(Object.keys(expected).map((t) => [t, []]));
    for (const r of rows) granted[r.table_name]!.push(r.column_name);
    for (const t of Object.keys(granted)) granted[t]!.sort();
    for (const t of Object.keys(expected)) expected[t]!.sort();
    expect(granted).toEqual(expected);
  });

  it('another farm sees none of it', async () => {
    expect(await withUser(db, nima, (tx) => tx.select().from(feedings))).toEqual([]);
    expect(await withUser(db, nima, (tx) => tx.select().from(pondCycles))).toEqual([]);
  });
});

describe('record rules', () => {
  it('one morning reading per pond and day', async () => {
    const reading = async () =>
      withUser(db, hamid, async (tx) =>
        tx.insert(waterReadings).values({
          id: await uuid(),
          farmId: farmS,
          pondId: pondS,
          cycleId: cycleS,
          localDate: '2026-11-16',
          slot: 'morning',
          oxygenMgL: 4.1,
          seq: await nextSyncSeq(tx, farmS),
          occurredAt: at,
        }),
      );
    await reading();
    await expect(reading()).rejects.toSatisfy((e) => pgErrorCode(e) === '23505');
  });

  it('a record before stocking or after closing is refused with a reason', async () => {
    await expect(feeding(hamid, 1, '2026-04-30')).rejects.toSatisfy((e) => pgErrorMessage(e) === 'before_stocking');
    await withUser(db, maryam, async (tx) =>
      tx
        .update(pondCycles)
        .set({ closedOn: '2026-11-20', seq: await nextSyncSeq(tx, farmS) })
        .where(eq(pondCycles.id, cycleS)),
    );
    await expect(feeding(hamid, 1, '2026-11-21')).rejects.toSatisfy((e) => pgErrorMessage(e) === 'cycle_closed');
    await withUser(db, maryam, async (tx) =>
      tx
        .update(pondCycles)
        .set({ closedOn: null, seq: await nextSyncSeq(tx, farmS) })
        .where(eq(pondCycles.id, cycleS)),
    );
  });

  it('a record can never point at another farm’s pond', async () => {
    await expect(
      withUser(db, nima, async (tx) =>
        tx.insert(feedings).values({
          id: await uuid(),
          farmId: farmT,
          pondId: pondS,
          cycleId: cycleS,
          localDate: '2026-11-16',
          meal: 9,
          feedKg: 1,
          seq: await nextSyncSeq(tx, farmT),
          occurredAt: at,
        }),
      ),
    ).rejects.toSatisfy((e) => pgErrorCode(e) === '23503');
  });

  it('the app role cannot delete records', async () => {
    await expect(withUser(db, maryam, (tx) => tx.delete(feedings).where(eq(feedings.farmId, farmS)))).rejects.toSatisfy(
      (e) => pgErrorCode(e) === '42501',
    );
  });
});

it('keeps skipped pond records and their round metadata within the writing farm', async () => {
  const id = await uuid();
  await withUser(db, hamid, async tx => tx.insert(waterReadings).values({
    id, farmId:farmS, pondId:pondS, cycleId:cycleS, localDate:'2026-11-16',slot:'evening',
    seq:await nextSyncSeq(tx,farmS),occurredAt:at,roundId:await uuid(),submittedAt:at.toISOString(),
    skipReason:'inaccessible',
  }));
  expect(await withUser(db,nima,tx=>tx.select().from(waterReadings).where(eq(waterReadings.id,id)))).toEqual([]);
  const own = await withUser(db,maryam,tx=>tx.select().from(waterReadings).where(eq(waterReadings.id,id)));
  expect(own[0]).toMatchObject({skipReason:'inaccessible',oxygenMgL:null,tempC:null});
});
