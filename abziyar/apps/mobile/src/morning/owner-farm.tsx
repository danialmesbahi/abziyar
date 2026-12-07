import { formatIranMobile } from '@abziyar/domain';
import { AzText, Button, Card, ListGroup, ListRow, SectionHeader, faDigits, formatNumber } from '@abziyar/ui';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { type Me, useSession } from '@/auth/session';
import { type Context, type DirectoryPond } from './model';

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
  const [retry, setRetry] = useState(0);
  // Keyed by request, so a new farm or a retry shows loading without resetting state inside the effect.
  const key = farmId + ':' + retry;
  const [result, setResult] = useState<{ key: string; rows?: Member[]; error?: true } | null>(null);
  const current = result?.key === key ? result : null;
  const rows = current?.rows ?? null;
  const error = !!current?.error;
  useEffect(() => {
    let alive = true;
    void authed<Member[]>('/me/farms/' + farmId + '/staff')
      .then((data) => {
        if (alive) setResult({ key, rows: data });
      })
      .catch(() => {
        if (alive) setResult({ key, error: true });
      });
    return () => {
      alive = false;
    };
  }, [authed, farmId, key]);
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
            <View key={title} style={{ gap: 8 }}>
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
  const age = pond.stockedOn
    ? Math.floor((Date.parse(context.day) - Date.parse(pond.stockedOn)) / 86400000) + 1
    : null;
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
}: {
  context: Context;
  farm: Me['farms'][number];
  person: string;
  openPond: (id: string) => void;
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
      {ponds?.length ? (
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
