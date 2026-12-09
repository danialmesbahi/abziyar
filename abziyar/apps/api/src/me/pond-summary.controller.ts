import { Controller, ForbiddenException, Get, Inject, NotFoundException, Param, ParseUUIDPipe, Query, UseGuards } from '@nestjs/common';
import { type Db, withUser } from '@abziyar/db';
import { sql } from 'drizzle-orm';
import { Auth, AuthGuard } from '../auth/auth.guard';
import type { AccessClaims } from '../auth/tokens';
import { DB } from '../db/db.module';

type Range = '7' | '30' | 'cycle' | 'custom';
const isDay = (v?: string) => !!v && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));

/**
 * Boards م۳-۱ and م۳-۲: one pond over a range of days, as the owner reads it. The open cycle, its latest biometry and
 * survival estimate, the cycle's total feed, each day's morning and evening oxygen and feed, and every record of the range
 * with who recorded it and when it reached the server. Biomass and feed conversion are worked out by the page from these.
 */
@Controller('me/farms/:farmId/ponds/:pondId')
@UseGuards(AuthGuard)
export class PondSummaryController {
  constructor(@Inject(DB) private readonly db: Db) {}

  @Get('summary')
  summary(
    @Auth() auth: AccessClaims,
    @Param('farmId', ParseUUIDPipe) farmId: string,
    @Param('pondId', ParseUUIDPipe) pondId: string,
    @Query('range') rangeParam?: string,
    @Query('from') fromParam?: string,
    @Query('to') toParam?: string,
  ) {
    // م۳-۱ note 1: seven days by default, «بازه» picks any span of the cycle.
    const custom = isDay(fromParam) && isDay(toParam) && fromParam! <= toParam!;
    const range: Range = custom ? 'custom' : rangeParam === '30' || rangeParam === 'cycle' ? rangeParam : '7';
    return withUser(
      this.db,
      auth.userId,
      async (tx) => {
        const farm = (
          await tx.execute<{ day: string; zone: string; threshold: number | null }>(sql`
            select (now() at time zone time_zone)::date::text as day, time_zone as zone, oxygen_threshold::float8 as threshold
            from farms where id = ${farmId}`)
        ).rows[0];
        if (!farm) throw new ForbiddenException();
        const pond = (
          await tx.execute<{ label: string; areaM2: number | null; threshold: number | null }>(sql`
            select label, area_m2::float8 as "areaM2", oxygen_threshold::float8 as threshold
            from ponds where farm_id = ${farmId} and id = ${pondId}`)
        ).rows[0];
        if (!pond) throw new NotFoundException();
        const cycle = (
          await tx.execute<{ id: string; stockedOn: string; stockedCount: number; initialWeightMg: number | null }>(sql`
            select id, stocked_on::text as "stockedOn", stocked_count as "stockedCount",
              initial_weight_mg::float8 as "initialWeightMg" from pond_cycles
            where farm_id = ${farmId} and pond_id = ${pondId} and deleted_at is null and closed_on is null
              and stocked_on <= ${farm.day}::date
            order by stocked_on desc limit 1`)
        ).rows[0];
        const threshold = pond.threshold ?? farm.threshold;
        const base = { day: farm.day, range, pond: { ...pond, threshold },
          cycle: cycle ? { id: cycle.id, stockedOn: cycle.stockedOn, stockedCount: cycle.stockedCount } : null };
        if (!cycle) return { ...base, biometry: null, survival: null, feedTotalKg: 0, harvestKg: 0, facts: null, days: [], records: [] };
        const span = range === '7' ? 6 : range === '30' ? 29 : null;
        const stocked = sql`${cycle.stockedOn}::date`;
        const from = custom
          ? sql`least(greatest(${stocked}, ${fromParam}::date), ${farm.day}::date)`
          : span == null ? stocked : sql`greatest(${stocked}, ${farm.day}::date - ${span}::int)`;
        const to = custom ? sql`least(greatest(${stocked}, ${toParam}::date), ${farm.day}::date)` : sql`${farm.day}::date`;
        const [biometry] = (
          await tx.execute<{ day: string; avgWeightG: number }>(sql`
            select local_date::text as day, avg_weight_g::float8 as "avgWeightG" from biometries
            where cycle_id = ${cycle.id} and farm_id = ${farmId} and deleted_at is null order by local_date desc, occurred_at desc limit 1`)
        ).rows;
        const [survival] = (
          await tx.execute<{ day: string; pct: number; method: string | null }>(sql`
            select local_date::text as day, survival_pct::float8 as pct, method from survival_estimates
            where cycle_id = ${cycle.id} and farm_id = ${farmId} and deleted_at is null order by local_date desc, occurred_at desc limit 1`)
        ).rows;
        const [feed] = (
          await tx.execute<{ kg: number }>(sql`
            select coalesce(sum(feed_kg), 0)::float8 as kg from feedings
            where cycle_id = ${cycle.id} and farm_id = ${farmId} and deleted_at is null`)
        ).rows;
        const days = (
          await tx.execute<{ day: string; morning: number | null; evening: number | null; feedKg: number }>(sql`
            select d::date::text as day,
              (select avg(oxygen_mg_l)::float8 from water_readings w where w.cycle_id = ${cycle.id} and w.farm_id = ${farmId}
                and w.local_date = d::date and w.slot = 'morning' and w.deleted_at is null) as morning,
              (select avg(oxygen_mg_l)::float8 from water_readings w where w.cycle_id = ${cycle.id} and w.farm_id = ${farmId}
                and w.local_date = d::date and w.slot = 'evening' and w.deleted_at is null) as evening,
              (select coalesce(sum(feed_kg), 0)::float8 from feedings f where f.cycle_id = ${cycle.id} and f.farm_id = ${farmId}
                and f.local_date = d::date and f.deleted_at is null) as "feedKg"
            from generate_series(${from}, ${to}, interval '1 day') d order by d`)
        ).rows;
        const sources = [
          { table: 'water_readings', values: sql`jsonb_build_object('slot',slot,'oxygenMgL',oxygen_mg_l,'tempC',temp_c,'skipReason',skip_reason)` },
          { table: 'feedings', values: sql`jsonb_build_object('meal',meal,'feedKg',feed_kg,'skipReason',skip_reason)` },
          { table: 'mortalities', values: sql`jsonb_build_object('count',count,'weightKg',weight_kg)` },
          { table: 'water_exchanges', values: sql`jsonb_build_object('percent',percent)` },
          { table: 'pond_notes', values: sql`jsonb_build_object('body',body)` },
          { table: 'biometries', values: sql`jsonb_build_object('sampleCount',sample_count,'avgWeightG',avg_weight_g)` },
          { table: 'survival_estimates', values: sql`jsonb_build_object('survivalPct',survival_pct,'method',method)` },
          { table: 'harvests', values: sql`jsonb_build_object('kind',kind,'weightKg',weight_kg,'avgWeightG',avg_weight_g,'countPerKg',count_per_kg)` },
        ];
        const [harvested] = (
          await tx.execute<{ kg: number }>(sql`
            select coalesce(sum(weight_kg), 0)::float8 as kg from harvests
            where cycle_id = ${cycle.id} and farm_id = ${farmId} and deleted_at is null`)
        ).rows;
        // The inputs of the decided population model (pop-2.1, @abziyar/domain population.ts), for biomass and FCR.
        const harvestRows = (
          await tx.execute<{ date: string; weightKg: number; avgWeightG: number | null; countPerKg: number | null; final: boolean }>(sql`
            select local_date::text as date, weight_kg::float8 as "weightKg", avg_weight_g::float8 as "avgWeightG",
              count_per_kg::float8 as "countPerKg", kind = 'final' as final from harvests
            where cycle_id = ${cycle.id} and farm_id = ${farmId} and deleted_at is null order by local_date, occurred_at`)
        ).rows;
        const moved = (
          await tx.execute<{ dir: 'in' | 'out'; date: string; count: number; weightKg: number }>(sql`
            select case when to_cycle_id = ${cycle.id} then 'in' else 'out' end as dir, local_date::text as date, count,
              weight_kg::float8 as "weightKg" from transfers
            where farm_id = ${farmId} and deleted_at is null and (cycle_id = ${cycle.id} or to_cycle_id = ${cycle.id})`)
        ).rows;
        // Every loss and biometry of the cycle: survival is worked out from them, never entered (2026-12-09).
        const lost = (
          await tx.execute<{ date: string; weightKg: number | null; count: number | null }>(sql`
            select local_date::text as date, weight_kg::float8 as "weightKg", count from mortalities
            where cycle_id = ${cycle.id} and farm_id = ${farmId} and deleted_at is null`)
        ).rows;
        const weighed = (
          await tx.execute<{ date: string; avgWeightG: number }>(sql`
            select local_date::text as date, avg_weight_g::float8 as "avgWeightG" from biometries
            where cycle_id = ${cycle.id} and farm_id = ${farmId} and deleted_at is null order by local_date`)
        ).rows;
        const facts = {
          mortalities: lost,
          biometries: weighed,
          // Post-larvae weigh milligrams: with no stocking weight on record their biomass counts as zero.
          stockedBiomassKg: (cycle.stockedCount * (cycle.initialWeightMg ?? 0)) / 1e6,
          harvests: harvestRows.map((h) => ({
            date: h.date, weightKg: h.weightKg, final: h.final,
            sampleAvgWeightG: h.avgWeightG ?? (h.countPerKg ? 1000 / h.countPerKg : undefined),
          })),
          transfersIn: moved.filter((t) => t.dir === 'in').map(({ date, count, weightKg }) => ({ date, count, weightKg })),
          transfersOut: moved.filter((t) => t.dir === 'out').map(({ date, count, weightKg }) => ({ date, count, weightKg })),
        };
        const records = (
          await tx.execute(sql`
            select id, kind, to_json(at)#>>'{}' as at, to_json("receivedAt")#>>'{}' as "receivedAt",
              to_json("receivedAt" + app.owner_edit_window())#>>'{}' as deadline, version, actor, data from (
              ${sql.join(
                sources.map(
                  ({ table, values }) => sql`select r.id::text as id, ${table}::text as kind, r.occurred_at as at, r.created_at as "receivedAt",
                    r.version, u.full_name as actor, ${values} as data
                    from ${sql.identifier(table)} r left join users u on u.id = r.created_by
                    where r.farm_id = ${farmId} and r.cycle_id = ${cycle.id} and r.deleted_at is null and r.local_date between ${from} and ${to}`,
                ),
                sql` union all `,
              )}
              union all
              select a.id::text || ':action', 'aerator', a.action_at, null, 1, u.full_name, '{}'::jsonb
                from oxygen_alerts a left join users u on u.id = a.author_id
                where a.farm_id = ${farmId} and a.pond_id = ${pondId} and a.action_at is not null
                  and (a.action_at at time zone ${farm.zone})::date between ${from} and ${to}
              union all
              select a.id::text || ':' || c.n, 'recheck', (c.r->>'at')::timestamptz, null, 1, u.full_name,
                  jsonb_build_object('oxygenMgL', (c.r->>'oxygen')::float8)
                from oxygen_alerts a cross join lateral jsonb_array_elements(a.rechecks) with ordinality c(r, n)
                left join users u on u.id = a.author_id
                where a.farm_id = ${farmId} and a.pond_id = ${pondId}
                  and ((c.r->>'at')::timestamptz at time zone ${farm.zone})::date between ${from} and ${to}
            ) records order by at desc, id desc limit 300`)
        ).rows;
        return {
          ...base,
          biometry: biometry ?? null,
          survival: survival ?? null,
          feedTotalKg: feed?.kg ?? 0,
          // Biomass is what stands in the pond: the harvests of this cycle come off it (م۳-۳).
          harvestKg: harvested?.kg ?? 0,
          facts,
          days,
          records,
        };
      },
      { snapshot: true },
    );
  }
}
