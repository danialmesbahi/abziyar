import {
  AlertDialog, AzText, Button, Card, ChoiceList, faDigits, ListGroup, ListRow, SegmentedControl, StatTile, StatusPill, useAz,
} from '@abziyar/ui';
import { CaretDownIcon, ClockIcon, WarningIcon } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useSession } from '@/auth/session';
import { DeskTable } from '@/components/desk-table';
import { useRead } from '@/consultant/data';
import { Window } from '@/inventory/feed-loans';
import { ScenarioChart, TrendChart } from './charts';
import {
  type Accuracy, HORIZONS, type Horizon, horizonAt, horizonText, kgs, type Levers, n1, n2, nightName, type Overview, type OverviewRow, pct,
  pond, type PondForecast, type Scenario, type Solution, solutionTitle, tons,
} from './data';
import { PhoneBar, PlanPage, WaitingPage } from './plan';

type View_ = { kind: 'overview' } | { kind: 'plan' } | { kind: 'accuracy' } | { kind: 'pond' | 'solutions' | 'scenario'; id: string; from?: View_ };

/**
 * The owner's «مشاور هوشمند» (boards د۲-۱ to د۴-۳): the farm at a glance for 5 or 10 days or to the harvest, each pond's
 * forecast, its solutions, a scenario to try and how accurate the forecasts were. The numbers are the provisional model's.
 */
export function Advisor({ farmId, farmName, wide, home, initial, onDeep, consult }: {
  farmId: string; farmName: string; wide: boolean; home: () => void; initial?: 'plan'; onDeep?: (deep: boolean) => void;
  /** ش۱-۴ note 3: a consultant's collaboration; the forecast and the plan of its ponds, read only. */
  consult?: string;
}) {
  const [view, setView] = useState<View_>({ kind: initial ?? 'overview' });
  // Pages under the overview are task pages without the tab bar, as in د۲-۳, د۳-۱ and د۴-۳.
  useEffect(() => onDeep?.(view.kind !== 'overview'), [view.kind, onDeep]);
  const [h, setH] = useState<Horizon>('10');
  const base = consult ? '/me/consultant/requests/' + consult + '/advisor' : '/me/farms/' + farmId + '/advisor';
  const ro = !!consult;
  const go = (v: View_) => setView(v);
  const toOverview = () => go({ kind: 'overview' });
  if (view.kind === 'plan')
    return <PlanPage farmId={farmId} base={base} owner={!ro} wide={wide} back={initial ? home : toOverview} openForecast={(id) => go({ kind: 'pond', id, from: view })} />;
  if (view.kind === 'accuracy') return <AccuracyPage base={base} wide={wide} back={toOverview} openPond={(id) => go({ kind: 'pond', id, from: view })} />;
  if (view.kind === 'pond')
    return <PondPage base={base} id={view.id} h={h} setH={setH} wide={wide} back={() => go(view.from ?? { kind: 'overview' })}
      solutions={ro ? undefined : () => go({ kind: wide ? 'scenario' : 'solutions', id: view.id, from: view })} />;
  if (view.kind === 'solutions')
    return <SolutionsPage base={base} id={view.id} back={() => go(view.from ?? { kind: 'overview' })} compare={() => go({ kind: 'scenario', id: view.id, from: view })} />;
  if (view.kind === 'scenario') return <ScenarioPage base={base} id={view.id} wide={wide} back={() => go(view.from ?? { kind: 'overview' })} />;
  return <OverviewPage base={base} farmName={farmName} h={h} setH={setH} wide={wide} go={go} ro={ro} back={ro ? home : undefined} />;
}

const statusPill = (s: OverviewRow['status']) =>
  s === 'action' ? <StatusPill tone="warn" label="نیاز به اقدام" icon={null} /> : s === 'ahead' ? <StatusPill tone="ok" label="فرصت" icon={null} /> : null;

function Horizons({ h, setH, wide }: { h: Horizon; setH: (h: Horizon) => void; wide: boolean }) {
  return (
    <View style={wide ? { alignSelf: 'flex-start', minWidth: 320 } : undefined}>
      <SegmentedControl desk={wide} segments={HORIZONS} value={h} onChange={setH} />
    </View>
  );
}

function Inner({ label, value, sub, tone }: { label: string; value: string; sub: string; tone?: 'warn' | 'ok' }) {
  const { c } = useAz();
  return (
    <View style={{ flex: 1, backgroundColor: c.fill1, borderRadius: 14, padding: 10, gap: 2 }}>
      <AzText variant="caption" color="text2">{label}</AzText>
      <AzText variant="headline" weight={700} color={tone ?? 'text'}>{value}</AzText>
      <AzText variant="caption2" color="text2">{sub}</AzText>
    </View>
  );
}

const riskText = (r: { riskFrom: number | null; riskCount: number }) =>
  r.riskFrom == null ? null : nightName(r.riskFrom) + (r.riskCount > 1 ? ' تا ' + faDigits(r.riskCount) + ' شب' : '');

/** د۲-۱ (phone), د۲-۲ (desktop). */
function OverviewPage({ base, farmName, h, setH, wide, go, ro, back }: {
  base: string; farmName: string; h: Horizon; setH: (h: Horizon) => void; wide: boolean; go: (v: View_) => void; ro?: boolean; back?: () => void;
}) {
  const o = useRead<Overview>(base + '/overview?h=' + h);
  const d = o.data;
  const action = d?.rows.filter((r) => r.status === 'action') ?? [];
  const ahead = d?.rows.filter((r) => r.status === 'ahead') ?? [];
  const rest = d?.rows.filter((r) => r.status === 'plan') ?? [];
  const best = (r: OverviewRow) => (r.solutions[0] ? solutionTitle(r.solutions[0]) : '—');
  const course = (r: OverviewRow) =>
    r.status === 'action'
      ? 'بازماندگی ' + pct(r.survivalNow) + ' به ' + pct(r.survivalAt) + (r.riskFrom != null ? ' | خطر اکسیژن شب' : '')
      : 'وزن ' + n1(r.weightAt) + ' گرم' + (r.status === 'ahead' ? '، ' + faDigits(r.daysAhead) + ' روز جلوتر' : '');
  if (wide)
    return (
      <>
        <View style={{ flexDirection: 'row', gap: 16, alignItems: 'flex-start' }}>
          <View style={{ flex: 1, gap: 4 }}>
            <AzText variant="dTitle1" accessibilityRole="header">مشاور هوشمند</AzText>
            <AzText variant="subhead" color="text2">{farmName + (d?.updatedAt ? ' | به‌روز ' + faDigits(d.updatedAt) + ' بعد از دور صبح' : '')}</AzText>
          </View>
          {!ro && <Button size="deskSm" kind="secondary" label="دقت پیش‌بینی" onPress={() => go({ kind: 'accuracy' })} />}
          <Button size="deskSm" kind="secondary" label="برنامه فردا" onPress={() => go({ kind: 'plan' })} />
        </View>
        <Horizons h={h} setH={setH} wide />
        {!d ? <AzText color="text2">{o.error}</AzText> : (
          <>
            <View style={{ flexDirection: 'row', gap: 16 }}>
              <StatTile desk label="محصول برآوردی مزرعه" value={tons(d.productKg)}
                sub={'بازه ' + n1(d.productLo / 1000) + ' تا ' + n1(d.productHi / 1000) + ' | ' + faDigits(d.rows.length) + ' استخر'} />
              <StatTile desk label="ضریب تبدیل غذا" value={d.fcr == null ? '—' : n2(d.fcr)} sub="برآورد تا برداشت" />
              <StatTile desk label="اقدام باز" value={faDigits(d.open.length)} sub={d.open.length ? 'استخر ' + d.open.map(faDigits).join(' و ') : 'همه طبق برنامه'} />
            </View>
            <DeskTable columns={[0.7, 0.8, 1.5, 1, 1.4]} head={['استخر', 'وضعیت', horizonText(h), 'برداشت برآوردی', 'مهم‌ترین راهکار']}
              rows={[
                ...d.rows.map((r) => ({
                  key: r.pondId, label: pond(r.label), onPress: () => go({ kind: 'pond', id: r.pondId }),
                  cells: [
                    <AzText key="l" variant="dBody" weight={r.status === 'plan' ? 400 : 700}>{pond(r.label)}</AzText>,
                    statusPill(r.status) ?? <AzText key="s" variant="dBody" color="text2">طبق برنامه</AzText>,
                    course(r), 'روز ' + faDigits(r.harvestDay) + ' | ' + tons(r.harvestKg), best(r),
                  ],
                })),
                ...d.waiting.map((w) => ({ key: w.pondId, cells: [pond(w.label), 'داده کافی نیست', '—', '—', '—'] })),
                ...d.idle.map((l) => ({ key: 'i' + l, cells: [pond(l), 'بدون دوره', '—', '—', '—'] })),
              ]} />
          </>
        )}
      </>
    );
  return (
    <>
      {back ? (
        <>
          <PhoneBar title="مشاور هوشمند" back={back} label={farmName} />
          <AzText variant="footnote" color="text2">{'فقط دیدن | ' + farmName + ' | ' + horizonText(h)}</AzText>
        </>
      ) : (
        <View style={{ gap: 2 }}>
          <AzText variant="largeTitle" accessibilityRole="header">مشاور هوشمند</AzText>
          <AzText variant="footnote" color="text2">{farmName + ' | ' + horizonText(h)}</AzText>
        </View>
      )}
      <Horizons h={h} setH={setH} wide={false} />
      {!d ? <AzText color="text2">{o.error}</AzText> : (
        <>
          {!!action.length && <AzText variant="footnote" color="text2" weight={600}>نیاز به اقدام</AzText>}
          {action.map((r) => (
            <Card key={r.pondId} gap={10} title={pond(r.label)} titleEnd={statusPill(r.status)}>
              <Pressable onPress={() => go({ kind: 'pond', id: r.pondId })} style={{ flexDirection: 'row', gap: 8 }} accessibilityRole="button" accessibilityLabel={'پیش‌بینی ' + pond(r.label)}>
                <Inner label={'بازماندگی ' + horizonAt(h)} value={pct(r.survivalAt)} sub={'امروز ' + pct(r.survivalNow)} />
                {riskText(r) ? <Inner label="خطر افت اکسیژن" value={nightName(r.riskFrom!)} sub={r.riskCount > 1 ? 'تا ' + faDigits(r.riskCount) + ' شب' : 'یک شب'} tone="warn" />
                  : <Inner label={'وزن ' + horizonAt(h)} value={n1(r.weightAt)} sub="گرم" />}
              </Pressable>
              {!ro && <Button full kind="secondary" label={faDigits(r.solutions.length) + ' راهکار برای ' + pond(r.label)} onPress={() => go({ kind: 'solutions', id: r.pondId })} />}
            </Card>
          ))}
          {!!ahead.length && <AzText variant="footnote" color="text2" weight={600}>فرصت</AzText>}
          {ahead.map((r) => (
            <Card key={r.pondId} gap={10} title={pond(r.label)} titleEnd={statusPill(r.status)}>
              <Pressable onPress={() => go({ kind: 'pond', id: r.pondId })} style={{ flexDirection: 'row', gap: 8 }} accessibilityRole="button">
                <Inner label={'وزن ' + horizonAt(h)} value={n1(r.weightAt)} sub="گرم" />
                <Inner label="از برنامه" value={faDigits(r.daysAhead) + ' روز'} sub="جلوتر" />
              </Pressable>
              {r.solutions[0] && <AzText variant="footnote" color="text2">{'پیشنهاد: برداشت جزئی در روز ' + faDigits(r.solutions[0].day ?? 0)}</AzText>}
            </Card>
          ))}
          {!!(rest.length || d.waiting.length) && <AzText variant="footnote" color="text2" weight={600}>{'طبق برنامه، وزن ' + horizonAt(h)}</AzText>}
          <ListGroup>
            {rest.map((r) => <ListRow key={r.pondId} title={pond(r.label)} value={n1(r.weightAt) + ' گرم'} onPress={() => go({ kind: 'pond', id: r.pondId })} />)}
            {d.waiting.map((w) => <ListRow key={w.pondId} title={pond(w.label)} value="داده کافی نیست" />)}
          </ListGroup>
          {!!d.idle.length && <AzText variant="footnote" color="text2">{d.idle.map((l) => pond(l)).join('، ') + ' دوره ندارد.'}</AzText>}
          <ListGroup>
            <ListRow title="برنامه فردا" onPress={() => go({ kind: 'plan' })} />
            {!ro && <ListRow title="دقت پیش‌بینی" onPress={() => go({ kind: 'accuracy' })} />}
          </ListGroup>
        </>
      )}
    </>
  );
}

/** د۲-۳ (phone), د۲-۴ (desktop): one pond's course, with its likely range, risks and the numbers at the horizon. */
function PondPage({ base, id, h, setH, wide, back, solutions }: {
  base: string; id: string; h: Horizon; setH: (h: Horizon) => void; wide: boolean; back: () => void; solutions?: () => void;
}) {
  const { c } = useAz();
  const f = useRead<PondForecast>(base + '/ponds/' + id + '?h=' + h).data;
  if (!f) return wide ? null : <PhoneBar title="پیش‌بینی" back={back} label="مشاور هوشمند" />;
  if (f.waiting) return <WaitingPage w={{ ...f.waiting, label: f.label, pondId: id }} back={back} label="مشاور هوشمند" wide={wide} close={back} />;
  const title = 'پیش‌بینی ' + pond(f.label);
  const at = (k: number) => f.points[Math.min(k, f.points.length - 1)]!;
  const end = h === 'harvest' ? f.points.at(-1)! : at(Number(h));
  const now = f.points[0]!;
  const span = h === 'harvest' ? f.points.length - 1 : Math.min(Number(h), f.points.length - 1);
  const from = Math.max(1, f.day - Math.max(span, 10)), to = f.day + Math.max(span, 10);
  const future = f.points.slice(0, to - f.day + 1);
  const weight = (
    <TrendChart label="میانگین وزن، گرم | خط‌چین: پیش‌بینی | سایه: بازه محتمل" height={wide ? 150 : 120} today={f.day} from={from} to={to}
      past={[...f.past.filter((x) => x.weightG != null).map((x) => ({ day: x.day, v: x.weightG! })), { day: f.day, v: now.w }]}
      future={future.map((x) => ({ day: x.day, v: x.w }))} band={future.map((x) => ({ day: x.day, lo: x.wLo, hi: x.wHi }))} />
  );
  const risk = f.riskNights.filter((n) => n < 3);
  const solutionsLabel = faDigits(f.solutions.length) + ' راهکار برای ' + pond(f.label);
  const riskCard = !!risk.length && (
    <Card gap={6}>
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
        <WarningIcon size={22} color={c.warn} />
        <AzText variant="headline" weight={700} style={{ flex: 1 }}>{'خطر افت اکسیژن، ' + nightName(risk[0]!) + (risk.length > 1 ? ' تا ' + faDigits(risk.length) + ' شب' : '')}</AzText>
      </View>
      <AzText variant="subhead" color="text2">
        {'احتمال زیاد که اکسیژن پیش از سپیده زیر ' + n1(f.threshold) + ' برود.' + (f.solutions.length ? ' ' + faDigits(f.solutions.length) + ' راهکار برایش هست.' : '')}
      </AzText>
    </Card>
  );
  if (wide) {
    const o2 = f.points.slice(0, 4).filter((x) => x.o2 != null);
    const cols = [0, 5, 10].map((k) => at(k)).concat([f.points.at(-1)!]);
    const range = (x: typeof now, i: number) => (i >= 2 ? ' | ' + n1(x.wLo) + ' تا ' + n1(x.wHi) : '');
    return (
      <>
        <View style={{ flexDirection: 'row', gap: 16, alignItems: 'flex-start' }}>
          <View style={{ flex: 1, gap: 4 }}>
            <AzText variant="dTitle1" accessibilityRole="header">{title}</AzText>
            <AzText variant="subhead" color="text2">{'روز ' + faDigits(f.day) + ' دوره' + (f.updatedAt ? ' | به‌روز ' + faDigits(f.updatedAt) : '')}</AzText>
          </View>
          {solutions && <Button size="deskSm" label="راهکارها و سناریو" onPress={solutions} />}
        </View>
        <View style={{ flexDirection: 'row', gap: 16 }}>
          <View style={{ flex: 1 }}>{weight}</View>
          {o2.length > 1 && (
            <View style={{ flex: 1 }}>
              <TrendChart label={'کمینه اکسیژن شب، میلی‌گرم در لیتر | خط‌چین: پیش‌بینی | نقطه‌چین: آستانه خطر ' + n1(f.threshold)} height={150}
                today={f.day} from={Math.max(1, f.day - 3)} to={f.day + 3} threshold={f.threshold} risk={!!risk.length}
                past={f.past.filter((x) => x.o2 != null && x.day >= f.day - 3).map((x) => ({ day: x.day, v: x.o2! })).concat([{ day: f.day, v: o2[0]!.o2! }])}
                future={o2.map((x) => ({ day: x.day, v: x.o2! }))} band={o2.map((x) => ({ day: x.day, lo: x.o2Lo!, hi: x.o2Hi! }))} />
            </View>
          )}
        </View>
        <DeskTable columns={[1, 1, 1, 1.2, 1.4]}
          head={['', 'امروز | روز ' + faDigits(f.day), '۵ روز', '۱۰ روز', 'برداشت | روز ' + faDigits(f.harvestDay)]}
          rows={[
            { key: 'w', cells: ['میانگین وزن', ...cols.map((x, i) => n1(x.w) + (i === 0 ? ' گرم' : '') + range(x, i))] },
            { key: 's', cells: ['بازماندگی', ...cols.map((x) => pct(x.s))] },
            { key: 'b', cells: ['زی‌توده', ...cols.map((x, i) => kgs(x.b) + (i === 0 ? ' کیلو' : ''))] },
            { key: 'f', cells: ['ضریب تبدیل غذا', ...cols.map((x) => (x.fcr == null ? '—' : n2(x.fcr)))] },
          ]} />
      </>
    );
  }
  return (
    <>
      <PhoneBar title={title} back={back} label="مشاور هوشمند" />
      <Horizons h={h} setH={setH} wide={false} />
      {riskCard}
      {weight}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <StatTile label="وزن" value={n1(end.w) + ' گرم'} sub={'بازه ' + n1(end.wLo) + ' تا ' + n1(end.wHi)} />
        <StatTile label="بازماندگی" value={pct(end.s)} sub={'امروز ' + pct(now.s)} />
      </View>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <StatTile label="زی‌توده" value={kgs(end.b) + ' کیلو'} sub={'امروز ' + kgs(now.b)} />
        <StatTile label="ضریب تبدیل غذا" value={end.fcr == null ? '—' : n2(end.fcr)} sub={now.fcr == null ? '' : 'امروز ' + n2(now.fcr)} />
      </View>
      {f.nextBio != null && (
        <>
          <AzText variant="footnote" color="text2" weight={600}>کار بعدی</AzText>
          <ListGroup>
            <ListRow title={'روز ' + faDigits(f.nextBio) + ': زیست‌سنجی لازم است'} subtitle="تا پیش‌بینی دقیق بماند" lead={<ClockIcon size={20} color={c.accentText} />} />
          </ListGroup>
        </>
      )}
      {!!f.solutions.length && solutions && <Button full size="lg" label={solutionsLabel} onPress={solutions} />}
    </>
  );
}

/** د۳-۱: what happens if nothing is done, then each solution with its effect and cost; one tap sends it to tomorrow's plan. */
function SolutionsPage({ base, id, back, compare }: { base: string; id: string; back: () => void; compare: () => void }) {
  const { authed } = useSession();
  const f = useRead<PondForecast>(base + '/ponds/' + id + '?h=harvest').data;
  const [added, setAdded] = useState<string[]>([]);
  const [error, setError] = useState('');
  if (!f || f.waiting) return <PhoneBar title="راهکارها" back={back} label="پیش‌بینی" />;
  const risk = f.riskNights.filter((n) => n < 3);
  const end = f.points.at(-1)!;
  const add = async (s: Solution) => {
    setError('');
    try {
      await authed(base + '/ponds/' + id + '/actions', { method: 'POST', body: { kind: s.kind } });
      setAdded((a) => [...a, s.kind]);
    } catch {
      setError('به برنامه اضافه نشد. دوباره امتحان کنید.');
    }
  };
  return (
    <>
      <PhoneBar title={'راهکارهای ' + pond(f.label)} back={back} label="پیش‌بینی" />
      <Card gap={10} title="اگر کاری نکنیم">
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Inner label="بازماندگی برداشت" value={pct(end.s)} sub={'امروز ' + pct(f.points[0]!.s)} tone="warn" />
          {!!risk.length && <Inner label="خطر اکسیژن" value={nightName(risk[0]!)} sub={risk.length > 1 ? 'تا ' + faDigits(risk.length) + ' شب' : 'یک شب'} tone="warn" />}
        </View>
      </Card>
      <AzText variant="footnote" color="text2" weight={600}>راهکارها</AzText>
      {f.solutions.map((s) => (
        <Card key={s.kind} gap={10} title={solutionTitle(s)}>
          <AzText variant="footnote" color="text2">
            {s.kind === 'aeration' ? 'امشب تا ۳ شب، ۲۲:۰۰ تا ۶:۰۰' : s.kind === 'eveningFeed' ? '۳ روز، بعد از رفع هشدار اکسیژن' : 'وزن جلوتر از برنامه است؛ برداشت جزئی جا را برای بقیه باز می‌کند.'}
          </AzText>
          {s.kind === 'aeration' && (
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Inner label="بازماندگی برداشت" value={pct(s.survivalTo!)} sub={'به جای ' + pct(s.survivalFrom!)} tone="ok" />
              <Inner label="برق اضافه" value={s.kwh == null ? '—' : faDigits(s.kwh)} sub="کیلووات‌ساعت هر شب" />
            </View>
          )}
          {s.kind === 'eveningFeed' && (
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Inner label="اکسیژن شب" value={n1(s.o2Gain!)} sub="بیشتر، میلی‌گرم در لیتر" tone="ok" />
              <Inner label="رشد" value={faDigits(s.slowerDays!) + ' روز'} sub="کندتر" />
            </View>
          )}
          {s.kind !== 'partialHarvest' && (
            <Button full kind="secondary" label={added.includes(s.kind) ? 'در برنامه فردا' : 'افزودن به برنامه'} disabled={added.includes(s.kind)}
              onPress={() => void add(s)} />
          )}
        </Card>
      ))}
      {!!error && <AzText variant="footnote" color="crit">{error}</AzText>}
      <Button kind="plain" label="مقایسه چند راهکار با هم" onPress={compare} />
    </>
  );
}

const FEED = [-20, -15, -10, -5, 0, 5, 10];
const AIR = [0, 1, 2, 3, 4];
const WATER = [0, 10, 20, 30];
const feedText = (v: number, d: number) => (v ? faDigits(Math.abs(v)) + '٪ ' + (v < 0 ? 'کمتر' : 'بیشتر') + ' تا ' + faDigits(d) + ' روز' : 'مثل برنامه');
const airText = (v: number) => (v ? faDigits(v) + ' ساعت بیشتر' : 'مثل برنامه');
const waterText = (v: number) => (v ? faDigits(v) + '٪ در روز' : 'بدون تعویض اضافه');

/** A field that opens its choices: the boards' «۱۰٪ کمتر تا ۳ روز» boxes. */
function Pick<K extends string>({ label, value, options, onChange, wide }: { label: string; value: K; options: { key: K; label: string }[]; onChange: (k: K) => void; wide: boolean }) {
  const { c } = useAz();
  const [open, setOpen] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <AzText variant="subhead" weight={700}>{label}</AzText>
      <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={() => setOpen(true)}
        style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderColor: c.border, borderRadius: 12, paddingHorizontal: 12, height: wide ? 36 : 44, backgroundColor: c.surface }}>
        <AzText variant={wide ? 'dBody' : 'body'}>{options.find((o) => o.key === value)?.label ?? ''}</AzText>
        <CaretDownIcon size={16} color={c.text2} />
      </Pressable>
      {open && (
        <Window title={label} close={() => setOpen(false)} actions={<Button size="desk" kind="secondary" label="بستن" onPress={() => setOpen(false)} />}>
          <ChoiceList options={options} value={value} onChange={(k) => (onChange(k), setOpen(false))} />
        </Window>
      )}
    </View>
  );
}

/** د۳-۲: feed, aeration, water exchange and harvest day; the pond's course is worked out again on every change. */
function ScenarioPage({ base, id, wide, back }: { base: string; id: string; wide: boolean; back: () => void }) {
  const { authed } = useSession();
  const f = useRead<PondForecast>(base + '/ponds/' + id + '?h=harvest').data;
  const [l, setL] = useState<Levers>({ feedPct: -10, feedDays: 3, aerationHours: 2, waterPct: 20, harvestDay: 0 });
  const [s, setS] = useState<Scenario | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [note, setNote] = useState('');
  const harvest = l.harvestDay || f?.harvestDay || 95;
  const body = { feedPct: l.feedPct, feedDays: l.feedDays, aerationHours: l.aerationHours, waterPct: l.waterPct, harvestDay: harvest };
  const key = JSON.stringify(body);
  useEffect(() => {
    if (!f || f.waiting) return;
    let live = true;
    authed<Scenario>(base + '/ponds/' + id + '/scenario', { method: 'POST', body }).then((r) => live && setS(r)).catch(() => {});
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, f?.label]);
  if (!f || f.waiting) return wide ? null : <PhoneBar title="سناریو" back={back} label="راهکارها" />;
  const count = [l.feedPct, l.aerationHours, l.waterPct, l.harvestDay && l.harvestDay !== f.harvestDay ? 1 : 0].filter(Boolean).length;
  const send = async (apply: boolean) => {
    setNote('');
    try {
      await authed(base + '/ponds/' + id + '/scenario', { method: 'POST', body: { ...body, save: true, apply } });
      setNote(apply ? 'کارها با نام شما به برنامه فردا رفت.' : 'سناریو ذخیره شد و بعداً با واقعیت مقایسه می‌شود.');
    } catch {
      setNote('ذخیره نشد. دوباره امتحان کنید.');
    }
    setConfirm(false);
  };
  const better = (a: number | null, b: number | null, lower = false) => a != null && b != null && (lower ? b < a : b > a);
  const levers = (
    <Card gap={12} title="اگر این کارها را بکنیم">
      <Pick wide={wide} label="غذای روزانه" value={String(l.feedPct)} onChange={(k) => setL({ ...l, feedPct: Number(k) })}
        options={FEED.map((v) => ({ key: String(v), label: feedText(v, l.feedDays) }))} />
      <Pick wide={wide} label="هوادهی شبانه" value={String(l.aerationHours)} onChange={(k) => setL({ ...l, aerationHours: Number(k) })}
        options={AIR.map((v) => ({ key: String(v), label: airText(v) }))} />
      <Pick wide={wide} label="تعویض آب" value={String(l.waterPct)} onChange={(k) => setL({ ...l, waterPct: Number(k) })}
        options={WATER.map((v) => ({ key: String(v), label: waterText(v) }))} />
      <Pick wide={wide} label="برداشت" value={String(harvest)} onChange={(k) => setL({ ...l, harvestDay: Number(k) })}
        options={[-10, -5, 0, 5, 10].map((d) => f.harvestDay + d).filter((d) => d > f.day).map((d) => ({ key: String(d), label: 'روز ' + faDigits(d) }))} />
    </Card>
  );
  const result = s && (
    <>
      <ScenarioChart label="زی‌توده، کیلو | خط‌چین: روند فعلی | خط پررنگ: این سناریو" height={wide ? 150 : 120} today={s.today} to={harvest}
        now={s.now.biomass.map((x) => ({ day: x.day, v: x.kg }))} withIt={s.with.biomass.map((x) => ({ day: x.day, v: x.kg }))} />
      <DeskTable columns={[1.2, 1, 1]} head={['', 'روند فعلی', 'با این سناریو']}
        rows={[
          ['بازماندگی برداشت', pct(s.now.survival), pct(s.with.survival), better(s.now.survival, s.with.survival)],
          ['وزن برداشت', n1(s.now.weightG) + ' گرم', n1(s.with.weightG) + ' گرم', better(s.now.weightG, s.with.weightG)],
          ['محصول', tons(s.now.productKg), tons(s.with.productKg), better(s.now.productKg, s.with.productKg)],
          ['غذای کل', tons(s.now.feedKg), tons(s.with.feedKg), better(s.now.feedKg, s.with.feedKg, true)],
          ['ضریب تبدیل غذا', s.now.fcr == null ? '—' : n2(s.now.fcr), s.with.fcr == null ? '—' : n2(s.with.fcr), better(s.now.fcr, s.with.fcr, true)],
        ].map(([k, a, b, good]) => ({
          key: String(k), cells: [String(k), String(a), <AzText key="b" variant={wide ? 'dBody' : 'subhead'} weight={good ? 700 : 400}>{String(b)}</AzText>],
        }))} />
    </>
  );
  const actions = (
    <>
      <Button size={wide ? 'deskSm' : 'md'} kind="secondary" label="ذخیره سناریو" onPress={() => void send(false)} />
      <Button size={wide ? 'deskSm' : 'md'} label={'بازبینی و افزودن ' + faDigits(count) + ' کار به برنامه'} disabled={!count} onPress={() => setConfirm(true)} />
    </>
  );
  const dialog = (
    <AlertDialog visible={confirm} title="افزودن به برنامه فردا؟" message={(s?.title || '') + '\nکارها با نام شما به برنامه کارشناس می‌روند و خودکار اجرا نمی‌شوند.'}
      onDismiss={() => setConfirm(false)}
      actions={[{ label: 'انصراف', onPress: () => setConfirm(false) }, { label: 'افزودن', style: 'primary', onPress: () => void send(true) }]} />
  );
  const title = 'سناریو برای ' + pond(f.label);
  const sub = 'پیش‌بینی از روز ' + faDigits(f.day) + ' تا برداشت';
  if (wide)
    return (
      <>
        <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
          <View style={{ flex: 1, gap: 4 }}>
            <AzText variant="dTitle1" accessibilityRole="header">{title}</AzText>
            <AzText variant="subhead" color="text2">{sub}</AzText>
          </View>
          {actions}
        </View>
        {!!note && <AzText variant="footnote" color="text2">{note}</AzText>}
        <View style={{ flexDirection: 'row', gap: 20, alignItems: 'flex-start' }}>
          <View style={{ flex: 1 }}>{levers}</View>
          <View style={{ flex: 2, gap: 16 }}>{result}</View>
        </View>
        {dialog}
      </>
    );
  return (
    <>
      <PhoneBar title={title} back={back} label="راهکارها" />
      <AzText variant="footnote" color="text2">{sub}</AzText>
      {levers}
      {result}
      {!!note && <AzText variant="footnote" color="text2">{note}</AzText>}
      <View style={{ gap: 8 }}>{actions}</View>
      {dialog}
    </>
  );
}

/** د۴-۲ (desktop), د۴-۳ (phone): each forecast against the biometry of its day, and how closely the feed plan was followed. */
function AccuracyPage({ base, wide, back, openPond }: { base: string; wide: boolean; back: () => void; openPond: (id: string) => void }) {
  const a = useRead<Accuracy>(base + '/accuracy').data;
  if (!a) return wide ? null : <PhoneBar title="دقت پیش‌بینی" back={back} label="مشاور هوشمند" />;
  const err = (v: number | null) => (v == null ? '—' : pct(v));
  const follow = (f: Accuracy['rows'][number]['follow'], long = false) =>
    f ? faDigits(f.ok) + ' از ' + faDigits(f.total) + (long ? ' روز' : '') + (long && f.changed ? ' | ' + faDigits(f.changed) + ' روز تغییر صاحب مزرعه' : '') : '—';
  const rows = [...a.rows].sort((x, y) => (y.error ?? -1) - (x.error ?? -1));
  const errorTile = { label: wide ? 'خطای پیش‌بینی وزن ۱۰ روزه' : 'خطای وزن ۱۰ روزه', value: err(a.error),
    sub: (wide ? 'میانگین ' : '') + faDigits(a.checks) + ' پیش‌بینی | ' + faDigits(a.since) + ' روز' + (wide ? ' | ' + faDigits(a.ponds) + ' استخر' : '') };
  const followTile = { label: wide ? 'پیروی از برنامه غذا' : 'پیروی از برنامه', value: faDigits(a.follow.ok) + ' از ' + faDigits(a.follow.total),
    sub: wide ? 'روز استخر در ۱۰ روز گذشته | تفاوت کمتر از ۵٪' : 'روز استخر، ۱۰ روز گذشته' };
  if (wide)
    return (
      <>
        <View style={{ flexDirection: 'row', gap: 16, alignItems: 'flex-start' }}>
          <View style={{ flex: 1, gap: 4 }}>
            <AzText variant="dTitle1" accessibilityRole="header">دقت مشاور هوشمند</AzText>
            <AzText variant="subhead" color="text2">{faDigits(a.since) + ' روز گذشته'}</AzText>
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 16 }}>
          <StatTile desk {...errorTile} />
          <StatTile desk {...followTile} />
          <StatTile desk label="سناریوهای اجراشده" value={faDigits(a.scenarios.applied)}
            sub={a.scenarios.running ? (a.scenarios.running === 1 ? 'یکی' : faDigits(a.scenarios.running) + ' تا') + ' هنوز در جریان' : 'همه تمام شده'} />
        </View>
        <DeskTable columns={[0.7, 1.3, 1.1, 0.5, 1.5]} head={['استخر', 'پیش‌بینی ۱۰ روز پیش از زیست‌سنجی', 'واقعی | آخرین زیست‌سنجی', 'خطا', 'پیروی از برنامه غذا']}
          rows={[
            ...a.rows.map((r) => ({
              key: r.pondId, onPress: () => openPond(r.pondId),
              cells: [pond(r.label), r.forecast == null ? '—' : 'وزن ' + n1(r.forecast) + ' گرم', r.actual == null ? '—' : n1(r.actual) + ' گرم',
                <AzText key="e" variant="dBody" weight={(r.error ?? 0) >= 0.08 ? 700 : 400}>{err(r.error)}</AzText>, follow(r.follow, true)],
            })),
            ...a.idle.map((l) => ({ key: 'i' + l, cells: [pond(l), '—', '—', '—', 'بدون دوره'] })),
          ]} />
      </>
    );
  return (
    <>
      <PhoneBar title="دقت پیش‌بینی" back={back} label="مشاور هوشمند" />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <StatTile {...errorTile} />
        <StatTile {...followTile} />
      </View>
      <AzText variant="footnote" color="text2" weight={600}>هر استخر، بیشترین خطا اول | واقعی: آخرین زیست‌سنجی</AzText>
      <ListGroup>
        {rows.map((r) => (
          <ListRow key={r.pondId} title={pond(r.label)} onPress={() => openPond(r.pondId)}
            subtitle={(r.forecast == null ? 'هنوز زیست‌سنجی برای سنجش نیست' : 'پیش‌بینی ' + n1(r.forecast) + ' | واقعی ' + n1(r.actual!) + ' گرم') + ' | پیروی ' + follow(r.follow)}
            value={err(r.error)} strong={(r.error ?? 0) >= 0.08} />
        ))}
      </ListGroup>
      {!!a.idle.length && <AzText variant="footnote" color="text2">{a.idle.map((l) => pond(l)).join('، ') + ' دوره ندارد.'}</AzText>}
    </>
  );
}
