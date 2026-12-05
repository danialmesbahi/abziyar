import { formatIranMobile } from '@abziyar/domain';
import { AzText, Button, Card, ListGroup, ListRow, SectionHeader, faDigits, formatNumber } from '@abziyar/ui';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { type Me, useSession } from '@/auth/session';
import { DeskTable } from '@/components/desk-table';
import { cycleDay, type Context, type DirectoryPond } from './model';

import { farmRoleNames } from '@/auth/farm-roles';
const kinds = { earthen: 'خاکی', lined: 'لاینر', nursery: 'نرسری', reservoir: 'مخزن آب' };
type Member = {
  id: string;
  role: Me['farms'][number]['role'];
  hasStorekeeperRole?: boolean;
  name: string | null;
  mobile: string | null;
  revokedAt: string | null;
  lastReceivedAt: string | null;
};
function receipt(at: string | null, timeZone: string) {
  return at
    ? new Intl.DateTimeFormat('fa-IR', {
        month: 'long',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        timeZone,
      }).format(new Date(at))
    : 'نامعلوم';
}
export function FarmTeam({ farmId, zone, wide }: { farmId: string; zone: string; wide: boolean }) {
  const { authed } = useSession();
  const [rows, setRows] = useState<Member[] | null>(null);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let alive = true;
    setError(false);
    setRows(null);
    void authed<Member[]>('/me/farms/' + farmId + '/staff')
      .then((data) => {
        if (alive) setRows(data);
      })
      .catch(() => {
        if (alive) setError(true);
      });
    return () => {
      alive = false;
    };
  }, [authed, farmId, retry]);
  if (error)
    return (
      <Card>
        <AzText color="text2">فهرست کارکنان دریافت نشد.</AzText>
        <Button kind="secondary" label="دوباره" onPress={() => setRetry((n) => n + 1)} />
      </Card>
    );
  if (!rows)
    return (
      <AzText color="text2" accessibilityLiveRegion="polite">
        در حال دریافت کارکنان…
      </AzText>
    );
  const active = rows.filter((r) => !r.revokedAt);
  const former = rows.filter((r) => r.revokedAt);
  const groups = [
    [active, 'فعال'],
    [former, 'دسترسی لغوشده'],
  ] as const;
  return (
    <>
      <AzText color="text2" variant="subhead">
        {faDigits(active.length) + ' نفر فعال'}
      </AzText>
      {groups.map(
        ([members, title]) =>
          members.length > 0 && (
            <View key={title} style={{ gap: 16 }}>
              <SectionHeader title={title} />
              {wide ? (
                <Card gap={0}>
                  <View style={{ flexDirection: 'row', gap: 12, padding: 10 }}>
                    {['نام', 'نقش', 'موبایل', 'آخرین دریافت در مزرعه', 'وضعیت'].map((label) => (
                      <AzText key={label} weight={600} variant="dTable" style={{ flex: 1 }}>
                        {label}
                      </AzText>
                    ))}
                  </View>
                  {members.map((member) => (
                    <View key={member.id} style={{ flexDirection: 'row', gap: 12, padding: 10 }}>
                      {[
                        member.name || 'نام ثبت نشده',
                        farmRoleNames(member).join('، '),
                        member.mobile ? formatIranMobile(member.mobile) : '—',
                        receipt(member.lastReceivedAt, zone),
                        member.revokedAt ? 'لغو ' + receipt(member.revokedAt, zone) : 'فعال',
                      ].map((value, i) => (
                        <AzText key={i} variant="dTable" style={{ flex: 1 }}>
                          {value}
                        </AzText>
                      ))}
                    </View>
                  ))}
                </Card>
              ) : (
                <ListGroup>
                  {members.map((member) => (
                    <ListRow
                      key={member.id}
                      title={member.name || (member.mobile ? formatIranMobile(member.mobile) : 'عضو پیشین')}
                      subtitle={
                        farmRoleNames(member).join('، ') +
                        ' | ' +
                        (member.revokedAt
                          ? 'لغو ' + receipt(member.revokedAt, zone)
                          : 'آخرین دریافت در مزرعه ' + receipt(member.lastReceivedAt, zone))
                      }
                    />
                  ))}
                </ListGroup>
              )}
            </View>
          ),
      )}
    </>
  );
}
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
