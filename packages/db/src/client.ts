import { sql } from 'drizzle-orm';
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import * as schema from './schema';

export type Db = NodePgDatabase<typeof schema>;
export type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];

/** The API's database handle. Connect as abziyar_app only (no BYPASSRLS). */
export function createDb(appUrl: string, max = 10): { db: Db; pool: pg.Pool } {
  const pool = new pg.Pool({ connectionString: appUrl, max });
  return { db: drizzle(pool, { schema }), pool };
}

/**
 * Runs fn in a transaction where RLS sees userId as the current user.
 * set_config(..., true) is transaction-local, so a pooled connection never
 * carries one user's identity into another request.
 */
export async function withUser<T>(db: Db, userId: string, fn: (tx: Tx) => Promise<T>): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select set_config('app.user_id', ${userId}, true)`);
    return fn(tx);
  });
}

/** For the auth service before a user is known: finds or creates the user for a verified mobile. */
export async function upsertUserByMobile(db: Db, mobileE164: string): Promise<string> {
  const res = await db.execute<{ id: string }>(sql`select app.upsert_user_by_mobile(${mobileE164}) as id`);
  const id = res.rows[0]?.id;
  if (!id) throw new Error('upsert_user_by_mobile returned no id');
  return id;
}

/** Creates account + farm + owner membership for the current user (inside withUser). */
export async function createFarmWithOwner(
  tx: Tx,
  input: { accountName: string; farmName: string; province?: string; county?: string },
): Promise<string> {
  const res = await tx.execute<{ id: string }>(
    sql`select app.create_farm_with_owner(${input.accountName}, ${input.farmName}, ${input.province ?? null}, ${input.county ?? null}) as id`,
  );
  const id = res.rows[0]?.id;
  if (!id) throw new Error('create_farm_with_owner returned no id');
  return id;
}

/** Invitation check before sending a login code (see app.mobile_can_sign_in). */
export async function mobileCanSignIn(db: Db, mobileE164: string): Promise<boolean> {
  const res = await db.execute<{ ok: boolean }>(sql`select app.mobile_can_sign_in(${mobileE164}) as ok`);
  return res.rows[0]?.ok === true;
}
