import {
  BadRequestException, Body, ConflictException, Controller, ForbiddenException, Get, HttpCode, Inject, NotFoundException, Param, ParseUUIDPipe, Post,
  UseGuards,
} from '@nestjs/common';
import { type Db, pgErrorCode, type Tx, withUser } from '@abziyar/db';
import { sql } from 'drizzle-orm';
import { z } from 'zod';
import { Auth, AuthGuard } from '../auth/auth.guard';
import { SMS, type SmsSender } from '../auth/sms';
import type { AccessClaims } from '../auth/tokens';
import { DB } from '../db/db.module';
import { CONSULT_SHARE } from './consultant.controller';
import { type Bill, computeBills } from './subscription.controller';

type Farm = {
  id: string; name: string; province: string | null; county: string | null; joined: string; today: string; ponds: number; open: number;
  lastRecordAt: string | null; cycles: { pondId: string; label: string; from: string; to: string | null }[];
  payments: { month: string; tracking: string; paidOn: string; submittedAt: string; confirmedAt: string | null }[];
};
type Account = { id: string; name: string; mobile: string; owner: string | null; createdAt: string; farms: Farm[] };

const DAY = 86_400_000;
const mobile = z.string().regex(/^\+989\d{9}$/);
const customer = z.object({
  owner: z.string().trim().min(2).max(80),
  mobile,
  farm: z.string().trim().min(2).max(80),
  province: z.string().trim().min(2).max(40),
  county: z.string().trim().min(2).max(40),
  ponds: z.array(z.object({ label: z.string().trim().min(1).max(20), area: z.number().positive().max(1_000_000),
    depth: z.number().positive().max(20).nullable(), order: z.int().min(1).max(500) })).min(1).max(200),
  sms: z.boolean(),
});
const payment = z.object({ tracking: z.string().trim().min(3).max(40), paidOn: z.iso.date() });
const reason = z.object({ reason: z.string().trim().min(3).max(200) });
const look = reason.extend({ farmId: z.uuid() });
const decision = z.object({ approve: z.boolean(), note: z.string().trim().max(400).optional() })
  .refine((d) => d.approve || (d.note ?? '').length >= 3);
const payout = z.object({ ids: z.array(z.uuid()).min(1).max(200), tracking: z.string().trim().min(3).max(40) });
/** A version as numbers, so «۰٫۹٫۲» is older than «۱٫۰٫۰». */
const parts = (v: string | null) => (v ?? '').split('.').map((x) => Number(x) || 0);
const older = (a: string | null, b: string) => {
  const x = parts(a), y = parts(b);
  for (let i = 0; i < Math.max(x.length, y.length); i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) < (y[i] ?? 0);
  return false;
};
const median = (xs: number[]) => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b), m = s.length >> 1;
  return s.length % 2 ? s[m]! : Math.round((s[m - 1]! + s[m]!) / 2);
};
const fmt = new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn', { year: 'numeric', month: 'numeric', timeZone: 'Asia/Tehran' });
/** The Persian month an instant falls in, as «1405-08». */
const monthKey = (at: string) => {
  const p = Object.fromEntries(fmt.formatToParts(new Date(at)).map((x) => [x.type, x.value]));
  return p.year + '-' + String(p.month).padStart(2, '0');
};

/**
 * The Abziyar team's panel (boards ت۱ to ت۵). Everything goes through the `app.admin_*` functions, which refuse anyone
 * but the team. Customers, bills, phones, consultants and people are support information; a farm's own records are not
 * here, and looking at a phone's queue asks a reason first and is logged where the farm's owner sees it.
 */
@Controller('admin')
@UseGuards(AuthGuard)
export class AdminController {
  constructor(
    @Inject(DB) private readonly db: Db,
    @Inject(SMS) private readonly sms: SmsSender,
  ) {}

  private async run<T>(auth: AccessClaims, fn: (tx: Tx) => Promise<T>): Promise<T> {
    try {
      return await withUser(this.db, auth.userId, fn);
    } catch (e) {
      if (pgErrorCode(e) === '42501') throw new ForbiddenException();
      if (pgErrorCode(e) === '23505') throw new BadRequestException({ code: 'exists' });
      throw e;
    }
  }
  private async json<T>(tx: Tx, fn: string): Promise<T> {
    return (await tx.execute<{ v: T }>(sql.raw(`select app.${fn}() as v`))).rows[0]!.v;
  }
  private bills(f: Farm): Bill[] {
    return computeBills(String(f.joined), String(f.today), f.cycles.map((c) => ({ ...c, from: String(c.from), to: c.to && String(c.to) })),
      new Map(f.payments.map((p) => [p.month, { ...p, paidOn: String(p.paidOn) }])));
  }

  /** ت۱-۱, ت۱-۴: each customer, its farms, active ponds of all ponds, its last record, and whether a bill is late. */
  @Get('customers')
  customers(@Auth() auth: AccessClaims) {
    return this.run(auth, async (tx) => {
      const accounts = await this.json<Account[]>(tx, 'admin_customers');
      return accounts.map((a) => {
        const last = a.farms.map((f) => f.lastRecordAt).filter((x): x is string => !!x).sort().at(-1) ?? null;
        const first = a.farms[0];
        return {
          id: a.id, name: a.name, owner: a.owner, mobile: a.mobile, province: first?.province ?? null, county: first?.county ?? null,
          farms: a.farms.map((f) => ({ id: f.id, name: f.name, ponds: f.ponds, open: f.open })),
          ponds: a.farms.reduce((s, f) => s + f.ponds, 0), open: a.farms.reduce((s, f) => s + f.open, 0), lastRecordAt: last,
          setup: !last, debtor: a.farms.some((f) => this.bills(f).some((b) => b.status === 'overdue')),
        };
      });
    });
  }

  /** ت۱-۳: the customer, its farm and ponds; «ساختن مشتری و فرستادن پیامک» also sends the owner the sign-in SMS. */
  @Post('customers')
  async create(@Auth() auth: AccessClaims, @Body() body: unknown) {
    const p = customer.safeParse(body);
    if (!p.success) throw new BadRequestException();
    const labels = new Set(p.data.ponds.map((x) => x.label));
    if (labels.size !== p.data.ponds.length) throw new BadRequestException({ code: 'pond_label' });
    const farmId = await this.run(auth, async (tx) =>
      (await tx.execute<{ id: string }>(sql`select app.admin_create_customer(${JSON.stringify(p.data)}::jsonb) as id`)).rows[0]!.id);
    let sent = false;
    if (p.data.sms) {
      try {
        await this.sms.sendInvite(p.data.mobile, p.data.farm, 'صاحب مزرعه');
        sent = true;
      } catch {
        // The customer stands without the SMS; the team can call the owner.
      }
    }
    return { farmId, sent };
  }

  /**
   * ت۲-۱, ت۲-۲: each finished month, every customer's active ponds and pond-days with its bill. A customer's bill is the
   * sum of its farms'; it is paid when every farm's is.
   */
  @Get('billing')
  billing(@Auth() auth: AccessClaims) {
    return this.run(auth, async (tx) => {
      const accounts = await this.json<Account[]>(tx, 'admin_customers');
      const months = new Map<string, { month: string; from: string; to: string; issuedOn: string }>();
      const per = accounts.map((a) => ({ a, bills: a.farms.flatMap((f) => this.bills(f).filter((b) => !b.current).map((b) => ({ f, b }))) }));
      for (const { bills } of per) for (const { b } of bills) months.set(b.month, { month: b.month, from: b.from, to: b.to, issuedOn: b.issuedOn });
      const today = accounts[0]?.farms[0]?.today ?? new Date().toISOString().slice(0, 10);
      return {
        today: String(today),
        months: [...months.values()].sort((x, y) => (x.month < y.month ? 1 : -1)).map((m) => ({
          ...m,
          rows: per.map(({ a, bills }) => {
            const mine = bills.filter((x) => x.b.month === m.month);
            const unpaid = mine.filter((x) => x.b.status !== 'paid');
            const paid = mine.map((x) => x.b.payment?.paidOn).filter(Boolean).sort().at(-1) ?? null;
            return {
              id: a.id, name: a.name, active: mine.reduce((s, x) => s + x.b.active, 0), pondDays: mine.reduce((s, x) => s + x.b.pondDays, 0),
              amount: mine.reduce((s, x) => s + x.b.amount, 0), issued: mine.length > 0,
              status: !mine.length ? 'none' : unpaid.length ? (unpaid.some((x) => x.b.status === 'waiting') ? 'waiting' : 'unpaid') : 'paid',
              paidOn: paid, tracking: mine.map((x) => x.b.payment?.tracking).filter(Boolean).join('، ') || null,
              reported: unpaid.map((x) => x.b.payment).find(Boolean) ?? null,
              farms: unpaid.map((x) => ({ farmId: x.f.id, amount: x.b.amount })),
            };
          }),
        })),
      };
    });
  }

  /**
   * ت۲-۱ «ثبت پرداخت»: the bank's tracking number for each of the customer's unpaid farms in that month. It applies once:
   * the same number again changes nothing, and another number for a month already paid is refused (DAN-23).
   */
  @Post('billing/:farmId/:month')
  @HttpCode(204)
  async pay(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string, @Param('month') month: string, @Body() body: unknown) {
    const p = payment.safeParse(body);
    if (!p.success || !/^\d{4}-\d{2}$/.test(month)) throw new BadRequestException();
    try {
      await this.run(auth, async (tx) => {
        const accounts = await this.json<Account[]>(tx, 'admin_customers');
        const farm = accounts.flatMap((a) => a.farms).find((f) => f.id === farmId);
        const bill = farm && this.bills(farm).find((b) => b.month === month && !b.current);
        if (!bill) throw new NotFoundException();
        await tx.execute(sql`select app.admin_bill_paid(${farmId}::uuid, ${month}, ${p.data.tracking}, ${p.data.paidOn}::date, ${bill.amount})`);
      });
    } catch (e) {
      if (pgErrorCode(e) === 'AB409') throw new ConflictException({ code: 'paid' });
      throw e;
    }
  }

  /** ت۳-۱: every phone, with «نسخه قدیمی» behind the newest version seen and «بیش از ۷ روز بی‌ارسال». */
  @Get('devices')
  devices(@Auth() auth: AccessClaims) {
    return this.run(auth, async (tx) => {
      type Row = { id: string; userId: string; name: string | null; mobile: string; device: string | null; version: string | null;
        sentAt: string | null; queued: number | null; seenAt: string | null; farms: { id: string; name: string }[] };
      const rows = await this.json<Row[]>(tx, 'admin_devices');
      const latest = rows.map((r) => r.version).filter((v): v is string => !!v).reduce((m, v) => (older(m, v) ? v : m), '');
      const now = Date.now();
      return {
        at: new Date().toISOString(), latest: latest || null,
        rows: rows.map((r) => ({
          ...r, old: !!latest && !!r.version && older(r.version, latest),
          silent: !r.sentAt || now - Date.parse(r.sentAt) > 7 * DAY,
        })),
      };
    });
  }

  /** ت۳-۲, ت۳-۴ «دیدن»: logged with its reason before anything is returned. */
  @Post('devices/:id/look')
  @HttpCode(200)
  lookQueue(@Auth() auth: AccessClaims, @Param('id', ParseUUIDPipe) id: string, @Body() body: unknown) {
    const p = look.safeParse(body);
    if (!p.success) throw new BadRequestException();
    return this.run(auth, async (tx) =>
      (await tx.execute<{ v: unknown }>(sql`select app.admin_look_queue(${id}::uuid, ${p.data.farmId}::uuid, ${p.data.reason}) as v`)).rows[0]!.v);
  }

  /** ت۳-۳. */
  @Get('access-log')
  accessLog(@Auth() auth: AccessClaims) {
    return this.run(auth, (tx) => this.json(tx, 'admin_access_log'));
  }

  /** ت۴-۱, ت۴-۳: the queue (new consultants and fee changes), the verified and those sent back, with each city's median fee. */
  @Get('consultants')
  consultants(@Auth() auth: AccessClaims) {
    return this.run(auth, async (tx) => {
      type Row = { id: string; city: string; fee: number | null; feeProposed: number | null; reviewState: string | null; verifiedAt: string | null };
      const rows = await this.json<Row[]>(tx, 'admin_consultants');
      const cities = [...new Set(rows.map((r) => r.city))];
      const medians = Object.fromEntries(cities.map((c) => [c, median(rows.filter((r) => r.city === c && r.verifiedAt && r.fee).map((r) => r.fee!))]));
      return {
        share: CONSULT_SHARE, medians,
        rows: rows.map((r) => ({
          ...r,
          state: r.reviewState === 'fix' ? 'fix' : !r.verifiedAt ? 'review' : r.feeProposed != null ? 'fee' : 'verified',
        })),
      };
    });
  }

  /** ت۴-۳ «دیدن»: one document, full screen. */
  @Get('consultants/:id/files/:kind')
  file(@Auth() auth: AccessClaims, @Param('id', ParseUUIDPipe) id: string, @Param('kind') kind: string) {
    return this.run(auth, async (tx) => {
      const f = (await tx.execute<{ mime: string; bytes: Buffer }>(sql`select * from app.admin_consultant_file(${id}::uuid, ${kind})`)).rows[0];
      if (!f) throw new NotFoundException();
      return { mime: f.mime, data: Buffer.from(f.bytes).toString('base64') };
    });
  }

  /** ت۴-۱ «تأیید مشاور و هزینه» or «نیاز به اصلاح» with its required note. */
  @Post('consultants/:id/decision')
  @HttpCode(204)
  async decide(@Auth() auth: AccessClaims, @Param('id', ParseUUIDPipe) id: string, @Body() body: unknown) {
    const p = decision.safeParse(body);
    if (!p.success) throw new BadRequestException();
    await this.run(auth, (tx) => tx.execute(sql`select app.admin_consultant_decide(${id}::uuid, ${p.data.approve}, ${p.data.note ?? null})`));
  }

  /**
   * ت۴-۲: by the month a cooperation's period ended in, what the farms paid each consultant, Abziyar's share and the
   * consultant's part: paid with its receipt, ready to pay, or waiting for a farm's payment.
   */
  @Get('payouts')
  payouts(@Auth() auth: AccessClaims) {
    return this.run(auth, async (tx) => {
      type Row = { id: string; consultantId: string; consultant: string; farmId: string; amount: number; status: string; periodTo: string;
        payoutAt: string | null; payoutTracking: string | null };
      const rows = await this.json<Row[]>(tx, 'admin_consult_payments');
      const now = Date.now();
      const months = [...new Set(rows.filter((r) => Date.parse(r.periodTo) <= now).map((r) => monthKey(r.periodTo)))].sort().reverse();
      return {
        share: CONSULT_SHARE,
        months: months.map((month) => {
          const mine = rows.filter((r) => Date.parse(r.periodTo) <= now && monthKey(r.periodTo) === month);
          const people = [...new Set(mine.map((r) => r.consultantId))].map((id) => {
            const list = mine.filter((r) => r.consultantId === id);
            const paid = list.filter((r) => r.status === 'paid');
            const received = paid.reduce((s, r) => s + r.amount, 0);
            const due = list.filter((r) => r.status === 'due').reduce((s, r) => s + r.amount, 0);
            const share = Math.round(received * CONSULT_SHARE);
            const out = paid.filter((r) => r.payoutAt);
            return {
              id, name: list[0]!.consultant, farms: new Set(list.map((r) => r.farmId)).size, received, due, share, net: received - share,
              dueNet: due - Math.round(due * CONSULT_SHARE),
              state: !paid.length ? 'waiting' : out.length === paid.length ? 'paid' : 'ready',
              payoutAt: out.map((r) => r.payoutAt!).sort().at(-1) ?? null, tracking: out.map((r) => r.payoutTracking).find(Boolean) ?? null,
              ids: paid.filter((r) => !r.payoutAt).map((r) => r.id),
            };
          });
          const received = people.reduce((s, p) => s + p.received, 0);
          return { month, received, share: people.reduce((s, p) => s + p.share, 0), due: people.reduce((s, p) => s + p.due, 0), rows: people };
        }),
      };
    });
  }

  /** ت۴-۲ «ثبت پرداخت»: the bank's tracking number; the consultant sees it in «دریافتی‌ها» (ش۳). */
  @Post('payouts')
  @HttpCode(204)
  async payOut(@Auth() auth: AccessClaims, @Body() body: unknown) {
    const p = payout.safeParse(body);
    if (!p.success) throw new BadRequestException();
    await this.run(auth, (tx) => tx.execute(sql`select app.admin_payout(${p.data.ids}::uuid[], ${p.data.tracking})`));
  }

  /** ت۵-۱, ت۵-۲: one row for each role in each farm. Roles are given and taken by the farm's owner (م۵), not here. */
  @Get('users')
  users(@Auth() auth: AccessClaims) {
    return this.run(auth, (tx) => this.json(tx, 'admin_users'));
  }

  /** ت۵-۱ menu «ورود همه‌جا را ببند» (a lost phone). */
  @Post('users/:id/sign-out')
  @HttpCode(204)
  async signOut(@Auth() auth: AccessClaims, @Param('id', ParseUUIDPipe) id: string) {
    await this.run(auth, (tx) => tx.execute(sql`select app.admin_user_action(${id}::uuid, false, null)`));
  }

  /** ت۵-۱ menu «مسدود کردن», with its required reason. */
  @Post('users/:id/block')
  @HttpCode(204)
  async block(@Auth() auth: AccessClaims, @Param('id', ParseUUIDPipe) id: string, @Body() body: unknown) {
    const p = reason.safeParse(body);
    if (!p.success) throw new BadRequestException();
    await this.run(auth, (tx) => tx.execute(sql`select app.admin_user_action(${id}::uuid, true, ${p.data.reason})`));
  }
}
