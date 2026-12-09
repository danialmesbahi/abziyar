import { useCallback, useEffect, useMemo, useState } from 'react';
import { Platform, Share, View } from 'react-native';
import {
  AzText,
  BackButton,
  Button,
  Chip,
  GlassButton,
  InlineWarning,
  ListGroup,
  ListRow,
  MotionModal,
  SectionHeader,
  SegmentedControl,
  Sheet,
  StatTile,
  StatusPill,
  Switch,
  TopBar,
  faDigits,
  formatNumber,
  useAz,
} from '@abziyar/ui';
import { CaretDownIcon, InfoIcon } from 'phosphor-react-native';
import { useSession } from '@/auth/session';
import { DeskTable } from '@/components/desk-table';
import { CycleChart } from '@/components/pond-charts';
import { errorMessage } from '@/utils/api';
import { Picker } from './history-import';
import { download } from './history-parse';
import { pondTitle } from './model';

type Report = {
  cycleId: string; pondId: string; pond: string; stockedOn: string; closedOn: string | null; finalOn: string | null;
  days: number; year: number; stockedCount: number; harvestKg: number; feedKg: number;
  survival: number | null; avgG: number | null; fcr: number | null;
  growth: { day: number; v: number }[]; alive: { day: number; v: number }[];
  previous: { survival: number | null; fcr: number | null } | null;
  forecast: { kg: number; daysBefore: number } | null;
};
type State = { farm: string; today: string; cycles: Report[]; averages: Record<string, { survival: number | null; fcr: number | null }> };
type Row = { day: string; at: string; kind: string; value: string; by: string | null; edited: boolean };

const KIND: Record<string, string> = { water: 'اکسیژن و دما', feed: 'غذا', mortality: 'تلفات', biometry: 'بیومتری', exchange: 'تعویض آب', harvest: 'برداشت', note: 'یادداشت' };
const num = (n: number, decimals?: number) => faDigits(formatNumber(n, decimals === undefined ? {} : { decimals }));
const kg = (n: number) => num(Math.round(n)) + ' کیلو';
const pct = (n: number | null) => (n == null ? '—' : num(Math.round(n)) + '٪');
const ratio = (n: number | null) => (n == null ? '—' : num(n, 2));
const grams = (n: number | null) => (n == null ? '—' : num(n, 1) + ' گرم');
const dm = (day: string) => new Intl.DateTimeFormat('fa-IR', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(day));
const yearFa = (day: string) => new Intl.DateTimeFormat('fa-IR', { year: 'numeric', timeZone: 'UTC' }).format(new Date(day));
const span = (r: Report) => dm(r.stockedOn) + ' تا ' + (r.closedOn ? dm(r.closedOn) : 'امروز');
const forecast = (r: Report) =>
  r.forecast ? num(Math.abs(Math.round(((r.forecast.kg - r.harvestKg) / r.harvestKg) * 100))) + '٪ ' + (r.forecast.kg < r.harvestKg ? 'کمتر' : 'بیشتر') : '—';
const compare = (x: { survival: number | null; fcr: number | null }) => 'بازماندگی ' + pct(x.survival) + ' | ضریب ' + ratio(x.fcr);

function useReports(farmId: string) {
  const session = useSession();
  const { peek } = session;
  const authed = session.status === 'signedIn' ? session.authed : null;
  const [state, setState] = useState<State | null>(() => peek<State>('/me/farms/' + farmId + '/cycle-reports'));
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(async () => {
    if (!authed) return;
    setError(null);
    try {
      setState(await authed<State>('/me/farms/' + farmId + '/cycle-reports'));
    } catch (e) {
      setError(errorMessage(e));
    }
  }, [authed, farmId]);
  useEffect(() => void load(), [load]);
  return { state, error, load, authed };
}

/** A pond's closed cycles under its page, each opening its report (ع۴-۱). */
export function PondCycles({ farmId, pondId, open }: { farmId: string; pondId: string; open: (cycleId: string) => void }) {
  const { state } = useReports(farmId);
  const closed = state?.cycles.filter((c) => c.pondId === pondId && c.closedOn) ?? [];
  if (!closed.length) return null;
  return (
    <View style={{ gap: 8 }}>
      <SectionHeader title="دوره‌های گذشته" />
      <ListGroup>
        {closed.map((r) => (
          <ListRow key={r.cycleId} title={span(r) + ' ' + yearFa(r.closedOn!)} value={kg(r.harvestKg)}
            subtitle={faDigits(r.days) + ' روز | بازماندگی ' + pct(r.survival) + ' | ضریب ' + ratio(r.fcr)} onPress={() => open(r.cycleId)} />
        ))}
      </ListGroup>
    </View>
  );
}

function tiles(r: Report, desk: boolean) {
  return [
    <StatTile key="kg" desk={desk} label="محصول" value={kg(r.harvestKg)} sub={r.finalOn ? 'برداشت نهایی ' + dm(r.finalOn) : 'تا امروز'} />,
    <StatTile key="s" desk={desk} label="بازماندگی" value={pct(r.survival)} {...(!r.closedOn && { tag: 'تخمینی' })} sub={num(r.stockedCount) + ' پست‌لارو'} />,
    <StatTile key="g" desk={desk} label="میانگین وزن" value={grams(r.avgG)} sub={r.finalOn ? 'در برداشت' : 'آخرین اندازه'} />,
    <StatTile key="f" desk={desk} label="ضریب تبدیل غذا" value={ratio(r.fcr)} {...(!r.closedOn && { tag: 'تخمینی' })} sub={kg(r.feedKg) + ' غذا'} />,
  ];
}

/** ع۴-۱: one cycle's report on a phone, with «خروجی» (ع۴-۲). */
export function CycleReport({ farmId, cycleId, back, backLabel }: { farmId: string; cycleId: string; back: () => void; backLabel: string }) {
  const { state, error, load, authed } = useReports(farmId);
  const [exporting, setExporting] = useState(false);
  const r = state?.cycles.find((c) => c.cycleId === cycleId);
  const avg = r && r.closedOn ? state?.averages[r.year] : undefined;
  const t = r && tiles(r, false);
  return (
    <View style={{ gap: 12 }}>
      <View style={{ marginHorizontal: -16, marginTop: -2, marginBottom: -4 }}>
        <TopBar title="گزارش دوره" start={<BackButton label={backLabel} onPress={back} />}
          end={r ? <GlassButton label="خروجی" showLabel onPress={() => setExporting(true)} /> : undefined} />
      </View>
      {error && <><InlineWarning>{error}</InlineWarning><Button kind="plain" label="دوباره" onPress={() => void load()} /></>}
      {r && t && (
        <>
          <AzText variant="subhead" color="text2">
            {pondTitle(r.pond) + ' | ' + span(r) + (r.closedOn ? ' ' + yearFa(r.closedOn) : '') + ' | ' + faDigits(r.days) + ' روز'}
          </AzText>
          <View style={{ flexDirection: 'row', gap: 12 }}>{t[0]}{t[1]}</View>
          <View style={{ flexDirection: 'row', gap: 12 }}>{t[2]}{t[3]}</View>
          {r.growth.length > 0 && (
            <CycleChart label="میانگین وزن، گرم | از ذخیره‌سازی تا برداشت" points={r.growth} days={r.days} height={130} />
          )}
          {(r.previous || avg) && <SectionHeader title="در برابر" />}
          {(r.previous || avg) && (
            <ListGroup>
              {r.previous && <ListRow title="دوره قبلی همین استخر" subtitle={compare(r.previous)} />}
              {avg && <ListRow title={'میانگین مزرعه در ' + faDigits(r.year)} subtitle={compare(avg)} />}
            </ListGroup>
          )}
          {r.forecast && (
            <ListGroup>
              <ListRow icon={InfoIcon} title="مشاور هوشمند"
                subtitle={'برآورد ' + faDigits(r.forecast.daysBefore) + ' روز پیش از برداشت: ' + kg(r.forecast.kg) + ' | ' + forecast(r) + ' از واقعی'} />
            </ListGroup>
          )}
        </>
      )}
      {r && authed && (
        <ExportSheet visible={exporting} wide={false} title={'خروجی گزارش ' + pondTitle(r.pond)} reports={[r]} farmId={farmId}
          authed={authed} farm={state!.farm} onClose={() => setExporting(false)} />
      )}
    </View>
  );
}

/** ع۴-۳: every cycle of a year as a table, the selected one's growth and survival under it. */
export function CycleReports({ farmId, farmName, focus }: { farmId: string; farmName: string; focus?: string | null }) {
  const { state, error, load, authed } = useReports(farmId);
  const [year, setYear] = useState<number | null>(null);
  const [closed, setClosed] = useState(true);
  const [pond, setPond] = useState('all');
  const [picking, setPicking] = useState<'year' | 'pond' | null>(null);
  const [selected, setSelected] = useState<string | null>(focus ?? null);
  const [exporting, setExporting] = useState<'pdf' | 'excel' | null>(null);
  const years = useMemo(() => [...new Set(state?.cycles.map((c) => c.year) ?? [])].sort((a, b) => b - a), [state]);
  const focused = state?.cycles.find((c) => c.cycleId === focus);
  const y = year ?? focused?.year ?? years[0] ?? null;
  const ponds = useMemo(() => {
    const m = new Map<string, string>();
    for (const c of state?.cycles ?? []) m.set(c.pondId, c.pond);
    return [...m].sort((a, b) => a[1].localeCompare(b[1], 'fa', { numeric: true }));
  }, [state]);
  const rows = (state?.cycles ?? []).filter((c) => c.year === y && !!c.closedOn === closed && (pond === 'all' || c.pondId === pond));
  const pick = rows.find((c) => c.cycleId === selected) ?? rows[0];
  const closedCount = (state?.cycles ?? []).filter((c) => c.year === y && c.closedOn).length;
  return (
    <View style={{ gap: 20 }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
        <View style={{ gap: 4 }}>
          <AzText variant="dTitle1" accessibilityRole="header">گزارش دوره‌ها</AzText>
          <AzText variant="subhead" color="text2">{farmName + (y ? ' | ' + faDigits(closedCount) + ' دوره بسته‌شده در ' + faDigits(y) : '')}</AzText>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Button kind="secondary" size="desk" label="خروجی Excel" disabled={!rows.length} onPress={() => setExporting('excel')} />
          <Button size="desk" label="خروجی PDF" disabled={!rows.length} onPress={() => setExporting('pdf')} />
        </View>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Chip label={y ? faDigits(y) : 'سال'} icon={CaretDownIcon} onPress={() => setPicking('year')} />
        <Chip label="دوره‌های بسته‌شده" selected={closed} onPress={() => setClosed((x) => !x)} />
        <Chip label={pond === 'all' ? 'همه استخرها' : pondTitle(ponds.find(([id]) => id === pond)?.[1] ?? '')} icon={CaretDownIcon} onPress={() => setPicking('pond')} />
      </View>
      {error && <><InlineWarning>{error}</InlineWarning><Button kind="plain" label="دوباره" onPress={() => void load()} /></>}
      {state && !rows.length && <AzText color="text2">{closed ? 'در این سال دوره‌ای بسته نشده است.' : 'دوره بازی نیست.'}</AzText>}
      {!!rows.length && (() => {
        // «برداشت» O2:O5 and M66:M68 of the farm workbook: totals of the cycles shown.
        const harvestKg = rows.reduce((a, r) => a + r.harvestKg, 0);
        const stocked = rows.reduce((a, r) => a + r.stockedCount, 0);
        const harvested = rows.reduce((a, r) => a + (r.survival != null ? (r.survival / 100) * r.stockedCount : 0), 0);
        const feed = rows.reduce((a, r) => a + r.feedKg, 0);
        return (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <StatTile desk label="مجموع وزن برداشت" value={kg(harvestKg)} />
            <StatTile desk label="لارو استوک‌شده" value={num(stocked)} />
            <StatTile desk label="لارو برداشت‌شده" value={num(Math.round(harvested))} />
            <StatTile desk label="بازماندگی" value={pct(stocked ? (harvested / stocked) * 100 : null)} />
            <StatTile desk label="غذای مصرفی" value={kg(feed)} />
            <StatTile desk label="FCR کل" value={ratio(harvestKg ? feed / harvestKg : null)} />
          </View>
        );
      })()}
      {!!rows.length && (
        <DeskTable
          columns={[0.9, 2, 0.6, 1.1, 1, 1, 1, 1.4]}
          head={['استخر', 'دوره', 'روز', 'محصول', 'بازماندگی', 'وزن', 'ضریب تبدیل', 'برآورد مشاور هوشمند']}
          rows={rows.map((r) => ({
            key: r.cycleId,
            label: pondTitle(r.pond),
            onPress: () => setSelected(r.cycleId),
            selected: r.cycleId === pick?.cycleId,
            cells: [
              pondTitle(r.pond),
              span(r), faDigits(r.days), kg(r.harvestKg), pct(r.survival), grams(r.avgG), ratio(r.fcr), forecast(r),
            ],
          }))}
        />
      )}
      {pick && (
        <View style={{ flexDirection: 'row', gap: 16 }}>
          <View style={{ flex: 1 }}>
            <CycleChart label={'میانگین وزن ' + pondTitle(pick.pond) + '، گرم'} points={pick.growth.length ? pick.growth : [{ day: 1, v: 0 }]} days={pick.days} height={130} />
          </View>
          <View style={{ flex: 1 }}>
            <CycleChart dark label={'بازماندگی ' + pondTitle(pick.pond) + '، درصد' + (pick.survival != null ? ' | از ۱۰۰ تا ' + pct(pick.survival).replace('٪', '') : '')}
              points={pick.alive} days={pick.days} height={130} ticks={[100, 85, 70]} />
          </View>
        </View>
      )}
      {picking && (
        <Picker
          title={picking === 'year' ? 'سال' : 'استخر'}
          options={picking === 'year'
            ? years.map((x) => ({ key: String(x), label: faDigits(x) }))
            : [{ key: 'all', label: 'همه استخرها' }, ...ponds.map(([id, label]) => ({ key: id, label: pondTitle(label) }))]}
          value={picking === 'year' ? (y ? String(y) : null) : pond}
          onPick={(k) => (picking === 'year' ? setYear(Number(k)) : setPond(k))}
          onClose={() => setPicking(null)}
        />
      )}
      {exporting && authed && state && (
        <ExportSheet visible wide initial={exporting} title={'خروجی ' + faDigits(rows.length) + ' دوره'} reports={rows} farmId={farmId}
          authed={authed} farm={state.farm} onClose={() => setExporting(null)} />
      )}
    </View>
  );
}

type Authed = <T>(path: string, init?: RequestInit) => Promise<T>;

/** ع۴-۲: PDF to read and send, Excel (CSV) to work with; the summary is always in, daily records and notes on request. */
function ExportSheet({ visible, wide, title, reports, farmId, authed, farm, onClose, initial = 'pdf' }: {
  visible: boolean; wide: boolean; title: string; reports: Report[]; farmId: string; authed: Authed; farm: string;
  onClose: () => void; initial?: 'pdf' | 'excel';
}) {
  const { c } = useAz();
  const [kind, setKind] = useState<'pdf' | 'excel'>(initial);
  const [records, setRecords] = useState(true);
  const [notes, setNotes] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const make = async () => {
    setBusy(true);
    setFailure(null);
    try {
      const daily = new Map<string, Row[]>();
      if (records || notes)
        for (const r of reports) {
          const rows = await authed<Row[]>('/me/farms/' + farmId + '/cycle-reports/' + r.cycleId + '/records');
          daily.set(r.cycleId, rows.filter((x) => (x.kind === 'note' ? notes : records)));
        }
      const name = reports.length === 1 ? 'گزارش ' + pondTitle(reports[0]!.pond) : 'گزارش دوره‌ها';
      if (Platform.OS !== 'web') {
        await Share.share({ title: name, message: summaryText(reports, farm) });
      } else if (kind === 'excel') {
        download(name + '.csv', [
          ['استخر', 'از', 'تا', 'روز', 'محصول (کیلو)', 'بازماندگی (٪)', 'وزن (گرم)', 'ضریب تبدیل', 'غذا (کیلو)', 'ذخیره‌سازی'],
          ...reports.map((r) => [pondTitle(r.pond), r.stockedOn, r.closedOn ?? '', r.days, Math.round(r.harvestKg), r.survival == null ? '' : Math.round(r.survival), r.avgG ?? '', r.fcr == null ? '' : r.fcr.toFixed(2), Math.round(r.feedKg), r.stockedCount]),
          ...(daily.size ? [[], ['استخر', 'روز', 'ساعت', 'ثبت', 'مقدار', 'ثبت‌کننده', 'اصلاح‌شده']] : []),
          ...reports.flatMap((r) => (daily.get(r.cycleId) ?? []).map((x) => [pondTitle(r.pond), x.day, x.at.slice(11, 16), KIND[x.kind] ?? x.kind, x.value, x.by ?? '', x.edited ? 'بله' : ''])),
        ]);
      } else printReport(name, farm, reports, daily);
      onClose();
    } catch (e) {
      setFailure(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  const body = (
    <View style={{ gap: 12 }}>
      <SegmentedControl desk={wide} segments={[{ key: 'pdf', label: 'PDF' }, { key: 'excel', label: 'Excel' }]} value={kind} onChange={setKind} />
      <SectionHeader title="چه چیزی در فایل باشد" />
      <ListGroup>
        <ListRow title="خلاصه و نمودارها" end={<StatusPill tone="neutral" icon={null} label="همیشه" />} />
        <ListRow title="همه ثبت‌های روزانه" end={<Switch label="همه ثبت‌های روزانه" value={records} onValueChange={setRecords} />} />
        <ListRow title="یادداشت‌ها و عکس‌ها" end={<Switch label="یادداشت‌ها و عکس‌ها" value={notes} onValueChange={setNotes} />} />
      </ListGroup>
      <AzText variant="footnote" color="text2">{'فایل روی ' + (wide ? 'همین دستگاه' : 'گوشی') + ' ساخته می‌شود و با هر برنامه‌ای که بخواهید فرستاده می‌شود. به اینترنت نیاز دارد.'}</AzText>
      {failure && <InlineWarning>{failure}</InlineWarning>}
      <Button size={wide ? 'desk' : 'lg'} label={'ساختن ' + (kind === 'pdf' ? 'PDF' : 'Excel')} disabled={busy} onPress={() => void make()} />
    </View>
  );
  if (wide)
    return (
      <MotionModal visible={visible} maxWidth={480} onClose={onClose}>
        <View style={{ backgroundColor: c.raised, borderRadius: 22, padding: 24, gap: 14 }}>
          <AzText variant="dTitle3">{title}</AzText>
          {body}
          <Button size="desk" kind="secondary" label="انصراف" onPress={onClose} />
        </View>
      </MotionModal>
    );
  return (
    <Sheet visible={visible} title={title} cancelLabel="انصراف" height={560} onClose={onClose}>
      {body}
    </Sheet>
  );
}

function summaryText(reports: Report[], farm: string) {
  return [farm, ...reports.map((r) => [pondTitle(r.pond) + ' | ' + span(r) + ' | ' + faDigits(r.days) + ' روز',
    'محصول ' + kg(r.harvestKg) + ' | بازماندگی ' + pct(r.survival) + ' | وزن ' + grams(r.avgG) + ' | ضریب ' + ratio(r.fcr)].join('\n'))].join('\n\n');
}

const esc = (s: string) => s.replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]!);
/** A small line chart for the printed report, day 1 on the right as in the app. */
function svgLine(points: { day: number; v: number }[], days: number, color: string) {
  if (points.length < 2) return '';
  const w = 320, h = 90, hi = Math.max(...points.map((p) => p.v)), lo = Math.min(...points.map((p) => p.v), 0);
  const x = (d: number) => w - 4 - ((d - 1) * (w - 8)) / Math.max(days - 1, 1);
  const y = (v: number) => h - 4 - ((v - lo) * (h - 8)) / Math.max(hi - lo, 1);
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><polyline fill="none" stroke="${color}" stroke-width="2" points="${points.map((p) => x(p.day) + ',' + y(p.v)).join(' ')}"/></svg>`;
}
/** Web PDF: a printable page in a new window; the browser's print dialog saves it as PDF. */
function printReport(name: string, farm: string, reports: Report[], daily: Map<string, Row[]>) {
  const w = window.open('', '_blank');
  if (!w) throw new Error('پنجره چاپ باز نشد. اجازه باز شدن پنجره را بدهید.');
  const parts = reports.map((r) => {
    const rows = daily.get(r.cycleId) ?? [];
    return `<section><h2>${esc(pondTitle(r.pond))}</h2><p class="sub">${esc(span(r) + ' | ' + faDigits(r.days) + ' روز')}</p>
      <table class="facts"><tr><th>محصول</th><th>بازماندگی</th><th>میانگین وزن</th><th>ضریب تبدیل غذا</th></tr>
      <tr><td>${esc(kg(r.harvestKg))}</td><td>${esc(pct(r.survival))}</td><td>${esc(grams(r.avgG))}</td><td>${esc(ratio(r.fcr))}</td></tr></table>
      <div class="charts"><figure>${svgLine(r.growth, r.days, '#007a99')}<figcaption>میانگین وزن، گرم</figcaption></figure>
      <figure>${svgLine(r.alive, r.days, '#1c2330')}<figcaption>بازماندگی، درصد</figcaption></figure></div>
      ${rows.length ? `<table><tr><th>روز</th><th>ثبت</th><th>مقدار</th><th>ثبت‌کننده</th></tr>${rows
        .map((x) => `<tr><td>${esc(faDigits(dm(x.day)))}</td><td>${esc(KIND[x.kind] ?? x.kind)}${x.edited ? ' (اصلاح‌شده)' : ''}</td><td>${esc(faDigits(x.value))}</td><td>${esc(x.by ?? '')}</td></tr>`)
        .join('')}</table>` : ''}</section>`;
  });
  w.document.write(`<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>${esc(name)}</title><style>
    body{font-family:Vazirmatn,Tahoma,sans-serif;color:#1c2330;margin:32px}h1{font-size:22px;margin:0}h2{font-size:18px;margin:24px 0 4px}
    .sub{color:#5b6472;margin:0 0 12px}table{border-collapse:collapse;width:100%;margin:8px 0;font-size:12px}th,td{border-bottom:1px solid #e3e7ee;padding:6px;text-align:right}
    th{color:#5b6472;font-weight:600}.facts td{font-size:16px;font-weight:700}.charts{display:flex;gap:16px}figure{margin:0}figcaption{font-size:12px;color:#5b6472}
    section{page-break-inside:avoid}</style></head><body><h1>${esc(name)}</h1><p class="sub">${esc(farm)}</p>${parts.join('')}</body></html>`);
  w.document.close();
  w.focus();
  setTimeout(() => w.print(), 300);
}
