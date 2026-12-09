import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { CheckCircleIcon } from 'phosphor-react-native';
import { AzText, Button, Card, NumberField, faDigits, formatNumber, parseNumber, useAz } from '@abziyar/ui';
import type { SyncOp } from '@abziyar/sync';
import { DeskTable } from '@/components/desk-table';
import { createOp } from '@/sync/record';
import { type Context, pondTitle, reading, type Round } from './model';

const one = (n: number) => faDigits(formatNumber(n, { decimals: 1 }));
const toLatin = (s: string) => s.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
type Pond = Context['ponds'][number];

/**
 * The expert's first screen (Mahdi, 2026-12-09: «همه اطلاعات حیاتی را همان صفحهٔ اول ببیند و وارد کند»). One compact
 * row per pond on desktop, one short card per pond on phones: the slot's oxygen and temperature (entered in the pond form,
 * opened from here), losses and biometry, and each meal of the day as one line, its time, the workbook's suggested kg, a
 * small kilo field (empty means the suggestion) and «ثبت».
 */
export function TodayBoard({ context, round, slotLabel, enqueue, openPond, closed, wide, stock }: {
  context: Context;
  round: Round;
  slotLabel: string;
  enqueue: ((op: SyncOp) => Promise<void>) | null;
  openPond: (pondId: string) => void;
  closed: boolean;
  wide: boolean;
  /** The farm's store, so a pond with no feed given yet this cycle takes the item with the most in stock. */
  stock: () => Promise<{ items: { id: string; balance: number }[] }>;
}) {
  const { c } = useAz();
  const [store, setStore] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    stock().then((s) => live && setStore([...s.items].sort((a, b) => b.balance - a.balance)[0]?.id ?? null)).catch(() => {});
    return () => { live = false; };
  }, [stock]);
  const [typed, setTyped] = useState<Record<string, string>>({});
  const [sent, setSent] = useState<Record<string, number>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const times = new Map<number, string | undefined>();
  for (const s of context.schedule ?? []) {
    const n = /^وعده\s+([0-9۰-۹]+)$/.exec(s.title)?.[1];
    if (n) times.set(Number(toLatin(n)), s.time);
  }
  const targets = context.feedTargets ?? [];
  const mealCount = Math.min(12, Math.max(4, ...times.keys(), ...targets.map((t) => t.meal)));
  const meals = Array.from({ length: mealCount }, (_, i) => i + 1);
  const today = (context.recentMeals ?? []).filter((m) => m.day === context.day);
  const target = (p: Pond, n: number) => targets.find((t) => t.cycleId === p.cycleId && t.meal === n)?.kg;
  const mealName = (n: number) => 'وعده ' + faDigits(n);
  const clock = (n: number) => (times.get(n) ? 'ساعت ' + faDigits(times.get(n)!.replace(/^0/, '')) : '');

  async function give(p: Pond, meal: number) {
    const k = p.id + ':' + meal;
    const value = typed[k]?.trim() ? parseNumber(typed[k]!) : target(p, meal);
    const item = [...(context.recentMeals ?? [])].reverse().find((m) => m.cycleId === p.cycleId && m.itemId)?.itemId ?? p.lastFeedItemId ?? store;
    if (!enqueue || value == null || !(value > 0)) return;
    if (!item) {
      setFailure('برای ' + pondTitle(p.label) + ' خوراکی در انبار نیست. اول خوراک را در انبار ثبت کنید.');
      return;
    }
    setBusy(k);
    setFailure(null);
    try {
      await enqueue(createOp('feedings', { pondId: p.id, cycleId: p.cycleId, localDate: context.day, meal, feedKg: value, feedItemId: item }));
      setSent((s) => ({ ...s, [k]: value }));
    } catch {
      setFailure('ثبت وعده انجام نشد. دوباره تلاش کنید.');
    } finally {
      setBusy(null);
    }
  }

  const water = (p: Pond) => {
    const f = round.rows[p.id]?.form;
    if (f) return f.reason ? 'اندازه‌گیری نشد' : 'O₂ ' + one(reading(f.oxygen)) + ' · ' + one(reading(f.temp)) + '°';
    if (p.today) return p.today.skipped ? 'اندازه‌گیری نشد' : 'O₂ ' + (p.today.oxygen != null ? one(p.today.oxygen) : '—') + ' · ' + (p.today.temp != null ? one(p.today.temp) + '°' : '—');
    return null;
  };
  const extras = (p: Pond) => {
    const f = round.rows[p.id]?.form;
    return [f?.lossKg?.trim() ? 'تلفات ' + one(reading(f.lossKg)) + ' کیلو' : '', f?.bioG?.trim() ? 'بیومتری ' + one(reading(f.bioG)) + ' گرم' : '']
      .filter(Boolean).join(' · ');
  };
  const canOpen = !closed && !round.submitted;
  const slotCell = (p: Pond) => {
    const w = water(p);
    if (w) return <AzText variant={wide ? 'dBody' : 'subhead'}>{w}</AzText>;
    return canOpen ? <Button kind="secondary" size={wide ? 'deskSm' : 'sm'} label={'ثبت ' + slotLabel} onPress={() => openPond(p.id)} />
      : <AzText variant="subhead" color="text3">ثبت نشده</AzText>;
  };

  const meal = (p: Pond, n: number) => {
    const k = p.id + ':' + n;
    const done = today.find((m) => m.cycleId === p.cycleId && m.meal === n);
    const suggested = target(p, n);
    if (done || sent[k] != null) {
      const kg = done ? (done.skipReason ? null : done.kg) : sent[k]!;
      return (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <CheckCircleIcon size={16} weight="fill" color={kg == null ? c.text3 : c.ok} />
          <AzText variant="subhead" weight={600} color={kg == null ? 'text3' : 'ok'}>{kg == null ? 'داده نشد' : one(kg) + ' کیلو'}</AzText>
        </View>
      );
    }
    return (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <View style={{ width: wide ? 96 : 92 }}>
          <NumberField compact label={mealName(n)} value={typed[k] ?? ''} decimals={1}
            placeholder={suggested != null ? one(suggested) : 'کیلو'}
            onChangeValue={(t) => setTyped((x) => ({ ...x, [k]: t }))} />
        </View>
        <Button size={wide ? 'deskSm' : 'sm'} label="ثبت" loading={busy === k}
          disabled={closed || !enqueue || busy === k || (!typed[k]?.trim() && suggested == null)} onPress={() => void give(p, n)} />
      </View>
    );
  };

  const head = (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
      <AzText variant="headline">امروز در یک نگاه</AzText>
      <AzText variant="footnote" color="text3">خانهٔ خالی یعنی مقدار پیشنهادی</AzText>
    </View>
  );

  if (wide)
    return (
      <View style={{ gap: 10 }}>
        {head}
        {!!failure && <AzText color="crit">{failure}</AzText>}
        <DeskTable
          columns={[0.8, 1.3, 1.3, ...meals.map(() => 1.5)]}
          head={['استخر', slotLabel, 'تلفات و بیومتری', ...meals.map((n) => mealName(n) + (clock(n) ? '، ' + clock(n) : ''))]}
          rows={context.ponds.map((p) => ({
            key: p.id,
            cells: [
              <AzText key="t" variant="dBody" weight={600}>{pondTitle(p.label)}</AzText>,
              slotCell(p),
              <AzText key="x" variant="dBody" color={extras(p) ? 'text' : 'text3'}>{extras(p) || '—'}</AzText>,
              ...meals.map((n) => (
                <View key={n} style={{ gap: 2 }}>
                  {meal(p, n)}
                  {target(p, n) != null && <AzText variant="caption" weight={400} color="text3">{'پیشنهاد ' + one(target(p, n)!)}</AzText>}
                </View>
              )),
            ],
          }))}
        />
      </View>
    );

  return (
    <View style={{ gap: 10 }}>
      {head}
      {!!failure && <AzText color="crit">{failure}</AzText>}
      {context.ponds.map((p) => (
        <Card key={p.id} gap={0}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, paddingBottom: 8 }}>
            <View style={{ gap: 2, flexShrink: 1 }}>
              <AzText variant="headline">{pondTitle(p.label)}</AzText>
              {!!extras(p) && <AzText variant="footnote" color="text3">{extras(p)}</AzText>}
            </View>
            {slotCell(p)}
          </View>
          {meals.map((n) => (
            <View key={n} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, minHeight: 48,
              borderTopWidth: 1, borderColor: c.border }}>
              <View style={{ flexShrink: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
                  <AzText variant="subhead" weight={600}>{mealName(n)}</AzText>
                  {!!times.get(n) && <AzText variant="caption" weight={400} color="text3">{faDigits(times.get(n)!.replace(/^0/, ''))}</AzText>}
                </View>
                <AzText variant="caption" weight={400} color="text3">
                  {target(p, n) != null ? 'پیشنهاد ' + one(target(p, n)!) + ' کیلو' : 'بدون پیشنهاد'}
                </AzText>
              </View>
              {meal(p, n)}
            </View>
          ))}
        </Card>
      ))}
    </View>
  );
}
