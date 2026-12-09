/**
 * The farm's feeding workbook (اکسل غذادهی مزرعهٔ نویان, received from Mahdi on 2026-12-09), formula by formula.
 * Every function names the sheet and the column it reproduces; the full extraction, with the workbook's own slips,
 * is in product/calculations/excel-feed-sheet-formulas.fa.md. Weights are kg unless the name says g.
 *
 * Sheets: «غذادهی روزانه» (one block of columns per pond, one row per cycle day), «برداشت» (harvests and the
 * stocking table), «انبار غذا» (feed in and out of the store) and «گزارش انبار» (store balance).
 */

/**
 * The feeding table of «غذادهی روزانه», columns QT:QU. Each row is [upper weight g, feed % of biomass a day]:
 * a weight up to and including `upToG` (and above the row before) is fed `pct` percent of the biomass.
 */
export const FEEDING_TABLE: readonly { upToG: number; pct: number }[] = [
  [0.02, 40], [0.09, 20], [0.25, 13], [0.5, 9], [0.9, 7.3], [1.44, 6.4], [2, 5.2], [2.75, 4.3], [3.55, 3.9],
  [4.4, 3.5], [5.3, 3.2], [6.25, 3], [7.25, 2.7], [8.15, 2.5], [9.05, 2.28], [9.95, 2.19], [10.85, 2.14],
  [11.75, 2.09], [12.65, 2.04], [13.55, 1.99], [14.45, 1.94], [15.35, 1.89], [16.25, 1.84], [17.15, 1.78],
  [18.05, 1.73], [18.95, 1.7], [19.85, 1.7],
].map(([upToG, pct]) => ({ upToG: upToG!, pct: pct! }));

/**
 * درصد غذادهی (column I): `IF(ISNUMBER(MATCH(w,QU,0)), INDEX(QT,MATCH(w,QU,0)), INDEX(QT,MATCH(w,QU,1)+1))`.
 * An exact weight takes its own row, any other the first row above it. The workbook errs (#N/A) under 0.02 g and
 * gives 0 above 19.85 g (an empty cell); here the first and the last rows hold instead.
 */
export function feedingPercent(weightG: number): number {
  const row = FEEDING_TABLE.find((r) => weightG <= r.upToG) ?? FEEDING_TABLE.at(-1)!;
  return row.pct;
}

/** غذای پیشنهادی (column E) = بیومس × درصد غذادهی ÷ 100, kg a day. */
export const suggestedFeedKg = (biomassKg: number, weightG: number) => (biomassKg * feedingPercent(weightG)) / 100;

/** درصد مغایرت (column F) = غذای داده‌شده ÷ غذای پیشنهادی × 100. 100 means fed exactly as suggested. */
export const feedVariancePct = (fedKg: number, suggestedKg: number) => (suggestedKg > 0 ? (fedKg / suggestedKg) * 100 : null);

/**
 * Sensible ranges for the numbers the team types into the sheet (not part of the workbook, which takes anything):
 * a typo such as an FCR of 321313131 would otherwise turn every later row into nonsense. [lowest, highest].
 */
export const TEAM_INPUT_LIMITS = {
  feedingFcr: [0.3, 5], fcr: [0.3, 5], feedingPct: [0.1, 50], nextWeightG: [0.01, 80], targetGainG: [0.01, 50], targetDays: [1, 120],
} as const satisfies Record<string, readonly [number, number]>;

/** One cycle day of a pond, as entered (the workbook's plain-value cells). */
export interface SheetDayInput {
  /** تناژ غذا (مصرف روزانه), column D: the day's feed, kg. Blank counts as 0. */
  feedKg?: number | null;
  /** (غذادهی) FCR, column H: the feed-per-gain the team plans the day with. Blank days are skipped by the average. */
  feedingFcr?: number | null;
  /** FCR, column G, when the team typed it instead of the average (the workbook does this from mid-cycle). */
  fcr?: number | null;
  /** بیومتری, column J: a measured mean weight (g). Without one the day takes yesterday's forecast (=K of the row above). */
  biometryG?: number | null;
  /** برداشت-تلفات, column N: harvested + dead kg of the cycle so far (cumulative, as in the workbook). */
  removedKgToDate?: number | null;
  /** میزان گرم and روز, columns O and P: grams the team wants the shrimp to gain over that many days. */
  targetGainG?: number | null;
  targetDays?: number | null;
  /** درصد غذادهی typed by the team instead of the table (the workbook does this near harvest, e.g. 1.6). */
  feedingPct?: number | null;
  /** پیش‌بینی بیومتری typed by the team instead of the formula. */
  nextWeightG?: number | null;
}

export interface SheetDay {
  /** روز شمار, column C. */
  day: number;
  feedKg: number;
  /** مجموع غذای مصرفی, column L = L(yesterday) + D. */
  feedToDateKg: number;
  /** FCR, column G = AVERAGE(H from day 1 to today), or the typed value. */
  fcr: number | null;
  feedingFcr: number | null;
  /** بیومس میگو, column M = L ÷ G − N. */
  biomassKg: number | null;
  /** بیومتری, column J: measured, or yesterday's پیش‌بینی بیومتری. */
  weightG: number | null;
  measured: boolean;
  /** تعداد لارو, column R = M ÷ J × 1000. */
  count: number | null;
  /** پیش‌بینی بیومتری, column K = D × 1000 ÷ H ÷ R + J: tomorrow's mean weight. */
  nextWeightG: number | null;
  /** درصد غذادهی, column I. */
  feedingPct: number | null;
  /** غذای پیشنهادی, column E. */
  suggestedKg: number | null;
  /** درصد مغایرت, column F. */
  variancePct: number | null;
  /** پیش‌بینی رشد نسبت به غذادهی, column Q = O × R × G ÷ P: grams of feed a day for the target gain (kg here). */
  targetFeedKg: number | null;
}

const num = (v: number | null | undefined) => (v != null && Number.isFinite(v) ? v : null);
const div = (a: number | null, b: number | null) => (a != null && b != null && b !== 0 ? a / b : null);

/**
 * The «غذادهی روزانه» block of one pond, row by row. Day 1 needs the stocking weight as its biometry.
 * A value the workbook would show as #DIV/0! comes back null.
 */
export function feedSheet(days: SheetDayInput[]): SheetDay[] {
  const out: SheetDay[] = [];
  let feedToDate = 0;
  const fcrs: number[] = [];
  let forecast: number | null = null;
  days.forEach((d, i) => {
    const feedKg = num(d.feedKg) ?? 0;
    feedToDate += feedKg;
    const feedingFcr = num(d.feedingFcr);
    if (feedingFcr != null) fcrs.push(feedingFcr);
    const fcr = num(d.fcr) ?? (fcrs.length ? fcrs.reduce((a, b) => a + b, 0) / fcrs.length : null);
    const removed = num(d.removedKgToDate) ?? 0;
    const grown = div(feedToDate, fcr);
    const biomassKg = grown == null ? null : grown - removed;
    const measured = num(d.biometryG) != null;
    const weightG = measured ? d.biometryG! : forecast;
    const count = div(biomassKg, weightG) == null ? null : div(biomassKg, weightG)! * 1000;
    const step = div(div(feedKg * 1000, feedingFcr), count);
    const nextWeightG = num(d.nextWeightG) ?? (step == null || weightG == null ? null : step + weightG);
    const feedingPct = num(d.feedingPct) ?? (weightG == null ? null : feedingPercent(weightG));
    const suggestedKg = biomassKg == null || feedingPct == null ? null : (biomassKg * feedingPct) / 100;
    const variancePct = div(feedKg, suggestedKg) == null ? null : div(feedKg, suggestedKg)! * 100;
    const target = num(d.targetGainG) != null && count != null && fcr != null ? div(d.targetGainG! * count * fcr, num(d.targetDays)) : null;
    out.push({
      day: i + 1, feedKg, feedToDateKg: feedToDate, fcr, feedingFcr, biomassKg, weightG, measured, count, nextWeightG,
      feedingPct, suggestedKg, variancePct, targetFeedKg: target == null ? null : target / 1000,
    });
    forecast = nextWeightG;
  });
  return out;
}

/**
 * Tomorrow's غذای پیشنهادی before tomorrow's feed is typed: the next row's E with D = 0, i.e. today's بیومس (M) ×
 * درصد غذادهی of tomorrow's weight (today's K) ÷ 100, or the team's typed percent. Null without a forecast.
 */
export function nextSuggestedKg(rows: SheetDay[], typedPct?: number | null): number | null {
  const last = rows.at(-1);
  if (!last || last.biomassKg == null || last.nextWeightG == null || last.biomassKg <= 0) return null;
  return (last.biomassKg * (num(typedPct) ?? feedingPercent(last.nextWeightG))) / 100;
}

/** «برداشت», columns F/K/…: تعداد = وزن (kg) × 1000 ÷ بیومتری (g). */
export const harvestedCount = (weightKg: number, avgWeightG: number) => (avgWeightG > 0 ? (weightKg * 1000) / avgWeightG : null);

export interface SheetHarvest { weightKg: number; avgWeightG: number }
export interface SheetPond { stockedCount: number; feedKg: number; harvests: SheetHarvest[] }

/** «برداشت» totals of one pond: row 19 (جمع وزن، جمع تعداد) and the stocking table's FCR (غذای مصرفی ÷ جمع وزن). */
export function pondHarvest(p: SheetPond) {
  const weightKg = p.harvests.reduce((s, h) => s + h.weightKg, 0);
  const count = p.harvests.reduce((s, h) => s + (harvestedCount(h.weightKg, h.avgWeightG) ?? 0), 0);
  return { weightKg, count, fcr: div(p.feedKg, weightKg), survival: div(count, p.stockedCount) };
}

/**
 * «برداشت» O2:O5 and M66:M68, the farm: مجموع وزن، مجموع لارو استوک شده، مجموع لارو برداشت شده،
 * بازماندگی = برداشت‌شده ÷ استوک‌شده، FCR کل = مجموع غذای مصرفی ÷ مجموع وزن.
 */
export function farmHarvest(ponds: SheetPond[]) {
  const each = ponds.map(pondHarvest);
  const weightKg = each.reduce((s, p) => s + p.weightKg, 0);
  const harvested = each.reduce((s, p) => s + p.count, 0);
  const stocked = ponds.reduce((s, p) => s + p.stockedCount, 0);
  const feedKg = ponds.reduce((s, p) => s + p.feedKg, 0);
  return { weightKg, stocked, harvested, survival: div(harvested, stocked), feedKg, fcr: div(feedKg, weightKg) };
}

/**
 * «انبار غذا» and «گزارش انبار»: ورودی کل = Σ تناژ (purchases +, transfers out −), مصرف کل = Σ غذای همهٔ استخرها،
 * موجودی = ورودی − مصرف; آمار مصرف روزانه (QR) = Σ the ponds' feed that day; مانده به روز = موجودی ÷ مصرف روزانه.
 */
export function storeBalance(movementsKg: number[], dailyUseKg: number[]) {
  const inKg = movementsKg.reduce((s, v) => s + v, 0);
  const usedKg = dailyUseKg.reduce((s, v) => s + v, 0);
  const stockKg = inKg - usedKg;
  const today = dailyUseKg.at(-1) ?? 0;
  return { inKg, usedKg, stockKg, daysLeft: today > 0 ? stockKg / today : null };
}
