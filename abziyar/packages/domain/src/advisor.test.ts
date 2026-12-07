import { describe, expect, it } from 'vitest';
import { addDays, type AdvisorPond, forecast, overview, planTomorrow, readiness, scenario } from './advisor';

const today = '2026-10-29';
const pond = (o: Partial<AdvisorPond> & { lowO2?: boolean; days?: number } = {}): AdvisorPond => {
  const days = o.days ?? 45;
  const span = Array.from({ length: Math.min(days, 21) }, (_, i) => addDays(today, i - Math.min(days, 21) + 1));
  return {
    pondId: 'p3', label: '۳', cycleId: 'c3', stockedOn: addDays(today, -(days - 1)), stockedCount: 200_000, areaM2: 4800,
    threshold: 4, today, feed: span.map((d) => ({ d, kg: 22, meals: 4 })),
    oxygen: span.map((d, i) => ({ d, v: o.lowO2 && i >= span.length - 2 ? (i === span.length - 1 ? 2.8 : 3.6) : 5.2 })),
    temp: span.map((d) => ({ d, v: 28.6 })), bio: days > 10 ? [{ d: addDays(today, -16), g: 9.2 }, { d: addDays(today, -6), g: 11.2 }] : [],
    survival: [{ d: addDays(today, -6), p: 76 }], deaths: [], harvestedCount: 0, harvestedKg: 0, plannedToday: null, ...o,
  };
};

describe('smart advisor', () => {
  it('waits for seven complete days and a biometry (د۴-۱)', () => {
    const p = pond({ days: 2 });
    expect(readiness(p)).toMatchObject({ days: 2, need: 7, bio: false, ready: false });
    expect(planTomorrow(p)).toBeNull();
  });

  it('cuts tomorrow’s feed 12% after two mornings under the threshold, with longer aeration (د۱-۱)', () => {
    const r = planTomorrow(pond({ lowO2: true }))!;
    expect(r.changePct).toBe(-12);
    expect(r.kg).toBeCloseTo(19.4, 1);
    expect(r).toMatchObject({ oxygenMin: 5, aeratorFrom: '22:00', extraHours: 2, important: true });
    expect(r.reasons[0]).toMatchObject({ kind: 'oxygen', today: 2.8, yesterday: 3.6, days: 2 });
  });

  it('moves at most 5% a day toward the feeding table', () => {
    const r = planTomorrow(pond({ feed: [] as AdvisorPond['feed'] }))!;
    expect(r).toBeNull();
    const ok = planTomorrow(pond())!;
    expect(Math.abs(ok.changePct)).toBeLessThanOrEqual(5);
  });

  it('forecasts weight up and survival down, with oxygen risk nights when the mornings fall', () => {
    const f = forecast(pond({ lowO2: true }));
    expect(f.points[10]!.weightG).toBeGreaterThan(f.points[0]!.weightG);
    expect(f.points[10]!.survival).toBeLessThan(f.points[0]!.survival);
    expect(f.riskNights[0]).toBe(0);
    expect(f.harvestDay).toBe(95);
  });

  it('ranks the pond needing action first and offers two solutions (د۲-۱, د۳-۱)', () => {
    const o = overview([pond({ pondId: 'p1', label: '۱' }), pond({ lowO2: true })], 10);
    expect(o.rows[0]).toMatchObject({ pondId: 'p3', status: 'action', riskFrom: 0 });
    expect(o.rows[0]!.solutions.map((s) => s.kind)).toEqual(['aeration', 'eveningFeed']);
    expect(o.rows[0]!.solutions[0]!.survivalTo!).toBeGreaterThan(o.rows[0]!.solutions[0]!.survivalFrom!);
  });

  it('aeration and water exchange raise survival at harvest in a scenario (د۳-۲)', () => {
    const s = scenario(pond({ lowO2: true }), { aerationHours: 2, waterPct: 20, feedPct: -10, feedDays: 3 });
    expect(s.with.survival).toBeGreaterThan(s.now.survival);
    expect(s.with.biomass.length).toBe(s.now.biomass.length);
  });
});
