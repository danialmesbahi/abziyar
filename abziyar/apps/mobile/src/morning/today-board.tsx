import { useState } from 'react';
import { View } from 'react-native';
import { AzText, Button, Card, NumberField, faDigits, formatNumber, parseNumber } from '@abziyar/ui';
import type { SyncOp } from '@abziyar/sync';
import { createOp } from '@/sync/record';
import { type Context, pondTitle, reading, type Round } from './model';

const kg = (n: number) => faDigits(formatNumber(n, { decimals: 1 })) + ' کیلو';
const one = (n: number) => faDigits(formatNumber(n, { decimals: 1 }));

/**
 * The expert's first screen, one card per pond (Mahdi, 2026-12-09: «همه اطلاعات حیاتی را همان صفحهٔ اول ببیند و وارد
 * کند»): the morning oxygen and temperature, losses and biometry from the morning form (opened from here), and every meal
 * of the day with the farm workbook's suggested amount, entered right on the card.
 */
export function TodayBoard({ context, round, slotLabel, enqueue, openPond, closed }: {
  context: Context;
  slotLabel: string;
  round: Round;
  enqueue: ((op: SyncOp) => Promise<void>) | null;
  openPond: (pondId: string) => void;
  closed: boolean;
}) {
  const [typed, setTyped] = useState<Record<string, string>>({});
  const [sent, setSent] = useState<Record<string, number>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const fromSchedule = (context.schedule ?? []).map((s) => /^وعده\s+([0-9۰-۹]+)$/.exec(s.title)?.[1])
    .filter(Boolean).map((n) => Number(String(n).replace(/[۰-۹]/g, (c) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c)))));
  const fromTargets = (context.feedTargets ?? []).map((t) => t.meal);
  const mealCount = Math.min(12, Math.max(4, ...fromSchedule, ...fromTargets));
  const meals = Array.from({ length: mealCount }, (_, i) => i + 1);
  const today = (context.recentMeals ?? []).filter((m) => m.day === context.day);

  async function give(p: Context['ponds'][number], meal: number) {
    const k = p.id + ':' + meal;
    const value = typed[k]?.trim() ? parseNumber(typed[k]!) : (context.feedTargets ?? []).find((t) => t.cycleId === p.cycleId && t.meal === meal)?.kg;
    const item = [...(context.recentMeals ?? [])].reverse().find((m) => m.cycleId === p.cycleId && m.itemId)?.itemId ?? p.lastFeedItemId;
    if (!enqueue || value == null || !(value > 0)) return;
    if (!item) {
      setFailure('برای ' + pondTitle(p.label) + ' هنوز خوراکی ثبت نشده؛ وعدهٔ اول را از دور غذادهی بدهید تا نوع خوراک انتخاب شود.');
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

  return (
    <View style={{ gap: 12 }}>
      <AzText variant="headline">همهٔ استخرها، امروز</AzText>
      {!!failure && <AzText color="crit">{failure}</AzText>}
      {context.ponds.map((p) => {
        const row = round.rows[p.id];
        const f = row?.form;
        const water = f
          ? f.reason ? 'اندازه‌گیری نشد' : 'اکسیژن ' + one(reading(f.oxygen)) + ' | دما ' + one(reading(f.temp))
          : p.today ? 'اکسیژن ' + (p.today.oxygen != null ? one(p.today.oxygen) : '—') + ' | دما ' + (p.today.temp != null ? one(p.today.temp) : '—')
            : 'ثبت نشده';
        const extra = [
          f?.lossKg?.trim() ? 'تلفات ' + kg(reading(f.lossKg)) : '',
          f?.bioG?.trim() ? 'بیومتری ' + one(reading(f.bioG)) + ' گرم' : '',
        ].filter(Boolean).join(' | ');
        return (
          <Card key={p.id} gap={10}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <AzText variant="headline">{pondTitle(p.label)}</AzText>
              {!closed && !round.submitted && (
                <Button kind="secondary" size="sm" label={(row ? 'اصلاح ' : 'ثبت ') + slotLabel} onPress={() => openPond(p.id)} />
              )}
            </View>
            <AzText color={row || p.today ? 'text' : 'text3'}>{slotLabel + ': ' + water + (extra ? ' | ' + extra : '')}</AzText>
            <View style={{ gap: 6 }}>
              <AzText variant="footnote" color="text3">وعده‌های غذا</AzText>
              {meals.map((n) => {
                const k = p.id + ':' + n;
                const done = today.find((m) => m.cycleId === p.cycleId && m.meal === n);
                const target = (context.feedTargets ?? []).find((t) => t.cycleId === p.cycleId && t.meal === n)?.kg;
                const given = done ? (done.skipReason ? null : done.kg) : sent[k];
                if (done || sent[k] != null)
                  return (
                    <AzText key={n}>{'وعده ' + faDigits(n) + ': ' + (given == null ? 'داده نشد' : kg(given)) + ' ✓' +
                      (target != null ? ' (پیشنهادی ' + kg(target) + ')' : '')}</AzText>
                  );
                return (
                  <View key={n} style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
                    <View style={{ flex: 1 }}>
                      <NumberField big={false} label={'وعده ' + faDigits(n)} unit="کیلو" value={typed[k] ?? ''} decimals={1}
                        placeholder={target != null ? 'پیشنهادی ' + one(target) : undefined}
                        onChangeValue={(t) => setTyped((x) => ({ ...x, [k]: t }))} />
                    </View>
                    <Button size="sm" label="ثبت" disabled={closed || !enqueue || busy === k || (!typed[k]?.trim() && target == null)}
                      loading={busy === k} onPress={() => void give(p, n)} />
                  </View>
                );
              })}
            </View>
          </Card>
        );
      })}
    </View>
  );
}
