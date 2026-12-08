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
import { POND_MONTH_PRICE } from '../src/me/subscription.controller';

/**
 * DAN-23: a new customer from the farm the team makes to a paid, renewed subscription, in the sample environment.
 * Price and gateway are still the company's decisions: the price is the sample in the code (ع۳ note 1) and the pilot
 * pays by manual deposit that the team confirms (decision 16), so there is no bank callback; the team's «ثبت پرداخت»
 * is the confirmation, and a duplicate or concurrent one must apply once.
 */
let app: INestApplication;
let sms: DevSmsSender;
let db: pg.Client; // test-only: back-dates the farm and opens cycles, and reads the stored rows
const http = () => request(app.getHttpServer());
const as = (t: string) => ({ authorization: 'Bearer ' + t });
const normal = (m: string) => normalizeIranMobile(m) ?? '';
const lastCode = (mobile: string) => sms.sent.filter((s) => s.mobile === mobile).at(-1)?.code ?? '';
const DAY = 86_400_000;
const nextDay = (d: string) => new Date(Date.parse(d) + DAY).toISOString().slice(0, 10);

async function signIn(mobile: string) {
  const r = await http().post('/auth/otp/request').send({ mobile }).expect(200);
  const v = await http().post('/auth/otp/verify').send({ challengeId: r.body.challengeId, code: lastCode(normal(mobile)) }).expect(200);
  return v.body as { accessToken: string; userId: string };
}

type Bill = {
  month: string; from: string; to: string; current: boolean; active: number; amount: number; issuedOn: string; dueOn: string;
  status: 'current' | 'due' | 'overdue' | 'waiting' | 'paid';
  payment: { tracking: string; paidOn: string; confirmedAt: string | null } | null;
};
type State = { price: number; today: string; bills: Bill[] };

let team: Record<string, string>;
let owner: Record<string, string>;
let farmId: string;
const path = () => '/me/farms/' + farmId + '/subscription';
const state = async () => (await http().get(path()).set(owner).expect(200)).body as State;
const report = (month: string, body: object) => http().post(`${path()}/${month}/payment`).set(owner).send(body);
const confirm = (month: string, body: object) => http().post(`/admin/billing/${farmId}/${month}`).set(team).send(body);
const rows = async () =>
  (await db.query(`select month, tracking, paid_on::text as "paidOn", amount, confirmed_at from subscription_payments
    where farm_id = $1 order by month`, [farmId])).rows;
const logged = async (month: string) =>
  (await db.query(`select count(*)::int as n from team_log where farm_id = $1 and kind = 'payment' and what like '%' || $2 || '%'`,
    [farmId, month])).rows[0].n as number;

beforeAll(async () => {
  const config = loadConfig({
    NODE_ENV: 'test',
    DATABASE_APP_URL: inject('appUrl'),
    JWT_SECRET: 'test-secret-test-secret-test-secret-1234',
    OTP_PEPPER: 'test-pepper-123456',
    PAYMENT_GATEWAY: 'dev',
  });
  const mod = await Test.createTestingModule({ imports: [AppModule.forRoot(config)] }).compile();
  app = mod.createNestApplication({ logger: false });
  await app.init();
  sms = app.get(SMS);
  db = new pg.Client({ connectionString: inject('ownerUrl') });
  await db.connect();
  await db.query(`insert into accounts (name, owner_mobile) values ('تیم', $1)`, [normal('09121240001')]);
  const staff = await signIn('09121240001');
  await db.query('update users set is_platform_staff = true where id = $1', [staff.userId]);
  team = as(staff.accessToken);
});

afterAll(async () => {
  await db.end();
  await app.close();
});

describe('a new customer\'s subscription: price, payment and renewal (DAN-23)', () => {
  it('the team makes the customer and farm; the owner sees the subscription with nothing to pay yet', async () => {
    const created = await http().post('/admin/customers').set(team).send({
      owner: 'سارا نمونه', mobile: '+989121240002', farm: 'مزرعه نمونهٔ اشتراک', province: 'بوشهر', county: 'دلوار', sms: false,
      ponds: [{ label: '1', area: 4000, depth: 1.2, order: 1 }, { label: '2', area: 4000, depth: null, order: 2 }],
    });
    expect(created.status).toBe(201);
    farmId = created.body.farmId;
    const o = await signIn('09121240002');
    owner = as(o.accessToken);

    // Only the owner sees the bill: the team member is not on the farm.
    await http().get(path()).set(team).expect(403);
    const s = await state();
    expect(s.price).toBe(POND_MONTH_PRICE);
    expect(s.bills).toHaveLength(1);
    expect(s.bills[0]).toMatchObject({ current: true, active: 0, amount: 0, status: 'current', payment: null });
    expect(await rows()).toEqual([]);
  });

  it('activates with the first open cycle and bills each finished month for its active ponds', async () => {
    // The farm joined 150 days ago; pond 1 has been stocked since then, pond 2 for twenty days of the middle.
    await db.query(`update farms set created_at = now() - interval '150 days' where id = $1`, [farmId]);
    const by = (await db.query(`select user_id from memberships where farm_id = $1 and role = 'owner'`, [farmId])).rows[0].user_id;
    const ponds = (await db.query(`select id, label from ponds where farm_id = $1 order by label`, [farmId])).rows;
    await db.query(`
      with t as (select (now() at time zone time_zone)::date as today from farms where id = $1)
      insert into pond_cycles (id, farm_id, seq, created_by, occurred_at, pond_id, stocked_on, stocked_count, closed_on)
      select gen_random_uuid(), $1::uuid, 9800001, $2::uuid, now(), $3::uuid, today - 150, 200000, null::date from t
      union all select gen_random_uuid(), $1::uuid, 9800002, $2::uuid, now(), $4::uuid, today - 60, 150000, today - 40 from t`,
      [farmId, by, ponds[0].id, ponds[1].id]);

    const s = await state();
    const past = s.bills.filter((b) => !b.current);
    expect(past.length).toBeGreaterThanOrEqual(4);
    for (const b of past) {
      expect(b.active).toBeGreaterThanOrEqual(1);
      expect(b.amount).toBe(b.active * POND_MONTH_PRICE);
      expect(b.issuedOn).toBe(nextDay(b.to));
      expect(b.status).toBe(s.today > b.dueOn ? 'overdue' : 'due');
    }
    expect(past.some((b) => b.active === 2)).toBe(true);
    // The team sees the same customer as a debtor.
    const list = (await http().get('/admin/customers').set(team).expect(200)).body as { farms: { id: string }[]; debtor: boolean; open: number }[];
    expect(list.find((c) => c.farms.some((f) => f.id === farmId))).toMatchObject({ debtor: true, open: 1 });
  });

  it('a reported deposit waits for the team, and the team\'s confirmation makes the bill paid', async () => {
    const s = await state();
    const first = s.bills.filter((b) => !b.current).at(-1)!;
    const r = (await report(first.month, { tracking: '772019', paidOn: s.today }).expect(200)).body as State;
    expect(r.bills.find((b) => b.month === first.month)).toMatchObject({ status: 'waiting', payment: { tracking: '772019', confirmedAt: null } });

    const billing = (await http().get('/admin/billing').set(team).expect(200)).body as {
      months: { month: string; rows: { farms: { farmId: string }[]; status: string; reported: { tracking: string } | null; amount: number }[] }[];
    };
    const row = billing.months.find((m) => m.month === first.month)!.rows.find((x) => x.farms.some((f) => f.farmId === farmId))!;
    expect(row).toMatchObject({ status: 'waiting', reported: { tracking: '772019' }, amount: first.amount });

    await confirm(first.month, { tracking: '772019', paidOn: s.today }).expect(204);
    const after = await state();
    const paid = after.bills.find((b) => b.month === first.month)!;
    expect(paid.status).toBe('paid');
    expect(paid.payment?.confirmedAt).toBeTruthy();
    expect(paid.amount).toBe(first.amount);
    expect(await logged(first.month)).toBe(1);
  });

  it('renews month after month from where the last period ended, not from the day it was paid', async () => {
    const s = await state();
    const asc = [...s.bills].reverse();
    for (let i = 1; i < asc.length; i++) expect(asc[i]!.from).toBe(nextDay(asc[i - 1]!.to));
    const [first, second] = asc;
    // The first month was paid today, long after it ended; the second still starts the day after the first ended,
    // and paying one month neither pays nor moves the next.
    expect(first!.payment!.paidOn).toBe(s.today);
    expect(second!.from).toBe(nextDay(first!.to));
    expect(second!.status).toBe(s.today > second!.dueOn ? 'overdue' : 'due');
    await confirm(second!.month, { tracking: '880101', paidOn: s.today }).expect(204);
    const after = await state();
    expect(after.bills.find((b) => b.month === second!.month)).toMatchObject({ from: second!.from, to: second!.to, status: 'paid' });
    expect(after.bills.find((b) => b.month === first!.month)).toMatchObject({ from: first!.from, to: first!.to, status: 'paid' });
  });

  it('the same payment confirmed twice applies once, and a paid bill keeps its receipt', async () => {
    const s = await state();
    const first = [...s.bills].reverse()[0]!;
    const before = await rows();
    // The team's «ثبت پرداخت» sent again, as after a timeout: no second record, no new confirmation time.
    await confirm(first.month, { tracking: '772019', paidOn: s.today }).expect(204);
    expect(await rows()).toEqual(before);
    expect(await logged(first.month)).toBe(1);
    // Another tracking number for a month already paid is refused and changes nothing.
    await confirm(first.month, { tracking: '999999', paidOn: s.today }).expect(409);
    // The owner cannot report over a paid bill either.
    await report(first.month, { tracking: '555555', paidOn: s.today }).expect(409);
    expect(await rows()).toEqual(before);
    expect(await state()).toEqual(s);
  });

  it('a failed or refused payment leaves the subscription as it was', async () => {
    const s = await state();
    const open = s.bills.filter((b) => !b.current && b.status !== 'paid').at(-1)!;
    const before = await rows();
    await report(open.month, { tracking: '77', paidOn: s.today }).expect(400); // tracking too short
    await report(open.month, { tracking: '660001', paidOn: '2999-01-01' }).expect(400); // paid in the future
    await report(open.month, { tracking: '660001', paidOn: open.to }).expect(400); // paid before the bill was issued
    await report(s.bills[0]!.month, { tracking: '660001', paidOn: s.today }).expect(400); // the month is not over
    await report('1300-01', { tracking: '660001', paidOn: s.today }).expect(400); // no such bill
    await http().post(`${path()}/${open.month}/payment`).set(team).send({ tracking: '660001', paidOn: s.today }).expect(403); // not the owner
    await confirm(open.month, { tracking: 'x', paidOn: s.today }).expect(400);
    await confirm('1300-01', { tracking: '660001', paidOn: s.today }).expect(404);
    await confirm(s.bills[0]!.month, { tracking: '660001', paidOn: s.today }).expect(404); // the current month has no bill yet
    await http().post(`/admin/billing/${farmId}/${open.month}`).set(owner).send({ tracking: '660001', paidOn: s.today }).expect(403);
    expect(await rows()).toEqual(before);
    expect(await state()).toEqual(s);

    // A deposit the owner reports but the team never confirms stays «منتظر تأیید»: it is not paid.
    await report(open.month, { tracking: '660001', paidOn: s.today }).expect(200);
    expect((await state()).bills.find((b) => b.month === open.month)!.status).toBe('waiting');
  });

  it('two confirmations at the same moment apply once; a racing owner report cannot overwrite the team\'s receipt', async () => {
    const s = await state();
    const open = s.bills.filter((b) => !b.current && b.status !== 'paid').at(-1)!;
    const results = await Promise.all([
      confirm(open.month, { tracking: '990001', paidOn: s.today }),
      confirm(open.month, { tracking: '990001', paidOn: s.today }),
      report(open.month, { tracking: '990009', paidOn: s.today }),
    ]);
    expect(results.slice(0, 2).map((r) => r.status)).toEqual([204, 204]);
    expect([200, 409]).toContain(results[2]!.status);
    expect(await logged(open.month)).toBe(1);
    const stored = (await rows()).filter((r) => r.month === open.month);
    expect(stored).toHaveLength(1);
    expect(stored[0]).toMatchObject({ tracking: '990001', amount: open.amount });
    expect(stored[0].confirmed_at).toBeTruthy();
    expect((await state()).bills.find((b) => b.month === open.month)!.status).toBe('paid');

    // Two different receipts for the same month at once: one wins and the other is refused.
    const left = (await state()).bills.filter((b) => !b.current && b.status !== 'paid').at(-1)!;
    const two = await Promise.all([
      confirm(left.month, { tracking: '991001', paidOn: s.today }),
      confirm(left.month, { tracking: '991002', paidOn: s.today }),
    ]);
    expect(two.map((r) => r.status).sort()).toEqual([204, 409]);
    const won = two[0]!.status === 204 ? '991001' : '991002';
    expect((await rows()).find((r) => r.month === left.month)).toMatchObject({ tracking: won });
    expect(await logged(left.month)).toBe(1);
  });
});
