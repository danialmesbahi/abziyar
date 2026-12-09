import { type CycleFacts, standingBiomassKg, survivalFraction } from '@abziyar/domain';
import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  Get,
  Inject,
  Param,
  Query,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  type Db,
  farms,
  farmSync,
  biometries,
  feedings,
  mortalities,
  memberships,
  syncOps,
  survivalEstimates,
  pondCycles,
  ponds,
  waterReadings,
  waterExchanges,
  pondNotes,
  users,
  sessions,
  withUser,
} from '@abziyar/db';
import { and, between, desc, eq, inArray, isNull, lte, lt, or, sql } from 'drizzle-orm';
import { Auth, AuthGuard } from '../auth/auth.guard';
import type { AccessClaims } from '../auth/tokens';
import { DB } from '../db/db.module';
import { PLAN_READY, planTargets } from './advisor.data';
import { sheetTargets } from './feed-sheet.data';

/** Who am I, and on which farms with which role. Read through RLS as the user. */
type Model = {
  initialWeightMg: number | null;
  lost: { date: string; count: number | null; weightKg: number | null }[];
  bio: { date: string; avgWeightG: number }[];
  cuts: { date: string; weightKg: number; final: boolean; sampleAvgWeightG: number | null }[];
  moves: { date: string; count: number; weightKg: number; out: boolean }[];
};

/** Standing biomass and survival of an open cycle by the population model: losses and harvests come off automatically. */
function population(stockedCount: number | null, m: Model | null) {
  if (stockedCount == null || !m) return null;
  const facts: CycleFacts = {
    stockedCount,
    stockedBiomassKg: (stockedCount * (m.initialWeightMg ?? 0)) / 1e6,
    transfersIn: m.moves.filter((t) => !t.out),
    transfersOut: m.moves.filter((t) => t.out),
    harvests: m.cuts.map((h) => ({ ...h, sampleAvgWeightG: h.sampleAvgWeightG ?? undefined })),
    latestSurvival: null,
    latestBiometry: m.bio.at(-1) ?? null,
    totalFeedKg: 0,
    mortalities: m.lost,
    biometries: m.bio,
  };
  const b = standingBiomassKg(facts);
  const s = survivalFraction(facts);
  return {
    biomassKg: b.ok ? Math.round(b.value) : null,
    survivalPct: s.ok ? Math.round(s.value * 1000) / 10 : null,
    lostKg: m.lost.reduce((t, x) => t + (x.weightKg ?? 0), 0),
  };
}

@Controller('me')
@UseGuards(AuthGuard)
export class MeController {
  constructor(@Inject(DB) private readonly db: Db) {}

  @Get('farms/:farmId/records')
  records(@Auth() auth:AccessClaims,@Param('farmId',ParseUUIDPipe) farmId:string) {
    return withUser(this.db,auth.userId,async tx=>{
      const [farm]=await tx.select({day:sql<string>`(now() at time zone ${farms.timeZone})::date::text`}).from(farms).where(eq(farms.id,farmId));
      if(!farm)throw new ForbiddenException();
      const sources=[
        {table:waterReadings,kind:'water_readings',values:sql`jsonb_build_object('slot',slot,'oxygenMgL',oxygen_mg_l,'tempC',temp_c,'skipReason',skip_reason)`},
        {table:feedings,kind:'feedings',values:sql`jsonb_build_object('meal',meal,'feedKg',feed_kg,'skipReason',skip_reason)`},
        {table:mortalities,kind:'mortalities',values:sql`jsonb_build_object('count',count,'weightKg',weight_kg)`},
        {table:waterExchanges,kind:'water_exchanges',values:sql`jsonb_build_object('percent',percent)`},
        {table:pondNotes,kind:'pond_notes',values:sql`jsonb_build_object('body',body)`},
        {table:biometries,kind:'biometries',values:sql`jsonb_build_object('sampleCount',sample_count,'avgWeightG',avg_weight_g)`},
        {table:survivalEstimates,kind:'survival_estimates',values:sql`jsonb_build_object('survivalPct',survival_pct,'method',method)`},
      ];
      const rows=await tx.execute(sql`
        select * from (
          ${sql.join(sources.map(({table,kind,values})=>sql`select ${table.id} as id,${kind}::text as kind,p.label as pond,
            ${table.occurredAt} as at,${table.createdAt} as "receivedAt",${table.version} as version,u.full_name as actor,${values} as data
            from ${table} join ponds p on p.id=${table.pondId} left join users u on u.id=${table.createdBy}
            where ${table.farmId}=${farmId} and ${table.createdBy}=${auth.userId} and ${table.localDate}=${farm.day} and ${table.deletedAt} is null`),sql` union all `)}
          union all select e.id,'stock',null,e.created_at,e.created_at,1,u.full_name,
            jsonb_build_object('kg',e.delta_kg,'name',i.name,'counted',e.counted_kg is not null)
            from feed_stock_entries e join feed_items i on i.id=e.item_id left join users u on u.id=e.actor_id
            where e.farm_id=${farmId} and e.actor_id=${auth.userId} and e.local_date=${farm.day}
        ) records order by at desc,id desc`);
      return {day:farm.day,rows:rows.rows};
    },{snapshot:true});
  }

  @Get('farms/:farmId/morning')
  morning(
    @Auth() auth: AccessClaims,
    @Param('farmId', ParseUUIDPipe) farmId: string,
    @Query('slot') slot?: string,
  ) {
    return withUser(this.db, auth.userId, async (tx) => {
      const [farm] = await tx
        .select({
          epoch: farmSync.epoch,
          dailySchedule: farms.dailySchedule,
          criticalSteps: farms.criticalSteps,
          timeZone: farms.timeZone,
          province: farms.province,
          county: farms.county,
          threshold: farms.oxygenThreshold,
          mortalityThreshold: farms.mortalityThreshold,
          day: sql<string>`(now() at time zone ${farms.timeZone})::date::text`,
        })
        .from(farms)
        .innerJoin(farmSync, eq(farmSync.farmId, farms.id))
        .where(eq(farms.id, farmId));
      if (!farm) throw new ForbiddenException();
      const directory = await tx
        .select({
          id: ponds.id,
          label: ponds.label,
          type: ponds.type,
          areaM2: ponds.areaM2,
          depthM: ponds.depthM,
          threshold: ponds.oxygenThreshold,
          mortalityThreshold: ponds.mortalityThreshold,
          cycleId: pondCycles.id,
          stockedOn: pondCycles.stockedOn,
        })
        .from(ponds)
        .leftJoin(
          pondCycles,
          and(
            eq(pondCycles.pondId, ponds.id),
            eq(pondCycles.farmId, farmId),
            isNull(pondCycles.deletedAt),
            isNull(pondCycles.closedOn),
            lte(pondCycles.stockedOn, farm.day),
          ),
        )
        .where(eq(ponds.farmId, farmId))
        .orderBy(ponds.sortOrder, ponds.label, ponds.id);
      const active = directory.flatMap((p) => (p.cycleId ? [{ ...p, cycleId: p.cycleId }] : []));
      const meals = await tx
        .select({
          id: feedings.cycleId,
          count: sql<number>`count(*)::int`,
          weight: sql<number>`sum(${feedings.feedKg})::float8`,
        })
        .from(feedings)
        .where(and(eq(feedings.farmId, farmId), eq(feedings.localDate, farm.day), isNull(feedings.deletedAt)))
        .groupBy(feedings.cycleId);
      const losses = await tx
        .select({ id: mortalities.cycleId, count: sql<number>`sum(${mortalities.weightKg})::float8` })
        .from(mortalities)
        .where(
          and(
            eq(mortalities.farmId, farmId),
            eq(mortalities.localDate, farm.day),
            isNull(mortalities.deletedAt),
          ),
        )
        .groupBy(mortalities.cycleId);
      const samples = await tx
        .selectDistinctOn([biometries.cycleId], {
          id: biometries.cycleId,
          day: biometries.localDate,
          weight: biometries.avgWeightG,
        })
        .from(biometries)
        .where(
          and(
            eq(biometries.farmId, farmId),
            lte(biometries.localDate, farm.day),
            isNull(biometries.deletedAt),
          ),
        )
        .orderBy(biometries.cycleId, desc(biometries.localDate));
      const estimates = await tx.selectDistinctOn([survivalEstimates.cycleId], {
        cycleId: survivalEstimates.cycleId, day: survivalEstimates.localDate,
        percent: survivalEstimates.survivalPct, method: survivalEstimates.method,
      }).from(survivalEstimates).where(and(eq(survivalEstimates.farmId, farmId),
        lte(survivalEstimates.localDate, farm.day), isNull(survivalEstimates.deletedAt)))
        .orderBy(survivalEstimates.cycleId, desc(survivalEstimates.localDate));
      const survivalByCycle = new Map(estimates.map(({ cycleId, ...estimate }) => [cycleId, estimate]));
      // A cycle's last feed remains its default even when no feeding was recorded yesterday.
      const lastFeeds = await tx.selectDistinctOn([feedings.cycleId], {
        cycleId: feedings.cycleId, itemId: feedings.feedItemId,
      }).from(feedings).where(and(eq(feedings.farmId, farmId), lt(feedings.localDate, farm.day),
        sql`${feedings.feedItemId} is not null`, isNull(feedings.deletedAt)))
        .orderBy(feedings.cycleId, desc(feedings.localDate), desc(feedings.meal));
      const lastItems = new Map(lastFeeds.map((r) => [r.cycleId,r.itemId]));
      const recentMeals = await tx
        .select({
          cycleId: feedings.cycleId,
          meal: feedings.meal,
          day: feedings.localDate,
          kg: feedings.feedKg,
          itemId: feedings.feedItemId,
          skipReason: feedings.skipReason,
          occurredAt: feedings.occurredAt,
        })
        .from(feedings)
        .where(
          and(
            eq(feedings.farmId, farmId),
            between(feedings.localDate, sql`(${farm.day}::date-1)`, farm.day),
            isNull(feedings.deletedAt),
          ),
        )
        .orderBy(feedings.localDate, feedings.meal);
      const morning = await tx
        .select({
          id: waterReadings.cycleId,
          slot: waterReadings.slot,
          oxygen: waterReadings.oxygenMgL,
          temp: waterReadings.tempC,
          skipped: waterReadings.skipReason,
          actionAt: waterReadings.aeratorStartedAt,
          occurredAt: waterReadings.occurredAt,
          submittedAt: waterReadings.submittedAt,
          receivedAt: waterReadings.createdAt,
        })
        .from(waterReadings)
        .where(
          and(
            eq(waterReadings.farmId, farmId),
            eq(waterReadings.localDate, farm.day),
            // م۲-۳: the evening round shows on the owner's card once the day is closed.
            inArray(waterReadings.slot, ['morning', 'evening']),
            isNull(waterReadings.deletedAt),
          ),
        );
      const recordTables = [waterReadings, waterExchanges, feedings, mortalities, biometries, survivalEstimates];
      const byType = await tx.execute<{count:number}>(sql`
        select coalesce(sum(n),0)::int as count from (
          ${sql.join(recordTables.map(table => sql`select count(*) n from ${table}
            where ${table.farmId}=${farmId} and ${table.localDate}=${farm.day}
              and ${table.createdBy}=${auth.userId} and ${table.deletedAt} is null`),sql` union all `)}
          union all select count(*) from feed_stock_entries
          where farm_id=${farmId} and local_date=${farm.day} and actor_id=${auth.userId}
        ) totals`);
      const mealCount = new Map(meals.map((r) => [r.id, r]));
      const lossCount = new Map(losses.map((r) => [r.id, r.count]));
      const sampleByCycle = new Map(samples.map((r) => [r.id, { day: r.day, weight: r.weight }]));
      const morningByCycle = new Map(morning.filter((r) => r.slot === 'morning').map(({ id, slot: _slot, ...r }) => [id, r]));
      const eveningByCycle = new Map(
        morning.filter((r) => r.slot === 'evening').map((r) => [r.id, { oxygen: r.oxygen, temp: r.temp, skipped: r.skipped }]),
      );
      // Older standalone entries may contain only one metric. Select each metric's
      // latest usable value independently, including the previous evening.
      const latest = (
        column: typeof waterReadings.oxygenMgL | typeof waterReadings.tempC,
        low: number,
        high: number,
      ) =>
        tx
          .selectDistinctOn([waterReadings.cycleId], {
            cycleId: waterReadings.cycleId,
            day: waterReadings.localDate,
            slot: waterReadings.slot,
            at: waterReadings.occurredAt,
            value: column,
          })
          .from(waterReadings)
          .where(
            and(
              eq(waterReadings.farmId, farmId),
              slot === 'evening'
                ? or(
                    lt(waterReadings.localDate, farm.day),
                    and(eq(waterReadings.localDate, farm.day), eq(waterReadings.slot, 'morning')),
                  )
                : lt(waterReadings.localDate, farm.day),
              isNull(waterReadings.deletedAt),
              between(column, low, high),
            ),
          )
          .orderBy(waterReadings.cycleId, desc(waterReadings.localDate), desc(waterReadings.slot));
      const oxygen = new Map((await latest(waterReadings.oxygenMgL, 0, 20)).map((v) => [v.cycleId, v]));
      const temps = new Map((await latest(waterReadings.tempC, 5, 45)).map((v) => [v.cycleId, v]));
      // ک۹-۱: «آخرین دوره: برداشت نهایی ۲۸ مرداد»; ک۹-۴: the latest harvest of an open cycle; ک۹-۲: the farm's hatcheries.
      const cycleFacts = (
        await tx.execute<{
          pondId: string; lastClosedOn: string | null; harvest: { day: string; kg: number; kind: string } | null;
          stockedCount: number | null; cycleFeedKg: number | null; transferIn: Record<string, unknown> | null;
          model: Model | null;
        }>(sql`
          select p.id as "pondId",
            oc.stocked_count as "stockedCount",
            (select coalesce(sum(f.feed_kg), 0)::float8 from feedings f where f.cycle_id = oc.id and f.deleted_at is null) as "cycleFeedKg",
            -- The population model's inputs (2026-12-09): biomass and survival are worked out, never entered.
            case when oc.id is not null then jsonb_build_object(
              'initialWeightMg', oc.initial_weight_mg::float8,
              'lost', coalesce((select jsonb_agg(jsonb_build_object('date', m.local_date::text, 'count', m.count, 'weightKg', m.weight_kg::float8))
                from mortalities m where m.cycle_id = oc.id and m.deleted_at is null), '[]'::jsonb),
              'bio', coalesce((select jsonb_agg(jsonb_build_object('date', b.local_date::text, 'avgWeightG', b.avg_weight_g::float8) order by b.local_date)
                from biometries b where b.cycle_id = oc.id and b.deleted_at is null and b.local_date <= ${farm.day}::date), '[]'::jsonb),
              'cuts', coalesce((select jsonb_agg(jsonb_build_object('date', h.local_date::text, 'weightKg', h.weight_kg::float8, 'final', h.kind = 'final',
                  'sampleAvgWeightG', coalesce(h.avg_weight_g, 1000 / h.count_per_kg)::float8) order by h.local_date)
                from harvests h where h.cycle_id = oc.id and h.deleted_at is null), '[]'::jsonb),
              'moves', coalesce((select jsonb_agg(jsonb_build_object('date', t.local_date::text, 'count', t.count, 'weightKg', t.weight_kg::float8,
                  'out', t.cycle_id = oc.id))
                from transfers t where t.deleted_at is null and (t.cycle_id = oc.id or t.to_cycle_id = oc.id)), '[]'::jsonb)
            ) end as model,
            -- ک۱۲-۴: a cycle that began with a transfer carries its source's facts and its share of the source's feed.
            (select jsonb_build_object(
                'from', sp.label, 'fromType', sp.type, 'day', min(t.local_date)::text, 'at', min(t.occurred_at),
                'by', min(u.full_name), 'count', sum(t.count), 'weightKg', sum(t.weight_kg)::float8,
                'avgWeightG', max(t.avg_weight_g)::float8, 'sourceStockedOn', sc.stocked_on::text,
                'sourceHatchery', sc.hatchery, 'sourceCount', sc.stocked_count,
                'feedTotalKg', (select coalesce(sum(f.feed_kg), 0)::float8 from feedings f where f.cycle_id = sc.id and f.deleted_at is null),
                'share', sum(t.count)::float8 / nullif((select sum(a.count) from transfers a where a.cycle_id = sc.id and a.deleted_at is null), 0))
              from transfers t join pond_cycles sc on sc.id = t.cycle_id join ponds sp on sp.id = sc.pond_id
              left join users u on u.id = t.created_by
              where t.to_cycle_id = oc.id and t.deleted_at is null
              group by sp.label, sp.type, sc.id, sc.stocked_on, sc.hatchery, sc.stocked_count) as "transferIn",
            (select max(c.closed_on)::text from pond_cycles c where c.pond_id = p.id and c.farm_id = ${farmId}
              and c.deleted_at is null and c.closed_on is not null) as "lastClosedOn",
            (select jsonb_build_object('day', h.local_date::text, 'kg', h.weight_kg::float8, 'kind', h.kind)
              from harvests h join pond_cycles c on c.id = h.cycle_id
              where h.pond_id = p.id and h.farm_id = ${farmId} and h.deleted_at is null and c.closed_on is null and c.deleted_at is null
              order by h.local_date desc, h.occurred_at desc limit 1) as harvest
          from ponds p left join pond_cycles oc on oc.pond_id = p.id and oc.farm_id = ${farmId} and oc.closed_on is null
            and oc.deleted_at is null
          where p.farm_id = ${farmId}`)
      ).rows;
      const factsByPond = new Map(cycleFacts.map((r) => [r.pondId, r]));
      const worked = new Map(cycleFacts.map((r) => [r.pondId, population(r.stockedCount, r.model)]));
      const hatcheries = (
        await tx.execute<{ name: string }>(sql`
          select hatchery as name from pond_cycles where farm_id = ${farmId} and hatchery is not null and deleted_at is null
          group by hatchery order by max(created_at) desc limit 20`)
      ).rows.map((r) => r.name);
      const { dailySchedule, ...context } = farm;
      const schedule =
        dailySchedule?.day === farm.day && Array.isArray(dailySchedule.items)
          ? dailySchedule.items
              .filter(
                (s) =>
                  s &&
                  typeof s.title === 'string' &&
                  s.title.trim() &&
                  (s.time == null || /^([01]\d|2[0-3]):[0-5]\d$/.test(s.time)),
              )
              .sort((a, b) => (a.time ?? '99').localeCompare(b.time ?? '99'))
          : [];
      // Oxygen and temperature are read twice a day (Mahdi, 2026-12-09): the evening round is always on the expert's
      // list, at the owner's time when the schedule has it, otherwise last.
      if (!schedule.some((s) => s.title === 'اکسیژن و دمای عصر')) schedule.push({ title: 'اکسیژن و دمای عصر' });
      const cycles = new Set(active.map((p) => p.cycleId));
      const published = dailySchedule?.day === farm.day && Array.isArray(dailySchedule.publishedFeedTargets)
        ? dailySchedule.publishedFeedTargets
        // ک۳-۱: otherwise the smart advisor's plan for today (د۱), split evenly over its meals, and for the ponds it has
        // no plan for, the farm workbook's suggested feed (غذای پیشنهادی, feed-sheet.ts).
        : await (async () => {
            const plan = await planTargets(tx, farmId, farm.day);
            return [...plan, ...(await sheetTargets(tx, farmId, farm.day, new Set(plan.map((t) => t.cycleId))))];
          })();
      const feedTargets = published.filter((target) =>
            target && cycles.has(target.cycleId) && Number.isInteger(target.meal) && target.meal >= 1 &&
            target.meal <= 12 && Number.isFinite(target.kg) && target.kg > 0 && target.kg <= 5000);
      // د۱-۱ NOTE 1: from 19:00 farm time the «امروز» page offers tomorrow's plan.
      const [clock] = (await tx.execute<{ t: string }>(sql`select to_char(now() at time zone time_zone, 'HH24:MI') as t from farms where id = ${farmId}::uuid`)).rows;
      // The phone's «همه رسید | دیروز ۲۱:۴۰»: when this user's last record reached the server.
      const [lastReceipt] = await tx.select({ at: sql<string | null>`max(${syncOps.receivedAt})` }).from(syncOps)
        .where(and(eq(syncOps.farmId, farmId), eq(syncOps.userId, auth.userId)));
      // ک۸-۴ «گوشی شما»: this person's most recently seen phone (a web sign-in is labelled «وب») and its last push.
      const [phone] = await tx.select({ label: sessions.deviceLabel, sentAt: sessions.queuedAt }).from(sessions)
        .where(and(eq(sessions.userId, auth.userId), isNull(sessions.revokedAt), sql`coalesce(${sessions.deviceLabel}, '') not like 'وب%'`))
        .orderBy(sql`${sessions.lastSeenAt} desc nulls last`).limit(1);
      return {
        ...context,
        lastReceivedAt: lastReceipt?.at ? new Date(lastReceipt.at).toISOString() : null,
        phone: phone ? { label: phone.label && phone.label !== 'abziyar-app' ? phone.label : null,
          sentAt: phone.sentAt ? new Date(phone.sentAt).toISOString() : null } : null,
        schedule,
        feedTargets,
        planReady: !!clock && clock.t >= PLAN_READY,
        recentMeals,
        activityCount:byType.rows[0]?.count ?? 0,
        hatcheries,
        directory: directory.map(({ id, label, cycleId, stockedOn, threshold, mortalityThreshold, type, areaM2, depthM }) => ({
          type, areaM2, depthM, mortalityThreshold,
          lastClosedOn: factsByPond.get(id)?.lastClosedOn ?? null,
          harvest: cycleId ? (factsByPond.get(id)?.harvest ?? null) : null,
          stockedCount: cycleId ? (factsByPond.get(id)?.stockedCount ?? null) : null,
          cycleFeedKg: cycleId ? (factsByPond.get(id)?.cycleFeedKg ?? null) : null,
          transferIn: cycleId ? (factsByPond.get(id)?.transferIn ?? null) : null,
          id,
          label,
          cycleId,
          stockedOn,
          threshold,
          meals: cycleId ? (mealCount.get(cycleId)?.count ?? 0) : 0,
          feedKg: cycleId ? (mealCount.get(cycleId)?.weight ?? null) : null,
          mortalities: cycleId ? (lossCount.get(cycleId) ?? null) : null,
          survival: cycleId ? (survivalByCycle.get(cycleId) ?? null) : null,
          biomassKg: cycleId ? (worked.get(id)?.biomassKg ?? null) : null,
          survivalPct: cycleId ? (worked.get(id)?.survivalPct ?? null) : null,
          lostKg: cycleId ? (worked.get(id)?.lostKg ?? null) : null,
          sample: cycleId ? (sampleByCycle.get(cycleId) ?? null) : null,
          morning: cycleId ? (morningByCycle.get(cycleId) ?? null) : null,
          evening: cycleId ? (eveningByCycle.get(cycleId) ?? null) : null,
        })),
        ponds: active.map((p) => {
          const o = oxygen.get(p.cycleId),
            t = temps.get(p.cycleId);
          const done = morning.find((r) => r.id === p.cycleId && r.slot === (slot === 'evening' ? 'evening' : 'morning') && (r.skipped != null || (r.oxygen != null && r.temp != null)));
          return {
            ...p,
            lastFeedItemId: lastItems.get(p.cycleId) ?? null,
            // This slot's reading already on the server, so a phone that did not send the round still sees it done.
            today: done ? { oxygen: done.oxygen, temp: done.temp, skipped: done.skipped, occurredAt: new Date(done.occurredAt).toISOString() } : null,
            previous:
              o || t
                ? {
                    oxygen: o?.value ?? null,
                    temp: t?.value ?? null,
                    day: (o ?? t)!.day,
                    oxygenDay: o?.day,
                    tempDay: t?.day,
                    oxygenSlot: o?.slot,
                    tempSlot: t?.slot,
                    oxygenAt: o?.at,
                    tempAt: t?.at,
                  }
                : null,
          };
        }),
      };
    });
  }

  @Get('farms/:farmId/staff')
  staff(@Auth() auth: AccessClaims, @Param('farmId', ParseUUIDPipe) farmId: string) {
    return withUser(this.db, auth.userId, async (tx) => {
      const [owner] = await tx.select({ role: memberships.role }).from(memberships)
        .where(and(eq(memberships.farmId, farmId), eq(memberships.userId, auth.userId),
          isNull(memberships.revokedAt)));
      if (owner?.role !== 'owner') throw new ForbiddenException();
      const members = await tx.select({
        id: memberships.userId, role: memberships.role, hasStorekeeperRole: memberships.hasStorekeeperRole, revokedAt: memberships.revokedAt, createdAt: memberships.createdAt,
        name: users.fullName, mobile: users.mobile,
      }).from(memberships).leftJoin(users, eq(users.id, memberships.userId))
        .where(eq(memberships.farmId, farmId)).orderBy(memberships.revokedAt, users.fullName, memberships.userId);
      const receipts = await tx.selectDistinctOn([syncOps.userId], {
        id: syncOps.userId, receivedAt: syncOps.receivedAt,
      }).from(syncOps).where(eq(syncOps.farmId, farmId)).orderBy(syncOps.userId, desc(syncOps.receivedAt));
      const last = new Map(receipts.map((r) => [r.id, r.receivedAt]));
      // Board م۲-۲ «گوشی‌ها»: the label of each member's most recently seen signed-in device.
      const devices = members.length
        ? await tx
            .selectDistinctOn([sessions.userId], { id: sessions.userId, label: sessions.deviceLabel, queued: sessions.queued, queuedAt: sessions.queuedAt })
            .from(sessions)
            .where(and(inArray(sessions.userId, members.map((m) => m.id)), isNull(sessions.revokedAt)))
            .orderBy(sessions.userId, sql`${sessions.lastSeenAt} desc nulls last`)
        : [];
      const device = new Map(devices.map((d) => [d.id, d]));
      // م۵-۱ «در انتظار ورود»: invited, never signed in on any device.
      const seen = members.length
        ? new Set((await tx.selectDistinct({ id: sessions.userId }).from(sessions)
            .where(inArray(sessions.userId, members.map((m) => m.id)))).map((r) => r.id))
        : new Set<string>();
      return members.map((m) => ({ ...m, lastReceivedAt: last.get(m.id) ?? null, device: device.get(m.id)?.label ?? null,
        queued: device.get(m.id)?.queued ?? null, queuedAt: device.get(m.id)?.queuedAt ?? null,
        signedIn: seen.has(m.id) }));
    });
  }

  @Get()
  get(@Auth() auth: AccessClaims) {
    return withUser(this.db, auth.userId, async (tx) => {
      const [user] = await tx
        .select({ id: users.id, mobile: users.mobile, fullName: users.fullName, staff: users.isPlatformStaff })
        .from(users)
        .where(eq(users.id, auth.userId));
      const farmRows = await tx
        .select({
          id: farms.id,
          name: farms.name,
          role: memberships.role,
          hasStorekeeperRole: memberships.hasStorekeeperRole,
          joinedAt: memberships.createdAt,
          // ع۱-۱: roles are given by the farm's owner only (م۵), so the owner is who invited.
          invitedBy: sql<string | null>`case when ${memberships.role} = 'owner' then null else (select u.full_name from memberships o
            join users u on u.id = o.user_id where o.farm_id = ${farms.id} and o.role = 'owner' and o.revoked_at is null limit 1) end`,
          pondCount: tx.$count(ponds, eq(ponds.farmId, farms.id)),
        })
        .from(memberships)
        .innerJoin(farms, eq(farms.id, memberships.farmId))
        .where(and(eq(memberships.userId, auth.userId), isNull(memberships.revokedAt)))
        .orderBy(farms.name);
      // ش۴, ش۱: someone with no farm of their own may be a consultant, or invited to become one.
      const consultant = (await tx.execute<{ state: string | null }>(sql`select app.consultant_state() as state`)).rows[0]?.state ?? null;
      // ت۱ to ت۵: the Abziyar team opens its panel.
      const staff = user?.staff;
      const me = user && { id: user.id, mobile: user.mobile, fullName: user.fullName };
      return { user: me, farms: farmRows, consultant, ...(staff ? { staff: true } : {}) };
    });
  }

  /** ع۱-۱ and ع۱-۴: the person changes their own name; nobody else does. */
  @Post('profile')
  profile(@Auth() auth: AccessClaims, @Body() body: { fullName?: unknown }) {
    const name = typeof body?.fullName === 'string' ? body.fullName.trim().replace(/\s+/g, ' ') : '';
    if (name.length < 2 || name.length > 80) throw new BadRequestException({ code: 'invalid_name' });
    return withUser(this.db, auth.userId, async (tx) => {
      await tx.update(users).set({ fullName: name }).where(eq(users.id, auth.userId));
      return { fullName: name };
    });
  }
}
