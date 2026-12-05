/** Applies migrations/ in journal order as the owner role (DATABASE_OWNER_URL). */
import { runMigrations } from '../src/migrate';

const url = process.env.DATABASE_OWNER_URL;
if (!url) throw new Error('DATABASE_OWNER_URL is required');
await runMigrations(url);
console.log('migrations applied');
