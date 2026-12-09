import 'reflect-metadata';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import pg from 'pg';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, inject, it } from 'vitest';
import { AppModule } from '../src/app.module';
import { loadConfig } from '../src/config';
import { CLIENT_ERROR_NOTIFIER, type ClientErrorNotice } from '../src/support/notify';

/** DAN-24 drill: a fake app error is stored without farm data and the person responsible is notified. */
let app: INestApplication;
let owner: pg.Client; // reads reports the way people on support do
let appRole: pg.Client; // the API's own role
const notices: ClientErrorNotice[] = [];
let failNotify = false;
const http = () => request(app.getHttpServer());

const fake = {
  message: 'TypeError: oxygen 4.2 below 3.5 for 09123456789 on مزرعه نمونه farm 0196a3b2-7c1d-7e2f-8a3b-4c5d6e7f8a9b',
  stack: [
    'TypeError: oxygen 4.2 for مریم احمدی',
    '    at save (src/morning/pond-entry.tsx:120:14)',
    '    at onPress (src/morning/workspace.tsx:87:9)',
  ].join('\n'),
  appVersion: '0.1.0',
  build: '695f641',
  platform: 'ios',
  route: '/farms/0196a3b2-7c1d-7e2f-8a3b-4c5d6e7f8a9b/ponds/3',
  occurredAt: '2026-12-08T06:30:00+03:30',
};

beforeAll(async () => {
  const config = loadConfig({
    NODE_ENV: 'test',
    DATABASE_APP_URL: inject('appUrl'),
    JWT_SECRET: 'test-secret-test-secret-test-secret-1234',
    OTP_PEPPER: 'test-pepper-123456',
    RELEASE_ID: '695f641',
  });
  const mod = await Test.createTestingModule({ imports: [AppModule.forRoot(config)] })
    .overrideProvider(CLIENT_ERROR_NOTIFIER)
    .useValue(async (n: ClientErrorNotice) => {
      if (failNotify) throw new Error('sms gateway down');
      notices.push(n);
    })
    .compile();
  app = mod.createNestApplication({ logger: false });
  await app.init();
  owner = new pg.Client({ connectionString: inject('ownerUrl') });
  await owner.connect();
  appRole = new pg.Client({ connectionString: inject('appUrl') });
  await appRole.connect();
});

afterAll(async () => {
  await owner.end();
  await appRole.end();
  await app.close();
});

describe('client error reports', () => {
  it('stores a fake error without farm data and notifies the person responsible', async () => {
    const r = await http().post('/client-errors').send(fake).expect(202);
    expect(r.body.id).toMatch(/^[0-9a-f-]{36}$/);

    const { rows } = await owner.query('select * from client_errors where id = $1', [r.body.id]);
    expect(rows).toHaveLength(1);
    const row = rows[0];
    expect(row).toMatchObject({ app_version: '0.1.0', build: '695f641', platform: 'ios', route: '/farms/<id>/ponds/#' });
    expect(row.message).toBe('TypeError: oxygen # below # for <phone> on <fa> farm <id>');
    expect(row.stack).toBe(
      ['TypeError: oxygen # for <fa>', '    at save (src/morning/pond-entry.tsx:120:14)', '    at onPress (src/morning/workspace.tsx:87:9)'].join('\n'),
    );
    // The server's own id and receipt time are left out: a clock like 11:46:23.534 contains «3.5» by chance.
    const { id: _id, received_at: _receivedAt, ...reported } = row;
    const stored = JSON.stringify(reported);
    for (const secret of ['4.2', '3.5', '09123456789', 'مزرعه', 'مریم', '0196a3b2']) expect(stored).not.toContain(secret);

    expect(notices).toEqual([
      {
        id: r.body.id,
        receivedAt: expect.any(String),
        appVersion: '0.1.0',
        build: '695f641',
        platform: 'ios',
        route: '/farms/<id>/ponds/#',
        message: row.message,
        fingerprint: expect.stringMatching(/^[0-9a-f]{32}$/),
      },
    ]);
  });

  it('keeps the report when the notice cannot be sent', async () => {
    failNotify = true;
    try {
      const r = await http().post('/client-errors').send({ ...fake, message: 'Error: boom' }).expect(202);
      const { rows } = await owner.query('select message from client_errors where id = $1', [r.body.id]);
      expect(rows).toEqual([{ message: 'Error: boom' }]);
    } finally {
      failNotify = false;
    }
  });

  it('a report kept offline and sent twice (answer lost) is stored and announced once', async () => {
    const id = '0196a3b2-7c1d-7e2f-8a3b-000000000001';
    const before = notices.length;
    const a = await http().post('/client-errors').send({ ...fake, id, message: 'Error: offline' }).expect(202);
    const b = await http().post('/client-errors').send({ ...fake, id, message: 'Error: offline' }).expect(202);
    expect([a.body.id, b.body.id]).toEqual([id, id]);
    const { rows } = await owner.query('select count(*)::int as n from client_errors where id = $1', [id]);
    expect(rows[0].n).toBe(1);
    expect(notices.length - before).toBe(1);
  });

  it('refuses a version label that could carry other text', async () => {
    await http().post('/client-errors').send({ ...fake, appVersion: 'مزرعه 4.2' }).expect(400);
    await http().post('/client-errors').send({ ...fake, platform: 'toaster' }).expect(400);
  });

  it('the app role can file a report but never read one back', async () => {
    await expect(appRole.query('select * from client_errors')).rejects.toMatchObject({ code: '42501' });
  });

  it('health names the release, so a rollback can be checked', async () => {
    await http().get('/health').expect(200, { status: 'ok', release: '695f641' });
  });
});
