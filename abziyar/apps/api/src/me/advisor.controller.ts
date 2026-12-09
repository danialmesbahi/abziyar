import {
  BadRequestException, Body, ConflictException, Controller, ForbiddenException, Get, HttpCode, Inject, NotFoundException, Param,
  ParseUUIDPipe, Post, Query, UseGuards,
} from '@nestjs/common';
import {
  addDays, cycleDay, planTomorrow, daysBetween, forecast, type Horizon, type Levers, overview, readiness, scenario, solutions,
} from '@abziyar/domain';
import { type Db, withUser } from '@abziyar/db';
import { sql } from 'drizzle-orm';
import { Auth, AuthGuard } from '../auth/auth.guard';
import type { AccessClaims } from '../auth/tokens';
import { DB } from '../db/db.module';
import { consultFarm, ensurePlan, type FarmPonds, loadFarm, PLAN_READY, storeForecasts, type Tx } from './advisor.data';

const horizon = (h?: string): Horizon => (h === '5' ? 5 : h === 'harvest' ? 'harvest' : 10);
const LEVER_KEYS = ['feedPct', 'feedDays', 'aerationHours', 'waterPct', 'harvestDay'] as const;
const LIMITS: Record<(typeof LEVER_KEYS)[number], [number, number]> = {
  feedPct: [-30, 30], feedDays: [1, 14], aerationHours: [0, 8], waterPct: [0, 50], harvestDay: [1, 200],
};

/** «غذای روزانه ۱۰٪ کمتر تا ۳ روز | هوادهی شبانه ۲ ساعت بیشتر»: what the expert reads in tomorrow's plan. */
function actionTitle(l: Levers) {
  const fa = (n: number) => n.toLocaleString('fa-IR');
  return [
    l.feedPct ? 'غذای روزانه ' + fa(Math.abs(l.feedPct)) + '٪ ' + (l.feedPct < 0 ? 'کمتر' : 'بیشتر') + ' تا ' + fa(l.feedDays ?? 3) + ' روز' : null,
    l.aerationHours ? 'هوادهی شبانه ' + fa(l.aerationHours) + ' ساعت بیشتر' : null,
    l.waterPct ? 'تعویض آب ' + fa(l.waterPct) + '٪ در روز' : null,
    l.harvestDay ? 'برداشت روز ' + fa(l.harvestDay) : null,
  ].filter(Boolean).join(' | ');
}

/** د۲-۱, د۲-۲: every pond for one horizon, the farm's estimated harvest and feed conversion. */
function overviewOf(f: FarmPonds, h?: string) {
  return {
    updatedAt: f.updatedAt, ...overview(f.ponds, horizon(h)),
    waiting: f.ponds.filter((p) => !readiness(p).ready).map((p) => ({ pondId: p.pondId, label: p.label, ...readiness(p) })),
    idle: f.idle.map((p) => p.label),
  };
}

/** د۲-۳, د۲-۴, د۳-۱: one pond's course to the harvest, its risks, the next biometry it needs and its solutions. */
function pondOf(f: FarmPonds, p: FarmPonds['ponds'][number], h?: string) {
  const ready = readiness(p);
  if (!ready.ready) return { label: p.label, waiting: { ...ready, stockedOn: p.stockedOn } };
  const fc = forecast(p);
  const row = overview(f.ponds, horizon(h)).rows.find((r) => r.pondId === p.pondId);
  const status = row?.status ?? 'plan';
  const lastBio = p.bio.at(-1)!;
  // Biometry is weekly (Mahdi, 2026-12-09).
  const nextBio = Math.max(cycleDay(p, lastBio.d) + 7, fc.state.day);
  const r = (v: number) => Math.round(v * 100) / 100;
  return {
    label: p.label, day: fc.state.day, updatedAt: f.updatedAt, threshold: p.threshold, harvestDay: fc.harvestDay, status,
    daysAhead: row?.daysAhead ?? 0, riskNights: fc.riskNights, nextBio: nextBio - fc.state.day <= 7 ? nextBio : null,
    past: fc.past.filter((x) => x.day >= fc.state.day - 20),
    points: fc.points.map((x) => ({
      day: x.day, w: r(x.weightG), wLo: r(x.weightLo), wHi: r(x.weightHi), s: r(x.survival), b: Math.round(x.biomassKg),
      fcr: x.fcr == null ? null : r(x.fcr), o2: x.o2 == null ? null : r(x.o2), o2Lo: x.o2Lo == null ? null : r(x.o2Lo),
      o2Hi: x.o2Hi == null ? null : r(x.o2Hi),
    })),
    solutions: solutions(p, fc, status),
  };
}

/**
 * The smart advisor (boards د۱ to د۴). Tomorrow's plan is for everyone on the farm; the forecast, the solutions, the
 * scenarios and the accuracy are the owner's. Every number comes from the provisional model in @abziyar/domain.
 */
@Controller('me/farms/:farmId/advisor')
@UseGuards(AuthGuard)
export class AdvisorController {
  constructor(@Inject(DB) private readonly db: Db) {}

  private async farm(tx: Tx, farmId: string, userId: string, owner = false) {
    const f = await loadFarm(tx, farmId, userId);
    if (!f) throw new ForbiddenException();
    if (owner && f.role !== 'owner') throw new ForbiddenException();
    return f;
  }

  private pond(f: FarmPonds, pondId: string) {
    const p = f.ponds.find((x) => x.pondId === pondId);
    if (!p) throw new NotFoundException();
    return p;
  }

  /** Applied scenarios still running on the plan's day, by pond: «افزوده صاحب مزرعه». */
  private async actions(tx: Tx, farmId: string, day: string) {
    return (
      await tx.execute<{ pondId: string; levers: Levers; by: string | null }>(sql`
        select s.pond_id::text as "pondId", s.levers, u.full_name as by from advisor_scenarios s left join users u on u.id = s.created_by
        where s.farm_id = ${farmId}::uuid and s.applied and s.ends_on >= ${day}::date
          and (s.created_at at time zone (select time_zone from farms where id = ${farmId}::uuid))::date < ${day}::date
        order by s.created_at`)
    ).rows.map((r) => ({ pondId: r.pondId, title: actionTitle(r.levers), by: r.by }));
  }

  /** د۱-۱, د۱-۳, د۴-۱: the plan (tomorrow's from 19:00, today's before), the ponds still waiting for data and those idle. */
  @Get('plan')
  plan(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string) {
    return withUser(this.db, auth.userId, async (tx) => {
      const f = await this.farm(tx, farmId, auth.userId);
      const day = await ensurePlan(tx, farmId, f);
      const rows = (
        await tx.execute<Record<string, unknown> & { pondId: string; started: boolean }>(sql`
          select a.pond_id::text as "pondId", p.label, a.cycle_id::text as "cycleId", a.kg::float8 as kg, a.meals, a.today_kg::float8 as "todayKg",
            a.oxygen_min::float8 as "oxygenMin", a.aerator_from as "aeratorFrom", a.aerator_to as "aeratorTo", a.extra_hours as "extraHours",
            a.confidence, a.basis_days as "basisDays", a.basis_bio::text as "basisBio", a.reasons, a.important,
            a.owner_kg::float8 as "ownerKg", a.owner_reason as "ownerReason", a.changed_by_name as "changedBy",
            exists (select 1 from feedings g where g.farm_id = a.farm_id and g.cycle_id = a.cycle_id and g.local_date = a.day
              and g.deleted_at is null) as started
          from advisor_plans a join ponds p on p.id = a.pond_id and p.farm_id = a.farm_id
          where a.farm_id = ${farmId}::uuid and a.day = ${day}::date
          order by a.important desc, p.sort_order, p.label`)
      ).rows;
      const acts = await this.actions(tx, farmId, day);
      const planned = new Set(rows.map((r) => r.pondId));
      return {
        day, tomorrow: day !== f.today, readyAt: PLAN_READY, role: f.role,
        rows: rows.map((r) => ({ ...r, actions: acts.filter((a) => a.pondId === r.pondId) })),
        waiting: f.ponds.filter((p) => !planned.has(p.pondId) && !readiness(p).ready).map((p) => ({
          pondId: p.pondId, label: p.label, stockedOn: p.stockedOn, ...readiness(p),
        })),
        idle: f.idle.map((p) => p.label),
      };
    });
  }

  /** د۱-۴: the owner changes one pond's amount for the plan's day, with a reason, until its first meal is given. */
  @Post('plan/:pondId')
  @HttpCode(200)
  change(
    @Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string, @Param('pondId', ParseUUIDPipe) pondId: string,
    @Body() body: { day?: string; kg?: number; reason?: string },
  ) {
    const kg = Number(body.kg), reason = (body.reason ?? '').trim();
    if (!Number.isFinite(kg) || kg < 0 || kg > 5000 || !reason || reason.length > 250 || !/^\d{4}-\d\d-\d\d$/.test(body.day ?? ''))
      throw new BadRequestException();
    return withUser(this.db, auth.userId, async (tx) => {
      const f = await this.farm(tx, farmId, auth.userId, true);
      if (body.day! < f.today) throw new ConflictException('started');
      const started = (await tx.execute<{ s: boolean }>(sql`
        select exists (select 1 from feedings g join advisor_plans a on a.cycle_id = g.cycle_id and a.farm_id = g.farm_id
          where a.farm_id = ${farmId}::uuid and a.day = ${body.day}::date and a.pond_id = ${pondId}::uuid
            and g.local_date = a.day and g.deleted_at is null) as s`)).rows[0]!.s;
      if (started) throw new ConflictException('started');
      const done = await tx.execute(sql`
        update advisor_plans set owner_kg = ${Math.round(kg * 10) / 10}, owner_reason = ${reason}, changed_by = ${auth.userId}::uuid,
          changed_by_name = ${f.userName}, changed_at = now()
        where farm_id = ${farmId}::uuid and day = ${body.day}::date and pond_id = ${pondId}::uuid returning 1`);
      if (!done.rows.length) throw new NotFoundException();
      return { ok: true };
    });
  }

  /** د۲-۱, د۲-۲: every pond for one horizon, and the farm's estimated harvest and feed conversion. */
  @Get('overview')
  overview(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string, @Query('h') h?: string) {
    return withUser(this.db, auth.userId, async (tx) => {
      const f = await this.farm(tx, farmId, auth.userId, true);
      await storeForecasts(tx, farmId, f);
      return overviewOf(f, h);
    });
  }

  /** د۲-۳, د۲-۴, د۳-۱: one pond's course to the harvest, its risks, the next biometry it needs and its solutions. */
  @Get('ponds/:pondId')
  pondForecast(
    @Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string, @Param('pondId', ParseUUIDPipe) pondId: string,
    @Query('h') h?: string,
  ) {
    return withUser(this.db, auth.userId, async (tx) => {
      const f = await this.farm(tx, farmId, auth.userId, true);
      return pondOf(f, this.pond(f, pondId), h);
    });
  }

  /** د۳-۲: the pond's course with the owner's changes; save keeps it, apply also sends its actions to tomorrow's plan. */
  @Post('ponds/:pondId/scenario')
  @HttpCode(200)
  scenario(
    @Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string, @Param('pondId', ParseUUIDPipe) pondId: string,
    @Body() body: Levers & { save?: boolean; apply?: boolean },
  ) {
    const levers: Levers = {};
    for (const k of LEVER_KEYS) {
      const v = body[k];
      if (v == null) continue;
      if (!Number.isFinite(v) || v < LIMITS[k][0] || v > LIMITS[k][1]) throw new BadRequestException(k);
      levers[k] = Math.round(v);
    }
    return withUser(this.db, auth.userId, async (tx) => {
      const f = await this.farm(tx, farmId, auth.userId, true);
      const p = this.pond(f, pondId);
      if (!readiness(p).ready) throw new ConflictException('not_ready');
      const s = scenario(p, levers);
      let id: string | null = null;
      if (body.save || body.apply) {
        const result = { survival: s.with.survival, weightG: s.with.weightG, productKg: s.with.productKg, feedKg: s.with.feedKg, fcr: s.with.fcr };
        const ends = addDays(f.today, Math.max(levers.feedDays ?? 3, 3));
        id = (await tx.execute<{ id: string }>(sql`
          insert into advisor_scenarios (farm_id, pond_id, cycle_id, levers, result, applied, ends_on)
          values (${farmId}::uuid, ${pondId}::uuid, ${p.cycleId}::uuid, ${JSON.stringify(levers)}::jsonb, ${JSON.stringify(result)}::jsonb,
            ${!!body.apply}, ${body.apply ? ends : null}::date) returning id::text`)).rows[0]!.id;
      }
      return { ...s, id, title: actionTitle(levers) };
    });
  }

  /** د۳-۱ «افزودن به برنامه»: one solution goes to tomorrow's plan with the owner's name; nothing runs by itself. */
  @Post('ponds/:pondId/actions')
  @HttpCode(200)
  addAction(
    @Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string, @Param('pondId', ParseUUIDPipe) pondId: string,
    @Body() body: { kind?: string },
  ) {
    return withUser(this.db, auth.userId, async (tx) => {
      const f = await this.farm(tx, farmId, auth.userId, true);
      const p = this.pond(f, pondId);
      if (!readiness(p).ready) throw new ConflictException('not_ready');
      const fc = forecast(p);
      const status = overview(f.ponds, 10).rows.find((r) => r.pondId === pondId)?.status ?? 'plan';
      const sol = solutions(p, fc, status).find((x) => x.kind === body.kind && x.kind !== 'partialHarvest');
      if (!sol) throw new BadRequestException();
      const s = scenario(p, sol.levers);
      await tx.execute(sql`
        insert into advisor_scenarios (farm_id, pond_id, cycle_id, levers, result, applied, ends_on)
        values (${farmId}::uuid, ${pondId}::uuid, ${p.cycleId}::uuid, ${JSON.stringify(sol.levers)}::jsonb,
          ${JSON.stringify({ survival: s.with.survival, productKg: s.with.productKg })}::jsonb, true,
          ${addDays(f.today, Math.max(sol.levers.feedDays ?? 3, 3))}::date)`);
      return { title: actionTitle(sol.levers) };
    });
  }

  /** د۴-۲, د۴-۳: each forecast against the biometry of its day, and how closely the feed plan was followed. */
  @Get('accuracy')
  accuracy(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string) {
    return withUser(this.db, auth.userId, async (tx) => {
      const f = await this.farm(tx, farmId, auth.userId, true);
      const checks = (
        await tx.execute<{ pondId: string; day: string; forecast: number; actual: number }>(sql`
          select b.pond_id::text as "pondId", b.local_date::text as day, a.weight_g::float8 as forecast, b.avg_weight_g::float8 as actual
          from biometries b join advisor_forecasts a on a.farm_id = b.farm_id and a.cycle_id = b.cycle_id and a.for_day = b.local_date
            and a.made_on = b.local_date - 10
          where b.farm_id = ${farmId}::uuid and b.deleted_at is null and b.local_date > ${f.today}::date - 30
          order by b.local_date`)
      ).rows;
      const follow = (
        await tx.execute<{ pondId: string; ok: number; total: number; changed: number }>(sql`
          select a.pond_id::text as "pondId",
            (count(*) filter (where abs(coalesce(g.kg, 0) - coalesce(a.owner_kg, a.kg)) <= 0.05 * greatest(coalesce(a.owner_kg, a.kg), 0.1)))::int as ok,
            count(*)::int as total, (count(*) filter (where a.owner_kg is not null))::int as changed
          from advisor_plans a left join lateral (select sum(feed_kg)::float8 as kg from feedings g where g.farm_id = a.farm_id
            and g.cycle_id = a.cycle_id and g.local_date = a.day and g.deleted_at is null) g on true
          where a.farm_id = ${farmId}::uuid and a.day >= ${f.today}::date - 10 and a.day < ${f.today}::date
          group by a.pond_id`)
      ).rows;
      const sc = (await tx.execute<{ applied: number; running: number }>(sql`
        select count(*)::int as applied, (count(*) filter (where ends_on >= ${f.today}::date))::int as running from advisor_scenarios
        where farm_id = ${farmId}::uuid and applied and created_at > now() - interval '30 days'`)).rows[0]!;
      const err = (c: { forecast: number; actual: number }) => Math.abs(c.forecast - c.actual) / c.actual;
      const rows = f.ponds.map((p) => {
        const last = checks.filter((c) => c.pondId === p.pondId).at(-1);
        const fl = follow.find((x) => x.pondId === p.pondId);
        return {
          pondId: p.pondId, label: p.label, forecast: last?.forecast ?? null, actual: last?.actual ?? null,
          error: last ? err(last) : null, follow: fl ? { ok: fl.ok, total: fl.total, changed: fl.changed } : null,
        };
      });
      const ponds = new Set(checks.map((c) => c.pondId)).size;
      return {
        error: checks.length ? checks.reduce((s, c) => s + err(c), 0) / checks.length : null, checks: checks.length, ponds,
        follow: { ok: follow.reduce((s, x) => s + x.ok, 0), total: follow.reduce((s, x) => s + x.total, 0) },
        scenarios: sc, rows, idle: f.idle.map((p) => p.label),
        since: daysBetween(addDays(f.today, -30), f.today),
      };
    });
  }
}

/**
 * ش۱-۴ note 3: a consultant reads the advisor for the ponds the owner allowed: the forecast and tomorrow's plan, as the
 * owner and the expert see them, without solutions, scenarios or changes.
 */
@Controller('me/consultant/requests/:id/advisor')
@UseGuards(AuthGuard)
export class ConsultAdvisorController {
  constructor(@Inject(DB) private readonly db: Db) {}

  private load(userId: string, id: string) {
    return withUser(this.db, userId, async (tx) => {
      try {
        return await consultFarm(tx, id);
      } catch {
        throw new ForbiddenException();
      }
    });
  }

  @Get('overview')
  async overview(@Auth() auth: AccessClaims, @Param('id', ParseUUIDPipe) id: string, @Query('h') h?: string) {
    const { f } = await this.load(auth.userId, id);
    const o = overviewOf(f, h);
    return { ...o, rows: o.rows.map((r) => ({ ...r, solutions: [] })) };
  }

  @Get('ponds/:pondId')
  async pond(@Auth() auth: AccessClaims, @Param('id', ParseUUIDPipe) id: string, @Param('pondId', ParseUUIDPipe) pondId: string, @Query('h') h?: string) {
    const { f } = await this.load(auth.userId, id);
    const p = f.ponds.find((x) => x.pondId === pondId);
    if (!p) throw new NotFoundException();
    return { ...pondOf(f, p, h), solutions: [] };
  }

  /** The plan already made on the farm; from 19:00, if nobody on the farm has opened it yet, the model's own numbers. */
  @Get('plan')
  async plan(@Auth() auth: AccessClaims, @Param('id', ParseUUIDPipe) id: string) {
    const { f, plans } = await this.load(auth.userId, id);
    const day = f.clock >= PLAN_READY ? addDays(f.today, 1) : f.today;
    let rows: Record<string, unknown>[] = plans.filter((r) => r.day === day).map(({ day: _d, ...r }) => ({ ...r, actions: [] }));
    if (!rows.length && day !== f.today)
      rows = f.ponds.flatMap((p) => {
        const r = planTomorrow(p);
        return r ? [{ ...r, ownerKg: null, ownerReason: null, changedBy: null, started: false, actions: [] }] : [];
      }).sort((a, b) => Number(b.important) - Number(a.important));
    const planned = new Set(rows.map((r) => r.pondId));
    return {
      day, tomorrow: day !== f.today, readyAt: PLAN_READY, role: 'consultant', rows,
      waiting: f.ponds.filter((p) => !planned.has(p.pondId) && !readiness(p).ready).map((p) => ({ pondId: p.pondId, label: p.label, stockedOn: p.stockedOn, ...readiness(p) })),
      idle: f.idle.map((p) => p.label),
    };
  }
}
