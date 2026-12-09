import { useCallback, useEffect, useRef, useState } from 'react';
import { PageSkeleton } from '@/components/page-skeleton';
import { AppState, Platform, Pressable, View, type KeyDownEvent, type ViewStyle } from 'react-native';
import {
  AlertDialog,
  Chip,
  Screen,
  TopBar,
  AzText,
  BackButton,
  Banner,
  GlassButton,
  ListGroup,
  StatusPill,
  SyncBar,
  Button,
  Card,
  ChoiceList,
  faDigits,
  formatNumber,
  InlineWarning,
  ListRow,
  NumberField,
  parseNumber,
  Progress,
  Sheet,
  TextField,
  useAz,
} from '@abziyar/ui';
import {
  MAX_OPS_PER_PUSH,
  type OpResult,
  type PushRequest,
  type PushResponse,
  type SyncOp,
} from '@abziyar/sync';
import { useSession } from '@/auth/session';
import { CaretDownIcon, ClockIcon } from '@abziyar/ui';
import { TimeWheel } from '@/morning/time-wheel';
import { farmClock, measuredAt, pondTitle, type Context, type Pond } from '@/morning/model';
import { ReviewFrame } from '@/morning/round-review';
import { newId } from '@/morning/use-round';
import { keys, read, write } from '@/morning/storage';
import { queuedAfter } from '@/morning/account';
import type { InventoryData } from './inventory';

type Row = {
  amount: string;
  item: string;
  at: string;
  manualTime?: boolean;
  confirmed?: { kg: number; target: number };
  reason?: string;
  saved?: boolean;
  op?: SyncOp;
  result?: OpResult;
};
type Meal = {
  revision: number;
  rows: Record<string, Row>;
  current: string;
  submitted?: boolean;
  allPondsSaved?: boolean;
};
const reasons = ['اکسیژن پایین است', 'درمان یا دارو', 'تعویض آب', 'دلیل دیگر'];
const prefix = (user: string, farm: string) => 'feeding:' + user + ':' + farm + ':';
type Send = ReturnType<typeof useSession>['authed'];
async function deliver(key: string, farm: string, send: Send) {
  let meal = await read<Meal>(key);
  if (!meal?.submitted) return;
  const pending = Object.values(meal.rows).flatMap((r) => (r.op && !r.result ? [r.op] : []));
  for (let i = 0; i < pending.length; i += MAX_OPS_PER_PUSH) {
    const ops = pending.slice(i, i + MAX_OPS_PER_PUSH);
    const result = await send<PushResponse>('/sync/push', {
      body: { protocol: 1, farmId: farm, ops, queued: await queuedAfter(key.split(':')[1]!, farm, ops.length) } satisfies PushRequest,
    });
    const byId = new Map(result.results.map((r) => [r.opId, r]));
    const rows = { ...meal.rows };
    for (const [id, row] of Object.entries(rows))
      if (row.op && byId.has(row.op.opId)) rows[id] = { ...row, result: byId.get(row.op.opId) };
    const next: Meal = { ...meal, rows, revision: meal.revision + 1 };
    await write(key, next, meal.revision);
    meal = next;
  }
}
export function useMealReceipts(user: string, farm: string, day: string | undefined) {
  const { authed } = useSession();
  const [finished, setFinished] = useState<number[]>([]);
  const [revision, refresh] = useState(0);
  useEffect(() => {
    if (!day) return;
    let alive = true;
    let busy = false;
    async function check() {
      if (busy || !alive) return;
      busy = true;
      try {
        const root = prefix(user, farm);
        const complete: number[] = [];
        for (const key of await keys(root)) {
          const meal = await read<Meal>(key);
          if (!meal?.submitted) continue;
          if (
            meal.allPondsSaved &&
            !Object.values(meal.rows).some((row) => row.result && row.result.status !== 'applied') &&
            key.startsWith(root + day + ':')
          )
            complete.push(Number(key.slice(key.lastIndexOf(':') + 1)));
          try {
            await deliver(key, farm, authed);
          } catch {
            /* Kept until a receipt arrives. */
          }
        }
        if (alive) setFinished(complete);
      } finally {
        busy = false;
      }
    }
    const run = () => {
      void check().catch(() => {});
    };
    run();
    const timer = setInterval(run, 60_000);
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') run();
    });
    if (Platform.OS === 'web') window.addEventListener('online', run);
    return () => {
      alive = false;
      clearInterval(timer);
      sub.remove();
      if (Platform.OS === 'web') window.removeEventListener('online', run);
    };
  }, [authed, user, farm, day, revision]);
  return { finished, refresh: () => refresh((n) => n + 1) };
}

export function MealRound({
  initialPond,
  user,
  farm,
  context,
  number,
  wide,
  close,
  onSubmitted,
}: {
  user: string;
  farm: string;
  context: Context;
  number: number;
  wide: boolean;
  close: () => void;
  initialPond?: string | null;
  onSubmitted: () => void;
}) {
  const { authed } = useSession();
  const { c, shadow } = useAz();
  const inputs = useRef(new Map<string, { focus(): void }>());
  const [focused, setFocused] = useState<string | null>(null);
  const key = prefix(user, farm) + context.day + ':' + number;
  const [meal, setMeal] = useState<Meal | null>(null);
  const [items, setItems] = useState<InventoryData['items']>([]);
  const [error, setError] = useState('');
  const [sheet, setSheet] = useState<'feed' | 'skip' | 'pond' | 'time' | null>(null);
  const [pendingItem, setPendingItem] = useState('');
  const [pendingTime, setPendingTime] = useState('');
  const [unusual, setUnusual] = useState<{ pond: Pond; kg: number; target: number; submit: boolean } | null>(
    null,
  );
  const [reason, setReason] = useState('');
  const [note, setNote] = useState('');
  const [review, setReview] = useState(false);
  const [editing, setEditing] = useState(false);
  const [partial, setPartial] = useState(false);
  const [version, reload] = useState(0);
  const latest = useRef<Meal | null>(null);
  const queue = useRef(Promise.resolve());
  const alive = useRef(false);
  useEffect(() => {
    alive.current = true;
    let active = true;
    void (async () => {
      let loaded = await read<Meal>(key);
      if (loaded?.submitted) {
        try {
          await deliver(key, farm, authed);
          loaded = await read<Meal>(key);
        } catch {
          /* local receipt state is retained */
        }
      }
      const stored = loaded ?? { revision: 0, rows: {}, current: context.ponds[0]?.id ?? '' };
      const target =
        initialPond &&
        context.ponds.some((p) => p.id === initialPond) &&
        (!stored.submitted || !stored.rows[initialPond]?.saved)
          ? initialPond
          : null;
      const pending = Object.values(stored.rows).some((row) => row.op && !row.result);
      const next =
        target && !pending ? { ...stored, current: target, submitted: false, allPondsSaved: false } : stored;
      if (active) {
        latest.current = next;
        setMeal(next);
        setReview(!target && (!!next.submitted || context.ponds.every((p) => !!next.rows[p.id]?.saved)));
      }
      const stockKey = 'inventory:' + user + ':' + farm + ':cache';
      let stock;
      try {
        stock = await authed<InventoryData>('/me/farms/' + farm + '/inventory');
        await write(stockKey, stock);
      } catch {
        stock = Platform.OS === 'web' ? null : await read<InventoryData>(stockKey);
      }
      if (active) {
        setItems(stock?.items ?? []);
        if (!stock) setError('موجودی انبار دریافت نشد.');
      }
    })().catch(() => {
      if (active) setError('وعدهٔ نیمه‌کاره باز نشد.');
    });
    return () => {
      active = false;
      alive.current = false;
    };
  }, [key, context.ponds, farm, authed, user, version, initialPond]);
  const change = useCallback(
    (fn: (current: Meal) => Meal) => {
      const task = queue.current.then(async () => {
        const current = latest.current;
        if (!current) throw Error('missing meal');
        const state = fn(current);
        if (state === current) return current;
        const next = { ...state, revision: current.revision + 1 };
        await write(key, next, current.revision);
        latest.current = next;
        if (alive.current) setMeal(next);
        return next;
      });
      queue.current = task.then(
        () => {},
        () => {
          if (alive.current) setError('ذخیره نشد. وعده را دوباره باز کنید.');
        },
      );
      return task;
    },
    [key],
  );
  if (!meal)
    return (
      // Mahdi, 2026-12-09: while the meal loads the page already has its own top bar, the same as once it is in.
      <Screen
        gradientHeight={wide ? 260 : 300}
        maxWidth={wide ? undefined : 560}
        contentStyle={{ paddingHorizontal: wide ? 32 : 16, paddingTop: wide ? 26 : 8 }}
        top={wide ? undefined : <TopBar title={'وعده ' + faDigits(number)} start={<BackButton label="امروز" onPress={close} />} />}
      >
        {wide && <BackButton label="امروز" onPress={close} />}
        {error ? <>
          <AzText>{error}</AzText>
          <Button kind="plain" label="دوباره" onPress={() => reload((n) => n + 1)} />
        </> : <PageSkeleton label="در حال دریافت وعده…" />}
      </Screen>
    );
  const ponds = context.ponds;
  const pond = ponds.find((p) => p.id === meal.current) ?? ponds[0];
  const recent = context.recentMeals ?? [];
  const yesterday = new Date(Date.parse(context.day) - 86_400_000).toISOString().slice(0, 10);
  const previous = (p: Pond) =>
    recent.find((r) => r.cycleId === p.cycleId && r.meal === number && r.day === yesterday);
  const serverRow = (p: Pond) =>
    recent.find((r) => r.cycleId === p.cycleId && r.meal === number && r.day === context.day);
  const targetOf = (p: Pond) =>
    context.feedTargets?.find((target) => target.cycleId === p.cycleId && target.meal === number)?.kg;
  function rowOf(p: Pond): Row {
    const saved = meal!.rows[p.id];
    const done = serverRow(p);
    if (done)
      return {
        amount: faDigits(done.kg),
        item: done.itemId ?? '',
        at: done.occurredAt,
        saved: true,
        reason: done.skipReason ?? undefined,
      };
    if (saved) return saved;
    const prior = previous(p);
    const initialAmount = targetOf(p) ?? (prior && !prior.skipReason && prior.kg > 0 ? prior.kg : null);
    const last = recent
      .filter(
        (r) =>
          r.cycleId === p.cycleId &&
          r.itemId &&
          (r.day < context.day || (r.day === context.day && r.meal < number)),
      )
      .at(-1);
    return {
      amount: initialAmount != null ? formatNumber(initialAmount, { decimals: 1, grouping: false }) : '',
      item: last?.itemId ?? p.lastFeedItemId ?? items[0]?.id ?? '',
      at: new Date().toISOString(),
    };
  }
  const readOnlyRow = (p: Pond) =>
    !!serverRow(p) ||
    (!!meal.rows[p.id]?.op && (!meal.rows[p.id]?.result || meal.rows[p.id]?.result?.status === 'applied'));
  const remaining = ponds.filter((p) => !rowOf(p).saved);
  const done = ponds.length - remaining.length;
  const skippedCount = ponds.filter((p) => rowOf(p).saved && rowOf(p).reason).length;
  const title = 'وعده ' + faDigits(number);
  const locked = meal.submitted || (ponds.length > 0 && ponds.every((p) => !!serverRow(p)));
  const sums = new Map<string, number>();
  for (const p of ponds) {
    const r = rowOf(p);
    if (r.saved && !r.reason) sums.set(r.item, (sums.get(r.item) ?? 0) + parseNumber(r.amount));
  }
  const total = Array.from(sums.values()).reduce((a, b) => a + b, 0);
  function put(p: Pond, values: Partial<Row>, advance = false) {
    if (locked || readOnlyRow(p)) return;
    const seed = rowOf(p);
    void change((base) => {
      if (base.submitted) return base;
      const row = { ...(base.rows[p.id] ?? seed), ...values };
      if (values.saved && !row.manualTime && !row.op) row.at = new Date().toISOString();
      const rows = { ...base.rows, [p.id]: row };
      const next =
        advance && !wide && !editing ? ponds.find((x) => !rows[x.id]?.saved && !serverRow(x)) : null;
      return { ...base, current: next?.id ?? p.id, rows };
    })
      .then((base) => {
        if (!alive.current || !advance) return;
        setSheet(null);
        if (!wide && (editing || ponds.every((p) => base.rows[p.id]?.saved || serverRow(p)))) {
          setReview(true);
          setEditing(false);
        }
      })
      .catch(() => {});
  }
  function select(p: Pond, after?: () => void) {
    void change((base) => (base.current === p.id ? base : { ...base, current: p.id }))
      .then(() => {
        if (alive.current) after?.();
      })
      .catch(() => {});
  }
  function unconfirmed(p: Pond, r: Row) {
    const target = targetOf(p);
    const kg = parseNumber(r.amount);
    return !r.reason &&
      target != null &&
      Math.abs(kg - target) > target * 0.5 &&
      !(r.confirmed?.kg === kg && r.confirmed.target === target)
      ? { pond: p, kg, target }
      : null;
  }
  function save(p: Pond) {
    const r = rowOf(p),
      n = parseNumber(r.amount);
    if (!Number.isFinite(n) || n <= 0 || n > 5000 || !items.some((i) => i.id === r.item)) {
      setError('مقدار غذا و خوراک این استخر را بررسی کنید.');
      return;
    }
    setError('');
    const ask = unconfirmed(p, { ...r, reason: undefined });
    if (ask) {
      setUnusual({ ...ask, submit: false });
      return;
    }
    put(p, { saved: true, reason: undefined }, true);
  }
  async function submit() {
    if (!done || locked) return;
    for (const p of ponds) {
      const row = rowOf(p);
      if (!row.saved || readOnlyRow(p)) continue;
      const ask = unconfirmed(p, row);
      if (ask) {
        setUnusual({ ...ask, submit: true });
        return;
      }
    }
    if (remaining.length && !partial) {
      setPartial(true);
      return;
    }
    setPartial(false);
    try {
      await change((base) => {
        if (base.submitted) return base;
        const rows = { ...base.rows };
        for (const p of ponds) {
          const r = rows[p.id];
          if (!r?.saved || readOnlyRow(p)) continue;
          rows[p.id] = {
            ...r,
            result: undefined,
            op: {
              opId: newId(),
              recordId: r.op?.recordId ?? newId(),
              kind: 'create',
              entity: 'feedings',
              occurredAt: r.at,
              data: {
                pondId: p.id,
                cycleId: p.cycleId,
                localDate: context.day,
                meal: number,
                feedKg: r.reason ? 0 : parseNumber(r.amount),
                ...(r.reason ? { skipReason: r.reason } : { feedItemId: r.item }),
              },
            },
          };
        }
        return { ...base, submitted: true, allPondsSaved: remaining.length === 0, rows };
      });
      try {
        await deliver(key, farm, authed);
      } catch {
        /* The workspace retries the identical operations. */
      }
      const updated = await read<Meal>(key);
      if (alive.current && updated) {
        latest.current = updated;
        setMeal(updated);
      }
      onSubmitted();
    } catch {
      if (alive.current) setError('وعده ذخیره نشد. دوباره تلاش کنید.');
    }
  }
  const amendable = ponds.filter((p) => !readOnlyRow(p));
  const resume = () => {
    if (!amendable.length) return;
    void change((base) => {
      const rows = { ...base.rows };
      for (const p of amendable) {
        const r = rows[p.id];
        if (r?.result && r.result.status !== 'applied') rows[p.id] = { ...r, saved: false };
      }
      return { ...base, rows, current: amendable[0]!.id, submitted: false, allPondsSaved: false };
    })
      .then(() => {
        if (alive.current) {
          setEditing(false);
          setReview(false);
        }
      })
      .catch(() => {});
  };
  const summary = review || locked;
  const itemName = (id: string) => items.find((i) => i.id === id)?.name ?? '—';
  // The compact review uses the feed label without the repeated catalogue category.
  const reviewItemName = (id: string) => {
    const full = itemName(id);
    const short = full.replace(/^خوراک پرورش[،,]\s*|^خوراک\s+/, '').trim();
    return short || full;
  };
  const openFeed = (p: Pond) =>
    select(p, () => {
      setPendingItem(rowOf(p).item);
      setSheet('feed');
    });
  const active = pond && rowOf(pond);
  const editable = pond && !readOnlyRow(pond);
  const activeItem = items.find((item) => item.id === active?.item);
  const inputTime =
    active?.manualTime || active?.saved
      ? farmClock(context.timeZone, new Date(active.at)).time
      : farmClock(context.timeZone).time;
  function historyOf(p: Pond) {
    const priorMeal = recent
      .filter((r) => r.cycleId === p.cycleId && r.day === context.day && r.meal < number)
      .at(-1);
    const priorDay = previous(p);
    return [
      priorDay &&
        'دیروز ' + (priorDay.skipReason ? 'غذا داده نشد' : formatNumber(priorDay.kg, { decimals: 1 })),
      priorMeal &&
        'وعده ' +
          faDigits(priorMeal.meal) +
          ' امروز' +
          (priorMeal.skipReason
            ? ': ' + priorMeal.skipReason
            : ' ' + formatNumber(priorMeal.kg, { decimals: 1 })),
    ]
      .filter(Boolean)
      .join(' | ');
  }
  const suggested = pond && targetOf(pond);
  const history = pond ? historyOf(pond) : '';
  const activePond = ponds.find((p) => p.id === focused) ?? pond;
  const columns: ViewStyle[] = [
    { flexBasis: 90, minWidth: 42 },
    { flexBasis: 180, minWidth: 58 },
    { flexBasis: 170, minWidth: 70 },
    { flexBasis: 200, minWidth: 76 },
    { flexGrow: 1, flexBasis: 70, minWidth: 54 },
    { width: 40 },
  ];
  const col = (i: number): ViewStyle => ({
    ...columns[i],
    flexShrink: i === 5 ? 0 : 1,
    paddingHorizontal: 4,
  });
  const skip = (p: Pond) =>
    select(p, () => {
      setReason('');
      setNote('');
      setSheet('skip');
    });
  const ready = (r: Row) =>
    Number.isFinite(parseNumber(r.amount)) &&
    parseNumber(r.amount) > 0 &&
    parseNumber(r.amount) <= 5000 &&
    items.some((i) => i.id === r.item);
  const stockAtFocus = activePond ? items.find((i) => i.id === rowOf(activePond).item) : undefined;
  const action = (
    <Button
      full
      size={wide ? 'desk' : 'lg'}
      label={locked ? 'امروز' : 'ثبت ' + title + ' | ' + formatNumber(total, { decimals: 1 }) + ' کیلوگرم'}
      disabled={!locked && !done}
      onPress={locked ? close : () => void submit()}
    />
  );
  const headers = ['استخر', 'کیلوگرم', 'خوراک', 'وضعیت'];
  const reviewCells: ViewStyle[] = [{ width: 40 }, { width: 64 }, { width: 72 }, { flex: 1, minWidth: 0 }];
  return (
    <Screen
      gradientHeight={wide ? 260 : 300}
      maxWidth={wide ? undefined : 560}
      contentStyle={{ paddingHorizontal: wide ? 32 : 16, paddingTop: wide ? 26 : 8, gap: summary ? 12 : 16 }}
      top={
        wide ? undefined : (
          <TopBar
            title={summary ? 'بازبینی ' + title : title}
            start={<BackButton label="امروز" onPress={close} />}
            end={
              !summary &&
              editable && <GlassButton label="غذا داده نشد" showLabel onPress={() => skip(pond)} />
            }
          />
        )
      }
      footer={
        wide
          ? undefined
          : summary
            ? action
            : editable && (
                <Button
                  full
                  size="lg"
                  label={
                    editing
                      ? 'ذخیره و بازگشت'
                      : remaining.length <= 1
                        ? 'ذخیره و بازبینی'
                        : 'ذخیره و استخر بعدی'
                  }
                  onPress={() => save(pond)}
                />
              )
      }
    >
      {wide && (
        <View
          style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}
        >
          <View style={{ gap: 4 }}>
            <AzText variant="dTitle1" accessibilityRole="header">
              {title}
            </AzText>
            <AzText variant="dBody" color="text2">
              {[
                new Intl.DateTimeFormat('fa-IR', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  timeZone: 'UTC',
                }).format(new Date(context.day + 'T12:00:00Z')),
                faDigits(context.schedule?.find((s) => faDigits(s.title) === title)?.time ?? ''),
                faDigits(ponds.length) + ' استخر با دوره',
              ]
                .filter(Boolean)
                .join(' | ')}
            </AzText>
          </View>
          {!locked && Platform.OS === 'web' && (
            <View style={{ maxWidth: '48%' }}>
              <SyncBar state="sent" text="کار نیمه‌کاره در همین مرورگر می‌ماند" />
            </View>
          )}
        </View>
      )}
      {!!error && <InlineWarning>{error}</InlineWarning>}
      {summary ? (
        <ReviewFrame
          dialog={wide}
          title={'بازبینی ' + title}
          onClose={locked ? close : () => setReview(false)}
        >
          <AzText variant="subhead" color="text2">
            {locked ? 'وعده ثبت شد.' : 'هنوز ثبت نشده. بعد از ثبت، فقط صاحب مزرعه می‌تواند اصلاح کند.'}
          </AzText>
          <View
            style={{
              backgroundColor: c.surface,
              borderRadius: 18,
              overflow: 'hidden',
              boxShadow: shadow['1'],
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                gap: 6,
                paddingHorizontal: 14,
                paddingVertical: 9,
                borderBottomWidth: 1,
                borderColor: c.border,
              }}
            >
              {headers.map((h, i) => (
                <AzText key={h} variant="caption" weight={600} color="text3" style={reviewCells[i]}>
                  {h}
                </AzText>
              ))}
            </View>
            {ponds.map((p, index) => {
              const r = rowOf(p);
              const values = [
                faDigits(p.label),
                r.saved && !r.reason ? formatNumber(parseNumber(r.amount), { decimals: 1 }) : '—',
                r.saved && !r.reason ? reviewItemName(r.item) : '—',
                r.result && r.result.status !== 'applied'
                  ? 'پذیرفته نشد'
                  : r.reason
                    ? 'غذا داده نشد'
                    : r.saved
                      ? 'وارد شد'
                      : 'مانده',
              ];
              const canEdit = !locked && !readOnlyRow(p);
              return (
                <Pressable
                  key={p.id}
                  accessibilityRole={canEdit ? 'button' : undefined}
                  disabled={!canEdit}
                  accessibilityLabel={'استخر ' + values.join('، ')}
                  onPress={() =>
                    select(p, () => {
                      setEditing(true);
                      setReview(false);
                    })
                  }
                  style={{
                    paddingHorizontal: 14,
                    paddingVertical: 10,
                    borderTopWidth: index ? 1 : 0,
                    borderColor: c.border,
                  }}
                >
                  <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                    {values.map((v, i) => (
                      // Board `.p-table .cells`: 23 high, every cell right-aligned, numbers too.
                      <AzText key={headers[i]} variant="subhead" style={[reviewCells[i], { lineHeight: 23, writingDirection: 'rtl' }]}>
                        {v}
                      </AzText>
                    ))}
                  </View>
                  {r.reason && (
                    <AzText variant="caption" color="text3" style={{ marginTop: 4, lineHeight: 18 }}>
                      {r.reason}
                    </AzText>
                  )}
                </Pressable>
              );
            })}
          </View>
          <Card variant={wide ? 'plain' : 'soft'}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 26 }}>
              <AzText variant="headline">جمع این وعده</AzText>
              <AzText variant="headline">{formatNumber(total, { decimals: 1 }) + ' کیلوگرم'}</AzText>
            </View>
            <AzText variant="footnote" color="text2">
              {'از انبار: ' +
                Array.from(
                  sums,
                  ([id, kg]) => reviewItemName(id) + ' ' + formatNumber(kg, { decimals: 1 }),
                ).join(' | ')}
            </AzText>
          </Card>
          {locked && amendable.length > 0 && !Object.values(meal.rows).some((r) => r.op && !r.result) && (
            <Button full kind="secondary" label="تکمیل استخرهای باقی‌مانده" onPress={resume} />
          )}
          {wide && action}
        </ReviewFrame>
      ) : wide ? (
        <>
          <View style={{ borderRadius: 16, overflow: 'hidden', backgroundColor: c.surface }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                minHeight: 38,
                paddingHorizontal: 12,
                backgroundColor: c.fill2,
              }}
            >
              {['استخر', 'پیشنهاد مشاور هوشمند', 'مقدار (کیلوگرم)', 'خوراک', 'وضعیت', ''].map((v, i) => (
                <View key={i} style={col(i)}>
                  <AzText variant="dFootnote" weight={600} color="text2">
                    {v}
                  </AzText>
                </View>
              ))}
            </View>
            {ponds.map((p, i) => {
              const r = rowOf(p),
                frozen = readOnlyRow(p),
                stock = items.find((item) => item.id === r.item);
              return (
                <View
                  key={p.id}
                  {...(Platform.OS === 'web' && !frozen
                    ? {
                        onKeyDown: (event: KeyDownEvent) => {
                          const key = event.nativeEvent;
                          if (
                            key.altKey &&
                            !key.metaKey &&
                            !key.ctrlKey &&
                            !key.shiftKey &&
                            key.code === 'KeyN'
                          ) {
                            event.preventDefault();
                            skip(p);
                          }
                        },
                      }
                    : {})}
                  style={{
                    minHeight: 48,
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingHorizontal: 12,
                    borderTopWidth: 1,
                    borderColor: c.border,
                    backgroundColor: focused === p.id ? c.accentSoft : c.surface,
                  }}
                >
                  <View style={col(0)}>
                    <AzText variant="dTable">{faDigits(p.label)}</AzText>
                  </View>
                  <View style={col(1)}>
                    <AzText variant="dTable" color="text2">
                      {targetOf(p) == null ? '—' : formatNumber(targetOf(p)!, { decimals: 1 })}
                    </AzText>
                  </View>
                  <View style={col(2)}>
                    {r.reason ? (
                      <AzText>—</AzText>
                    ) : (
                      <NumberField
                        value={r.amount}
                        label={'مقدار استخر ' + faDigits(p.label)}
                        big={false}
                        selectTextOnFocus
                        compact
                        locked={frozen}
                        inputRef={(el) => {
                          if (el) inputs.current.set(p.id, el);
                          else inputs.current.delete(p.id);
                        }}
                        onFocus={() => setFocused(p.id)}
                        onChangeValue={(amount) =>
                          put(p, { amount, reason: undefined, saved: ready({ ...r, amount }) })
                        }
                        returnKeyType="next"
                        onSubmitEditing={() => {
                          if (!ready(r)) {
                            setError('مقدار غذا و خوراک این استخر را بررسی کنید.');
                            return;
                          }
                          setError('');
                          put(p, { saved: true, reason: undefined });
                          const next = ponds.slice(i + 1).find((q) => !serverRow(q) && !rowOf(q).reason);
                          if (next) inputs.current.get(next.id)?.focus();
                        }}
                      />
                    )}
                  </View>
                  <View style={col(3)}>
                    <Pressable
                      accessibilityRole="button"
                      disabled={frozen || !!r.reason}
                      onPress={() => openFeed(p)}
                    >
                      <AzText variant="dTable" color="accentText">
                        {r.reason ? '—' : stock ? reviewItemName(stock.id) : 'انتخاب خوراک'}
                      </AzText>
                      {stock && stock.balance < 0 && !r.reason && <StatusPill tone="warn" label="منفی" />}
                    </Pressable>
                  </View>
                  <View style={col(4)}>
                    <AzText variant="dFootnote" color="text2">
                      {r.reason
                        ? 'غذا داده نشد | ' + r.reason
                        : r.saved
                          ? 'وارد شد'
                          : meal.rows[p.id]?.amount
                            ? 'نیمه‌کاره'
                            : 'مانده'}
                    </AzText>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={'گزینه‌های استخر ' + faDigits(p.label)}
                    disabled={frozen}
                    onPress={() => skip(p)}
                    style={[col(5), { minHeight: 40, justifyContent: 'center' }]}
                  >
                    <AzText align="center">•••</AzText>
                  </Pressable>
                </View>
              );
            })}
          </View>
          {activePond && (
            <Card>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 24, flexWrap: 'wrap' }}>
                <AzText variant="dBody" weight={600}>
                  {'خانهٔ انتخاب‌شده: مقدار استخر ' + faDigits(activePond.label)}
                </AzText>
                <AzText variant="dFootnote" color="text2">
                  {[
                    historyOf(activePond),
                    stockAtFocus
                      ? 'موجودی ' +
                        reviewItemName(stockAtFocus.id) +
                        ': ' +
                        (stockAtFocus.balance < 0 ? 'منفی ' : '') +
                        formatNumber(Math.abs(stockAtFocus.balance)) +
                        ' کیلو'
                      : null,
                  ]
                    .filter(Boolean)
                    .join(' | ')}
                </AzText>
              </View>
            </Card>
          )}
          <View style={{ flexDirection: 'row', gap: 16, alignItems: 'center' }}>
            <Button size="desk" label="بازبینی و ثبت وعده" onPress={() => setReview(true)} />
            <AzText variant="dFootnote" color="text2">
              {faDigits(done - skippedCount) +
                ' استخر وارد شده، ' +
                (skippedCount ? faDigits(skippedCount) + ' غذا داده نشد، ' : '') +
                faDigits(remaining.length) +
                ' مانده | جمع تا این‌جا ' +
                formatNumber(total) +
                ' کیلوگرم'}
            </AzText>
          </View>
        </>
      ) : (
        <>
          <Progress
            label={faDigits(done) + ' از ' + faDigits(ponds.length) + ' وارد شد'}
            value={ponds.length ? done / ponds.length : 0}
          />
          {pond && active && (
            <>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={pondTitle(pond.label) + '، انتخاب استخر'}
                  onPress={() => setSheet('pond')}
                  hitSlop={4}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 36 }}
                >
                  <AzText variant="title2" style={{ fontSize: 28, lineHeight: 36 }}>
                    {pondTitle(pond.label)}
                  </AzText>
                  <CaretDownIcon size={16} color={c.text} />
                </Pressable>
                <Chip
                  accessibilityLabel="ساعت وعده"
                  icon={ClockIcon}
                  disabled={!editable}
                  label={faDigits(inputTime) + (active.manualTime || active.saved ? '' : '، الان')}
                  onPress={() => {
                    setPendingTime(inputTime);
                    setSheet('time');
                  }}
                />
              </View>
              {active.reason && !editable ? (
                <AzText>{active.reason}</AzText>
              ) : (
                <NumberField
                  key={pond.id}
                  label="مقدار غذا"
                  unit="کیلوگرم"
                  unitInLabel
                  big
                  autoFocus={!!editable}
                  locked={!editable}
                  value={active.amount}
                  onChangeValue={(amount) => put(pond, { amount, saved: false, reason: undefined })}
                  helper={[
                    suggested != null && 'پیشنهاد مشاور هوشمند: ' + formatNumber(suggested, { decimals: 1 }),
                    history,
                  ].filter((line): line is string => !!line)}
                  onSubmitEditing={() => save(pond)}
                />
              )}
              <ListGroup>
                <ListRow
                  title="خوراک"
                  value={activeItem?.name ?? 'انتخاب خوراک'}
                  titleEnd={
                    activeItem && activeItem.balance < 0 ? (
                      <StatusPill tone="warn" label="منفی" icon={null} />
                    ) : undefined
                  }
                  chevron={!!editable}
                  onPress={editable ? () => openFeed(pond) : undefined}
                />
              </ListGroup>
              {activeItem && activeItem.balance < 0 && (
                <Banner kind="warn" title={'موجودی ' + activeItem.name + ' منفی است'}>
                  {'غذا ثبت می‌شود و موجودی به منفی ' +
                    formatNumber(
                      Math.abs(activeItem.balance) + (Math.max(0, parseNumber(active.amount)) || 0),
                    ) +
                    // Board ک۳-۳ adds «؛ به انباردار خبر داده می‌شود»; held back until the storekeeper is really notified.
                    ' کیلو می‌رسد. شاید ورود خوراک ثبت نشده است.'}
                </Banner>
              )}
            </>
          )}
        </>
      )}
      {pond && sheet === 'pond' && (
        <Sheet visible title="انتخاب استخر" cancelLabel="انصراف" onClose={() => setSheet(null)}>
          <ListGroup>
            {ponds.map((p) => (
              <ListRow
                key={p.id}
                title={pondTitle(p.label)}
                checked={p.id === pond.id}
                subtitle={rowOf(p).saved ? 'وارد شد' : 'مانده'}
                onPress={() => select(p, () => setSheet(null))}
              />
            ))}
          </ListGroup>
          <Button
            label="بازبینی وعده"
            kind="secondary"
            onPress={() => {
              setSheet(null);
              setReview(true);
            }}
          />
        </Sheet>
      )}
      {pond && sheet === 'time' && (
        <Sheet
          visible
          title="ساعت وعده"
          cancelLabel="انصراف"
          doneLabel="تأیید"
          onClose={() => setSheet(null)}
          doneDisabled={!measuredAt(context.day, pendingTime, context.timeZone)}
          onDone={() => {
            const at = measuredAt(context.day, pendingTime, context.timeZone);
            if (at) {
              put(pond, { at, manualTime: true });
              setSheet(null);
            }
          }}
        >
          <TimeWheel value={pendingTime} onChange={setPendingTime} />
        </Sheet>
      )}
      {pond && (
        <Sheet
          visible={sheet === 'feed' || sheet === 'skip'}
          onClose={() => setSheet(null)}
          height={sheet === 'feed' ? 400 : 440}
          title={sheet === 'feed' ? 'خوراک استخر ' + faDigits(pond.label) : 'چرا غذا داده نشد؟'}
          cancelLabel="انصراف"
          doneLabel={sheet === 'feed' ? 'تأیید' : undefined}
          doneDisabled={!items.some((i) => i.id === pendingItem)}
          onDone={() => {
            if (!items.some((i) => i.id === pendingItem)) return;
            put(pond, { item: pendingItem, saved: wide && ready({ ...rowOf(pond), item: pendingItem }) });
            setSheet(null);
          }}
          footnote={
            sheet === 'feed'
              ? 'خوراک تازه‌ای که در فهرست نیست با «ورود خوراک» در انبار اضافه می‌شود.'
              : undefined
          }
        >
          {sheet === 'feed' ? (
            <ChoiceList
              options={items.map((i) => ({
                key: i.id,
                label: i.name,
                subtitle:
                  i.balance < 0
                    ? 'موجودی منفی ' + formatNumber(-i.balance) + ' کیلوگرم'
                    : formatNumber(i.balance) +
                      ' کیلوگرم' +
                      (i.dailyUse > 0
                        ? ' | حدود ' + faDigits(Math.floor(i.balance / i.dailyUse)) + ' روز'
                        : ''),
              }))}
              value={pendingItem}
              onChange={setPendingItem}
            />
          ) : (
            <>
              <ChoiceList
                options={reasons.map((s) => ({ key: s, label: s }))}
                value={reason || null}
                onChange={setReason}
              />
              {reason === 'دلیل دیگر' && (
                <TextField label="یادداشت کوتاه" maxLength={250} value={note} onChangeText={setNote} />
              )}
              <View style={{ flexGrow: 1 }} />
              <Button
                full
                size="lg"
                label="ثبت دلیل"
                disabled={!reason || (reason === 'دلیل دیگر' && !note.trim())}
                onPress={() =>
                  put(pond, { reason: reason === 'دلیل دیگر' ? note.trim() : reason, saved: true }, true)
                }
              />
            </>
          )}
        </Sheet>
      )}
      <AlertDialog
        visible={!!unusual}
        title="درست است؟"
        message={
          unusual
            ? 'مقدار استخر ' +
              faDigits(unusual.pond.label) +
              ' بیش از ۵۰٪ با پیشنهاد ' +
              formatNumber(unusual.target) +
              ' کیلوگرم فرق دارد.'
            : ''
        }
        onDismiss={() => setUnusual(null)}
        actions={[
          {
            label: 'درست است',
            style: 'primary',
            onPress: () => {
              if (!unusual) return;
              put(
                unusual.pond,
                { confirmed: { kg: unusual.kg, target: unusual.target }, saved: true, reason: undefined },
                !unusual.submit,
              );
              setUnusual(null);
            },
          },
          {
            label: 'اصلاح',
            onPress: () => {
              if (unusual)
                select(unusual.pond, () => {
                  setEditing(unusual.submit);
                  setReview(false);
                  inputs.current.get(unusual.pond.id)?.focus();
                });
              setUnusual(null);
            },
          },
        ]}
      />
      <AlertDialog
        visible={partial}
        title={faDigits(remaining.length) + ' استخر مانده است'}
        message={remaining.map((p) => pondTitle(p.label)).join('، ')}
        onDismiss={() => setPartial(false)}
        actions={[
          {
            label: 'برگرد و وارد کن',
            style: 'primary',
            onPress: () => {
              setPartial(false);
              if (remaining[0]) select(remaining[0]);
              setReview(false);
            },
          },
          { label: 'همین‌طور ثبت کن', onPress: () => void submit() },
        ]}
      />
    </Screen>
  );
}
