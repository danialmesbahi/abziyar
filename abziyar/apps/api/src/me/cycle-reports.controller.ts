import { Controller, ForbiddenException, Get, Inject, NotFoundException, Param, ParseUUIDPipe, UseGuards } from '@nestjs/common';
import { type Db, withUser } from '@abziyar/db';
import { sql } from 'drizzle-orm';
import { Auth, AuthGuard } from '../auth/auth.guard';
import type { AccessClaims } from '../auth/tokens';
import { DB } from '../db/db.module';
import { type CycleFacts, fcr as feedConversion, survivalFraction } from '@abziyar/domain';

const DAY = 86_400_000;
const persianYear = new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn', { year: 'numeric', timeZone: 'UTC' });
const yearOf = (day: string) => Number(persianYear.format(new Date(day + 'T00:00:00Z')).replace(/\D/g, ''));
const dayNo = (from: string, day: string) => Math.round((Date.parse(day) - Date.parse(from)) / DAY) + 1;

export type CycleReport = {
  cycleId: string; pondId: string; pond: string; stockedOn: string; closedOn: string | null; finalOn: string | null;
  days: number; year: number; stockedCount: number; harvestKg: number; feedKg: number;
  survival: number | null; avgG: number | null; fcr: number | null;
  growth: { day: number; v: number }[]; alive: { day: number; v: number }[];
  previous: { survival: number | null; fcr: number | null } | null;
  /**
   * The smart advisor's harvest forecast against the result (د۴): the weight it forecast for the final day, from the
   * forecast made nearest ten days before, times the shrimp it then had alive (stocked × the last survival estimate,
   * less those already harvested). Null when no forecast or estimate covers the final day.
   */
  forecast: { kg: number; daysBefore: number } | null;
  /** The weight gained that the feed conversion ratio divides by; null when it cannot be worked out. */
  gainedKg: number | null;
};

/**
 * Boards ع۴-۱ and ع۴-۳: each cycle's four main numbers worked out from its own records. Harvest is the kilos
 * harvested; weight is the final harvest's. Survival: for a closed cycle the shrimp harvested and moved out (kilos ×
 * count per kilo) over those stocked and moved in; for an open one the last survival estimate. The feed conversion
 * ratio follows the decided population model (pop-2.1): feed over the weight gained (standing biomass + harvested +
 * moved out − stocked − moved in); open cycles get the estimate, closed ones the final figure. A closed cycle's
 * numbers change only when a record of it is corrected. Open cycles are reported up to today.
 */
@Controller('me/farms/:farmId')
@UseGuards(AuthGuard)
export class CycleReportsController {
  constructor(@Inject(DB) private readonly db: Db) {}

  private async all(tx: Parameters<Parameters<typeof withUser>[2]>[0], farmId: string, userId: string) {
    const farm = (
      await tx.execute<{ today: string; role: string | null; name: string }>(sql`
        select (now() at time zone f.time_zone)::date::text as today, f.name,
          (select role from memberships where farm_id = f.id and user_id = ${userId}::uuid and revoked_at is null) as role
        from farms f where f.id = ${farmId}::uuid`)
    ).rows[0];
    if (farm?.role !== 'owner') throw new ForbiddenException();
    const rows = (
      await tx.execute<{
        cycleId: string; pondId: string; pond: string; stockedOn: string; closedOn: string | null; stockedCount: number;
        feedKg: number; harvestKg: number; harvested: number; finalOn: string | null; finalG: number | null;
        bio: { d: string; g: number }[]; est: { d: string; p: number }[];
        fc: { m: string; f: string; g: number }[]; cut: { d: string; n: number; kg: number; final: boolean }[];
        initialWeightMg: number | null; moves: { d: string; n: number; kg: number; out: boolean }[];
        lost: { d: string; n: number | null; kg: number | null }[];
      }>(sql`
        select c.id::text as "cycleId", c.pond_id::text as "pondId", p.label as pond, c.stocked_on::text as "stockedOn",
          c.closed_on::text as "closedOn", c.stocked_count as "stockedCount",
          coalesce((select sum(feed_kg) from feedings f where f.farm_id = c.farm_id and f.cycle_id = c.id and f.deleted_at is null), 0)::float8 as "feedKg",
          coalesce((select sum(weight_kg) from harvests h where h.farm_id = c.farm_id and h.cycle_id = c.id and h.deleted_at is null), 0)::float8 as "harvestKg",
          coalesce((select sum(weight_kg * coalesce(count_per_kg, 1000 / avg_weight_g)) from harvests h
            where h.farm_id = c.farm_id and h.cycle_id = c.id and h.deleted_at is null), 0)::float8 as harvested,
          (select local_date::text from harvests h where h.farm_id = c.farm_id and h.cycle_id = c.id and h.deleted_at is null
            and kind = 'final' order by local_date desc limit 1) as "finalOn",
          (select coalesce(avg_weight_g, 1000 / count_per_kg)::float8 from harvests h where h.farm_id = c.farm_id and h.cycle_id = c.id
            and h.deleted_at is null order by (kind = 'final') desc, local_date desc limit 1) as "finalG",
          coalesce((select jsonb_agg(jsonb_build_object('d', local_date, 'g', avg_weight_g) order by local_date) from biometries b
            where b.farm_id = c.farm_id and b.cycle_id = c.id and b.deleted_at is null), '[]'::jsonb) as bio,
          coalesce((select jsonb_agg(jsonb_build_object('d', local_date, 'p', survival_pct) order by local_date) from survival_estimates s
            where s.farm_id = c.farm_id and s.cycle_id = c.id and s.deleted_at is null), '[]'::jsonb) as est,
          coalesce((select jsonb_agg(jsonb_build_object('m', made_on, 'f', for_day, 'g', weight_g) order by made_on) from advisor_forecasts a
            where a.farm_id = c.farm_id and a.cycle_id = c.id), '[]'::jsonb) as fc,
          coalesce((select jsonb_agg(jsonb_build_object('d', local_date, 'n', weight_kg * coalesce(count_per_kg, 1000 / avg_weight_g),
              'kg', weight_kg, 'final', kind = 'final') order by local_date)
            from harvests h where h.farm_id = c.farm_id and h.cycle_id = c.id and h.deleted_at is null), '[]'::jsonb) as cut,
          c.initial_weight_mg::float8 as "initialWeightMg",
          coalesce((select jsonb_agg(jsonb_build_object('d', local_date, 'n', count, 'kg', weight_kg, 'out', t.cycle_id = c.id))
            from transfers t where t.farm_id = c.farm_id and t.deleted_at is null and (t.cycle_id = c.id or t.to_cycle_id = c.id)), '[]'::jsonb) as moves,
          coalesce((select jsonb_agg(jsonb_build_object('d', local_date, 'n', count, 'kg', weight_kg)) from mortalities m
            where m.farm_id = c.farm_id and m.cycle_id = c.id and m.deleted_at is null), '[]'::jsonb) as lost
        from pond_cycles c join ponds p on p.farm_id = c.farm_id and p.id = c.pond_id
        where c.farm_id = ${farmId}::uuid and c.deleted_at is null
        order by c.stocked_on`)
    ).rows;
    const reports: CycleReport[] = rows.map((r) => {
      const end = r.closedOn ?? farm.today;
      const moved = (out: boolean) => r.moves.filter((t) => t.out === out).map((t) => ({ date: t.d, count: Number(t.n), weightKg: Number(t.kg) }));
      const facts: CycleFacts = {
        stockedCount: r.stockedCount,
        // Post-larvae weigh milligrams: with no stocking weight on record their biomass counts as zero.
        stockedBiomassKg: (r.stockedCount * (r.initialWeightMg ?? 0)) / 1e6,
        transfersIn: moved(false),
        transfersOut: moved(true),
        // A closed cycle stands empty, as after a final harvest (a cycle can also close by moving all of it out).
        harvests: [...r.cut.map((h) => ({ date: h.d, weightKg: Number(h.kg), count: Number(h.n), final: h.final })),
          ...(r.closedOn && !r.cut.some((h) => h.final) ? [{ date: r.closedOn, weightKg: 0, count: 0, final: true }] : [])],
        latestSurvival: r.est.length ? { date: r.est.at(-1)!.d, fraction: Number(r.est.at(-1)!.p) / 100 } : null,
        latestBiometry: r.bio.length ? { date: r.bio.at(-1)!.d, avgWeightG: Number(r.bio.at(-1)!.g) } : null,
        totalFeedKg: r.feedKg,
        // Survival is worked out from the losses (kg at that day's weight), never entered (2026-12-09).
        mortalities: r.lost.map((m) => ({ date: m.d, count: m.n == null ? null : Number(m.n), weightKg: m.kg == null ? null : Number(m.kg) })),
        biometries: r.bio.map((b) => ({ date: b.d, avgWeightG: Number(b.g) })),
      };
      const conversion = feedConversion(facts);
      const worked = survivalFraction(facts);
      const base = r.stockedCount + facts.transfersIn.reduce((s, t) => s + t.count, 0);
      const out = r.harvested + facts.transfersOut.reduce((s, t) => s + t.count, 0);
      const survival = r.closedOn
        ? out > 0 ? Math.min(100, (out / base) * 100) : null
        : worked.ok ? worked.value * 100 : null;
      const avgG = r.finalG ?? r.bio.at(-1)?.g ?? null;
      const growth = r.bio.map((b) => ({ day: dayNo(r.stockedOn, b.d), v: Number(b.g) }));
      if (r.finalOn && r.finalG != null) growth.push({ day: dayNo(r.stockedOn, r.finalOn), v: r.finalG });
      const alive = [{ day: 1, v: 100 }, ...r.est.map((e) => ({ day: dayNo(r.stockedOn, e.d), v: Number(e.p) }))];
      if (r.closedOn && survival != null) alive.push({ day: dayNo(r.stockedOn, r.closedOn), v: Math.round(survival) });
      const last = r.finalOn ?? r.closedOn;
      const made = last ? r.fc.filter((f) => f.f === last && f.m < last) : [];
      const fc = made.sort((a, b) => Math.abs(dayNo(a.m, last!) - 11) - Math.abs(dayNo(b.m, last!) - 11) || (a.m < b.m ? -1 : 1))[0];
      const est = fc && r.est.filter((e) => e.d <= fc.m).at(-1);
      const left = est ? (r.stockedCount * Number(est.p)) / 100 - r.cut.filter((h) => h.d < fc.m).reduce((s, h) => s + Number(h.n), 0) : 0;
      const forecast = fc && left > 0 ? { kg: Math.round((left * Number(fc.g)) / 1000), daysBefore: dayNo(fc.m, last!) - 1 } : null;
      return {
        cycleId: r.cycleId, pondId: r.pondId, pond: r.pond, stockedOn: r.stockedOn, closedOn: r.closedOn, finalOn: r.finalOn,
        days: dayNo(r.stockedOn, end) - 1, year: yearOf(end), stockedCount: r.stockedCount, harvestKg: r.harvestKg, feedKg: r.feedKg,
        survival, avgG, fcr: conversion.ok ? conversion.value : null, growth, alive, previous: null, forecast,
        gainedKg: conversion.ok && conversion.value > 0 ? r.feedKg / conversion.value : null,
      };
    });
    for (const r of reports) {
      const before = reports.filter((x) => x.pondId === r.pondId && x.closedOn && x.closedOn <= r.stockedOn).at(-1);
      r.previous = before ? { survival: before.survival, fcr: before.fcr } : null;
    }
    const averages: Record<number, { survival: number | null; fcr: number | null }> = {};
    for (const year of new Set(reports.filter((r) => r.closedOn).map((r) => r.year))) {
      const closed = reports.filter((r) => r.closedOn && r.year === year);
      const gained = closed.filter((r) => r.gainedKg != null);
      const kg = gained.reduce((s, r) => s + r.gainedKg!, 0);
      const stocked = closed.filter((r) => r.survival != null);
      averages[year] = {
        survival: stocked.length ? stocked.reduce((s, r) => s + r.survival! * r.stockedCount, 0) / stocked.reduce((s, r) => s + r.stockedCount, 0) : null,
        fcr: kg > 0 ? gained.reduce((s, r) => s + r.feedKg, 0) / kg : null,
      };
    }
    return { farm: farm.name, today: farm.today, cycles: reports.reverse(), averages };
  }

  @Get('cycle-reports')
  list(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string) {
    return withUser(this.db, auth.userId, (tx) => this.all(tx, farmId, auth.userId));
  }

  /** ع۴-۲ «همه ثبت‌های روزانه» and «یادداشت‌ها»: every record of the cycle, with who made it. */
  @Get('cycle-reports/:cycleId/records')
  records(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string, @Param('cycleId', ParseUUIDPipe) cycleId: string) {
    return withUser(this.db, auth.userId, async (tx) => {
      const state = await this.all(tx, farmId, auth.userId);
      if (!state.cycles.some((c) => c.cycleId === cycleId)) throw new NotFoundException();
      const at = (table: string, kind: string, value: string) => sql.raw(`
        select r.local_date::text as day, to_json(r.occurred_at)#>>'{}' as at, '${kind}' as kind, ${value} as value,
          u.full_name as by, r.version > 1 as edited
        from ${table} r left join users u on u.id = r.created_by
        where r.farm_id = '${farmId}' and r.cycle_id = '${cycleId}' and r.deleted_at is null`);
      return (
        await tx.execute<{ day: string; at: string; kind: string; value: string; by: string | null; edited: boolean }>(sql`
          select * from (
            ${at('water_readings', 'water', "concat_ws(' | ', 'اکسیژن ' || r.oxygen_mg_l, 'دما ' || r.temp_c, r.skip_reason)")}
            union all ${at('feedings', 'feed', "concat_ws(' | ', 'وعده ' || r.meal, r.feed_kg || ' کیلو', r.skip_reason)")}
            union all ${at('mortalities', 'mortality', "coalesce(r.weight_kg || ' کیلو', r.count || ' میگو')")}
            union all ${at('biometries', 'biometry', "r.avg_weight_g || ' گرم'")}
            union all ${at('water_exchanges', 'exchange', "r.percent || '٪'")}
            union all ${at('harvests', 'harvest', "r.weight_kg || ' کیلو'")}
            union all ${at('pond_notes', 'note', 'r.body')}
          ) x order by day, at`)
      ).rows;
    });
  }
}
