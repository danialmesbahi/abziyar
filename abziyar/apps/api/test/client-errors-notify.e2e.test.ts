import 'reflect-metadata';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import pg from 'pg';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, inject, it } from 'vitest';
import { AppModule } from '../src/app.module';
import { DevSmsSender, SMS } from '../src/auth/sms';
import { loadConfig } from '../src/config';

/**
 * The on-call SMS for app errors and the 90-day retention, against PostgreSQL.
 * SMS_PROVIDER stays «dev»: DevSmsSender only records what it would send, so
 * no real SMS ever leaves a test.
 */
const apps: INestApplication[] = [];
let owner: pg.Client;

async function start(oncall?: string) {
  const config = loadConfig({
    NODE_ENV: 'test',
    DATABASE_APP_URL: inject('appUrl'),
    JWT_SECRET: 'test-secret-test-secret-test-secret-1234',
    OTP_PEPPER: 'test-pepper-123456',
    ...(oncall !== undefined && { SUPPORT_ONCALL_MOBILE: oncall }),
  });
  expect(config.SMS_PROVIDER).toBe('dev');
  const mod = await Test.createTestingModule({ imports: [AppModule.forRoot(config)] }).compile();
  const app = mod.createNestApplication({ logger: false });
  await app.init();
  apps.push(app);
  const sms = app.get<DevSmsSender>(SMS);
  const report = (message: string, extra: object = {}) =>
    request(app.getHttpServer())
      .post('/client-errors')
      .send({
        message,
        stack: 'Error\n    at save (src/morning/pond-entry.tsx:120:14)',
        appVersion: '0.1.0',
        build: '695f641',
        platform: 'android',
        route: '/',
        ...extra,
      })
      .expect(202);
  return { sms, report };
}

const alertRow = async (message: string, build = '695f641') => {
  const { rows } = await owner.query(
    `select a.count, a.alerted_at from client_error_alerts a
     where a.fingerprint = (select fingerprint from client_errors where message = $1 and build = $2 limit 1)`,
    [message, build],
  );
  return rows[0] as { count: number; alerted_at: Date | null } | undefined;
};

beforeAll(async () => {
  owner = new pg.Client({ connectionString: inject('ownerUrl') });
  await owner.connect();
});

afterAll(async () => {
  await owner.end();
  for (const app of apps) await app.close();
});

describe('on-call SMS', () => {
  it('is off when SUPPORT_ONCALL_MOBILE is not set: stored and counted, nothing sent', async () => {
    const off = await start();
    await off.report('RangeError: off 1 for 09123456789');
    await off.report('RangeError: off 2 for 09123456789');
    expect(off.sms.alerts).toEqual([]);
    expect(await alertRow('RangeError: off # for <phone>')).toEqual({ count: 2, alerted_at: null });
  });

  it('sends one SMS per error per day, with release, short name and count only', async () => {
    const on = await start('0912 000 0099');
    // Counted twice while off (above), so today's count is 3.
    await on.report('RangeError: off 3 for 09123456789');
    await on.report('[fatal] TypeError: oxygen 4.2 on مزرعه نمونه');
    await on.report('[fatal] TypeError: oxygen 5.1 on مزرعه دیگر'); // same error once redacted
    await on.report('[fatal] TypeError: oxygen 5.1 on مزرعه دیگر', { build: '967e85f' }); // another release
    expect(on.sms.alerts).toEqual([
      { mobile: '+989120000099', release: '695f641', error: 'RangeError', count: 3 },
      { mobile: '+989120000099', release: '695f641', error: 'fatal-TypeError', count: 1 },
      { mobile: '+989120000099', release: '967e85f', error: 'fatal-TypeError', count: 1 },
    ]);
    expect(await alertRow('[fatal] TypeError: oxygen # on <fa>')).toMatchObject({ count: 2, alerted_at: expect.any(Date) });
  });

  it('remembers what was sent today in the database, across a restart', async () => {
    const restarted = await start('09120000099');
    await restarted.report('[fatal] TypeError: oxygen 6.3 on مزرعه نمونه');
    expect(restarted.sms.alerts).toEqual([]);
    expect(await alertRow('[fatal] TypeError: oxygen # on <fa>')).toMatchObject({ count: 3 });
  });

  it('a notice that could not be sent is tried again with the next report of that error', async () => {
    const on = await start('09120000099');
    const send = on.sms.sendSupportAlert.bind(on.sms);
    on.sms.sendSupportAlert = async () => {
      throw new Error('gateway down');
    };
    await on.report('SyntaxError: retry 1');
    expect(await alertRow('SyntaxError: retry #')).toEqual({ count: 1, alerted_at: null });
    on.sms.sendSupportAlert = send;
    await on.report('SyntaxError: retry 2');
    expect(on.sms.alerts).toEqual([{ mobile: '+989120000099', release: '695f641', error: 'SyntaxError', count: 2 }]);
  });

  it('refuses an on-call value that is not a mobile number', () => {
    expect(() =>
      loadConfig({
        NODE_ENV: 'test',
        DATABASE_APP_URL: 'postgres://x@localhost/x',
        JWT_SECRET: 'test-secret-test-secret-test-secret-1234',
        OTP_PEPPER: 'test-pepper-123456',
        SUPPORT_ONCALL_MOBILE: 'mahdi',
      }),
    ).toThrow(/SUPPORT_ONCALL_MOBILE/);
  });
});

describe('retention', () => {
  it('the first report of the day deletes reports and counts older than 90 days', async () => {
    await owner.query(
      `insert into client_errors (id, received_at, app_version, platform, message) values
         (uuidv7(), now() - interval '91 days', '0.0.9', 'ios', 'Error: ancient'),
         (uuidv7(), now() - interval '89 days', '0.0.9', 'ios', 'Error: recent')`,
    );
    await owner.query(
      `insert into client_error_alerts (fingerprint, day, count) values ('old-fingerprint', current_date - 100, 1)`,
    );
    const fresh = await start(); // a new process: its first report runs the retention step
    await fresh.report('Error: retention check');
    const { rows } = await owner.query(
      `select message from client_errors where message in ('Error: ancient', 'Error: recent', 'Error: retention check') order by message`,
    );
    expect(rows.map((r) => r.message)).toEqual(['Error: recent', 'Error: retention check']);
    const old = await owner.query(`select 1 from client_error_alerts where fingerprint = 'old-fingerprint'`);
    expect(old.rowCount).toBe(0);
  });

  it('the app role cannot delete reports or read the daily counts itself', async () => {
    const app = new pg.Client({ connectionString: inject('appUrl') });
    await app.connect();
    try {
      await expect(app.query('delete from client_errors')).rejects.toMatchObject({ code: '42501' });
      await expect(app.query('select * from client_error_alerts')).rejects.toMatchObject({ code: '42501' });
    } finally {
      await app.end();
    }
  });
});
