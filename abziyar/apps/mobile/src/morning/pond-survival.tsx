import { type ComponentRef, useEffect, useRef, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { radius, size } from '@abziyar/tokens/typed';
import { FormPageModal } from '@/utils/form-page-modal';
import {
  AzText,
  Collapsible,
  FieldFrame,
  GlassButton,
  Button,
  faDigits,
  formatNumber,
  InlineWarning,
  ListGroup,
  ListRow,
  MotionModal,
  NumberField,
  parseNumber,
  ring,
  Screen,
  SegmentedControl,
  StatTile,
  TopBar,
  useAz,
} from '@abziyar/ui';
import { survivalMethods, type OpResult, type SurvivalMethod, type SyncOp } from '@abziyar/sync';
import { createOp } from '@/sync/record';
import type { DirectoryPond } from './model';
import { keys, read } from './storage';
import { harvestStale } from './cycle-forms';

export const survivalMethodName = {
  cast_net: 'تور پرتابی',
  harvest_count: 'شمارش برداشت',
  estimate: 'تخمین',
};
const methods = survivalMethods.map((key) => ({ key, label: survivalMethodName[key] }));
const dateLabel = (day: string, year = false) =>
  new Intl.DateTimeFormat('fa-IR', {
    day: 'numeric',
    month: 'long',
    ...(year && { year: 'numeric' }),
    timeZone: 'UTC',
  }).format(new Date(day));
type Stored = { op: SyncOp; result?: OpResult };
type Access = { user: string; farm: string; canRecord: boolean; enqueue: (op: SyncOp) => Promise<void> };

export function PondSurvival({
  pond,
  day,
  wide,
  access,
  summary = false,
  open: openProp,
  onOpenChange,
}: {
  pond: DirectoryPond;
  day: string;
  wide: boolean;
  access?: Access;
  summary?: boolean;
  /** Controlled by the «بازماندگی» tile (frame پ-۴); the parent remounts it with a new key to start fresh. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const { c, shadow } = useAz();
  const [ownOpen, setOwnOpen] = useState(false);
  const controlled = openProp !== undefined;
  const open = controlled ? openProp : ownOpen;
  const setOpen = onOpenChange ?? setOwnOpen;
  const [recordDay, setRecordDay] = useState(day);
  const [editingDay, setEditingDay] = useState(false);
  const [value, setValue] = useState('');
  const [method, setMethod] = useState<SurvivalMethod>('cast_net');
  const [warning, setWarning] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [local, setLocal] = useState<Stored | null>(null);
  const submitting = useRef(false);
  const receiptKey = useRef<string | null>(null);
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const scope = access && ['pond-op', access.user, access.farm, ''].join(':');
  useEffect(() => {
    let active = true;
    let initialized = false;
    let loading = false;
    receiptKey.current = null;
    async function refresh() {
      if (!scope || loading) return;
      loading = true;
      try {
        if (!initialized) {
          // Both storage adapters return newest dates first; keep only the matching operation for polling.
          for (const key of (await keys(scope)).sort().reverse()) {
            const r = await read<Stored>(key);
            if (!active || receiptKey.current) break;
            if (
              r?.op.kind === 'create' &&
              r.op.entity === 'survival_estimates' &&
              r.op.data.cycleId === pond.cycleId
            ) {
              receiptKey.current = key;
              break;
            }
          }
          initialized = true;
        }
        const key = receiptKey.current;
        const current = key ? await read<Stored>(key) : null;
        if (active && key === receiptKey.current) setLocal(current);
      } finally {
        loading = false;
      }
    }
    const run = () =>
      void refresh().catch(() => {
        if (active) setError('خواندن برآورد این دستگاه ممکن نشد.');
      });
    run();
    const timer = setInterval(run, 5000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [scope, pond.cycleId]);
  const percent = parseNumber(value);
  const valid = Number.isFinite(percent) && percent > 0 && percent <= 100;
  const previous = pond.survival;
  const declined = local?.result && local.result.status !== 'applied';
  const localEntry = local?.op.kind === 'create' && !declined ? local.op.data : null;
  const estimate =
    !localEntry || (previous && previous.day >= String(localEntry.localDate))
      ? previous
      : {
          day: String(localEntry.localDate),
          percent: Number(localEntry.survivalPct),
          method: localEntry.method as SurvivalMethod | null,
        };
  const taken = estimate?.day === day;
  const unusual = valid && estimate && (percent > estimate.percent || estimate.percent - percent > 15);
  const stepDay = (date: string, step: number) =>
    new Date(Date.parse(date) + step * 86400000).toISOString().slice(0, 10);
  const earliest = [pond.stockedOn ?? day, estimate ? stepDay(estimate.day, 1) : ''].sort().at(-1)!;

  const title = 'بازماندگی استخر ' + faDigits(pond.label);
  const cancel = () => {
    if (!submitting.current) setOpen(false);
  };
  async function save(confirmed = false) {
    if (
      !access?.canRecord ||
      !pond.cycleId ||
      !valid ||
      taken ||
      recordDay < earliest ||
      recordDay > day ||
      submitting.current
    )
      return;
    if (unusual && !confirmed) {
      setWarning(true);
      return;
    }
    submitting.current = true;
    setBusy(true);
    try {
      const op = createOp('survival_estimates', {
        pondId: pond.id,
        cycleId: pond.cycleId,
        localDate: recordDay,
        survivalPct: percent,
        method,
      });
      await access.enqueue(op);
      receiptKey.current = scope + recordDay + ':' + op.opId;
      setLocal({ op });
      setOpen(false);
      setError('');
    } catch {
      setError('ذخیره برآورد ممکن نشد. دوباره تلاش کنید.');
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }
  const previousLabel =
    estimate && 'آخرین برآورد: ' + formatNumber(estimate.percent) + '، ' + dateLabel(estimate.day);
  const field = (
    <NumberField
      label="درصد زنده"
      labelNote={wide ? undefined : 'درصد از ذخیره‌سازی'}
      autoFocus
      inputRef={input}
      value={value}
      onChangeValue={(v) => {
        setValue(v);
        setWarning(false);
      }}
      big={false}
      desk={wide}
      helper={
        wide ? ['از ذخیره‌سازی', ...(previousLabel ? [previousLabel] : [])] : previousLabel || undefined
      }
      error={value && !valid ? 'درصد باید بیشتر از صفر و حداکثر ۱۰۰ باشد.' : undefined}
      ask={
        warning
          ? {
              question: 'این درصد با برآورد قبلی تفاوت دارد. درست است؟',
              onConfirm: () => void save(true),
              onFix: () => {
                setWarning(false);
                input.current?.focus();
              },
            }
          : undefined
      }
    />
  );
  const control = (
    <View style={{ gap: wide ? 8 : 14 }}>
      <AzText variant="headline">روش</AzText>
      <SegmentedControl segments={methods} value={method} onChange={setMethod} desk={wide} />
    </View>
  );
  const date = (
    <View>
      {wide ? (
        // Desktop board ک۱۰-۳: the date is a field beside «درصد زنده», same label line and 36 height.
        <FieldFrame desk label="تاریخ">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={'تاریخ، ' + dateLabel(recordDay, true)}
            onPress={() => setEditingDay(!editingDay)}
            style={{
              height: size.dField,
              borderRadius: radius.dField,
              backgroundColor: c.control,
              boxShadow: ring(1, c.controlLine),
              paddingHorizontal: 12,
              justifyContent: 'center',
              outlineColor: c.focus,
            }}
          >
            <AzText variant="dBody">{dateLabel(recordDay, true)}</AzText>
          </Pressable>
        </FieldFrame>
      ) : (
        <ListGroup>
          <ListRow
            title="تاریخ"
            value={dateLabel(recordDay, true)}
            onPress={() => setEditingDay(!editingDay)}
          />
        </ListGroup>
      )}
      <Collapsible open={editingDay} space={8} overlay={wide}>
        <View
          style={[
            { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
            // Desktop: a small popover over the form, so the dialog keeps its height while the date is edited.
            wide && { flexWrap: 'nowrap', padding: 8, borderRadius: radius.dField + 4, backgroundColor: c.raised, boxShadow: shadow['2'] },
          ]}
        >
          <Button
            kind="secondary"
            size="sm"
            label="روز قبل"
            disabled={recordDay <= earliest}
            onPress={() => setRecordDay(stepDay(recordDay, -1))}
          />
          <Button
            kind="secondary"
            size="sm"
            label="روز بعد"
            disabled={recordDay >= day}
            onPress={() => setRecordDay(stepDay(recordDay, 1))}
          />
          <Button kind="plain" size="sm" label="تأیید تاریخ" onPress={() => setEditingDay(false)} />
        </View>
      </Collapsible>
    </View>
  );
  const submit = (
    <Button
      full={!wide}
      size={wide ? 'desk' : 'lg'}
      label={valid ? 'ثبت بازماندگی ' + formatNumber(percent) + '٪' : 'ثبت برآورد'}
      disabled={!valid || busy || warning || taken}
      loading={busy}
      onPress={() => void save()}
    />
  );
  const caption = (
    <AzText variant="footnote" color="text2" align={wide ? undefined : 'center'}>
      بعد از ثبت، فقط صاحب مزرعه می‌تواند اصلاح کند
    </AzText>
  );
  const reason = !estimate
    ? 'برآورد بازماندگی ثبت نشده'
    : !pond.sample
      ? 'زیست‌سنجی ثبت نشده'
      : 'اطلاعات برداشت و انتقال دوره کامل نیست';
  return (
    <>
      {summary ? (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <StatTile
            label="میانگین وزن"
            value={pond.sample ? formatNumber(pond.sample.weight, { decimals: 1 }) + ' گرم' : 'قابل محاسبه نیست'}
            unavailable={!pond.sample}
            sub={
              pond.sample && harvestStale(pond)
                ? 'پیش از برداشت'
                : pond.sample
                ? 'زیست‌سنجی ' +
                  (pond.sample.day === day
                    ? 'امروز'
                    : formatNumber((Date.parse(day) - Date.parse(pond.sample.day)) / 86400000) + ' روز پیش')
                : 'زیست‌سنجی ثبت نشده'
            }
          />
          {harvestStale(pond) ? (
            <StatTile label="زی‌توده" value="نیاز به زیست‌سنجی تازه" unavailable />
          ) : (
            <StatTile label="زی‌توده" value="قابل محاسبه نیست" sub={reason} unavailable />
          )}
        </View>
      ) : (
        <StatTile label="زی‌توده" value="قابل محاسبه نیست" sub={reason} unavailable desk={wide} />
      )}
      {estimate && (
        <AzText variant="footnote" color="text2">
          {'بازماندگی ' +
            formatNumber(estimate.percent) +
            '٪ | ' +
            dateLabel(estimate.day) +
            (estimate.method ? ' | ' + survivalMethodName[estimate.method] : '')}
        </AzText>
      )}
      {localEntry && !local?.result && (
        <AzText variant="footnote" color="text2">
          در صف ارسال
        </AzText>
      )}
      {declined && <InlineWarning>سرور این برآورد را نپذیرفت. ثبت‌های امروز را بررسی کنید.</InlineWarning>}
      {!!error && !open && <InlineWarning>{error}</InlineWarning>}
      {!controlled && access?.canRecord && !taken && (
        <Button
          full={!wide}
          kind="secondary"
          size={wide ? 'desk' : 'md'}
          label="ثبت برآورد بازماندگی"
          onPress={() => {
            setRecordDay(day);
            setEditingDay(false);
            setValue('');
            setMethod('cast_net');
            setWarning(false);
            setError('');
            setOpen(true);
          }}
        />
      )}
      {open && (!controlled || (!!access?.canRecord && !taken)) &&
        (wide ? (
          <MotionModal visible maxWidth={560} onClose={cancel} keepOpen={value.trim() !== ''}>
            <View style={{ gap: 16, padding: 20, borderRadius: 22, backgroundColor: c.surface }}>
              <AzText variant="title2">{'برآورد ' + title}</AzText>
              <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12, zIndex: 2 }}>
                <View style={{ flex: 1 }}>{field}</View>
                <View style={{ flex: 1 }}>{date}</View>
              </View>
              {control}
              {caption}
              {!!error && <InlineWarning>{error}</InlineWarning>}
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {submit}
                <Button label="انصراف" kind="secondary" size="desk" onPress={cancel} />
              </View>
            </View>
          </MotionModal>
        ) : (
          <FormPageModal visible={true} screen="pond-survival" onClose={cancel}>
            <Screen
              top={<TopBar title={title} start={<GlassButton label="انصراف" showLabel onPress={cancel} />} />}
              footer={
                <View style={{ gap: 6 }}>
                  {caption}
                  {submit}
                </View>
              }
              contentStyle={{ gap: 14 }}
            >
              {field}
              {control}
              {date}
              {!!error && <InlineWarning>{error}</InlineWarning>}
            </Screen>
          </FormPageModal>
        ))}
    </>
  );
}
