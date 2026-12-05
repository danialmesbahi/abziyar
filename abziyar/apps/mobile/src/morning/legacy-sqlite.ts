import { openDatabaseAsync } from 'expo-sqlite';

export async function readSqliteDraft(user: string, farm: string, day: string): Promise<unknown> {
  const db = await openDatabaseAsync('abziyar.db', { useNewConnection: true });
  try {
    await db.execAsync('PRAGMA query_only = ON');
    if (
      !(await db.getFirstAsync("SELECT name FROM sqlite_master WHERE type='table' AND name='round_drafts'"))
    )
      return null;
    const record = await db.getFirstAsync<{ draft: string }>(
      "SELECT draft FROM round_drafts WHERE user_id=? AND farm_id=? AND day=? AND slot='morning'",
      user,
      farm,
      day,
    );
    return record ? JSON.parse(record.draft) : null;
  } finally {
    await db.closeAsync();
  }
}
