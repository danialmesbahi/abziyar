import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

/**
 * The phone's own copy of farm data and its send queue. Everything is written
 * here first and sent later (offline first).
 *
 * - records: each record as the server last sent it (never edited locally).
 * - outbox: the phone's own ops, oldest first (rowid order), with the server's answer.
 * - sync_state: per farm, the pull cursor, the server's epoch and the last full sync.
 *
 * What the screens show is records with the outbox on top (viewRecords).
 * Schema changes go in MIGRATIONS, in order, never edited once released.
 */
const MIGRATIONS: string[] = [
  `
  CREATE TABLE records (
    entity TEXT NOT NULL,
    id TEXT NOT NULL,
    farm_id TEXT NOT NULL,
    version INTEGER NOT NULL,
    seq INTEGER,
    deleted_at TEXT,
    data TEXT NOT NULL,
    PRIMARY KEY (entity, id)
  );
  CREATE INDEX records_farm_entity ON records (farm_id, entity);
  CREATE TABLE outbox (
    op_id TEXT PRIMARY KEY,
    farm_id TEXT NOT NULL,
    entity TEXT NOT NULL,
    record_id TEXT NOT NULL,
    op TEXT NOT NULL,
    status TEXT NOT NULL,
    result TEXT,
    queued_at TEXT NOT NULL,
    answered_at TEXT
  );
  CREATE INDEX outbox_farm_status ON outbox (farm_id, status);
  CREATE INDEX outbox_farm_entity ON outbox (farm_id, entity);
  CREATE TABLE sync_state (
    farm_id TEXT PRIMARY KEY,
    after INTEGER NOT NULL DEFAULT 0,
    epoch TEXT,
    synced_at TEXT
  );
  `,
];

let opening: Promise<SQLiteDatabase> | null = null;

export function localDb(): Promise<SQLiteDatabase> {
  if (!opening) opening = open();
  return opening;
}

async function open(): Promise<SQLiteDatabase> {
  const db = await openDatabaseAsync('abziyar.db');
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const from = row?.user_version ?? 0;
  for (let v = from; v < MIGRATIONS.length; v++) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(MIGRATIONS[v]!);
      await db.execAsync(`PRAGMA user_version = ${v + 1}`);
    });
  }
  return db;
}
