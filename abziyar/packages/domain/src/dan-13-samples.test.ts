/**
 * DAN-13: the three fictional examples of the manual calculation sheet
 * product/calculations/dan-13-sample-calculations.fa.md, fed into the real
 * domain implementation. Every expected number here is the hand-computed
 * number in the sheet; if one of them changes, the sheet must change too.
 *
 * Weekly growth (and average weight from a biometry sample) is not in this
 * package: it is computed inline in apps/mobile/src/morning/biometry.tsx, so
 * the sheet's growth numbers are hand-checked only (see the sheet's gaps).
 */
import { describe, expect, it } from 'vitest';
import {
  type CycleFacts,
  FORMULA_VERSION,
  baseCount,
  fcr,
  harvestCount,
  standingBiomassKg,
  standingPopulation,
} from './index';

describe('DAN-13 sheet: formula version', () => {
  it('the sheet is written against pop-2.1', () => {
    expect(FORMULA_VERSION).toBe('pop-2.1');
  });
});

describe('DAN-13 example 1: normal cycle, pond 1, 5 Aban 1405', () => {
  const pond1: CycleFacts = {
    stockedCount: 150_000,
    stockedBiomassKg: 1.5, // 150,000 × 0.01 g
    transfersIn: [],
    transfersOut: [],
    harvests: [],
    latestSurvival: { date: '2026-10-25', fraction: 0.8 },
    latestBiometry: { date: '2026-10-27', avgWeightG: 11.2 }, // 560 g ÷ 50
    totalFeedKg: 1700,
  };

  it('base count 150,000', () => {
    expect(baseCount(pond1)).toBe(150_000);
  });
  it('standing population 120,000', () => {
    expect(standingPopulation(pond1)).toEqual({
      ok: true,
      value: 120_000,
      formulaVersion: 'pop-2.1',
      flags: [],
    });
  });
  it('standing biomass 1,344 kg', () => {
    const r = standingBiomassKg(pond1);
    expect(r).toMatchObject({ ok: true, flags: [] });
    expect(r.ok && r.value).toBeCloseTo(1344, 6);
  });
  it('estimated FCR 1700 ÷ 1342.5 ≈ 1.266', () => {
    const r = fcr(pond1);
    expect(r).toMatchObject({ ok: true, flags: ['estimated'] });
    expect(r.ok && r.value).toBeCloseTo(1700 / 1342.5, 9);
    expect(r.ok && r.value).toBeCloseTo(1.2663, 4);
  });
});

describe('DAN-13 example 2: partial harvest, pond 2', () => {
  const before: CycleFacts = {
    stockedCount: 200_000,
    stockedBiomassKg: 2, // 200,000 × 0.01 g
    transfersIn: [],
    transfersOut: [],
    harvests: [],
    latestSurvival: { date: '2026-10-26', fraction: 0.75 },
    latestBiometry: { date: '2026-10-28', avgWeightG: 14 }, // 700 g ÷ 50
    totalFeedKg: 2450,
  };
  const partial = { date: '2026-11-02', weightKg: 500, sampleAvgWeightG: 16 };

  it('2a, 6 Aban, before harvest: 150,000 shrimp, 2,100 kg, FCR ≈ 1.168', () => {
    expect(standingPopulation(before)).toMatchObject({ ok: true, value: 150_000, flags: [] });
    const bm = standingBiomassKg(before);
    expect(bm.ok && bm.value).toBeCloseTo(2100, 6);
    const r = fcr(before);
    expect(r).toMatchObject({ ok: true, flags: ['estimated'] });
    expect(r.ok && r.value).toBeCloseTo(2450 / 2098, 9);
  });

  const afterHarvest: CycleFacts = { ...before, harvests: [partial], totalFeedKg: 2600 };

  it('2b, 11 Aban, partial harvest of 500 kg at 16 g = 31,250 shrimp', () => {
    expect(harvestCount(partial)).toBe(31_250);
  });
  it('2b, population 118,750 and biomass 1,662.5 kg on stale biometry, flagged', () => {
    expect(standingPopulation(afterHarvest)).toMatchObject({
      ok: true,
      value: 118_750,
      flags: ['needs-fresh-biometry'],
    });
    const bm = standingBiomassKg(afterHarvest);
    expect(bm).toMatchObject({ ok: true, flags: ['needs-fresh-biometry'] });
    expect(bm.ok && bm.value).toBeCloseTo(1662.5, 6);
  });
  it('2b, FCR 2600 ÷ 2160.5 ≈ 1.203, estimated and needs fresh biometry', () => {
    const r = fcr(afterHarvest);
    expect(r).toMatchObject({ ok: true, flags: ['needs-fresh-biometry', 'estimated'] });
    expect(r.ok && r.value).toBeCloseTo(2600 / 2160.5, 9);
  });

  const afterBiometry: CycleFacts = {
    ...afterHarvest,
    latestBiometry: { date: '2026-11-04', avgWeightG: 13 }, // 650 g ÷ 50
    totalFeedKg: 2700,
  };

  it('2c, 13 Aban, fresh biometry 13 g: 1,543.75 kg, flag cleared', () => {
    expect(standingPopulation(afterBiometry)).toMatchObject({ ok: true, value: 118_750, flags: [] });
    const bm = standingBiomassKg(afterBiometry);
    expect(bm).toMatchObject({ ok: true, flags: [] });
    expect(bm.ok && bm.value).toBeCloseTo(1543.75, 6);
  });
  it('2c, FCR 2700 ÷ 2041.75 ≈ 1.322', () => {
    const r = fcr(afterBiometry);
    expect(r).toMatchObject({ ok: true, flags: ['estimated'] });
    expect(r.ok && r.value).toBeCloseTo(2700 / 2041.75, 9);
  });

  it('2d, 29 Aban, final harvest of 1,800 kg: final FCR 3100 ÷ 2298 ≈ 1.349', () => {
    const closed: CycleFacts = {
      ...afterBiometry,
      harvests: [partial, { date: '2026-11-20', weightKg: 1800, sampleAvgWeightG: 16, final: true }],
      totalFeedKg: 3100,
    };
    const r = fcr(closed);
    expect(r).toMatchObject({ ok: true, flags: [] });
    expect(r.ok && r.value).toBeCloseTo(3100 / 2298, 9);
  });
});

describe('DAN-13 example 3: insufficient data, «قابل محاسبه نیست»', () => {
  const pond5: CycleFacts = {
    stockedCount: 100_000,
    stockedBiomassKg: 1, // 100,000 × 0.01 g
    transfersIn: [],
    transfersOut: [],
    harvests: [],
    latestSurvival: { date: '2026-10-28', fraction: 0.85 },
    latestBiometry: { date: '2026-10-29', avgWeightG: 3 }, // 300 g ÷ 100
    totalFeedKg: 300,
  };

  it('3-baseline, all data present: 85,000 shrimp, 255 kg, FCR 300 ÷ 254', () => {
    expect(standingPopulation(pond5)).toMatchObject({ ok: true, value: 85_000, flags: [] });
    const bm = standingBiomassKg(pond5);
    expect(bm.ok && bm.value).toBeCloseTo(255, 6);
    const r = fcr(pond5);
    expect(r).toMatchObject({ ok: true, flags: ['estimated'] });
    expect(r.ok && r.value).toBeCloseTo(300 / 254, 9);
  });

  it('3a, no survival estimate: population, biomass and FCR all missing-survival-estimate', () => {
    const c = { ...pond5, latestSurvival: null };
    for (const r of [standingPopulation(c), standingBiomassKg(c), fcr(c)]) {
      expect(r).toEqual({ ok: false, reason: 'missing-survival-estimate', formulaVersion: 'pop-2.1' });
    }
  });

  it('3b, no biometry: population 85,000, biomass and FCR missing-biometry', () => {
    const c = { ...pond5, latestBiometry: null };
    expect(standingPopulation(c)).toMatchObject({ ok: true, value: 85_000 });
    expect(standingBiomassKg(c)).toMatchObject({ ok: false, reason: 'missing-biometry' });
    expect(fcr(c)).toMatchObject({ ok: false, reason: 'missing-biometry' });
  });

  it('3c, partial harvest with kg only: harvest-count-unknown', () => {
    const c = { ...pond5, harvests: [{ date: '2026-11-01', weightKg: 50 }] };
    expect(harvestCount(c.harvests[0]!)).toBeNull();
    for (const r of [standingPopulation(c), standingBiomassKg(c), fcr(c)]) {
      expect(r).toMatchObject({ ok: false, reason: 'harvest-count-unknown' });
    }
  });

  it('3d, survival 50% but 60,000 harvested: non-positive-population', () => {
    const c = {
      ...pond5,
      latestSurvival: { date: '2026-10-28', fraction: 0.5 },
      harvests: [{ date: '2026-11-01', weightKg: 180, sampleAvgWeightG: 3 }],
    };
    expect(harvestCount(c.harvests[0]!)).toBe(60_000);
    for (const r of [standingPopulation(c), standingBiomassKg(c), fcr(c)]) {
      expect(r).toMatchObject({ ok: false, reason: 'non-positive-population' });
    }
  });

  it('3e, juveniles at 0.5 g, early mortality: population and biomass ok, FCR non-positive-denominator', () => {
    const c: CycleFacts = {
      ...pond5,
      stockedBiomassKg: 50, // 100,000 × 0.5 g
      latestSurvival: { date: '2026-10-29', fraction: 0.9 },
      latestBiometry: { date: '2026-10-29', avgWeightG: 0.55 },
      totalFeedKg: 20,
    };
    expect(standingPopulation(c)).toMatchObject({ ok: true, value: 90_000 });
    const bm = standingBiomassKg(c);
    expect(bm.ok && bm.value).toBeCloseTo(49.5, 6);
    expect(fcr(c)).toMatchObject({ ok: false, reason: 'non-positive-denominator' });
  });
});
