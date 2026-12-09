import { View } from 'react-native';
import { AzText, ListGroup, ListRow, faDigits, formatNumber, EmptyState, WavesIcon } from '@abziyar/ui';
import { type Context, pondTitle, reading, type Round } from './model';

const one = (n: number) => faDigits(formatNumber(n, { decimals: 1 }));
type Pond = Context['ponds'][number];

/** The meals of the day for one pond: time from the farm schedule, the workbook's suggested kg, and what was given. */
export function pondMeals(context: Context, p: Pond, sent: Record<string, number>) {
  const times = new Map<number, string | undefined>();
  for (const s of context.schedule ?? []) {
    const n = /^وعده\s+([0-9۰-۹]+)$/.exec(s.title)?.[1];
    if (n) times.set(Number(n.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))), s.time);
  }
  const targets = context.feedTargets ?? [];
  const count = Math.min(12, Math.max(4, ...times.keys(), ...targets.map((t) => t.meal)));
  return Array.from({ length: count }, (_, i) => {
    const n = i + 1;
    const given = (context.recentMeals ?? []).find((m) => m.day === context.day && m.cycleId === p.cycleId && m.meal === n);
    const local = sent[p.id + ':' + n];
    return {
      n,
      time: times.get(n),
      suggested: targets.find((t) => t.cycleId === p.cycleId && t.meal === n)?.kg,
      given: given ? (given.skipReason ? null : given.kg) : local,
      done: !!given || local != null,
    };
  });
}

/**
 * The expert's first screen (Mahdi, 2026-12-09): every pond of the farm, each with what is already sent today. A tap opens
 * the pond's page, where oxygen, temperature, losses, biometry and the meals are all entered and sent once.
 */
export function PondList({ context, round, slotLabel, sent, open }: {
  context: Context;
  round: Round;
  slotLabel: string;
  sent: Record<string, number>;
  open: (pond: Pond) => void;
}) {
  return (
    <View style={{ gap: 8 }}>
      <AzText variant="headline">استخرها</AzText>
      {context.ponds.length === 0 && <EmptyState icon={WavesIcon} title="استخری با دورهٔ فعال نیست">وقتی در استخری ذخیره‌سازی شود، کارهای روزانه‌اش اینجا می‌آید.</EmptyState>}
      {context.ponds.length > 0 && <ListGroup>
        {context.ponds.map((p) => {
          const row = round.rows[p.id];
          const sentRow = !!row?.op && row.receipt?.status !== 'rejected';
          const water = sentRow
            ? row!.form.reason ? 'اندازه‌گیری نشد' : 'اکسیژن ' + one(reading(row!.form.oxygen)) + '، دما ' + one(reading(row!.form.temp))
            : p.today && !row ? (p.today.skipped ? 'اندازه‌گیری نشد' : 'اکسیژن ' + (p.today.oxygen != null ? one(p.today.oxygen) : '—'))
              : null;
          const meals = pondMeals(context, p, sent);
          const given = meals.filter((m) => m.done).length;
          const done = !!water;
          return (
            <ListRow
              key={p.id}
              title={pondTitle(p.label)}
              subtitle={(water ? slotLabel + ' ثبت شد: ' + water : slotLabel + ' ثبت نشده') + ' | وعده ' + faDigits(given) + ' از ' + faDigits(meals.length)}
              done={done}
              chevron
              onPress={() => open(p)}
            />
          );
        })}
      </ListGroup>}
    </View>
  );
}
