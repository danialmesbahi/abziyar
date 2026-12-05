/**
 * One-time server setup, run with a superuser connection (DATABASE_ADMIN_URL):
 *   abziyar_owner  LOGIN BYPASSRLS  owns tables + SECURITY DEFINER functions, runs migrations
 *   abziyar_app    LOGIN NOBYPASSRLS  the API's only role; every query is filtered by RLS
 * and a database owned by abziyar_owner. Safe to re-run: it updates passwords.
 */
import pg from 'pg';

export async function bootstrap(opts: {
  adminUrl: string;
  dbName: string;
  ownerPassword: string;
  appPassword: string;
}): Promise<void> {
  const admin = new pg.Client({ connectionString: opts.adminUrl });
  await admin.connect();
  try {
    const lit = (s: string) => admin.escapeLiteral(s);
    const id = (s: string) => admin.escapeIdentifier(s);
    await admin.query(`
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'abziyar_owner') THEN
          CREATE ROLE abziyar_owner LOGIN BYPASSRLS;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'abziyar_app') THEN
          CREATE ROLE abziyar_app LOGIN NOBYPASSRLS;
        END IF;
      END $$;`);
    await admin.query(`ALTER ROLE abziyar_owner WITH LOGIN BYPASSRLS NOSUPERUSER PASSWORD ${lit(opts.ownerPassword)}`);
    await admin.query(
      `ALTER ROLE abziyar_app WITH LOGIN NOBYPASSRLS NOSUPERUSER NOCREATEDB NOCREATEROLE PASSWORD ${lit(opts.appPassword)}`,
    );
    const exists = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [opts.dbName]);
    if (exists.rowCount === 0) {
      await admin.query(`CREATE DATABASE ${id(opts.dbName)} OWNER abziyar_owner`);
    }
    await admin.query(`REVOKE ALL ON DATABASE ${id(opts.dbName)} FROM PUBLIC`);
    await admin.query(`GRANT CONNECT ON DATABASE ${id(opts.dbName)} TO abziyar_app`);
  } finally {
    await admin.end();
  }
  // PostgreSQL 15+ no longer lets every role create objects in public; the owner role needs it.
  const url = new URL(opts.adminUrl);
  url.pathname = `/${opts.dbName}`;
  const inDb = new pg.Client({ connectionString: url.toString() });
  await inDb.connect();
  try {
    await inDb.query('ALTER SCHEMA public OWNER TO abziyar_owner');
    await inDb.query('REVOKE CREATE ON SCHEMA public FROM PUBLIC');
  } finally {
    await inDb.end();
  }
}
