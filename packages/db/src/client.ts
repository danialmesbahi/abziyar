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
export async function withUser<T>(
  db: Db,
  userId: string,
  fn: (tx: Tx) => Promise<T>,
  options?: { snapshot?: boolean },
): Promise<T> {
  return db.transaction(
    async (tx) => {
      await tx.execute(sql`select set_config('app.user_id', ${userId}, true)`);
      return fn(tx);
    },
    // A sync pull reads several tables and must see them all at one moment,
    // or a change committed between two reads could be skipped for good.
    options?.snapshot ? { isolationLevel: 'repeatable read', accessMode: 'read only' } : undefined,
  );
}

/** Postgres error code of a failed query (drizzle wraps the driver error). */
export function pgErrorCode(e: unknown): string | undefined {
  const err = e as { code?: string; cause?: { code?: string } };
  return err?.cause?.code ?? err?.code;
}

/** Postgres error message of a failed query. */
export function pgErrorMessage(e: unknown): string | undefined {
  const err = e as { message?: string; cause?: { message?: string } };
  return err?.cause?.message ?? err?.message;
}

/** Postgres constraint name of a failed query, if any. */
export function pgConstraint(e: unknown): string | undefined {
  const err = e as { constraint?: string; cause?: { constraint?: string } };
  return err?.cause?.constraint ?? err?.constraint;
}

/** The farm's next change number (locks the farm's sync row until commit). */
export async function nextSyncSeq(tx: Tx, farmId: string): Promise<number> {
  const res = await tx.execute<{ seq: string }>(sql`select app.next_sync_seq(${farmId}) as seq`);
  const v = res.rows[0]?.seq;
  if (v == null) throw new Error('next_sync_seq returned nothing');
  return Number(v);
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
