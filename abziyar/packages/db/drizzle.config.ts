import { defineConfig } from 'drizzle-kit';

/**
 * Migrations run as the owner role (abziyar_owner), never as the app role.
 * Custom SQL migrations (uuidv7, RLS, grants) live in the same folder and are
 * applied in journal order, so `drizzle-kit generate` stays the source of DDL.
 */
export default defineConfig({
  dialect: 'postgresql',
  schema: './src/schema.ts',
  out: './migrations',
  dbCredentials: { url: process.env.DATABASE_OWNER_URL ?? '' },
  strict: true,
  verbose: true,
});
