import { openDatabaseAsync } from 'expo-sqlite';

// A dedicated connection keeps draft writes outside the sync engine's transactions.
const database = async () => {
  const db = await openDatabaseAsync('abziyar-morning.db');
  await db.execAsync(
    'CREATE TABLE IF NOT EXISTS entries (key TEXT PRIMARY KEY, value TEXT NOT NULL, revision INTEGER NOT NULL)',
  );
  return db;
};
let pending: ReturnType<typeof database> | undefined;
const open = () =>
  (pending ??= database().catch((error) => {
    pending = undefined;
    throw error;
  }));
export async function read<T>(key: string): Promise<T | null> {
  const row = await (
    await open()
  ).getFirstAsync<{ value: string }>('SELECT value FROM entries WHERE key = ?', key);
  return row ? JSON.parse(row.value) : null;
}
export async function write(key: string, value: unknown, expected?: number) {
  const db = await open();
  const text = JSON.stringify(value);
  const result =
    expected === undefined
      ? await db.runAsync(
          'INSERT INTO entries VALUES (?, ?, 1) ON CONFLICT(key) DO UPDATE SET value = excluded.value, revision = entries.revision + 1',
          key,
          text,
        )
      : expected === 0
        ? await db.runAsync('INSERT OR IGNORE INTO entries VALUES (?, ?, 1)', key, text)
        : await db.runAsync(
            'UPDATE entries SET value = ?, revision = revision + 1 WHERE key = ? AND revision = ?',
            text,
            key,
            expected,
          );
  if (!result.changes) throw new Error('draft_changed');
}

export async function keys(prefix: string): Promise<string[]> {
  const db = await open();
  const rows = await db.getAllAsync<{ key: string }>(
    'SELECT key FROM entries WHERE key >= ? AND key < ? ORDER BY key DESC',
    prefix,
    prefix + '\uffff',
  );
  return rows.map((row) => row.key);
}
