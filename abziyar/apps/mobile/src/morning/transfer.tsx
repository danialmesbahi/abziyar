import { useRef, useState } from 'react';
import { View } from 'react-native';
import { LockSimpleIcon } from 'phosphor-react-native';
import {
  AlertDialog,
  AzText,
  Banner,
  Button,
  Chip,
  Collapsible,
  faDigits,
  formatNumber,
  InlineWarning,
  ListGroup,
  ListRow,
  NumberField,
  parseNumber,
  SectionHeader,
  SegmentedControl,
  Sheet,
  useAz,
} from '@abziyar/ui';
import { createOp } from '@/sync/record';
import { type Access, type Queued, cell, DateField, dateLabel, row, Shell, stepDay } from './cycle-forms';
import { cycleDay, pondTitle, type Context, type DirectoryPond } from './model';
import { survivalMethodName } from './pond-survival';

/** Boards ک۱۲-۱ to ک۱۲-۳ (phone) and ک۱۲-۵ (desktop): shrimp of a nursery move to other ponds, counted by weight. */
type Dest = { pond: string; kg: string; join?: boolean };
const group = (n: number) => formatNumber(n);
const decimal = (n: number) => formatNumber(n, { decimals: 1 });
const kgText = (n: number) => decimal(n).replace(/٫۰$/, '');
const words = ['', 'یک', 'دو', 'سه', 'چهار', 'پنج', 'شش', 'هفت', 'هشت', 'نه', 'ده'];
/** Pieces from a weighed basket: weight over the average weight, to the nearest hundred (NOTE 2). */
export const piecesOf = (kg: number, avgG: number) => Math.round((kg * 1000) / avgG / 100) * 100;
const names = (labels: string[]) =>
  labels.length === 1 ? pondTitle(labels[0]!) : labels.length === 2 ? pondTitle(labels[0]!) + ' و ' + faDigits(labels[1]!)
    : pondTitle(labels[0]!) + ' تا ' + faDigits(labels.at(-1)!);

export function Transfer({ pond, context, wide, access, onClose, onQueued }: {
  pond: DirectoryPond; context: Context; wide: boolean; access: Access; onClose: () => void; onQueued: (q: Queued) => void;
}) {
  const { c } = useAz();
  const day = context.day;
  const directory = context.directory ?? [];
  const todaySample = pond.sample?.day === day ? pond.sample : null;
  const [scope, setScope] = useState<'all' | 'part'>('all');
  const [moveDay, setMoveDay] = useState(day);
  const [avg, setAvg] = useState(todaySample ? decimal(todaySample.weight) : '');
  const [avgOpen, setAvgOpen] = useState(!todaySample);
  const [dateOpen, setDateOpen] = useState(false);
  const [dests, setDests] = useState<Dest[]>([]);
  const [picking, setPicking] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [ask, setAsk] = useState(false);
  const [review, setReview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const kgRefs = useRef<Record<string, { focus: () => void } | null>>({});
  const avgG = parseNumber(avg);
  const validAvg = Number.isFinite(avgG) && avgG > 0 && avgG <= 80;
  const byId = new Map(directory.map((p) => [p.id, p]));
  // NOTE 3: ponds without an open cycle come first; one with a cycle is asked about before its group is joined.
  const candidates = directory.filter((p) => p.id !== pond.id && p.type !== 'reservoir' && !dests.some((d) => d.pond === p.id))
    .sort((a, b) => Number(!!a.cycleId) - Number(!!b.cycleId));
  const rows = dests.map((d) => {
    const p = byId.get(d.pond)!;
    const kg = parseNumber(d.kg);
    const validKg = Number.isFinite(kg) && kg > 0 && kg <= 100_000;
    const count = validKg && validAvg ? piecesOf(kg, avgG) : NaN;
    const density = Number.isFinite(count) && p.areaM2 ? Math.round(count / p.areaM2) : NaN;
    return { d, p, kg, validKg, count, density };
  });
  const totalKg = rows.reduce((s, r) => s + (r.validKg ? r.kg : 0), 0);
  const total = rows.reduce((s, r) => s + (Number.isFinite(r.count) ? r.count : 0), 0);
  const stocked = pond.stockedCount ?? null;
  const estimate = pond.survival && stocked ? Math.round((stocked * pond.survival.percent) / 100) : null;
  const diff = estimate && total ? Math.abs(total - estimate) / estimate : null;
  const survival = stocked && total ? (total / stocked) * 100 : null;
  const label = pondTitle(pond.label);
  const title = 'جابه‌جایی از ' + label;
  const openOnes = rows.filter((r) => r.p.cycleId);
  const ok = !!pond.cycleId && validAvg && rows.length > 0 && rows.every((r) => r.validKg && (!r.p.cycleId || r.d.join)) && !busy;
  const earliest = [pond.stockedOn ?? day, stepDay(day, -7)].sort().at(-1)!;
  const dayN = pond.stockedOn ? cycleDay(pond.stockedOn, moveDay) : null;
  const fresh = rows.filter((r) => !r.p.cycleId);
  const consequences = [
    scope === 'all'
      ? label + ' با بازماندگی ' + (survival ? decimal(survival) + '٪ (' + group(total) + ' از ' + group(stocked!) + ')' : '—') + ' بسته می‌شود.'
      : 'دوره ' + label + ' باز می‌ماند و ' + group(total) + ' قطعه از جمعیت آن کم می‌شود.',
    fresh.length > 0 &&
      'در ' + names(fresh.map((r) => r.p.label)) + ' ' + (words[fresh.length] ?? faDigits(fresh.length)) + ' دوره' +
        (dayN != null ? ' با روز ' + faDigits(dayN) : '') + ' شروع ' + (fresh.length > 1 ? 'می‌شوند.' : 'می‌شود.'),
    openOnes.length > 0 && 'به دوره باز ' + names(openOnes.map((r) => r.p.label)) + ' اضافه می‌شود.',
    'غذای نرسری به نسبت تعداد میان ' + (rows.length > 1 ? 'آن‌ها' : 'آن') + ' تقسیم می‌شود.',
  ].filter((x): x is string => !!x);
  const lock = 'بعد از ثبت، فقط صاحب مزرعه می‌تواند اصلاح کند.';
  const estimateLine = estimate
    ? group(estimate) + ' | ' + dateLabel(pond.survival!.day) + '، ' + (pond.survival!.method ? survivalMethodName[pond.survival!.method] : 'برآورد')
    : 'ثبت نشده';
  function setKg(id: string, kg: string) {
    setDests((list) => list.map((d) => (d.pond === id ? { ...d, kg } : d)));
  }
  function add(id: string) {
    setDests((list) => [...list, { pond: id, kg: '' }]);
    setPicking(false);
    if (!wide) setEditing(id);
    else setTimeout(() => kgRefs.current[id]?.focus(), 50);
  }
  function check() {
    if (!ok) return;
    // NOTE 4: a counted total far from the last estimate is asked once before the review.
    if (diff != null && diff > 0.1) setAsk(true);
    else if (wide) void save();
    else setReview(true);
  }
  async function save() {
    if (!ok || busy) return;
    setBusy(true);
    setError('');
    try {
      const cycles = new Map<string, string>();
      for (const r of rows) {
        if (r.p.cycleId) continue;
        // The destination's cycle keeps the nursery's stocking day, so its day count goes on (ک۱۲-۴ NOTE 1).
        const op = createOp('pond_cycles', {
          pondId: r.p.id, stockedOn: pond.stockedOn, stockedCount: r.count, targetHarvestG: null, closedOn: null,
          hatchery: null, batch: null, initialWeightMg: null, sourceCycleId: pond.cycleId,
        });
        cycles.set(r.p.id, op.recordId);
        await access.enqueue(op, moveDay);
      }
      let last = '';
      for (const [i, r] of rows.entries()) {
        const op = createOp('transfers', {
          pondId: pond.id, cycleId: pond.cycleId, localDate: moveDay, toPondId: r.p.id, toCycleId: r.p.cycleId ?? cycles.get(r.p.id),
          closesSource: scope === 'all' && i === rows.length - 1, weightKg: r.kg, count: r.count, avgWeightG: avgG,
        });
        await access.enqueue(op);
        last = 'pond-op:' + access.user + ':' + access.farm + ':' + moveDay + ':' + op.opId;
      }
      onQueued({ pond: pond.id, kind: 'transfer', key: last });
      onClose();
    } catch (e) {
      setError(e instanceof Error && e.message === 'day_closed' ? 'این روز بسته شده است. تاریخ دیگری انتخاب کنید.' : 'ذخیره جابه‌جایی ممکن نشد. دوباره تلاش کنید.');
      setReview(false);
    } finally {
      setBusy(false);
    }
  }
  const scopes = (
    <SegmentedControl desk={wide} value={scope} onChange={setScope}
      segments={[{ key: 'all', label: 'همه نرسری' }, { key: 'part', label: 'بخشی از آن' }]} />
  );
  const date = <DateField label="تاریخ" value={moveDay} onChange={setMoveDay} earliest={earliest} latest={day} wide={wide} />;
  const sampleNote = [todaySample ? 'زیست‌سنجی امروز' : 'زیست‌سنجی امروز ثبت نشده',
    pond.sample && !todaySample && faDigits(cycleDay(pond.sample.day, day)) + ' روز پیش ' + decimal(pond.sample.weight)].filter(Boolean).join(' | ');
  const avgField = (
    <NumberField label="میانگین وزن" labelNote={wide ? undefined : 'گرم'} helper={wide ? 'گرم | ' + sampleNote : sampleNote} value={avg} decimals={1}
      big={false} desk={wide} onChangeValue={setAvg} error={avg && !validAvg ? 'میانگین وزن بیشتر از صفر و حداکثر ۸۰ گرم است.' : undefined} />
  );
  const picker = (
    <Collapsible open={picking} space={8}>
      {wide ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {candidates.length === 0 && <AzText variant="footnote" color="text2">استخر دیگری برای مقصد نیست.</AzText>}
          {candidates.map((p) => (
            <Chip key={p.id} label={pondTitle(p.label) + (p.cycleId ? ' | دوره باز' : '')} selected={false} onPress={() => add(p.id)} />
          ))}
        </View>
      ) : <ListGroup>
        {candidates.length === 0 && <ListRow title="استخر دیگری برای مقصد نیست." chevron={false} />}
        {candidates.map((p) => (
          <ListRow key={p.id} title={pondTitle(p.label)} onPress={() => add(p.id)}
            subtitle={[p.cycleId ? 'دوره باز' + (p.stockedOn ? '، روز ' + faDigits(cycleDay(p.stockedOn, day)) : '') : 'بدون دوره',
              p.areaM2 ? group(p.areaM2) + ' متر مربع' : ''].filter(Boolean).join(' | ')} />
        ))}
      </ListGroup>}
    </Collapsible>
  );
  const totals: [string, string][] = [
    ['جمع جابه‌جاشده', kgText(totalKg) + ' کیلو | ' + group(total) + ' قطعه'],
    ['برآورد نرسری پیش از این', estimateLine],
    ...(scope === 'all' && survival ? [['بازماندگی نرسری', decimal(survival) + '٪ از ' + group(stocked!)] as [string, string]] : []),
  ];
  const dialogs = <>
    <AlertDialog visible={ask} title="درست است؟"
      message={'جمع شمرده‌شده ' + group(total) + ' قطعه با برآورد پیش از این (' + (estimate ? group(estimate) : '—') + ') ' +
        (diff != null ? decimal(diff * 100) + '٪' : '') + ' اختلاف دارد.'}
      onDismiss={() => setAsk(false)}
      actions={[
        { label: 'درست است', style: 'primary', onPress: () => { setAsk(false); if (wide) void save(); else setReview(true); } },
        { label: 'اصلاح وزن‌ها', style: 'default', onPress: () => setAsk(false) },
      ]} />
    <AlertDialog visible={review} title="جابه‌جایی ثبت شود؟" message={[...consequences, lock].join(' ')} onDismiss={() => setReview(false)}
      actions={[
        { label: 'ثبت جابه‌جایی', style: 'primary', onPress: () => void save() },
        { label: 'بازگشت', style: 'default', onPress: () => setReview(false) },
      ]} />
  </>;
  if (wide) {
    const cols = [1.2, 1.1, 1.1, 1, 1.1];
    const th = (t: string, i: number) => (
      <View key={i} style={{ flex: cols[i] }}><AzText variant="dTable" weight={600} color="text2">{t}</AzText></View>
    );
    const footer = (
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Button size="desk" label={'ثبت جابه‌جایی' + (total ? ' ' + group(total) + ' قطعه' : '')} disabled={!ok} loading={busy} onPress={check} />
        <Button size="desk" kind="secondary" label="افزودن مقصد" onPress={() => setPicking(!picking)} />
        <Button size="desk" kind="secondary" label="انصراف" onPress={onClose} />
      </View>
    );
    return (
      <Shell wide title={title} width={820} busy={busy} dirty={dests.length > 0} onClose={onClose} footer={footer}>
        {row(true, <>
          {cell(true, <View style={{ gap: 6 }}><AzText variant="dTable" weight={600} style={{ lineHeight: 24 }}>جابه‌جایی</AzText>{scopes}</View>)}
          {cell(true, date)}
          {cell(true, avgField)}
        </>, 3)}
        <View style={{ borderRadius: 18, backgroundColor: c.surface, boxShadow: '0 0 0 1px ' + c.border, overflow: 'hidden' }}>
          <View style={{ flexDirection: 'row', gap: 12, paddingHorizontal: 16, height: 44, alignItems: 'center', borderBottomWidth: 1, borderColor: c.border }}>
            {['مقصد', 'وضعیت مقصد', 'وزن (کیلوگرم)', 'تعداد', 'تراکم در متر مربع'].map(th)}
          </View>
          {rows.length === 0 && (
            <View style={{ padding: 16 }}><AzText variant="subhead" color="text2">هنوز مقصدی نیست. «افزودن مقصد» را بزنید.</AzText></View>
          )}
          {rows.map((r) => (
            <View key={r.p.id} style={{ borderBottomWidth: 1, borderColor: c.border }}>
              <View style={{ flexDirection: 'row', gap: 12, paddingHorizontal: 16, minHeight: 52, alignItems: 'center' }}>
                <View style={{ flex: cols[0] }}><AzText variant="dBody">{pondTitle(r.p.label)}</AzText></View>
                <View style={{ flex: cols[1] }}>
                  <AzText variant="dBody">{r.p.cycleId ? 'دوره باز' + (r.p.stockedOn ? '، روز ' + faDigits(cycleDay(r.p.stockedOn, day)) : '') : 'بدون دوره'}</AzText>
                </View>
                <View style={{ flex: cols[2] }}>
                  <NumberField compact desk big={false} label={'وزن ' + pondTitle(r.p.label)} value={r.d.kg} decimals={1} grouped
                    inputRef={(el) => { kgRefs.current[r.p.id] = el; }} onChangeValue={(t) => setKg(r.p.id, t)}
                    onSubmitEditing={() => { const i = rows.indexOf(r); kgRefs.current[rows[i + 1]?.p.id ?? '']?.focus(); }} />
                </View>
                <View style={{ flex: cols[3] }}><AzText variant="dBody">{Number.isFinite(r.count) ? group(r.count) : '—'}</AzText></View>
                <View style={{ flex: cols[4] }}><AzText variant="dBody">{Number.isFinite(r.density) ? group(r.density) : '—'}</AzText></View>
              </View>
              {!!r.p.cycleId && !r.d.join && (
                <View style={{ paddingHorizontal: 16, paddingBottom: 12 }}>
                  <JoinAsk dest={r.p} avg={validAvg ? avgG : null} dayN={dayN} day={day} onYes={() => setDests((l) => l.map((d) => (d.pond === r.p.id ? { ...d, join: true } : d)))}
                    onNo={() => setDests((l) => l.filter((d) => d.pond !== r.p.id))} />
                </View>
              )}
            </View>
          ))}
          <View style={{ flexDirection: 'row', gap: 12, paddingHorizontal: 16, height: 52, alignItems: 'center', backgroundColor: c.accentSoft }}>
            <View style={{ flex: cols[0] + cols[1] + 0.0001 }}><AzText variant="dBody" weight={700}>جمع</AzText></View>
            <View style={{ flex: cols[2] }}><AzText variant="dBody" weight={700}>{kgText(totalKg)}</AzText></View>
            <View style={{ flex: cols[3] }}><AzText variant="dBody" weight={700}>{group(total)}</AzText></View>
            <View style={{ flex: cols[4] }} />
          </View>
        </View>
        {picker}
        <AzText variant="footnote" color="text2">
          {['برآورد نرسری پیش از این: ' + (estimate ? group(estimate) : 'ثبت نشده'), diff != null && 'اختلاف ' + decimal(diff * 100) + '٪',
            scope === 'all' && survival && 'بازماندگی نرسری ' + decimal(survival) + '٪ از ' + group(stocked!)].filter(Boolean).join(' | ')}
        </AzText>
        {rows.length > 0 && (
          <View style={{ padding: 20, gap: 8, borderRadius: 18, backgroundColor: c.fill2 }}>
            <AzText variant="headline">با ثبت این جابه‌جایی</AzText>
            {consequences.map((t) => (
              <AzText key={t} variant="subhead" color="text2">{'•  ' + t}</AzText>
            ))}
          </View>
        )}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <LockSimpleIcon size={16} color={c.text2} />
          <AzText variant="footnote" color="text2">{lock}</AzText>
        </View>
        {!!error && <InlineWarning>{error}</InlineWarning>}
        {dialogs}
      </Shell>
    );
  }
  const current = rows.find((r) => r.p.id === editing);
  const footer = <Button full size="lg" label="بررسی و ثبت" disabled={!ok} loading={busy} onPress={check} />;
  return (
    <Shell wide={false} title={title} width={0} busy={busy} dirty={dests.length > 0} onClose={onClose} footer={footer}>
      {scopes}
      <ListGroup>
        <ListRow title="تاریخ" value={(moveDay === day ? 'امروز، ' : '') + dateLabel(moveDay)} onPress={() => setDateOpen(!dateOpen)} />
        <ListRow title="میانگین وزن" subtitle={sampleNote} value={validAvg ? decimal(avgG) + ' گرم' : 'وارد کنید'} onPress={() => setAvgOpen(!avgOpen)} />
      </ListGroup>
      <Collapsible open={dateOpen} space={0}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          <Button kind="secondary" size="sm" label="روز قبل" disabled={moveDay <= earliest} onPress={() => setMoveDay(stepDay(moveDay, -1))} />
          <Button kind="secondary" size="sm" label="روز بعد" disabled={moveDay >= day} onPress={() => setMoveDay(stepDay(moveDay, 1))} />
          <Button kind="plain" size="sm" label="تأیید تاریخ" onPress={() => setDateOpen(false)} />
        </View>
      </Collapsible>
      <Collapsible open={avgOpen} space={0}>{avgField}</Collapsible>
      <SectionHeader title="مقصدها" action="افزودن مقصد" onAction={() => setPicking(!picking)} />
      {picker}
      {rows.length > 0 && (
        <ListGroup>
          {rows.map((r) => (
            <ListRow key={r.p.id} title={pondTitle(r.p.label)} onPress={() => setEditing(r.p.id)}
              subtitle={r.validKg ? kgText(r.kg) + ' کیلو' + (Number.isFinite(r.density) ? ' | تراکم ' + group(r.density) + ' در متر مربع' : '') : 'وزن ثبت نشده'}
              value={Number.isFinite(r.count) ? group(r.count) + ' قطعه' : undefined} />
          ))}
        </ListGroup>
      )}
      {rows.length > 0 && (
        <View style={{ padding: 16, gap: 10, borderRadius: 20, backgroundColor: c.fill2 }}>
          {totals.map(([k, v]) => (
            <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
              <AzText variant="subhead" color="text2" style={{ flex: 1 }}>{k}</AzText>
              <AzText variant="subhead" style={{ flex: 1, textAlign: 'left' }}>{v}</AzText>
            </View>
          ))}
        </View>
      )}
      {!!error && <InlineWarning>{error}</InlineWarning>}
      {dialogs}
      {/* «حذف مقصد» is the sheet's only way out besides «ذخیره و مقصد بعدی»; a tap outside nudges it (keepOpen). */}
      <Sheet visible={!!current} title={current ? pondTitle(current.p.label) : ''} cancelLabel="حذف مقصد" height={520} keepOpen
        onClose={() => {
          if (current) setDests((l) => l.filter((d) => d.pond !== current.p.id));
          setEditing(null);
        }}>
        {current && <DestSheet r={current} avg={validAvg ? avgG : null} dayN={dayN} day={day}
          remove={() => { setDests((l) => l.filter((d) => d.pond !== current.p.id)); setEditing(null); }}
          setKg={(t) => setKg(current.p.id, t)}
          join={() => setDests((l) => l.map((d) => (d.pond === current.p.id ? { ...d, join: true } : d)))}
          next={() => {
            const i = rows.indexOf(current);
            const after = rows.slice(i + 1).find((r) => !r.validKg);
            setEditing(after?.p.id ?? null);
          }} />}
      </Sheet>
    </Shell>
  );
}

/** ک۱۲-۲ NOTE 2: a destination with an open cycle asks before the two groups are joined, showing both side by side. */
function JoinAsk({ dest, avg, dayN, day, onYes, onNo }: {
  dest: DirectoryPond; avg: number | null; dayN: number | null; day: string; onYes: () => void; onNo: () => void;
}) {
  const theirs = [dest.sample && 'میانگین ' + decimal(dest.sample.weight) + ' گرم', dest.stockedOn && 'روز ' + faDigits(cycleDay(dest.stockedOn, day))].filter(Boolean).join('، ');
  const ours = [avg != null && 'میانگین ' + decimal(avg) + ' گرم', dayN != null && 'روز ' + faDigits(dayN)].filter(Boolean).join('، ');
  return (
    <Banner kind="warn" title={'به دوره باز ' + pondTitle(dest.label) + ' اضافه شود؟'}
      actions={<View style={{ flexDirection: 'row', gap: 8 }}>
        <Button size="sm" label="اضافه شود" onPress={onYes} />
        <Button size="sm" kind="secondary" label="مقصد دیگر" onPress={onNo} />
      </View>}>
      {'این استخر: ' + (theirs || '—') + ' | این گروه: ' + (ours || '—')}
    </Banner>
  );
}

function DestSheet({ r, avg, dayN, day, setKg, join, next, remove }: {
  r: { d: Dest; p: DirectoryPond; kg: number; validKg: boolean; count: number; density: number };
  avg: number | null; dayN: number | null; day: string; setKg: (t: string) => void; join: () => void; next: () => void; remove: () => void;
}) {
  const p = r.p;
  const helper = [
    Number.isFinite(r.count) ? '= ' + group(r.count) + ' قطعه با میانگین ' + decimal(avg!) + ' گرم' : avg == null ? 'اول میانگین وزن را بنویسید.' : '',
  ].filter(Boolean);
  const place = [Number.isFinite(r.density) ? 'تراکم ' + group(r.density) + ' در متر مربع' : '', pondTitle(p.label) + (p.areaM2 ? '، ' + group(p.areaM2) + ' متر مربع' : '')]
    .filter(Boolean).join(' | ');
  return (
    <View style={{ gap: 14 }}>
      <NumberField label="وزن جابه‌جاشده" unit="کیلوگرم" unitInLabel value={r.d.kg} decimals={1} grouped autoFocus onChangeValue={setKg}
        helper={helper} error={r.d.kg && !r.validKg ? 'وزن بیشتر از صفر و حداکثر ۱۰۰٬۰۰۰ کیلوگرم است.' : undefined} onSubmitEditing={() => r.validKg && next()} />
      <AzText variant="footnote" color="text2">{place}</AzText>
      <ListGroup>
        <ListRow title="مقصد" value={pondTitle(p.label) + ' | ' + (p.cycleId ? 'دوره باز' : 'بدون دوره')} chevron={false} />
      </ListGroup>
      {!!p.cycleId && !r.d.join && <JoinAsk dest={p} avg={avg} dayN={dayN} day={day} onYes={join} onNo={remove} />}
      <Button full size="lg" label="ذخیره و مقصد بعدی" disabled={!r.validKg || (!!p.cycleId && !r.d.join)} onPress={next} />
    </View>
  );
}
