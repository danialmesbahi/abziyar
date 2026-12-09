import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { radius, size } from '@abziyar/tokens/typed';
import {
  AlertDialog,
  AzText,
  BackButton,
  Banner,
  Button,
  Chip,
  Collapsible,
  faDigits,
  FieldFrame,
  formatNumber,
  GlassButton,
  InlineWarning,
  ListGroup,
  ListRow,
  MotionModal,
  NumberField,
  parseNumber,
  ring,
  Screen,
  SegmentedControl,
  TextField,
  TopBar,
  useAz,
} from '@abziyar/ui';
import type { OpResult, SyncOp } from '@abziyar/sync';
import { createOp } from '@/sync/record';
import { FormPageModal } from '@/utils/form-page-modal';
import { pondTitle, type Context, type DirectoryPond } from './model';
import { read } from './storage';
import { rejection } from './round-review';

/** Boards ک۹-۱ to ک۹-۶: start a cycle on a pond without one, record a harvest, and what the pond shows after it. */
export type Access = { user: string; farm: string; canRecord: boolean; enqueue: (op: SyncOp, day?: string) => Promise<void> };
export type Queued = { pond: string; kind: 'cycle' | 'partial' | 'final' | 'transfer'; key: string };

export const dateLabel = (day: string, year = false) =>
  new Intl.DateTimeFormat('fa-IR', { day: 'numeric', month: 'long', ...(year && { year: 'numeric' }), timeZone: 'UTC' }).format(
    new Date(day),
  );
export const stepDay = (date: string, step: number) => new Date(Date.parse(date) + step * 86400000).toISOString().slice(0, 10);
const group = (n: number) => formatNumber(n);
const decimal = (n: number) => formatNumber(n, { decimals: 1 });

/** Polls the stored op until the server answered it. */
export function useOpResult(key: string | null, onResult: (r: OpResult) => void) {
  const handler = useRef(onResult);
  handler.current = onResult;
  useEffect(() => {
    if (!key) return;
    let active = true;
    const timer = setInterval(() => {
      void read<{ op: SyncOp; result?: OpResult }>(key).then((s) => {
        if (active && s?.result) {
          clearInterval(timer);
          handler.current(s.result);
        }
      });
    }, 1500);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [key]);
}
export const rejectionText = (r: OpResult) =>
  r.status === 'rejected' ? rejection[r.reason] : 'این ثبت قبول نشد. دوباره امتحان کنید.';

/** ک۹-۱ illustration: an empty pond with a plus. */
function EmptyPond() {
  const { c, shadow } = useAz();
  return (
    <View style={{ height: 160, borderRadius: 24, backgroundColor: c.surface, boxShadow: shadow['1'], alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={300} height={160} viewBox="0 0 300 160">
        <Rect x={50} y={30} width={200} height={100} rx={24} fill={c.fill2} stroke={c.controlLine} strokeWidth={2.5} strokeDasharray="8 7" />
        <Path d="M86 96 q14 -10 28 0 t28 0 t28 0 t28 0" stroke={c.text3} strokeWidth={2.5} fill="none" opacity={0.6} strokeLinecap="round" />
        <Circle cx={150} cy={66} r={18} fill={c.surface} stroke={c.controlLine} strokeWidth={2} />
        <Path d="M150 57 v18 M141 66 h18" stroke={c.accentText} strokeWidth={3} strokeLinecap="round" />
      </Svg>
    </View>
  );
}

export function NoCycle({
  pond,
  wide,
  back,
  canStart,
  pending,
  error,
  onStart,
}: {
  pond: DirectoryPond;
  wide: boolean;
  back: () => void;
  canStart: boolean;
  pending: boolean;
  error?: string;
  onStart: () => void;
}) {
  const { c, shadow } = useAz();
  const title = pondTitle(pond.label);
  const sub =
    (pond.lastClosedOn ? 'آخرین دوره: برداشت نهایی ' + dateLabel(pond.lastClosedOn) + '. ' : '') +
    'تا دوره شروع نشود، استخر در دورهای امروز نمی‌آید.';
  const status = pending ? 'شروع دوره هنوز فرستاده نشده؛ با وصل شدن اینترنت خودش می‌رود.' : undefined;
  if (wide)
    return (
      <>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 16 }}>
          <BackButton label="استخرها" onPress={back} />
          <View style={{ flex: 1, gap: 4 }}>
            <AzText variant="dTitle1" accessibilityRole="header">{title}</AzText>
            <AzText variant="subhead" color="text2" style={{ fontSize: 14, lineHeight: 24 }}>
              {['بدون دوره', pond.areaM2 ? group(pond.areaM2) + ' متر مربع' : ''].filter(Boolean).join(' | ')}
            </AzText>
          </View>
        </View>
        <View style={{ padding: 24, gap: 10, borderRadius: 22, backgroundColor: c.surface, boxShadow: shadow['1'] }}>
          <AzText variant="title2">این استخر دوره باز ندارد</AzText>
          <AzText variant="subhead" color="text2">{sub}</AzText>
          {status && <AzText variant="footnote" color="text2">{status}</AzText>}
          {!!error && <InlineWarning>{error}</InlineWarning>}
          <View style={{ flexDirection: 'row' }}>
            <Button size="desk" label="شروع دوره" disabled={!canStart || pending} onPress={onStart} />
          </View>
        </View>
      </>
    );
  return (
    <View style={{ flexGrow: 1, gap: 16 }}>
      <View style={{ marginHorizontal: -16, marginTop: -2 }}>
        <TopBar title={title} start={<BackButton label="استخرها" onPress={back} />} />
      </View>
      <View style={{ height: 64 }} />
      <EmptyPond />
      <View style={{ gap: 8, paddingHorizontal: 8 }}>
        <AzText variant="title2" align="center" style={{ fontSize: 22, lineHeight: 30 }}>این استخر دوره باز ندارد</AzText>
        <AzText variant="subhead" color="text2" align="center">{sub}</AzText>
      </View>
      <View style={{ marginTop: 'auto', gap: 8, paddingTop: 24 }}>
        {status && <AzText variant="footnote" color="text2" align="center">{status}</AzText>}
        {!!error && <InlineWarning>{error}</InlineWarning>}
        <Button full size="lg" label="شروع دوره" disabled={!canStart || pending} onPress={onStart} />
      </View>
    </View>
  );
}

/** A date chosen by day steps; future days are refused. Phone: a list row; desktop: a field with a small popover. */
export function DateField({ label, value, onChange, earliest, latest, wide, helper }: {
  label: string; value: string; onChange: (d: string) => void; earliest: string; latest: string; wide: boolean; helper?: string;
}) {
  const { c, shadow } = useAz();
  const [open, setOpen] = useState(false);
  return (
    <View style={{ zIndex: 3 }}>
      {wide ? (
        <FieldFrame desk label={label} helper={helper}>
          <Pressable accessibilityRole="button" accessibilityLabel={label + '، ' + dateLabel(value, true)} onPress={() => setOpen(!open)}
            style={{ height: size.dField, borderRadius: radius.dField, backgroundColor: c.control, boxShadow: ring(1, c.controlLine), paddingHorizontal: 12, justifyContent: 'center', outlineColor: c.focus }}>
            <AzText variant="dBody">{dateLabel(value, true)}</AzText>
          </Pressable>
        </FieldFrame>
      ) : (
        <ListGroup>
          <ListRow title={label} value={dateLabel(value, true)} onPress={() => setOpen(!open)} />
        </ListGroup>
      )}
      <Collapsible open={open} space={8} overlay={wide}>
        <View style={[{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
          wide && { flexWrap: 'nowrap', padding: 8, borderRadius: radius.dField + 4, backgroundColor: c.raised, boxShadow: shadow['2'] }]}>
          <Button kind="secondary" size="sm" label="روز قبل" disabled={value <= earliest} onPress={() => onChange(stepDay(value, -1))} />
          <Button kind="secondary" size="sm" label="روز بعد" disabled={value >= latest} onPress={() => onChange(stepDay(value, 1))} />
          <Button kind="plain" size="sm" label="تأیید تاریخ" onPress={() => setOpen(false)} />
        </View>
      </Collapsible>
    </View>
  );
}

/** A phone row that opens an inline editor below it (hatchery, batch, buyer, price). */
function EditRow({ title, value, open, onToggle, children }: { title: string; value: string; open: boolean; onToggle: () => void; children: ReactNode }) {
  return (
    <>
      <ListRow title={title} value={value} onPress={onToggle} />
      <Collapsible open={open} space={0}>
        <View style={{ padding: 12, gap: 10 }}>{children}</View>
      </Collapsible>
    </>
  );
}

export function Shell({ wide, title, width, busy, dirty, onClose, footer, children }: {
  wide: boolean; title: string; width: number; busy: boolean; dirty: boolean; onClose: () => void; footer: ReactNode; children: ReactNode;
}) {
  const { c } = useAz();
  const cancel = () => { if (!busy) onClose(); };
  return wide ? (
    <MotionModal visible maxWidth={width} onClose={cancel} keepOpen={dirty}>
      <View style={{ gap: 18, padding: 24, borderRadius: 22, backgroundColor: c.surface }}>
        <AzText variant="title2">{title}</AzText>
        {children}
        {footer}
      </View>
    </MotionModal>
  ) : (
    <FormPageModal visible screen={title} onClose={cancel}>
      <Screen top={<TopBar title={title} start={<GlassButton label="انصراف" showLabel onPress={cancel} />} />} footer={footer} contentStyle={{ gap: 14 }}>
        {children}
      </Screen>
    </FormPageModal>
  );
}

export const row = (wide: boolean, children: ReactNode, z = 1) =>
  wide ? <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12, zIndex: z }}>{children}</View> : <>{children}</>;
export const cell = (wide: boolean, children: ReactNode) => (wide ? <View style={{ flex: 1 }}>{children}</View> : children);

/** ک۹-۲ (phone) and ک۹-۵ (desktop): start a cycle. */
export function StartCycle({ pond, context, wide, access, onClose, onQueued }: {
  pond: DirectoryPond; context: Context; wide: boolean; access: Access; onClose: () => void; onQueued: (q: Queued) => void;
}) {
  const { c } = useAz();
  const day = context.day;
  const hatcheries = context.hatcheries ?? [];
  const [stockedOn, setStockedOn] = useState(day);
  const [count, setCount] = useState('');
  const [hatchery, setHatchery] = useState(hatcheries[0] ?? '');
  const [batch, setBatch] = useState('');
  const [weight, setWeight] = useState('');
  const [editing, setEditing] = useState<'hatchery' | 'batch' | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const n = parseNumber(count);
  const mg = parseNumber(weight);
  const validCount = Number.isInteger(n) && n >= 1 && n <= 10_000_000;
  const validWeight = !weight.trim() || (Number.isFinite(mg) && mg > 0 && mg <= 5000);
  const validHatchery = !hatchery.trim() || hatchery.trim().length >= 2;
  const ok = validCount && validWeight && validHatchery;
  const earliest = pond.lastClosedOn ? stepDay(pond.lastClosedOn, 1) : stepDay(day, -30);
  const label = pondTitle(pond.label);
  const title = 'شروع دوره، ' + label;
  const area = pond.areaM2 ?? null;
  const density = [
    validCount && area ? 'تراکم: ' + group(Math.round(n / area)) + ' در متر مربع' : 'تراکم: —',
    area ? 'مساحت ' + group(area) : 'مساحت ثبت نشده',
  ];
  const summary = [label, validCount ? group(n) + ' پست‌لارو' : '', dateLabel(stockedOn, true), hatchery.trim()].filter(Boolean).join(' | ');
  const note = (stockedOn === day ? 'از امروز' : 'از ' + dateLabel(stockedOn)) + ' این استخر فعال است و در اشتراک ماهانه حساب می‌شود.';
  async function save() {
    if (!ok || busy) return;
    setBusy(true);
    setError('');
    try {
      const op = createOp('pond_cycles', {
        pondId: pond.id,
        stockedOn,
        stockedCount: n,
        targetHarvestG: null,
        closedOn: null,
        hatchery: hatchery.trim() || null,
        batch: batch.trim() || null,
        initialWeightMg: weight.trim() ? mg : null,
      });
      await access.enqueue(op);
      onQueued({ pond: pond.id, kind: 'cycle', key: 'pond-op:' + access.user + ':' + access.farm + ':' + day + ':' + op.opId });
      onClose();
    } catch {
      setError('ذخیره شروع دوره ممکن نشد. دوباره تلاش کنید.');
      setConfirm(false);
    } finally {
      setBusy(false);
    }
  }
  const date = <DateField label="تاریخ ذخیره‌سازی" value={stockedOn} onChange={setStockedOn} earliest={earliest} latest={day} wide={wide}
    helper={wide ? (stockedOn === day ? 'امروز؛ روزهای آینده را نمی‌شود زد' : 'روزهای آینده را نمی‌شود زد') : undefined} />;
  const countField = (
    <NumberField label="تعداد پست‌لارو" labelNote={wide ? undefined : 'قطعه'} value={count} decimals={0} grouped big={false} desk={wide}
      autoFocus={wide} onChangeValue={setCount} helper={density.join(' | ')}
      error={count && !validCount ? 'تعداد باید عدد درست بین ۱ و ۱۰٬۰۰۰٬۰۰۰ باشد.' : undefined} />
  );
  const weightField = (
    <NumberField label="وزن اولیه" labelNote={wide ? undefined : 'میلی‌گرم'} value={weight} decimals={1} big={false} desk={wide}
      placeholder="اختیاری" onChangeValue={setWeight} helper={wide ? 'میلی‌گرم' : undefined}
      error={!validWeight ? 'وزن اولیه بیشتر از صفر و حداکثر ۵٬۰۰۰ میلی‌گرم است.' : undefined} />
  );
  const hatcheryChips = hatcheries.length > 0 && (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {hatcheries.map((h) => <Chip key={h} label={h} selected={h === hatchery.trim()} onPress={() => setHatchery(h)} />)}
    </View>
  );
  const submitLabel = wide && validCount ? 'شروع دوره با ' + group(n) + ' قطعه' : 'شروع دوره';
  const footer = wide ? (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      <Button size="desk" label={submitLabel} disabled={!ok || busy} loading={busy} onPress={() => void save()} />
      <Button size="desk" kind="secondary" label="انصراف" onPress={onClose} />
    </View>
  ) : (
    <Button full size="lg" label="شروع دوره" disabled={!ok || busy} onPress={() => setConfirm(true)} />
  );
  return (
    <Shell wide={wide} title={title} width={640} busy={busy} dirty={!!count.trim()} onClose={onClose} footer={footer}>
      {wide ? (
        <>
          {row(wide, <>{cell(wide, date)}{cell(wide, countField)}</>, 3)}
          {row(wide, <>
            {cell(wide, <TextField desk label="منبع لارو" value={hatchery} onChangeText={setHatchery} placeholder="نام و شهر"
              helper={hatcheries.length ? 'از فهرست هچری‌ها' : 'نام و شهر هچری'} error={!validHatchery ? 'دست‌کم دو حرف' : undefined} />)}
            {cell(wide, <TextField desk label="شماره بچ" value={batch} onChangeText={setBatch} placeholder="اختیاری" maxLength={40} />)}
            {cell(wide, weightField)}
          </>)}
          <View style={{ padding: 20, gap: 8, borderRadius: 18, backgroundColor: c.fill2 }}>
            <AzText variant="headline">خلاصه پیش از شروع</AzText>
            <AzText variant="subhead" color="text2">{summary}</AzText>
            <AzText variant="subhead" color="text2">{note}</AzText>
          </View>
          {!!error && <InlineWarning>{error}</InlineWarning>}
        </>
      ) : (
        <>
          {date}
          {countField}
          <ListGroup>
            <EditRow title="منبع لارو" value={hatchery.trim() || 'انتخاب'} open={editing === 'hatchery'}
              onToggle={() => setEditing(editing === 'hatchery' ? null : 'hatchery')}>
              {hatcheryChips}
              <TextField label="هچری تازه" value={hatchery} onChangeText={setHatchery} placeholder="نام و شهر، مثل تکثیر نمونه، بوشهر"
                error={!validHatchery ? 'دست‌کم دو حرف' : undefined} />
            </EditRow>
            <EditRow title="شماره بچ" value={batch.trim() || 'اختیاری'} open={editing === 'batch'}
              onToggle={() => setEditing(editing === 'batch' ? null : 'batch')}>
              <TextField label="شماره بچ" value={batch} onChangeText={setBatch} maxLength={40} />
            </EditRow>
          </ListGroup>
          {weightField}
          {!!error && <InlineWarning>{error}</InlineWarning>}
          <AlertDialog visible={confirm} title={title} message={summary + '\n' + note} onDismiss={() => setConfirm(false)}
            actions={[
              { label: 'شروع دوره', style: 'primary', onPress: () => void save() },
              { label: 'بازگشت', style: 'default', onPress: () => setConfirm(false) },
            ]} />
        </>
      )}
    </Shell>
  );
}

/** ک۹-۳ (phone) and ک۹-۶ (desktop): a partial or final harvest of the open cycle. */
export function Harvest({ pond, day, wide, access, onClose, onQueued }: {
  pond: DirectoryPond; day: string; wide: boolean; access: Access; onClose: () => void; onQueued: (q: Queued) => void;
}) {
  const [kind, setKind] = useState<'partial' | 'final'>('partial');
  const [mode, setMode] = useState<'weight' | 'count'>('weight');
  const [harvestDay, setHarvestDay] = useState(day);
  const [kg, setKg] = useState('');
  const [size, setSize] = useState('');
  const [buyer, setBuyer] = useState('');
  const [price, setPrice] = useState('');
  const [editing, setEditing] = useState<'buyer' | 'price' | null>(null);
  const [review, setReview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const weightKg = parseNumber(kg);
  const sizeN = parseNumber(size);
  const priceN = parseNumber(price);
  const validKg = Number.isFinite(weightKg) && weightKg > 0 && weightKg <= 200_000;
  const validSize = Number.isFinite(sizeN) && sizeN > 0 && sizeN <= (mode === 'weight' ? 80 : 100_000);
  const validPrice = !price.trim() || (Number.isFinite(priceN) && priceN > 0 && priceN <= 100_000_000);
  const ok = validKg && validSize && validPrice && !!pond.cycleId;
  const perKg = validSize ? (mode === 'weight' ? 1000 / sizeN : sizeN) : NaN;
  const avg = validSize ? (mode === 'weight' ? sizeN : 1000 / sizeN) : NaN;
  const pieces = validKg && validSize ? Math.round((Math.round(perKg) * weightKg) / 100) * 100 : NaN;
  const label = pondTitle(pond.label);
  const title = 'برداشت ' + label;
  const earliest = [pond.stockedOn ?? day, stepDay(day, -7)].sort().at(-1)!;
  const kindName = kind === 'final' ? 'برداشت نهایی' : 'برداشت جزئی';
  const sizeHelp = mode === 'weight'
    ? [validSize ? 'یعنی ' + group(Math.round(perKg)) + ' میگو در کیلو' : 'یعنی — میگو در کیلو', validKg && validSize ? 'حدود ' + group(pieces) + ' میگو' : '']
    : [validSize ? 'یعنی میانگین ' + decimal(avg) + ' گرم' : 'یعنی میانگین — گرم', validKg && validSize ? 'حدود ' + group(pieces) + ' میگو' : ''];
  const deskSizeHelp = mode === 'weight'
    ? ['گرم', validSize ? 'یعنی ' + group(Math.round(perKg)) + ' در کیلو' + (validKg ? '، حدود ' + group(pieces) + ' میگو' : '') : '']
    : ['قطعه', validSize ? 'یعنی میانگین ' + decimal(avg) + ' گرم' + (validKg ? '، حدود ' + group(pieces) + ' میگو' : '') : ''];
  const total = validKg && price.trim() && validPrice ? group(Math.round(weightKg * priceN)) + ' تومان' : '—';
  const facts = [validKg ? decimal(weightKg).replace(/٫۰$/, '') + ' کیلوگرم' : '', validSize ? decimal(avg) + ' گرم' : '', dateLabel(harvestDay, true)]
    .filter(Boolean).join(' | ');
  const note = kind === 'final'
    ? 'دوره ' + label + ' بسته می‌شود و استخر از دورهای امروز بیرون می‌رود.'
    : 'دوره باز می‌ماند. بعد از برداشت جزئی، بیومس تا بیومتری بعدی نشان داده نمی‌شود.';
  async function save() {
    if (!ok || busy) return;
    setBusy(true);
    setError('');
    try {
      const op = createOp('harvests', {
        pondId: pond.id,
        cycleId: pond.cycleId,
        localDate: harvestDay,
        kind,
        weightKg,
        ...(mode === 'weight' ? { avgWeightG: sizeN } : { countPerKg: sizeN }),
        buyer: buyer.trim() || null,
        pricePerKg: price.trim() ? priceN : null,
      });
      await access.enqueue(op);
      onQueued({ pond: pond.id, kind, key: 'pond-op:' + access.user + ':' + access.farm + ':' + harvestDay + ':' + op.opId });
      onClose();
    } catch (e) {
      setError(e instanceof Error && e.message === 'day_closed' ? 'این روز بسته شده است. تاریخ دیگری انتخاب کنید.' : 'ذخیره برداشت ممکن نشد. دوباره تلاش کنید.');
      setReview(false);
    } finally {
      setBusy(false);
    }
  }
  const kinds = <SegmentedControl desk={wide} value={kind} onChange={setKind} segments={[{ key: 'partial', label: 'جزئی' }, { key: 'final', label: 'نهایی' }]} />;
  const modes = <SegmentedControl desk={wide} value={mode} onChange={(m) => { setMode(m); setSize(''); }}
    segments={[{ key: 'weight', label: 'میانگین وزن، گرم' }, { key: 'count', label: 'تعداد در کیلو' }]} />;
  const date = <DateField label="تاریخ" value={harvestDay} onChange={setHarvestDay} earliest={earliest} latest={day} wide={wide} />;
  const kgField = (
    <NumberField label="وزن برداشت" labelNote={wide ? undefined : 'کیلوگرم'} helper={wide ? 'کیلوگرم' : undefined} value={kg} decimals={1} grouped
      big={false} desk={wide} autoFocus={wide} onChangeValue={setKg} error={kg && !validKg ? 'وزن بیشتر از صفر و حداکثر ۲۰۰٬۰۰۰ کیلوگرم است.' : undefined} />
  );
  const sizeField = (
    <NumberField label={mode === 'weight' ? 'میانگین وزن' : 'تعداد در کیلو'} labelNote={wide ? undefined : mode === 'weight' ? 'گرم' : 'قطعه'}
      value={size} decimals={mode === 'weight' ? 1 : 0} big={false} desk={wide} onChangeValue={setSize}
      helper={(wide ? deskSizeHelp : sizeHelp).filter(Boolean).join(' | ')}
      error={size && !validSize ? (mode === 'weight' ? 'میانگین وزن بیشتر از صفر و حداکثر ۸۰ گرم است.' : 'تعداد در کیلو بیشتر از صفر است.') : undefined} />
  );
  const priceField = (
    <NumberField label="قیمت هر کیلو" labelNote={wide ? undefined : 'تومان'} helper={wide ? 'تومان' : undefined} placeholder="اختیاری"
      value={price} decimals={0} grouped big={false} desk={wide} onChangeValue={setPrice} error={!validPrice ? 'قیمت درست نیست.' : undefined} />
  );
  const footer = wide ? (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      <Button size="desk" kind={kind === 'final' ? 'destructive' : 'primary'} disabled={!ok || busy} loading={busy} onPress={() => void save()}
        label={kind === 'final' ? 'ثبت برداشت نهایی و بستن دوره' : 'ثبت برداشت جزئی' + (validKg ? ' | ' + decimal(weightKg).replace(/٫۰$/, '') + ' کیلوگرم' : '')} />
      <Button size="desk" kind="secondary" label="انصراف" onPress={onClose} />
    </View>
  ) : (
    <Button full size="lg" label={'بازبینی ' + kindName} disabled={!ok || busy} onPress={() => setReview(true)} />
  );
  return (
    <Shell wide={wide} title={title} width={720} busy={busy} dirty={!!kg.trim() || !!size.trim()} onClose={onClose} footer={footer}>
      {wide ? (
        <>
          <View style={{ flexDirection: 'row', gap: 12, flexWrap: 'wrap' }}><View style={{ width: 124 }}>{kinds}</View><View style={{ width: 256 }}>{modes}</View></View>
          {row(wide, <>{cell(wide, date)}{cell(wide, kgField)}{cell(wide, sizeField)}</>, 3)}
          {row(wide, <>
            {cell(wide, <TextField desk label="خریدار" value={buyer} onChangeText={setBuyer} placeholder="اختیاری" maxLength={80} />)}
            {cell(wide, priceField)}
            {cell(wide, <TextField desk readOnly label="جمع فروش" value={total} helper={total === '—' ? 'با وارد کردن قیمت' : undefined} />)}
          </>)}
          <AzText variant="footnote" color="text2">{note}</AzText>
          {!!error && <InlineWarning>{error}</InlineWarning>}
        </>
      ) : (
        <>
          {kinds}
          {date}
          {kgField}
          {modes}
          {sizeField}
          <ListGroup>
            <EditRow title="خریدار" value={buyer.trim() || 'اختیاری'} open={editing === 'buyer'} onToggle={() => setEditing(editing === 'buyer' ? null : 'buyer')}>
              <TextField label="خریدار" value={buyer} onChangeText={setBuyer} maxLength={80} />
            </EditRow>
            <EditRow title="قیمت هر کیلو" value={price.trim() && validPrice ? group(priceN) + ' تومان' : 'اختیاری'} open={editing === 'price'}
              onToggle={() => setEditing(editing === 'price' ? null : 'price')}>
              {priceField}
            </EditRow>
          </ListGroup>
          {!!error && <InlineWarning>{error}</InlineWarning>}
          <AlertDialog visible={review} title={kindName + ' ' + label} message={facts + '\n' + note} onDismiss={() => setReview(false)}
            actions={[
              { label: kind === 'final' ? 'ثبت و بستن دوره' : 'ثبت برداشت جزئی', style: kind === 'final' ? 'destructivePrimary' : 'primary', onPress: () => void save() },
              { label: 'بازگشت', style: 'default', onPress: () => setReview(false) },
            ]} />
        </>
      )}
    </Shell>
  );
}

/** ک۹-۴: after a partial harvest, until a newer biometry, biomass and FCR are not shown. */
export const harvestStale = (pond: DirectoryPond) =>
  pond.harvest?.kind === 'partial' && (!pond.sample || pond.sample.day <= pond.harvest.day);

export function StaleBanner({ onBiometry }: { onBiometry?: () => void }) {
  return (
    <Banner kind="info" title="برای عددهای دقیق، بیومتری تازه کنید"
      actions={onBiometry ? <Button kind="secondary" size="sm" label="بیومتری" onPress={onBiometry} /> : undefined}>
      بعد از برداشت جزئی، بیومس و ضریب تبدیل تا بیومتری بعدی نشان داده نمی‌شوند.
    </Banner>
  );
}
