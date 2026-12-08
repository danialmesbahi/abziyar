import pg from 'pg';

/**
 * Step that must follow every restore from backup, before the API takes
 * traffic: gives each farm a new sync epoch. A restored database carries the
 * epoch it had when the backup was taken, so without this a phone that is
 * ahead of the backup would keep its cursor, miss changes and never resend
 * the ops the backup lost (docs/sync.md, "Epoch"). Run as abziyar_owner.
 * Returns the number of farms whose epoch changed.
 */
export async function rotateSyncEpochs(ownerUrl: string): Promise<number> {
  const client = new pg.Client({ connectionString: ownerUrl });
  await client.connect();
  try {
    const r = await client.query('UPDATE farm_sync SET epoch = uuidv7()');
    return r.rowCount ?? 0;
  } finally {
    await client.end();
  }
}
