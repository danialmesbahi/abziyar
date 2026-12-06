import {
  AzText,
  Banner,
  Button,
  Card,
  Chip,
  faDigits,
  formatNumber,
  InlineWarning,
  ListGroup,
  ListRow,
  MotionModal,
  NumberField,
  SectionHeader,
  Sheet,
  StatusPill,
  TextField,
  useAz,
} from '@abziyar/ui';
import { uuidv7 } from '@abziyar/domain';
import { ClockIcon, LockSimpleIcon } from 'phosphor-react-native';
import { useCallback, useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSession } from '@/auth/session';
import { ApiError } from '@/utils/api';
import { read, write } from './storage';
import { pondTitle } from './model';

/** Records the owner may correct and a colleague may report (boards ک۶, م۸). */
export type Correctable = 'water_readings' | 'feedings' | 'mortalities' | 'water_exchanges' | 'biometries' | 'survival_estimates';
type Field = { key: string; label: string; unit: string; decimals: number; max: number };
export const FIELDS: Record<Correctable, Field[]> = {
  mortalities: [{ key: 'count', label: 'تلفات', unit: 'میگو', decimals: 0, max: 1_000_000 }],
  feedings: [{ key: 'feedKg', label: 'غذا', unit: 'کیلوگرم', decimals: 1, max: 1000 }],
  water_readings: [
    { key: 'oxygenMgL', label: 'اکسیژن', unit: 'میلی‌گرم در لیتر', decimals: 1, max: 20 },
    { key: 'tempC', label: 'دما', unit: 'درجه', decimals: 1, max: 45 },
  ],
  water_exchanges: [{ key: 'percent', label: 'تعویض آب', unit: 'درصد', decimals: 0, max: 100 }],
  biometries: [{ key: 'avgWeightG', label: 'میانگین وزن', unit: 'گرم', decimals: 1, max: 200 }],
  survival_estimates: [{ key: 'survivalPct', label: 'بازماندگی', unit: 'درصد', decimals: 0, max: 100 }],
};
export const correctable = (kind: string): kind is Correctable => kind in FIELDS;
/** What changes with it, said before the owner saves (م۸-۲ note 3). */
const DEPENDENT: Partial<Record<Correctable, string>> = {
  mortalities: 'عددهای وابسته، مثل بازماندگی، دوباره حساب می‌شوند.',
  feedings: 'عددهای وابسته، مثل ضریب تبدیل و انبار، دوباره حساب می‌شوند.',
  biometries: 'عددهای وابسته، مثل زی‌توده، دوباره حساب می‌شوند.',
  survival_estimates: 'عددهای وابسته، مثل زی‌توده، دوباره حساب می‌شوند.',
};
const DESK_DEPENDENT: Partial<Record<Correctable, string>> = {
  mortalities: 'بازماندگی و زی‌توده دوباره حساب می‌شوند.',
  feedings: 'ضریب تبدیل و انبار دوباره حساب می‌شوند.',
  biometries: 'زی‌توده و ضریب تبدیل دوباره حساب می‌شوند.',
  survival_estimates: 'زی‌توده و ضریب تبدیل دوباره حساب می‌شوند.',
};

/** «تلفات», «وعده ۲», «اکسیژن و دما». */
export function kindName(kind: string, values: Record<string, unknown>) {
  if (kind === 'feedings') return 'وعده ' + faDigits(Number(values.meal));
  return { mortalities: 'تلفات', water_readings: 'اکسیژن و دما', water_exchanges: 'تعویض آب', biometries: 'زیست‌سنجی', survival_estimates: 'بازماندگی' }[kind] ?? kind;
}
const num = (f: Field, v: unknown) => (typeof v === 'number' ? formatNumber(v, { decimals: f.decimals }) : '—');
/** «۵۰ میگو», «۵٫۰ کیلوگرم», «۲٫۸ و ۲۸٫۴»; `bare` leaves the unit out («۵۰»). */
export function valueText(kind: Correctable, values: Record<string, unknown>, bare = false) {
  const fields = FIELDS[kind];
  if (fields.length > 1) return fields.map((f) => num(f, values[f.key])).join(' و ');
  const f = fields[0]!;
  if (bare) return num(f, values[f.key]);
  return num(f, values[f.key]) + (f.unit === 'درصد' ? '٪' : ' ' + f.unit);
}
/** A record row as the server keeps it (snake case) to the values the forms use. */
export function fromRow(row: Record<string, unknown>) {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(row)) out[k.replace(/_([a-z])/g, (_, ch: string) => ch.toUpperCase())] = typeof v === 'string' && /^-?\d+(\.\d+)?$/.test(v) ? Number(v) : v;
  return out;
}

export function clockAt(at: string, zone: string) {
  return new Intl.DateTimeFormat('fa-IR', { hour: 'numeric', minute: '2-digit', hourCycle: 'h23', timeZone: zone }).format(new Date(at));
}
const dayMonth = (at: string, zone: string, weekday = false) =>
  new Intl.DateTimeFormat('fa-IR', { ...(weekday ? { weekday: 'long' as const } : {}), day: 'numeric', month: 'long', timeZone: zone }).format(new Date(at));
/** م۸-۱ note 2: «تا پنجشنبه ۸ آبان، ۱۰:۵۰ | ۴۷ ساعت مانده»; the window counts from when the record was made. */
export function deadline(at: string, zone: string, now = Date.now()) {
  const left = Date.parse(at) - now;
  const hours = Math.floor(left / 3_600_000);
  return {
    passed: left <= 0,
    long: 'تا ' + dayMonth(at, zone, true) + '، ' + clockAt(at, zone),
    short: 'تا ' + dayMonth(at, zone) + ' ' + clockAt(at, zone),
    plain: dayMonth(at, zone) + ' ' + clockAt(at, zone),
    left: hours >= 1 ? faDigits(hours) + ' ساعت مانده' : 'کمتر از یک ساعت مانده',
  };
}
export const recordedAt = (at: string, zone: string) => dayMonth(at, zone) + ' ' + clockAt(at, zone);

/** A colleague's report as the server lists it (GET /me/farms/:id/reports). */
export type Report = {
  id: string;
  entity: Correctable;
  recordId: string;
  proposed: Record<string, number> | null;
  note: string;
  author: string | null;
  sentAt: string;
  receivedAt: string;
  resolution: 'kept' | 'corrected' | null;
  resolvedAt: string | null;
  resolvedBy: string | null;
  mine: boolean;
  pond: string | null;
  version: number;
  record: Record<string, unknown>;
  actor: string | null;
  recordAt: string;
  recordReceivedAt: string;
  deadline: string;
};
export function useReports(farmId: string, revision = 0) {
  const { authed } = useSession();
  const [rows, setRows] = useState<Report[] | null>(null);
  useEffect(() => {
    let alive = true;
    void authed<Report[]>('/me/farms/' + farmId + '/reports')
      .then((r) => alive && setRows(r))
      .catch(() => alive && setRows((old) => old ?? []));
    return () => {
      alive = false;
    };
  }, [authed, farmId, revision]);
  return rows;
}

/** What the owner corrects: one record, its current version and values, and its deadline. */
export type Target = {
  entity: Correctable;
  recordId: string;
  version: number;
  pond: string | null;
  values: Record<string, unknown>;
  at: string;
  actor: string | null;
  deadline: string;
};
export const targetFromReport = (r: Report): Target => ({
  entity: r.entity,
  recordId: r.recordId,
  version: r.version,
  pond: r.pond,
  values: fromRow(r.record),
  at: r.recordAt,
  actor: r.actor,
  deadline: r.deadline,
});
const title = (t: Target) => kindName(t.entity, t.values) + (t.pond ? ' استخر ' + faDigits(t.pond) : '');

/**
 * «اصلاح با دلیل»: the sheet of م۸-۲ on a phone and the window of م۸-۵ on desktop. The number starts at the colleague's
 * proposal when there is a report; the reason is required and starts from the report's note.
 */
export function CorrectionForm({
  farmId,
  zone,
  target,
  report,
  wide,
  onClose,
  onDone,
}: {
  farmId: string;
  zone: string;
  target: Target;
  report?: Report | null;
  wide: boolean;
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  const { authed } = useSession();
  const { c, shadow } = useAz();
  const fields = FIELDS[target.entity];
  const start = (f: Field) => {
    const v = report?.proposed?.[f.key] ?? target.values[f.key];
    return typeof v === 'number' ? formatNumber(v, { decimals: f.decimals, grouping: false }) : '';
  };
  const [text, setText] = useState(() => Object.fromEntries(fields.map((f) => [f.key, start(f)])));
  const [values, setValues] = useState(() =>
    Object.fromEntries(fields.map((f) => [f.key, (report?.proposed?.[f.key] ?? target.values[f.key]) as number | undefined])),
  );
  const [reason, setReason] = useState(report ? 'گزارش کارشناس: ' + report.note : '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const changed = fields.filter((f) => values[f.key] !== undefined && !Number.isNaN(values[f.key]) && values[f.key] !== target.values[f.key]);
  const invalid = fields.some((f) => values[f.key] === undefined || Number.isNaN(values[f.key]) || values[f.key]! > f.max || values[f.key]! < 0);
  const ready = !invalid && changed.length > 0 && reason.trim().length > 0;
  const due = deadline(target.deadline, zone);
  async function save() {
    setBusy(true);
    setError('');
    try {
      const r = await authed<{ status: string; reason?: string }>('/me/farms/' + farmId + '/corrections', {
        method: 'POST',
        body: {
          entity: target.entity,
          recordId: target.recordId,
          baseVersion: target.version,
          data: Object.fromEntries(changed.map((f) => [f.key, values[f.key]])),
          reason: reason.trim(),
          reportId: report && !report.resolution ? report.id : null,
        },
      });
      if (r.status === 'applied') {
        onDone(title(target) + ' اصلاح شد. عدد قبلی در سابقه می‌ماند.');
        return;
      }
      setError(
        r.status === 'conflict'
          ? 'این ثبت در این فاصله اصلاح شده است. پنجره را ببندید و دوباره باز کنید.'
          : r.reason === 'edit_window_passed'
            ? 'مهلت اصلاح این ثبت تمام شده است.'
            : 'اصلاح ثبت نشد.',
      );
    } catch (e) {
      setError(e instanceof ApiError && e.status === 403 ? 'اصلاح فقط با صاحب مزرعه است.' : 'اصلاح ثبت نشد. اتصال را بررسی کنید و دوباره بزنید.');
    }
    setBusy(false);
  }
  const recorded = valueText(target.entity, target.values, true) + ' | ' + clockAt(target.at, zone);
  const inputs = fields.map((f) => (
    <NumberField
      key={f.key}
      desk={wide}
      big={!wide}
      label={fields.length > 1 ? f.label : kindName(target.entity, target.values)}
      unit={wide ? undefined : f.unit}
      unitInLabel={!wide}
      decimals={f.decimals}
      value={text[f.key] ?? ''}
      autoFocus={f === fields[0]}
      onChangeValue={(t, v) => {
        setText((o) => ({ ...o, [f.key]: t }));
        setValues((o) => ({ ...o, [f.key]: v }));
      }}
      error={values[f.key]! > f.max ? 'بیشتر از ' + formatNumber(f.max) + ' ممکن نیست.' : undefined}
      helper={
        wide
          ? f.unit
          : [
              'ثبت کارشناس: ' + (fields.length > 1 ? num(f, target.values[f.key]) + ' | ' + clockAt(target.at, zone) : recorded),
              ...(report?.proposed?.[f.key] != null ? ['پیشنهاد کارشناس: ' + num(f, report.proposed[f.key])] : []),
            ]
      }
    />
  ));
  const reasonField = <TextField desk={wide} label="دلیل" value={reason} onChangeText={setReason} maxLength={250} />;
  const effect = 'عدد قبلی در سابقه می‌ماند و کارشناس اصلاح را می‌بیند. ' + ((wide ? DESK_DEPENDENT : DEPENDENT)[target.entity] ?? '');
  const dirty = reason !== (report ? 'گزارش کارشناس: ' + report.note : '') || changed.length > 0;
  if (wide)
    return (
      <MotionModal visible maxWidth={640} onClose={onClose} keepOpen={dirty}>
        <View style={{ backgroundColor: c.raised, borderRadius: 28, padding: 32, gap: 20, boxShadow: shadow['3'] }}>
          <AzText variant="dTitle2" accessibilityRole="header">{'اصلاح ' + title(target)}</AzText>
          {report && (
            <View style={{ backgroundColor: c.fill1, borderRadius: 18, padding: 20, gap: 10 }}>
              <AzText variant="dFootnote" color="text2">{'گزارش ' + (report.author ?? 'همکار') + '، ' + clockAt(report.sentAt, zone)}</AzText>
              <ReportFacts report={report} target={target} zone={zone} wide />
            </View>
          )}
          <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
            {inputs.map((input) => (
              <View key={input.key} style={{ flex: 1 }}>{input}</View>
            ))}
            <View style={{ flex: fields.length > 1 ? 2 : 2 }}>{reasonField}</View>
          </View>
          <View style={{ gap: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <ClockIcon size={18} color={c.text2} />
              <AzText variant="dFootnote" color="text2">{'مهلت اصلاح ' + due.long + ' | ' + due.left}</AzText>
            </View>
            <AzText variant="dFootnote" color="text2">{effect}</AzText>
          </View>
          {!!error && <InlineWarning>{error}</InlineWarning>}
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Button
              size="desk"
              label={changed.length === 1 && fields.length === 1 ? 'ثبت اصلاح به ' + valueText(target.entity, values, true) : 'ثبت اصلاح'}
              disabled={!ready}
              loading={busy}
              onPress={() => void save()}
            />
            <Button size="desk" kind="secondary" label="انصراف" onPress={onClose} />
          </View>
        </View>
      </MotionModal>
    );
  return (
    <Sheet visible title={'اصلاح ' + title(target)} cancelLabel="انصراف" height={560} onClose={onClose} keepOpen={dirty}>
      <View style={{ gap: 16 }}>
        {inputs}
        {reasonField}
        <AzText variant="footnote" color="text2">{effect}</AzText>
        {!!error && <InlineWarning>{error}</InlineWarning>}
      </View>
      <View style={{ flexGrow: 1, minHeight: 16 }} />
      <Button full size="lg" label="ثبت اصلاح" disabled={!ready} loading={busy} onPress={() => void save()} />
    </Sheet>
  );
}

/** «ثبت‌شده / پیشنهاد کارشناس / توضیح» side by side (م۸-۱, م۸-۵). */
export function ReportFacts({ report, target, zone, wide }: { report: Report; target: Target; zone: string; wide?: boolean }) {
  const rows: [string, string][] = [
    ['ثبت‌شده', valueText(target.entity, target.values) + ' | ' + clockAt(target.at, zone)],
    ...(report.proposed ? ([['پیشنهاد کارشناس', valueText(target.entity, { ...target.values, ...report.proposed })]] as [string, string][]) : []),
    ['توضیح', report.note],
  ];
  return (
    <View style={{ gap: wide ? 10 : 6 }}>
      {rows.map(([k, v]) => (
        <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
          <AzText variant={wide ? 'dBody' : 'subhead'} color="text2">{k}</AzText>
          <AzText variant={wide ? 'dBody' : 'subhead'} style={{ flexShrink: 1, textAlign: 'left' }}>{v}</AzText>
        </View>
      ))}
    </View>
  );
}

/** The deadline row of م۸-۱ and م۸-۳, or the permanent lock of م۸-۴. */
export function DeadlineRow({ target, zone }: { target: Target; zone: string }) {
  const { c } = useAz();
  const due = deadline(target.deadline, zone);
  return (
    <ListGroup>
      <ListRow
        lead={due.passed ? <LockSimpleIcon size={22} color={c.accent} /> : <ClockIcon size={22} color={c.accent} />}
        title={due.passed ? 'مهلت اصلاح تمام شد' : 'مهلت اصلاح'}
        subtitle={due.passed ? 'ثبت ' + recordedAt(target.at, zone) + ' | مهلت تا ' + due.plain : due.long + ' | ' + due.left}
      />
    </ListGroup>
  );
}

type Version = { version: number; values: Record<string, unknown>; by: string | null; at: string; reason: string | null; kind: 'recorded' | 'corrected' };
export type History = { entity: Correctable; version: number; deadline: string; receivedAt: string; versions: Version[] };
export function useHistory(farmId: string, entity: string, recordId: string, enabled: boolean) {
  const { authed } = useSession();
  const [history, setHistory] = useState<History | null>(null);
  useEffect(() => {
    if (!enabled || !correctable(entity)) return;
    let alive = true;
    void authed<History>('/me/farms/' + farmId + '/records/' + entity + '/' + recordId + '/history')
      .then((h) => alive && setHistory(h))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [authed, farmId, entity, recordId, enabled]);
  return history;
}
/** Board ک۶-۴ «سابقه»: every version, newest first; nothing changes silently. */
export function HistoryList({ history, zone }: { history: History; zone: string }) {
  const [latest] = history.versions;
  return (
    <>
      <SectionHeader title="سابقه" />
      <ListGroup>
        {history.versions.map((v) => (
          <ListRow
            key={v.version}
            title={'نسخه ' + faDigits(v.version) + (v === latest ? '، فعلی' : '')}
            subtitle={[
              valueText(history.entity, v.values, true),
              (v.kind === 'corrected' ? 'اصلاح ' : 'ثبت ') + (v.by ?? '') + ' ' + clockAt(v.at, zone),
              v.reason ? 'دلیل: ' + v.reason.replace(/^گزارش کارشناس: /, 'گزارش کارشناس، ') : null,
              v === latest ? null : 'جایگزین شد',
            ]
              .filter(Boolean)
              .join(' | ')}
          />
        ))}
      </ListGroup>
    </>
  );
}
export const OwnerPill = () => <StatusPill label="اصلاح مالک" tone="neutral" icon={null} />;

/* ——— The colleague's side (ک۶-۳): reports wait on the phone until the server has them, like any record. ——— */

type Outgoing = { id: string; entity: Correctable; recordId: string; proposed: Record<string, number> | null; note: string; occurredAt: string };
const outboxKey = (user: string, farm: string) => 'report-outbox:' + user + ':' + farm;
/** Reports sent from this phone that the server has not confirmed yet; each try sends them again, oldest first. */
export function useReportOutbox(user: string, farm: string) {
  const { authed } = useSession();
  const [queued, setQueued] = useState<Outgoing[]>([]);
  const flush = useCallback(async () => {
    const list = (await read<Outgoing[]>(outboxKey(user, farm))) ?? [];
    const left: Outgoing[] = [];
    for (const r of list) {
      try {
        await authed('/me/farms/' + farm + '/reports', { method: 'POST', body: r });
      } catch (e) {
        // Kept only while it may still go through: no connection yet, or the record itself still on its way.
        if (!(e instanceof ApiError) || e.status === 0 || e.status === 404 || e.status >= 500) left.push(r);
      }
    }
    await write(outboxKey(user, farm), left);
    setQueued(left);
  }, [authed, user, farm]);
  useEffect(() => {
    void flush();
  }, [flush]);
  const send = useCallback(
    async (r: Omit<Outgoing, 'id' | 'occurredAt'>) => {
      const list = (await read<Outgoing[]>(outboxKey(user, farm))) ?? [];
      await write(outboxKey(user, farm), [...list, { ...r, id: uuidv7(), occurredAt: new Date().toISOString() }]);
      await flush();
    },
    [user, farm, flush],
  );
  return { queued, send, flush };
}

const NOTES = ['یک صفر اضافه', 'استخر اشتباه', 'ساعت اشتباه'];
/** Board ک۶-۳ «گزارش اشتباه»: an optional right number and a required note; the record itself does not change. */
export function ReportForm({
  kind,
  values,
  pond,
  at,
  zone,
  wide,
  onClose,
  onSend,
}: {
  kind: Correctable;
  values: Record<string, unknown>;
  pond: string | null;
  at: string;
  zone: string;
  wide: boolean;
  onClose: () => void;
  onSend: (r: { proposed: Record<string, number> | null; note: string }) => Promise<void>;
}) {
  const { c, shadow } = useAz();
  const fields = FIELDS[kind];
  const [text, setText] = useState<Record<string, string>>({});
  const [numbers, setNumbers] = useState<Record<string, number>>({});
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const proposed = Object.fromEntries(Object.entries(numbers).filter(([, v]) => !Number.isNaN(v)));
  const tooBig = fields.some((f) => (proposed[f.key] ?? 0) > f.max);
  const ready = note.trim().length > 0 && !tooBig;
  const name = kindName(kind, values) + (pond ? ' استخر ' + faDigits(pond) : '');
  const summary = name + ' | ' + valueText(kind, values) + ' | ' + clockAt(at, zone);
  const body = (
    <View style={{ gap: 16 }}>
      <AzText variant={wide ? 'dFootnote' : 'footnote'} color="text2">{summary}</AzText>
      {fields.map((f) => (
        <NumberField
          key={f.key}
          desk={wide}
          big={!wide}
          label={fields.length > 1 ? f.label + '، عدد درست به نظر شما' : 'عدد درست به نظر شما'}
          unit={f.unit}
          unitInLabel
          decimals={f.decimals}
          value={text[f.key] ?? ''}
          onChangeValue={(t, v) => {
            setText((o) => ({ ...o, [f.key]: t }));
            setNumbers((o) => ({ ...o, [f.key]: v }));
          }}
          error={(proposed[f.key] ?? 0) > f.max ? 'بیشتر از ' + formatNumber(f.max) + ' ممکن نیست.' : undefined}
          helper="اختیاری"
        />
      ))}
      <View style={{ gap: 10 }}>
        <TextField desk={wide} label="توضیح" value={note} onChangeText={setNote} maxLength={250} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {NOTES.map((n) => (
            <Chip key={n} label={n} selected={note === n} onPress={() => setNote(n)} />
          ))}
        </ScrollView>
      </View>
      <AzText variant={wide ? 'dFootnote' : 'footnote'} color="text2">
        {'ثبت عوض نمی‌شود و تا تصمیم صاحب مزرعه همان ' + valueText(kind, values, true) + ' در حساب‌هاست.'}
      </AzText>
    </View>
  );
  const send = async () => {
    setBusy(true);
    await onSend({ proposed: Object.keys(proposed).length ? proposed : null, note: note.trim() });
    setBusy(false);
  };
  const button = (
    <Button full={!wide} size={wide ? 'desk' : 'lg'} label="فرستادن به صاحب مزرعه" disabled={!ready} loading={busy} onPress={() => void send()} />
  );
  const dirty = note.length > 0 || Object.keys(text).some((k) => text[k]);
  if (wide)
    return (
      <MotionModal visible maxWidth={520} onClose={onClose} keepOpen={dirty}>
        <View style={{ backgroundColor: c.raised, borderRadius: 22, padding: 24, gap: 16, boxShadow: shadow['3'] }}>
          <AzText variant="dTitle2">گزارش اشتباه</AzText>
          {body}
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {button}
            <Button kind="secondary" size="desk" label="انصراف" onPress={onClose} />
          </View>
        </View>
      </MotionModal>
    );
  return (
    <Sheet visible title="گزارش اشتباه" cancelLabel="انصراف" height={600} onClose={onClose} keepOpen={dirty}>
      {body}
      <View style={{ flexGrow: 1, minHeight: 16 }} />
      {button}
    </Sheet>
  );
}

/* ——— The owner's side: the report page (م۸-۱) and a record's page (م۸-۳, م۸-۴) on a phone. ——— */

export type OwnerDetail = { report: Report | null; target: Target; back: { label: string; onPress: () => void } };
const localDay = (at: string, zone: string) => new Intl.DateTimeFormat('sv-SE', { timeZone: zone }).format(new Date(at));
function dayWord(at: string, zone: string) {
  const today = localDay(new Date().toISOString(), zone);
  const d = localDay(at, zone);
  if (d === today) return 'امروز';
  if (Date.parse(today) - Date.parse(d) === 86_400_000) return 'دیروز';
  return dayMonth(at, zone);
}
export const detailTitle = (d: OwnerDetail) => (d.report ? 'گزارش اشتباه' : title(d.target).replace(' استخر', '، استخر'));

export function OwnerDetailBody({ farmId, detail, zone }: { farmId: string; detail: OwnerDetail; zone: string }) {
  const { report, target } = detail;
  const history = useHistory(farmId, target.entity, target.recordId, target.version > 1);
  const passed = deadline(target.deadline, zone).passed;
  return (
    <>
      <Card gap={6}>
        {report ? (
          <>
            <AzText variant="footnote" color="text2">{(report.author ?? 'همکار') + '، کارشناس مزرعه | ' + clockAt(report.sentAt, zone)}</AzText>
            <AzText variant="headline">{title(target) + ' اشتباه ثبت شده است'}</AzText>
            <View style={{ marginTop: 6 }}>
              <ReportFacts report={report} target={target} zone={zone} />
            </View>
          </>
        ) : (
          <>
            <AzText variant="footnote" color="text2">
              {[kindName(target.entity, target.values), target.pond ? pondTitle(target.pond) : null, dayWord(target.at, zone)].filter(Boolean).join(' | ')}
            </AzText>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <AzText variant="title2" weight={700} style={{ fontSize: 28, lineHeight: 36 }}>{valueText(target.entity, target.values)}</AzText>
              {target.version > 1 && <OwnerPill />}
            </View>
            <AzText variant="footnote" color="text2">{['ساعت ' + clockAt(target.at, zone), target.actor].filter(Boolean).join(' | ')}</AzText>
          </>
        )}
      </Card>
      <DeadlineRow target={target} zone={zone} />
      {passed && !report && (
        <AzText variant="footnote" color="text2" style={{ paddingHorizontal: 4 }}>این ثبت دیگر برای هیچ‌کس اصلاح‌پذیر نیست.</AzText>
      )}
      {history && history.versions.length > 1 && <HistoryList history={history} zone={zone} />}
    </>
  );
}

/** The bottom of م۸-۱ («اصلاح عدد», «رد گزارش، همان ۵۰ بماند») and م۸-۳ («اصلاح»); nothing once the window is over (م۸-۴). */
export function OwnerDetailFooter({ detail, zone, busy, onEdit, onKeep }: { detail: OwnerDetail; zone: string; busy: boolean; onEdit: () => void; onKeep: () => void }) {
  const passed = deadline(detail.target.deadline, zone).passed;
  if (detail.report)
    return (
      <View style={{ gap: 4 }}>
        {!passed && <Button full size="lg" label="اصلاح عدد" onPress={onEdit} />}
        <Button full kind="plain" label={'رد گزارش، همان ' + valueText(detail.target.entity, detail.target.values, true) + ' بماند'} loading={busy} onPress={onKeep} />
      </View>
    );
  if (passed) return null;
  return <Button full size="lg" kind="secondary" label="اصلاح" onPress={onEdit} />;
}

/** Today's notice of each open report (م۸-۱ entry): on a phone it opens the report page, on desktop the window of م۸-۵. */
export function ReportBanners({ reports, zone, wide, busy, onOpen, onKeep }: { reports: Report[]; zone: string; wide: boolean; busy: string | null; onOpen: (r: Report) => void; onKeep: (r: Report) => void }) {
  return (
    <>
      {reports.map((r) => {
        const t = targetFromReport(r);
        return (
          <Banner
            key={r.id}
            kind="warn"
            title={'گزارش اشتباه از ' + (r.author ?? 'همکار') + '، ' + clockAt(r.sentAt, zone)}
            actions={
              <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                <Button size={wide ? 'deskSm' : 'sm'} label={deadline(r.deadline, zone).passed ? 'دیدن' : 'بررسی و اصلاح'} onPress={() => onOpen(r)} />
                {wide && (
                  <Button size="deskSm" kind="secondary" label={'رد گزارش، همان ' + valueText(t.entity, t.values, true) + ' بماند'} loading={busy === r.id} onPress={() => onKeep(r)} />
                )}
              </View>
            }
          >
            {title(t) + ': ' + valueText(t.entity, t.values) + (r.proposed ? '، پیشنهاد ' + valueText(t.entity, { ...t.values, ...r.proposed }, true) : '') + ' | ' + r.note}
          </Banner>
        );
      })}
    </>
  );
}
