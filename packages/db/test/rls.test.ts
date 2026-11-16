import { eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, inject, it } from 'vitest';
import {
  createDb,
  createFarmWithOwner,
  type Db,
  farms,
  memberships,
  mobileCanSignIn,
  ponds,
  upsertUserByMobile,
  users,
  withUser,
} from '../src/index';

/** Cross-tenant tests: one farm must never see or touch another farm's data. */
let db: Db;
let end: () => Promise<void>;
let ali: string; // owner of farm A
let sara: string; // owner of farm B
let reza: string; // farm expert on farm A
let farmA: string;
let farmB: string;

const pgCode = (e: unknown) => (e as { cause?: { code?: string }; code?: string }).cause?.code ?? (e as { code?: string }).code;

beforeAll(async () => {
  const c = createDb(inject('appUrl'), 4);
  db = c.db;
  end = () => c.pool.end();
  ali = await upsertUserByMobile(db, '+989121110001');
  sara = await upsertUserByMobile(db, '+989121110002');
  reza = await upsertUserByMobile(db, '+989121110003');
  farmA = await withUser(db, ali, (tx) => createFarmWithOwner(tx, { accountName: 'شرکت الف', farmName: 'مزرعه الف' }));
  farmB = await withUser(db, sara, (tx) => createFarmWithOwner(tx, { accountName: 'شرکت ب', farmName: 'مزرعه ب' }));
  await withUser(db, ali, (tx) => tx.insert(memberships).values({ farmId: farmA, userId: reza, role: 'farm_expert' }));
  await withUser(db, ali, (tx) => tx.insert(ponds).values({ farmId: farmA, label: '1' }));
  await withUser(db, sara, (tx) => tx.insert(ponds).values({ farmId: farmB, label: '1' }));
});

afterAll(async () => {
  await end();
});

describe('roles', () => {
  it('the app role cannot bypass RLS and is not a superuser', async () => {
    const r = await db.execute<{ rolbypassrls: boolean; rolsuper: boolean }>(
      sql`select rolbypassrls, rolsuper from pg_roles where rolname = current_user`,
    );
    expect(r.rows[0]).toEqual({ rolbypassrls: false, rolsuper: false });
  });

  it('every table in public has forced RLS, except the auth-only tables', async () => {
    const r = await db.execute<{ relname: string; relrowsecurity: boolean; relforcerowsecurity: boolean }>(sql`
      select c.relname, c.relrowsecurity, c.relforcerowsecurity from pg_class c
      join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relkind = 'r' order by c.relname`);
    const authOnly = new Set(['otp_challenges', 'sessions']);
    for (const t of r.rows) {
      if (authOnly.has(t.relname)) continue;
      expect([t.relname, t.relrowsecurity, t.relforcerowsecurity]).toEqual([t.relname, true, true]);
    }
  });

  it('uuidv7 ids are version 7', () => {
    expect(farmA).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });
});

describe('isolation', () => {
  it('with no user set, nothing is visible', async () => {
    expect(await db.select().from(farms)).toEqual([]);
    expect(await db.select().from(ponds)).toEqual([]);
    expect(await db.select().from(users)).toEqual([]);
  });

  it('each owner sees only their own farm and ponds', async () => {
    const a = await withUser(db, ali, (tx) => tx.select({ id: farms.id }).from(farms));
    expect(a.map((f) => f.id)).toEqual([farmA]);
    const b = await withUser(db, sara, (tx) => tx.select({ farmId: ponds.farmId }).from(ponds));
    expect(b.map((p) => p.farmId)).toEqual([farmB]);
  });

  it('an owner cannot add a pond to another farm', async () => {
    await expect(
      withUser(db, sara, (tx) => tx.insert(ponds).values({ farmId: farmA, label: 'x' })),
    ).rejects.toSatisfy((e) => pgCode(e) === '42501');
  });

  it('an owner cannot add themselves to another farm', async () => {
    await expect(
      withUser(db, sara, (tx) => tx.insert(memberships).values({ farmId: farmA, userId: sara, role: 'owner' })),
    ).rejects.toSatisfy((e) => pgCode(e) === '42501');
  });

  it('an update aimed at another farm changes nothing', async () => {
    const r = await withUser(db, sara, (tx) =>
      tx.update(farms).set({ name: 'hijacked' }).where(eq(farms.id, farmA)).returning(),
    );
    expect(r).toEqual([]);
    const a = await withUser(db, ali, (tx) => tx.select({ name: farms.name }).from(farms));
    expect(a).toEqual([{ name: 'مزرعه الف' }]);
  });

  it('users see only themselves and teammates', async () => {
    const seen = await withUser(db, sara, (tx) => tx.select({ id: users.id }).from(users));
    expect(seen.map((u) => u.id)).toEqual([sara]);
    const team = await withUser(db, reza, (tx) => tx.select({ id: users.id }).from(users));
    expect(team.map((u) => u.id).sort()).toEqual([ali, reza].sort());
  });

  it('the app role has no DELETE on farm data', async () => {
    await expect(withUser(db, ali, (tx) => tx.delete(ponds).where(eq(ponds.farmId, farmA)))).rejects.toSatisfy(
      (e) => pgCode(e) === '42501',
    );
  });
});

describe('roles inside a farm', () => {
  it('a farm expert reads ponds but cannot create them', async () => {
    const seen = await withUser(db, reza, (tx) => tx.select({ label: ponds.label }).from(ponds));
    expect(seen).toEqual([{ label: '1' }]);
    await expect(
      withUser(db, reza, (tx) => tx.insert(ponds).values({ farmId: farmA, label: '2' })),
    ).rejects.toSatisfy((e) => pgCode(e) === '42501');
  });

  it('a farm expert cannot promote themselves', async () => {
    const r = await withUser(db, reza, (tx) =>
      tx.update(memberships).set({ role: 'owner' }).where(eq(memberships.userId, reza)).returning(),
    );
    expect(r).toEqual([]);
  });

  it('a revoked member loses access at once', async () => {
    await withUser(db, ali, (tx) =>
      tx.update(memberships).set({ revokedAt: new Date() }).where(eq(memberships.userId, reza)),
    );
    expect(await withUser(db, reza, (tx) => tx.select().from(ponds))).toEqual([]);
  });

  it('identity does not leak across pooled connections', async () => {
    await withUser(db, ali, (tx) => tx.select().from(farms));
    const r = await db.execute<{ v: string | null }>(sql`select current_setting('app.user_id', true) as v`);
    expect(r.rows[0]?.v ?? '').toBe('');
  });
});

describe('only safe columns can be changed', () => {
  it('a user cannot make themselves platform staff', async () => {
    await expect(
      withUser(db, sara, (tx) => tx.update(users).set({ isPlatformStaff: true }).where(eq(users.id, sara))),
    ).rejects.toSatisfy((e) => pgCode(e) === '42501');
    expect(await mobileCanSignIn(db, '+989121110002')).toBe(true);
  });

  it('a user cannot change their own mobile', async () => {
    await expect(
      withUser(db, sara, (tx) => tx.update(users).set({ mobile: '+989121119999' }).where(eq(users.id, sara))),
    ).rejects.toSatisfy((e) => pgCode(e) === '42501');
  });

  it('a user can still change their own name', async () => {
    const r = await withUser(db, sara, (tx) =>
      tx.update(users).set({ fullName: 'سارا' }).where(eq(users.id, sara)).returning({ fullName: users.fullName }),
    );
    expect(r).toEqual([{ fullName: 'سارا' }]);
  });

  it('an owner cannot move their farm to another account', async () => {
    const [b] = await withUser(db, sara, (tx) => tx.select({ accountId: farms.accountId }).from(farms));
    await expect(
      withUser(db, ali, (tx) => tx.update(farms).set({ accountId: b!.accountId }).where(eq(farms.id, farmA))),
    ).rejects.toSatisfy((e) => pgCode(e) === '42501');
  });

  it('an owner cannot move a pond to another farm, but can rename it', async () => {
    await expect(
      withUser(db, sara, (tx) => tx.update(ponds).set({ farmId: farmA }).where(eq(ponds.farmId, farmB))),
    ).rejects.toSatisfy((e) => pgCode(e) === '42501');
    const r = await withUser(db, sara, (tx) =>
      tx.update(ponds).set({ label: '1b' }).where(eq(ponds.farmId, farmB)).returning({ label: ponds.label }),
    );
    expect(r).toEqual([{ label: '1b' }]);
  });

  it('an owner cannot rewrite who a membership belongs to', async () => {
    await expect(
      withUser(db, ali, (tx) => tx.update(memberships).set({ userId: sara }).where(eq(memberships.userId, reza))),
    ).rejects.toSatisfy((e) => pgCode(e) === '42501');
  });
});

describe('login helpers', () => {
  it('upsert by mobile is idempotent and validates the number', async () => {
    expect(await upsertUserByMobile(db, '+989121110001')).toBe(ali);
    await expect(upsertUserByMobile(db, '09121110001')).rejects.toBeTruthy();
  });

  it('only invited numbers may sign in', async () => {
    expect(await mobileCanSignIn(db, '+989121110001')).toBe(true); // owner of farm A
    expect(await mobileCanSignIn(db, '+989121110003')).toBe(false); // expert, revoked above
    expect(await mobileCanSignIn(db, '+989129999999')).toBe(false); // never invited
  });

  it('creating a farm without a signed-in user is refused', async () => {
    await expect(
      db.transaction((tx) => createFarmWithOwner(tx, { accountName: 'x', farmName: 'y' })),
    ).rejects.toSatisfy((e) => pgCode(e) === '42501');
  });
});
