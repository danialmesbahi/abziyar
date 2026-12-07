import { faDigits, formatNumber } from '@abziyar/ui';
import { useCallback, useState } from 'react';
import { useSession } from '@/auth/session';
import { useRead } from '@/consultant/data';

export { useRead };
export type Customer = {
  id: string; name: string; owner: string | null; mobile: string; province: string | null; county: string | null;
  farms: { id: string; name: string; ponds: number; open: number }[]; ponds: number; open: number; lastRecordAt: string | null;
  setup: boolean; debtor: boolean;
};
export type BillRow = {
  id: string; name: string; active: number; pondDays: number; amount: number; issued: boolean; status: 'none' | 'paid' | 'unpaid' | 'waiting';
  paidOn: string | null; tracking: string | null; reported: { tracking: string; paidOn: string } | null; farms: { farmId: string; amount: number }[];
};
export type Billing = { today: string; months: { month: string; from: string; to: string; issuedOn: string; rows: BillRow[] }[] };
export type Device = {
  id: string; userId: string; name: string | null; mobile: string; device: string | null; version: string | null; sentAt: string | null;
  queued: number | null; seenAt: string | null; farms: { id: string; name: string }[]; old: boolean; silent: boolean;
};
export type Devices = { at: string; latest: string | null; rows: Device[] };
export type Look = {
  device: { label: string | null; version: string | null; queued: number | null; sentAt: string | null; seenAt: string | null };
  ops: { entity: string; kind: string; status: string; reason: string | null; at: string }[]; held: number;
};
export type LogRow = { id: string; at: string; staff: string | null; farm: string | null; what: string; reason: string | null };
export type ConsultantRow = {
  id: string; name: string; city: string; specialty: string; topics: string[]; years: number | null; fee: number | null; feeProposed: number | null;
  feeProposedAt: string | null; reviewNote: string | null; submittedAt: string | null; verifiedAt: string | null;
  state: 'review' | 'fee' | 'fix' | 'verified'; files: { kind: string; mime: string; status: string }[];
};
export type Consultants = { share: number; medians: Record<string, number | null>; rows: ConsultantRow[] };
export type PayoutRow = {
  id: string; name: string; farms: number; received: number; due: number; share: number; net: number; dueNet: number;
  state: 'paid' | 'ready' | 'waiting'; payoutAt: string | null; tracking: string | null; ids: string[];
};
export type Payouts = { share: number; months: { month: string; received: number; share: number; due: number; rows: PayoutRow[] }[] };
export type UserRow = {
  userId: string; name: string | null; mobile: string; role: 'owner' | 'farm_expert' | 'storekeeper' | 'consultant'; keeper: boolean;
  farm: string; farmId: string; revokedAt: string | null; until: string | null; blockedAt: string | null; seenAt: string | null;
};

export const ROLE: Record<UserRow['role'], string> = { owner: 'صاحب مزرعه', farm_expert: 'کارشناس مزرعه', storekeeper: 'انباردار', consultant: 'مشاور' };
export const MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
export const monthYear = (key: string) => MONTHS[Number(key.slice(5)) - 1] + ' ' + faDigits(key.slice(0, 4));
export const money = (n: number) => faDigits(formatNumber(Math.round(n)));
const fmt = (o: Intl.DateTimeFormatOptions) => (iso: string) => new Intl.DateTimeFormat('fa-IR', { timeZone: 'Asia/Tehran', ...o }).format(new Date(iso));
export const dm = fmt({ day: 'numeric', month: 'long' });
/** A Gregorian day («2026-10-23») as «۱ آبان». */
export const dayDm = (day: string) => new Intl.DateTimeFormat('fa-IR', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(day));
export const clock = fmt({ hour: 'numeric', minute: '2-digit', hourCycle: 'h23' });
const tehranDay = (iso: string) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tehran' }).format(new Date(iso));
/** Whole days between an instant's farm day and today's. */
export const daysAgo = (iso: string) => Math.round((Date.parse(tehranDay(new Date().toISOString())) - Date.parse(tehranDay(iso))) / 86_400_000);
/** «امروز ۸:۱۰», «دیروز ۲۱:۱۵», «۳۰ مهر» (ت۳-۳, ت۵-۱). */
export const when = (iso: string) => {
  const d = daysAgo(iso);
  return d === 0 ? 'امروز ' + clock(iso) : d === 1 ? 'دیروز ' + clock(iso) : dm(iso);
};
/** «۶:۳۲ امروز», «دیروز ۱۸:۰۵», «۳ روز پیش» (ت۱-۱, ت۳-۱). */
export const ago = (iso: string) => {
  const d = daysAgo(iso);
  return d === 0 ? clock(iso) + ' امروز' : d === 1 ? 'دیروز ' + clock(iso) : faDigits(d) + ' روز پیش';
};
/** A mobile as «۰۹۱۲ ۱۱۱ ۲۲۳۳». */
export const phone = (m: string) => faDigits(m.replace(/^\+98/, '0').replace(/^(\d{4})(\d{3})(\d{4})$/, '$1 $2 $3'));
export const version = (v: string | null) => (v ? faDigits(v).replaceAll('.', '٫') : '—');

/** Sends a change and reloads what it touched; errors come back as a sentence for the form. */
export function useSend() {
  const { authed } = useSession();
  const [busy, setBusy] = useState(false);
  const send = useCallback(async <T = unknown>(path: string, body: object = {}) => {
    setBusy(true);
    try {
      return await authed<T>(path, { method: 'POST', body });
    } finally {
      setBusy(false);
    }
  }, [authed]);
  return { send, busy };
}
