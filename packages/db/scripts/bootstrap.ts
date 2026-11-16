/** CLI wrapper for src/bootstrap.ts. Run once per server with a superuser URL. */
import { bootstrap } from '../src/bootstrap';

function required(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`${name} is required`);
  return v;
}

const dbName = process.env.DATABASE_NAME ?? 'abziyar';
await bootstrap({
  adminUrl: required('DATABASE_ADMIN_URL'),
  dbName,
  ownerPassword: required('ABZIYAR_OWNER_PASSWORD'),
  appPassword: required('ABZIYAR_APP_PASSWORD'),
});
console.log(`bootstrap done: roles abziyar_owner, abziyar_app; database ${dbName}`);
