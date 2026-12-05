import { useEffect, useRef, useState } from 'react';
import { Modal, View } from 'react-native';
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
  useReducedMotion,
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
};
type Local = { op: SyncOp; result?: OpResult };

export function PondBiometry({ pond, day, wide, user, farm, canRecord, enqueue }: Props) {
  const { c } = useAz();
  const reduced = useReducedMotion();
  const [form, setForm] = useState(false);
  const [sampleCount, setCount] = useState('');
  const [sampleGrams, setGrams] = useState('');
  const [warning, setWarning] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [local, setLocal] = useState<Local | null>(null);
  const guard = useRef(false);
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
      <View style={{ flexDirection: wide ? 'row' : 'column', gap: 12 }}>
        <View style={{ flexGrow: 1 }}>
          <NumberField
            label="تعداد نمونه"
            unit="عدد"
            decimals={0}
            value={sampleCount}
            onChangeValue={(v) => input(true, v)}
            helper="معمول ۳۰ تا ۱۰۰"
            big={!wide}
          />
        </View>
        <View style={{ flexGrow: 1 }}>
          <NumberField
            label="وزن کل نمونه‌ها"
            unit="گرم"
            value={sampleGrams}
            onChangeValue={(v) => input(false, v)}
            big={!wide}
          />
        </View>
      </View>
      {n > 0 && n < 20 && <InlineWarning>نمونه کم است.</InlineWarning>}
      <Card>
        <ListGroup>
          <ListRow title="میانگین وزن" value={valid ? formatNumber(avg, { decimals: 1 }) + ' گرم' : '—'} />
          <ListRow
            title="رشد هفتگی"
            value={growth == null ? '—' : formatNumber(growth, { decimals: 1 }) + ' گرم'}
          />
        </ListGroup>
        {previousLabel && (
          <AzText variant="footnote" color="text2">
            {previousLabel}
          </AzText>
        )}
      </Card>
      {warning && <InlineWarning>وزن با زیست‌سنجی قبلی فرق دارد. درست است؟</InlineWarning>}
      {!!error && <InlineWarning>{error}</InlineWarning>}
      <AzText variant="footnote" color="text2">
        بعد از ثبت، فقط صاحب مزرعه می‌تواند اصلاح کند.
      </AzText>
      <Button
        full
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
      {wide && <Button kind="plain" disabled={busy} label="انصراف" onPress={dismiss} />}
    </View>
  );
  return (
    <>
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
      {!!rejected && (
        <InlineWarning>سرور این زیست‌سنجی را نپذیرفت. ثبت‌های امروز را بررسی کنید.</InlineWarning>
      )}
      {!!error && !form && <InlineWarning>{error}</InlineWarning>}
      {canRecord && !dayTaken && (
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
        <MotionModal visible={form} maxWidth={520} onClose={dismiss}>
          {panel}
        </MotionModal>
      ) : (
        <Modal visible={form} animationType={reduced ? 'none' : 'fade'} onRequestClose={dismiss}>
          <Screen
            top={<TopBar title={title} start={<BackButton label="انصراف" onPress={dismiss} />} />}
            bottomSpace={16}
          >
            {panel}
          </Screen>
        </Modal>
      )}
    </>
  );
}
