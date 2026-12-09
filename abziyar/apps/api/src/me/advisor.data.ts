import {
  addDays, type AdvisorPond, cycleDay, forecast, planTomorrow, readiness,
} from '@abziyar/domain';
import { sql } from 'drizzle-orm';

import type { withUser } from '@abziyar/db';

export type Tx = Parameters<Parameters<typeof withUser>[2]>[0];

export interface FarmPonds {
  today: string;
  clock: string;
  role: string | null;
  name: string;
  userName: string | null;
  /** Ponds with an open cycle. */
  ponds: AdvisorPond[];
  /** Ponds with no open cycle, by label. */
  idle: { pondId: string; label: string }[];
  /** «به‌روز ۷:۳۰ بعد از دور صبح»: when today's morning round was last sent, farm time. */
  updatedAt: string | null;
}

/** Everything the advisor reads for a farm: the open cycles' last three weeks, all biometries and survival estimates. */
export async function loadFarm(tx: Tx, farmId: string, userId: string): Promise<FarmPonds | null> {
  const farm = (
    await tx.execute<{ today: string; clock: string; role: string | null; name: string; userName: string | null; updatedAt: string | null }>(sql`
      select (now() at time zone f.time_zone)::date::text as today, to_char(now() at time zone f.time_zone, 'HH24:MI') as clock, f.name,
        (select role::text from memberships where farm_id = f.id and user_id = ${userId}::uuid and revoked_at is null) as role,
        (select full_name from users where id = ${userId}::uuid) as "userName",
        (select to_char(max(w.submitted_at) at time zone f.time_zone, 'FMHH24:MI') from water_readings w where w.farm_id = f.id
          and w.slot = 'morning' and w.deleted_at is null and w.local_date = (now() at time zone f.time_zone)::date) as "updatedAt"
      from farms f where f.id = ${farmId}::uuid`)
  ).rows[0];
  if (!farm?.role) return null;
  const rows = (await tx.execute<InputRow>(sql`select * from app.advisor_input(${farmId}::uuid)`)).rows;
  return { ...farm, ...ponds(rows, farm.today) };
}

type InputRow = {
  pondId: string; label: string; areaM2: number | null; threshold: number; cycleId: string | null; stockedOn: string | null;
  stockedCount: number | null; feed: AdvisorPond['feed']; feedTotal: number; oxygen: AdvisorPond['oxygen']; temp: AdvisorPond['temp'];
  bio: AdvisorPond['bio']; survival: AdvisorPond['survival']; deaths: { d: string; n: number | null; kg?: number | null }[]; hCount: number; hKg: number;
  planned: number | null;
};

/** Losses weighed in kg (since 2026-12-09) become shrimp at that day's mean weight; counted ones stay as they are. */
function shrimp(deaths: { d: string; n: number | null; kg?: number | null }[], bio: { d: string; g: number }[]) {
  return deaths.map(({ d, n, kg }) => {
    const w = (bio.filter((b) => b.d <= d).at(-1) ?? bio[0])?.g;
    return { d, n: (n ?? 0) + (kg && w ? (Number(kg) * 1000) / w : 0) };
  });
}

function ponds(rows: InputRow[], today: string) {
  const num = <T extends { v?: unknown; g?: unknown; p?: unknown }>(xs: T[]) =>
    xs.map((x) => ({ ...x, ...(x.v != null && { v: Number(x.v) }), ...(x.g != null && { g: Number(x.g) }), ...(x.p != null && { p: Number(x.p) }) }));
  return {
    idle: rows.filter((r) => !r.cycleId).map((r) => ({ pondId: r.pondId, label: r.label })),
    ponds: rows.filter((r) => r.cycleId).map((r) => ({
      pondId: r.pondId, label: r.label, cycleId: r.cycleId!, stockedOn: r.stockedOn!, stockedCount: r.stockedCount!,
      areaM2: r.areaM2, threshold: r.threshold, today, feed: r.feed, feedTotalKg: r.feedTotal, oxygen: num(r.oxygen),
      temp: num(r.temp), bio: num(r.bio), survival: num(r.survival), deaths: shrimp(r.deaths, num(r.bio)), harvestedCount: r.hCount, harvestedKg: r.hKg,
      plannedToday: r.planned,
    })),
  };
}

/** د۱-۱ NOTE 1: the plan for tomorrow is made from 19:00, by whoever on the farm opens it first. */
export const PLAN_READY = '19:00';

/** Stores tomorrow's plan and today's ten-day weight forecasts once, after 19:00 farm time. Returns the plan's day. */
export async function ensurePlan(tx: Tx, farmId: string, f: FarmPonds) {
  const tomorrow = addDays(f.today, 1);
  if (f.clock < PLAN_READY) return f.today;
  const made = (await tx.execute<{ n: number }>(sql`select count(*)::int as n from advisor_plans where farm_id = ${farmId}::uuid and day = ${tomorrow}::date`)).rows[0]!.n;
  if (made) return tomorrow;
  for (const p of f.ponds) {
    const r = planTomorrow(p);
    if (!r) continue;
    await tx.execute(sql`
      insert into advisor_plans (farm_id, day, pond_id, cycle_id, kg, meals, today_kg, oxygen_min, aerator_from, aerator_to, extra_hours,
        confidence, basis_days, basis_bio, reasons, important)
      values (${farmId}::uuid, ${tomorrow}::date, ${p.pondId}::uuid, ${p.cycleId}::uuid, ${r.kg}, ${r.meals}, ${r.todayKg}, ${r.oxygenMin},
        ${r.aeratorFrom}, ${r.aeratorTo}, ${r.extraHours}, ${r.confidence}, ${r.basisDays}, ${r.basisBio}::date,
        ${JSON.stringify(r.reasons)}::jsonb, ${r.important})
      on conflict do nothing`);
  }
  await storeForecasts(tx, farmId, f);
  return tomorrow;
}

/** د۴-۲: today's forecast of each pond's weight ten days ahead, kept once a day. */
export async function storeForecasts(tx: Tx, farmId: string, f: FarmPonds) {
  for (const p of f.ponds) {
    if (!readiness(p).ready) continue;
    const at = forecast(p).points[10];
    if (!at) continue;
    await tx.execute(sql`
      insert into advisor_forecasts (farm_id, cycle_id, pond_id, made_on, for_day, weight_g)
      values (${farmId}::uuid, ${p.cycleId}::uuid, ${p.pondId}::uuid, ${f.today}::date, ${at.date}::date, ${Math.round(at.weightG * 10) / 10})
      on conflict do nothing`);
  }
}

/** Today's planned feed per meal for the expert's meal round (ک۳-۱), from the advisor's plan when one was made. */
export async function planTargets(tx: Tx, farmId: string, day: string) {
  const rows = (
    await tx.execute<{ cycleId: string; kg: number; meals: number }>(sql`
      select cycle_id::text as "cycleId", coalesce(owner_kg, kg)::float8 as kg, meals from advisor_plans
      where farm_id = ${farmId}::uuid and day = ${day}::date`)
  ).rows;
  return rows.flatMap((r) => Array.from({ length: r.meals }, (_, i) => ({ cycleId: r.cycleId, meal: i + 1, kg: Math.round((r.kg / r.meals) * 10) / 10 })));
}

export { cycleDay };

/** ش۱-۴ note 3: the same inputs for the ponds a consultant may see, with the plans already made for them. Read only. */
export async function consultFarm(tx: Tx, requestId: string) {
  const d = (await tx.execute<{ v: { farmId: string; name: string; today: string; clock: string; updatedAt: string | null; ponds: InputRow[];
    plans: (Record<string, unknown> & { day: string; pondId: string })[] } }>(sql`select app.consult_advisor(${requestId}::uuid) as v`)).rows[0]!.v;
  const f: FarmPonds = { today: d.today, clock: d.clock, role: 'consultant', name: d.name, userName: null, updatedAt: d.updatedAt, ...ponds(d.ponds, d.today) };
  return { f, farmId: d.farmId, plans: d.plans };
}
