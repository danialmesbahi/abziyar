import pg from 'pg';
import { bootstrap } from './bootstrap';
import { runMigrations } from './migrate';

/**
 * Creates a fresh database the way production is built (bootstrap roles as
 * superuser, migrate as abziyar_owner) and returns URLs for both roles.
 * Used by test global setups in this package and in apps/api.
 */
export async function createTestDatabase(dbName: string): Promise<{ appUrl: string; ownerUrl: string }> {
  if (!/^[a-z_][a-z0-9_]*_test$/.test(dbName)) throw new Error('test database names must end in _test');
  const adminUrl = process.env.TEST_DATABASE_ADMIN_URL ?? 'postgres://postgres:postgres@localhost:5432/postgres';
  const ownerPassword = 'owner-test';
  const appPassword = 'app-test';

  const admin = new pg.Client({ connectionString: adminUrl });
  await admin.connect();
  try {
    await admin.query(`DROP DATABASE IF EXISTS ${admin.escapeIdentifier(dbName)} WITH (FORCE)`);
  } finally {
    await admin.end();
  }
  await bootstrap({ adminUrl, dbName, ownerPassword, appPassword });

  const url = (user: string, password: string) => {
    const u = new URL(adminUrl);
    u.username = user;
    u.password = password;
    u.pathname = `/${dbName}`;
    return u.toString();
  };
  const ownerUrl = url('abziyar_owner', ownerPassword);
  await runMigrations(ownerUrl);
  return { appUrl: url('abziyar_app', appPassword), ownerUrl };
}

export { bootstrap } from './bootstrap';
