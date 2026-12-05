import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform, Pressable, View, type ViewStyle } from 'react-native';
import {
  AlertDialog,
  Screen,
  TopBar,
  AzText,
  BackButton,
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
import { type Context, type Pond } from '@/morning/model';
import { ReviewFrame } from '@/morning/round-review';
import { newId } from '@/morning/use-round';
import { keys, read, write } from '@/morning/storage';
import type { InventoryData } from './inventory';

type Row = {
  amount: string;
  item: string;
  at: string;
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
      body: { protocol: 1, farmId: farm, ops } satisfies PushRequest,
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
  const [sheet, setSheet] = useState<'feed' | 'skip' | null>(null);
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
      if (active) setError('خواندن پیش‌نویس وعده ممکن نشد.');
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
          if (alive.current) setError('ذخیره انجام نشد. پیش‌نویس را دوباره باز کنید.');
        },
      );
      return task;
    },
    [key],
  );
  if (!meal)
    return (
      <>
        <BackButton label="امروز" onPress={close} />
        <AzText>{error || 'در حال دریافت وعده…'}</AzText>
        <Button kind="plain" label="دوباره" onPress={() => reload((n) => n + 1)} />
      </>
    );
  const ponds = context.ponds;
  const pond = ponds.find((p) => p.id === meal.current) ?? ponds[0];
  const recent = context.recentMeals ?? [];
  const previous = (p: Pond) =>
    recent.find((r) => r.cycleId === p.cycleId && r.meal === number && r.day !== context.day);
  const serverRow = (p: Pond) =>
    recent.find((r) => r.cycleId === p.cycleId && r.meal === number && r.day === context.day);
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
    const last = recent.filter((r) => r.cycleId === p.cycleId && r.itemId).at(-1);
    return {
      amount: '',
      item: last?.itemId ?? items[0]?.id ?? '',
      at: new Date().toISOString(),
    };
  }
  const readOnlyRow = (p: Pond) =>
    !!serverRow(p) ||
    (!!meal.rows[p.id]?.op && (!meal.rows[p.id]?.result || meal.rows[p.id]?.result?.status === 'applied'));
  const remaining = ponds.filter((p) => !rowOf(p).saved);
  const done = ponds.length - remaining.length;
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
  function save(p: Pond) {
    const r = rowOf(p),
      n = parseNumber(r.amount);
    if (!Number.isFinite(n) || n <= 0 || n > 5000 || !items.some((i) => i.id === r.item)) {
      setError('مقدار غذا و خوراک این استخر را بررسی کنید.');
      return;
    }
    setError('');
    put(p, { saved: true, reason: undefined }, true);
  }
  async function submit() {
    if (!done || locked) return;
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
  const activeRows = pond ? [pond] : [];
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
      maxWidth={wide ? undefined : 560}
      contentStyle={{ paddingHorizontal: wide ? 32 : 16, paddingTop: wide ? 26 : 8, gap: summary ? 12 : 16 }}
      top={
        wide ? undefined : (
          <TopBar
            title={summary ? 'بازبینی ' + title : title}
            start={<BackButton label="امروز" onPress={close} />}
          />
        )
      }
      footer={!wide && summary ? action : undefined}
    >
      {wide && (
        <>
          <BackButton label="امروز" onPress={close} />
          <AzText variant="dTitle1" accessibilityRole="header">
            {title}
          </AzText>
        </>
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
                      <AzText key={headers[i]} variant="subhead" style={reviewCells[i]}>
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
          <Card>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <AzText variant="headline">جمع این وعده</AzText>
              <AzText variant="headline">{formatNumber(total, { decimals: 1 }) + ' کیلوگرم'}</AzText>
            </View>
            <AzText variant="footnote" color="text2">
              {'از انبار: ' +
                Array.from(sums, ([id, kg]) => reviewItemName(id) + ' ' + formatNumber(kg, { decimals: 1 })).join(
                  ' | ',
                )}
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
                      —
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
                      onPress={() => select(p, () => setSheet('feed'))}
                    >
                      <AzText variant="dTable" color="accentText">
                        {r.reason ? '—' : (stock?.name ?? 'انتخاب خوراک')}
                      </AzText>
                      {stock && stock.balance < 0 && !r.reason && (
                        <AzText variant="caption" color="warn">
                          منفی
                        </AzText>
                      )}
                    </Pressable>
                  </View>
                  <View style={col(4)}>
                    <AzText variant="dFootnote" color="text2">
                      {r.reason
                        ? 'غذا داده نشد | ' + r.reason
                        : r.saved
                          ? 'وارد شد'
                          : r.amount
                            ? 'پیش‌نویس'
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
              <AzText variant="dBody" weight={600}>
                {'خانه فعال: مقدار استخر ' + faDigits(activePond.label)}
              </AzText>
              <AzText variant="dFootnote" color="text2">
                {[
                  'دیروز ' + (previous(activePond) ? formatNumber(previous(activePond)!.kg) : '—'),
                  stockAtFocus
                    ? 'موجودی ' + stockAtFocus.name + ' | ' + formatNumber(stockAtFocus.balance) + ' کیلوگرم'
                    : null,
                ]
                  .filter(Boolean)
                  .join(' | ')}
              </AzText>
            </Card>
          )}
          <View style={{ flexDirection: 'row', gap: 16, alignItems: 'center' }}>
            <Button size="desk" label="بازبینی و ثبت وعده" onPress={() => setReview(true)} />
            <AzText variant="dFootnote" color="text2">
              {faDigits(done) +
                ' وارد شد، ' +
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
          {activeRows.map((p) => {
            const r = rowOf(p),
              item = items.find((i) => i.id === r.item),
              prev = previous(p);
            return (
              <Card key={p.id} title={'استخر ' + faDigits(p.label)}>
                {(r.saved && !editing && !wide) || readOnlyRow(p) ? (
                  <AzText>{r.reason ?? formatNumber(parseNumber(r.amount)) + ' کیلوگرم'}</AzText>
                ) : (
                  <>
                    <NumberField
                      label="مقدار غذا"
                      unit="کیلوگرم"
                      big={!wide}
                      compact={wide}
                      value={r.amount}
                      onChangeValue={(v) => put(p, { amount: v, saved: false, reason: undefined })}
                      helper={prev ? 'دیروز ' + formatNumber(prev.kg) : undefined}
                      onSubmitEditing={() => save(p)}
                    />
                    <ListRow
                      title="خوراک"
                      value={item?.name ?? 'انتخاب خوراک'}
                      onPress={() => {
                        select(p, () => setSheet('feed'));
                      }}
                    />
                    {item && item.balance < 0 && (
                      <InlineWarning>{'موجودی ' + item.name + ' منفی است.'}</InlineWarning>
                    )}
                    <Button
                      label={
                        editing
                          ? 'ذخیره و بازگشت'
                          : remaining.length <= 1
                            ? 'ذخیره و بازبینی'
                            : 'ذخیره و استخر بعدی'
                      }
                      onPress={() => save(p)}
                    />
                    <Button
                      kind="plain"
                      label="غذا داده نشد"
                      onPress={() => {
                        select(p, () => {
                          setReason('');
                          setNote('');
                          setSheet('skip');
                        });
                      }}
                    />
                  </>
                )}
              </Card>
            );
          })}
          <Button kind="secondary" label="بازبینی وعده" onPress={() => setReview(true)} />
        </>
      )}
      {pond && (
        <Sheet
          visible={!!sheet}
          onClose={() => setSheet(null)}
          title={sheet === 'feed' ? 'خوراک استخر ' + faDigits(pond.label) : 'چرا غذا داده نشد؟'}
          cancelLabel="انصراف"
        >
          {sheet === 'feed' ? (
            <ChoiceList
              options={items.map((i) => ({
                key: i.id,
                label: i.name,
                subtitle: formatNumber(i.balance) + ' کیلوگرم',
              }))}
              value={rowOf(pond).item}
              onChange={(item) => {
                put(pond, { item, saved: wide && ready({ ...rowOf(pond), item }) });
                setSheet(null);
              }}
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
              <Button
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
        visible={partial}
        title={faDigits(remaining.length) + ' استخر مانده است'}
        message={remaining.map((p) => 'استخر ' + faDigits(p.label)).join('، ')}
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
