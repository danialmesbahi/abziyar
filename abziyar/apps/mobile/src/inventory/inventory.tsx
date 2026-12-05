import { useCallback, useEffect, useRef, useState } from 'react';
import { PlusIcon } from 'phosphor-react-native';
import { AppState, Platform, View } from 'react-native';
import {
  AzText,
  Button,
  Card,
  ChoiceList,
  faDigits,
  formatNumber,
  Chip,
  Facts,
  InlineWarning,
  latinDigits,
  MotionModal,
  StatTile,
  useAz,
  ListGroup,
  ListRow,
  parseNumber,
  SectionHeader,
  SegmentedControl,
  Sheet,
  StatusPill,
  TextField,
} from '@abziyar/ui';
import { useSession, type Me } from '@/auth/session';
import { ApiError } from '@/utils/api';
import { keys, read, write } from '@/morning/storage';
import { newId } from '@/morning/use-round';

type Item = { id: string; name: string; balance: number; bagKg: number; dailyUse: number };
type Movement = {
  id: string;
  name: string;
  actor: string | null;
  kg: number;
  kind: 'received' | 'counted' | 'consumed';
  day: string;
  at?: string;
  reason?: string;
  /** A consumption row is one meal round: its number and how many ponds it fed. */
  meal?: number | null;
  ponds?: number | null;
};
export type InventoryData = { asOf: string; day: string; timeZone?: string; items: Item[]; movements: Movement[] };
type Entry = {
  id: string;
  localDate: string;
  item: { id: string } | { name: string; bagKg: number };
  kind: 'received' | 'counted';
  quantity: number;
  reason?: string;
  expectedBalance?: number;
};
type Mode = Entry['kind'];
const movementName = { received: 'ورود خوراک', counted: 'اصلاح موجودی', consumed: 'مصرف وعده' };
const weight = (n: number) => (n < 0 ? 'منفی ' : '') + formatNumber(Math.abs(n));
/** A typed amount as the board shows it while typing: Persian digits with «٬» thousands («۱٬۲۰۰»). */
const grouped = (typed: string) => {
  const [int = '', frac] = typed.split('.');
  return faDigits(int.replace(/\B(?=(\d{3})+(?!\d))/g, '٬') + (frac === undefined ? '' : '٫' + frac));
};
/** Days of feed left at or under which the desktop table marks a feed «کم» (board ب۱-۳: ۶ days is low, ۱۱ is not). */
const LOW_DAYS = 7;
const coverage = (item: Item) =>
  item.dailyUse > 0 ? Math.max(0, Math.floor(item.balance / item.dailyUse)) : null;
const asDate = (date: string) =>
  new Intl.DateTimeFormat('fa-IR', { month: 'long', day: 'numeric', timeZone: 'UTC' }).format(new Date(date));
const clock = (at: string, timeZone?: string) =>
  new Intl.DateTimeFormat('fa-IR', { hour: 'numeric', minute: '2-digit', hourCycle: 'h23', timeZone }).format(new Date(at));
/** Today's movement shows its time, yesterday's «دیروز», older ones their date (frame پ-۵). */
function when(m: Movement, data: InventoryData) {
  if (m.day === data.day && m.at) return clock(m.at, data.timeZone);
  const yesterday = new Date(Date.parse(data.day + 'T12:00:00Z') - 86400000).toISOString().slice(0, 10);
  return m.day === yesterday ? 'دیروز' : asDate(m.day);
}
/** «خوراک پرورش، دانه ۳» reads «دانه ۳» in a movement line. */
const shortName = (name: string) => name.split('، ').pop() ?? name;

export function Inventory({ farm, user, wide }: { farm: Me['farms'][number]; user: string; wide: boolean }) {
  const { authed } = useSession();
  const endpoint = '/me/farms/' + farm.id + '/inventory';
  const scope = 'inventory:' + user + ':' + farm.id;
  const [data, setData] = useState<InventoryData | null>(null);
  const [error, setError] = useState('');
  const [pendingCount, setPendingCount] = useState(0);
  const [mode, setMode] = useState<Mode | null>(null);
  const [working, setWorking] = useState(false);
  const [rejectedEntries, setRejectedEntries] = useState<Entry[]>([]);
  const [amending, setAmending] = useState<Entry | null>(null);
  const canCount = farm.role === 'storekeeper' || (farm.role === 'farm_expert' && !!farm.hasStorekeeperRole);
  const writable = farm.role === 'farm_expert' || canCount;
  const mounted = useRef(false);
  const queue = useRef(Promise.resolve());
  const refresh = useCallback(() => {
    const run = queue.current.then(async () => {
      const pendingKeys = writable ? await keys(scope + ':pending:') : [];
      const pending: Entry[] = [];
      for (const key of pendingKeys.reverse()) {
        const op = await read<Entry>(key);
        if (op && (op.kind === 'received' || canCount)) pending.push(op);
      }
      const rejectedList = async () => {
        const entries = await Promise.all((await keys(scope + ':rejected:')).map((key) => read<Entry>(key)));
        if (mounted.current) setRejectedEntries(entries.filter((e): e is Entry => !!e));
      };
      await rejectedList();
      if (mounted.current) setPendingCount(pending.length);
      try {
        let rejected: Entry | undefined;
        for (const op of pending) {
          try {
            await authed(endpoint + '/entries', { body: op });
          } catch (e) {
            if (!(e instanceof ApiError) || ![400, 409].includes(e.status)) throw e;
            await write(scope + ':rejected:' + op.id, op);
            rejected = op;
          }
        }
        const result = await authed<InventoryData>(endpoint);
        await write(scope + ':cache', result);
        for (const op of pending) await write(scope + ':pending:' + op.id, null);
        await rejectedList();
        if (mounted.current) {
          setData(result);
          setError(rejected ? 'یک ثبت انبار پذیرفته نشد. جزئیات ثبت را بررسی کنید.' : '');
          setPendingCount(0);
        }
      } catch (e) {
        const offline = e instanceof ApiError && e.status === 0;
        if (offline && Platform.OS !== 'web') {
          const cache = await read<InventoryData>(scope + ':cache');
          if (mounted.current && cache) {
            const items = cache.items.map((i) => ({ ...i }));
            const already = new Set(cache.movements.map((m) => m.id));
            for (const op of pending) {
              if (already.has(op.id)) continue;
              const ref = op.item;
              let item = items.find((i) => ('id' in ref ? i.id === ref.id : i.name === ref.name));
              if (!item && 'name' in ref) {
                item = { id: op.id, name: ref.name, bagKg: ref.bagKg, balance: 0, dailyUse: 0 };
                items.push(item);
              }
              if (item) item.balance = op.kind === 'received' ? item.balance + op.quantity : op.quantity;
            }
            setData({ ...cache, items });
          }
        }
        if (mounted.current) {
          if (e instanceof ApiError && (e.status === 401 || e.status === 403)) setData(null);
          setError(offline ? 'اتصال برقرار نیست.' : 'اطلاعات انبار دریافت نشد. دوباره تلاش کنید.');
        }
      }
    });
    queue.current = run.catch(() => {
      if (mounted.current) setError('خواندن اطلاعات این دستگاه ممکن نشد.');
    });
    return queue.current;
  }, [authed, endpoint, scope, writable, canCount]);
  useEffect(() => {
    mounted.current = true;
    void refresh();
    const active = AppState.addEventListener('change', (v) => {
      if (v === 'active') void refresh();
    });
    const online = () => {
      void refresh();
    };
    if (Platform.OS === 'web') window.addEventListener('online', online);
    return () => {
      mounted.current = false;
      active.remove();
      if (Platform.OS === 'web') window.removeEventListener('online', online);
    };
  }, [refresh]);
  const submitLock = useRef(false);
  async function submit(entry: Entry) {
    if (submitLock.current) return;
    submitLock.current = true;
    setWorking(true);
    try {
      if (Platform.OS === 'web') {
        await authed(endpoint + '/entries', { body: entry });
      } else {
        await write(scope + ':pending:' + entry.id, entry);
      }
      if (amending) {
        await write(scope + ':rejected:' + amending.id, null);
        setAmending(null);
      }
      if (mounted.current) setMode(null);
      await refresh();
    } catch (e) {
      if (mounted.current)
        setError(
          e instanceof ApiError && e.status === 409
            ? 'موجودی تغییر کرده است. موجودی را بازخوانی کنید.'
            : 'ثبت انجام نشد. دوباره تلاش کنید.',
        );
    } finally {
      submitLock.current = false;
      if (mounted.current) setWorking(false);
    }
  }
  const openForm = (next: Mode) => {
    setError('');
    setMode(next);
  };
  const deskActions = wide && data && (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {canCount && data.items.length > 0 && (
        <Button label="شمارش و اصلاح موجودی" kind="secondary" size="desk" onPress={() => openForm('counted')} />
      )}
      {writable && <Button label="ورود خوراک" size="desk" onPress={() => openForm('received')} />}
    </View>
  );
  return (
    <>
      <View style={wide ? { flexDirection: 'row', alignItems: 'flex-start', gap: 16 } : undefined}>
      <View style={{ gap: wide ? 4 : 2, marginBottom: wide ? 0 : 2, flex: wide ? 1 : undefined }}>
        <AzText variant={wide ? 'dTitle1' : 'largeTitle'} accessibilityRole="header" style={wide ? undefined : { letterSpacing: -0.2 }}>
          انبار
        </AzText>
        <AzText variant="subhead" color="text2">
          {wide
            ? farm.name + (data ? ' | موجودی تا ' + clock(data.asOf, data.timeZone) : '')
            : data
              ? 'موجودی تا ' + clock(data.asOf, data.timeZone) + ' امروز'
              : farm.name}
        </AzText>
      </View>
      {deskActions}
      </View>
      {!!error && (
        <View style={{ gap: 8 }}>
          <InlineWarning>{error}</InlineWarning>
          <Button kind="plain" label="دوباره" onPress={() => void refresh()} />
        </View>
      )}
      {data && rejectedEntries.length > 0 && (
        <>
          <SectionHeader title="ثبت‌های پذیرفته‌نشده" />
          <ListGroup>
            {rejectedEntries.map((entry) => (
              <ListRow
                key={entry.id}
                title={movementName[entry.kind]}
                value={weight(entry.quantity) + ' کیلوگرم'}
                subtitle={entry.reason ?? asDate(entry.localDate)}
                onPress={
                  writable && (entry.kind === 'received' || canCount)
                    ? () => {
                        setAmending(entry);
                        setMode(entry.kind);
                        setError('');
                      }
                    : undefined
                }
              />
            ))}
          </ListGroup>
        </>
      )}
      {!!pendingCount && <AzText color="text2">{faDigits(pendingCount) + ' ثبت در صف ارسال'}</AzText>}
      {data && (
        <>
          {data.items.length && wide ? (
            <DeskTable
              columns={[1.4, 1, 1, 1, 1]}
              head={['خوراک', 'موجودی', 'مصرف روزانه', 'کافی برای', 'وضعیت']}
              rows={data.items.map((item) => {
                const days = coverage(item);
                return {
                  key: item.id,
                  cells: [
                    item.name,
                    weight(item.balance) + ' کیلو',
                    item.dailyUse > 0 ? weight(item.dailyUse) + ' کیلو' : '—',
                    item.balance < 0 || days == null ? '—' : 'حدود ' + faDigits(days) + ' روز',
                    item.balance < 0 ? (
                      <StatusPill tone="warn" label="منفی" icon={null} />
                    ) : days != null && days <= LOW_DAYS ? (
                      <StatusPill tone="warn" label="کم" icon={null} />
                    ) : null,
                  ],
                };
              })}
            />
          ) : data.items.length ? (
            <ListGroup>
              {data.items.map((item) => {
                const days = coverage(item);
                return (
                  <ListRow
                    key={item.id}
                    title={item.name}
                    value={weight(item.balance) + ' کیلوگرم'}
                    subtitle={
                      item.balance < 0
                        ? 'ورود خوراک ثبت نشده؟'
                        : days == null
                          ? undefined
                          : 'کافی برای حدود ' + faDigits(days) + ' روز'
                    }
                    titleEnd={item.balance < 0 ? <StatusPill tone="warn" label="موجودی منفی" icon={null} /> : undefined}
                  />
                );
              })}
            </ListGroup>
          ) : (
            <Card>
              <AzText color="text2">هنوز خوراکی در انبار ثبت نشده است.</AzText>
            </Card>
          )}
          {canCount && !wide && data.items.length > 0 && (
            <Button
              label="شمارش و اصلاح موجودی"
              kind="secondary"
              onPress={() => {
                setError('');
                setMode('counted');
              }}
            />
          )}
          {data.movements.length > 0 && (
            <>
              <SectionHeader title="گردش‌های اخیر" />
              {wide ? (
                <DeskTable
                  columns={[1.2, 1, 1.4, 1, 1.2]}
                  head={['گردش', 'مقدار', 'خوراک یا استخرها', 'ثبت‌کننده', 'زمان']}
                  rows={data.movements.map((m) => {
                    const round = m.kind === 'consumed' && m.meal != null;
                    return {
                      key: m.id,
                      sub: m.reason,
                      cells: [
                        movementName[m.kind] + (round ? ' ' + faDigits(m.meal!) : ''),
                        (m.kg < 0 ? 'منفی ' : '') + formatNumber(Math.abs(m.kg), { decimals: round ? 1 : undefined }) + ' کیلو',
                        round ? (m.ponds ? faDigits(m.ponds) + ' استخر' : '—') : shortName(m.name),
                        m.actor ?? '—',
                        when(m, data),
                      ],
                    };
                  })}
                />
              ) : (
              <ListGroup>
                {data.movements.map((m) => {
                  const round = m.kind === 'consumed' && m.meal != null;
                  return (
                    <ListRow
                      key={m.id}
                      title={movementName[m.kind] + (round ? ' ' + faDigits(m.meal!) : '')}
                      value={round ? (m.kg < 0 ? 'منفی ' : '') + formatNumber(Math.abs(m.kg), { decimals: 1 }) : weight(m.kg)}
                      subtitle={[
                        round ? (m.ponds ? faDigits(m.ponds) + ' استخر' : null) : shortName(m.name),
                        m.actor,
                        when(m, data),
                        m.reason,
                      ]
                        .filter(Boolean)
                        .join(' | ')}
                    />
                  );
                })}
              </ListGroup>
              )}
            </>
          )}
          {writable && !wide && (
            <>
              {/* Phone: the delivery action sits at the bottom of the page (.btn.out full, frame پ-۵). */}
              <View style={{ flexGrow: 1 }} />
              <Button
                label="ورود خوراک"
                kind="secondary"
                icon={PlusIcon}
                full
                onPress={() => {
                  setError('');
                  setMode('received');
                }}
              />
            </>
          )}
          {mode && (
            <StockForm
              key={amending?.id ?? mode}
              original={amending}
              mode={mode}
              data={data}
              busy={working}
              error={error}
              close={() => {
                if (!submitLock.current) {
                  setMode(null);
                  setAmending(null);
                }
              }}
              submit={submit}
              wide={wide}
            />
          )}
        </>
      )}
    </>
  );
}

const REASONS = ['کیسه پاره', 'خطای ثبت قبلی', 'ریخت‌وپاش'];

/**
 * Receive (ب۱-۲, ب۱-۳) and count (ب۲-۱, ب۲-۲). Phone: a sheet with «خوراک» and «تاریخ رسیدن» rows that open their
 * choices in place, the field with its unit note, and the amount on the action. Desktop: the same content in a
 * .d-modal window with the actions at its foot.
 * Not built: the optional waybill photo (needs file upload on the server).
 */
function StockForm({
  original,
  mode,
  data,
  busy,
  error,
  close,
  submit,
  wide,
}: {
  original: Entry | null;
  mode: Mode;
  data: InventoryData;
  busy: boolean;
  error: string;
  close: () => void;
  submit: (entry: Entry) => Promise<void>;
  wide: boolean;
}) {
  const { c, shadow } = useAz();
  const [selected, pick] = useState(
    original ? ('id' in original.item ? original.item.id : 'new') : (data.items[0]?.id ?? 'new'),
  );
  const [unit, setUnit] = useState<'bags' | 'kg'>(!original && mode === 'received' ? 'bags' : 'kg');
  const [name, setName] = useState(original && 'name' in original.item ? original.item.name : '');
  const [bag, setBag] = useState(original && 'bagKg' in original.item ? faDigits(original.item.bagKg) : '');
  const [amount, setAmount] = useState(original ? faDigits(original.quantity) : '');
  const [reason, setReason] = useState(original?.reason ?? '');
  const [day, setDay] = useState(original?.kind === 'received' ? original.localDate : data.day);
  const [picker, setPicker] = useState<'item' | 'day' | null>(null);
  const [confirm, setConfirm] = useState<string | null>(null);
  const last = useRef<{ fingerprint: string; id: string } | null>(null);
  const item = data.items.find((i) => i.id === selected);
  const bags = unit === 'bags';
  const bagKg = item?.bagKg ?? parseNumber(bag);
  const input = parseNumber(amount);
  const total = Number((bags ? input * bagKg : input).toFixed(3));
  const typed = amount.trim() !== '' && Number.isFinite(total);
  const differs =
    mode === 'counted' && !!item && Math.abs(total - item.balance) > 0.05 * Math.abs(item.balance);
  const entry = {
    kind: mode,
    item: item ? { id: item.id } : { name: name.trim(), bagKg },
    quantity: total,
    localDate: day,
    ...(mode === 'counted' && { reason: reason.trim(), expectedBalance: item?.balance }),
  };
  const fingerprint = JSON.stringify(entry);
  const dateValid =
    /^\d{4}-\d{2}-\d{2}$/.test(day) &&
    Number.isFinite(Date.parse(day)) &&
    new Date(day).toISOString().startsWith(day) &&
    day <= data.day;
  const valid =
    dateValid &&
    (mode === 'counted' ? !!item && !!reason.trim() && total >= 0 : total > 0) &&
    total <= 10_000_000 &&
    (!bags || Number.isInteger(input)) &&
    (!!item || (!!name.trim() && bagKg > 0));
  function save() {
    if (!valid || busy) return;
    if (differs && confirm !== fingerprint) {
      setConfirm(fingerprint);
      return;
    }
    if (last.current?.fingerprint !== fingerprint) last.current = { fingerprint, id: newId() };
    void submit({ ...entry, id: last.current.id });
  }
  // The last week, newest first: «امروز، ۶ آبان», «دیروز، ۵ آبان», «۴ آبان»…
  const days = Array.from({ length: 7 }, (_, i) => new Date(Date.parse(data.day + 'T12:00:00Z') - i * 86400000).toISOString().slice(0, 10));
  const dayLabel = (d: string) => (d === days[0] ? 'امروز، ' : d === days[1] ? 'دیروز، ' : '') + asDate(d);
  const itemName = item?.name ?? (name.trim() || 'خوراک تازه');
  const diff = total - (item?.balance ?? 0);
  const title = mode === 'received' ? movementName.received : wide ? 'شمارش و اصلاح موجودی' : movementName.counted;
  const action =
    confirm === fingerprint && differs
      ? 'درست است'
      : mode === 'received'
        ? 'ثبت ورود' + (typed && total > 0 ? ' ' + weight(total) + ' کیلوگرم' : '')
        : 'ثبت اصلاح' + (typed ? ' به ' + weight(total) + ' کیلو' : '');
  const rows = (
    <ListGroup>
      <ListRow title="خوراک" value={itemName} onPress={() => setPicker(picker === 'item' ? null : 'item')} />
      {mode === 'received' && (
        <ListRow title="تاریخ رسیدن" value={dateValid ? dayLabel(day) : 'انتخاب کنید'} onPress={() => setPicker(picker === 'day' ? null : 'day')} />
      )}
    </ListGroup>
  );
  const choices =
    picker === 'item' ? (
      <ChoiceList
        options={[
          ...data.items.map((i) => ({ key: i.id, label: i.name })),
          ...(mode === 'received' ? [{ key: 'new', label: 'خوراک تازه' }] : []),
        ]}
        value={selected}
        onChange={(k) => {
          pick(k);
          setPicker(null);
        }}
      />
    ) : picker === 'day' ? (
      <ChoiceList
        options={days.map((d) => ({ key: d, label: dayLabel(d) }))}
        value={day}
        onChange={(d) => {
          setDay(d);
          setPicker(null);
        }}
      />
    ) : null;
  const newItem = !item && (
    <>
      <TextField label="نام خوراک" desk={wide} value={name} onChangeText={setName} maxLength={100} />
      <TextField
        label="وزن هر کیسه"
        labelNote="کیلوگرم"
        desk={wide}
        keyboardType="decimal-pad"
        value={faDigits(bag)}
        onChangeText={(v) => setBag(latinDigits(v))}
      />
    </>
  );
  const sum = typed && total > 0 ? 'جمع: ' + weight(total) + ' کیلوگرم' : undefined;
  const bagNote = bagKg > 0 ? 'کیسه ' + formatNumber(bagKg) + ' کیلویی' : undefined;
  const amountField = (
    <TextField
      label={mode === 'counted' ? (wide ? 'شمارش واقعی، کیلوگرم' : 'شمارش واقعی') : bags ? 'تعداد کیسه' : 'مقدار خوراک'}
      labelNote={wide ? undefined : mode === 'counted' || !bags ? 'کیلوگرم' : bagNote}
      helper={mode === 'counted' ? undefined : wide ? [bags ? bagNote : undefined, sum].filter(Boolean).join(' | ') || undefined : sum}
      desk={wide}
      keyboardType="decimal-pad"
      value={grouped(amount)}
      onChangeText={(v) => setAmount(latinDigits(v))}
    />
  );
  const unitControl = mode === 'received' && (
    <View style={wide ? { gap: 8 } : undefined}>
      {wide && <AzText variant="headline">واحد</AzText>}
      <View style={wide ? { width: 260 } : undefined}>
        <SegmentedControl
          segments={[
            { key: 'bags', label: 'کیسه' },
            { key: 'kg', label: 'کیلوگرم' },
          ]}
          value={unit}
          onChange={setUnit}
        />
      </View>
    </View>
  );
  const countFacts = mode === 'counted' && item && (
    wide ? (
      <Facts
        columns={3}
        items={[
          { label: 'در سیستم', value: weight(item.balance), unit: 'کیلو' },
          { label: 'شمارش واقعی', value: typed ? weight(total) : '—', unit: typed ? 'کیلو' : undefined },
          {
            label: 'اختلاف',
            value: typed ? weight(diff) : '—',
            unit: typed
              ? 'کیلو' + (item.balance && diff ? '، ' + formatNumber(Math.abs(diff / item.balance) * 100, { decimals: 1 }) + '٪ ' + (diff < 0 ? 'کمتر' : 'بیشتر') : '')
              : undefined,
            tone: typed && diff !== 0 ? 'warn' : 'default',
          },
        ]}
      />
    ) : (
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <StatTile label="در سیستم" value={weight(item.balance) + ' کیلو'} />
        <StatTile label="اختلاف" value={typed ? weight(diff) + ' کیلو' : '—'} />
      </View>
    )
  );
  const reasonBlock = mode === 'counted' && (
    <View style={{ gap: 10 }}>
      <TextField label="دلیل" desk={wide} placeholder="یکی را بزنید یا بنویسید" value={reason} maxLength={250} onChangeText={setReason} />
      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        {REASONS.map((r) => (
          <Chip key={r} label={r} selected={reason.trim() === r} onPress={() => setReason(r)} />
        ))}
      </View>
    </View>
  );
  const warn = confirm === fingerprint && differs && (
    <InlineWarning>شمارش بیش از ۵٪ با موجودی سیستم فرق دارد. درست است؟</InlineWarning>
  );
  const hint = mode === 'counted' && !reason.trim() && typed ? 'یک دلیل بزنید یا بنویسید.' : null;
  if (wide)
    return (
      <MotionModal visible maxWidth={600} onClose={close}>
        <View accessibilityRole="none" style={{ backgroundColor: c.surface, borderRadius: 28, boxShadow: shadow['3'], overflow: 'hidden' }}>
          <AzText variant="headline" accessibilityRole="header" style={{ fontSize: 19, lineHeight: 28, paddingTop: 22, paddingHorizontal: 24, paddingBottom: 8 }}>
            {title}
          </AzText>
          <View style={{ paddingTop: 8, paddingHorizontal: 24, paddingBottom: 16, gap: 14 }}>
            {error ? <InlineWarning>{error}</InlineWarning> : null}
            {rows}
            {choices}
            {newItem}
            {unitControl}
            {amountField}
            {countFacts}
            {reasonBlock}
            {warn}
          </View>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', paddingTop: 14, paddingHorizontal: 24, paddingBottom: 20 }}>
            <Button size="desk" disabled={!valid || busy} loading={busy} label={action} onPress={save} />
            <Button size="desk" kind="secondary" label="انصراف" onPress={close} />
          </View>
        </View>
      </MotionModal>
    );
  return (
    // ب۱-۲ / ب۲-۱ draw the form as a full-height page sheet; the height is capped at the screen.
    <Sheet visible title={title} onClose={close} cancelLabel="انصراف" height={2000}>
      {error ? <InlineWarning>{error}</InlineWarning> : null}
      {rows}
      {choices}
      {newItem}
      {unitControl}
      {countFacts}
      {amountField}
      {reasonBlock}
      {warn}
      <View style={{ flexGrow: 1 }} />
      <View style={{ gap: 6, paddingTop: 8 }}>
        {hint && <AzText variant="footnote" color="text2" align="center">{hint}</AzText>}
        <Button full size="lg" disabled={!valid || busy} loading={busy} label={action} onPress={save} />
      </View>
    </Sheet>
  );
}

/** Desktop table (board `.d-table`): 18 radius surface, a 13/600 grey head row and 50 high rows with hairlines. */
function DeskTable({
  columns,
  head,
  rows,
}: {
  columns: number[];
  head: string[];
  rows: { key: string; cells: React.ReactNode[]; sub?: string }[];
}) {
  const { c } = useAz();
  const cell = (i: number) => ({ flex: columns[i], flexBasis: 0, minWidth: 0 });
  return (
    <View style={{ backgroundColor: c.surface, borderRadius: 18, overflow: 'hidden' }}>
      <View style={{ flexDirection: 'row', gap: 12, paddingVertical: 11, paddingHorizontal: 16, borderBottomWidth: 1, borderColor: c.border }}>
        {head.map((h, i) => (
          <AzText key={h} variant="footnote" weight={600} color="text3" style={cell(i)}>
            {h}
          </AzText>
        ))}
      </View>
      {rows.map((r, n) => (
        <View
          key={r.key}
          style={{ paddingVertical: 8, paddingHorizontal: 16, minHeight: 50, justifyContent: 'center', borderTopWidth: n ? 1 : 0, borderColor: c.border }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            {r.cells.map((v, i) => (
              <View key={i} style={[cell(i), { alignItems: 'flex-start' }]}>
                {typeof v === 'string' ? <AzText variant="dBody">{v}</AzText> : v}
              </View>
            ))}
          </View>
          {r.sub ? (
            <AzText variant="caption" weight={400} color="text3" style={{ lineHeight: 18 }}>
              {r.sub}
            </AzText>
          ) : null}
        </View>
      ))}
    </View>
  );
}
