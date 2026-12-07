import 'reflect-metadata';
import type { INestApplication } from '@nestjs/common';
import { normalizeIranMobile } from '@abziyar/domain';
import { Test } from '@nestjs/testing';
import pg from 'pg';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, inject, it } from 'vitest';
import { AppModule } from '../src/app.module';
import { DevSmsSender, SMS } from '../src/auth/sms';
import { loadConfig } from '../src/config';

let app: INestApplication;
let sms: DevSmsSender;
let owner: pg.Client; // test-only: makes a member of the team
const http = () => request(app.getHttpServer());

const lastCode = (mobile: string) => sms.sent.filter((s) => s.mobile === mobile).at(-1)?.code ?? '';

/** The company opens an account for the owner's number; that is the invitation. */
async function invite(mobile: string) {
  await owner.query(`insert into accounts (name, owner_mobile) values ('test', $1)`, [normal(mobile)]);
}

async function signIn(mobile: string) {
  await invite(mobile);
  const r = await http().post('/auth/otp/request').send({ mobile }).expect(200);
  const v = await http()
    .post('/auth/otp/verify')
    .send({ challengeId: r.body.challengeId, code: lastCode(normal(mobile)) })
    .expect(200);
  return v.body as { accessToken: string; refreshToken: string; userId: string };
}
const normal = (m: string) => normalizeIranMobile(m) ?? '';

beforeAll(async () => {
  const config = loadConfig({
    NODE_ENV: 'test',
    DATABASE_APP_URL: inject('appUrl'),
    JWT_SECRET: 'test-secret-test-secret-test-secret-1234',
    OTP_PEPPER: 'test-pepper-123456',
  });
  const mod = await Test.createTestingModule({ imports: [AppModule.forRoot(config)] }).compile();
  app = mod.createNestApplication({ logger: false });
  await app.init();
  sms = app.get(SMS);
  owner = new pg.Client({ connectionString: inject('ownerUrl') });
  await owner.connect();
});

afterAll(async () => {
  await owner.end();
  await app.close();
});

const as = (t: string) => ({ authorization: 'Bearer ' + t });

describe('the Abziyar team panel (ت۱ to ت۵)', () => {
  it('is closed to anyone who is not on the team', async () => {
    const a = await signIn('09121230001');
    await http().get('/admin/customers').set(as(a.accessToken)).expect(403);
    await http().get('/admin/users').set(as(a.accessToken)).expect(403);
  });

  it('creates a customer whose owner then signs in to the farm, and logs a reasoned look the owner can read', async () => {
    const staff = await signIn('09121230002');
    await owner.query('update users set is_platform_staff = true where id = $1', [staff.userId]);
    const t = as(staff.accessToken);
    const created = await http().post('/admin/customers').set(t).send({
      owner: 'احمد زارعی', mobile: '+989121230003', farm: 'مزرعه اروند', province: 'خوزستان', county: 'آبادان', sms: false,
      ponds: [{ label: '1', area: 5000, depth: 1.2, order: 1 }, { label: '2', area: 5000, depth: null, order: 2 }],
    });
    expect(created.status).toBeLessThan(300);
    const farmId = created.body.farmId as string;
    const list = await http().get('/admin/customers').set(t).expect(200);
    const mine = list.body.find((c: { farms: { id: string }[] }) => c.farms.some((f) => f.id === farmId));
    expect(mine).toMatchObject({ name: 'احمد زارعی', ponds: 2, setup: true, debtor: false });

    // The owner signs in with the number the team entered: no separate invitation.
    const r = await http().post('/auth/otp/request').send({ mobile: '09121230003' }).expect(200);
    const v = await http().post('/auth/otp/verify').send({ challengeId: r.body.challengeId, code: lastCode(normal('09121230003')) }).expect(200);
    const me = await http().get('/me').set(as(v.body.accessToken)).expect(200);
    expect(me.body.farms.map((f: { id: string }) => f.id)).toContain(farmId);
    expect(me.body.staff).toBeUndefined();

    // A look with too short a reason is refused; a real one is logged and the owner can read it.
    const session = (await owner.query('select id from sessions where user_id = $1 limit 1', [v.body.userId])).rows[0].id as string;
    await http().post('/admin/devices/' + session + '/look').set(t).send({ farmId, reason: 'x' }).expect(400);
    const look = await http().post('/admin/devices/' + session + '/look').set(t).send({ farmId, reason: 'تماس مشتری' });
    expect(look.status).toBeLessThan(300);
    const log = await http().get('/admin/access-log').set(t).expect(200);
    expect(log.body[0]).toMatchObject({ reason: 'تماس مشتری' });
    const seen = await owner.query("select count(*)::int as n from team_log where farm_id = $1 and kind = 'look'", [farmId]);
    expect(seen.rows[0].n).toBe(1);

    // The team sees the staff flag on /me and the owner among the users.
    expect((await http().get('/me').set(t).expect(200)).body.staff).toBe(true);
    const users = await http().get('/admin/users').set(t).expect(200);
    expect(users.body.some((u: { farmId: string; role: string }) => u.farmId === farmId && u.role === 'owner')).toBe(true);
  });
});
