import { AzText, Card, ListGroup, ListRow, SectionHeader, faDigits, formatNumber } from '@abziyar/ui';
import { View } from 'react-native';
import { type Me } from '@/auth/session';
import { DeskTable } from '@/components/desk-table';
import { cycleDay, type Context, type DirectoryPond } from './model';

const kinds = { earthen: 'خاکی', lined: 'لاینر', nursery: 'نرسری', reservoir: 'مخزن آب' };
function describe(pond: DirectoryPond, context: Context) {
  const age = pond.stockedOn ? cycleDay(pond.stockedOn, context.day) : null;
  return [
    pond.type && kinds[pond.type],
    pond.areaM2 != null && formatNumber(pond.areaM2) + ' متر مربع',
    pond.depthM != null && formatNumber(pond.depthM) + ' متر',
    !pond.cycleId ? 'بدون دوره' : age ? 'روز ' + faDigits(age) : 'دوره باز',
    pond.threshold != null && 'آستانه جدا ' + formatNumber(pond.threshold, { decimals: 1 }),
  ]
    .filter(Boolean)
    .join(' | ');
}
export function FarmOverview({
  context,
  farm,
  person,
  openPond,
  wide,
}: {
  context: Context;
  farm: Me['farms'][number];
  person: string;
  openPond: (id: string) => void;
  wide?: boolean;
}) {
  const ponds = context.directory;
  return (
    <>
      <Card>
        <AzText variant="headline">{farm.name}</AzText>
        <AzText variant="subhead" color="text2">
          {[context.province, context.county].filter(Boolean).join('، ') || 'نشانی ثبت نشده'} | {person}
        </AzText>
        {context.threshold != null && (
          <AzText variant="subhead">
            {'آستانه اکسیژن مزرعه ' + formatNumber(context.threshold, { decimals: 1 })}
          </AzText>
        )}
      </Card>
      <SectionHeader
        title={
          ponds
            ? 'استخرها | ' +
              faDigits(ponds.filter((p) => p.cycleId).length) +
              ' فعال از ' +
              faDigits(ponds.length)
            : 'استخرها'
        }
      />
      {ponds?.length && wide ? (
        // Board م۴-۲: one row per pond, its facts in columns; a row opens the pond.
        <DeskTable
          columns={[1, 0.8, 1, 0.7, 1.6, 1]}
          head={['استخر', 'نوع', 'مساحت', 'عمق', 'دوره فعال', 'آستانه اکسیژن']}
          rows={ponds.map((p) => {
            const age = p.stockedOn ? cycleDay(p.stockedOn, context.day) : null;
            const stocked = p.stockedOn
              ? new Intl.DateTimeFormat('fa-IR', { month: 'long', day: 'numeric', timeZone: 'UTC' }).format(new Date(p.stockedOn))
              : null;
            return {
              key: p.id,
              label: 'استخر ' + faDigits(p.label),
              onPress: () => openPond(p.id),
              cells: [
                'استخر ' + faDigits(p.label),
                p.type ? kinds[p.type] : '—',
                p.areaM2 != null ? formatNumber(p.areaM2) + ' متر مربع' : '—',
                p.depthM != null ? formatNumber(p.depthM) + ' متر' : '—',
                !p.cycleId ? 'بدون دوره' : [age && 'روز ' + faDigits(age), stocked && 'از ' + stocked].filter(Boolean).join(' ') || 'دوره باز',
                p.threshold != null
                  ? 'جدا، ' + formatNumber(p.threshold, { decimals: 1 })
                  : context.threshold != null
                    ? 'مزرعه، ' + formatNumber(context.threshold, { decimals: 1 })
                    : '—',
              ],
            };
          })}
        />
      ) : ponds?.length ? (
        <ListGroup>
          {ponds.map((p) => (
            <ListRow
              key={p.id}
              title={'استخر ' + faDigits(p.label)}
              subtitle={describe(p, context)}
              onPress={() => openPond(p.id)}
            />
          ))}
        </ListGroup>
      ) : (
        <AzText color="text2">{ponds ? 'استخری ثبت نشده است.' : 'فهرست کامل استخرها در دسترس نیست.'}</AzText>
      )}
    </>
  );
}
