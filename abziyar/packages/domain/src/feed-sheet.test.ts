import { describe, expect, it } from 'vitest';
import { farmHarvest, feedingPercent, feedSheet, type SheetDayInput, storeBalance } from './feed-sheet';
import sheet from './fixtures/noyan-feed-sheet.json';

type Row = [SheetDayInput, Record<string, number>];
const close = (a: number | null, b: number) => {
  expect(a).not.toBeNull();
  expect(Math.abs(a! - b)).toBeLessThanOrEqual(Math.abs(b) * 1e-9 + 1e-9);
};

describe('feeding table (QT:QU)', () => {
  it('takes an exact weight its own row and any other the row above it', () => {
    expect(feedingPercent(0.02)).toBe(40);
    expect(feedingPercent(0.03)).toBe(20);
    expect(feedingPercent(0.09)).toBe(20);
    expect(feedingPercent(0.0913)).toBe(13);
    expect(feedingPercent(5)).toBe(3.2);
    expect(feedingPercent(19.85)).toBe(1.7);
    expect(feedingPercent(25)).toBe(1.7);
    expect(feedingPercent(0.01)).toBe(40);
  });
});

describe('«غذادهی روزانه» replays the farm workbook cell for cell', () => {
  for (const [pond, rows] of Object.entries(sheet as unknown as Record<string, Row[]>)) {
    it(pond, () => {
      const got = feedSheet(rows.map((r) => r[0]));
      let checked = 0;
      rows.forEach(([, want], i) => {
        const g = got[i]!;
        // Above 19.85 g the workbook reads an empty table cell (0 %); the app keeps the last row, 1.7 %.
        if (want.feedingPct === 0) {
          expect(want.weightG).toBeGreaterThan(19.85);
          expect(g.feedingPct).toBe(1.7);
          delete want.feedingPct;
          delete want.suggestedKg;
        }
        for (const [k, v] of Object.entries(want)) {
          if (k === 'targetFeedG') close(g.targetFeedKg == null ? null : g.targetFeedKg * 1000, v);
          else close(g[k as keyof typeof g] as number | null, v);
          checked++;
        }
      });
      expect(checked).toBeGreaterThan(1000);
    });
  }
});

describe('«برداشت» and «گزارش انبار»', () => {
  it('pond 1a: 1884 kg at 17 g is 110,823.5 shrimp', () => {
    const f = farmHarvest([{ stockedCount: 800_000, feedKg: 35_551, harvests: [{ weightKg: 1884, avgWeightG: 17 }, { weightKg: 1716, avgWeightG: 19.13 }] }]);
    expect(f.weightKg).toBe(3600);
    expect(f.harvested).toBeCloseTo(110_823.5294 + 89_702.0387, 3);
    expect(f.fcr).toBeCloseTo(35_551 / 3600, 9);
  });
  it('store: in − used, and days left at today’s use', () => {
    expect(storeBalance([1000, 5000, -75], [11, 12])).toEqual({ inKg: 5925, usedKg: 23, stockKg: 5902, daysLeft: 5902 / 12 });
  });
});
