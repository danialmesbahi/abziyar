import { describe, expect, it } from 'vitest';
import { type CycleFacts, fcr, standingBiomassKg, standingPopulation, survivalFraction } from './index';

const base: CycleFacts = {
  stockedCount: 100_000,
  stockedBiomassKg: 1,
  transfersIn: [],
  transfersOut: [],
  harvests: [],
  latestSurvival: { date: '2026-10-23', fraction: 0.8 },
  latestBiometry: { date: '2026-10-23', avgWeightG: 20 },
  totalFeedKg: 2000,
};

describe('architecture plan v2.1 worked example', () => {
  it('before harvest: 80,000 shrimp, 1,600 kg, FCR ≈ 1.25', () => {
    expect(standingPopulation(base)).toMatchObject({ ok: true, value: 80_000 });
    expect(standingBiomassKg(base)).toMatchObject({ ok: true, value: 1600 });
    const r = fcr(base);
    expect(r.ok && r.value).toBeCloseTo(2000 / 1599, 6);
    expect(r.ok && r.flags).toContain('estimated');
  });

  it('after a 400 kg partial harvest of 20,000 shrimp, FCR stays ≈ 1.25', () => {
    const c: CycleFacts = {
      ...base,
      harvests: [{ date: '2026-10-23', weightKg: 400, count: 20_000 }],
    };
    expect(standingPopulation(c)).toMatchObject({ ok: true, value: 60_000 });
    expect(standingBiomassKg(c)).toMatchObject({ ok: true, value: 1200 });
    const r = fcr(c);
    expect(r.ok && r.value).toBeCloseTo(2000 / (1200 + 400 - 1), 6);
  });

  it('harvest count derived from weight ÷ sample average weight', () => {
    const c: CycleFacts = {
      ...base,
      harvests: [{ date: '2026-10-23', weightKg: 400, sampleAvgWeightG: 20 }],
    };
    expect(standingPopulation(c)).toMatchObject({ ok: true, value: 60_000 });
  });

  it('flags a partial harvest after the latest biometry', () => {
    const c: CycleFacts = {
      ...base,
      harvests: [{ date: '2026-10-27', weightKg: 400, count: 20_000 }],
    };
    const r = standingBiomassKg(c);
    expect(r.ok && r.flags).toContain('needs-fresh-biometry');
  });
});

describe('canonical sample farm, pond 3 (6 Aban 1405)', () => {
  it('200,000 stocked × 75% survival × 12.4 g = 1,860 kg', () => {
    const pond3: CycleFacts = {
      ...base,
      stockedCount: 200_000,
      latestSurvival: { date: '2026-10-18', fraction: 0.75 },
      latestBiometry: { date: '2026-10-25', avgWeightG: 12.4 },
    };
    expect(standingPopulation(pond3)).toMatchObject({ ok: true, value: 150_000 });
    expect(standingBiomassKg(pond3)).toMatchObject({ ok: true, value: 1860 });
  });
});

describe('«قابل محاسبه نیست» cases', () => {
  it('no survival estimate', () => {
    expect(standingPopulation({ ...base, latestSurvival: null })).toMatchObject({
      ok: false,
      reason: 'missing-survival-estimate',
    });
  });
  it('no biometry', () => {
    expect(standingBiomassKg({ ...base, latestBiometry: null })).toMatchObject({
      ok: false,
      reason: 'missing-biometry',
    });
  });
  it('harvest with neither count nor sample weight', () => {
    const c = { ...base, harvests: [{ date: '2026-10-23', weightKg: 10 }] };
    expect(standingPopulation(c)).toMatchObject({ ok: false, reason: 'harvest-count-unknown' });
  });
  it('population would be negative', () => {
    const c = { ...base, harvests: [{ date: '2026-10-23', weightKg: 2000, count: 90_000 }] };
    expect(standingPopulation(c)).toMatchObject({ ok: false, reason: 'non-positive-population' });
  });
  it('non-positive FCR denominator', () => {
    const c = { ...base, latestBiometry: { date: '2026-10-23', avgWeightG: 0.00001 }, stockedBiomassKg: 50 };
    expect(fcr(c)).toMatchObject({ ok: false, reason: 'non-positive-denominator' });
  });
  it('final FCR after the final harvest has no estimated flag', () => {
    const c: CycleFacts = {
      ...base,
      latestSurvival: null,
      harvests: [{ date: '2026-12-22', weightKg: 1601, final: true }],
    };
    const r = fcr(c);
    expect(r).toMatchObject({ ok: true, flags: [] });
    expect(r.ok && r.value).toBeCloseTo(2000 / 1600, 6);
  });
});

describe('mortality in kg drives biomass and survival (Mahdi, 2026-12-09)', () => {
  const facts: CycleFacts = {
    stockedCount: 100_000,
    stockedBiomassKg: 0,
    transfersIn: [],
    transfersOut: [],
    harvests: [],
    latestSurvival: null,
    latestBiometry: { date: '2026-11-20', avgWeightG: 10 },
    biometries: [{ date: '2026-11-20', avgWeightG: 10 }],
    totalFeedKg: 0,
    mortalities: [],
  };
  it('no loss: everything stocked still stands', () => {
    expect(standingBiomassKg(facts)).toMatchObject({ ok: true, value: 1000 });
    expect(survivalFraction(facts)).toMatchObject({ ok: true, value: 1 });
  });
  it('100 kg of loss at 10 g is 10,000 shrimp, so 100 kg less biomass and 90% survival', () => {
    const f = { ...facts, mortalities: [{ date: '2026-11-25', weightKg: 100 }] };
    expect(standingPopulation(f)).toMatchObject({ ok: true, value: 90_000 });
    expect(standingBiomassKg(f)).toMatchObject({ ok: true, value: 900 });
    expect(survivalFraction(f)).toMatchObject({ ok: true, value: 0.9 });
  });
  it('a 300 kg harvest comes off the biomass too, and does not lower survival', () => {
    const f = { ...facts, mortalities: [{ date: '2026-11-25', weightKg: 100 }],
      harvests: [{ date: '2026-11-28', weightKg: 300, sampleAvgWeightG: 10 }] };
    expect(standingBiomassKg(f)).toMatchObject({ ok: true, value: 600 });
    expect(survivalFraction(f)).toMatchObject({ ok: true, value: 0.9 });
  });
  it('older counted records count as they are', () => {
    const f = { ...facts, mortalities: [{ date: '2026-11-21', count: 5_000 }] };
    expect(standingPopulation(f)).toMatchObject({ ok: true, value: 95_000 });
  });
  it('a weighed loss with no weight to convert it is not computable', () => {
    const f = { ...facts, latestBiometry: null, biometries: [], mortalities: [{ date: '2026-11-21', weightKg: 1 }] };
    expect(standingPopulation(f).ok).toBe(false);
  });
});
