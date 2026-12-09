import {
  BadRequestException, Body, ConflictException, Controller, ForbiddenException, Get, HttpCode, Inject, NotFoundException, Param,
  ParseUUIDPipe, Post, Query, ServiceUnavailableException, UseGuards,
} from '@nestjs/common';
import { type Db, type Tx, withUser } from '@abziyar/db';
import { sql } from 'drizzle-orm';
import { z } from 'zod';
import { Auth, AuthGuard } from '../auth/auth.guard';
import type { AccessClaims } from '../auth/tokens';
import { CONFIG, type Config } from '../config';
import { DB } from '../db/db.module';

const SECTIONS = ['water', 'feed', 'mortality', 'biometry', 'store'] as const;
const request = z
  .object({
    consultantId: z.uuid(),
    kind: z.enum(['new', 'extra', 'renewal']),
    renews: z.uuid().optional(),
    pondIds: z.array(z.uuid()).min(1).max(100),
    /** null: until the end of the selected ponds' cycles. */
    months: z.int().min(1).max(12).nullable(),
    sections: z.array(z.enum(SECTIONS)).min(1),
    message: z.string().trim().max(500).optional(),
  })
  .strict();
/** ش۱-۵: a short reason, the consultant's words, or neither. */
const decline = z.object({ reason: z.string().trim().max(200).optional(), text: z.string().trim().max(300).optional() }).strict();
/** ش۱-۳: more than the capacity is accepted only with the separate confirmation, which raises the capacity. */
const accept = z.object({ raise: z.boolean().optional() }).strict();
const invite = z.object({ mobile: z.string().regex(/^09\d{9}$/) }).strict();

/** Hours a consultant has to answer and an owner has to pay the first month (boards م۷-۳ and م۷-۵). */
const ANSWER_DAYS = 3;
const PAY_HOURS = 48;

type Consultant = {
  id: string; fullName: string; specialty: string; topics: string[]; city: string; years: number | null; bio: string | null;
  fee: number; capacity: number; used: number; free: number; acceptsExtra: boolean; watched: boolean;
  farms: number; activeFarms: number; ponds: number; since: string | null; responseHours: number | null;
};

const consultantSql = (farmId: string) => sql`
  select c.user_id as id, c.full_name as "fullName", c.specialty, c.topics, c.city, c.years, c.bio,
    c.fee_per_pond::float8 as fee, c.capacity, s.used, greatest(c.capacity - s.used, 0) as free, c.accepts_extra as "acceptsExtra",
    exists (select 1 from consult_watches w where w.farm_id = ${farmId}::uuid and w.consultant_id = c.user_id) as watched,
    s.farms, s.active_farms as "activeFarms", s.ponds, to_json(s.since)#>>'{}' as since, s.response_hours::float8 as "responseHours"
  from consultants c join app.consultant_stats() s on s.consultant_id = c.user_id
  where c.verified_at is not null and c.fee_per_pond is not null`;

/** First the free, then the full who take extra requests, last the full who take none (م۷-۱, note 2). */
const rank = (c: Consultant) => (c.free > 0 ? 0 : c.acceptsExtra ? 1 : 2);

/**
 * Boards م۷-۱ to م۷-۸ and م۱۱-۱ to م۱۱-۷: the owner finds a verified consultant, asks for ponds, months and sections,
 * pays each month to Abziyar once the consultant accepts, renews or ends early. The consultant accepts or declines
 * (ش۱). Deadlines are settled whenever the farm's requests are read.
 */
@Controller('me')
@UseGuards(AuthGuard)
export class ConsultantsController {
  constructor(@Inject(DB) private readonly db: Db, @Inject(CONFIG) private readonly config: Config) {}

  @Get('farms/:farmId/consultants')
  list(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string, @Query('q') q?: string, @Query('free') free?: string) {
    return withUser(this.db, auth.userId, async (tx) => {
      await this.owner(tx, farmId);
      const term = (q ?? '').trim();
      // ش۱-۱ «در فهرست مشاوران دیده شوم» off: out of the list, running collaborations go on.
      let items = (await tx.execute<Consultant>(sql`${consultantSql(farmId)} and c.listed`)).rows;
      if (term) items = items.filter((c) => [c.fullName, c.specialty, c.city, ...(c.topics ?? [])].some((v) => v.includes(term)));
      if (free === '1') items = items.filter((c) => c.free > 0);
      items.sort((a, b) => rank(a) - rank(b) || b.free - a.free || a.fullName.localeCompare(b.fullName, 'fa'));
      return { items };
    });
  }

  @Get('farms/:farmId/consultants/:id')
  one(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string, @Param('id', ParseUUIDPipe) id: string) {
    return withUser(this.db, auth.userId, async (tx) => {
      await this.owner(tx, farmId);
      const c = (await tx.execute<Consultant>(sql`${consultantSql(farmId)} and c.user_id = ${id}::uuid`)).rows[0];
      if (!c) throw new NotFoundException();
      // «سابقه در آبزیار» lists only farms whose owners agreed to be shown (م۷-۲, note 5); that consent is not built yet.
      return { ...c, history: [] as { farm: string; city: string; ponds: number; period: string }[] };
    });
  }

  @Post('farms/:farmId/consultants/:id/watch')
  @HttpCode(204)
  async watch(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string, @Param('id', ParseUUIDPipe) id: string) {
    await withUser(this.db, auth.userId, async (tx) => {
      await this.owner(tx, farmId);
      await tx.execute(sql`insert into consult_watches (farm_id, consultant_id) values (${farmId}::uuid, ${id}::uuid) on conflict do nothing`);
    });
  }

  @Post('farms/:farmId/consult-invites')
  @HttpCode(204)
  async invite(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string, @Body() body: unknown) {
    const parsed = invite.safeParse(body);
    if (!parsed.success) throw new BadRequestException();
    await withUser(this.db, auth.userId, async (tx) => {
      await this.owner(tx, farmId);
      await tx.execute(sql`insert into consult_invites (farm_id, mobile) values (${farmId}::uuid, ${parsed.data.mobile}) on conflict do nothing`);
    });
  }

  @Get('farms/:farmId/consult-requests')
  requests(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string) {
    return withUser(this.db, auth.userId, async (tx) => {
      await this.owner(tx, farmId);
      await this.settle(tx, farmId);
      const rows = (
        await tx.execute<{
          id: string; consultantId: string; kind: string; renews: string | null; pondIds: string[]; ponds: string[]; months: number | null;
          sections: string[]; message: string | null; fee: number; status: string; sentAt: string; respondedAt: string | null;
          declineReason: string | null; payBy: string | null; startsAt: string | null; endsAt: string | null; endedAt: string | null;
          consultant: { fullName: string; specialty: string; city: string; fee: number | null };
        }>(sql`
          select r.id, r.consultant_id as "consultantId", r.kind, r.renews, r.pond_ids as "pondIds",
            (select coalesce(jsonb_agg(p.label order by p.sort_order, p.label), '[]'::jsonb) from ponds p
              where p.farm_id = r.farm_id and p.id::text in (select jsonb_array_elements_text(r.pond_ids))) as ponds,
            r.months, r.sections, r.message, r.fee_per_pond::float8 as fee, r.status,
            to_json(r.sent_at)#>>'{}' as "sentAt", to_json(r.responded_at)#>>'{}' as "respondedAt", r.decline_reason as "declineReason",
            to_json(r.pay_by)#>>'{}' as "payBy", to_json(r.starts_at)#>>'{}' as "startsAt", to_json(r.ends_at)#>>'{}' as "endsAt",
            to_json(r.ended_at)#>>'{}' as "endedAt",
            jsonb_build_object('fullName', c.full_name, 'specialty', c.specialty, 'city', c.city, 'fee', c.fee_per_pond) as consultant
          from consult_requests r join consultants c on c.user_id = r.consultant_id
          where r.farm_id = ${farmId}::uuid order by r.sent_at desc`)
      ).rows;
      const payments = (
        await tx.execute<{
          id: string; requestId: string; month: number; amount: number; periodFrom: string | null; periodTo: string | null;
          dueAt: string; paidAt: string | null; tracking: string | null; status: string;
        }>(sql`
          select id, request_id as "requestId", month, amount::float8 as amount, to_json(period_from)#>>'{}' as "periodFrom",
            to_json(period_to)#>>'{}' as "periodTo", to_json(due_at)#>>'{}' as "dueAt", to_json(paid_at)#>>'{}' as "paidAt",
            tracking, status
          from consult_payments where farm_id = ${farmId}::uuid order by due_at`)
      ).rows;
      const closed = rows.filter((r) => r.status === 'declined' || r.status === 'no_response');
      const pool = closed.length ? (await tx.execute<Consultant>(consultantSql(farmId))).rows : [];
      const requests = rows.map((r) => {
        const suggestions = closed.includes(r)
          ? pool
              .filter((c) => c.id !== r.consultantId && c.specialty === r.consultant.specialty && c.free >= r.pondIds.length)
              .sort((a, b) => b.free - a.free || (a.responseHours ?? 99) - (b.responseHours ?? 99))
              .slice(0, 3)
          : [];
        return { ...r, payments: payments.filter((p) => p.requestId === r.id), suggestions };
      });
      return { requests };
    });
  }

  @Post('farms/:farmId/consult-requests')
  @HttpCode(201)
  send(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string, @Body() body: unknown) {
    const parsed = request.safeParse(body);
    if (!parsed.success) throw new BadRequestException();
    const b = parsed.data;
    if ((b.kind === 'renewal') !== !!b.renews) throw new BadRequestException();
    const pondIds = [...new Set(b.pondIds)];
    return withUser(this.db, auth.userId, async (tx) => {
      await this.owner(tx, farmId);
      await this.settle(tx, farmId);
      const mine = (await tx.execute<{ n: number }>(sql`
        select count(*)::int as n from ponds where farm_id = ${farmId}::uuid and id::text in (select jsonb_array_elements_text(${JSON.stringify(pondIds)}::jsonb))`)).rows[0];
      if (mine?.n !== pondIds.length) throw new BadRequestException();
      const c = (await tx.execute<Consultant>(sql`${consultantSql(farmId)} and c.user_id = ${b.consultantId}::uuid`)).rows[0];
      if (!c) throw new NotFoundException();
      if (b.kind === 'renewal') {
        const parent = (await tx.execute<{ ok: boolean }>(sql`
          select true as ok from consult_requests where id = ${b.renews}::uuid and farm_id = ${farmId}::uuid
            and consultant_id = ${b.consultantId}::uuid and status = 'active'
            and not exists (select 1 from consult_requests x where x.renews = ${b.renews}::uuid and x.status in ('pending', 'accepted', 'active'))`)).rows[0];
        if (!parent) throw new ConflictException({ code: 'not_renewable' });
      } else if (pondIds.length > c.free) {
        if (b.kind !== 'extra') throw new ConflictException({ code: 'full', free: c.free });
        if (!c.acceptsExtra) throw new ConflictException({ code: 'no_extra' });
      }
      // One consultant per pond at a time (م۷-۳, note 1); a renewal may keep its own ponds.
      const taken = (await tx.execute<{ id: string }>(sql`
        select distinct p.v as id from consult_requests r, jsonb_array_elements_text(r.pond_ids) p(v)
        where r.farm_id = ${farmId}::uuid and p.v in (select jsonb_array_elements_text(${JSON.stringify(pondIds)}::jsonb))
          and (${b.renews ?? null}::uuid is null or (r.id <> ${b.renews ?? null}::uuid and r.renews is distinct from ${b.renews ?? null}::uuid))
          and r.status in ('pending', 'accepted', 'active')`)).rows;
      if (taken.length) throw new ConflictException({ code: 'pond_taken', ponds: taken.map((t) => t.id) });
      const row = (await tx.execute<{ id: string }>(sql`
        insert into consult_requests (farm_id, consultant_id, kind, renews, pond_ids, months, sections, message, fee_per_pond)
        values (${farmId}::uuid, ${b.consultantId}::uuid, ${b.kind}, ${b.renews ?? null}::uuid, ${JSON.stringify(pondIds)}::jsonb,
          ${b.months}, ${JSON.stringify(b.sections)}::jsonb, ${b.message || null}, ${c.fee})
        returning id`)).rows[0];
      return { id: row?.id };
    });
  }

  /** «انصراف از درخواست» or «لغو درخواست» before the first payment; nothing has been paid. */
  @Post('farms/:farmId/consult-requests/:id/cancel')
  @HttpCode(204)
  async cancel(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string, @Param('id', ParseUUIDPipe) id: string) {
    await withUser(this.db, auth.userId, async (tx) => {
      await this.owner(tx, farmId);
      const done = (await tx.execute(sql`
        update consult_requests set status = 'cancelled', ended_at = now()
        where id = ${id}::uuid and farm_id = ${farmId}::uuid and status in ('pending', 'accepted') returning id`)).rows;
      if (!done.length) throw new ConflictException({ code: 'not_open' });
      await tx.execute(sql`update consult_payments set status = 'cancelled' where request_id = ${id}::uuid and status = 'due'`);
    });
  }

  /** «پایان همکاری» (م۱۱-۵): access closes now and the months not paid are cancelled; a pending renewal goes with it. */
  @Post('farms/:farmId/consult-requests/:id/end')
  @HttpCode(204)
  async end(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string, @Param('id', ParseUUIDPipe) id: string) {
    await withUser(this.db, auth.userId, async (tx) => {
      await this.owner(tx, farmId);
      const done = (await tx.execute(sql`
        update consult_requests set status = 'ended', ended_at = now()
        where id = ${id}::uuid and farm_id = ${farmId}::uuid and status = 'active' returning id`)).rows;
      if (!done.length) throw new ConflictException({ code: 'not_active' });
      await tx.execute(sql`
        update consult_requests set status = 'cancelled', ended_at = now()
        where renews = ${id}::uuid and status in ('pending', 'accepted')`);
      await tx.execute(sql`
        update consult_payments set status = 'cancelled'
        where status = 'due' and request_id in (select id from consult_requests where id = ${id}::uuid or renews = ${id}::uuid)`);
    });
  }

  /**
   * «پرداخت» (م۷-۵): the bank gateway is a company decision still open; the dev gateway marks it paid at once. The first
   * month starts the collaboration (a renewal right after the current one), and every paid month adds the next one due.
   */
  @Post('farms/:farmId/consult-payments/:id/pay')
  pay(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string, @Param('id', ParseUUIDPipe) id: string) {
    if (this.config.PAYMENT_GATEWAY !== 'dev') throw new ServiceUnavailableException({ code: 'gateway_unavailable' });
    return withUser(this.db, auth.userId, async (tx) => {
      await this.owner(tx, farmId);
      await this.settle(tx, farmId);
      const p = (await tx.execute<{ requestId: string; month: number; amount: number; status: string; rstatus: string; months: number | null; renews: string | null }>(sql`
        select p.request_id as "requestId", p.month, p.amount::float8 as amount, p.status, r.status as rstatus, r.months, r.renews
        from consult_payments p join consult_requests r on r.id = p.request_id
        where p.id = ${id}::uuid and p.farm_id = ${farmId}::uuid for update of p`)).rows[0];
      if (!p) throw new NotFoundException();
      if (p.status !== 'due' || !(p.month === 1 ? p.rstatus === 'accepted' : p.rstatus === 'active')) throw new ConflictException({ code: 'not_due' });
      const tracking = String(100_000_000 + Math.floor(Math.random() * 900_000_000));
      if (p.month === 1) {
        await tx.execute(sql`
          with s as (
            select greatest(now(), coalesce((select ends_at from consult_requests where id = ${p.renews}::uuid), now())) as at
          )
          update consult_requests set status = 'active', starts_at = s.at,
            ends_at = case when months is null then null else s.at + make_interval(months => months) end
          from s where id = ${p.requestId}::uuid`);
      }
      const paid = (await tx.execute<{ periodTo: string }>(sql`
        update consult_payments set status = 'paid', paid_at = now(), tracking = ${tracking},
          period_from = r.starts_at + make_interval(months => ${p.month - 1}),
          period_to = r.starts_at + make_interval(months => ${p.month})
        from consult_requests r where r.id = consult_payments.request_id and consult_payments.id = ${id}::uuid
        returning to_json(period_to)#>>'{}' as "periodTo"`)).rows[0];
      if (p.months === null || p.month < p.months) {
        await tx.execute(sql`
          insert into consult_payments (request_id, farm_id, month, amount, due_at)
          values (${p.requestId}::uuid, ${farmId}::uuid, ${p.month + 1}, ${p.amount}, ${paid?.periodTo}::timestamptz)
          on conflict do nothing`);
      }
      return { tracking };
    });
  }

  /** ش۱: the consultant takes the request; the owner then has 48 hours to pay the first month. */
  @Post('consult/requests/:id/accept')
  @HttpCode(204)
  async accept(@Auth() auth: AccessClaims, @Param('id', ParseUUIDPipe) id: string, @Body() body: unknown) {
    const parsed = accept.safeParse(body ?? {});
    if (!parsed.success) throw new BadRequestException();
    await withUser(this.db, auth.userId, async (tx) => {
      const load = (await tx.execute<{ ponds: number; farms: number; capacity: number; maxFarms: number; add: number; newFarm: boolean }>(sql`
        select l.ponds, l.farms, c.capacity, c.max_farms as "maxFarms", jsonb_array_length(r.pond_ids) as add,
          not exists (select 1 from consult_requests x where x.consultant_id = r.consultant_id and x.farm_id = r.farm_id
            and x.id <> r.id and x.kind <> 'renewal' and (x.status = 'active' and (x.ends_at is null or x.ends_at > now())
              or x.status = 'accepted' and x.pay_by > now())) as "newFarm"
        from consult_requests r join consultants c on c.user_id = r.consultant_id, app.consultant_load(r.consultant_id) l
        where r.id = ${id}::uuid and r.consultant_id = ${auth.userId}::uuid`)).rows[0];
      if (!load) throw new ConflictException({ code: 'not_pending' });
      const ponds = load.ponds + load.add, farmsAfter = load.farms + (load.newFarm ? 1 : 0);
      if (ponds > load.capacity || (load.maxFarms > 0 && farmsAfter > load.maxFarms)) {
        if (!parsed.data.raise) throw new ConflictException({ code: 'over_capacity' });
        await tx.execute(sql`select app.consultant_raise_capacity(${ponds}, ${farmsAfter})`);
      }
      const r = (await tx.execute<{ farmId: string; amount: number }>(sql`
        update consult_requests set status = 'accepted', responded_at = now(), pay_by = now() + make_interval(hours => ${PAY_HOURS})
        where id = ${id}::uuid and consultant_id = ${auth.userId}::uuid and status = 'pending'
          and sent_at > now() - make_interval(days => ${ANSWER_DAYS})
        returning farm_id as "farmId", (fee_per_pond * jsonb_array_length(pond_ids))::float8 as amount`)).rows[0];
      if (!r) throw new ConflictException({ code: 'not_pending' });
      await tx.execute(sql`
        insert into consult_payments (request_id, farm_id, month, amount, due_at)
        values (${id}::uuid, ${r.farmId}::uuid, 1, ${r.amount}, now() + make_interval(hours => ${PAY_HOURS}))`);
    });
  }

  @Post('consult/requests/:id/decline')
  @HttpCode(204)
  async decline(@Auth() auth: AccessClaims, @Param('id', ParseUUIDPipe) id: string, @Body() body: unknown) {
    const parsed = decline.safeParse(body);
    if (!parsed.success) throw new BadRequestException();
    await withUser(this.db, auth.userId, async (tx) => {
      const done = (await tx.execute(sql`
        update consult_requests set status = 'declined', responded_at = now(),
          decline_reason = ${[parsed.data.reason, parsed.data.text].filter(Boolean).join('؛ ') || null}
        where id = ${id}::uuid and consultant_id = ${auth.userId}::uuid and status = 'pending' returning id`)).rows;
      if (!done.length) throw new ConflictException({ code: 'not_pending' });
    });
  }

  private async owner(tx: Tx, farmId: string) {
    const [row] = (await tx.execute<{ ok: boolean }>(sql`select ${farmId}::uuid in (select app.user_owner_farm_ids()) as ok`)).rows;
    if (!row?.ok) throw new ForbiddenException();
  }

  /** Deadlines: no answer in 3 days, the first month not paid in 48 hours, the end reached, a later month not paid. */
  private async settle(tx: Tx, farmId: string) {
    await tx.execute(sql`
      update consult_requests set status = 'no_response'
      where farm_id = ${farmId}::uuid and status = 'pending' and sent_at <= now() - make_interval(days => ${ANSWER_DAYS})`);
    await tx.execute(sql`
      update consult_requests set status = 'payment_expired'
      where farm_id = ${farmId}::uuid and status = 'accepted' and pay_by <= now()`);
    await tx.execute(sql`
      update consult_requests r set status = 'ended', ended_at = p.due_at
      from consult_payments p
      where r.farm_id = ${farmId}::uuid and r.status = 'active' and p.request_id = r.id and p.status = 'due' and p.due_at <= now()`);
    await tx.execute(sql`
      update consult_requests set status = 'completed', ended_at = ends_at
      where farm_id = ${farmId}::uuid and status = 'active' and ends_at <= now()`);
    await tx.execute(sql`
      update consult_payments p set status = 'cancelled'
      from consult_requests r
      where p.farm_id = ${farmId}::uuid and r.id = p.request_id and p.status = 'due'
        and r.status in ('no_response', 'payment_expired', 'ended', 'completed', 'cancelled', 'declined')`);
  }
}
