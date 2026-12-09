import { feedingPercent } from './feed-sheet';
import type { IsoDate } from './population';

/**
 * Smart advisor (boards د۱ to د۴): tomorrow's feed plan, the forecast of each pond, solutions and scenarios.
 * Every rule and constant here is provisional: the boards say the algorithm, its inputs and its numbers wait for the
 * company's approval («شرکت باید تأیید کند»). The model is deliberately simple and explainable: growth from the last
 * biometries, a common feeding table by weight, survival from the latest estimate and the counted losses, and the night
 * oxygen from the trend of the morning readings.
 */
export const ADVISOR = {
  /** Cycle day of the final harvest when the farm has not planned one. */
  harvestDay: 95,
  /** Days with both a morning oxygen and the feed recorded before any suggestion (د۴-۱). */
  minDays: 7,
  /** Grams a day when there is only one biometry. */
  defaultGrowth: 0.2,
  /** Daily loss share in a normal night, and the extra share in a night the oxygen falls under the threshold. */
  baseMortality: 0.003,
  riskMortality: 0.012,
  /** Feed change toward the feeding table is held to ±5% a day; an oxygen warning cuts 8% (one morning) or 12% (two). */
  maxStep: 0.05,
  /** Aerator power by pond area, kW per m² (about 1 hp for 400 m²). */
  aeratorKwPerM2: 0.75 / 400,
} as const;

const DAY = 86_400_000;
export const daysBetween = (a: IsoDate, b: IsoDate) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);
export const addDays = (d: IsoDate, n: number) => new Date(Date.parse(d) + n * DAY).toISOString().slice(0, 10);
const r1 = (v: number) => Math.round(v * 10) / 10;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

export type Horizon = 5 | 10 | 'harvest';

export interface AdvisorPond {
  pondId: string;
  label: string;
  cycleId: string;
  stockedOn: IsoDate;
  stockedCount: number;
  areaM2: number | null;
  /** The pond's morning oxygen threshold, mg/L. */
  threshold: number;
  /** The farm's local day. */
  today: IsoDate;
  harvestDay?: number | null;
  /** Daily totals, oldest first; meals is the number of meals given that day. */
  feed: { d: IsoDate; kg: number; meals: number }[];
  /** All the feed of the cycle so far, when the daily list holds only the recent days. */
  feedTotalKg?: number;
  /** Morning oxygen, oldest first; at is the reading's clock time («۶:۱۵»), when known. */
  oxygen: { d: IsoDate; v: number; at?: string | null }[];
  temp: { d: IsoDate; v: number }[];
  bio: { d: IsoDate; g: number }[];
  /** Survival estimates, percent. */
  survival: { d: IsoDate; p: number }[];
  deaths: { d: IsoDate; n: number }[];
  /** Shrimp and kilos already taken out by partial harvests. */
  harvestedCount: number;
  harvestedKg: number;
  /** Today's final planned feed (the advisor's or the owner's change), if a plan was made for today. */
  plannedToday: number | null;
}

export const cycleDay = (p: Pick<AdvisorPond, 'stockedOn'>, d: IsoDate) => daysBetween(p.stockedOn, d) + 1;

/**
 * Feed as a share of the standing biomass per day, by average weight: the farm workbook's feeding table (QT:QU of
 * «غذادهی روزانه», see feed-sheet.ts), which replaced the provisional common table on 2026-12-09.
 */
export function feedRate(g: number) {
  return feedingPercent(g) / 100;
}

/** د۴-۱: what is still missing before the advisor speaks for this pond. */
export function readiness(p: AdvisorPond) {
  const fed = new Set(p.feed.filter((f) => f.kg > 0).map((f) => f.d));
  const complete = new Set(p.oxygen.filter((o) => fed.has(o.d)).map((o) => o.d)).size;
  return { days: Math.min(complete, ADVISOR.minDays), need: ADVISOR.minDays, bio: p.bio.length > 0,
    ready: complete >= ADVISOR.minDays && p.bio.length > 0 };
}

export interface PondState {
  day: number;
  weightG: number;
  growth: number;
  survival: number;
  alive: number;
  biomassKg: number;
  feedToDate: number;
  fcr: number | null;
  mortality: number;
  lastBio: IsoDate | null;
  oxygen: { today: number | null; todayAt: string | null; yesterday: number | null; yesterdayAt: string | null };
  /** Mornings under the threshold among today and yesterday. */
  below: number;
  o2Slope: number;
  lastO2: number | null;
}

export function pondState(p: AdvisorPond): PondState {
  const day = cycleDay(p, p.today);
  const bio = p.bio.at(-1);
  const prev = [...p.bio].reverse().find((b) => bio && daysBetween(b.d, bio.d) >= 3);
  const growth = bio && prev ? clamp((bio.g - prev.g) / daysBetween(prev.d, bio.d), 0.05, 0.5) : ADVISOR.defaultGrowth;
  const weightG = bio ? bio.g + growth * Math.max(0, daysBetween(bio.d, p.today)) : Math.max(0.01, growth * day * 0.5);
  // Counted losses are a floor: shrimp that die unseen are about as many again.
  const week = p.deaths.filter((x) => daysBetween(x.d, p.today) < 7).reduce((s, x) => s + x.n, 0);
  const est = p.survival.at(-1);
  const base = est ? est.p / 100 : 1;
  const since = est ? daysBetween(est.d, p.today) : day;
  const rough = p.stockedCount * base;
  const mortality = clamp(Math.max(ADVISOR.baseMortality, (2 * week) / 7 / Math.max(rough, 1)), 0, 0.03);
  const survival = clamp(base * (1 - mortality) ** Math.max(0, since), 0, 1);
  const alive = Math.max(0, p.stockedCount * survival - p.harvestedCount);
  const biomassKg = (alive * weightG) / 1000;
  const feedToDate = p.feedTotalKg ?? p.feed.reduce((s, f) => s + f.kg, 0);
  const gain = biomassKg + p.harvestedKg;
  const o2 = (d: IsoDate) => p.oxygen.find((o) => o.d === d) ?? null;
  const t = o2(p.today), y = o2(addDays(p.today, -1));
  const recent = p.oxygen.filter((o) => daysBetween(o.d, p.today) < 5);
  const slope = recent.length >= 2
    ? (recent.at(-1)!.v - recent[0]!.v) / Math.max(1, daysBetween(recent[0]!.d, recent.at(-1)!.d)) : 0;
  return {
    day, weightG, growth, survival, alive, biomassKg, feedToDate, fcr: gain > 1 ? feedToDate / gain : null, mortality,
    lastBio: bio?.d ?? null,
    oxygen: { today: t?.v ?? null, todayAt: t?.at ?? null, yesterday: y?.v ?? null, yesterdayAt: y?.at ?? null },
    below: [t, y].filter((o) => o && o.v < p.threshold).length,
    o2Slope: clamp(slope, -0.4, 0.4),
    lastO2: p.oxygen.at(-1)?.v ?? null,
  };
}

export type Reason =
  | { kind: 'oxygen'; today: number | null; todayAt: string | null; yesterday: number | null; yesterdayAt: string | null; threshold: number; days: number }
  | { kind: 'temp'; today: number; week: number }
  | { kind: 'growth'; weightG: number; growth: number }
  | { kind: 'mortality'; week: number; before: number };

export interface PlanRow {
  pondId: string;
  label: string;
  cycleId: string;
  kg: number;
  meals: number;
  todayKg: number;
  changePct: number;
  oxygenMin: number;
  aeratorFrom: string;
  aeratorTo: string;
  extraHours: number;
  confidence: 'high' | 'mid' | 'low';
  basisDays: number;
  basisBio: IsoDate | null;
  reasons: Reason[];
  important: boolean;
}

/** د۱-۱, د۱-۲: tomorrow's feed, night oxygen floor and aerator hours for one pond, with its reasons. */
export function planTomorrow(p: AdvisorPond): PlanRow | null {
  if (!readiness(p).ready) return null;
  const s = pondState(p);
  const last = p.feed.filter((f) => f.kg > 0).at(-1);
  const todayKg = p.plannedToday ?? p.feed.find((f) => f.d === p.today)?.kg ?? last?.kg ?? 0;
  const wNext = s.weightG + s.growth;
  const model = ((s.alive * (1 - s.mortality) * wNext) / 1000) * feedRate(wNext);
  const reasons: Reason[] = [];
  let change = todayKg > 0 ? clamp(model / todayKg - 1, -ADVISOR.maxStep, ADVISOR.maxStep) : 0;
  const risk = s.below > 0;
  if (risk) {
    change = s.below > 1 ? -0.12 : -0.08;
    reasons.push({ kind: 'oxygen', ...s.oxygen, threshold: p.threshold, days: s.below });
  }
  const temps = p.temp.filter((t) => daysBetween(t.d, p.today) < 8);
  const tToday = temps.find((t) => t.d === p.today)?.v;
  const tWeek = avg(temps.filter((t) => t.d !== p.today).map((t) => t.v));
  if (tToday != null && tWeek != null && tToday - tWeek >= 1) reasons.push({ kind: 'temp', today: tToday, week: tWeek });
  const lost = (from: number, to: number) =>
    p.deaths.filter((x) => { const k = daysBetween(x.d, p.today); return k >= from && k < to; }).reduce((a, x) => a + x.n, 0);
  const week = lost(0, 7), before = lost(7, 14);
  if (week > 2 * before && week >= 50) {
    change = Math.min(change, -ADVISOR.maxStep);
    reasons.push({ kind: 'mortality', week, before });
  }
  if (!risk && change > 0.005) reasons.push({ kind: 'growth', weightG: s.weightG, growth: s.growth });
  const base = todayKg > 0 ? todayKg : model;
  const kg = r1(base * (1 + change));
  const changePct = base > 0 ? Math.round((kg / base - 1) * 100) : 0;
  const bioAge = s.lastBio ? daysBetween(s.lastBio, p.today) : 99;
  const days14 = new Set(p.oxygen.filter((o) => daysBetween(o.d, p.today) < 14).map((o) => o.d)).size;
  const confidence = bioAge > 20 || days14 < 7 ? 'low' : days14 >= 12 && bioAge <= 10 && !risk ? 'high' : 'mid';
  return {
    pondId: p.pondId, label: p.label, cycleId: p.cycleId, kg, meals: last?.meals || 4, todayKg: r1(base), changePct,
    oxygenMin: r1(p.threshold + (risk ? 1 : 0.5)),
    aeratorFrom: risk ? '22:00' : '0:00', aeratorTo: '6:00', extraHours: risk ? 2 : 0,
    confidence, basisDays: days14, basisBio: s.lastBio, reasons, important: risk || Math.abs(changePct) >= 10,
  };
}

/** Changes the owner tries on a pond (د۳-۲); all optional. */
export interface Levers {
  /** Feed change in percent for the first feedDays days (−10 = 10% less). */
  feedPct?: number;
  feedDays?: number;
  /** Extra hours of night aeration. */
  aerationHours?: number;
  /** Daily water exchange, percent of the pond. */
  waterPct?: number;
  harvestDay?: number;
}

export interface ForecastPoint {
  day: number;
  date: IsoDate;
  weightG: number;
  weightLo: number;
  weightHi: number;
  survival: number;
  biomassKg: number;
  feedKg: number;
  fcr: number | null;
  /** The night's lowest oxygen, forecast from the morning readings. */
  o2: number | null;
  o2Lo: number | null;
  o2Hi: number | null;
}

export interface Forecast {
  state: PondState;
  harvestDay: number;
  /** Measured days (weight from biometries, oxygen from the mornings) before today. */
  past: { day: number; weightG: number | null; o2: number | null }[];
  /** Today (index 0) and every day to the harvest. */
  points: ForecastPoint[];
  /** Night indexes (0 = tonight) whose oxygen falls under the threshold. */
  riskNights: number[];
}

export function forecast(p: AdvisorPond, levers: Levers = {}): Forecast {
  const s = pondState(p);
  const harvestDay = Math.max(s.day + 1, levers.harvestDay ?? p.harvestDay ?? ADVISOR.harvestDay);
  const feedDays = levers.feedDays ?? 3;
  const cut = Math.min(0, levers.feedPct ?? 0);
  const boost = 0.2 * (levers.aerationHours ?? 0) + 0.01 * (levers.waterPct ?? 0) + 0.025 * -cut;
  const mitigation = Math.min(1, Math.min(1, (levers.aerationHours ?? 0) / 2) * 0.8 + Math.min(1, (levers.waterPct ?? 0) / 40) * 0.5 +
    Math.min(1, -cut / 20) * 0.4);
  const settle = p.threshold + 1.5;
  let w = s.weightG, surv = s.survival, o2 = s.lastO2, cum = s.feedToDate;
  const points: ForecastPoint[] = [];
  const riskNights: number[] = [];
  for (let t = 0; t <= harvestDay - s.day; t++) {
    if (t > 0) {
      const pct = t <= feedDays ? (levers.feedPct ?? 0) / 100 : 0;
      w += s.growth * (1 + pct * 0.6);
      const risky = riskNights.includes(t - 1);
      surv *= 1 - (s.mortality + (risky ? ADVISOR.riskMortality * (1 - mitigation) : 0));
    }
    const alive = Math.max(0, p.stockedCount * surv - p.harvestedCount);
    const biomass = (alive * w) / 1000;
    const pct = t >= 1 && t <= feedDays ? (levers.feedPct ?? 0) / 100 : 0;
    const feedKg = t === 0 ? 0 : biomass * feedRate(w) * (1 + pct);
    cum += feedKg;
    if (o2 != null) {
      // The morning trend holds for three nights, then the pond settles back toward a safe margin.
      o2 = t === 0 ? o2 : t <= 3 ? o2 + s.o2Slope : o2 + (settle - o2) * 0.3;
    }
    const night = o2 == null ? null : o2 + (t < 3 ? boost : boost * 0.5);
    if (night != null && night < p.threshold && t < 10) riskNights.push(t);
    const spread = Math.min(0.07, 0.02 + 0.002 * t);
    const gain = biomass + p.harvestedKg;
    points.push({
      day: s.day + t, date: addDays(p.today, t), weightG: w, weightLo: w * (1 - spread), weightHi: w * (1 + spread),
      survival: surv, biomassKg: biomass, feedKg, fcr: gain > 1 ? cum / gain : null,
      o2: night, o2Lo: night == null ? null : night - (0.2 + 0.1 * t), o2Hi: night == null ? null : night + (0.2 + 0.1 * t),
    });
  }
  const past = new Map<number, { day: number; weightG: number | null; o2: number | null }>();
  for (const b of p.bio) { const d = cycleDay(p, b.d); if (d < s.day) past.set(d, { day: d, weightG: b.g, o2: past.get(d)?.o2 ?? null }); }
  for (const o of p.oxygen) { const d = cycleDay(p, o.d); if (d < s.day) past.set(d, { day: d, weightG: past.get(d)?.weightG ?? null, o2: o.v }); }
  return { state: s, harvestDay, past: [...past.values()].sort((a, b) => a.day - b.day), points, riskNights };
}

export const horizonDays = (h: Horizon, f: Forecast) => (h === 'harvest' ? f.points.length - 1 : Math.min(h, f.points.length - 1));

export type Status = 'action' | 'ahead' | 'plan';

export interface Solution {
  kind: 'aeration' | 'eveningFeed' | 'partialHarvest';
  levers: Levers;
  /** aeration: survival at harvest without and with; eveningFeed: night oxygen gain and days of slower growth. */
  survivalFrom?: number;
  survivalTo?: number;
  kwh?: number | null;
  o2Gain?: number;
  slowerDays?: number;
  feedSavedKg?: number;
  day?: number;
}

/** د۳-۱: the concrete things that would change this pond's course, each with its effect and its cost. */
export function solutions(p: AdvisorPond, f: Forecast, status: Status): Solution[] {
  const end = (x: Forecast) => x.points.at(-1)!;
  if (status === 'ahead') return [{ kind: 'partialHarvest', levers: {}, day: Math.round((f.state.day + 15) / 5) * 5 }];
  if (status !== 'action') return [];
  const air = forecast(p, { aerationHours: 2 });
  const feed = forecast(p, { feedPct: -15, feedDays: 3 });
  const saved = f.points.slice(1, 4).reduce((s, x) => s + x.feedKg, 0) * 0.15;
  return [
    { kind: 'aeration', levers: { aerationHours: 2 }, survivalFrom: end(f).survival, survivalTo: end(air).survival,
      kwh: p.areaM2 ? Math.round(p.areaM2 * ADVISOR.aeratorKwPerM2 * 2) : null },
    { kind: 'eveningFeed', levers: { feedPct: -15, feedDays: 3 }, o2Gain: r1(0.025 * 15),
      slowerDays: Math.max(1, Math.round((end(f).weightG - end(feed).weightG) / f.state.growth)), feedSavedKg: Math.round(saved) },
  ];
}

export interface OverviewRow {
  pondId: string;
  label: string;
  status: Status;
  day: number;
  survivalNow: number;
  survivalAt: number;
  weightAt: number;
  daysAhead: number;
  /** First risk night (0 = tonight) and how many nights in the next three. */
  riskFrom: number | null;
  riskCount: number;
  harvestDay: number;
  harvestKg: number;
  solutions: Solution[];
}

/** د۲-۱, د۲-۲: every pond for one horizon, the ones needing action first, then the chances, then those on course. */
export function overview(ponds: AdvisorPond[], h: Horizon) {
  const fs = ponds.filter((p) => readiness(p).ready).map((p) => ({ p, f: forecast(p) }));
  const rates = fs.map(({ f }) => f.state.weightG / Math.max(1, f.state.day)).sort((a, b) => a - b);
  const ref = rates.length ? rates[Math.floor(rates.length / 2)]! : 0;
  const rows: OverviewRow[] = fs.map(({ p, f }) => {
    const k = horizonDays(h, f);
    const at = f.points[k]!, now = f.points[0]!;
    const daysAhead = Math.round((f.state.weightG - ref * f.state.day) / f.state.growth);
    const near = f.riskNights.filter((n) => n < 3);
    const drop = (now.survival - at.survival) * 100;
    const status: Status = near.length || (h !== 'harvest' && drop >= 3) ? 'action' : fs.length > 1 && daysAhead >= 3 ? 'ahead' : 'plan';
    return {
      pondId: p.pondId, label: p.label, status, day: f.state.day, survivalNow: now.survival, survivalAt: at.survival,
      weightAt: at.weightG, daysAhead, riskFrom: near[0] ?? null, riskCount: near.length, harvestDay: f.harvestDay,
      harvestKg: f.points.at(-1)!.biomassKg + p.harvestedKg, solutions: solutions(p, f, status),
    };
  });
  const order = { action: 0, ahead: 1, plan: 2 } as const;
  rows.sort((a, b) => order[a.status] - order[b.status] || (a.survivalAt - a.survivalNow) - (b.survivalAt - b.survivalNow));
  const product = rows.reduce((s, r) => s + r.harvestKg, 0);
  const feed = fs.reduce((s, { f }) => s + f.state.feedToDate + f.points.reduce((a, x) => a + x.feedKg, 0), 0);
  const kg = fs.reduce((s, { f, p }) => s + f.points.at(-1)!.biomassKg + p.harvestedKg, 0);
  return {
    rows,
    productKg: product, productLo: product * 0.93, productHi: product * 1.05,
    fcr: kg > 0 ? feed / kg : null,
    open: rows.filter((r) => r.status !== 'plan' && r.solutions.length).map((r) => r.label),
  };
}

export interface ScenarioResult {
  survival: number;
  weightG: number;
  productKg: number;
  feedKg: number;
  fcr: number | null;
  biomass: { day: number; kg: number }[];
}

/** د۳-۲: the pond's course to the harvest as it goes, and with the owner's changes. */
export function scenario(p: AdvisorPond, levers: Levers): { now: ScenarioResult; with: ScenarioResult; today: number } {
  const sum = (f: Forecast): ScenarioResult => {
    const end = f.points.at(-1)!;
    return {
      survival: end.survival, weightG: end.weightG, productKg: end.biomassKg + p.harvestedKg,
      feedKg: f.state.feedToDate + f.points.reduce((s, x) => s + x.feedKg, 0), fcr: end.fcr,
      biomass: f.points.map((x) => ({ day: x.day, kg: x.biomassKg })),
    };
  };
  const base = forecast(p, { harvestDay: levers.harvestDay });
  return { now: sum(base), with: sum(forecast(p, levers)), today: base.state.day };
}
