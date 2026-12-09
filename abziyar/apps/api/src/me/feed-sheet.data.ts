import { addDays, daysBetween, feedSheet, nextSuggestedKg, type SheetDay, type SheetDayInput } from '@abziyar/domain';
import { sql } from 'drizzle-orm';
import type { Tx } from './advisor.data';

type Input = { d: string; feedingFcr: number | null; fcr: number | null; feedingPct: number | null; nextWeightG: number | null;
  targetGainG: number | null; targetDays: number | null; by: string | null; at: string };

export interface FeedSheet {
  cycleId: string;
  pondId: string;
  pond: string;
  stockedOn: string;
  stockedCount: number;
  /** One row per cycle day up to today (or the closing day), as the workbook's «غذادهی روزانه» block. */
  days: (SheetDay & { date: string })[];
  /** Tomorrow's غذای پیشنهادی before its feed is given (the next row's E with no feed yet). */
  tomorrowKg: number | null;
  /** The numbers the owner or Abziyar staff set (feeding FCR, typed FCR or percent, forecast, growth target). */
  inputs: Input[];
}

/**
 * The farm workbook for one cycle, from the app's own records: the day's feed (D), the measured biometries (J), harvested
 * and dead kg so far (N; an old counted loss is weighed at that day's measured weight) and the team's inputs. The feeding
 * FCR, a typed FCR and a typed percent hold from their day until changed (the workbook fills them down); a typed forecast
 * and a growth target are for their own day. Day 1 without a biometry takes the stocking weight. Feeding FCR starts at 1,
 * as in the workbook.
 */
export async function loadFeedSheet(tx: Tx, farmId: string, cycleId: string): Promise<FeedSheet | null> {
  const [c] = (
    await tx.execute<{
      cycleId: string; pondId: string; pond: string; stockedOn: string; stockedCount: number; until: string; initialG: number | null;
      feed: { d: string; kg: number }[]; bio: { d: string; g: number }[]; out: { d: string; kg: number | null; n: number | null }[];
      inputs: Input[];
    }>(sql`
      select c.id::text as "cycleId", c.pond_id::text as "pondId", p.label as pond, c.stocked_on::text as "stockedOn",
        c.stocked_count as "stockedCount", least(coalesce(c.closed_on, app.farm_day(c.farm_id)), app.farm_day(c.farm_id))::text as until,
        (c.initial_weight_mg / 1000)::float8 as "initialG",
        coalesce((select jsonb_agg(jsonb_build_object('d', d, 'kg', kg) order by d) from (select local_date::text as d,
          sum(feed_kg)::float8 as kg from feedings where farm_id = c.farm_id and cycle_id = c.id and deleted_at is null group by local_date) f), '[]') as feed,
        coalesce((select jsonb_agg(jsonb_build_object('d', local_date, 'g', avg_weight_g::float8) order by local_date) from biometries
          where farm_id = c.farm_id and cycle_id = c.id and deleted_at is null), '[]') as bio,
        coalesce((select jsonb_agg(jsonb_build_object('d', d, 'kg', kg, 'n', n) order by d) from (
          select local_date::text as d, weight_kg::float8 as kg, null::float8 as n from harvests where farm_id = c.farm_id and cycle_id = c.id and deleted_at is null
          union all
          select local_date::text, weight_kg::float8, count::float8 from mortalities where farm_id = c.farm_id and cycle_id = c.id and deleted_at is null) o), '[]') as out,
        coalesce((select jsonb_agg(jsonb_build_object('d', i.local_date, 'feedingFcr', i.feeding_fcr::float8, 'fcr', i.fcr::float8,
          'feedingPct', i.feeding_pct::float8, 'nextWeightG', i.next_weight_g::float8, 'targetGainG', i.target_gain_g::float8,
          'targetDays', i.target_days, 'by', u.full_name, 'at', i.set_at) order by i.local_date)
          from feed_sheet_inputs i left join users u on u.id = i.set_by where i.farm_id = c.farm_id and i.cycle_id = c.id), '[]') as inputs
      from pond_cycles c join ponds p on p.id = c.pond_id and p.farm_id = c.farm_id
      where c.id = ${cycleId}::uuid and c.farm_id = ${farmId}::uuid and c.deleted_at is null`)
  ).rows;
  if (!c) return null;
  const n = Math.max(1, daysBetween(c.stockedOn, c.until) + 1);
  const feed = new Map(c.feed.map((f) => [f.d, f.kg]));
  const bio = new Map(c.bio.map((b) => [b.d, b.g]));
  const weightOn = (d: string) => (c.bio.filter((b) => b.d <= d).at(-1) ?? c.bio[0])?.g ?? c.initialG ?? null;
  const removedOn = (d: string) => c.out.filter((o) => o.d === d).reduce((s, o) => {
    if (o.kg != null) return s + o.kg;
    const w = weightOn(d);
    return s + (o.n != null && w ? (o.n * w) / 1000 : 0);
  }, 0);
  const inputs = new Map(c.inputs.map((i) => [String(i.d).slice(0, 10), i]));
  let feedingFcr = 1, fcr: number | null = null, pct: number | null = null, removed = 0;
  const rows: SheetDayInput[] = [];
  const dates: string[] = [];
  for (let i = 0; i < n; i++) {
    const d = addDays(c.stockedOn, i);
    const set = inputs.get(d);
    if (set?.feedingFcr != null) feedingFcr = set.feedingFcr;
    if (set?.fcr != null) fcr = set.fcr;
    if (set?.feedingPct != null) pct = set.feedingPct;
    removed += removedOn(d);
    dates.push(d);
    rows.push({
      feedKg: feed.get(d) ?? 0, feedingFcr, fcr, feedingPct: pct, removedKgToDate: removed,
      biometryG: bio.get(d) ?? (i === 0 ? c.initialG : null), nextWeightG: set?.nextWeightG ?? null,
      targetGainG: set?.targetGainG ?? null, targetDays: set?.targetDays ?? null,
    });
  }
  const days = feedSheet(rows).map((r, i) => ({ ...r, date: dates[i]! }));
  return {
    cycleId: c.cycleId, pondId: c.pondId, pond: c.pond, stockedOn: c.stockedOn, stockedCount: c.stockedCount, days,
    tomorrowKg: nextSuggestedKg(days, pct), inputs: c.inputs,
  };
}

/**
 * ک۳-۱ fallback: the workbook's suggestion for the open cycles the advisor has no plan for, split evenly over the
 * pond's meals of its last fed day (4 when unknown). «Today» is the sheet as of yesterday, so today's feed does not
 * move its own target.
 */
export async function sheetTargets(tx: Tx, farmId: string, day: string, skip: Set<string>) {
  const open = (
    await tx.execute<{ cycleId: string; meals: number | null }>(sql`
      select c.id::text as "cycleId", (select count(*) filter (where feed_kg > 0)::int from feedings f where f.farm_id = c.farm_id
        and f.cycle_id = c.id and f.deleted_at is null and f.local_date = (select max(local_date) from feedings g where g.farm_id = c.farm_id
        and g.cycle_id = c.id and g.deleted_at is null and g.local_date < ${day}::date and g.feed_kg > 0)) as meals
      from pond_cycles c where c.farm_id = ${farmId}::uuid and c.closed_on is null and c.deleted_at is null`)
  ).rows.filter((r) => !skip.has(r.cycleId));
  const out: { cycleId: string; meal: number; kg: number }[] = [];
  for (const { cycleId, meals } of open) {
    const s = await loadFeedSheet(tx, farmId, cycleId);
    if (!s) continue;
    const before = s.days.filter((r) => r.date < day);
    if (!before.length) continue;
    const kg = nextSuggestedKg(before, s.inputs.filter((i) => String(i.d).slice(0, 10) < day && i.feedingPct != null).at(-1)?.feedingPct);
    const m = meals && meals > 0 ? meals : 4;
    if (kg != null && kg > 0) for (let i = 1; i <= m; i++) out.push({ cycleId, meal: i, kg: Math.round((kg / m) * 10) / 10 });
  }
  return out;
}
