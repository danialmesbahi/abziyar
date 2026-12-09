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
let owner: pg.Client; // test-only: lets a test move clocks back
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

describe('health', () => {
  it('reports ok when the database answers', async () => {
    await http().get('/health').expect(200, { status: 'ok' });
  });
});

describe('OTP login', () => {
  it('signs in with a 5-digit SMS code and reads /me', async () => {
    const t = await signIn('۰۹۱۲ ۰۰۰ ۰۰۰۱');
    expect(lastCode('+989120000001')).toMatch(/^\d{5}$/);
    const me = await http().get('/me').set('authorization', `Bearer ${t.accessToken}`).expect(200);
    expect(me.body).toEqual({ user: { id: t.userId, mobile: '+989120000001', fullName: null }, farms: [], consultant: null });
  });

  it('refuses numbers nobody invited', async () => {
    const r = await http().post('/auth/otp/request').send({ mobile: '09129999999' }).expect(403);
    expect(r.body.code).toBe('not_invited');
    expect(sms.sent.some((x) => x.mobile === '+989129999999')).toBe(false);
  });

  it('rejects numbers that are not Iranian mobiles', async () => {
    const r = await http().post('/auth/otp/request').send({ mobile: '02112345678' }).expect(400);
    expect(r.body.code).toBe('invalid_mobile');
  });

  it('makes the user wait before resending', async () => {
    await invite('09120000002');
    await http().post('/auth/otp/request').send({ mobile: '09120000002' }).expect(200);
    const r = await http().post('/auth/otp/request').send({ mobile: '09120000002' }).expect(429);
    expect(r.body.code).toBe('otp_resend_too_soon');
    expect(r.body.retryAfter).toBeGreaterThan(50);
  });

  it('locks a code after 5 wrong tries, even if the right one comes next', async () => {
    await invite('09120000003');
    const r = await http().post('/auth/otp/request').send({ mobile: '09120000003' }).expect(200);
    const right = lastCode('+989120000003');
    const wrong = right === '00000' ? '11111' : '00000';
    for (let i = 0; i < 5; i++) {
      const w = await http().post('/auth/otp/verify').send({ challengeId: r.body.challengeId, code: wrong }).expect(401);
      expect(w.body).toMatchObject({ code: 'otp_wrong', attemptsLeft: 4 - i });
      if (i === 4) {
        expect(w.body.retryAfter).toBeGreaterThan(0);
        expect(w.body.retryAfter).toBeLessThanOrEqual(600);
      }
    }
    const last = await http().post('/auth/otp/verify').send({ challengeId: r.body.challengeId, code: right }).expect(401);
    expect(last.body.code).toBe('otp_expired');
    // and the number waits 10 minutes before a new code
    await owner.query(`update otp_challenges set created_at = created_at - interval '2 minutes' where mobile = '+989120000003'`);
    const wait = await http().post('/auth/otp/request').send({ mobile: '09120000003' }).expect(429);
    expect(wait.body.code).toBe('otp_locked');
    expect(wait.body.retryAfter).toBeGreaterThan(400);
    await owner.query(`update otp_challenges set created_at = created_at - interval '9 minutes' where mobile = '+989120000003'`);
    await http().post('/auth/otp/request').send({ mobile: '09120000003' }).expect(200);
  });

  it('a code works only once', async () => {
    await invite('09120000004');
    const r = await http().post('/auth/otp/request').send({ mobile: '09120000004' }).expect(200);
    const body = { challengeId: r.body.challengeId, code: lastCode('+989120000004') };
    await http().post('/auth/otp/verify').send(body).expect(200);
    await http().post('/auth/otp/verify').send(body).expect(401);
  });

  it('an expired code is refused', async () => {
    await invite('09120000005');
    const r = await http().post('/auth/otp/request').send({ mobile: '09120000005' }).expect(200);
    await owner.query(`update otp_challenges set expires_at = now() - interval '1 second' where id = $1`, [
      r.body.challengeId,
    ]);
    await http()
      .post('/auth/otp/verify')
      .send({ challengeId: r.body.challengeId, code: lastCode('+989120000005') })
      .expect(401);
  });

  it('allows at most 5 codes per hour for a number', async () => {
    const mobile = '09120000006';
    await invite(mobile);
    for (let i = 0; i < 5; i++) {
      await http().post('/auth/otp/request').send({ mobile }).expect(200);
      await owner.query(`update otp_challenges set created_at = created_at - interval '2 minutes' where mobile = $1`, [
        '+989120000006',
      ]);
    }
    const r = await http().post('/auth/otp/request').send({ mobile }).expect(429);
    expect(r.body.code).toBe('otp_hourly_limit');
  });

  it('the stored code is hashed, never plain', async () => {
    const { rows } = await owner.query(`select code_hash from otp_challenges where mobile = '+989120000001'`);
    expect(rows[0].code_hash).toMatch(/^[0-9a-f]{64}$/);
    expect(rows[0].code_hash).not.toContain(lastCode('+989120000001'));
  });
});

describe('sessions', () => {
  it('rotates the refresh token', async () => {
    const t = await signIn('09120000010');
    const r1 = await http().post('/auth/refresh').send({ refreshToken: t.refreshToken }).expect(200);
    expect(r1.body.refreshToken).not.toBe(t.refreshToken);
    await http().get('/me').set('authorization', `Bearer ${r1.body.accessToken}`).expect(200);
    await http().post('/auth/refresh').send({ refreshToken: r1.body.refreshToken }).expect(200);
  });

  it('keeps the previous token valid for a short grace period (lost response on a weak link)', async () => {
    const t = await signIn('09120000011');
    await http().post('/auth/refresh').send({ refreshToken: t.refreshToken }).expect(200);
    // the phone never got that answer and retries with the old token
    const retry = await http().post('/auth/refresh').send({ refreshToken: t.refreshToken }).expect(200);
    expect(retry.body.refreshToken).toBeTruthy();
  });

  it('the previous token stops working after the grace period', async () => {
    const t = await signIn('09120000012');
    await http().post('/auth/refresh').send({ refreshToken: t.refreshToken }).expect(200);
    await owner.query(`update sessions set rotated_at = now() - interval '11 minutes' where user_id = $1`, [t.userId]);
    await http().post('/auth/refresh').send({ refreshToken: t.refreshToken }).expect(401);
  });

  it('a token two rotations old is refused', async () => {
    const t = await signIn('09120000013');
    const r1 = await http().post('/auth/refresh').send({ refreshToken: t.refreshToken }).expect(200);
    await http().post('/auth/refresh').send({ refreshToken: r1.body.refreshToken }).expect(200);
    await http().post('/auth/refresh').send({ refreshToken: t.refreshToken }).expect(401);
  });

  it('logout revokes the session', async () => {
    const t = await signIn('09120000014');
    await http().post('/auth/logout').set('authorization', `Bearer ${t.accessToken}`).expect(204);
    await http().post('/auth/refresh').send({ refreshToken: t.refreshToken }).expect(401);
  });

  it('lists only my active devices and ends the selected other session immediately', async () => {
    const mobile = '09120000073';
    const first = await signIn(mobile);
    await owner.query("update otp_challenges set created_at=created_at-interval '2 minutes' where mobile=$1",[normal(mobile)]);
    const challenge = await http().post('/auth/otp/request').send({mobile}).expect(200);
    const second = await http().post('/auth/otp/verify').send({challengeId:challenge.body.challengeId,code:lastCode(normal(mobile)),deviceLabel:'Second phone'}).expect(200);
    const stranger=await signIn('09120000074');
    const bearer='Bearer '+first.accessToken;
    const devices=await http().get('/auth/devices').set('Authorization',bearer).expect(200);
    expect(devices.body).toHaveLength(2);
    const target=devices.body.find((d:{current:boolean})=>!d.current);
    expect(target.label).toBe('Second phone');
    const revoke='/auth/devices/'+target.id+'/revoke';
    await http().post(revoke).set('Authorization','Bearer '+stranger.accessToken).expect(404);
    await http().post(revoke).set('Authorization',bearer).expect(204);
    await http().get('/me').set('Authorization','Bearer '+second.body.accessToken).expect(401);
    await http().post('/auth/refresh').send({refreshToken:second.body.refreshToken}).expect(401);
    await http().get('/me').set('Authorization',bearer).expect(200);
  });

  it('refuses requests without a valid access token', async () => {
    await http().get('/me').expect(401);
    await http().get('/me').set('authorization', 'Bearer not-a-token').expect(401);
  });
});
