import type { Entity, OpResult, SyncOp } from '@abziyar/sync';
import { useEffect, useState } from 'react';
import { Linking, Platform, View } from 'react-native';
import Constants from 'expo-constants';
import {
  AzText,
  BackButton,
  Banner,
  Button,
  Card,
  faDigits,
  InlineWarning,
  ListGroup,
  ListRow,
  SectionHeader,
  TopBar,
} from '@abziyar/ui';
import { checkStorage, daysOffline, useNet } from '@/sync/net';
import { keys, read } from './storage';
import { needsReceipt } from './delivery';
import { type Context, farmClock, pondTitle, receiptLabel, type Round } from './model';

/** A record in «پذیرفته نشد» or «در صف ارسال» (ک۸-۱). `open` is what «اصلاح» opens. */
export type QueueItem = {
  key: string;
  title: string;
  sub: string;
  at: string;
  /** How many records the row stands for: a meal of seven ponds is seven. */
  count?: number;
  open?: { kind: 'round'; slot: 'morning' | 'evening'; pond: string } | { kind: 'meal'; meal: number } | { kind: 'pond'; pond: string };
};
const reasons: Record<string, string> = {
  day_closed: 'ثبت این روز بسته شده است',
  invalid_data: 'این عدد درست نیست',
  not_allowed: 'اجازه این ثبت را ندارید',
  not_found: 'این ثبت پیدا نشد',
  already_exists: 'این ثبت پیش‌تر انجام شده است',
  duplicate_slot: 'این ثبت پیش‌تر انجام شده است',
  after_submission: 'دور پیش‌تر ثبت شده است',
  round_mismatch: 'مال دور امروز نیست',
  before_stocking: 'تاریخ پیش از ذخیره‌سازی استخر است',
  cycle_closed: 'این استخر دوره باز ندارد',
  unknown_pond_or_cycle: 'این استخر دوره باز ندارد',
  edit_window_passed: 'مهلت اصلاح گذشته است',
  cycle_open: 'این استخر دوره باز دارد',
  clock_ahead: 'ساعت گوشی جلوتر است؛ ساعت را درست کنید و دوباره بفرستید',
};
const reasonOf = (r: OpResult) => (r.status === 'rejected' ? reasons[r.reason] ?? 'این ثبت قبول نشد' : 'این ثبت قبول نشد');
export const entityName: Partial<Record<Entity, string>> = {
  mortalities: 'تلفات',
  water_exchanges: 'تعویض آب',
  pond_notes: 'یادداشت',
  biometries: 'نمونه‌برداری',
  survival_estimates: 'برآورد بازماندگی',
  harvests: 'برداشت',
  pond_cycles: 'شروع دوره',
  transfers: 'جابه‌جایی',
  feedings: 'غذادهی',
  water_readings: 'اکسیژن و دما',
};
const refused = (r?: OpResult) => !!r && r.status !== 'applied';

/** Everything this device still holds for the farm, oldest first: rounds, meals, pond records and stock. */
export async function queueItems(user: string, farm: string, timeZone: string, label: (pond: string) => string) {
  const rejected: QueueItem[] = [];
  const queued: QueueItem[] = [];
  const clock = (at: string) =>
    new Intl.DateTimeFormat('fa-IR', { hour: 'numeric', minute: '2-digit', hourCycle: 'h23', timeZone }).format(new Date(at));
  const span = (times: string[]) => {
    const sorted = [...times].sort();
    return sorted.length > 1 && clock(sorted[0]!) !== clock(sorted.at(-1)!) ? clock(sorted[0]!) + ' تا ' + clock(sorted.at(-1)!) : clock(sorted[0]!);
  };
  const name = (pond: string) => pondTitle(label(pond));
  for (const key of await keys('round:' + user + ':' + farm + ':')) {
    if (!/:\d{4}-\d{2}-\d{2}$/.test(key)) continue;
    const round = await read<Round>(key);
    if (!round?.submitted) continue;
    const slot = round.slot ?? (key.includes(':evening:') ? 'evening' : 'morning');
    const what = slot === 'evening' ? 'اکسیژن عصر' : 'اکسیژن صبح';
    const waiting: string[] = [];
    for (const [pond, row] of Object.entries(round.rows)) {
      if (refused(row.receipt))
        rejected.push({ key: key + ':' + pond, title: what + '، ' + name(pond), sub: reasonOf(row.receipt!), at: row.occurredAt,
          open: { kind: 'round', slot, pond } });
      else if (needsReceipt(row)) waiting.push(row.occurredAt);
    }
    if (waiting.length)
      queued.push({ key, title: waiting.length === 1 ? what + '، ۱ استخر' : what + '، ' + faDigits(waiting.length) + ' استخر', sub: span(waiting), at: waiting.sort()[0]! });
  }
  for (const key of await keys('feeding:' + user + ':' + farm + ':')) {
    const meal = await read<{ submitted?: boolean; rows: Record<string, { op?: SyncOp; result?: OpResult }> }>(key);
    if (!meal?.submitted) continue;
    const number = Number(key.slice(key.lastIndexOf(':') + 1));
    const waiting: string[] = [];
    for (const [pond, row] of Object.entries(meal.rows)) {
      if (!row.op) continue;
      if (refused(row.result))
        rejected.push({ key: key + ':' + pond, title: 'وعده ' + faDigits(number) + '، ' + name(pond), sub: reasonOf(row.result!), at: row.op.occurredAt,
          open: { kind: 'meal', meal: number } });
      else if (!row.result) waiting.push(row.op.occurredAt);
    }
    if (waiting.length)
      queued.push({ key, title: 'وعده ' + faDigits(number) + '، ' + faDigits(waiting.length) + ' استخر', sub: span(waiting), at: waiting.sort()[0]!, count: waiting.length });
  }
  for (const key of await keys('pond-op:' + user + ':' + farm + ':')) {
    const entry = await read<{ op: SyncOp; result?: OpResult }>(key);
    if (!entry || entry.result?.status === 'applied') continue;
    const pond = entry.op.kind === 'create' ? String(entry.op.data.pondId ?? '') : '';
    const title = (entityName[entry.op.entity] ?? 'ثبت') + (pond ? ' ' + name(pond) : '');
    if (entry.result) rejected.push({ key, title, sub: reasonOf(entry.result), at: entry.op.occurredAt, ...(pond && { open: { kind: 'pond' as const, pond } }) });
    else queued.push({ key, title, sub: clock(entry.op.occurredAt), at: entry.op.occurredAt });
  }
  for (const key of await keys('inventory:' + user + ':' + farm + ':pending:')) {
    const entry = await read<{ id: string; kind: 'received' | 'counted'; localDate: string }>(key);
    if (entry) queued.push({ key, title: entry.kind === 'received' ? 'ورود خوراک' : 'اصلاح موجودی', sub: 'انبار', at: entry.localDate });
  }
  const byTime = (a: QueueItem, b: QueueItem) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0);
  return { rejected: rejected.sort(byTime), queued: queued.sort(byTime) };
}

/** ک۸-۱ «وضعیت ارسال»: last successful send, what waits on this device, and the records the server refused. */
export function SyncStatusPage({
  user,
  farm,
  context,
  wide,
  label,
  revision,
  back,
  sendNow,
  fix,
}: {
  user: string;
  farm: string;
  context: Context;
  wide: boolean;
  label: (pond: string) => string;
  revision: number;
  back: () => void;
  sendNow: () => void;
  fix: (item: QueueItem) => void;
}) {
  const net = useNet();
  const [items, setItems] = useState<Awaited<ReturnType<typeof queueItems>> | null>(null);
  const [tick, setTick] = useState(0);
  const [noInternet, setNoInternet] = useState(false);
  useEffect(() => {
    let alive = true;
    void queueItems(user, farm, context.timeZone, label).then((v) => alive && setItems(v)).catch(() => {});
    const timer = setInterval(() => setTick((n) => n + 1), 5000);
    return () => {
      alive = false;
      clearInterval(timer);
    };
    // label changes identity each render; the farm and revision decide what is read.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, farm, context.timeZone, revision, tick]);
  useEffect(() => {
    if (!net.offlineSince) setNoInternet(false);
  }, [net.offlineSince]);
  const offline = !!net.offlineSince || (Platform.OS === 'web' && !navigator.onLine);
  const clock = (at: string) =>
    new Intl.DateTimeFormat('fa-IR', { hour: 'numeric', minute: '2-digit', hourCycle: 'h23', timeZone: context.timeZone }).format(new Date(at));
  const last = context.lastReceivedAt;
  const lastLabel = !last ? 'هنوز ارسالی نرسیده'
    : farmClock(context.timeZone, new Date(last)).day === context.day ? 'امروز ' + clock(last) : receiptLabel(last, context.timeZone, context.day);
  const records = (items?.queued ?? []).reduce((n, i) => n + (i.count ?? 1), 0);
  const onPhone = records ? faDigits(records) + ' ثبت روی ' + (Platform.OS === 'web' ? 'این مرورگر' : 'گوشی') : 'همه چیز فرستاده شده';
  const summary = (offline && net.offlineSince ? 'بدون اینترنت از ' + clock(net.offlineSince) + ' | ' : '') + onPhone;
  return (
    <View style={{ gap: 16 }}>
      {!wide && (
        <View style={{ marginHorizontal: -16, marginTop: -2, marginBottom: -8 }}>
          <TopBar title="وضعیت ارسال" start={<BackButton label="بیشتر" onPress={back} />} />
        </View>
      )}
      {/* Desktop: one compact row, the facts at the start and the button at the end (Mahdi, 2026-12-09: not a page-wide bar). */}
      <View style={wide ? { maxWidth: 640 } : undefined}>
        <Card gap={6}>
          <View style={wide ? { flexDirection: 'row', alignItems: 'center', gap: 16 } : { gap: 6 }}>
            <View style={{ flex: wide ? 1 : undefined, gap: 6 }}>
              <AzText variant="caption" color="text2">آخرین ارسال موفق</AzText>
              <AzText variant="title3">{lastLabel}</AzText>
              <AzText variant="footnote" color="text2">{summary}</AzText>
            </View>
            <View style={wide ? undefined : { marginTop: 6 }}>
              <Button label="ارسال الان" full={!wide} size={wide ? 'desk' : 'md'} onPress={() => {
                if (offline) setNoInternet(true);
                sendNow();
              }} />
            </View>
          </View>
          {noInternet && <InlineWarning>اینترنت نیست؛ با برگشت آن خودکار فرستاده می‌شود.</InlineWarning>}
        </Card>
      </View>
      {!!items?.rejected.length && (
        <View style={{ gap: 8, maxWidth: wide ? 640 : undefined }}>
          <SectionHeader title="پذیرفته نشد" />
          <ListGroup>
            {items.rejected.map((i) => (
              <ListRow key={i.key} title={i.title} subtitle={i.sub} value={i.open ? 'اصلاح' : undefined} chevron={!!i.open}
                onPress={i.open ? () => fix(i) : undefined} />
            ))}
          </ListGroup>
        </View>
      )}
      {!!items?.queued.length && (
        <View style={{ gap: 8, maxWidth: wide ? 640 : undefined }}>
          <SectionHeader title="هنوز فرستاده نشده" />
          <ListGroup>
            {items.queued.map((i) => (
              <ListRow key={i.key} title={i.title} subtitle={i.sub} />
            ))}
          </ListGroup>
        </View>
      )}
    </View>
  );
}

/** ک۸-۳: three system states at the top of «امروز». Records always continue; only sending or photos stop. */
export function SystemBanners() {
  const net = useNet();
  useEffect(() => {
    void checkStorage();
    const t = setInterval(() => void checkStorage(), 5 * 60_000);
    return () => clearInterval(t);
  }, []);
  const days = daysOffline(net);
  const update = () => {
    if (Platform.OS === 'web') return window.location.reload();
    const extra = Constants.expoConfig?.extra as { storeUrl?: { ios?: string; android?: string } } | undefined;
    const url = Platform.OS === 'ios'
      ? extra?.storeUrl?.ios ?? 'itms-apps://apps.apple.com/search?term=' + encodeURIComponent('آبزیار')
      : extra?.storeUrl?.android ?? 'market://details?id=ir.abziyar.app';
    void Linking.openURL(url).catch(() => {});
  };
  return (
    <>
      {net.updateRequired && (
        <Banner kind="crit" title="برای ارسال، اپ را به‌روز کنید"
          actions={<Button kind="danger" size="sm" label="به‌روزرسانی" onPress={update} />}>
          ثبت‌های روی گوشی پاک نمی‌شوند و بعد از به‌روزرسانی فرستاده می‌شوند.
        </Banner>
      )}
      {Platform.OS !== 'web' && !!net.offlineSince && days >= 10 && (
        <Banner kind="warn" title={days >= 14 ? 'برای ادامه ارسال، به اینترنت وصل شوید' : 'تا ' + faDigits(14 - days) + ' روز دیگر یک بار به اینترنت وصل شوید'}>
          {faDigits(days) + ' روز است گوشی وصل نشده. بعد از ۱۴ روز ورود دوباره لازم است.'}
        </Banner>
      )}
      {net.lowStorage && (
        <Banner kind="warn" title="فضای گوشی کم است">عکس گرفته نمی‌شود تا فضا آزاد شود. ثبت عددها ادامه دارد.</Banner>
      )}
    </>
  );
}

/** ک۸-۴ «گوشی شما»: the same person's phone, so the expert at the office knows whether the field records arrived. */
export function PhoneCard({ phone, context }: { phone: Context['phone']; context: Context }) {
  if (!phone) return null;
  return (
    <Card gap={0}>
      <AzText variant="subhead" color="text2" style={{ paddingBottom: 8 }}>گوشی شما</AzText>
      <ListRow title="گوشی" value={phone.label ? faDigits(phone.label) : 'گوشی'} />
      <ListRow title="آخرین ارسال گوشی" value={phone.sentAt ? receiptLabel(phone.sentAt, context.timeZone, context.day) : 'هنوز ارسالی نرسیده'} />
    </Card>
  );
}
