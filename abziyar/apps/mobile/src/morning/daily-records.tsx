import { useEffect, useState } from 'react';
import { PageSkeleton } from '@/components/page-skeleton';
import { Platform, View } from 'react-native';
import type { OpResult, SyncOp } from '@abziyar/sync';
import {
  AzText,
  BackButton,
  Button,
  Card,
  faDigits,
  formatNumber,
  InlineWarning,
  ListGroup,
  ListRow,
  SegmentedControl,
  StatusPill,
  TopBar,
  useAz,
} from '@abziyar/ui';
import { LockSimpleIcon } from 'phosphor-react-native';
import { useSession } from '@/auth/session';
import { pondTitle, type Context, type Round } from './model';
import { ApiError } from '@/utils/api';
import { keys, read, write } from './storage';
import { clockAt, correctable, HistoryList, OwnerPill, ReportForm, useHistory, useReportOutbox, useReports } from './corrections';

type RecordData = {
  id: string;
  kind: string;
  pond: string | null;
  at: string;
  actor?: string | null;
  receivedAt?: string;
  version?: number;
  data: Record<string, unknown>;
  status?: 'waiting' | 'rejected' | 'received';
};
type Snapshot = { day: string; rows: RecordData[] };
type Local = { op?: SyncOp; result?: OpResult };
type Filter = 'all' | 'waiting' | 'rejected' | 'corrected' | 'reported';
const labels = { all: 'همه', waiting: 'در صف ارسال', rejected: 'پذیرفته نشد', corrected: 'اصلاح‌شده', reported: 'گزارش‌شده' };
const names: Record<string, string> = {
  water_readings: 'اکسیژن و دما',
  feedings: 'وعده',
  mortalities: 'تلفات',
  water_exchanges: 'تعویض آب',
  pond_notes: 'یادداشت',
  biometries: 'بیومتری',
  survival_estimates: 'برآورد بازماندگی',
  stock: 'انبار',
};
function summary(r: RecordData) {
  const d = r.data;
  const number = (key: string, unit: string) =>
    typeof d[key] === 'number' ? formatNumber(d[key]) + unit : '—';
  switch (r.kind) {
    case 'water_readings':
      return d.skipReason
        ? 'اندازه‌گیری نشد'
        : number('oxygenMgL', ' میلی‌گرم در لیتر') + ' | ' + number('tempC', ' درجه');
    case 'feedings':
      return d.skipReason ? 'غذا داده نشد | ' + d.skipReason : number('feedKg', ' کیلوگرم');
    case 'mortalities':
      return d.weightKg != null ? number('weightKg', ' کیلوگرم') : number('count', ' میگو');
    case 'water_exchanges':
      return number('percent', '٪');
    case 'pond_notes':
      return String(d.body);
    case 'biometries':
      return number('sampleCount', ' نمونه') + ' | ' + number('avgWeightG', ' گرم');
    case 'survival_estimates':
      return number('survivalPct', '٪');
    case 'stock':
      return String(d.name) + ' | ' + number('kg', ' کیلوگرم');
    default:
      return '';
  }
}
function kindName(row: RecordData) {
  return row.kind === 'feedings' ? 'وعده ' + faDigits(Number(row.data.meal)) : (names[row.kind] ?? row.kind);
}
function title(row: RecordData) {
  const name =
    row.kind === 'feedings' ? 'وعده ' + faDigits(Number(row.data.meal)) : (names[row.kind] ?? row.kind);
  return name + (row.pond ? '، استخر ' + faDigits(row.pond) : '');
}
const seenRows = new Map<string, RecordData[]>();
export function DailyRecords({
  farm,
  user,
  context,
  wide,
  onDetailChange,
}: {
  farm: string;
  user: string;
  context: Context;
  wide: boolean;
  /** A record's page replaces the list page: the parent hides its own title and back button meanwhile. */
  onDetailChange?: (open: boolean) => void;
}) {
  const { authed, peek } = useSession();
  // Rows seen earlier this session (or warmed by the home page) show at once; the fetch below then refreshes them.
  const memoKey = user + ':' + farm + ':' + context.day;
  const warm = () => {
    const snap = peek<Snapshot>('/me/farms/' + farm + '/records');
    return snap?.day === context.day ? [...snap.rows].sort((a, b) => b.at.localeCompare(a.at)) : undefined;
  };
  const [rows, setRowsState] = useState<RecordData[]>(() => seenRows.get(memoKey) ?? warm() ?? []);
  const setRows = (next: RecordData[]) => {
    seenRows.set(memoKey, next);
    setRowsState(next);
  };
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(() => !seenRows.has(memoKey) && !warm());
  const [filter, setFilter] = useState<Filter>('all');
  const [selected, select] = useState<string | null>(null);
  const [reload, refresh] = useState(0);
  useEffect(() => {
    let active = true;
    async function load() {
      const cacheKey = 'accepted-records:' + user + ':' + farm + ':' + context.day;
      let snap: Snapshot | null = null;
      let message = '';
      try {
        const data = await authed<Snapshot>('/me/farms/' + farm + '/records');
        if (data.day === context.day) {
          snap = data;
          await write(cacheKey, data);
        }
      } catch (e) {
        if (e instanceof ApiError && (e.status === 401 || e.status === 403)) {
          if (active) {
            setRows([]);
            setError('دسترسی به ثبت‌های این مزرعه برقرار نیست.');
            setLoading(false);
          }
          return;
        }
        if (Platform.OS !== 'web' && e instanceof ApiError && e.status === 0)
          snap = await read<Snapshot>(cacheKey);
        message = 'ثبت‌های سرور به‌روز نشدند.';
      }
      const all = new Map((snap?.rows ?? []).map((r) => [r.id, r]));
      const local: Local[] = [];
      for (const slot of ['', ':evening']) {
        const round = await read<Round>('round:' + user + ':' + farm + slot + ':' + context.day);
        for (const r of Object.values(round?.rows ?? {}))
          if (r.op) local.push({ op: r.op, result: r.receipt });
      }
      for (const key of await keys('feeding:' + user + ':' + farm + ':' + context.day + ':')) {
        const m = await read<{ rows: Record<string, Local> }>(key);
        local.push(...Object.values(m?.rows ?? {}));
      }
      for (const key of await keys('pond-op:' + user + ':' + farm + ':' + context.day + ':')) {
        const v = await read<Local>(key);
        if (v) local.push(v);
      }
      for (const { op, result } of local) {
        if (!op || op.kind !== 'create' || all.has(op.recordId)) continue;
        all.set(op.recordId, {
          id: op.recordId,
          kind: op.entity,
          at: op.occurredAt,
          data: op.data,
          pond: (context.directory ?? context.ponds).find((p) => p.id === op.data.pondId)?.label ?? null,
          status: !result ? 'waiting' : result.status === 'applied' || result.status === 'held' ? 'received' : 'rejected',
        });
      }
      if (active) {
        setRows([...all.values()].sort((a, b) => b.at.localeCompare(a.at)));
        setError(message);
        setLoading(false);
      }
    }
    void load().catch(() => {
      if (active) {
        setError('خواندن ثبت‌ها ممکن نشد.');
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [authed, user, farm, context, reload]);
  const status = (r: RecordData) =>
    r.status === 'waiting' ? 'در صف ارسال' : r.status === 'rejected' ? 'پذیرفته نشد' : 'رسید';
  const time = (s: string) =>
    new Intl.DateTimeFormat('fa-IR', {
      timeZone: context.timeZone,
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(s));
  // Boards ک۶-۱ to ک۶-۴: what this colleague reported, sent or still on the phone, and what the owner decided.
  const reports = useReports(farm, reload);
  const outbox = useReportOutbox(user, farm);
  const [reporting, setReporting] = useState(false);
  const reportOf = (id: string) => reports?.find((x) => x.mine && x.recordId === id) ?? null;
  const reported = (r: RecordData) => (r.version ?? 1) === 1 && (outbox.queued.some((q) => q.recordId === r.id) || !!reportOf(r.id));
  const visible = rows.filter(
    (r) =>
      filter === 'all' ||
      (filter === 'corrected' ? (r.version ?? 1) > 1 : filter === 'reported' ? reported(r) : r.status === filter),
  );
  const record = rows.find((r) => r.id === selected);
  const history = useHistory(farm, record?.kind ?? '', record?.id ?? '', !!record && (record.version ?? 1) > 1);
  const report = record ? reportOf(record.id) : null;
  const queued = !!record && outbox.queued.some((q) => q.recordId === record.id);
  const detail = !!record;
  useEffect(() => {
    onDetailChange?.(detail);
  }, [detail, onDetailChange]);
  useEffect(() => () => onDetailChange?.(false), [onDetailChange]);
  const { c } = useAz();
  const filters: Filter[] = wide ? ['all', 'corrected', 'reported'] : ['all', 'waiting', 'rejected'];
  const count = (k: Filter) =>
    k === 'corrected' ? rows.filter((r) => (r.version ?? 1) > 1).length : k === 'reported' ? rows.filter(reported).length : null;
  const corrected = !!record && (record.version ?? 1) > 1;
  const latest = corrected ? history?.versions[0] : undefined;
  return (
    <View style={{ gap: 16, flexGrow: 1 }}>
      {!!error && (
        <>
          <InlineWarning>{error}</InlineWarning>
          <Button kind="plain" label="دوباره" onPress={() => refresh((n) => n + 1)} />
        </>
      )}
      {record ? (
        <>
          {/* Board ک۸-۲: the record is its own page, titled by its kind, with one way back to the list. */}
          {wide ? (
            <>
              <BackButton label="ثبت‌های امروز" onPress={() => select(null)} />
              <AzText variant="dTitle1" accessibilityRole="header">{title(record)}</AzText>
            </>
          ) : (
            <View style={{ marginHorizontal: -16, marginTop: -2, marginBottom: -8 }}>
              <TopBar title={kindName(record)} start={<BackButton label="ثبت‌های امروز" onPress={() => select(null)} />} />
            </View>
          )}
          <Card gap={6}>
            <AzText variant="footnote" color="text2">
              {[kindName(record), record.pond ? pondTitle(record.pond) : null, 'امروز'].filter(Boolean).join(' | ')}
            </AzText>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <AzText variant="title2" weight={700} style={{ fontSize: 28, lineHeight: 36 }}>{summary(record)}</AzText>
              {corrected && <OwnerPill />}
            </View>
            <AzText variant="footnote" color="text2">
              {(corrected
                ? ['ساعت ' + time(record.at), latest ? 'اصلاح: ' + (latest.by ?? 'صاحب مزرعه') + '، ' + clockAt(latest.at, context.timeZone) : null]
                : ['ساعت ' + time(record.at), record.actor, status(record)]
              )
                .filter(Boolean)
                .join(' | ')}
            </AzText>
            {!corrected && record.receivedAt && (
              <AzText variant="footnote" color="text2">
                {'رسیدن به سرور | ' + time(record.receivedAt)}
              </AzText>
            )}
          </Card>
          {corrected ? (
            history && <HistoryList history={history} zone={context.timeZone} />
          ) : (
            <Card>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <LockSimpleIcon size={22} color={c.accent} />
                <View style={{ flex: 1, gap: 2 }}>
                  <AzText variant="headline">ثبت قفل است</AzText>
                  <AzText variant="subhead" color="text2">فقط صاحب مزرعه تا ۴۸ ساعت بعد از ثبت اصلاح می‌کند</AzText>
                </View>
              </View>
            </Card>
          )}
          {!corrected && (queued || report) && (
            <AzText variant="footnote" color="text2">
              {queued
                ? 'گزارش روی گوشی ذخیره شد و با برقراری اتصال به صاحب مزرعه می‌رسد.'
                : report?.resolution === 'kept'
                  ? 'صاحب مزرعه گزارش شما را دید و همین عدد را درست دانست.'
                  : 'گزارش به صاحب مزرعه رسید، ' + clockAt(report!.receivedAt, context.timeZone) + '. تا تصمیم او همین عدد در حساب‌هاست.'}
            </AzText>
          )}
          {!corrected && !queued && !report && correctable(record.kind) && record.status !== 'rejected' && (
            <View style={wide ? { alignItems: 'flex-start' } : { marginTop: 'auto' }}>
              <Button kind="secondary" full={!wide} size={wide ? 'desk' : 'lg'} label="گزارش اشتباه به صاحب مزرعه" onPress={() => setReporting(true)} />
            </View>
          )}
          {reporting && correctable(record.kind) && (
            <ReportForm
              kind={record.kind}
              values={record.data}
              pond={record.pond}
              at={record.at}
              zone={context.timeZone}
              wide={wide}
              onClose={() => setReporting(false)}
              onSend={async ({ proposed, note }) => {
                await outbox.send({ entity: record.kind as never, recordId: record.id, proposed, note });
                setReporting(false);
                refresh((n) => n + 1);
              }}
            />
          )}
        </>
      ) : (
        <>
          <SegmentedControl
            segments={filters.map((k) => ({ key: k, label: labels[k] + (count(k) == null ? '' : ' (' + faDigits(count(k)!) + ')') }))}
            value={filter}
            onChange={setFilter}
          />
          {visible.length > 0 ? (
            <ListGroup>
              {visible.map((r) => (
                <ListRow
                  key={r.id}
                  title={title(r)}
                  subtitle={[summary(r), time(r.at), status(r)].join(' | ')}
                  onPress={() => select(r.id)}
                  titleEnd={
                    (r.version ?? 1) > 1 ? (
                      <OwnerPill />
                    ) : reported(r) ? (
                      <StatusPill label="گزارش فرستاده شد" tone="neutral" icon={null} />
                    ) : undefined
                  }
                />
              ))}
            </ListGroup>
          ) : (
            loading ? <PageSkeleton label="در حال دریافت ثبت‌ها…" /> : <AzText color="text2">ثبتی برای نمایش نیست.</AzText>
          )}
        </>
      )}
    </View>
  );
}
