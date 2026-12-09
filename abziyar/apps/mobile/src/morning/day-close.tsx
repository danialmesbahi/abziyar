import {
  AzText,
  BackButton,
  Banner,
  Button,
  Card,
  ListGroup,
  ListRow,
  Screen,
  TopBar,
  faDigits,
  useAz,
} from '@abziyar/ui';
import { PageSkeleton } from '@/components/page-skeleton';
import { taskLabel, type DayReport, type DayTask } from '@abziyar/sync';
import { QueryClient, useQuery } from '@tanstack/react-query';
import { useSession } from '@/auth/session';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { CheckCircleIcon, WarningCircleIcon } from 'phosphor-react-native';
import { pondTitle } from './model';

export function DayCloseScreen({
  report,
  error,
  busy,
  wide,
  back,
  close,
  refresh,
  open,
}: {
  report: DayReport | null;
  error: string;
  busy: boolean;
  wide: boolean;
  back: () => void;
  close: () => void;
  refresh: () => void;
  open: (task: DayTask, pond: string) => void;
}) {
  const { c, shadow } = useAz();
  const rows = report?.rows.filter((r) => r.missing.length) ?? [];
  const action = report && !report.closure && (
    <Button
      size={wide ? 'desk' : 'lg'}
      full={!wide}
      loading={busy}
      disabled={busy}
      label={rows.length ? 'همین درست است، روز را ببند' : 'روز را ببند'}
      onPress={close}
    />
  );
  const lockNote = (
    <AzText variant="footnote" color="text2" align={wide ? undefined : 'center'}>
      روز بسته‌شده دوباره باز نمی‌شود
    </AzText>
  );
  const names = (ids: string[]) => {
    const labels = ids.map((id) => faDigits(report?.ponds.find((p) => p.id === id)?.label ?? ''));
    return (
      'استخر ' +
      (labels.length <= 1
        ? labels.join('')
        : labels.slice(0, -1).join('، ') + ' و ' + labels[labels.length - 1])
    );
  };
  return (
    <Screen
      top={!wide && <TopBar title="پایان ثبت امروز" start={<BackButton label="امروز" onPress={back} />} />}
      footer={
        !wide &&
        action && (
          // Board ک۷-۱ `.p-cta`: the note sits above the button, 6 apart.
          <View style={{ gap: 6 }}>
            {lockNote}
            {action}
          </View>
        )
      }
      maxWidth={wide ? undefined : 560}
      contentStyle={{ paddingHorizontal: wide ? 32 : 16, paddingTop: wide ? 26 : 8, gap: wide ? 20 : 12 }}
    >
      {wide && (
        <View style={{ gap: 4 }}>
          <AzText variant="dTitle1">پایان ثبت امروز</AzText>
          {report && (
            <AzText variant="dFootnote" color="text2">
              {new Intl.DateTimeFormat('fa-IR', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                timeZone: 'UTC',
              }).format(new Date(report.day + 'T12:00:00Z')) +
                ' | ' +
                new Intl.DateTimeFormat('fa-IR', {
                  hour: 'numeric',
                  minute: '2-digit',
                  timeZone: report.timeZone,
                }).format(new Date())}
            </AzText>
          )}
        </View>
      )}
      {!!error && (
        <Banner
          kind="warn"
          title={error}
          actions={<Button kind="plain" label="دوباره" onPress={refresh} />}
        />
      )}
      {!report ? (
        !error && <PageSkeleton label="در حال دریافت ثبت‌های امروز…" />
      ) : report.closure ? (
        <ClosedDay report={report} />
      ) : (
        <>
          <AzText variant="subhead">
            {rows.length
              ? 'این‌ها امروز ثبت نشده‌اند. اگر درست است، روز را ببندید.'
              : 'همه کارهای امروز ثبت شده‌اند.'}
          </AzText>
          {!!rows.length &&
            (wide ? (
              <View
                style={{
                  backgroundColor: c.surface,
                  borderRadius: 16,
                  boxShadow: shadow['1'],
                  overflow: 'hidden',
                }}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    gap: 12,
                    paddingHorizontal: 16,
                    paddingVertical: 9,
                    backgroundColor: c.fill1,
                  }}
                >
                  <AzText variant="dFootnote" weight={600} color="text2" style={{ flex: 1 }}>
                    کار
                  </AzText>
                  <AzText variant="dFootnote" weight={600} color="text2" style={{ flex: 1.6 }}>
                    آنچه مانده
                  </AzText>
                  <View style={{ width: 80 }} />
                </View>
                {rows.map((r) => (
                  <Pressable
                    key={r.task}
                    accessibilityRole="button"
                    onPress={() => open(r.task, r.missing[0]!)}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 12,
                      paddingHorizontal: 16,
                      minHeight: 48,
                      borderTopWidth: 1,
                      borderColor: c.border,
                    }}
                  >
                    <AzText variant="dTable" style={{ flex: 1 }}>
                      {taskLabel(r.task)}
                    </AzText>
                    <AzText variant="dTable" style={{ flex: 1.6 }}>
                      {names(r.missing) + (r.task === 'mortality' ? ' ثبت نشده' : '')}
                    </AzText>
                    <AzText variant="dTable" weight={600} color="accentText" style={{ width: 80 }}>
                      ثبت
                    </AzText>
                  </Pressable>
                ))}
              </View>
            ) : (
              <ListGroup>
                {rows.map((r) => {
                  const single = (r.task === 'evening' || r.task === 'morning') && r.missing.length === 1;
                  return (
                    <ListRow
                      key={r.task}
                      title={single ? names(r.missing) : taskLabel(r.task)}
                      subtitle={
                        single
                          ? taskLabel(r.task) + ' مانده'
                          : names(r.missing) + (r.task === 'mortality' ? ' ثبت نشده' : ' مانده')
                      }
                      value="ثبت"
                      onPress={() => open(r.task, r.missing[0]!)}
                    />
                  );
                })}
              </ListGroup>
            ))}
          {!!report.inactive.length && (
            <AzText variant="footnote" color="text2">
              {'استخر ' +
                report.inactive.map(faDigits).join('، ') +
                (report.inactive.length === 1
                  ? ' دوره باز ندارد و شمرده نمی‌شود.'
                  : ' دوره باز ندارند و شمرده نمی‌شوند.')}
            </AzText>
          )}
          {wide && (
            <View style={{ flexDirection: 'row', gap: 16, alignItems: 'center' }}>
              {action}
              {lockNote}
            </View>
          )}
        </>
      )}
    </Screen>
  );
}
export function ClosedDay({ report, owner = false }: { report: DayReport; owner?: boolean }) {
  const c = report.closure;
  if (!c) return null;
  const time = new Intl.DateTimeFormat('fa-IR', {
    timeZone: report.timeZone,
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(c.closedAt));
  const missing = report.rows.filter((r) => r.missing.length);
  const missingText = missing
    .map(
      (row) =>
        taskLabel(row.task) +
        ' استخر ' +
        row.missing.map((id) => faDigits(report.ponds.find((p) => p.id === id)?.label ?? '')).join('، '),
    )
    .join(' و ');
  const status = [
    missingText ? 'ناقص ماند: ' + missingText + '.' : 'همه کارهای امروز ثبت شدند.',
    c.rejected ? faDigits(c.rejected) + ' ثبت پذیرفته نشده است.' : '',
    c.waiting ? faDigits(c.waiting) + ' ثبت هنوز نرسیده است.' : '',
    !c.receivedAt ? 'بسته‌شدن روز هنوز به صاحب مزرعه نرسیده است.' : '',
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <View style={{ gap: 12 }}>
      <Banner kind={c.rejected ? 'warn' : 'ok'} title={'روز بسته شد، ' + time}>
        {status}
      </Banner>
      {owner && !!missing.length && (
        <ListGroup>
          {missing.map((r) => (
            <ListRow
              key={r.task}
              title={taskLabel(r.task)}
              subtitle={r.missing
                .map((id) => pondTitle(report.ponds.find((p) => p.id === id)?.label ?? ''))
                .join('، ')}
              value="ثبت نشد"
            />
          ))}
        </ListGroup>
      )}
    </View>
  );
}
/** The owner's view of the farm day: closed or not, and which tasks each pond still misses (م۲-۳). */
export function useOwnerDay(farmId: string, day: string | undefined) {
  const { authed } = useSession();
  const [client] = useState(() => new QueryClient());
  const state = useQuery(
    {
      queryKey: ['owner-day', farmId, day],
      queryFn: () => authed<DayReport>('/me/farms/' + farmId + '/days/' + day),
      enabled: !!day,
      refetchInterval: 30000,
      staleTime: 5000,
    },
    client,
  );
  return state.data?.closure ? state.data : null;
}

/** «عصر استخر ۸ و وعده ۴ استخر ۵ و ۶»: the short names of board م۲-۳. */
const shortTask = (task: DayTask) => (task === 'morning' ? 'صبح' : task === 'evening' ? 'عصر' : taskLabel(task));
const and = (items: string[]) => (items.length < 2 ? items.join('') : items.slice(0, -1).join('، ') + ' و ' + items.at(-1));

/**
 * Board م۲-۳ note 1: the day is complete only when the expert closed it and every record has arrived. Closing and
 * arriving are said apart, and missing work is named by pond and task, never called complete.
 */
export function OwnerDaySummary({ report, wide }: { report: DayReport; wide: boolean }) {
  const { c: colors } = useAz();
  const c = report.closure!;
  const clock = (at: string) =>
    new Intl.DateTimeFormat('fa-IR', { timeZone: report.timeZone, hour: 'numeric', minute: '2-digit', hourCycle: 'h23' }).format(new Date(at));
  const label = (id: string) => faDigits(report.ponds.find((p) => p.id === id)?.label ?? '');
  const missing = report.rows.filter((r) => r.missing.length);
  const arrived = !c.waiting && !!c.receivedAt;
  const title = 'روز بسته شد، ' + (arrived ? 'همه ثبت‌ها رسید' : c.waiting ? faDigits(c.waiting) + ' ثبت هنوز نرسیده' : 'خبرش هنوز نرسیده');
  const body = [
    (c.closedBy ?? 'کارشناس مزرعه') + ' روز را ' + clock(c.closedAt) + ' بست' + (c.receivedAt ? '؛ گوشی ' + clock(c.receivedAt) + ' فرستاد.' : '.'),
    missing.length ? 'ناقص: ' + and(missing.map((r) => shortTask(r.task) + ' استخر ' + and(r.missing.map(label)))) + '.' : 'همه کارهای امروز ثبت شد.',
    c.rejected ? faDigits(c.rejected) + ' ثبت پذیرفته نشد.' : '',
  ].filter(Boolean).join(' ');
  const Icon = arrived && !c.rejected ? CheckCircleIcon : WarningCircleIcon;
  return (
    <Card gap={4} style={wide ? { borderRadius: 20, paddingHorizontal: 18 } : undefined}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Icon size={wide ? 20 : 22} color={arrived && !c.rejected ? colors.ok : colors.warn} />
        <AzText variant={wide ? 'dTitle3' : 'headline'} style={{ flexShrink: 1 }}>{title}</AzText>
      </View>
      <AzText variant={wide ? 'dBody' : 'subhead'} accessibilityLiveRegion="polite">{body}</AzText>
    </Card>
  );
}
