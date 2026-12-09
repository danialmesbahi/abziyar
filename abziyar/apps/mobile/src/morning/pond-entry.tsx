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
  Checkbox,
  useAz,
} from '@abziyar/ui';
import { type Ref, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { Keyboard, Platform, Pressable, TextInput, View } from 'react-native';
import { roundColumns } from './table-layout';
import { signalFeedback } from './feedback';
import { TimeWheel } from './time-wheel';
import { CaretDownIcon, ClockIcon, DotsThreeIcon, LockSimpleIcon } from '@abziyar/ui';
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
import { read, write } from './storage';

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
   * and, on biometry days, the sample. Kept in the pond's row with oxygen and temperature, shown in the review and sent
   * when the round is submitted; both optional.
   */
  extras?: boolean;
  /** Every meal of the day on the pond's page: its time, the workbook's suggested kg, and what was already given. */
  meals?: { n: number; time?: string; suggested?: number; given?: number | null; done: boolean }[];
  /** Sent for this slot: shown read-only, only the farm owner corrects it. Meals not given yet can still be added. */
  locked?: boolean;
  /** Ask «مطمئنید؟» before sending, until the expert ticks «دیگر این پیام را نشان نده». */
  confirmCommit?: boolean;
  onNeverAsk?: () => void;
  onMeals?: (meals: Record<number, number>) => Promise<void>;
  /** Desktop with the one-pond page: readings and meals side by side in two cards (Mahdi 2026-12-09). */
  desk?: boolean;
  onCancel: () => void;
  onCritical: (form: Form, threshold: number, resumeSave: boolean) => Promise<void>;
  choosePond: () => void;
  skipOpen: boolean;
  closeSkip: () => void;
  /** One-pond page: «اندازه‌گیری نشد» is the last row of the readings, beside what it replaces (Mahdi 2026-12-09). */
  openSkip?: () => void;
  /** Morning/evening switch: it changes only the oxygen and temperature, so it sits in their section. */
  slotSwitch?: React.ReactNode;
};
/** One value of the one-pond page: the name, its unit and a short helper on the start, the small field at the end. */
function FieldRow({ desk, title, unit, helper, error, after, children }: { desk: boolean; title: string; unit?: string; helper?: string | string[];
  error?: string; after?: React.ReactNode; children: React.ReactNode }) {
  const row = (
    // On a phone the field sits under its title and spans the row, as on the original form (Mahdi 2026-12-09);
    // the tablet and desktop keep it beside the title.
    <View style={desk
      ? { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingHorizontal: 16, minHeight: 56 }
      : { flexDirection: 'column', alignItems: 'stretch', gap: 8, paddingVertical: 12, paddingHorizontal: 16 }}>
      <View style={{ flex: desk ? 1 : undefined, gap: 2, minWidth: 0 }}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' }}>
          <AzText variant={desk ? 'dBody' : 'body'}>{title}</AzText>
          {!!unit && <AzText variant="footnote" color="text3">{unit}</AzText>}
        </View>
        {!!helper && (
          // Each part («دیروز صبح: ۵٫۲»، «هشدار زیر ۴») wraps whole, never broken in the middle.
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 12 }}>
            {(Array.isArray(helper) ? helper : [helper]).map((h) => (
              <AzText key={h} variant="footnote" color="text3" style={{ flexShrink: 0, maxWidth: "100%" }}>{h}</AzText>
            ))}
          </View>
        )}
        {!!error && <AzText variant="footnote" weight={600} color="crit">{error}</AzText>}
      </View>
      {children}
    </View>
  );
  if (!after) return row;
  // A question about the value («درست است؟») stays inside the row, under it, so the row keeps its layout.
  return <View style={{ paddingBottom: 12 }}>{row}<View style={{ paddingHorizontal: 16 }}>{after}</View></View>;
}
/** A titled group of rows; on the desktop the groups split into the pond page's two columns. */
/**
 * Every section title of the pond page sits in a row as tall as a chip, with the morning/evening switch at its end
 * where there is one, so the two desktop columns start their titles and cards at the same height (Mahdi 2026-12-09).
 */
function Section({ title, end, children }: { title: string; end?: React.ReactNode; children: React.ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 36, paddingStart: 16, gap: 8 }}>
        <AzText variant="footnote" weight={600} color="text3" accessibilityRole="header">{title}</AzText>
        {end}
      </View>
      <ListGroup>{children}</ListGroup>
    </View>
  );
}
/** Board time chips write the hour without a leading zero: «۶:۱۰». */
const clockLabel = (time: string) => faDigits(time.replace(/^0(?=\d:)/, ''));

let lastRoom = 0;
/**
 * Meals typed and not sent yet belong to the pond's day, not to its morning or evening reading: both slots' pages read
 * and write the same draft (Mahdi 2026-12-09: the meals showed other numbers after the صبح/عصر switch). Kept in memory
 * for an instant redraw and on the device for a reload.
 */
const mealDrafts = new Map<string, Record<number, string>>();
const mealKey = (day: string, pond: string) => 'meal-draft:' + day + ':' + pond;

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
  extras,
  meals,
  locked,
  confirmCommit,
  onNeverAsk,
  onMeals,
  desk,
  onCancel,
  onCritical,
  choosePond,
  skipOpen,
  closeSkip,
  openSkip,
  slotSwitch,
}: Props) {
  const { c } = useAz();
  const ink = c.text;
  const dayMeals = mealKey(context.day, pond.id);
  const [form, setForm] = useState<Form>(() => {
    const base = initial ?? saved?.form ?? emptyForm();
    const shared = mealDrafts.get(dayMeals);
    // A draft typed before meals were shared (in one slot's form) becomes the day's draft.
    if (!shared && base.meals && Object.values(base.meals).some((t) => t?.trim())) mealDrafts.set(dayMeals, base.meals);
    return shared ? { ...base, meals: { ...base.meals, ...shared } } : base;
  });
  useEffect(() => {
    if (mealDrafts.has(dayMeals)) return;
    let alive = true;
    void read<Record<number, string>>(dayMeals).then((stored) => {
      if (!alive || !stored || mealDrafts.has(dayMeals)) return;
      mealDrafts.set(dayMeals, stored);
      setForm((f) => ({ ...f, meals: { ...f.meals, ...stored } }));
    }).catch(() => {});
    return () => { alive = false; };
  }, [dayMeals]);
  // Meals are a day-level draft of their own: typing one never marks the oxygen reading as unfinished (Mahdi 2026-12-09).
  const setMeal = (n: number, text: string) => {
    const next = { ...form.meals, [n]: text };
    mealDrafts.set(dayMeals, next);
    void write(dayMeals, next).catch(() => {});
    setForm((f) => ({ ...f, meals: next }));
    setFailure('');
  };
  const [actionsOpen, setActionsOpen] = useState(false);
  const [confirm, setConfirm] = useState<null | { row?: Row; meals?: Record<number, number> }>(null);
  const [never, setNever] = useState(false);
  /** The one-pond page (each pond sent on its own): grouped rows instead of the round's big fields. */
  const list = !!extras && !wide;
  const slotTitle = slotSwitch ? 'اکسیژن و دما' : context.slot === 'evening' ? 'اکسیژن و دمای عصر' : 'اکسیژن و دمای صبح';
  // Columns follow the room the form really has (rail, sidebar and an open inspector included), not the window.
  // Starts from the last measured room, so a remount (another pond or slot) never draws one frame in a single column.
  const [room, setRoom] = useState(lastRoom);
  const cols = !!desk && room >= 760;
  const fieldWidth = desk && room >= 480 ? 140 : 112;
  const small = (el: React.ReactNode) => <View style={desk ? { width: fieldWidth } : undefined}>{el}</View>;
  const one = (n: number) => faDigits(formatNumber(n, { decimals: 1 }));
  const typedMeals = () => {
    const out: Record<number, number> = {};
    for (const m of meals ?? []) {
      const t = form.meals?.[m.n]?.trim();
      if (!m.done && t && parseNumber(t) > 0) out[m.n] = parseNumber(t);
    }
    return out;
  };
  async function sendMeals(m: Record<number, number>) {
    if (!onMeals || lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      await onMeals(m);
      const rest = { ...(mealDrafts.get(dayMeals) ?? {}) };
      for (const n of Object.keys(m)) delete rest[Number(n)];
      mealDrafts.set(dayMeals, rest);
      void write(dayMeals, rest).catch(() => {});
      setForm((f) => ({ ...f, meals: rest }));
    } catch {
      setFailure('وعده‌ها ثبت نشد. دوباره تلاش کنید.');
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  const [wheelRevision, resetWheel] = useState(0);
  const [draftTime, setDraftTime] = useState(() => form.time || farmClock(context.timeZone).time);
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
    if (locked) return;
    setChecking(true);
    const at = measuredAt(context.day, next.time || now(), context.timeZone);
    const validation = inspect(next, pond);
    if (!skip && at && criticalNeedsResponse(next)) {
      lock.current = true;
      try {
        await onCritical({ ...next, time: next.time || now() }, threshold!, true);
      } catch {
        setFailure('هشدار ذخیره نشد. دوباره امتحان کنید.');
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
        { ...next, time: next.time || now(), oxygen: '', temp: '', confirmed: {}, note: next.reason === 'other' ? next.note : '', lossKg: '', bioG: '', bioN: '' }
      : { ...next, time: next.time || now(), reason: undefined, note: '' };
    const critical = !skip && threshold !== null && reading(value.oxygen) < threshold;
    const sameAlert =
      saved?.critical &&
      critical &&
      saved.occurredAt === at &&
      reading(saved.form.oxygen) === reading(value.oxygen);
    const rowValue: Row = {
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
    };
    if (extras && !wide && confirmCommit) {
      lock.current = false;
      setBusy(false);
      // The reason sheet closes first, so «مطمئنید؟» is not hidden under it (Mahdi 2026-12-09).
      if (skip) closeSkip();
      setConfirm({ row: rowValue });
      return;
    }
    await commitRow(rowValue);
  }
  async function commitRow(row: Row) {
    lock.current = true;
    setBusy(true);
    try {
      await onSave(row);
    } catch {
      setFailure('ذخیره نشد. دوباره تلاش کنید.');
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  const summary = (row?: Row, m?: Record<number, number>) => {
    const lines: string[] = [];
    if (row) {
      const f = row.form;
      lines.push(f.reason ? 'اکسیژن و دما: اندازه‌گیری نشد' : 'اکسیژن ' + one(reading(f.oxygen)) + ' | دما ' + one(reading(f.temp)));
      if (f.lossKg?.trim()) lines.push('تلفات ' + one(reading(f.lossKg)) + ' کیلو');
      if (f.bioG?.trim()) lines.push('بیومتری ' + one(reading(f.bioG)) + ' گرم، ' + faDigits(f.bioN ?? '') + ' نمونه');
    }
    for (const [n, kg] of Object.entries(m ?? {})) lines.push('وعده ' + faDigits(n) + ': ' + one(kg) + ' کیلو');
    return lines;
  };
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
      days === 0
        ? 'امروز' + (slot === 'morning' ? ' صبح' : slot === 'evening' ? ' عصر' : '')
        : days === 1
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
        ? 'حد هشدار گذاشته نشده'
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
    // The one-pond page: a grouped row with the value field at its end, like the pond page (Mahdi 2026-12-09). A value
    // that needs «درست است؟» keeps the same row; the question sits under it inside the row (Mahdi 2026-12-09).
    const rowMode = list;
    const askSpec = needs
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
              : undefined;
    const control = (
      <View style={wide ? roundColumns[field] : rowMode && desk ? { width: fieldWidth } : undefined}>
        <NumberField
          compact={wide || rowMode}
          desk={rowMode && desk ? true : undefined}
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
                setFailure('هشدار ذخیره نشد.'),
              );
          }}
          returnKeyType="next"
          onSubmitEditing={() => (wide ? void save() : oxygen ? tempInput.current?.focus() : void save())}
          label={oxygen ? 'اکسیژن آب' : 'دمای آب'}
          value={form[field]}
          unit={oxygen ? 'میلی‌گرم در لیتر' : 'درجه سانتی‌گراد'}
          big={!wide && !list}
          helper={wide || rowMode ? undefined : helperSpans}
          trailing={
            wide &&
            !skip &&
            (oxygen && threshold !== null && Number.isFinite(value) && value >= 0 && value < threshold ? (
              <StatusPill tone="crit" label="بحرانی" />
            ) : form.confirmed[field] ? (
              <StatusPill tone="warn" label="غیرعادی" />
            ) : null)
          }
          error={rowMode ? undefined : shownError}
          onChangeValue={(text) => {
            const confirmed = { ...form.confirmed };
            delete confirmed[field];
            update({ ...form, [field]: text, confirmed });
          }}
          ask={rowMode ? undefined : askSpec}
        />
      </View>
    );
    if (!rowMode) return control;
    return (
      <FieldRow desk={!!desk} title={oxygen ? 'اکسیژن' : 'دما'} unit={oxygen ? 'میلی‌گرم در لیتر' : 'درجه'}
        helper={helperSpans} error={shownError}
        after={askSpec && (
          <View style={{ gap: 8 }} accessibilityLiveRegion="polite">
            <InlineWarning>{askSpec.question}</InlineWarning>
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
              <Button size="sm" label={askSpec.confirmLabel} onPress={askSpec.onConfirm} />
              <Button size="sm" kind="secondary" label="اصلاح" onPress={askSpec.onFix} />
            </View>
          </View>
        )}>
        {control}
      </FieldRow>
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
      error={checking && !when ? 'ساعت درست را بزنید؛ نمی‌شود بعد از الان باشد.' : undefined}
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
        {/* Mahdi, 2026-12-09: every reason stays in the list, «دلیل دیگر» too, so a change of mind is one tap away. */}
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
        ) : list ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <Chip
              accessibilityLabel="ساعت اندازه‌گیری"
              icon={ClockIcon}
              onPress={selectTime}
              label={clockLabel(form.time || now()) + (form.manualTime || saved ? '' : '، الان')}
            />
          </View>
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
          (!skip || !wide) && (list ? (
            <View onLayout={(e) => { lastRoom = Math.round(e.nativeEvent.layout.width); setRoom(lastRoom); }}
              style={cols ? { flexDirection: 'row', gap: 24, alignItems: 'flex-start' } : { gap: 24 }}>
              <View style={cols ? { flex: 1, flexBasis: 0, minWidth: 0, gap: 24 } : { gap: 24 }}>
                {locked ? (
                  <View style={{ gap: 8 }}>
                    <Section title={slotTitle} end={slotSwitch && <View testID={'loaded-' + (context.slot === 'evening' ? 'evening' : 'morning')}>{slotSwitch}</View>}>
                      {saved?.form.reason ? <ListRow title="اکسیژن و دما" value="اندازه‌گیری نشد" /> : null}
                      {!saved?.form.reason ? <ListRow title="اکسیژن" value={saved ? one(reading(saved.form.oxygen)) + ' میلی‌گرم در لیتر' : '—'} done /> : null}
                      {!saved?.form.reason ? <ListRow title="دما" value={saved ? one(reading(saved.form.temp)) + ' درجه' : '—'} done /> : null}
                      {saved?.form.lossKg?.trim() ? <ListRow title="تلفات امروز" value={one(reading(saved.form.lossKg)) + ' کیلو'} done /> : null}
                      {saved?.form.bioG?.trim() ? <ListRow title="بیومتری" value={one(reading(saved.form.bioG)) + ' گرم'} done /> : null}
                    </Section>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16 }}>
                      <LockSimpleIcon size={14} color={c.text3} />
                      <AzText variant="footnote" color="text3">ثبت شد. فقط صاحب مزرعه می‌تواند این عددها را اصلاح کند.</AzText>
                    </View>
                  </View>
                ) : (
                  <>
                    <Section title={slotTitle} end={slotSwitch && <View testID={'loaded-' + (context.slot === 'evening' ? 'evening' : 'morning')}>{slotSwitch}</View>}>
                      {number('oxygen')}
                      {number('temp')}
                      {!!openSkip && <ListRow title="اندازه‌گیری نشد" subtitle="دستگاه خراب بود یا استخر در دسترس نبود" chevron onPress={openSkip} />}
                    </Section>
                    {context.slot !== 'evening' && (
                      <Section title="تلفات و بیومتری">
                        <FieldRow desk={!!desk} title="تلفات امروز" unit="کیلوگرم" helper="اگر نبود خالی بگذارید">
                          {small(<NumberField compact desk={desk || undefined} big={false} label="تلفات امروز" value={form.lossKg ?? ''} decimals={1}
                            onChangeValue={(t) => update({ ...form, lossKg: t })} />)}
                        </FieldRow>
                        <FieldRow desk={!!desk} title="بیومتری" unit="گرم" helper="میانگین وزن، فقط روز بیومتری">
                          {small(<NumberField compact desk={desk || undefined} big={false} label="بیومتری" value={form.bioG ?? ''} decimals={2}
                            onChangeValue={(t) => update({ ...form, bioG: t })} />)}
                        </FieldRow>
                        {form.bioG?.trim() ? (
                          <FieldRow desk={!!desk} title="تعداد نمونه" error={!form.bioN?.trim() ? 'تعداد میگوی نمونه را بنویسید' : undefined}>
                            {small(<NumberField compact desk={desk || undefined} big={false} label="تعداد نمونه" value={form.bioN ?? ''} decimals={0}
                              onChangeValue={(t) => update({ ...form, bioN: t })} />)}
                          </FieldRow>
                        ) : null}
                      </Section>
                    )}
                  </>
                )}
              </View>
              {!!meals?.length && (
                <View style={cols ? { flex: 1, flexBasis: 0, minWidth: 0, gap: 24 } : { gap: 24 }}>
                  {/* Mahdi 2026-12-09: the expert writes the day's meals once, at the start of the day; they do not belong to
                      the morning or the evening reading. */}
                  <Section title="وعده‌های امروز">
                    {meals.map((m) => {
                      const time = m.time ? 'ساعت ' + faDigits(m.time.replace(/^0/, '')) : undefined;
                      if (m.done)
                        return <ListRow key={m.n} title={'وعده ' + faDigits(m.n)} subtitle={time} done={m.given != null}
                          value={m.given == null ? 'داده نشد' : one(m.given) + ' کیلو'} />;
                      return (
                        <FieldRow key={m.n} desk={!!desk} title={'وعده ' + faDigits(m.n)} unit={time}
                          helper={m.suggested != null ? 'پیشنهاد ' + one(m.suggested) + ' کیلو' : 'بدون پیشنهاد'}>
                          {small(<NumberField compact desk={desk || undefined} big={false} label={'وعده ' + faDigits(m.n)} value={form.meals?.[m.n] ?? ''}
                            decimals={1} onChangeValue={(t) => setMeal(m.n, t)} />)}
                        </FieldRow>
                      );
                    })}
                  </Section>
                  {!!onMeals && meals.some((m) => !m.done) && (
                    <Button size={desk ? 'desk' : 'lg'} kind="secondary" label="ثبت وعده‌ها" loading={busy}
                      disabled={!Object.keys(typedMeals()).length}
                      onPress={() => {
                        const m = typedMeals();
                        if (confirmCommit) setConfirm({ meals: m });
                        else void sendMeals(m);
                      }} />
                  )}
                </View>
              )}
            </View>
          ) : (
            <>
              {number('oxygen')}
              {number('temp')}
            </>
          ))
        )}
        {wide && <View style={roundColumns.time}>{clock}</View>}
        {wide && (
          <AzText variant="footnote" style={roundColumns.status}>
            {saved
              ? saved.form.reason
                ? 'اندازه‌گیری نشد'
                : 'وارد شد'
              : form.oxygen || form.temp || form.time
                ? 'نیمه‌کاره'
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
      {!wide && (
        <Sheet visible={!!confirm} title="مطمئنید؟" subtitle={pondTitle(pond.label)} cancelLabel="برگشت"
          onClose={() => setConfirm(null)}>
          <View style={{ gap: 6 }}>
            {summary(confirm?.row, confirm?.meals).map((l) => <AzText key={l}>{l}</AzText>)}
          </View>
          <SheetNote>این اطلاعات ثبت شود؟ بعد از ثبت، دیگر قابل ویرایش نیست. فقط صاحب مزرعه می‌تواند آن را اصلاح کند.</SheetNote>
          <Checkbox value={never} onValueChange={setNever} label="دیگر این پیام را نشان نده" />
          <Button full size="lg" label="بله، ثبت شود" loading={busy} onPress={() => {
            const pending = confirm;
            setConfirm(null);
            if (never) onNeverAsk?.();
            if (pending?.row) void commitRow(pending.row);
            else if (pending?.meals) void sendMeals(pending.meals);
          }} />
        </Sheet>
      )}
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
          cancelLabel="انصراف"
          // Mahdi, 2026-12-09 (Apple style): the confirm sits in the sheet's bar, like «Done» in iOS.
          doneLabel={storageFailed ? 'دوباره' : 'ثبت'}
          doneDisabled={!form.reason || !noteValid}
          onDone={() => void save()}
          subtitle={pondTitle(pond.label)}
          onClose={cancelSkip}
        >
          {skipFields}
          <SheetNote>
            {'این استخر در دور اکسیژن ' +
              (context.slot === 'evening' ? 'عصر' : 'صبح') +
              ' «اندازه‌گیری نشد» شمرده می‌شود و دلیلش در سابقه می‌ماند.'}
          </SheetNote>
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
