import { type ComponentRef, type ReactNode, useEffect, useRef, useState } from 'react';
import { TextInput, View } from 'react-native';
import { FormPageModal } from '@/utils/form-page-modal';
import {
  AzText,
  Button,
  Card,
  faDigits,
  formatNumber,
  InlineWarning,
  ListGroup,
  ListRow,
  MotionModal,
  NumberField,
  parseNumber,
  SectionHeader,
  Screen,
  TopBar,
  BackButton,
  useAz,
} from '@abziyar/ui';
import type { OpResult, SyncOp } from '@abziyar/sync';
import { createOp } from '@/sync/record';
import { keys, read } from './storage';
import type { DirectoryPond } from './model';

type Props = {
  pond: DirectoryPond;
  day: string;
  wide: boolean;
  user: string;
  farm: string;
  canRecord: boolean;
  enqueue: (op: SyncOp) => Promise<void>;
  /** Controlled by a «ثبت تازه» tile (frame پ-۴): only the form is rendered, opened by the parent. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Controlled mode draws the cycle tiles with the latest sample, this device's queued one included. */
  renderSummary?: (sample: { day: string; weight: number } | null) => ReactNode;
};
type Local = { op: SyncOp; result?: OpResult };

export function PondBiometry({ pond, day, wide, user, farm, canRecord, enqueue, open, onOpenChange, renderSummary }: Props) {
  const { c } = useAz();
  const [ownForm, setOwnForm] = useState(false);
  const controlled = open !== undefined;
  const form = controlled ? open : ownForm;
  const setForm = onOpenChange ?? setOwnForm;
  const [sampleCount, setCount] = useState('');
  const [sampleGrams, setGrams] = useState('');
  const [warning, setWarning] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [local, setLocal] = useState<Local | null>(null);
  const guard = useRef(false);
  const weightInput = useRef<ComponentRef<typeof TextInput>>(null);
  useEffect(() => {
    let active = true;
    async function load() {
      const list = await keys('pond-op:' + user + ':' + farm + ':' + day + ':');
      for (const key of list) {
        const r = await read<Local>(key);
        if (r?.op.entity === 'biometries' && r.op.kind === 'create' && r.op.data.cycleId === pond.cycleId) {
          if (active) setLocal(r);
          return;
        }
      }
      if (active) setLocal(null);
    }
    const run = () =>
      void load().catch(() => {
        if (active) setError('خواندن زیست‌سنجی این دستگاه ممکن نشد.');
      });
    run();
    const timer = setInterval(run, 10000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [day, farm, user, pond.cycleId]);
  const n = parseNumber(sampleCount),
    grams = parseNumber(sampleGrams),
    avg = grams / n;
  const valid =
    Number.isInteger(n) &&
    n > 0 &&
    n <= 2000 &&
    Number.isFinite(avg) &&
    avg >= 0.001 &&
    avg <= 80 &&
    grams > 0;
  const prev = pond.sample;
  const elapsed = prev ? (Date.parse(day) - Date.parse(prev.day)) / 86400000 : 0;
  const growth = valid && prev && elapsed > 0 ? ((avg - prev.weight) * 7) / elapsed : null;
  const unusual = valid && prev && (avg < prev.weight || (growth != null && growth > 5));
  const previousLabel = prev
    ? 'آخرین زیست‌سنجی: ' + formatNumber(prev.weight) + ' گرم، ' + formatNumber(elapsed) + ' روز پیش'
    : undefined;
  const rejected = local?.result && local.result.status !== 'applied';
  const stored = local && !rejected && local.op.kind === 'create' ? local.op.data : null;
  const latest = stored ? Number(stored.avgWeightG) : prev?.weight;
  const latestDay = stored ? day : prev?.day;
  const dayTaken = !!stored || prev?.day === day;
  const input = (count: boolean, v: string) => {
    if (count) setCount(v);
    else setGrams(v);
    setWarning(false);
  };
  async function save() {
    if (!pond.cycleId || !valid || guard.current || !canRecord || dayTaken) return;
    if (unusual && !warning) {
      setWarning(true);
      return;
    }
    guard.current = true;
    setBusy(true);
    try {
      const op = createOp('biometries', {
        pondId: pond.id,
        cycleId: pond.cycleId,
        localDate: day,
        sampleCount: n,
        avgWeightG: avg,
      });
      await enqueue(op);
      setLocal({ op });
      setForm(false);
      setError('');
    } catch {
      setError('ذخیره زیست‌سنجی ممکن نشد. دوباره تلاش کنید.');
    } finally {
      guard.current = false;
      setBusy(false);
    }
  }
  const title = 'زیست‌سنجی استخر ' + faDigits(pond.label);
  const dismiss = () => {
    if (!guard.current) setForm(false);
  };
  const submitButton = (
    <Button
      full={!wide}
      size={wide ? 'desk' : 'lg'}
      disabled={!valid || busy}
      loading={busy}
      label={
        warning
          ? 'درست است'
          : valid
            ? 'ثبت ' + formatNumber(n) + ' نمونه | ' + formatNumber(avg, { decimals: 1 }) + ' گرم'
            : 'ثبت زیست‌سنجی'
      }
      onPress={() => void save()}
    />
  );
  const caption = (
    <AzText variant="footnote" color="text2" align={wide ? undefined : 'center'}>
      بعد از ثبت، فقط صاحب مزرعه می‌تواند اصلاح کند.
    </AzText>
  );
  const panel = (
    <View
      style={{
        backgroundColor: wide ? c.surface : undefined,
        borderRadius: wide ? 22 : 0,
        padding: wide ? 20 : 0,
        gap: 16,
      }}
    >
      {wide && <AzText variant="title2">{title}</AzText>}
      <View style={{ flexDirection: wide ? 'row' : 'column', gap: wide ? 12 : 16 }}>
        <View style={wide ? { flex: 1, minWidth: 0 } : undefined}>
          <NumberField
            label="تعداد نمونه"
            unit="عدد"
            autoFocus
            validateInteger
            unitInLabel
            desk={wide}
            returnKeyType="next"
            onSubmitEditing={() => weightInput.current?.focus()}
            decimals={0}
            value={sampleCount}
            onChangeValue={(v) => input(true, v)}
            helper="معمول ۳۰ تا ۱۰۰"
            big={!wide}
          />
        </View>
        <View style={wide ? { flex: 1, minWidth: 0 } : undefined}>
          <NumberField
            label="وزن کل نمونه‌ها"
            unit="گرم"
            unitInLabel
            desk={wide}
            inputRef={weightInput}
            onSubmitEditing={() => void save()}
            value={sampleGrams}
            onChangeValue={(v) => input(false, v)}
            big={!wide}
          />
        </View>
      </View>
      {n > 0 && n < 20 && <InlineWarning>نمونه کم است.</InlineWarning>}
      <Card>
        {[
          ['میانگین وزن', valid ? formatNumber(avg, { decimals: 1 }) + ' گرم' : '—'],
          ['رشد هفتگی', growth == null ? '—' : formatNumber(growth, { decimals: 1 }) + ' گرم'],
        ].map(([label, value]) => (
          <View
            key={label}
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
          >
            <AzText variant="subhead">{label}</AzText>
            <AzText variant="headline">{value}</AzText>
          </View>
        ))}
        {previousLabel && (
          <AzText variant="footnote" color="text2">
            {previousLabel}
          </AzText>
        )}
      </Card>
      {warning && <InlineWarning>وزن با زیست‌سنجی قبلی فرق دارد. درست است؟</InlineWarning>}
      {!!error && <InlineWarning>{error}</InlineWarning>}
      {wide && (
        <>
          {caption}
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {submitButton}
            <Button kind="secondary" size="desk" disabled={busy} label="انصراف" onPress={dismiss} />
          </View>
        </>
      )}
    </View>
  );
  return (
    <>
      {!controlled && <>
      <SectionHeader title="وضعیت دوره" />
      <ListGroup>
        <ListRow
          title="میانگین وزن"
          value={latest == null ? 'زیست‌سنجی ثبت نشده' : formatNumber(latest, { decimals: 1 }) + ' گرم'}
          subtitle={
            latestDay
              ? 'زیست‌سنجی ' +
                (latestDay === day
                  ? 'امروز'
                  : formatNumber((Date.parse(day) - Date.parse(latestDay)) / 86400000) + ' روز پیش')
              : undefined
          }
        />
      </ListGroup>
      </>}
      {controlled && renderSummary?.(latest != null && latestDay ? { day: latestDay, weight: latest } : null)}
      {!!rejected && (
        <InlineWarning>سرور این زیست‌سنجی را نپذیرفت. ثبت‌های امروز را بررسی کنید.</InlineWarning>
      )}
      {!!error && !form && <InlineWarning>{error}</InlineWarning>}
      {!controlled && canRecord && !dayTaken && (
        <Button
          size={wide ? 'desk' : 'md'}
          label="زیست‌سنجی"
          onPress={() => {
            setForm(true);
            setWarning(false);
          }}
        />
      )}
      {wide ? (
        <MotionModal visible={form && (!controlled || (canRecord && !dayTaken))} maxWidth={560} onClose={dismiss} keepOpen={!!(sampleCount.trim() || sampleGrams.trim())}>
          {panel}
        </MotionModal>
      ) : (
        <FormPageModal visible={form && (!controlled || (canRecord && !dayTaken))} screen="biometry" onClose={dismiss}>
          <Screen
            top={<TopBar title={title} start={<BackButton label="انصراف" onPress={dismiss} />} />}
            footer={
              // Board `.p-cta`: the note (`.cta-sub`) above the button, 6 apart.
              <View style={{ gap: 6 }}>
                {caption}
                {submitButton}
              </View>
            }
            bottomSpace={16}
          >
            {panel}
          </Screen>
        </FormPageModal>
      )}
    </>
  );
}
