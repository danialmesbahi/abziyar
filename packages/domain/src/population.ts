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

export interface CycleFacts {
  stockedCount: number;
  stockedBiomassKg: number;
  transfersIn: Transfer[];
  transfersOut: Transfer[];
  harvests: Harvest[];
  latestSurvival: SurvivalEstimate | null;
  latestBiometry: Biometry | null;
  totalFeedKg: number;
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

/**
 * Standing population = base × survival − harvested count − transferred-out count.
 */
export function standingPopulation(c: CycleFacts): CalcResult<number> {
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
