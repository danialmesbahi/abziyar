import {
  Chip,
  SheetNote,
  AlertDialog,
  AzText,
  Banner,
  Button,
  faDigits,
  formatNumber,
  InlineWarning,
  latinDigits,
  ListGroup,
  ListRow,
  NumberField,
  parseNumber,
  TextField,
  Sheet,
  StatusPill,
  SaveFeedback,
  Disclosure,
  useAz,
} from '@abziyar/ui';
import { type Ref, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { Keyboard, Platform, Pressable, TextInput, View } from 'react-native';
import { roundColumns } from './table-layout';
import { signalFeedback } from './feedback';
import { TimeWheel } from './time-wheel';
import { CaretDownIcon, ClockIcon, DotsThreeIcon } from 'phosphor-react-native';
import {
  emptyForm,
  farmClock,
  pondTitle,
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
  timeOpen: boolean;
  setTimeOpen: (open: boolean) => void;
  saveRef?: Ref<() => void>;
  onSaveBlocked?: (blocked: boolean) => void;
  allowShortcut?: boolean;
  registerOxygen?: (node: React.ComponentRef<typeof TextInput> | null) => void;
  pond: Pond;
  context: Context;
  storageFailed?: string;
  initial?: Form;
  saved?: Row;
  savedRevision?: number;
  wide: boolean;
  active: boolean;
  select: (field?: Field | 'time') => void;
  onDraft: (f: Form) => void;
  onSave: (row: Row) => Promise<void>;
  /**
   * The rest of what the expert records for the farm workbook on arrival (Mahdi, 2026-12-09): today's dead shrimp in kg
   * and, on biometry days, the sample. Saved with the pond's oxygen and temperature; both are optional.
   */
  onExtras?: (x: { lossKg: number | null; bio: { avgG: number; count: number } | null; occurredAt: string }) => Promise<void>;
  onCancel: () => void;
  onCritical: (form: Form, threshold: number, resumeSave: boolean) => Promise<void>;
  choosePond: () => void;
  skipOpen: boolean;
  closeSkip: () => void;
};
/** Board time chips write the hour without a leading zero: «۶:۱۰». */
const clockLabel = (time: string) => faDigits(time.replace(/^0(?=\d:)/, ''));

export function PondEntry({
  timeOpen,
  setTimeOpen,
  saveRef,
  onSaveBlocked,
  registerOxygen,
  allowShortcut,
  pond,
  context,
  storageFailed,
  initial,
  saved,
  savedRevision = 0,
  wide,
  active,
  select,
  onDraft,
  onSave,
  onExtras,
  onCancel,
  onCritical,
  choosePond,
  skipOpen,
  closeSkip,
}: Props) {
  const { c } = useAz();
  const ink = c.text;
  const [form, setForm] = useState<Form>(() => initial ?? saved?.form ?? emptyForm());
  const [actionsOpen, setActionsOpen] = useState(false);
  const [wheelRevision, resetWheel] = useState(0);
  const [draftTime, setDraftTime] = useState(() => form.time || farmClock(context.timeZone).time);
  const [showReasons, setShowReasons] = useState(false);
  const [skipInline, setSkip] = useState(!!form.reason);
  const skip = wide ? skipInline : skipOpen;
  useEffect(() => {
    if (Platform.OS !== 'web' || !wide || !active || !allowShortcut) return;
    const shortcut = (e: KeyboardEvent) => {
      if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.code !== 'KeyN') return;
      e.preventDefault();
      setActionsOpen(true);
      setSkip(true);
    };
    window.addEventListener('keydown', shortcut, true);
    return () => window.removeEventListener('keydown', shortcut, true);
  }, [active, wide, allowShortcut]);
  const [checking, setChecking] = useState(!!initial?.oxygenAlert);
  const [approvedSkip, setApprovedSkip] = useState(false);
  if (!skip && approvedSkip) setApprovedSkip(false);
  const askBeforeSkip =
    skip &&
    !approvedSkip &&
    !saved?.form.reason &&
    !!(form.oxygen || form.temp || saved?.form.oxygen || saved?.form.temp);
  function cancelSkip() {
    setApprovedSkip(false);
    if (wide) setSkip(false);
    else closeSkip();
  }
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const oxygenInput = useRef<import('react').ComponentRef<typeof TextInput>>(null);
  const tempInput = useRef<import('react').ComponentRef<typeof TextInput>>(null);
  const timeInput = useRef<import('react').ComponentRef<typeof TextInput>>(null);
  const focused = useRef<Field | 'time' | null>(null);
  const [resumeField] = useState(() => (active ? initial?.lastField : undefined));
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
  const [lossKg, setLossKg] = useState('');
  const [bioG, setBioG] = useState('');
  const [bioN, setBioN] = useState('');
  const threshold = pond.threshold ?? context.threshold;
  const fields = inspect(form, pond);
  const pendingConfirmation =
    !skip && checking && !criticalNeedsResponse(form) && !Object.keys(fields.errors).length && fields.needs.length > 0;
  useLayoutEffect(() => {
    onSaveBlocked?.(busy || pendingConfirmation);
    return () => onSaveBlocked?.(false);
  }, [busy, pendingConfirmation, onSaveBlocked]);
  useEffect(() => {
    if (!wide && pendingConfirmation) {
      oxygenInput.current?.blur();
      tempInput.current?.blur();
      Keyboard.dismiss();
    }
  }, [wide, pendingConfirmation]);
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
  async function save(next: Form = form) {
    if (lock.current || askBeforeSkip) return;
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
    ) {
      if (!skip) {
        if (validation.errors.oxygen) oxygenInput.current?.focus();
        else if (validation.errors.temp) tempInput.current?.focus();
        else if (!at) timeInput.current?.focus();
        else Keyboard.dismiss();
      }
      signalFeedback('warning');
      return;
    }
    lock.current = true;
    setBusy(true);
    const value = skip
      ? // The short note belongs to «دلیل دیگر» only (board ک۲-۹ shows the bare reason otherwise).
        { ...next, time: next.time || now(), oxygen: '', temp: '', confirmed: {}, note: next.reason === 'other' ? next.note : '' }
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
      if (onExtras && !skip && context.slot !== 'evening') {
        const loss = lossKg.trim() ? parseNumber(lossKg) : null;
        const g = bioG.trim() ? parseNumber(bioG) : null;
        const n = bioN.trim() ? parseNumber(bioN) : null;
        await onExtras({
          lossKg: loss != null && loss > 0 ? loss : null,
          bio: g != null && g > 0 && n != null && n >= 1 ? { avgG: g, count: Math.round(n) } : null,
          occurredAt: at,
        });
        setLossKg('');
        setBioG('');
        setBioN('');
      }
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
    const baseline = previous == null ? 'قبلی ندارد' : age + ': ' + formatNumber(previous, { decimals: 1 });
    const savedValue = saved?.form[field];
    const help = savedValue
      ? 'واردشده: ' + formatNumber(reading(savedValue), { decimals: 1 }) + ' | ' + baseline
      : baseline;
    const value = reading(form[field]);
    const ref = oxygen ? oxygenInput : tempInput;
    const shownError =
      checking || (form[field] && Number.isFinite(reading(form[field]))) ? fields.errors[field] : undefined;
    // Board `.helper` (ک۲-۱ … ک۲-۱۳): two spans 16 apart. The limit span drops out where the boards drop it:
    // oxygen hides «هشدار زیر» under an error or when editing a saved row; temperature hides the 20–35 range
    // once a value is typed, and when editing a saved row shows only the range.
    const limit = oxygen
      ? threshold === null
        ? 'آستانه تعیین نشده'
        : 'هشدار زیر ' + formatNumber(threshold, { decimals: 1 })
      : 'عادی ۲۰ تا ۳۵';
    const helperSpans = oxygen
      ? shownError || savedValue
        ? [help]
        : [help, limit]
      : saved
        ? [limit]
        : form[field]
          ? [help]
          : [help, limit];
    const needs = pendingConfirmation && fields.needs[0] === field;
    return (
      <View style={wide ? roundColumns[field] : undefined}>
        <NumberField
          compact={wide}
          unitInLabel={!wide}
          inputRef={
            oxygen && registerOxygen
              ? (node) => {
                  oxygenInput.current = node;
                  registerOxygen(node);
                }
              : ref
          }
          autoFocus={
            active &&
            !skipOpen &&
            (resumeField === field || (!wide && oxygen && (!resumeField || resumeField === 'time')))
          }
          onFocus={() => {
            focused.current = field;
            select(field);
          }}
          onBlur={() => {
            if (wide && oxygen && !skip && !lock.current && criticalNeedsResponse(form) && when)
              void onCritical(form, threshold!, false).catch(() =>
                setFailure('هشدار روی دستگاه ذخیره نشد.'),
              );
          }}
          returnKeyType="next"
          onSubmitEditing={() => (wide ? void save() : oxygen ? tempInput.current?.focus() : void save())}
          label={oxygen ? 'اکسیژن محلول' : 'دمای آب'}
          value={form[field]}
          unit={oxygen ? 'میلی‌گرم در لیتر' : 'درجه سانتی‌گراد'}
          big={!wide}
          helper={wide ? undefined : helperSpans}
          trailing={
            wide &&
            !skip &&
            (oxygen && threshold !== null && Number.isFinite(value) && value >= 0 && value < threshold ? (
              <StatusPill tone="crit" label="بحرانی" />
            ) : form.confirmed[field] ? (
              <StatusPill tone="warn" label="غیرعادی" />
            ) : null)
          }
          error={shownError}
          onChangeValue={(text) => {
            const confirmed = { ...form.confirmed };
            delete confirmed[field];
            update({ ...form, [field]: text, confirmed });
          }}
          ask={
            needs
              ? {
                  confirmLabel: fields.needs.length === 1 ? 'درست است، ذخیره' : 'درست است',
                  question:
                    !oxygen && (value < 20 || value > 35)
                      ? 'این دما بیرون از ۲۰ تا ۳۵ است. درست است؟'
                      : previous != null && Math.abs(previous - value) > 3.0000001
                        ? 'این عدد با ' +
                          (days === 1 ? 'دیروز' : 'اندازه قبلی') +
                          ' ' +
                          formatNumber(Math.abs(previous - value), { decimals: 1 }) +
                          ' فرق دارد. درست است؟'
                        : 'این اکسیژن بیشتر از ۱۵ است. درست است؟',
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
        select('time');
      }}
      // ک۲-۱۴ writes «۶:۱۰» at the start of the cell, like the numbers beside it.
      value={faDigits((form.time || (active ? now() : '')).replace(/^0(?=\d:)/, ''))}
      maxLength={5}
      ltr={!wide}
      onChangeText={(s) => {
        const typed = latinDigits(s);
        const next: Form = { ...form, time: /^\d:\d\d$/.test(typed) ? '0' + typed : typed, lastField: 'time', manualTime: true };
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
  }, [wide, timeOpen, setTimeOpen]);
  const validTime = !!measuredAt(context.day, draftTime, context.timeZone);
  function selectTime() {
    Keyboard.dismiss();
    setDraftTime(form.time || now());
    setTimeOpen(true);
  }
  const skipFields = (
    <>
      <ListGroup>
        {(form.reason === 'other' && !wide && !showReasons
          ? (['other'] as SkipReason[])
          : (Object.keys(reasonLabel) as SkipReason[])
        ).map((k) => (
          <ListRow
            key={k}
            title={reasonLabel[k]}
            checked={form.reason === k}
            onPress={() => {
              setShowReasons(k === 'other' && form.reason === 'other' && !showReasons);
              update({ ...form, reason: k });
            }}
          />
        ))}
      </ListGroup>
      {form.reason === 'other' && (
        <TextField
          autoFocus
          helper="دست‌کم ۴ حرف"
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
    <View
      style={{
        gap: wide ? 8 : 16,
        flexGrow: wide ? 0 : 1,
        paddingVertical: wide ? 7 : 0,
        paddingHorizontal: wide ? 16 : 0,
        borderTopWidth: wide ? 1 : 0,
        borderColor: c.border,
        backgroundColor: wide && active ? c.accentSoft : undefined,
      }}
    >
      {wide && <SaveFeedback revision={savedRevision} />}
      <View
        style={{
          flexDirection: wide ? 'row' : 'column',
          alignItems: wide ? 'center' : 'stretch',
          gap: wide ? 12 : 16,
        }}
      >
        {wide ? (
          <AzText variant="dBody" style={roundColumns.pond}>
            {faDigits(pond.label)}
          </AzText>
        ) : (
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={pondTitle(pond.label) + '، انتخاب استخر'}
              onPress={choosePond}
              hitSlop={4}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 36 }}
            >
              <AzText variant="title2" style={{ fontSize: 28, lineHeight: 36 }}>
                {pondTitle(pond.label)}
              </AzText>
              <CaretDownIcon size={16} color={ink} />
            </Pressable>
            <Chip
              accessibilityLabel="ساعت اندازه‌گیری"
              icon={ClockIcon}
              onPress={selectTime}
              label={clockLabel(form.time || now()) + (form.manualTime || saved ? '' : '، الان')}
            />
          </View>
        )}
        {skip && wide ? (
          <AzText variant="dBody" style={roundColumns.reason} color="text2" numberOfLines={1}>
            {form.reason ? reasonLabel[form.reason] : 'اندازه‌گیری نشد'}
          </AzText>
        ) : (
          (!skip || !wide) && (
            <>
              {number('oxygen')}
              {number('temp')}
              {!wide && onExtras && !skip && context.slot !== 'evening' && (
                <>
                  <NumberField label="تلفات امروز" unit="کیلوگرم" unitInLabel big={false} value={lossKg} decimals={1}
                    helper="وزن میگوی مرده‌ای که امروز دیدید؛ اگر نبود خالی بگذارید" onChangeValue={(t) => setLossKg(t)} />
                  <NumberField label="بیومتری: میانگین وزن" unit="گرم" unitInLabel big={false} value={bioG} decimals={2}
                    helper="فقط روز بیومتری (هفتگی)" onChangeValue={(t) => setBioG(t)} />
                  {!!bioG.trim() && (
                    <NumberField label="تعداد نمونه" unitInLabel big={false} value={bioN} decimals={0}
                      error={!bioN.trim() ? 'تعداد میگوی نمونه را بنویسید' : undefined} onChangeValue={(t) => setBioN(t)} />
                  )}
                </>
              )}
            </>
          )
        )}
        {wide && <View style={roundColumns.time}>{clock}</View>}
        {wide && (
          <AzText variant="footnote" style={roundColumns.status}>
            {saved
              ? saved.form.reason
                ? 'اندازه‌گیری نشد'
                : 'وارد شد'
              : form.oxygen || form.temp || form.time
                ? 'پیش‌نویس'
                : 'مانده'}
          </AzText>
        )}
        {wide && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={'بیشتر، استخر ' + faDigits(pond.label)}
            accessibilityState={{ expanded: active && actionsOpen }}
            onPress={() => {
              select();
              setActionsOpen(!active || !actionsOpen);
            }}
            style={{
              ...roundColumns.actions,
              height: 36,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 12,
            }}
          >
            <DotsThreeIcon size={22} color={c.text2} />
          </Pressable>
        )}
      </View>
      <AlertDialog
        visible={!!(askBeforeSkip && (!wide || active))}
        title="عددهای این استخر کنار گذاشته می‌شوند"
        message="با ثبت دلیل، این استخر «اندازه‌گیری نشد» شمرده می‌شود."
        onDismiss={cancelSkip}
        actions={[
          { label: 'برگشت', onPress: cancelSkip },
          { label: 'انتخاب دلیل', style: 'primary', onPress: () => setApprovedSkip(true) },
        ]}
      />
      {wide && skip && active && !askBeforeSkip && skipFields}
      {!wide && (
        <Sheet
          visible={skipOpen && !askBeforeSkip}
          title="چرا اندازه‌گیری نشد؟"
          height={form.reason === 'other' ? 440 : undefined}
          cancelLabel="انصراف"
          subtitle={pondTitle(pond.label)}
          onClose={cancelSkip}
        >
          {skipFields}
          <SheetNote>
            {'این استخر در دور اکسیژن ' +
              (context.slot === 'evening' ? 'عصر' : 'صبح') +
              ' «اندازه‌گیری نشد» شمرده می‌شود و دلیلش در سابقه می‌ماند.'}
          </SheetNote>
          {/* Board `.p-cta`: 8 above the action. */}
          <View style={{ paddingTop: 8 }}>
            <Button
              full
              size="lg"
              label={storageFailed ? 'دوباره' : 'ثبت دلیل'}
              disabled={!form.reason || !noteValid}
              onPress={() => void save()}
            />
          </View>
          {failure && !storageFailed ? <InlineWarning kind="crit">{failure}</InlineWarning> : null}
        </Sheet>
      )}
      {!wide && (
        <Sheet
          visible={timeOpen}
          title="ساعت اندازه‌گیری"
          height={380}
          cancelLabel="انصراف"
          doneLabel="تأیید"
          doneDisabled={!validTime}
          onDone={() => {
            if (validTime) {
              update({ ...form, time: draftTime, manualTime: true });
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
      {storageFailed && active && <Banner kind="crit" title="ذخیره روی گوشی نشد">{storageFailed}</Banner>}
      {failure && !storageFailed ? <InlineWarning kind="crit">{failure}</InlineWarning> : null}
      {wide && <Disclosure open={active && (actionsOpen || skip || !!saved)}>
        <View style={{ gap: 8, flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' }}>
          {wide && (
            <Button
              size="desk"
              label={
                storageFailed
                  ? 'دوباره'
                  : skip && wide
                    ? 'ثبت دلیل'
                    : saved
                      ? 'ذخیره و بازگشت'
                      : 'ذخیره و استخر بعدی'
              }
              loading={busy}
              disabled={pendingConfirmation || (skip && (!form.reason || !noteValid))}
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
      </Disclosure>}
    </View>
  );
}
