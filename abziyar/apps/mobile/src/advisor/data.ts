import { faDigits, formatNumber } from '@abziyar/ui';

export type Horizon = '5' | '10' | 'harvest';

export type Reason =
  | { kind: 'oxygen'; today: number | null; todayAt: string | null; yesterday: number | null; yesterdayAt: string | null; threshold: number; days: number }
  | { kind: 'temp'; today: number; week: number }
  | { kind: 'growth'; weightG: number; growth: number }
  | { kind: 'mortality'; week: number; before: number };

export interface PlanRow {
  pondId: string; label: string; cycleId: string; kg: number; meals: number; todayKg: number; oxygenMin: number;
  aeratorFrom: string; aeratorTo: string; extraHours: number; confidence: 'high' | 'mid' | 'low'; basisDays: number;
  basisBio: string | null; reasons: Reason[]; important: boolean; ownerKg: number | null; ownerReason: string | null;
  changedBy: string | null; started: boolean; actions: { title: string; by: string | null }[];
}
export interface Waiting { pondId: string; label: string; stockedOn?: string; days: number; need: number; bio: boolean }
export interface Plan { day: string; tomorrow: boolean; readyAt: string; role: string; rows: PlanRow[]; waiting: Waiting[]; idle: string[] }

export interface Solution {
  kind: 'aeration' | 'eveningFeed' | 'partialHarvest';
  survivalFrom?: number; survivalTo?: number; kwh?: number | null; o2Gain?: number; slowerDays?: number; feedSavedKg?: number; day?: number;
}
export type Status = 'action' | 'ahead' | 'plan';
export interface OverviewRow {
  pondId: string; label: string; status: Status; day: number; survivalNow: number; survivalAt: number; weightAt: number;
  daysAhead: number; riskFrom: number | null; riskCount: number; harvestDay: number; harvestKg: number; solutions: Solution[];
}
export interface Overview {
  updatedAt: string | null; rows: OverviewRow[]; productKg: number; productLo: number; productHi: number; fcr: number | null;
  open: string[]; waiting: Waiting[]; idle: string[];
}
export interface Point { day: number; w: number; wLo: number; wHi: number; s: number; b: number; fcr: number | null; o2: number | null; o2Lo: number | null; o2Hi: number | null }
export interface PondForecast {
  label: string; waiting?: Waiting; day: number; updatedAt: string | null; threshold: number; harvestDay: number; status: Status;
  daysAhead: number; riskNights: number[]; nextBio: number | null; past: { day: number; weightG: number | null; o2: number | null }[];
  points: Point[]; solutions: Solution[];
}
export interface ScenarioSide { survival: number; weightG: number; productKg: number; feedKg: number; fcr: number | null; biomass: { day: number; kg: number }[] }
export interface Scenario { now: ScenarioSide; with: ScenarioSide; today: number; id: string | null; title: string }
export interface Levers { feedPct: number; feedDays: number; aerationHours: number; waterPct: number; harvestDay: number }
export interface Accuracy {
  error: number | null; checks: number; ponds: number; follow: { ok: number; total: number };
  scenarios: { applied: number; running: number }; idle: string[]; since: number;
  rows: { pondId: string; label: string; forecast: number | null; actual: number | null; error: number | null; follow: { ok: number; total: number; changed: number } | null }[];
}

export const n1 = (v: number) => formatNumber(v, { decimals: 1 });
export const n2 = (v: number) => formatNumber(v, { decimals: 2 });
export const kgs = (v: number) => formatNumber(Math.round(v), { decimals: 0 });
export const tons = (kg: number) => formatNumber(kg / 1000, { decimals: 1 }) + ' تن';
export const pct = (v: number) => faDigits(Math.round(v * 100)) + '٪';
export const pond = (label: string) => 'استخر ' + faDigits(label);
export const clockFa = (t: string) => faDigits(t);
const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('fa-IR', { ...o, timeZone: 'UTC' });
/** «چهارشنبه ۷ آبان» */
export const dayName = (iso: string) => fmt({ weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(iso));
/** «۳ آبان» */
export const dm = (iso: string) => fmt({ day: 'numeric', month: 'long' }).format(new Date(iso));
export const HORIZONS: { key: Horizon; label: string }[] = [
  { key: '5', label: '۵ روز' }, { key: '10', label: '۱۰ روز' }, { key: 'harvest', label: 'تا برداشت' },
];
export const horizonText = (h: Horizon) => (h === 'harvest' ? 'تا برداشت' : faDigits(h) + ' روز آینده');
export const horizonAt = (h: Horizon) => (h === 'harvest' ? 'برداشت' : faDigits(h) + ' روز دیگر');
export const CONFIDENCE = { high: 'زیاد', mid: 'متوسط', low: 'کم' } as const;
/** «امشب» or «۲ شب دیگر». */
export const nightName = (n: number) => (n === 0 ? 'امشب' : n === 1 ? 'فردا شب' : faDigits(n) + ' شب دیگر');

/** «۱۲٪ کمتر» / «۵٪ بیشتر» / «مثل امروز». */
export function change(kg: number, today: number) {
  const p = today > 0 ? Math.round((kg / today - 1) * 100) : 0;
  return p === 0 ? 'مثل امروز' : faDigits(Math.abs(p)) + '٪ ' + (p < 0 ? 'کمتر' : 'بیشتر');
}

/** The reason's title and its numbers, in the words of board د۱-۲. */
export function reasonText(r: Reason): { title: string; sub: string } {
  switch (r.kind) {
    case 'oxygen':
      return {
        title: r.days > 1 ? 'اکسیژن صبح دو روز زیر آستانه' : 'اکسیژن امروز زیر آستانه',
        sub: [r.today != null && 'امروز ' + n1(r.today), r.yesterday != null && 'دیروز ' + n1(r.yesterday), 'آستانه ' + n1(r.threshold)].filter(Boolean).join(' | '),
      };
    case 'temp':
      return { title: 'دمای آب بالاتر از هفته پیش', sub: n1(r.today) + ' درجه | میانگین هفته ' + n1(r.week) };
    case 'growth':
      return { title: 'رشد طبق روند', sub: 'وزن ' + n1(r.weightG) + ' گرم | ' + n2(r.growth) + ' گرم در روز' };
    case 'mortality':
      return { title: 'تلفات این هفته بیشتر از هفته پیش', sub: faDigits(r.week) + ' میگو | هفته پیش ' + faDigits(r.before) };
  }
}

export const solutionTitle = (s: Solution) =>
  s.kind === 'aeration' ? 'هوادهی شبانه ۲ ساعت بیشتر' : s.kind === 'eveningFeed' ? 'غذای عصر ۱۵٪ کمتر' : 'برداشت جزئی روز ' + faDigits(s.day ?? 0);
