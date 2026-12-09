import { useCallback, useEffect, useMemo, useState } from 'react';
import { PageSkeleton } from '@/components/page-skeleton';
import { View } from 'react-native';
import {
  AzText,
  Button,
  Chip,
  InlineWarning,
  ListGroup,
  ListRow,
  SectionHeader,
  SegmentedControl,
  StatusPill,
  faDigits,
  formatNumber,
} from '@abziyar/ui';
import { CaretDownIcon, CloudArrowUpIcon, WarningIcon } from 'phosphor-react-native';
import { useSession } from '@/auth/session';
import { DeskTable } from '@/components/desk-table';
import { errorMessage } from '@/utils/api';
import { Picker } from './history-import';
import { download } from './history-parse';
import { pondTitle } from './model';

type Alert = {
  id: string;
  kind: 'oxygen' | 'mortality' | 'sync';
  pondId: string | null;
  pond: string | null;
  at: string;
  value: number | null;
  threshold: number | null;
  own: boolean;
  actionAt: string | null;
  by: string | null;
  recheck: { at: string; oxygen: number } | null;
  open: boolean;
  note: boolean;
  until: string | null;
};
type Filter = 'all' | 'open' | 'closed';

const one = (n: number) => faDigits(formatNumber(n, { decimals: 1 }));
const whole = (n: number) => faDigits(formatNumber(n));

/**
 * Boards م۹-۱ (phone) and م۹-۲ (desktop): every alert of the last 30 days, open ones first in mind but listed by time.
 * A row opens the pond it is about (م۹ note 3); a phone's silence has no pond and opens nothing.
 */
export function AlertHistory({ farmId, wide, zone, openPond }: {
  farmId: string;
  wide: boolean;
  zone: string;
  openPond: (id: string) => void;
}) {
  const session = useSession();
  const { peek } = session;
  const authed = session.status === 'signedIn' ? session.authed : null;
  const [items, setItems] = useState<Alert[] | null>(() => peek<Alert[]>('/me/farms/' + farmId + '/alert-history'));
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('all');
  const [pond, setPond] = useState<string>('all');
  const [picking, setPicking] = useState(false);
  const load = useCallback(async () => {
    if (!authed) return;
    setError(null);
    try {
      setItems(await authed<Alert[]>('/me/farms/' + farmId + '/alert-history'));
    } catch (e) {
      setError(errorMessage(e));
    }
  }, [authed, farmId]);
  useEffect(() => void load(), [load]);

  const fmt = useMemo(() => {
    const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('fa-IR', { timeZone: zone, ...o });
    const key = new Intl.DateTimeFormat('en-CA', { timeZone: zone });
    const clock = f({ hour: 'numeric', minute: '2-digit', hourCycle: 'h23' });
    const dm = f({ day: 'numeric', month: 'long' });
    const today = key.format(new Date());
    const yesterday = key.format(new Date(Date.now() - 86_400_000));
    return {
      clock: (iso: string) => clock.format(new Date(iso)),
      dayKey: (iso: string) => key.format(new Date(iso)),
      day: (iso: string) => {
        const k = key.format(new Date(iso));
        return k === today ? 'امروز' : k === yesterday ? 'دیروز' : dm.format(new Date(iso));
      },
    };
  }, [zone]);

  const all = items ?? [];
  const openCount = all.filter((a) => a.open).length;
  const ponds = useMemo(() => {
    const seen = new Map<string, string>();
    for (const a of all) if (a.pondId && a.pond) seen.set(a.pondId, a.pond);
    return [...seen].sort((a, b) => a[1].localeCompare(b[1], 'fa', { numeric: true }));
  }, [all]);
  const shown = all.filter(
    (a) => (filter === 'all' || (filter === 'open') === a.open) && (!wide || pond === 'all' || a.pondId === pond),
  );

  const hours = (a: Alert) => Math.max(1, Math.round((Date.parse(a.until!) - Date.parse(a.at)) / 3_600_000));
  const name = (a: Alert) => pondTitle(a.pond ?? '');
  const limit = (a: Alert, phone: boolean) =>
    (a.own ? (phone ? 'آستانه جدای استخر ' : 'آستانه جدا ') : 'آستانه ') +
    (a.kind === 'oxygen' ? one(a.threshold ?? 0) : whole(a.threshold ?? 0) + ' کیلو');
  const again = (a: Alert) => (a.recheck ? 'دوباره ' + fmt.clock(a.recheck.at) + ': ' + one(a.recheck.oxygen) : null);
  const action = (a: Alert) =>
    a.kind === 'sync'
      ? 'همه ثبت‌ها بعد رسیدند'
      : a.kind === 'mortality'
        ? a.note ? 'یادداشت کارشناس دارد' : '—'
        : a.actionAt
          ? 'هواده روشن شد ' + fmt.clock(a.actionAt) + (a.by ? ' | ' + a.by : '')
          : '—';
  const press = (a: Alert) => (a.pondId ? () => openPond(a.pondId!) : undefined);
  const segments = [
    { key: 'all' as const, label: 'همه' },
    { key: 'open' as const, label: 'باز (' + faDigits(openCount) + ')' },
    { key: 'closed' as const, label: 'بسته' },
  ];
  const problem = error && (
    <View style={{ gap: 8 }}>
      <InlineWarning>{error}</InlineWarning>
      <Button kind="plain" label="دوباره" onPress={() => void load()} />
    </View>
  );
  const empty = items && !shown.length && (
    <AzText color="text2">{filter === 'open' ? 'هشدار بازی نیست.' : 'در ۳۰ روز گذشته هشداری نبوده است.'}</AzText>
  );

  if (wide) {
    const exportRows = () =>
      download('هشدارها.csv', [
        ['زمان', 'هشدار', 'عدد و آستانه', 'اقدام', 'وضعیت'],
        ...shown.map((a) => [fmt.day(a.at) + ' ' + fmt.clock(a.at), title(a), figures(a), action(a), a.open ? 'باز' : 'بسته']),
      ]);
    function title(a: Alert) {
      return a.kind === 'sync'
        ? 'گوشی ' + (a.by ?? '') + ' ' + faDigits(hours(a)) + ' ساعت ارسال نکرد'
        : name(a) + ': ' + (a.kind === 'oxygen' ? 'اکسیژن' : 'تلفات');
    }
    function figures(a: Alert) {
      if (a.kind === 'sync') return fmt.clock(a.at) + ' تا ' + fmt.clock(a.until!);
      if (a.kind === 'mortality') return one(a.value ?? 0) + ' کیلو | ' + limit(a, false);
      return [one(a.value ?? 0), limit(a, false), again(a)].filter(Boolean).join(' | ');
    }
    return (
      <View style={{ gap: 20 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
          <View style={{ gap: 4 }}>
            <AzText variant="dTitle1" accessibilityRole="header">هشدارها</AzText>
            <AzText variant="subhead" color="text2">{faDigits(openCount) + ' هشدار باز | ۳۰ روز گذشته'}</AzText>
          </View>
          <Button kind="secondary" size="desk" label="خروجی جدول" onPress={exportRows} disabled={!shown.length} />
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {segments.map((s) => (
            <Chip key={s.key} label={s.label} selected={filter === s.key} onPress={() => setFilter(s.key)} />
          ))}
          <Chip
            label={pond === 'all' ? 'همه استخرها' : pondTitle(ponds.find(([id]) => id === pond)?.[1] ?? '')}
            icon={CaretDownIcon}
            onPress={() => setPicking(true)}
          />
        </View>
        {problem}
        {!!shown.length && (
          <DeskTable
            columns={[1.1, 2.2, 2, 2.6, 0.9]}
            head={['زمان', 'هشدار', 'عدد و آستانه', 'اقدام', 'وضعیت']}
            rows={shown.map((a) => ({
              key: a.id,
              onPress: press(a),
              label: title(a),
              cells: [
                fmt.day(a.at) + ' ' + fmt.clock(a.at),
                <AzText key="t" variant="dBody" weight={a.open ? 700 : 400}>{title(a)}</AzText>,
                figures(a),
                action(a),
                a.open ? <StatusPill key="s" tone="crit" label="باز" /> : 'بسته',
              ],
            }))}
          />
        )}
        {empty}
      {!items && !error && <PageSkeleton label="در حال دریافت هشدارها…" />}
        {picking && (
          <Picker
            title="استخر"
            options={[{ key: 'all', label: 'همه استخرها' }, ...ponds.map(([id, label]) => ({ key: id, label: pondTitle(label) }))]}
            value={pond}
            onPick={setPond}
            onClose={() => setPicking(false)}
          />
        )}
      </View>
    );
  }

  const groups: { day: string; rows: Alert[] }[] = [];
  for (const a of shown) {
    const k = fmt.dayKey(a.at);
    const g = groups.at(-1);
    if (g && fmt.dayKey(g.rows[0]!.at) === k) g.rows.push(a);
    else groups.push({ day: fmt.day(a.at), rows: [a] });
  }
  return (
    <View style={{ gap: 12 }}>
      <SegmentedControl segments={segments} value={filter} onChange={setFilter} />
      {problem}
      {groups.map((g) => (
        <View key={g.day} style={{ gap: 8 }}>
          <SectionHeader title={g.day} />
          <ListGroup>
            {g.rows.map((a) => (
              <ListRow
                key={a.id}
                icon={a.kind === 'sync' ? CloudArrowUpIcon : WarningIcon}
                strong={a.open}
                title={
                  a.kind === 'sync'
                    ? 'گوشی ' + (a.by ?? '') + ' ' + faDigits(hours(a)) + ' ساعت ارسال نکرد'
                    : a.kind === 'mortality'
                      ? name(a) + ': تلفات ' + one(a.value ?? 0) + ' کیلو'
                      : name(a) + ': اکسیژن ' + (a.open ? 'زیر آستانه' : one(a.value ?? 0))
                }
                titleEnd={a.open ? <StatusPill tone="crit" label="باز" /> : <StatusPill tone="neutral" icon={null} label="بسته" />}
                subtitle={
                  a.kind === 'sync'
                    ? fmt.clock(a.at) + ' تا ' + fmt.clock(a.until!) + ' | همه ثبت‌ها بعد رسیدند'
                    : a.kind === 'mortality'
                      ? [fmt.clock(a.at), limit(a, true), a.note ? 'یادداشت کارشناس دارد' : null].filter(Boolean).join(' | ')
                      : a.open
                        ? [fmt.clock(a.at), one(a.value ?? 0), a.actionAt ? 'هواده ' + fmt.clock(a.actionAt) + (a.by ? '، ' + a.by : '') : null, again(a)]
                            .filter(Boolean).join(' | ')
                        : fmt.clock(a.at) + ' | ' + limit(a, true)
                }
                onPress={press(a)}
                chevron
              />
            ))}
          </ListGroup>
        </View>
      ))}
      {empty}
      {!items && !error && <PageSkeleton label="در حال دریافت هشدارها…" />}
    </View>
  );
}
