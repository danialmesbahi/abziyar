import { faDigits, formatNumber } from '@abziyar/ui';
import { useCallback, useEffect, useState } from 'react';
import { useSession } from '@/auth/session';
import { ApiError } from '@/utils/api';

export type FileKind = 'photo' | 'id_front' | 'id_back' | 'degree' | 'experience';
export type Profile = {
  fullName: string; city: string; topics: string[]; years: number | null; bio: string | null; fee: number | null;
  feeProposed: number | null; feeProposedAt: string | null; maxPonds: number; maxFarms: number; acceptsExtra: boolean; listed: boolean;
  iban: string | null; reviewNote: string | null; submittedAt: string | null; verifiedAt: string | null;
};
export type Request = {
  id: string; kind: 'new' | 'extra' | 'renewal'; status: 'pending' | 'accepted' | 'active'; farmId: string; farm: string; city: string | null;
  owner: string | null; pondIds: string[]; ponds: string[]; months: number | null; sections: string[]; message: string | null; fee: number;
  sentAt: string; answerBy: string; payBy: string | null; startsAt: string | null; endsAt: string | null;
};
export type ConsultantData = {
  state: 'new' | 'review' | 'fix' | 'verified';
  share: number;
  profile: Profile | null;
  files: { kind: FileKind; mime: string; status: 'pending' | 'accepted' | 'fix' }[];
  invitedBy: { owner: string | null; farm: string }[];
  load?: { ponds: number; farms: number };
  history?: { farms: number; ponds: number; since: string | null };
  requests?: Request[];
};
export type Today = {
  day: string; closed: boolean; lastAt: string | null;
  ponds: {
    id: string; label: string; threshold: number; oxygen: { value: number; at: string } | null; yesterday: number | null;
    recheck: { at: string; oxygen: number } | null; feed: { kg: number; meals: number; held: number | null } | null; mortality: number | null;
  }[];
};
export type Note = {
  id: string; requestId: string; farmId: string; farm: string; pondId: string; pond: string; body: string; validUntil: string | null;
  createdAt: string; seenAt: string | null; seenBy: string | null;
};
export type Earnings = {
  share: number; iban: string | null; name: string | null;
  items: { id: string; requestId: string; farm: string; amount: number; share: number; net: number; from: string | null; to: string | null;
    payoutAt: string | null; tracking: string | null; state: 'running' | 'ready' | 'paid' }[];
};

export const TOPICS = ['کیفیت آب', 'تغذیه و رشد', 'بیماری', 'تکثیر', 'مدیریت مزرعه'];
export const SECTION_NAMES: Record<string, string> = { water: 'اکسیژن و دما', feed: 'غذا', mortality: 'تلفات', biometry: 'بیومتری', store: 'انبار' };
/** ش۱-۴: the short words of the scope line «آب، غذا، تلفات و رشد». */
export const SECTION_SHORT: Record<string, string> = { water: 'آب', feed: 'غذا', mortality: 'تلفات', biometry: 'رشد', store: 'انبار' };

export const money = (n: number) => faDigits(formatNumber(Math.round(n)));
export const net = (fee: number, share: number) => Math.round(fee * (1 - share));
export const percent = (share: number) => faDigits(Math.round(share * 100)) + '٪';
const fmt = (o: Intl.DateTimeFormatOptions) => (iso: string) => new Intl.DateTimeFormat('fa-IR', { timeZone: 'Asia/Tehran', ...o }).format(new Date(iso));
export const dm = fmt({ day: 'numeric', month: 'long' });
export const wdm = fmt({ weekday: 'long', day: 'numeric', month: 'long' });
export const clock = fmt({ hour: 'numeric', minute: '2-digit', hourCycle: 'h23' });
export const dmClock = (iso: string) => dm(iso) + '، ' + clock(iso);
export const year = fmt({ year: 'numeric' });
export const isToday = (iso: string) => new Date(iso).toDateString() === new Date().toDateString();
export const when = (iso: string) => (isToday(iso) ? 'امروز ' + clock(iso) : dm(iso));
export const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : xs.slice(0, -1).join('، ') + ' و ' + xs.at(-1));
/** «۱ تا ۴» for a run of numbered ponds, «۳ و ۶» otherwise. */
export function pondRange(labels: string[]) {
  const n = labels.map((l) => Number(l));
  if (n.length > 2 && n.every((x, i) => Number.isInteger(x) && (i === 0 || x === n[i - 1]! + 1)))
    return faDigits(labels[0]!) + ' تا ' + faDigits(labels.at(-1)!);
  return list(labels.map((l) => faDigits(l)));
}
export const span = (months: number | null) => (months ? faDigits(months) + ' ماه از روز پرداخت' : 'تا پایان دوره');
export const daysLeft = (iso: string) => Math.max(0, Math.ceil((Date.parse(iso) - Date.now()) / 86_400_000));

export function errorText(e: unknown) {
  if (e instanceof ApiError && e.status === 0) return 'اینترنت وصل نیست. دوباره امتحان کنید.';
  if (e instanceof ApiError && e.status === 400) return 'این عدد پذیرفته نشد. کار فعلی‌تان بیشتر از آن است.';
  return 'ذخیره نشد. دوباره امتحان کنید.';
}

/** The consultant's profile, files, capacity and requests, read again after every change. */
export function useConsultant() {
  const { authed } = useSession();
  const [data, setData] = useState<ConsultantData | null>(null);
  const [error, setError] = useState('');
  const load = useCallback(
    () => authed<ConsultantData>('/me/consultant').then((d) => (setData(d), setError(''))).catch(() => setError('اطلاعات نیامد. دوباره امتحان کنید.')),
    [authed],
  );
  useEffect(() => void load(), [load]);
  const send = useCallback(
    async (path: string, body: object = {}, method = 'POST') => {
      await authed(path, { method, body });
      await load();
    },
    [authed, load],
  );
  return { data, error, load, send };
}

/** Asks for a GET in the background once, so the page that needs it later opens drawn instead of loading. */
export function useWarmRead(path: string | null) {
  const { authed, peek } = useSession();
  useEffect(() => {
    if (!path || peek(path)) return;
    const timer = setTimeout(() => void authed(path).catch(() => {}), 1500);
    return () => clearTimeout(timer);
  }, [authed, peek, path]);
}

/** One GET, kept while the page is open. A page seen before shows its last data first, then refreshes it. */
export function useRead<T>(path: string | null) {
  const { authed, peek } = useSession();
  const [data, setData] = useState<T | null>(() => (path ? peek<T>(path) : null));
  const [error, setError] = useState('');
  const [shown, setShown] = useState(path);
  if (shown !== path) { setShown(path); setData(path ? peek<T>(path) : null); }
  const load = useCallback(() => {
    if (path) authed<T>(path).then((d) => (setData(d), setError(''))).catch(() => setError('اطلاعات نیامد. دوباره امتحان کنید.'));
  }, [authed, path]);
  useEffect(load, [load]);
  return { data, error, load };
}
