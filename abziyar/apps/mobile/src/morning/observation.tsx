import { useRef, useState, type ComponentRef } from 'react';
import { TextInput, useWindowDimensions, View } from 'react-native';
import {
  AlertDialog,
  AzText,
  Button,
  Chip,
  formatNumber,
  faDigits,
  InlineWarning,
  MotionModal,
  NumberField,
  parseNumber,
  Sheet,
  useAz, DESKTOP_MIN
} from '@abziyar/ui';
import { ClockIcon } from 'phosphor-react-native';
import type { DayPond, DayReport, SyncOp } from '@abziyar/sync';
import { farmClock, measuredAt } from './model';
import { TimeWheel } from './time-wheel';
import { newId } from './use-round';

type Props = {
  kind: 'mortality' | 'exchange';
  pond: DayPond;
  report: DayReport;
  onSave: (op: SyncOp) => Promise<void>;
  onClose: () => void;
};

export function PondObservation({ kind, pond, report, onSave, onClose }: Props) {
  const loss = kind === 'mortality';
  const wide = useWindowDimensions().width >= DESKTOP_MIN;
  const { c, shadow } = useAz();
  const [value, setValue] = useState('');
  const [time, setTime] = useState<string | null>(null);
  const [timeEdit, setTimeEdit] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const lock = useRef(false);
  const number = parseNumber(value);
  // Losses are weighed in kg (Mahdi, 2026-12-09): they come off the pond's biomass.
  const max = loss ? 100_000 : 100;
  const valid =
    Number.isFinite(number) && number >= 0 && number <= max;
  const unusual = loss
    ? report.mortalityThreshold != null && number + (pond.mortality ?? 0) > report.mortalityThreshold
    : number > 50;
  const name = loss ? 'تلفات' : 'تعویض آب';
  const title = name + ' استخر ' + faDigits(pond.label);
  const now = () => farmClock(report.timeZone).time;
  const kg = (v: number) => formatNumber(v, { decimals: Number.isInteger(v) ? 0 : 1 }) + ' کیلو';
  const total = 'امروز تا الان: ' + kg(pond.mortality ?? 0);
  const history = loss
    ? [
        pond.previousLoss == null ? 'قبلی ندارد' : 'دیروز: ' + kg(pond.previousLoss),
        report.mortalityThreshold != null ? 'حد هشدار روزانه ' + kg(report.mortalityThreshold) : '',
        wide && total,
      ]
    : [
        pond.previousExchange != null ? 'آخرین بار: ' + formatNumber(pond.previousExchange) : '',
        'ناممکن بالای ۱۰۰',
      ];
  const unit = loss ? ' کیلو تلفات' : '٪ تعویض آب';
  const caption = 'بعد از ثبت، فقط صاحب مزرعه می‌تواند اصلاح کند';
  const cancel = () => {
    if (!lock.current) onClose();
  };
  const correct = () => {
    setAsking(false);
    requestAnimationFrame(() => input.current?.focus());
  };
  async function save(consent = false) {
    if (!valid || lock.current) return;
    const at = measuredAt(report.day, time ?? now(), report.timeZone);
    if (!at) {
      setError('ساعت را درست کنید؛ نمی‌شود بعد از الان باشد.');
      return;
    }
    if (unusual && !consent) {
      setAsking(true);
      return;
    }
    lock.current = true;
    setBusy(true);
    try {
      await onSave({
        kind: 'create',
        entity: loss ? 'mortalities' : 'water_exchanges',
        opId: newId(),
        recordId: newId(),
        occurredAt: at,
        data: {
          pondId: pond.id,
          cycleId: pond.cycleId,
          localDate: report.day,
          ...(loss ? { weightKg: number } : { percent: number }),
        },
      });
      onClose();
    } catch {
      setAsking(false);
      setError('ثبت نشد. شاید روز بسته شده یا حافظهٔ گوشی پر است. دوباره امتحان کنید.');
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  const submit = (
    <Button
      label={valid ? 'ثبت ' + formatNumber(number) + unit : 'ثبت ' + name}
      full={!wide}
      size={wide ? 'desk' : 'lg'}
      disabled={!valid || busy}
      loading={busy}
      onPress={() => void save()}
    />
  );
  const content = (
    <>
      <NumberField
        autoFocus
        inputRef={input}
        label={loss ? 'وزن میگوی مرده' : 'مقدار تعویض'}
        unit={loss ? 'کیلوگرم' : 'درصد حجم استخر'}
        big={!wide}
        unitInLabel
        desk={wide}
        value={value}
        decimals={1}
        onChangeValue={setValue}
        onSubmitEditing={() => void save()}
        helper={wide ? history.filter(Boolean).join(' | ') : history.filter((line): line is string => !!line)}
        error={value && !valid ? 'عدد باید بین ۰ و ' + faDigits(max) + ' باشد.' : undefined}
      />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Chip
          label={faDigits(time ?? now()) + (time == null ? '، الان' : '')}
          icon={ClockIcon}
          onPress={() => setTimeEdit(time ?? now())}
        />
        {loss && !wide && (
          <AzText variant="footnote" color="text2">
            {total}
          </AzText>
        )}
      </View>
      {!!error && <InlineWarning>{error}</InlineWarning>}
      <View style={{ flexGrow: 1 }} />
      {wide ? (
        <>
          <AzText variant="footnote" color="text2">
            {caption}
          </AzText>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {submit}
            <Button label="انصراف" kind="secondary" size="desk" onPress={cancel} />
          </View>
        </>
      ) : (
        // Board ک۴-۱ `.p-cta`: the note above the button, 6 apart.
        <View style={{ gap: 6 }}>
          <AzText variant="footnote" color="text2" align="center">
            {caption}
          </AzText>
          {submit}
        </View>
      )}
    </>
  );
  const showForm = !asking && timeEdit == null;
  return (
    <>
      {wide ? (
        <MotionModal visible={showForm} maxWidth={520} onClose={cancel} keepOpen={value.trim() !== ''}>
          <View
            style={{
              backgroundColor: c.raised,
              borderRadius: 22,
              padding: 24,
              gap: 16,
              boxShadow: shadow['3'],
            }}
          >
            <AzText variant="dTitle2">{title}</AzText>
            {content}
          </View>
        </MotionModal>
      ) : (
        <Sheet
          visible={showForm}
          title={title}
          cancelLabel="انصراف"
          height={loss ? 400 : 380}
          onClose={cancel}
          keepOpen={value.trim() !== ''}
        >
          {content}
        </Sheet>
      )}
      <Sheet
        visible={timeEdit != null}
        title="ساعت ثبت"
        cancelLabel="انصراف"
        doneLabel="تأیید"
        onClose={() => setTimeEdit(null)}
        doneDisabled={!timeEdit || !measuredAt(report.day, timeEdit, report.timeZone)}
        onDone={() => {
          setTime(timeEdit);
          setTimeEdit(null);
        }}
      >
        {timeEdit != null && <TimeWheel value={timeEdit} onChange={setTimeEdit} />}
      </Sheet>
      <AlertDialog
        visible={asking}
        onDismiss={correct}
        title={formatNumber(number) + unit + ' درست است؟'}
        message={
          loss
            ? formatNumber(number) +
              ' کیلو در استخر ' +
              faDigits(pond.label) +
              '، بیشتر از حد هشدار روزانه ' +
              kg(report.mortalityThreshold ?? 0) +
              (pond.previousLoss == null ? '' : ' و دیروز ' + kg(pond.previousLoss)) +
              '. ' +
              caption
            : 'مقدار تعویض آب بیشتر از ۵۰٪ حجم استخر است. ' + caption
        }
        actions={[
          { label: 'اصلاح عدد', style: 'primary', onPress: correct },
          { label: 'درست است، ثبت ' + formatNumber(number), onPress: () => void save(true) },
        ]}
      />
    </>
  );
}
