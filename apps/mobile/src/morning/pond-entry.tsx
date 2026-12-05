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
} from '@abziyar/ui';
import { useLayoutEffect, useRef, useState } from 'react';
import { TextInput, View } from 'react-native';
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
};
export function PondEntry({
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
}: Props) {
  const [form, setForm] = useState<Form>(() => initial ?? saved?.form ?? emptyForm());
  const [skip, setSkip] = useState(!!form.reason);
  const [checking, setChecking] = useState(false);
  const [replacing, setReplacing] = useState(false);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const oxygenInput = useRef<import('react').ComponentRef<typeof TextInput>>(null);
  const tempInput = useRef<import('react').ComponentRef<typeof TextInput>>(null);
  const timeInput = useRef<import('react').ComponentRef<typeof TextInput>>(null);
  const focused = useRef<Field | 'time' | null>(null);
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
    next = { ...next, time: next.time || now() };
    setForm(next);
    setFailure('');
    onDraft(next);
  }
  async function save(next: Form = form, replace = false) {
    if (lock.current) return;
    setChecking(true);
    const at = measuredAt(context.day, next.time || now(), context.timeZone);
    const validation = inspect(next, pond);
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
        ...(sameAlert && { action: saved.action, actionAt: saved.actionAt }),
      });
    } catch {
      setFailure('ذخیره نشد. دوباره تلاش کنید.');
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  function number(field: Field) {
    const oxygen = field === 'oxygen';
    const previous = pond.previous?.[field];
    const help =
      previous == null
        ? 'قبلی ندارد'
        : 'اندازه قبلی ' +
          formatNumber(previous) +
          ' · ' +
          new Intl.DateTimeFormat('fa-IR', { month: 'long', day: 'numeric', timeZone: 'UTC' }).format(
            new Date((pond.previous![oxygen ? 'oxygenDay' : 'tempDay'] ?? pond.previous!.day) + 'T12:00:00Z'),
          );
    const ref = oxygen ? oxygenInput : tempInput;
    const needs = checking && !Object.keys(fields.errors).length && fields.needs[0] === field;
    return (
      <View style={wide ? { flex: 1, minWidth: 100 } : undefined}>
        <NumberField
          compact={wide}
          inputRef={ref}
          autoFocus={!wide && oxygen && active}
          onFocus={() => {
            focused.current = field;
            select();
          }}
          returnKeyType="next"
          onSubmitEditing={() => (oxygen ? tempInput : timeInput).current?.focus()}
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
                    : 'هشدار زیر ' + formatNumber(threshold)
                  : 'عادی ۲۰ تا ۳۵')
          }
          error={checking ? fields.errors[field] : undefined}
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
      desk={wide}
      onFocus={() => {
        focused.current = 'time';
        select();
      }}
      value={faDigits(form.time || (active ? now() : ''))}
      maxLength={5}
      ltr
      onChangeText={(s) => {
        const next = { ...form, time: latinDigits(s) };
        setForm(next);
        onDraft(next);
      }}
      onSubmitEditing={() => void save()}
      error={checking && !when ? 'ساعت معتبر وارد کنید. زمان نمی‌تواند بعد از الان باشد.' : undefined}
    />
  );
  return (
    <View style={{ gap: 10, paddingVertical: wide ? 8 : 0 }}>
      <View
        style={{ flexDirection: wide ? 'row' : 'column', alignItems: wide ? 'center' : 'stretch', gap: 10 }}
      >
        <AzText variant={wide ? 'dBody' : 'largeTitle'} style={wide ? { width: 85 } : undefined}>
          {'استخر ' + faDigits(pond.label)}
        </AzText>
        {!wide && clock}
        {skip && wide ? (
          <AzText style={{ flex: 2 }} color="text2">
            {form.reason ? reasonLabel[form.reason] : 'اندازه‌گیری نشد'}
          </AzText>
        ) : (
          !skip && (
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
      {skip && (!wide || active) ? (
        <>
          <AzText variant="headline">چرا اندازه‌گیری نشد؟</AzText>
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
      ) : null}
      {failure ? <InlineWarning kind="crit">{failure}</InlineWarning> : null}
      {(!wide || active) &&
        (replacing ? (
          <>
            <AzText>عددهای این استخر با دلیل اندازه‌گیری‌نشدن جایگزین می‌شوند.</AzText>
            <Button label="تأیید جایگزینی" onPress={() => void save(form, true)} />
            <Button label="برگشت" kind="plain" onPress={() => setReplacing(false)} />
          </>
        ) : (
          <View style={{ gap: 8, alignItems: wide ? 'flex-start' : 'stretch' }}>
            <Button
              label={skip ? 'ثبت دلیل' : saved ? 'ذخیره و بازگشت' : 'ذخیره و استخر بعدی'}
              loading={busy}
              onPress={() => void save()}
            />
            <Button
              kind="plain"
              label={skip ? 'ورود عدد' : 'اندازه‌گیری نشد'}
              onPress={() => {
                setSkip(!skip);
                setChecking(false);
                if (skip) update({ ...form, reason: undefined });
              }}
            />
            {saved && <Button kind="plain" label="انصراف" onPress={onCancel} />}
          </View>
        ))}
    </View>
  );
}
