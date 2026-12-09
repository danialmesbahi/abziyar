import type { OpResult, SyncOp, skipReasons } from '@abziyar/sync';

export type SkipReason = (typeof skipReasons)[number];
export const reasonLabel: Record<SkipReason, string> = {
  empty_pond: 'استخر خالی است',
  equipment_failure: 'دستگاه اندازه‌گیری خراب است',
  inaccessible: 'دسترسی نشد',
  other: 'دلیل دیگر',
};
export type Pond = {
  lastFeedItemId?: string | null;
  /** This round's reading already on the server (sent from any phone), or null. */
  today?: { oxygen: number | null; temp: number | null; skipped: string | null; occurredAt: string } | null;
  id: string;
  label: string;
  cycleId: string;
  threshold?: number | null;
  previous: {
    day: string;
    oxygen: number | null;
    temp: number | null;
    oxygenDay?: string;
    tempDay?: string;
    oxygenSlot?: string;
    tempSlot?: string;
    /** When that reading was taken; the desktop round shows «قبلی: ۵٫۲ دیروز ۶:۰۵». */
    oxygenAt?: string | null;
    tempAt?: string | null;
  } | null;
};
export type Context = {
  activityCount?:number;
  /** When this user's last record reached the server; the phone's sent line shows it. */
  lastReceivedAt?: string | null;
  /** ک۸-۴ «گوشی شما»: this person's most recently seen phone and when it last sent. */
  phone?: { label: string | null; sentAt: string | null } | null;
  criticalSteps?: string[] | null;
  province?: string | null;
  county?: string | null;
  slot?: 'morning' | 'evening';
  epoch?: string;
  day: string;
  timeZone: string;
  threshold: number | null;
  mortalityThreshold?: number | null;
  /** ک۹-۲: hatcheries this farm stocked from, newest first. */
  hatcheries?: string[];
  ponds: Pond[];
  directory?: DirectoryPond[];
  feedTargets?: { cycleId: string; meal: number; kg: number }[];
  /** د۱-۱: from 19:00 farm time tomorrow's plan is offered on «امروز». */
  planReady?: boolean;
  recentMeals?: {cycleId:string;meal:number;day:string;kg:number;itemId:string|null;skipReason:string|null;occurredAt:string}[];
  schedule?: { title: string; time?: string }[];
};
export type DirectoryPond = {
  type?: 'earthen' | 'lined' | 'nursery' | 'reservoir';
  areaM2?: number | null;
  depthM?: number | null;
  id: string;
  label: string;
  cycleId: string | null;
  stockedOn: string | null;
  threshold?: number | null;
  mortalityThreshold?: number | null;
  /** ک۹-۱: when the pond's last cycle was closed by its final harvest. */
  lastClosedOn?: string | null;
  /** ک۹-۴: the latest harvest of the open cycle. */
  harvest?: { day: string; kg: number; kind: 'partial' | 'final' } | null;
  /** ک۱۲: the open cycle's stocked count and its feed so far. */
  stockedCount?: number | null;
  cycleFeedKg?: number | null;
  /** ک۱۲-۴: a cycle that began with a move from a nursery carries the source's facts. */
  transferIn?: TransferIn | null;
  meals: number | null;
  feedKg?: number | null;
  mortalities: number | null;
  survival?: { day: string; percent: number; method: import('@abziyar/sync').SurvivalMethod | null } | null;
  sample: { day: string; weight: number } | null;
  /** Worked out by the server from stocking, losses (kg), harvests and transfers: never entered (2026-12-09). */
  biomassKg?: number | null;
  survivalPct?: number | null;
  /** Losses of the whole cycle, kg. */
  lostKg?: number | null;
  morning: { oxygen: number | null; temp: number | null; skipped: string | null; actionAt: string | null; occurredAt?: string; submittedAt?: string | null; receivedAt?: string } | null;
  evening?: { oxygen: number | null; temp: number | null; skipped: string | null } | null;
};
export function offlineContext(cached: Context, slot: NonNullable<Context['slot']>, now = new Date()): Context {
  const day = farmClock(cached.timeZone, now).day;
  if (day === cached.day) return { ...cached, slot };
  return { ...cached, day, slot, schedule: [], feedTargets: [], directory: undefined, activityCount: undefined };
}
export type Field = 'oxygen' | 'temp';
export type Confirmation = { at: string; value: number; previous: number | null };
export type Form = {
  lastField?: Field | 'time';
  oxygen: string;
  temp: string;
  time: string;
  /** The time was picked by hand, so the chip drops «، الان». */
  manualTime?: boolean;
  reason?: SkipReason;
  note: string;
  oxygenAlert?: { value: number; time: string; action: 'started' | 'later'; actionAt?: string };
  confirmed: Partial<Record<Field, Confirmation>>;
  /** Morning only, sent when the round is submitted: today's dead shrimp (kg) and a biometry (mean g, sample count). */
  lossKg?: string;
  bioG?: string;
  bioN?: string;
  /** Kilos typed for each meal number, sent with the pond (Mahdi 2026-12-09: everything on the pond's page). */
  meals?: Record<string, string>;
};
export type Row = {
  form: Form;
  occurredAt: string;
  critical: boolean;
  threshold?: number | null;
  action?: 'later' | 'started';
  actionAt?: string;
  op?: SyncOp;
  receipt?: OpResult;
  receiptEpoch?: string;
};
export type Round = {
  notices?: import('./critical-delivery').CriticalNotice[];
  rejectedHistory?: { pondId: string; row: Row }[];
  slot?: 'morning' | 'evening';
  id: string;
  day: string;
  revision: number;
  context?: Context;
  current: string | null;
  rows: Record<string, Row>;
  scratch: Record<string, Form>;
  pendingCritical?: { pondId: string; form: Form; threshold: number; resumeSave: boolean };
  submitted?: boolean;
  submittedAt?: string;
};
/**
 * Day of the cycle as the reference counts it: days elapsed since stocking, so a pond stocked
 * on ۶ مهر is «روز ۳۰» on ۶ آبان (v19 review: «مهر ۳۰ روز دارد … ۳۰ روز است»).
 */
export type TransferIn = {
  from: string;
  fromType: DirectoryPond['type'] | null;
  day: string;
  at: string;
  by: string | null;
  count: number;
  weightKg: number | null;
  avgWeightG: number | null;
  sourceStockedOn: string;
  sourceHatchery: string | null;
  sourceCount: number | null;
  feedTotalKg: number;
  share: number | null;
};
/** A pond's name as people say it: «استخر ۴a» for a numbered pond, the name itself for «نرسری ۱». */
export function pondTitle(label: string) {
  const fa = label.replace(/[0-9]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[+d]!);
  return /^[0-9۰-۹]/.test(label) ? 'استخر ' + fa : fa;
}
export function cycleDay(stockedOn: string, day: string) {
  return Math.round((Date.parse(day) - Date.parse(stockedOn)) / 86_400_000);
}

/** Biometry older than a week is due again: the boards report weekly growth from a 7-day-old sample. */
export const BIOMETRY_DUE_DAYS = 7;

/** «۲۱:۴۰», «دیروز ۲۱:۴۰» or «۴ آبان ۲۱:۴۰» in the farm's clock, as in the SyncBar of frame پ-۱. */
export function receiptLabel(at: string, timeZone: string, today: string) {
  const when = farmClock(timeZone, new Date(at));
  const time = new Intl.DateTimeFormat('fa-IR', { hour: 'numeric', minute: '2-digit', hourCycle: 'h23', timeZone }).format(new Date(at));
  if (when.day === today) return time;
  const yesterday = new Date(Date.parse(today + 'T12:00:00Z') - 86400000).toISOString().slice(0, 10);
  if (when.day === yesterday) return 'دیروز ' + time;
  const date = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { day: 'numeric', month: 'long', timeZone }).format(new Date(at));
  return date + ' ' + time;
}

export function farmClock(timeZone: string, date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (key: string) => parts.find((p) => p.type === key)!.value;
  return {
    day: [get('year'), get('month'), get('day')].join('-'),
    time: get('hour') + ':' + get('minute'),
  };
}
/** The reading round the clock is in now: evening from the evening reading's scheduled time (15:00 by default). */
export function slotNow(context: Pick<Context, 'timeZone' | 'schedule'>): 'morning' | 'evening' {
  const from = context.schedule?.find((x) => x.title === 'اکسیژن و دمای عصر')?.time ?? '15:00';
  return farmClock(context.timeZone).time >= from ? 'evening' : 'morning';
}
export const emptyForm = (): Form => ({ oxygen: '', temp: '', time: '', note: '', confirmed: {} });

export function measuredAt(day: string, time: string, zone: string, now = new Date()): string | null {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return null;
  const target = Date.parse(day + 'T' + time + ':00Z');
  if (!Number.isFinite(target)) return null;
  const at = new Date(target);
  for (let i = 0; i < 2; i++) {
    const local = farmClock(zone, at);
    at.setTime(at.getTime() + target - Date.parse(local.day + 'T' + local.time + ':00Z'));
  }
  const local = farmClock(zone, at);
  return local.day === day && local.time === time && at <= now ? at.toISOString() : null;
}
export function reading(value: string): number {
  const plain = String(value)
    .replace(/[۰-۹]/g, (c) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c)))
    .replace(/[٠-٩]/g, (c) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c)))
    .replace('٫', '.');
  return /^-?\d+(\.\d)?$/.test(plain) ? Number(plain) : NaN;
}
export function inspect(form: Form, pond: Pond) {
  const errors: Partial<Record<Field, string>> = {};
  const needs: Field[] = [];
  for (const field of ['oxygen', 'temp'] as const) {
    const value = reading(form[field]);
    const low = field === 'oxygen' ? 0 : 5;
    const high = field === 'oxygen' ? 20 : 45;
    if (!Number.isFinite(value) || value < low || value > high) {
      const name = field === 'oxygen' ? 'اکسیژن' : 'دما';
      if (!form[field].trim()) errors[field] = field === 'oxygen' ? 'اکسیژن محلول را بزنید.' : 'دمای آب را بزنید.';
      else if (value < low) errors[field] = name + (field === 'oxygen' ? ' کمتر از ۰' : ' کمتر از ۵') + ' نمی‌شود. عدد را دوباره بزنید.';
      else if (value > high) errors[field] = name + (field === 'oxygen' ? ' بیشتر از ۲۰' : ' بیشتر از ۴۵') + ' نمی‌شود. عدد را دوباره بزنید.';
      else errors[field] = 'عدد را با حداکثر یک رقم اعشار وارد کنید.';
      continue;
    }
    const previous = pond.previous?.[field] ?? null;
    const unusual =
      (previous !== null && Math.abs(previous - value) > 3.0000001) ||
      (field === 'oxygen' ? value > 15 : value < 20 || value > 35);
    const consent = form.confirmed[field];
    if (unusual && !(consent && consent.value === value && consent.previous === previous))
      needs.push(field);
  }
  return { errors, needs };
}
export function nextPond(ponds: Pond[], rows: Round['rows'], from: string) {
  const i = ponds.findIndex((p) => p.id === from);
  return [...ponds.slice(i + 1), ...ponds.slice(0, i + 1)].find((p) => !rows[p.id])?.id ?? null;
}
export function operation(row: Row, pond: Pond, round: Round, now: string, id: () => string): SyncOp {
  const form = row.form;
  const data = form.reason
    ? {
        skipReason: form.reason,
        ...(form.reason === 'other' && { skipNote: form.note.trim() }),
        oxygenMgL: null,
        tempC: null,
      }
    : {
        oxygenMgL: reading(form.oxygen),
        tempC: reading(form.temp),
        ...(row.actionAt && { aeratorStartedAt: row.actionAt }),
      };
  return {
    kind: 'create',
    opId: id(),
    recordId: row.op?.recordId ?? id(),
    occurredAt: row.occurredAt,
    entity: 'water_readings',
    data: {
      ...data,
      pondId: pond.id,
      cycleId: pond.cycleId,
      slot: round.slot ?? 'morning',
      localDate: round.day,
      roundId: round.id,
      submittedAt: now,
    },
  };
}
