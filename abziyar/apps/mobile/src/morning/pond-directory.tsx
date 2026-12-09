import { ConsultNote } from '@/consultant/seen';
import { PondNotes } from './notes';
import {
  AzText,
  BackButton,
  GlassButton,
  TopBar,
  Card,
  faDigits,
  rtlRun,
  formatNumber,
  ListGroup,
  ListRow,
  SectionHeader,
  SegmentedControl,
  StatusPill,
  ActionTiles,
  Button,
  InlineWarning,
  StatTile,
} from '@abziyar/ui';
import { ArrowsLeftRightIcon, BasketIcon, CameraIcon, CheckIcon, HeartBreakIcon, ScalesIcon } from 'phosphor-react-native';
import { PondSurvival } from './pond-survival';
import { PondBiometry } from './biometry';
import type { SyncOp } from '@abziyar/sync';
import { useState } from 'react';
import { View } from 'react-native';
import { BIOMETRY_DUE_DAYS, cycleDay, pondTitle, reading, type Context, type DirectoryPond, type Round } from './model';
import { latestNotice, nextRecheck } from './critical-delivery';
import { dateLabel, Harvest, harvestStale, NoCycle, StaleBanner, StartCycle, rejectionText, useOpResult, type Queued } from './cycle-forms';
import { Transfer } from './transfer';

type Filter = 'all' | 'attention' | 'inactive';
const filters = [
  { key: 'all', label: 'همه' },
  { key: 'attention', label: 'نیاز به توجه' },
  { key: 'inactive', label: 'بدون دوره' },
] satisfies { key: Filter; label: string }[];
const daysBetween = (a: string, b: string) => (Date.parse(b) - Date.parse(a)) / 86_400_000;
const decimal = (n: number) => formatNumber(n, { decimals: 1 });

function currentReading(pond: DirectoryPond, round?: Round) {
  const row = round?.rows[pond.id];
  if (!round?.submitted || !row || row.receipt?.status === 'rejected' || row.receipt?.status === 'conflict')
    return pond.morning;
  return {
    oxygen: row.form.reason ? null : reading(row.form.oxygen),
    temp: row.form.reason ? null : reading(row.form.temp),
    skipped: row.form.reason ?? null,
    actionAt: row.actionAt ?? null,
  };
}

export function PondDirectory({
  context,
  round,
  selected,
  observe,
  recheck: openRecheck,
  biometry,
  open,
  reload,
  wide,
  notes,
}: {
  context: Context;
  round?: Round;
  selected: string | null;
  biometry?: {user:string;farm:string;canRecord:boolean;enqueue:(op:SyncOp,day?:string)=>Promise<void>};
  observe?: (kind: 'mortality' | 'exchange' | 'note', pond:string) => void;
  recheck?: (pond: string) => void;
  open: (id: string | null) => void;
  /** Reloads the farm context once a cycle start or a harvest reached the server. */
  reload?: () => void;
  wide: boolean;
  /** ک۴-۳: the pond's notes under «سابقه»; bumps after each note so the list rereads. */
  notes?: { authed: <T>(path: string, init?: { method?: string; body?: unknown }) => Promise<T>; user: string; farm: string; refresh: number };
}) {
  const [history, setHistory] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('all');
  // «ثبت تازه» tiles open these forms; the survival form remounts on each open so it starts empty.
  const [form, setForm] = useState<{ kind: 'biometry' | 'survival' | 'start' | 'harvest' | 'transfer'; n: number } | null>(null);
  // ک۹: a cycle start or harvest waits here until the server answers it, then the context reloads.
  const [queued, setQueued] = useState<Queued | null>(null);
  const [opError, setOpError] = useState<{ pond: string; text: string } | null>(null);
  useOpResult(queued?.key ?? null, (r) => {
    const q = queued!;
    setQueued(null);
    if (r.status === 'applied') reload?.();
    else setOpError({ pond: q.pond, text: rejectionText(r) });
  });
  const queue = (q: Queued) => { setOpError(null); setQueued(q); };
  const directory: DirectoryPond[] =
    context.directory ??
    context.ponds.map((p) => ({
      ...p,
      stockedOn: null,
      meals: null,
      mortalities: null,
      sample: null,
      morning: null,
    }));
  const meals = context.schedule?.filter((item) => /^وعده\s/.test(item.title)).length ?? 0;
  const clock = (at: string) =>
    new Intl.DateTimeFormat('fa-IR', { hour: 'numeric', minute: '2-digit', hourCycle: 'h23', timeZone: context.timeZone }).format(new Date(at));
  function details(p: DirectoryPond) {
    const morning = currentReading(p, round);
    const threshold = p.threshold ?? context.threshold;
    // پ-۴ note 2: after a critical alert the latest re-measure is the pond's oxygen.
    const notice = round && latestNotice(round, p.id);
    const alert = notice && !notice.closedAt && notice.actionAt ? notice : undefined;
    const recheck = alert?.rechecks?.at(-1);
    const current = recheck?.oxygen ?? morning?.oxygen;
    const critical = current != null && threshold != null && current < threshold;
    const age = p.stockedOn ? 'روز ' + faDigits(cycleDay(p.stockedOn, context.day)) : '';
    const sampleAge = p.sample ? daysBetween(p.sample.day, context.day) : null;
    // Biometry is weekly: due a week after the last one, or a week into a cycle that has none yet.
    const cycleAge = p.stockedOn ? cycleDay(p.stockedOn, context.day) : null;
    const biometryDue = !!p.cycleId && (sampleAge != null ? sampleAge >= BIOMETRY_DUE_DAYS : cycleAge != null && cycleAge > BIOMETRY_DUE_DAYS);
    // پ-۳ pond 3: a meal held today reads «وعده ۱ نگه داشته شد» instead of a count.
    const held = context.recentMeals?.find(m => m.cycleId === p.cycleId && m.day === context.day && m.skipReason);
    const oxygen = recheck
      ? 'اکسیژن ' + decimal(recheck.oxygen) + ' ' + clock(recheck.at)
      : morning?.oxygen == null
        ? morning?.skipped
          ? 'اکسیژن صبح اندازه‌گیری نشد'
          : 'اکسیژن صبح ثبت نشده'
        : 'اکسیژن صبح ' + decimal(morning.oxygen);
    const mealCount =
      p.meals == null ? '' : meals ? faDigits(p.meals) + ' از ' + faDigits(meals) : faDigits(p.meals);
    const meal = held ? 'وعده ' + faDigits(held.meal) + ' ' + held.skipReason : mealCount && 'وعده ' + mealCount;
    const line = biometryDue ? [age, sampleAge != null ? 'بیومتری ' + faDigits(sampleAge) + ' روز پیش' : 'بیومتری ثبت نشده'] : [age, oxygen, meal];
    return { morning, critical, age, oxygen, mealCount, held, biometryDue, alert, recheck, line: line.filter(Boolean).join(' | ') };
  }
  const selectedPond = directory.find((p) => selected === p.id);
  if (selectedPond && !selectedPond.cycleId && history !== selectedPond.id) {
    const p = selectedPond;
    return <>
      <NoCycle pond={p} wide={wide} back={() => open(null)} canStart={!!biometry?.canRecord}
        pending={queued?.pond === p.id} error={opError?.pond === p.id ? opError.text : undefined}
        onStart={() => setForm({ kind: 'start', n: (form?.n ?? 0) + 1 })} />
      {form?.kind === 'start' && biometry && (
        <StartCycle key={form.n} pond={p} context={context} wide={wide} access={biometry} onClose={() => setForm(null)} onQueued={queue} />
      )}
    </>;
  }
  if (selectedPond) {
    const p = selectedPond;
    const { age, critical, oxygen, morning, mealCount, held, alert, recheck } = details(p);
    const recheckRow = alert && (
      <ListRow
        title="اندازه‌گیری دوباره"
        value={recheck ? rtlRun(decimal(recheck.oxygen) + ' | ' + clock(recheck.at)) : 'هنوز نه'}
        subtitle={alert.resolvedAt ? 'به حد هشدار رسید' : 'هنوز زیر ' + decimal(alert.threshold) + ' | بعدی ' + clock(nextRecheck(alert))}
        onPress={openRecheck && !alert.resolvedAt ? () => openRecheck(p.id) : undefined}
      />
    );
    const harvested = p.harvest?.kind === 'partial' && p.harvest;
    const harvestFact = harvested &&
      'برداشت جزئی ' + (harvested.day === context.day ? 'امروز' : new Intl.DateTimeFormat('fa-IR', { month: 'long', day: 'numeric', timeZone: 'UTC' }).format(new Date(harvested.day))) +
      ' ' + formatNumber(harvested.kg, { decimals: 1 }).replace(/٫۰$/, '') + ' کیلوگرم';
    const stale = harvestStale(p);
    const harvestForm = <>
      {form?.kind === 'harvest' && biometry && (
        <Harvest key={form.n} pond={p} day={context.day} wide={wide} access={biometry} onClose={() => setForm(null)} onQueued={queue} />
      )}
      {form?.kind === 'transfer' && biometry && (
        <Transfer key={form.n} pond={p} context={context} wide={wide} access={biometry} onClose={() => setForm(null)} onQueued={queue} />
      )}
    </>;
    const nursery = p.type === 'nursery';
    const moved = p.transferIn;
    const movedFact = moved && 'از ' + pondTitle(moved.from) + '، ' + dateLabel(moved.day);
    const opNote = <>
      {queued?.pond === p.id && <AzText variant="footnote" color="text2">{queued.kind === 'transfer' ? 'جابه‌جایی هنوز فرستاده نشده؛ با وصل شدن اینترنت خودش می‌رود.' : 'برداشت هنوز فرستاده نشده؛ با وصل شدن اینترنت خودش می‌رود.'}</AzText>}
      {opError?.pond === p.id && <InlineWarning>{opError.text}</InlineWarning>}
    </>;
    const banner = stale && <StaleBanner onBiometry={biometry?.canRecord ? () => setForm({ kind: 'biometry', n: (form?.n ?? 0) + 1 }) : undefined} />;
    const stocked =
      p.stockedOn &&
      new Intl.DateTimeFormat('fa-IR', { month: 'long', day: 'numeric', timeZone: 'UTC' }).format(
        new Date(p.stockedOn),
      );
    // ک۱۲-۴: a cycle that a transfer just started shows the transfer's own counts until anything else is recorded.
    const justMoved = !!moved && !morning && !p.meals && p.mortalities == null && !p.survival && (!p.sample || p.sample.day <= moved.day);
    if (moved && justMoved && history !== p.id) {
      const share = moved.share != null ? moved.feedTotalKg * moved.share : null;
      const at = new Intl.DateTimeFormat('fa-IR', { hour: 'numeric', minute: '2-digit', hourCycle: 'h23', timeZone: context.timeZone }).format(new Date(moved.at));
      const tiles = (
        <View style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <StatTile desk={wide} label="تعداد" value={formatNumber(moved.count)} sub="شمارش جابه‌جایی" />
            <StatTile desk={wide} label="میانگین وزن" value={moved.avgWeightG != null ? decimal(moved.avgWeightG) : '—'} unit="گرم" sub={'بیومتری ' + dateLabel(moved.day)} />
          </View>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <StatTile desk={wide} label="بیومس" value={moved.weightKg != null ? formatNumber(moved.weightKg, { decimals: 1 }).replace(/٫۰$/, '') : '—'} unit="کیلوگرم" sub="وزن جابه‌جایی" />
            <StatTile desk={wide} label={(moved.fromType === 'nursery' ? 'غذای نرسری' : 'غذای ' + pondTitle(moved.from)) + '، سهم این استخر'} value={share != null ? formatNumber(Math.round(share)) : '—'} unit="کیلو" tag="تخمینی"
              sub={moved.share != null ? decimal(moved.share * 100) + '٪ از ' + formatNumber(moved.feedTotalKg) + ' کیلو' : undefined} />
          </View>
        </View>
      );
      const past = (
        <ListGroup>
          <ListRow title={'جابه‌جایی از ' + pondTitle(moved.from)} subtitle={[dateLabel(moved.day) + ' ' + at, moved.by].filter(Boolean).join(' | ')}
            value={formatNumber(moved.count)} chevron={false} />
          <ListRow title={'ذخیره‌سازی در ' + pondTitle(moved.from)} subtitle={[dateLabel(moved.sourceStockedOn), moved.sourceHatchery].filter(Boolean).join(' | ')}
            value={moved.sourceCount != null ? formatNumber(moved.sourceCount) + ' کل' : undefined} chevron={false} />
        </ListGroup>
      );
      const facts = [age && age + ' دوره', movedFact, 'ذخیره‌سازی ' + dateLabel(moved.sourceStockedOn)].filter(Boolean).join(' | ');
      return <>
        {wide ? (
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 16 }}>
            <BackButton label="استخرها" onPress={() => open(null)} />
            <View style={{ flex: 1, gap: 4 }}>
              <AzText variant="dTitle1" accessibilityRole="header">{pondTitle(p.label)}</AzText>
              <AzText variant="subhead" color="text2" style={{ fontSize: 14, lineHeight: 24 }}>{facts}</AzText>
            </View>
            <Button size="desk" kind="secondary" label="سابقه" onPress={() => setHistory(p.id)} />
          </View>
        ) : <>
          <View style={{ marginHorizontal: -16, marginTop: -2, marginBottom: -8 }}>
            <TopBar title={pondTitle(p.label)} start={<BackButton label="استخرها" onPress={() => open(null)} />}
              end={<GlassButton label="سابقه" showLabel onPress={() => setHistory(p.id)} />} />
          </View>
          <AzText variant="footnote" color="text2">{facts}</AzText>
        </>}
        <SectionHeader title="وضعیت دوره" />
        {tiles}
        <SectionHeader title="سابقه" />
        {past}
      </>;
    }
    const compact = !wide && !!p.cycleId && !!biometry && !p.survival && !morning &&
      !p.meals && p.mortalities == null && !!p.sample;
    if (compact && history !== p.id) return <>
      <View style={{ marginHorizontal: -16, marginTop: -2, marginBottom: -8 }}>
        <TopBar title={pondTitle(p.label)}
          start={<BackButton label="استخرها" onPress={() => open(null)} />}
          end={<GlassButton label="سابقه" showLabel onPress={() => setHistory(p.id)} />} />
      </View>
      <AzText variant="footnote" color="text2">
        {[age && age + ' دوره', harvestFact || (stocked && 'ذخیره‌سازی ' + stocked)].filter(Boolean).join(' | ')}
      </AzText>
      <SectionHeader title="وضعیت دوره" />
      <PondSurvival key={p.cycleId + context.day} pond={p} day={context.day} access={biometry} wide={false} summary/>
      {banner}
      {opNote}
      {harvestForm}
      {form?.kind === 'biometry' && biometry && <PondBiometry key={p.cycleId} pond={p} day={context.day} wide={false} {...biometry}
        renderSummary={() => null} open onOpenChange={(v) => { if (!v) setForm(null); }} />}
    </>;
    const reading = morning && (morning.oxygen != null || morning.temp != null);
    // Frame پ-۴: the page of an open cycle. «سابقه» shows the detailed list below it.
    // Desktop has no board of its own for the expert: it keeps پ-۴'s order, with the header and actions laid out
    // like the owner's desktop pond page (م۳-۲): title at the start, actions as desk buttons at the end, two columns.
    if (!compact && p.cycleId && history !== p.id) {
      const actions = [
        { label: 'تلفات', icon: HeartBreakIcon, onPress: observe && (() => observe('mortality', p.id)), disabled: !observe },
        { label: 'یادداشت و عکس', icon: CameraIcon, onPress: observe && (() => observe('note', p.id)), disabled: !observe },
        { label: 'بیومتری', icon: ScalesIcon, onPress: () => setForm({ kind: 'biometry', n: (form?.n ?? 0) + 1 }), disabled: !biometry?.canRecord },
        { label: 'برداشت', icon: BasketIcon, onPress: () => setForm({ kind: 'harvest', n: (form?.n ?? 0) + 1 }), disabled: !biometry?.canRecord },
        // ک۱۲: a nursery's shrimp move on to other ponds.
        ...(nursery ? [{ label: 'جابه‌جایی', icon: ArrowsLeftRightIcon, onPress: () => setForm({ kind: 'transfer', n: (form?.n ?? 0) + 1 }), disabled: !biometry?.canRecord }] : []),
      ];
      const facts = [age && age + ' دوره', movedFact, harvestFact || (stocked && 'ذخیره‌سازی ' + stocked)].filter(Boolean).join(' | ');
      const pills = (morning?.oxygen != null || !!recheck) && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <StatusPill tone={critical ? 'crit' : 'neutral'} icon={critical ? undefined : null}
            label={recheck ? 'اکسیژن ' + decimal(recheck.oxygen) + ' | ' + clock(recheck.at)
              : 'اکسیژن ' + decimal(morning!.oxygen!) + (morning!.occurredAt ? ' | ' + clock(morning!.occurredAt) : '')} />
          {(alert?.actionAt ?? morning?.actionAt) && <StatusPill tone="neutral" icon={null} label={'هواده روشن ' + clock((alert?.actionAt ?? morning?.actionAt)!)} />}
        </View>
      );
      const today = (
        <ListGroup>
          <ListRow
            title="اکسیژن و دمای صبح"
            icon={reading ? CheckIcon : undefined}
            value={
              reading
                ? rtlRun([morning.oxygen, morning.temp].map((n) => (n == null ? '—' : decimal(n))).join(' | '))
                : morning?.skipped
                  ? 'اندازه‌گیری نشد'
                  : 'ثبت نشده'
            }
          />
          {recheckRow}
          <ListRow
            title="وعده‌ها"
            value={mealCount || 'ثبت نشده'}
            subtitle={held ? 'وعده ' + faDigits(held.meal) + ' نگه داشته شد' : undefined}
          />
          <ListRow title="تلفات" value={p.mortalities == null ? 'ثبت نشده' : formatNumber(p.mortalities, { decimals: Number.isInteger(p.mortalities) ? 0 : 1 }) + ' کیلو'}
            onPress={observe ? () => observe('mortality', p.id) : undefined} />
        </ListGroup>
      );
      const cycle = (() => {
        const tiles = (sample: DirectoryPond['sample']) => (
          <PondSurvival key={p.cycleId + context.day + ':' + (form?.kind === 'survival' ? form.n : 0)} pond={{ ...p, sample }}
            day={context.day} access={biometry} wide={wide} summary
            open={form?.kind === 'survival'} onOpenChange={(v) => { if (!v) setForm(null); }} />
        );
        return biometry ? (
          <PondBiometry key={p.cycleId} pond={p} day={context.day} wide={wide} {...biometry} renderSummary={tiles}
            open={form?.kind === 'biometry'} onOpenChange={(v) => { if (!v) setForm(null); }} />
        ) : tiles(p.sample);
      })();
      if (wide) return <>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
          <BackButton label="استخرها" onPress={() => open(null)} />
          <View style={{ flex: 1, minWidth: 240, gap: 4 }}>
            <AzText variant="dTitle1" accessibilityRole="header">{pondTitle(p.label)}</AzText>
            <AzText variant="subhead" color="text2" style={{ fontSize: 14, lineHeight: 24 }}>{facts}</AzText>
          </View>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', paddingTop: 4 }}>
            {nursery && biometry?.canRecord && (
              <Button size="desk" label="جابه‌جایی به استخرهای دیگر" onPress={() => setForm({ kind: 'transfer', n: (form?.n ?? 0) + 1 })} />
            )}
            {actions.filter((a) => !a.disabled && a.onPress && a.label !== 'جابه‌جایی').map((a) => (
              // A button alone needs the verb the phone tile gets from its «ثبت تازه» heading.
              <Button key={a.label} size="desk" kind="secondary"
                label={{ 'تلفات': 'ثبت تلفات', 'بازماندگی': 'ثبت برآورد بازماندگی' }[a.label] ?? a.label} onPress={a.onPress!} />
            ))}
            <Button size="desk" kind="secondary" label="سابقه" onPress={() => setHistory(p.id)} />
          </View>
        </View>
        {pills}
        {notes && <ConsultNote authed={notes.authed} farm={notes.farm} pond={p.id} wide />}
        <View style={{ flexDirection: 'row', gap: 24, alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <View style={{ flex: 1, minWidth: 320, gap: 16 }}>
            <SectionHeader title="امروز" />
            {today}
          </View>
          <View style={{ flex: 1, minWidth: 320, gap: 16 }}>
            <SectionHeader title="وضعیت دوره" />
            {cycle}
            {banner}
            {opNote}
          </View>
        </View>
        {harvestForm}
      </>;
      return <>
        <View style={{ marginHorizontal: -16, marginTop: -2, marginBottom: -8 }}>
          <TopBar title={pondTitle(p.label)}
            start={<BackButton label="استخرها" onPress={() => open(null)} />}
            end={<GlassButton label="سابقه" showLabel onPress={() => setHistory(p.id)} />} />
        </View>
        <View style={{ gap: 6 }}>
          <AzText variant="footnote" color="text2">{facts}</AzText>
          {pills}
        </View>
        {notes && <ConsultNote authed={notes.authed} farm={notes.farm} pond={p.id} />}
        <SectionHeader title="امروز" />
        {today}
        {/* A viewer who can record nothing here (the owner) gets no wall of disabled tiles. */}
        {(observe || biometry) && <>
          <SectionHeader title="ثبت تازه" />
          <ActionTiles items={actions} />
        </>}
        <SectionHeader title="وضعیت دوره" />
        {cycle}
        {banner}
        {opNote}
        {harvestForm}
      </>;
    }
    return (
      <>
        <BackButton label="استخرها" onPress={() => { if (history === p.id) setHistory(null); else open(null); }} />
        <AzText variant={wide ? 'dTitle1' : 'largeTitle'} accessibilityRole="header">
          {pondTitle(p.label)}
        </AzText>
        <AzText variant="subhead" color="text2">
          {p.cycleId
            ? [age && age + ' دوره', stocked && 'ذخیره‌سازی ' + stocked].filter(Boolean).join(' | ')
            : 'دوره باز ندارد'}
        </AzText>
        {p.cycleId && (
          <>
            {critical && (
              <Card>
                <AzText variant="headline">{oxygen}</AzText>
                <StatusPill
                  tone={morning?.actionAt ? 'ok' : 'crit'}
                  label={
                    morning?.actionAt
                      ? 'اقدام شد ' +
                        new Intl.DateTimeFormat('fa-IR', {
                          hour: 'numeric',
                          minute: '2-digit',
                          timeZone: context.timeZone,
                        }).format(new Date(morning.actionAt))
                      : 'بحرانی'
                  }
                />
              </Card>
            )}
            <SectionHeader title="امروز" />
            <ListGroup>
              <ListRow
                title="اکسیژن و دمای صبح"
                value={
                  morning && (morning.oxygen != null || morning.temp != null)
                    ? rtlRun([morning.oxygen, morning.temp].map((n) => (n == null ? '—' : decimal(n))).join(' | '))
                    : morning?.skipped
                      ? 'اندازه‌گیری نشد'
                      : 'ثبت نشده'
                }
              />
              {recheckRow}
              <ListRow title="وعده‌ها" value={mealCount || 'ثبت نشده'} />
              <ListRow title="تلفات" onPress={observe ? () => observe('mortality',p.id) : undefined} value={p.mortalities == null ? 'ثبت نشده' : formatNumber(p.mortalities, { decimals: Number.isInteger(p.mortalities) ? 0 : 1 }) + ' کیلو'} />
            </ListGroup>
            {biometry ? <PondBiometry key={p.cycleId} pond={p} day={context.day} wide={wide} {...biometry}/> : <>
            <SectionHeader title="وضعیت دوره" />
            <ListGroup>
              <ListRow
                title="میانگین وزن"
                value={p.sample ? decimal(p.sample.weight) + ' گرم' : 'بیومتری ثبت نشده'}
                subtitle={
                  p.sample
                    ? 'بیومتری ' + faDigits(daysBetween(p.sample.day, context.day)) + ' روز پیش'
                    : undefined
                }
              />
            </ListGroup>
            </>}
            <PondSurvival key={p.cycleId + context.day} pond={p} day={context.day} access={biometry} wide={wide}/>
            {notes && <PondNotes user={notes.user} farm={notes.farm} pondId={p.id} timeZone={context.timeZone}
              authed={notes.authed} refresh={notes.refresh} />}
          </>
        )}
      </>
    );
  }
  const visible = directory.filter(
    (p) =>
      filter === 'all' ||
      (filter === 'inactive'
        ? !p.cycleId
        : p.cycleId && (details(p).critical || !!details(p).morning?.skipped || details(p).biometryDue)),
  );
  return (
    <>
      <View style={{ gap: 4 }}>
        <AzText variant={wide ? 'dTitle1' : 'largeTitle'} accessibilityRole="header">
          استخرها
        </AzText>
        <AzText variant="subhead" color="text2">
          {faDigits(directory.length) + ' استخر | ' + faDigits(context.ponds.length) + ' دوره باز'}
        </AzText>
      </View>
      <SegmentedControl segments={filters} value={filter} onChange={setFilter} desk={wide} />
      {visible.length ? (
        <ListGroup>
          {visible.map((p) => {
            const { critical, biometryDue, line } = details(p);
            return (
              <ListRow
                key={p.id}
                title={pondTitle(p.label)}
                subtitle={p.cycleId ? line : 'دوره باز ندارد'}
                titleEnd={
                  !p.cycleId ? (
                    <StatusPill tone="neutral" label="بدون دوره" />
                  ) : critical ? (
                    <StatusPill tone="crit" label="بحرانی" />
                  ) : biometryDue ? (
                    <StatusPill tone="warn" label="بیومتری لازم" icon={null} />
                  ) : undefined
                }
                onPress={() => open(p.id)}
              />
            );
          })}
        </ListGroup>
      ) : (
        <AzText variant="subhead" color="text2">
          استخری در این فهرست نیست.
        </AzText>
      )}
    </>
  );
}
