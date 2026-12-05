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
  InlineWarning,
  latinDigits,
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
  return (
    <>
      <View style={{ gap: wide ? 4 : 2, marginBottom: wide ? 0 : 2 }}>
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
          {writable && wide && (
            <Button
              label="ورود خوراک"
              size="desk"
              style={{ alignSelf: 'flex-start' }}
              onPress={() => {
                setError('');
                setMode('received');
              }}
            />
          )}
          {data.items.length ? (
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
          {canCount && data.items.length > 0 && (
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
            />
          )}
        </>
      )}
    </>
  );
}

function StockForm({
  original,
  mode,
  data,
  busy,
  error,
  close,
  submit,
}: {
  original: Entry | null;
  mode: Mode;
  data: InventoryData;
  busy: boolean;
  error: string;
  close: () => void;
  submit: (entry: Entry) => Promise<void>;
}) {
  const [selected, pick] = useState(
    original ? ('id' in original.item ? original.item.id : 'new') : (data.items[0]?.id ?? 'new'),
  );
  const [unit, setUnit] = useState<'bags' | 'kg'>(!original && mode === 'received' ? 'bags' : 'kg');
  const [name, setName] = useState(original && 'name' in original.item ? original.item.name : '');
  const [bag, setBag] = useState(original && 'bagKg' in original.item ? faDigits(original.item.bagKg) : '');
  const [amount, setAmount] = useState(original ? faDigits(original.quantity) : '');
  const [reason, setReason] = useState(original?.reason ?? '');
  const [day, setDay] = useState(original?.kind === 'received' ? original.localDate : data.day);
  const [confirm, setConfirm] = useState<string | null>(null);
  const last = useRef<{ fingerprint: string; id: string } | null>(null);
  const item = data.items.find((i) => i.id === selected);
  const bags = unit === 'bags';
  const bagKg = item?.bagKg ?? parseNumber(bag);
  const input = parseNumber(amount);
  const total = Number((bags ? input * bagKg : input).toFixed(3));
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
  return (
    <Sheet visible title={movementName[mode]} onClose={close} cancelLabel="انصراف">
      {error && <InlineWarning>{error}</InlineWarning>}
      <ChoiceList
        options={[
          ...data.items.map((i) => ({ key: i.id, label: i.name })),
          ...(mode === 'received' ? [{ key: 'new', label: 'خوراک تازه' }] : []),
        ]}
        value={selected}
        onChange={pick}
      />
      {!item && (
        <>
          <TextField label="نام خوراک" value={name} onChangeText={setName} maxLength={100} />
          <TextField
            label="وزن هر کیسه"
            unit="کیلوگرم"
            keyboardType="decimal-pad"
            value={bag}
            onChangeText={setBag}
          />
        </>
      )}
      {mode === 'received' ? (
        <>
          <TextField
            label="تاریخ رسیدن"
            helper={dateValid ? asDate(day) : undefined}
            value={faDigits(day)}
            ltr
            onChangeText={(v) => setDay(latinDigits(v))}
          />
          <SegmentedControl
            segments={[
              { key: 'bags', label: 'کیسه' },
              { key: 'kg', label: 'کیلوگرم' },
            ]}
            value={unit}
            onChange={setUnit}
          />
        </>
      ) : (
        <AzText color="text2">{'در سیستم | ' + weight(item?.balance ?? 0) + ' کیلوگرم'}</AzText>
      )}
      <TextField
        label={mode === 'counted' ? 'شمارش واقعی' : bags ? 'تعداد کیسه' : 'مقدار خوراک'}
        unit={bags ? 'کیسه' : 'کیلوگرم'}
        keyboardType="decimal-pad"
        value={amount}
        onChangeText={setAmount}
      />
      {Number.isFinite(total) && (
        <AzText>
          {mode === 'counted'
            ? 'اختلاف | ' + weight(total - (item?.balance ?? 0)) + ' کیلوگرم'
            : 'جمع | ' + weight(total) + ' کیلوگرم'}
        </AzText>
      )}
      {mode === 'counted' && (
        <TextField label="دلیل" value={reason} maxLength={250} onChangeText={setReason} />
      )}
      {confirm === fingerprint && differs && (
        <InlineWarning>شمارش بیش از ۵٪ با موجودی سیستم فرق دارد. درست است؟</InlineWarning>
      )}
      <Button
        full
        disabled={!valid || busy}
        loading={busy}
        label={
          confirm === fingerprint && differs ? 'درست است' : mode === 'received' ? 'ثبت ورود' : 'ثبت اصلاح'
        }
        onPress={save}
      />
    </Sheet>
  );
}
