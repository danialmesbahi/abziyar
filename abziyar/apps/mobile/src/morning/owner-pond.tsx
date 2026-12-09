import { AzText, Button, Card, faDigits, formatNumber, ListGroup, ListRow, SectionHeader, SegmentedControl, Sheet, StatTile, StatusPill, Stepper, EmptyState, ClipboardTextIcon, WavesIcon } from '@abziyar/ui';
import { PageSkeleton } from '@/components/page-skeleton';
import { type CycleFacts, fcr as feedConversion, standingBiomassKg, survivalFraction } from '@abziyar/domain';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, View } from 'react-native';
import { useSession } from '@/auth/session';
import { DeskTable } from '@/components/desk-table';
import { correctable, CorrectionForm, deadline, type Target } from './corrections';
import { FeedChart, OxygenChart } from '@/components/pond-charts';
import { pondTitle } from './model';

type Preset = '7' | '30' | 'cycle';
type Span = { preset: Preset } | { from: string; to: string };
type Row = { id: string; kind: string; at: string; receivedAt: string | null; deadline: string | null; version: number; actor: string | null; data: Record<string, unknown> };
export type PondSummary = {
  day: string;
  range: Preset | 'custom';
  pond: { label: string; areaM2: number | null; threshold: number | null };
  cycle: { id: string; stockedOn: string; stockedCount: number } | null;
  biometry: { day: string; avgWeightG: number } | null;
  survival: { day: string; pct: number; method: string | null } | null;
  feedTotalKg: number;
  harvestKg: number;
  /** Inputs of the decided population model; null without an open cycle (and from an older server). */
  facts?: {
    stockedBiomassKg: number;
    harvests: { date: string; weightKg: number; final: boolean; sampleAvgWeightG?: number }[];
    transfersIn: { date: string; count: number; weightKg: number }[];
    transfersOut: { date: string; count: number; weightKg: number }[];
    /** The cycle's losses and biometries: survival follows from them (from 2026-12-09). */
    mortalities?: { date: string; weightKg: number | null; count: number | null }[];
    biometries?: { date: string; avgWeightG: number }[];
  } | null;
  days: { day: string; morning: number | null; evening: number | null; feedKg: number }[];
  records: Row[];
};

const presets: { key: Preset; label: string }[] = [
  { key: '7', label: '۷ روز' },
  { key: '30', label: '۳۰ روز' },
  { key: 'cycle', label: 'کل دوره' },
];
const methods: Record<string, string> = { cast_net: 'تور پرتابی', harvest_count: 'شمارش برداشت', estimate: 'تخمین' };
const one = (n: number) => formatNumber(n, { decimals: 1 });
const DAY = 86_400_000;
const shift = (d: string, k: number) => new Date(Date.parse(d) + k * DAY).toISOString().slice(0, 10);
const between = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);
const monthDay = (d: string) => new Intl.DateTimeFormat('fa-IR', { month: 'long', day: 'numeric', timeZone: 'UTC' }).format(new Date(d));
const ago = (d: string, today: string) => {
  const n = between(d, today);
  return n <= 0 ? 'امروز' : n === 1 ? 'دیروز' : faDigits(n) + ' روز پیش';
};

/**
 * Biomass and feed conversion (م۳-۳) by the decided population model (pop-2.1): shrimp standing = base × survival
 * − harvested count − moved out; biomass = that × latest mean weight; FCR = feed ÷ weight gained (standing + harvested
 * + moved out − stocked − moved in). Inputs that cannot give a number show «—», never a made-up zero.
 */
export function estimates(s: PondSummary) {
  if (!s.cycle || !s.facts) return { biomass: null, fcr: null, stale: false, survival: null, lostKg: 0 };
  const facts: CycleFacts = {
    stockedCount: s.cycle.stockedCount,
    ...s.facts,
    latestSurvival: s.survival ? { date: s.survival.day, fraction: s.survival.pct / 100 } : null,
    latestBiometry: s.biometry ? { date: s.biometry.day, avgWeightG: s.biometry.avgWeightG } : null,
    totalFeedKg: s.feedTotalKg,
  };
  const b = standingBiomassKg(facts);
  const f = feedConversion(facts);
  const sv = survivalFraction(facts);
  return {
    survival: sv.ok ? sv.value * 100 : null,
    lostKg: (s.facts.mortalities ?? []).reduce((t, m) => t + (m.weightKg ?? 0), 0),
    biomass: b.ok ? b.value : null,
    fcr: f.ok ? f.value : null,
    // A partial harvest after the last sample: the mean weight may have changed (ک۹-۴).
    stale: (b.ok && b.flags.includes('needs-fresh-biometry')) || (f.ok && f.flags.includes('needs-fresh-biometry')),
  };
}

/** Boards م۳-۱ (phone), م۳-۲ (desktop) and م۳-۳ (the basis of an estimate): one pond over a span, for the owner. */
const summaryPath = (farmId: string, pondId: string, query: string) => '/me/farms/' + farmId + '/ponds/' + pondId + '/summary?' + query;

/** Fetches each pond's 7-day page in the background once the list is on screen, so opening a pond never shows a loading page. */
export function useWarmPonds(farmId: string, pondIds: string[]) {
  const { authed, peek } = useSession();
  const asked = useRef(new Set<string>());
  const ids = pondIds.join(',');
  useEffect(() => {
    const timer = setTimeout(() => {
      for (const id of ids ? ids.split(',') : []) {
        const path = summaryPath(farmId, id, 'range=7');
        if (asked.current.has(path) || peek(path)) continue;
        asked.current.add(path);
        authed(path).catch(() => asked.current.delete(path));
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [authed, peek, farmId, ids]);
}

export function OwnerPond({
  farmId,
  pondId,
  zone,
  wide,
  rangeAsk,
  onRecord,
  revision = 0,
  onNotice,
}: {
  farmId: string;
  pondId: string;
  zone: string;
  wide: boolean;
  /** Counts presses of «بازه» in the phone's top bar, which the home screen draws. */
  rangeAsk: number;
  /** م۸-۳: on a phone a record opens its own page, which the home screen draws with its top bar. */
  onRecord?: (t: Target) => void;
  revision?: number;
  onNotice?: (text: string) => void;
}) {
  const [editing, setEditing] = useState<Target | null>(null);
  const { authed, peek } = useSession();
  const [span, setSpan] = useState<Span>({ preset: '7' });
  // A pond opened before (or warmed from the list) draws at once; the fetch below only refreshes it in place.
  const [data, setData] = useState<PondSummary | null>(() => peek<PondSummary>(summaryPath(farmId, pondId, 'range=7')));
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [basis, setBasis] = useState<'biomass' | 'fcr' | null>(null);
  const [choosing, setChoosing] = useState(false);
  useEffect(() => {
    if (rangeAsk) setChoosing(true);
  }, [rangeAsk]);
  const query = 'preset' in span ? 'range=' + span.preset : 'from=' + span.from + '&to=' + span.to;
  useEffect(() => {
    let alive = true;
    setFailed(false);
    void authed<PondSummary>(summaryPath(farmId, pondId, query))
      .then((s) => alive && setData(s))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [authed, farmId, pondId, query, retry, revision]);

  const title = pondTitle(data?.pond.label ?? '');
  if (!data)
    return (
      <>
        {failed ? (
          <Card>
            <AzText color="text2">اطلاعات این استخر دریافت نشد.</AzText>
            <Button kind="secondary" label="دوباره" onPress={() => setRetry((n) => n + 1)} />
          </Card>
        ) : (
          <PageSkeleton wide={wide} label="در حال دریافت اطلاعات استخر…" />
        )}
      </>
    );

  const today = data.day;
  const clock = (at: string) =>
    new Intl.DateTimeFormat('fa-IR', { hour: 'numeric', minute: '2-digit', hourCycle: 'h23', timeZone: zone }).format(new Date(at));
  const localDay = (at: string) => new Intl.DateTimeFormat('sv-SE', { timeZone: zone }).format(new Date(at));
  /** «۶:۱۵» today on the phone, «امروز ۶:۱۵» on desktop, «دیروز ۱۱:۰۴», «۳۰ مهر ۱۱:۰۴». */
  const when = (at: string, word: boolean) => {
    const d = localDay(at);
    const prefix = d === today ? (word ? 'امروز ' : '') : d === shift(today, -1) ? 'دیروز ' : monthDay(d) + ' ';
    return prefix + clock(at);
  };
  const late = (r: Row) => !!r.receivedAt && localDay(r.receivedAt) > localDay(r.at);
  const received = (r: Row) => (r.receivedAt ? 'رسید ' + (late(r) ? when(r.receivedAt, true) : clock(r.receivedAt)) : '—');
  const target = (r: Row): Target | null =>
    correctable(r.kind) && r.deadline && !r.data.skipReason
      ? { entity: r.kind, recordId: r.id, version: r.version, pond: data.pond.label, values: r.data, at: r.at, actor: r.actor, deadline: r.deadline }
      : null;
  const n = (v: unknown) => (typeof v === 'number' ? one(v) : '—');
  /** The record's own name and its value: «وعده ۲» and «۶٫۰ کیلو». */
  const describe = (r: Row): { name: string; value: string; phone: string } => {
    const d = r.data;
    switch (r.kind) {
      case 'water_readings': {
        const slot = d.slot === 'evening' ? ' عصر' : '';
        if (d.skipReason || (d.oxygenMgL == null && d.tempC == null))
          return { name: 'اکسیژن و دما' + slot, value: 'اندازه‌گیری نشد', phone: 'اکسیژن و دما' + slot + ' اندازه‌گیری نشد' };
        return { name: 'اکسیژن و دما' + slot, value: n(d.oxygenMgL) + ' و ' + n(d.tempC), phone: 'اکسیژن' + slot + ' ' + n(d.oxygenMgL) + ' | دما ' + n(d.tempC) };
      }
      case 'recheck':
        return { name: 'اکسیژن، اندازه‌گیری دوباره', value: n(d.oxygenMgL), phone: 'اکسیژن ' + n(d.oxygenMgL) };
      case 'aerator':
        return { name: 'هواده روشن شد', value: '—', phone: 'هواده روشن شد' };
      case 'feedings': {
        const meal = 'وعده ' + faDigits(Number(d.meal));
        const value = d.skipReason ? 'نگه داشته شد' : n(d.feedKg) + ' کیلو';
        return { name: meal, value, phone: meal + ': ' + value };
      }
      case 'mortalities': {
        const value = d.weightKg != null ? n(d.weightKg) + ' کیلو' : faDigits(Number(d.count)) + ' میگو';
        return { name: 'تلفات', value, phone: 'تلفات: ' + value };
      }
      case 'water_exchanges':
        return { name: 'تعویض آب', value: faDigits(Number(d.percent)) + '٪', phone: 'تعویض آب: ' + faDigits(Number(d.percent)) + '٪' };
      case 'pond_notes':
        return { name: 'یادداشت', value: String(d.body), phone: 'یادداشت: ' + String(d.body) };
      case 'biometries':
        return { name: 'بیومتری', value: n(d.avgWeightG) + ' گرم', phone: 'بیومتری: ' + n(d.avgWeightG) + ' گرم' };
      case 'harvests': {
        const name = d.kind === 'final' ? 'برداشت نهایی' : 'برداشت جزئی';
        return { name, value: n(d.weightKg) + ' کیلو', phone: name + ': ' + n(d.weightKg) + ' کیلو' };
      }
      default:
        return { name: 'بازماندگی', value: faDigits(Number(d.survivalPct)) + '٪', phone: 'بازماندگی: ' + faDigits(Number(d.survivalPct)) + '٪' };
    }
  };

  const { biomass, fcr, stale, survival, lostKg } = estimates(data);
  const survivalLabel = survival == null ? null : 'بازماندگی ' + faDigits(Math.round(survival)) + '٪';
  const estTag = stale ? 'بیومتری تازه لازم' : 'تخمینی';
  const threshold = data.pond.threshold;
  const spanLabel =
    'preset' in span
      ? presets.find((p) => p.key === span.preset)!.label
      : monthDay(span.from) + ' تا ' + (span.to === today ? 'امروز' : monthDay(span.to));
  const cycleDays = data.cycle ? between(data.cycle.stockedOn, today) + 1 : 0;

  const sheet = basis && (
    <Sheet
      visible
      height={520}
      title={basis === 'biomass' ? 'بیومس، تخمینی' : 'ضریب تبدیل، تخمینی'}
      cancelLabel="بستن"
      onClose={() => setBasis(null)}
      footnote={
        basis === 'biomass'
          ? 'بیومس = (تعداد ذخیره‌سازی − تلفات − برداشت‌شده) × میانگین وزن. هر کیلو تلفات و برداشت خودکار از بیومس کم می‌شود.' + (stale ? ' بعد از برداشت، بیومتری تازه عدد را دقیق می‌کند.' : '')
          : 'ضریب تبدیل = غذای کل دوره ÷ وزنی که اضافه شده (بیومس + برداشت − وزن ذخیره‌سازی). هر چه کمتر، غذا بهتر به وزن تبدیل شده است.'
      }
    >
      <View style={{ gap: 16 }}>
        <AzText variant="numMetric">
          {basis === 'biomass'
            ? biomass == null ? '—' : formatNumber(Math.round(biomass)) + ' کیلوگرم'
            : fcr == null ? '—' : formatNumber(fcr, { decimals: 2 })}
        </AzText>
        {basis === 'biomass' ? (
          <ListGroup>
            <ListRow title="تعداد ذخیره‌سازی" value={data.cycle ? formatNumber(data.cycle.stockedCount) : '—'} />
            <ListRow title="تلفات کل دوره" value={formatNumber(Math.round(lostKg)) + ' کیلو'} />
            <ListRow title="بازماندگی" subtitle="خودکار، از تلفات" value={survival == null ? '—' : faDigits(Math.round(survival)) + '٪'} />
            <ListRow
              title="میانگین وزن"
              subtitle={data.biometry ? 'بیومتری ' + ago(data.biometry.day, today) : 'ثبت نشده'}
              value={data.biometry ? one(data.biometry.avgWeightG) + ' گرم' : '—'}
            />
            <ListRow title="برداشت تا امروز" value={formatNumber(data.harvestKg) + ' کیلو'} />
          </ListGroup>
        ) : (
          <ListGroup>
            <ListRow title="غذای کل دوره" value={formatNumber(Math.round(data.feedTotalKg)) + ' کیلو'} />
            <ListRow
              title="بیومس"
              subtitle="تخمینی"
              value={biomass == null ? '—' : formatNumber(Math.round(biomass)) + ' کیلوگرم'}
            />
            <ListRow title="برداشت تا امروز" value={formatNumber(data.harvestKg) + ' کیلو'} />
          </ListGroup>
        )}
      </View>
    </Sheet>
  );

  const rangeSheet = choosing && data.cycle && (
    <RangeSheet
      wide={wide}
      span={span}
      stockedOn={data.cycle.stockedOn}
      today={today}
      onClose={() => setChoosing(false)}
      onChoose={(s) => {
        setSpan(s);
        setChoosing(false);
      }}
    />
  );

  if (!data.cycle)
    return (
      <>
        {wide && <AzText variant="dTitle1" accessibilityRole="header">{title}</AzText>}
        <EmptyState icon={WavesIcon} title="این استخر دورهٔ باز ندارد">با ذخیره‌سازی تازه، عددها و نمودارهای دوره اینجا می‌آیند.</EmptyState>
      </>
    );

  const tile = (key: 'biomass' | 'fcr', node: React.ReactNode) => (
    <Pressable
      key={key}
      style={{ flex: 1, flexBasis: 0, minWidth: 0 }}
      accessibilityRole="button"
      accessibilityHint="مبنای این عدد را باز می‌کند"
      onPress={() => setBasis(key)}
    >
      {node}
    </Pressable>
  );
  // Four equal columns (م۳-۲), whether or not a tile opens its basis.
  const cell = (node: React.ReactNode) => <View style={{ flex: 1, flexBasis: 0, minWidth: 0 }}>{node}</View>;
  const biomassValue = (unit: string) => (biomass == null ? '—' : formatNumber(Math.round(biomass)) + ' ' + unit);
  const fcrValue = fcr == null ? '—' : formatNumber(fcr, { decimals: 2 });
  const oxygenLabel = (desk: boolean) =>
    (desk ? 'اکسیژن، میلی‌گرم در لیتر | پررنگ با نقطه: صبح | نازک: عصر' : 'اکسیژن صبح، میلی‌گرم در لیتر') +
    (threshold != null ? ' | نقطه‌چین: آستانه ' + one(threshold) : '');

  if (wide) {
    const exportTable = () => {
      if (Platform.OS !== 'web') return;
      const cells = (r: Row) => {
        const d = describe(r);
        return [when(r.at, true), d.name, d.value, r.actor ?? '', (late(r) ? 'دیررسیده | ' : '') + received(r)];
      };
      const csv = [['زمان وقوع', 'ثبت', 'مقدار', 'ثبت‌کننده', 'وضعیت'], ...data.records.map(cells)]
        .map((line) => line.map((v) => '"' + v.replace(/"/g, '""') + '"').join(','))
        .join('\r\n');
      // A byte order mark so Excel reads the Persian text as UTF-8.
      const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'pond-' + data.pond.label + '-' + (data.days[0]?.day ?? today) + '-' + (data.days.at(-1)?.day ?? today) + '.csv';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    };
    return (
      <>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
          <View style={{ flex: 1, minWidth: 240, gap: 4 }}>
            <AzText variant="dTitle1" accessibilityRole="header">{title}</AzText>
            <AzText variant="subhead" color="text2" style={{ fontSize: 14, lineHeight: 24 }}>
              {[faDigits(cycleDays) + ' روز از دوره', data.pond.areaM2 ? formatNumber(data.pond.areaM2) + ' متر مربع' : null].filter(Boolean).join(' | ')}
            </AzText>
          </View>
          <View style={{ flexDirection: 'row', gap: 8, paddingTop: 4 }}>
            {Platform.OS === 'web' && <Button size="desk" kind="secondary" label="خروجی جدول" onPress={exportTable} />}
            <Button size="desk" kind="secondary" label={spanLabel} onPress={() => setChoosing(true)} />
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          {cell(<StatTile desk label="میانگین وزن" value={data.biometry ? one(data.biometry.avgWeightG) + ' گرم' : '—'} sub={data.biometry ? 'بیومتری ' + ago(data.biometry.day, today) : 'بیومتری ثبت نشده'} />)}
          {tile('biomass', <StatTile desk label="بیومس" value={biomassValue('کیلوگرم')} tag={estTag} sub={survivalLabel ?? 'بیومتری لازم است'} />)}
          {tile('fcr', <StatTile desk label="ضریب تبدیل غذایی" value={fcrValue} tag={estTag} sub={'غذای کل ' + formatNumber(Math.round(data.feedTotalKg)) + ' کیلو'} />)}
          {cell(<StatTile desk label="روز دوره" value={faDigits(cycleDays)} sub={'ذخیره‌سازی ' + monthDay(data.cycle.stockedOn)} />)}
        </View>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <OxygenChart days={data.days} today={today} threshold={threshold} evening height={120} label={oxygenLabel(true)} />
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <FeedChart days={data.days} today={today} height={120} label="غذای روزانه، کیلوگرم" />
          </View>
        </View>
        {data.records.length ? (
          <DeskTable
            columns={[140, 160, 140, 160, 436]}
            head={['زمان وقوع', 'ثبت', 'مقدار', 'ثبت‌کننده', 'وضعیت']}
            rows={data.records.map((r) => {
              const d = describe(r);
              const t = target(r);
              return {
                key: r.id,
                cells: [when(r.at, true), d.name, d.value, r.actor ?? '—', (late(r) ? 'دیررسیده | ' : '') + received(r)],
                // م۸-۵: before its deadline a row opens the correction window; after it the row is only read.
                onPress: t && !deadline(t.deadline, zone).passed ? () => setEditing(t) : undefined,
              };
            })}
          />
        ) : (
          <Card>
            <EmptyState bare compact icon={ClipboardTextIcon} title="در این بازه ثبتی نیست">بازهٔ دیگری را انتخاب کنید.</EmptyState>
          </Card>
        )}
        {sheet}
        {rangeSheet}
        {editing && (
          <CorrectionForm
            farmId={farmId}
            zone={zone}
            target={editing}
            wide
            onClose={() => setEditing(null)}
            onDone={(text) => {
              setEditing(null);
              setRetry((k) => k + 1);
              onNotice?.(text);
            }}
          />
        )}
      </>
    );
  }

  const shown = data.records.slice(0, 60);
  return (
    <>
      <SegmentedControl
        segments={presets}
        value={'preset' in span ? span.preset : ('' as Preset)}
        onChange={(k) => setSpan({ preset: k })}
      />
      {!('preset' in span) && (
        <AzText variant="footnote" color="text2" style={{ paddingHorizontal: 4 }}>{spanLabel}</AzText>
      )}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {tile('biomass', <StatTile label="بیومس" value={biomassValue('کیلو')} tag={estTag} />)}
        {tile('fcr', <StatTile label="ضریب تبدیل" value={fcrValue} tag={estTag} />)}
      </View>
      <OxygenChart days={data.days} today={today} threshold={threshold} height={90} label={oxygenLabel(false)} />
      <FeedChart days={data.days} today={today} height={80} label="غذای روزانه، کیلوگرم" />
      <SectionHeader title="ثبت‌ها" />
      {shown.length ? (
        <ListGroup>
          {shown.map((r) => {
            const d = describe(r);
            const sub = [when(r.at, false), r.kind === 'recheck' ? 'اندازه‌گیری دوباره' : null, r.actor, late(r) ? received(r) : null];
            return (
              <ListRow
                key={r.id}
                title={d.phone}
                titleEnd={late(r) ? <StatusPill label="دیررسیده" tone="neutral" icon={null} /> : undefined}
                subtitle={sub.filter(Boolean).join(' | ')}
                onPress={onRecord && target(r) ? () => onRecord(target(r)!) : undefined}
              />
            );
          })}
        </ListGroup>
      ) : (
        <Card>
          <EmptyState bare compact icon={ClipboardTextIcon} title="در این بازه ثبتی نیست">بازهٔ دیگری را انتخاب کنید.</EmptyState>
        </Card>
      )}
      {data.records.length > shown.length && (
        <AzText variant="footnote" color="text3" style={{ paddingHorizontal: 4 }}>
          {'تازه‌ترین ' + faDigits(shown.length) + ' ثبت از ' + faDigits(data.records.length) + '. همه در نسخهٔ دسکتاپ با «خروجی جدول».'}
        </AzText>
      )}
      {sheet}
      {rangeSheet}
    </>
  );
}

/** «بازه» (م۳-۱ note 1): any span of the open cycle, one day at a time; on desktop also the three usual spans. */
function RangeSheet({
  wide,
  span,
  stockedOn,
  today,
  onClose,
  onChoose,
}: {
  wide: boolean;
  span: Span;
  stockedOn: string;
  today: string;
  onClose: () => void;
  onChoose: (s: Span) => void;
}) {
  const last = between(stockedOn, today);
  const initial = 'preset' in span
    ? { from: Math.max(0, last - (span.preset === '30' ? 29 : span.preset === 'cycle' ? last : 6)), to: last }
    : { from: between(stockedOn, span.from), to: between(stockedOn, span.to) };
  const [from, setFrom] = useState(initial.from);
  const [to, setTo] = useState(initial.to);
  const label = (k: number) => (k === last ? 'امروز' : monthDay(shift(stockedOn, k)));
  return (
    <Sheet visible height={wide ? 480 : 380} title="بازه" subtitle={'از ذخیره‌سازی ' + monthDay(stockedOn) + ' تا امروز'} onClose={onClose}>
      <View style={{ gap: 16 }}>
        {wide && (
          <ListGroup>
            {presets.map((p) => (
              <ListRow
                key={p.key}
                title={p.label}
                checked={'preset' in span && span.preset === p.key}
                onPress={() => onChoose({ preset: p.key })}
              />
            ))}
          </ListGroup>
        )}
        <ListGroup>
          <ListRow title="از" end={<Stepper label="روز آغاز" value={from} min={0} max={to} onChange={setFrom} format={label} />} />
          <ListRow title="تا" end={<Stepper label="روز پایان" value={to} min={from} max={last} onChange={setTo} format={label} />} />
        </ListGroup>
        <Button full label="نمایش این بازه" onPress={() => onChoose({ from: shift(stockedOn, from), to: shift(stockedOn, to) })} />
      </View>
    </Sheet>
  );
}
