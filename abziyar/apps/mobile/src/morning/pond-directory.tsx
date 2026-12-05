import {
  AzText,
  BackButton,
  GlassButton,
  TopBar,
  Card,
  faDigits,
  formatNumber,
  ListGroup,
  ListRow,
  SectionHeader,
  SegmentedControl,
  StatusPill,
  ActionTiles,
} from '@abziyar/ui';
import { BasketIcon, CameraIcon, CheckIcon, DropHalfIcon, HeartBreakIcon, PercentIcon, ScalesIcon } from 'phosphor-react-native';
import { PondSurvival } from './pond-survival';
import { PondBiometry } from './biometry';
import type { SyncOp } from '@abziyar/sync';
import { useState } from 'react';
import { View } from 'react-native';
import { BIOMETRY_DUE_DAYS, cycleDay, reading, type Context, type DirectoryPond, type Round } from './model';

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
  biometry,
  open,
  wide,
}: {
  context: Context;
  round?: Round;
  selected: string | null;
  biometry?: {user:string;farm:string;canRecord:boolean;enqueue:(op:SyncOp)=>Promise<void>};
  observe?: (kind: 'mortality' | 'exchange', pond:string) => void;
  open: (id: string | null) => void;
  wide: boolean;
}) {
  const [history, setHistory] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('all');
  // «ثبت تازه» tiles open these forms; the survival form remounts on each open so it starts empty.
  const [form, setForm] = useState<{ kind: 'biometry' | 'survival'; n: number } | null>(null);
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
  function details(p: DirectoryPond) {
    const morning = currentReading(p, round);
    const threshold = p.threshold ?? context.threshold;
    const critical = morning?.oxygen != null && threshold != null && morning.oxygen < threshold;
    const age = p.stockedOn ? 'روز ' + faDigits(cycleDay(p.stockedOn, context.day)) : '';
    const sampleAge = p.sample ? daysBetween(p.sample.day, context.day) : null;
    const biometryDue = !!p.cycleId && sampleAge != null && sampleAge > BIOMETRY_DUE_DAYS;
    // پ-۳ pond 3: a meal held today reads «وعده ۱ نگه داشته شد» instead of a count.
    const held = context.recentMeals?.find(m => m.cycleId === p.cycleId && m.day === context.day && m.skipReason);
    const oxygen =
      morning?.oxygen == null
        ? morning?.skipped
          ? 'اکسیژن صبح اندازه‌گیری نشد'
          : 'اکسیژن صبح ثبت نشده'
        : 'اکسیژن صبح ' + decimal(morning.oxygen);
    const mealCount =
      p.meals == null ? '' : meals ? faDigits(p.meals) + ' از ' + faDigits(meals) : faDigits(p.meals);
    const meal = held ? 'وعده ' + faDigits(held.meal) + ' ' + held.skipReason : mealCount && 'وعده ' + mealCount;
    const line = biometryDue ? [age, 'زیست‌سنجی ' + faDigits(sampleAge!) + ' روز پیش'] : [age, oxygen, meal];
    return { morning, critical, age, oxygen, mealCount, held, biometryDue, line: line.filter(Boolean).join(' | ') };
  }
  const selectedPond = directory.find((p) => selected === p.id);
  if (selectedPond) {
    const p = selectedPond;
    const { age, critical, oxygen, morning, mealCount, held } = details(p);
    const stocked =
      p.stockedOn &&
      new Intl.DateTimeFormat('fa-IR', { month: 'long', day: 'numeric', timeZone: 'UTC' }).format(
        new Date(p.stockedOn),
      );
    const compact = !wide && !!p.cycleId && !!biometry && !p.survival && !morning &&
      !p.meals && p.mortalities == null && !!p.sample;
    if (compact && history !== p.id) return <>
      <View style={{ marginHorizontal: -16, marginTop: -2, marginBottom: -8 }}>
        <TopBar title={'استخر ' + faDigits(p.label)}
          start={<BackButton label="استخرها" onPress={() => open(null)} />}
          end={<GlassButton label="سابقه" showLabel onPress={() => setHistory(p.id)} />} />
      </View>
      <AzText variant="footnote" color="text2">
        {[age && age + ' دوره', stocked && 'ذخیره‌سازی ' + stocked].filter(Boolean).join(' | ')}
      </AzText>
      <SectionHeader title="وضعیت دوره" />
      <PondSurvival key={p.cycleId + context.day} pond={p} day={context.day} access={biometry} wide={false} summary/>
    </>;
    const clock = (at: string) =>
      new Intl.DateTimeFormat('fa-IR', { hour: 'numeric', minute: '2-digit', hourCycle: 'h23', timeZone: context.timeZone }).format(new Date(at));
    const reading = morning && (morning.oxygen != null || morning.temp != null);
    // Frame پ-۴: the phone page of an open cycle. «سابقه» shows the detailed list below it.
    if (!wide && !compact && p.cycleId && history !== p.id) return <>
      <View style={{ marginHorizontal: -16, marginTop: -2, marginBottom: -8 }}>
        <TopBar title={'استخر ' + faDigits(p.label)}
          start={<BackButton label="استخرها" onPress={() => open(null)} />}
          end={<GlassButton label="سابقه" showLabel onPress={() => setHistory(p.id)} />} />
      </View>
      <View style={{ gap: 6 }}>
        <AzText variant="footnote" color="text2">
          {[age && age + ' دوره', stocked && 'ذخیره‌سازی ' + stocked].filter(Boolean).join(' | ')}
        </AzText>
        {morning?.oxygen != null && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <StatusPill tone={critical ? 'crit' : 'neutral'} icon={critical ? undefined : null}
              label={'اکسیژن ' + decimal(morning.oxygen) + (morning.occurredAt ? ' | ' + clock(morning.occurredAt) : '')} />
            {morning.actionAt && <StatusPill tone="neutral" icon={null} label={'هواده روشن ' + clock(morning.actionAt)} />}
          </View>
        )}
      </View>
      <SectionHeader title="امروز" />
      <ListGroup>
        <ListRow
          title="اکسیژن و دمای صبح"
          icon={reading ? CheckIcon : undefined}
          value={
            reading
              ? [morning.oxygen, morning.temp].map((n) => (n == null ? '—' : decimal(n))).join(' | ')
              : morning?.skipped
                ? 'اندازه‌گیری نشد'
                : 'ثبت نشده'
          }
        />
        <ListRow
          title="وعده‌ها"
          value={mealCount || 'داده‌ای در دسترس نیست'}
          subtitle={held ? 'وعده ' + faDigits(held.meal) + ' نگه داشته شد' : undefined}
        />
        <ListRow title="تلفات" value={p.mortalities == null ? 'ثبت نشده' : faDigits(p.mortalities)} />
      </ListGroup>
      <SectionHeader title="ثبت تازه" />
      <ActionTiles items={[
        { label: 'تلفات', icon: HeartBreakIcon, onPress: observe && (() => observe('mortality', p.id)), disabled: !observe },
        { label: 'تعویض آب', icon: DropHalfIcon, onPress: observe && (() => observe('exchange', p.id)), disabled: !observe },
        // Not built yet: notes and photos (ک۹), harvest (ک۱۰).
        { label: 'یادداشت و عکس', icon: CameraIcon, disabled: true },
        { label: 'زیست‌سنجی', icon: ScalesIcon, onPress: () => setForm({ kind: 'biometry', n: (form?.n ?? 0) + 1 }), disabled: !biometry?.canRecord },
        { label: 'بازماندگی', icon: PercentIcon, onPress: () => setForm({ kind: 'survival', n: (form?.n ?? 0) + 1 }), disabled: !biometry?.canRecord },
        { label: 'برداشت', icon: BasketIcon, disabled: true },
      ]} />
      <SectionHeader title="وضعیت دوره" />
      {(() => {
        const tiles = (sample: DirectoryPond['sample']) => (
          <PondSurvival key={p.cycleId + context.day + ':' + (form?.kind === 'survival' ? form.n : 0)} pond={{ ...p, sample }}
            day={context.day} access={biometry} wide={false} summary
            open={form?.kind === 'survival'} onOpenChange={(v) => { if (!v) setForm(null); }} />
        );
        return biometry ? (
          <PondBiometry key={p.cycleId} pond={p} day={context.day} wide={false} {...biometry} renderSummary={tiles}
            open={form?.kind === 'biometry'} onOpenChange={(v) => { if (!v) setForm(null); }} />
        ) : tiles(p.sample);
      })()}
    </>;
    return (
      <>
        <BackButton label="استخرها" onPress={() => { if (history === p.id) setHistory(null); else open(null); }} />
        <AzText variant={wide ? 'dTitle1' : 'largeTitle'} accessibilityRole="header">
          {'استخر ' + faDigits(p.label)}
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
                          hour: '2-digit',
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
                    ? [morning.oxygen, morning.temp].map((n) => (n == null ? '—' : decimal(n))).join(' | ')
                    : morning?.skipped
                      ? 'اندازه‌گیری نشد'
                      : 'ثبت نشده'
                }
              />
              <ListRow title="وعده‌ها" value={mealCount || 'داده‌ای در دسترس نیست'} />
              <ListRow title="تلفات" onPress={observe ? () => observe('mortality',p.id) : undefined} value={p.mortalities == null ? 'ثبت نشده' : faDigits(p.mortalities)} />
            </ListGroup>
            {observe && <ListGroup><ListRow title="تعویض آب" onPress={()=>observe('exchange',p.id)}/></ListGroup>}
            {biometry ? <PondBiometry key={p.cycleId} pond={p} day={context.day} wide={wide} {...biometry}/> : <>
            <SectionHeader title="وضعیت دوره" />
            <ListGroup>
              <ListRow
                title="میانگین وزن"
                value={p.sample ? decimal(p.sample.weight) + ' گرم' : 'زیست‌سنجی ثبت نشده'}
                subtitle={
                  p.sample
                    ? 'زیست‌سنجی ' + faDigits(daysBetween(p.sample.day, context.day)) + ' روز پیش'
                    : undefined
                }
              />
            </ListGroup>
            </>}
            <PondSurvival key={p.cycleId + context.day} pond={p} day={context.day} access={biometry} wide={wide}/>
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
                title={'استخر ' + faDigits(p.label)}
                subtitle={p.cycleId ? line : 'دوره باز ندارد'}
                titleEnd={
                  !p.cycleId ? (
                    <StatusPill tone="neutral" label="بدون دوره" />
                  ) : critical ? (
                    <StatusPill tone="crit" label="بحرانی" />
                  ) : biometryDue ? (
                    <StatusPill tone="warn" label="زیست‌سنجی لازم" icon={null} />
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
