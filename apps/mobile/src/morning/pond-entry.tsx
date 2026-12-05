import {
  AzText,
  Button,
  faDigits,
  formatNumber,
  InlineWarning,
  latinDigits,
  ListGroup,
  ListRow,
  NumberField,
  TextField,
  Sheet,
  useAz,
} from '@abziyar/ui';
import { type Ref, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { Keyboard, Pressable, TextInput, View } from 'react-native';
import { TimeWheel } from './time-wheel';
import { CaretDownIcon, ClockIcon } from 'phosphor-react-native';
import {
  emptyForm,
  farmClock,
  inspect,
  measuredAt,
  reading,
  reasonLabel,
  type Context,
  type Field,
  type Form,
  type Pond,
  type Row,
  type SkipReason,
} from './model';

type Props = {
  saveRef?: Ref<() => void>;
  pond: Pond;
  context: Context;
  initial?: Form;
  saved?: Row;
  wide: boolean;
  active: boolean;
  select: () => void;
  onDraft: (f: Form) => void;
  onSave: (row: Row) => Promise<void>;
  onCancel: () => void;
  onCritical: (form: Form, threshold: number, resumeSave: boolean) => Promise<void>;
  choosePond: () => void;
  skipOpen: boolean;
  closeSkip: () => void;
};
export function PondEntry({
  saveRef,
  pond,
  context,
  initial,
  saved,
  wide,
  active,
  select,
  onDraft,
  onSave,
  onCancel,
  onCritical,
  choosePond,
  skipOpen,
  closeSkip,
}: Props) {
  const { c } = useAz();
  const ink = c.text;
  const [form, setForm] = useState<Form>(() => initial ?? saved?.form ?? emptyForm());
  const [timeOpen, setTimeOpen] = useState(false);
  const [wheelRevision, resetWheel] = useState(0);
  const [draftTime, setDraftTime] = useState('');
  const [skipInline, setSkip] = useState(!!form.reason);
  const skip = wide ? skipInline : skipOpen;
  const [checking, setChecking] = useState(!!initial?.oxygenAlert);
  const [replacing, setReplacing] = useState(false);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const oxygenInput = useRef<import('react').ComponentRef<typeof TextInput>>(null);
  const tempInput = useRef<import('react').ComponentRef<typeof TextInput>>(null);
  const timeInput = useRef<import('react').ComponentRef<typeof TextInput>>(null);
  const focused = useRef<Field | 'time' | null>(null);
  const resumeField = useRef(active ? initial?.lastField : undefined).current;
  const layout = useRef(wide);
  useLayoutEffect(() => {
    const changed = layout.current !== wide;
    layout.current = wide;
    if (!active || !changed) return;
    const input =
      focused.current === 'time'
        ? timeInput
        : focused.current === 'oxygen'
          ? oxygenInput
          : focused.current === 'temp'
            ? tempInput
            : null;
    input?.current?.focus();
  }, [active, wide]);
  const [failure, setFailure] = useState('');
  const threshold = pond.threshold ?? context.threshold;
  const fields = inspect(form, pond);
  const now = () => farmClock(context.timeZone).time;
  const when = measuredAt(context.day, form.time || now(), context.timeZone);
  const noteValid = form.reason !== 'other' || form.note.trim().length >= 4;
  function update(next: Form) {
    next = { ...next, lastField: focused.current ?? next.lastField, time: next.time || now() };
    setForm(next);
    setFailure('');
    onDraft(next);
  }
  function criticalNeedsResponse(value: Form) {
    const oxygen = reading(value.oxygen);
    return (
      threshold != null &&
      Number.isFinite(oxygen) &&
      oxygen >= 0 &&
      oxygen < threshold &&
      !(value.oxygenAlert?.value === oxygen && value.oxygenAlert.time === value.time) &&
      !(saved?.action && reading(saved.form.oxygen) === oxygen && saved.form.time === value.time)
    );
  }
  async function save(next: Form = form, replace = false) {
    if (lock.current) return;
    setChecking(true);
    const at = measuredAt(context.day, next.time || now(), context.timeZone);
    const validation = inspect(next, pond);
    if (!skip && at && criticalNeedsResponse(next)) {
      lock.current = true;
      try {
        await onCritical({ ...next, time: next.time || now() }, threshold!, true);
      } catch {
        setFailure('هشدار روی دستگاه ذخیره نشد. دوباره تلاش کنید.');
      } finally {
        lock.current = false;
      }
      return;
    }
    if (
      !at ||
      (skip ? !next.reason || !noteValid : Object.keys(validation.errors).length || validation.needs.length)
    )
      return;
    if (skip && saved && !saved.form.reason && !replace) {
      setReplacing(true);
      return;
    }
    lock.current = true;
    setBusy(true);
    const value = skip
      ? { ...next, time: next.time || now(), oxygen: '', temp: '', confirmed: {} }
      : { ...next, time: next.time || now(), reason: undefined, note: '' };
    const critical = !skip && threshold !== null && reading(value.oxygen) < threshold;
    const sameAlert =
      saved?.critical &&
      critical &&
      saved.occurredAt === at &&
      reading(saved.form.oxygen) === reading(value.oxygen);
    try {
      await onSave({
        form: value,
        occurredAt: at,
        critical,
        threshold,
        ...(critical &&
          value.oxygenAlert?.value === reading(value.oxygen) &&
          value.oxygenAlert.time === value.time && {
            action: value.oxygenAlert.action,
            actionAt: value.oxygenAlert.actionAt,
          }),
        ...(sameAlert && { action: saved.action, actionAt: saved.actionAt }),
      });
    } catch {
      setFailure('ذخیره نشد. دوباره تلاش کنید.');
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  useImperativeHandle(saveRef, () => () => {
    void save();
  });
  function number(field: Field) {
    const oxygen = field === 'oxygen';
    const previous = pond.previous?.[field];
    const previousDay = pond.previous?.[oxygen ? 'oxygenDay' : 'tempDay'] ?? pond.previous?.day;
    const days = previousDay
      ? Math.round((Date.parse(context.day) - Date.parse(previousDay)) / 86400000)
      : 0;
    const slot = pond.previous?.[oxygen ? 'oxygenSlot' : 'tempSlot'];
    const age =
      days === 1
        ? 'دیروز' + (slot === 'morning' ? ' صبح' : slot === 'evening' ? ' عصر' : '')
        : faDigits(days) + ' روز پیش';
    const help = previous == null ? 'قبلی ندارد' : age + '‌: ' + formatNumber(previous, { decimals: 1 });
    const ref = oxygen ? oxygenInput : tempInput;
    const needs = checking && !Object.keys(fields.errors).length && fields.needs[0] === field;
    return (
      <View style={wide ? { flex: 1, minWidth: 100 } : undefined}>
        <NumberField
          compact={wide}
          unitInLabel={!wide}
          inputRef={ref}
          autoFocus={
            active &&
            !skipOpen &&
            (resumeField === field || (!wide && oxygen && (!resumeField || resumeField === 'time')))
          }
          onFocus={() => {
            focused.current = field;
            select();
          }}
          onBlur={() => {
            if (wide && oxygen && !skip && !lock.current && criticalNeedsResponse(form) && when)
              void onCritical(form, threshold!, false).catch(() =>
                setFailure('هشدار روی دستگاه ذخیره نشد.'),
              );
          }}
          returnKeyType="next"
          onSubmitEditing={() =>
            oxygen ? tempInput.current?.focus() : wide ? timeInput.current?.focus() : void save()
          }
          label={oxygen ? 'اکسیژن محلول' : 'دمای آب'}
          value={form[field]}
          unit={oxygen ? 'میلی‌گرم در لیتر' : 'درجه سانتی‌گراد'}
          big={!wide}
          helper={
            wide
              ? undefined
              : help +
                ' · ' +
                (oxygen
                  ? threshold === null
                    ? 'آستانه تعیین نشده'
                    : 'هشدار زیر ' + formatNumber(threshold, { decimals: 1 })
                  : 'عادی ۲۰ تا ۳۵')
          }
          error={
            checking || (form[field] && Number.isFinite(reading(form[field])))
              ? fields.errors[field]
              : undefined
          }
          onChangeValue={(text) => {
            const confirmed = { ...form.confirmed };
            delete confirmed[field];
            update({ ...form, [field]: text, confirmed });
          }}
          ask={
            needs
              ? {
                  question: 'این مقدار غیرعادی است. درست است؟',
                  onFix: () => {
                    setChecking(false);
                    ref.current?.focus();
                  },
                  onConfirm: () => {
                    const next = {
                      ...form,
                      confirmed: {
                        ...form.confirmed,
                        [field]: {
                          value: reading(form[field]),
                          previous: previous ?? null,
                          at: new Date().toISOString(),
                        },
                      },
                    };
                    update(next);
                    if (!inspect(next, pond).needs.length) void save(next);
                  },
                }
              : undefined
          }
        />
      </View>
    );
  }
  const clock = (
    <TextField
      label={wide ? undefined : 'ساعت اندازه‌گیری'}
      accessibilityLabel="ساعت اندازه‌گیری"
      ref={timeInput}
      autoFocus={wide && active && resumeField === 'time'}
      desk={wide}
      onFocus={() => {
        focused.current = 'time';
        select();
      }}
      value={faDigits(form.time || (active ? now() : ''))}
      maxLength={5}
      ltr
      onChangeText={(s) => {
        const next: Form = { ...form, time: latinDigits(s), lastField: 'time' };
        setForm(next);
        onDraft(next);
      }}
      onSubmitEditing={() => void save()}
      error={checking && !when ? 'ساعت معتبر وارد کنید. زمان نمی‌تواند بعد از الان باشد.' : undefined}
    />
  );
  useLayoutEffect(() => {
    if (wide && timeOpen) {
      setTimeOpen(false);
      focused.current = 'time';
      timeInput.current?.focus();
    }
  }, [wide, timeOpen]);
  const validTime = !!measuredAt(context.day, draftTime, context.timeZone);
  function selectTime() {
    Keyboard.dismiss();
    setDraftTime(form.time || now());
    setTimeOpen(true);
  }
  const skipFields = (
    <>
      {' '}
      <ListGroup>
        {(Object.keys(reasonLabel) as SkipReason[]).map((k) => (
          <ListRow
            key={k}
            title={reasonLabel[k]}
            checked={form.reason === k}
            onPress={() => update({ ...form, reason: k })}
          />
        ))}
      </ListGroup>
      {form.reason === 'other' && (
        <TextField
          label="یادداشت کوتاه"
          maxLength={250}
          value={form.note}
          onChangeText={(note) => update({ ...form, note })}
          error={checking && !noteValid ? 'دست‌کم ۴ حرف بنویسید.' : undefined}
        />
      )}
      {checking && !form.reason && <InlineWarning>دلیل را انتخاب کنید.</InlineWarning>}
    </>
  );
  return (
    <View style={{ gap: wide ? 8 : 16, flexGrow: wide ? 0 : 1, paddingVertical: wide ? 8 : 0 }}>
      <View
        style={{
          flexDirection: wide ? 'row' : 'column',
          alignItems: wide ? 'center' : 'stretch',
          gap: wide ? 10 : 16,
        }}
      >
        {wide ? (
          <AzText variant="dBody" style={{ width: 85 }}>
            {'استخر ' + faDigits(pond.label)}
          </AzText>
        ) : (
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={'استخر ' + faDigits(pond.label) + '، انتخاب استخر'}
              onPress={choosePond}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44 }}
            >
              <AzText variant="title2" style={{ fontSize: 28, lineHeight: 36 }}>
                {'استخر ' + faDigits(pond.label)}
              </AzText>
              <CaretDownIcon size={16} color={ink} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="ساعت اندازه‌گیری"
              onPress={selectTime}
              style={{
                minHeight: 36,
                paddingHorizontal: 12,
                borderRadius: 24,
                borderWidth: 1,
                borderColor: c.controlLine,
                backgroundColor: c.surface,
                flexDirection: 'row',
                gap: 6,
                alignItems: 'center',
              }}
            >
              <ClockIcon size={16} color={c.accentText} />
              <AzText variant="footnote">
                {faDigits(form.time || now()) + (form.time ? '' : '، الان')}
              </AzText>
            </Pressable>
          </View>
        )}
        {skip && wide ? (
          <AzText style={{ flex: 2 }} color="text2">
            {form.reason ? reasonLabel[form.reason] : 'اندازه‌گیری نشد'}
          </AzText>
        ) : (
          (!skip || !wide) && (
            <>
              {number('oxygen')}
              {number('temp')}
            </>
          )
        )}
        {wide && <View style={{ width: 110 }}>{clock}</View>}
        {wide && (
          <AzText variant="footnote" style={{ width: 88 }}>
            {saved
              ? saved.form.reason
                ? 'اندازه‌گیری نشد'
                : 'وارد شد'
              : form.oxygen || form.temp || form.time
                ? 'پیش‌نویس'
                : 'مانده'}
          </AzText>
        )}
      </View>
      {wide && skip && active && skipFields}
      {!wide && (
        <Sheet
          visible={skipOpen}
          title="چرا اندازه‌گیری نشد؟"
          cancelLabel="انصراف"
          subtitle={'استخر ' + faDigits(pond.label) + '، دور صبح'}
          onClose={closeSkip}
        >
          {skipFields}
          <AzText variant="footnote" color="text2">
            این استخر در دور اکسیژن صبح «اندازه‌گیری نشد» شمرده می‌شود و دلیلش در سابقه می‌ماند.
          </AzText>
          {replacing ? (
            <>
              <AzText>عددهای این استخر با دلیل اندازه‌گیری‌نشدن جایگزین می‌شوند.</AzText>
              <Button label="تأیید جایگزینی" onPress={() => void save(form, true)} />
            </>
          ) : (
            <Button label="ثبت دلیل" disabled={!form.reason || !noteValid} onPress={() => void save()} />
          )}
          {failure ? <InlineWarning kind="crit">{failure}</InlineWarning> : null}
        </Sheet>
      )}
      {!wide && (
        <Sheet
          visible={timeOpen}
          title="ساعت اندازه‌گیری"
          cancelLabel="انصراف"
          doneLabel="تأیید"
          doneDisabled={!validTime}
          onDone={() => {
            if (validTime) {
              update({ ...form, time: draftTime });
              setTimeOpen(false);
            }
          }}
          onClose={() => setTimeOpen(false)}
        >
          {timeOpen && <TimeWheel key={wheelRevision} value={draftTime} onChange={setDraftTime} />}
          <AzText variant="footnote" align="center" color="text2">
            {new Intl.DateTimeFormat('fa-IR', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              timeZone: 'UTC',
            }).format(new Date(context.day + 'T12:00:00Z')) + ' | ۲۴ ساعته'}
          </AzText>
          {!validTime && <InlineWarning>ساعت نمی‌تواند بعد از الان باشد.</InlineWarning>}
          <Button
            kind="plain"
            label="برگشت به الان"
            icon={ClockIcon}
            style={{ alignSelf: 'center' }}
            onPress={() => {
              setDraftTime(now());
              resetWheel((n) => n + 1);
            }}
          />
        </Sheet>
      )}
      {failure ? <InlineWarning kind="crit">{failure}</InlineWarning> : null}
      {(!wide || active) &&
        (replacing && wide ? (
          <>
            <AzText>عددهای این استخر با دلیل اندازه‌گیری‌نشدن جایگزین می‌شوند.</AzText>
            <Button label="تأیید جایگزینی" onPress={() => void save(form, true)} />
            <Button label="برگشت" kind="plain" onPress={() => setReplacing(false)} />
          </>
        ) : (
          <View
            style={{ gap: 8, marginTop: wide ? 0 : 'auto', alignItems: wide ? 'flex-start' : 'stretch' }}
          >
            {wide && (
              <Button
                size="desk"
                label={skip && wide ? 'ثبت دلیل' : saved ? 'ذخیره و بازگشت' : 'ذخیره و استخر بعدی'}
                loading={busy}
                onPress={() => void save()}
              />
            )}
            {wide && (
              <Button
                kind="plain"
                label={skip ? 'ورود عدد' : 'اندازه‌گیری نشد'}
                onPress={() => {
                  setSkip(!skip);
                  setChecking(false);
                  if (skip) update({ ...form, reason: undefined });
                }}
              />
            )}
            {saved && <Button kind="plain" label="انصراف" onPress={onCancel} />}
          </View>
        ))}
    </View>
  );
}
