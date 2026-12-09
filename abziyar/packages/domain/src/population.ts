import { type CalcFlag, type CalcResult, notComputable, ok } from './result';

/** Gregorian ISO date (YYYY-MM-DD) of the farm's local day; shown as Jalali in the UI. */
export type IsoDate = string;

export interface Transfer {
  date: IsoDate;
  count: number;
  weightKg: number;
}

export interface Harvest {
  date: IsoDate;
  weightKg: number;
  /** Counted shrimp, when known. */
  count?: number;
  /** Average weight of this harvest's sample in grams, used when count is unknown. */
  sampleAvgWeightG?: number;
  final?: boolean;
}

export interface SurvivalEstimate {
  date: IsoDate;
  /** Share of the base count still alive, 0..1. Harvested and transferred-out shrimp count as survived. */
  fraction: number;
}

export interface Biometry {
  date: IsoDate;
  avgWeightG: number;
}

/** Dead shrimp of one record: weighed in kg (the field's way since 2026-12-09) or, on older records, counted. */
export interface Mortality {
  date: IsoDate;
  weightKg?: number | null;
  count?: number | null;
}

export interface CycleFacts {
  stockedCount: number;
  stockedBiomassKg: number;
  transfersIn: Transfer[];
  transfersOut: Transfer[];
  harvests: Harvest[];
  latestSurvival: SurvivalEstimate | null;
  latestBiometry: Biometry | null;
  totalFeedKg: number;
  /**
   * The cycle's dead shrimp. When given, survival is not entered but follows from them (Mahdi, 2026-12-09):
   * standing = base − dead − harvested − moved out, so every kilo of loss or harvest comes off the biomass.
   */
  mortalities?: Mortality[];
  /** Every biometry of the cycle, to weigh a day's loss at that day's mean weight. */
  biometries?: Biometry[];
}

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

/** Base count = stocked + transfers in. */
export function baseCount(c: CycleFacts): number {
  return c.stockedCount + sum(c.transfersIn.map((t) => t.count));
}

/** Count of one harvest: counted, or weight ÷ that harvest's sample average weight. */
export function harvestCount(h: Harvest): number | null {
  if (h.count !== undefined) return h.count;
  if (h.sampleAvgWeightG && h.sampleAvgWeightG > 0) {
    return (h.weightKg * 1000) / h.sampleAvgWeightG;
  }
  return null;
}

function staleBiometryFlags(c: CycleFacts): CalcFlag[] {
  const b = c.latestBiometry;
  if (!b) return [];
  return c.harvests.some((h) => !h.final && h.date > b.date) ? ['needs-fresh-biometry'] : [];
}

/** Mean weight (g) on a day: the latest biometry on or before it, else the first after, else the stocking weight. */
function weightOn(c: CycleFacts, date: IsoDate): number | null {
  const all = [...(c.biometries ?? []), ...(c.latestBiometry ? [c.latestBiometry] : [])]
    .filter((b) => b.avgWeightG > 0)
    .sort((a, b) => a.date.localeCompare(b.date));
  const before = all.filter((b) => b.date <= date).at(-1) ?? all[0];
  if (before) return before.avgWeightG;
  const stocked = c.stockedCount > 0 ? (c.stockedBiomassKg * 1000) / c.stockedCount : 0;
  return stocked > 0 ? stocked : null;
}

/** Dead shrimp so far: counted records as they are, weighed ones at that day's mean weight. */
export function deadCount(c: CycleFacts): number | null {
  let dead = 0;
  for (const m of c.mortalities ?? []) {
    if (m.count != null) dead += m.count;
    else if (m.weightKg != null && m.weightKg > 0) {
      const w = weightOn(c, m.date);
      if (w == null) return null;
      dead += (m.weightKg * 1000) / w;
    }
  }
  return dead;
}

/**
 * Survival, worked out (never entered): the share of the base count not lost, harvested and moved-out shrimp
 * counting as survived. Only on the mortality model (facts with `mortalities`).
 */
export function survivalFraction(c: CycleFacts): CalcResult<number> {
  if (!c.mortalities) return notComputable('missing-survival-estimate');
  const base = baseCount(c);
  const dead = deadCount(c);
  if (dead == null) return notComputable('missing-biometry');
  if (base <= 0) return notComputable('non-positive-population');
  return ok(Math.max(0, Math.min(1, 1 - dead / base)));
}

/**
 * Standing population. With mortalities: base − dead − harvested count − transferred-out count. Older facts
 * without them keep the entered survival: base × survival − harvested count − transferred-out count.
 */
export function standingPopulation(c: CycleFacts): CalcResult<number> {
  if (c.mortalities) {
    const dead = deadCount(c);
    if (dead == null) return notComputable('missing-biometry');
    const counts = c.harvests.map(harvestCount);
    if (counts.some((n) => n === null)) return notComputable('harvest-count-unknown');
    const pop = baseCount(c) - dead - sum(counts as number[]) - sum(c.transfersOut.map((t) => t.count));
    if (pop <= 0) return notComputable('non-positive-population');
    return ok(Math.round(pop), staleBiometryFlags(c));
  }
  if (!c.latestSurvival) return notComputable('missing-survival-estimate');
  const counts = c.harvests.map(harvestCount);
  if (counts.some((n) => n === null)) return notComputable('harvest-count-unknown');
  const pop =
    baseCount(c) * c.latestSurvival.fraction -
    sum(counts as number[]) -
    sum(c.transfersOut.map((t) => t.count));
  if (pop <= 0) return notComputable('non-positive-population');
  return ok(Math.round(pop), staleBiometryFlags(c));
}

/** Standing biomass (kg) = standing population × latest biometry average weight. */
export function standingBiomassKg(c: CycleFacts): CalcResult<number> {
  const pop = standingPopulation(c);
  if (!pop.ok) return pop;
  if (!c.latestBiometry) return notComputable('missing-biometry');
  return ok((pop.value * c.latestBiometry.avgWeightG) / 1000, pop.flags);
}

/**
 * FCR = total feed ÷ (standing biomass + harvested kg + transferred-out kg
 *                     − stocked biomass − transferred-in kg).
 * Mid-cycle it is flagged «estimated»; after the final harvest it is final.
 */
export function fcr(c: CycleFacts): CalcResult<number> {
  const finalHarvest = c.harvests.some((h) => h.final);
  let standing = 0;
  let flags: CalcFlag[] = [];
  if (!finalHarvest) {
    const bm = standingBiomassKg(c);
    if (!bm.ok) return bm;
    standing = bm.value;
    flags = [...bm.flags, 'estimated'];
  }
  const produced =
    standing +
    sum(c.harvests.map((h) => h.weightKg)) +
    sum(c.transfersOut.map((t) => t.weightKg)) -
    c.stockedBiomassKg -
    sum(c.transfersIn.map((t) => t.weightKg));
  if (produced <= 0) return notComputable('non-positive-denominator');
  return ok(c.totalFeedKg / produced, flags);
}
