import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  Inject,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { type Db, withUser } from '@abziyar/db';
import { sql } from 'drizzle-orm';
import { z } from 'zod';
import { Auth, AuthGuard } from '../auth/auth.guard';
import type { AccessClaims } from '../auth/tokens';
import { DB } from '../db/db.module';

/** Price of one active pond for one month, in toman. A sample until the company sets it (ع۳ note 1). */
export const POND_MONTH_PRICE = 500_000;
/** Abziyar's account for manual deposits in the pilot. A sample until the company gives the real one (ع۳-۲ note 3). */
export const ABZIYAR_ACCOUNT = { sheba: 'IR** **** **** **** 0000', holder: 'شرکت آبزیار' };

const DAY = 86_400_000;
const parts = new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn', { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'UTC' });
/** Persian year, month and day of a Gregorian ISO date. */
function persian(iso: string) {
  const p = Object.fromEntries(parts.formatToParts(new Date(iso + 'T00:00:00Z')).map((x) => [x.type, x.value]));
  return { y: Number(p.year), m: Number(p.month), d: Number(p.day) };
}
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
const key = (p: { y: number; m: number }) => p.y + '-' + String(p.m).padStart(2, '0');
/** First and last Gregorian day of the Persian month that holds this day. */
function monthOf(day: string) {
  const start = Date.parse(day) - (persian(day).d - 1) * DAY;
  let end = start + 28 * DAY;
  while (persian(iso(end + DAY)).d !== 1) end += DAY;
  return { key: key(persian(day)), from: iso(start), to: iso(end) };
}
const span = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / DAY) + 1;

type Cycle = { pondId: string; label: string; from: string; to: string | null };
export type BillPond = { pondId: string; label: string; days: number; from: string | null; to: string | null };
export type Bill = {
  month: string; from: string; to: string; current: boolean; active: number; pondDays: number; amount: number;
  issuedOn: string; dueOn: string; status: 'current' | 'due' | 'overdue' | 'waiting' | 'paid';
  payment: { tracking: string; paidOn: string; submittedAt: string; confirmedAt: string | null } | null; ponds: BillPond[];
};


type Payment = { tracking: string; paidOn: string; submittedAt: string; confirmedAt: string | null };
/** Every month's bill since the farm joined, newest first (ع۳-۱; the team's ت۲-۱ reads the same). */
export function computeBills(joined: string, today: string, cycles: Cycle[], payments: Map<string, Payment>): Bill[] {
  const bills: Bill[] = [];
  for (let m = monthOf(joined); m.from <= today; m = monthOf(iso(Date.parse(m.to) + DAY))) {
    const current = m.to >= today;
    const last = current ? today : m.to;
    const ponds = new Map<string, BillPond>();
    for (const c of cycles) {
      const from = c.from > m.from ? c.from : m.from;
      const to = c.to && c.to < last ? c.to : last;
      if (from > to) continue;
      const had = ponds.get(c.pondId);
      const start = c.from > m.from ? c.from : null;
      const end = c.to && c.to < m.to ? c.to : null;
      ponds.set(c.pondId, {
        pondId: c.pondId, label: c.label, days: span(from, to) + (had?.days ?? 0),
        from: had ? (had.from && start ? (had.from < start ? had.from : start) : null) : start,
        to: had ? (had.to && end ? (had.to > end ? had.to : end) : null) : end,
      });
    }
    const list = [...ponds.values()].sort((a, b) => a.label.localeCompare(b.label, 'fa', { numeric: true }));
    if (!list.length && !current) continue;
    const next = iso(Date.parse(m.to) + DAY);
    const dueOn = iso(Date.parse(next) + 9 * DAY);
    const payment = payments.get(m.key) ?? null;
    bills.push({
      month: m.key, from: m.from, to: m.to, current, active: list.length, pondDays: list.reduce((s, p) => s + p.days, 0),
      amount: list.length * POND_MONTH_PRICE, issuedOn: next, dueOn,
      status: current ? 'current' : payment?.confirmedAt ? 'paid' : payment ? 'waiting' : today > dueOn ? 'overdue' : 'due',
      payment, ponds: list,
    });
  }
  return bills.reverse();
}

const pay = z.object({ tracking: z.string().trim().min(3).max(40), paidOn: z.iso.date() });

/**
 * Boards ع۳-۱ to ع۳-۴: «اشتراک آبزیار». Each month since the farm joined is billed for its active ponds, a pond being
 * active when a cycle was open on any day of it; pond-days are shown only to explain the count. A bill is issued on the
 * 1st of the next month and due on the 10th; the owner reports a manual deposit and it waits for the team (ت۲).
 */
@Controller('me/farms/:farmId/subscription')
@UseGuards(AuthGuard)
export class SubscriptionController {
  constructor(@Inject(DB) private readonly db: Db) {}

  private async bills(tx: Parameters<Parameters<typeof withUser>[2]>[0], farmId: string, userId: string) {
    const farm = (
      await tx.execute<{ joined: string; today: string; role: string | null }>(sql`
        select (f.created_at at time zone f.time_zone)::date::text as joined, (now() at time zone f.time_zone)::date::text as today,
          (select role from memberships where farm_id = f.id and user_id = ${userId}::uuid and revoked_at is null) as role
        from farms f where f.id = ${farmId}::uuid`)
    ).rows[0];
    if (farm?.role !== 'owner') throw new ForbiddenException();
    const cycles = (
      await tx.execute<Cycle>(sql`
        select c.pond_id::text as "pondId", p.label, c.stocked_on::text as from, c.closed_on::text as to
        from pond_cycles c join ponds p on p.farm_id = c.farm_id and p.id = c.pond_id
        where c.farm_id = ${farmId}::uuid and c.deleted_at is null`)
    ).rows;
    const payments = new Map(
      (
        await tx.execute<{ month: string; tracking: string; paidOn: string; submittedAt: string; confirmedAt: string | null }>(sql`
          select month, tracking, paid_on::text as "paidOn", to_json(submitted_at)#>>'{}' as "submittedAt",
            to_json(confirmed_at)#>>'{}' as "confirmedAt" from subscription_payments where farm_id = ${farmId}::uuid`)
      ).rows.map((r) => [r.month, r]),
    );
    const today = farm.today;
    const bills = computeBills(farm.joined, today, cycles, payments);
    return { price: POND_MONTH_PRICE, account: ABZIYAR_ACCOUNT, today, bills };
  }

  @Get()
  get(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string) {
    return withUser(this.db, auth.userId, (tx) => this.bills(tx, farmId, auth.userId));
  }

  @Post(':month/payment')
  @HttpCode(200)
  report(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string, @Param('month') month: string, @Body() body: unknown) {
    const parsed = pay.safeParse(body);
    if (!parsed.success) throw new BadRequestException();
    return withUser(this.db, auth.userId, async (tx) => {
      const state = await this.bills(tx, farmId, auth.userId);
      const bill = state.bills.find((b) => b.month === month);
      if (!bill || bill.current) throw new BadRequestException();
      if (bill.status === 'paid') throw new ConflictException('paid');
      if (parsed.data.paidOn > state.today || parsed.data.paidOn < bill.issuedOn) throw new BadRequestException();
      // A team confirmation that commits between the read above and this write wins: the paid bill keeps its receipt.
      const saved = await tx.execute(sql`
        insert into subscription_payments (farm_id, month, tracking, paid_on, amount)
        values (${farmId}::uuid, ${month}, ${parsed.data.tracking}, ${parsed.data.paidOn}::date, ${bill.amount})
        on conflict (farm_id, month) do update set tracking = excluded.tracking, paid_on = excluded.paid_on,
          amount = excluded.amount, submitted_by = app.current_user_id(), submitted_at = now()
          where subscription_payments.confirmed_at is null
        returning month`);
      if (!saved.rows.length) throw new ConflictException('paid');
      return this.bills(tx, farmId, auth.userId);
    });
  }
}
