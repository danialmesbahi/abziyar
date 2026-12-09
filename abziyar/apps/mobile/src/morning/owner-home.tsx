import { SignOutButton } from '@/components/sign-out-button';
import { registerPonds } from '@/navigation/url';
import { NotFoundPage, usePageMissing } from '@/screens/not-found';
import { ThemeCard } from '@/components/theme-choice';
import { PageHeader, InlineWarning, AzText, Banner, BackButton, GlassButton, TopBar, Button, Card, AppShell, LargeTitle, ListGroup, ListRow, Screen, StatusPill, SyncBar, TAB_BAR_SPACE, TabBar, faDigits, formatNumber, type TabItem, Lift, useShell, EmptyState, ClipboardTextIcon } from '@abziyar/ui';
import { formatIranMobile } from '@abziyar/domain';
import { ListBulletsIcon, HouseIcon, PackageIcon, WavesIcon } from '@abziyar/ui';
import { useEffect, useState, type ReactNode } from 'react';
import { AppState, Pressable, View } from 'react-native';
import { type Me, useSession } from '@/auth/session';
import { Inventory, useWarmInventory } from '@/inventory/inventory';
import { ApiError } from '@/utils/api';
import { OwnerDaySummary, useOwnerDay } from './day-close';
import type { DayTask } from '@abziyar/sync';
import { DesktopNav, destinationTitle, type Destination } from './desktop-nav';
import { pondTitle, type Context, type DirectoryPond } from './model';
import { OwnerCriticalAlerts, OwnerCriticalProtocol } from './owner-critical-alerts';
import { Avatar, Support, appVersion } from './account';
import { AccountProfile } from './profile';
import { NotificationSettings, Notifications, useInbox } from './notifications';
import { FarmOverview } from './owner-farm';
import { FarmTeam } from './owner-staff';
import { ReviewQueue } from './owner-review';
import { OwnerPond as OwnerPondPage, useWarmPonds } from './owner-pond';
import {
  CorrectionForm,
  detailTitle,
  OwnerDetailBody,
  OwnerDetailFooter,
  ReportBanners,
  targetFromReport,
  useReports,
  valueText,
  type OwnerDetail,
  type Report,
} from './corrections';
import { PondDirectory } from './pond-directory';
import { Consultants } from './consultants';
import { AlertHistory } from './alert-history';
import { Subscription, SubscriptionReminder } from './subscription';
import { Advisor } from '@/advisor/owner';
import { AdvisorEntry, AdvisorRow } from '@/advisor/entry';
import { CycleReport, CycleReports, PondCycles } from './cycle-reports';
import { FeedSheetPanel } from './feed-sheet';
import { HistoryImport } from './history-import';
import { PageSkeleton } from '@/components/page-skeleton';
import { useRead, useWarmRead } from '@/consultant/data';
import { DeskTable } from '@/components/desk-table';
import type { WorkspaceNavigation } from './use-workspace-navigation';

const NO_PONDS: { id: string; label: string }[] = [];
type Tab = 'today' | 'ponds' | 'stock' | 'account';
const tabs: TabItem<Tab>[] = [
  { key: 'today', label: 'امروز', icon: HouseIcon, sf: 'house', sfSelected: 'house.fill' },
  { key: 'ponds', label: 'استخرها', icon: WavesIcon, sf: 'water.waves' },
  { key: 'stock', label: 'انبار', icon: PackageIcon, sf: 'shippingbox', sfSelected: 'shippingbox.fill' },
  { key: 'account', label: 'بیشتر', icon: ListBulletsIcon, sf: 'list.bullet' },
];
const number = (value: number) => formatNumber(value, { decimals: 1 });
const pondName = (p: DirectoryPond) => pondTitle(p.label);
const hasRecords = (p: DirectoryPond) => !!p.morning || !!p.meals || p.mortalities != null;
const critical = (p: DirectoryPond, context: Context) => {
  const threshold = p.threshold ?? context.threshold;
  return p.morning?.oxygen != null && threshold != null && p.morning.oxygen < threshold;
};
function dated(date: string) {
  return new Intl.DateTimeFormat('fa-IR', { month: 'long', day: 'numeric', timeZone: 'UTC' }).format(
    new Date(date),
  );
}
function clock(date: string | Date, zone: string) {
  return new Intl.DateTimeFormat('fa-IR', { hour: 'numeric', minute: '2-digit', hourCycle: 'h23', timeZone: zone }).format(
    new Date(date),
  );
}

function sentAt(at: string, context: Context) {
  const day = new Intl.DateTimeFormat('sv-SE', { timeZone: context.timeZone }).format(new Date(at));
  const yesterday = new Date(Date.parse(context.day) - 86_400_000).toISOString().slice(0, 10);
  const time = clock(at, context.timeZone);
  return day === context.day ? time : day === yesterday ? 'دیروز ' + time : dated(day) + ' ' + time;
}

function Metric({ label, value, regular }: { label: string; value: string; regular?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
      <AzText variant="subhead" color="text2">
        {label}
      </AzText>
      <AzText variant="subhead" weight={regular ? 400 : 600} style={{ flexShrink: 1 }}>
        {value}
      </AzText>
    </View>
  );
}

function OwnerPond({
  pond,
  context,
  wide,
  closed,
  recheck,
  onPress,
}: {
  pond: DirectoryPond;
  context: Context;
  wide: boolean;
  /** م۲-۳: the day is closed; the tasks this pond still misses read «ثبت نشد». */
  closed?: DayTask[];
  /** پ-۴ note 2, م۲-۱: after a critical alert the latest re-measure leads the pond's oxygen. */
  recheck?: { at: string; oxygen: number };
  onPress: () => void;
}) {
  const received = hasRecords(pond);
  const urgent = critical(pond, context);
  const old = context.ponds.find((p) => p.cycleId === pond.cycleId)?.previous;
  const prevDay = old?.oxygen != null ? (old.oxygenDay ?? old.day) : undefined;
  const yesterday = new Date(Date.parse(context.day) - 86_400_000).toISOString().slice(0, 10);
  const morning = pond.morning;
  // Boards م۲-۱ / ن۲-۲: phone reads «۲٫۸ | دیروز ۴٫۶»; the desktop card (م۲-۲) shows the value alone.
  let oxygen =
    morning?.oxygen != null ? number(morning.oxygen) : morning?.skipped ? 'اندازه‌گیری نشد' : 'ثبت نشده';
  if (!wide && morning?.oxygen != null && old?.oxygen != null && prevDay) {
    oxygen += ' | ' + (prevDay === yesterday ? 'دیروز' : dated(prevDay)) + ' ' + number(old.oxygen);
  }
  // «۶:۴۸: ۳٫۶ | صبح ۲٫۸»
  if (recheck) oxygen = clock(recheck.at, context.timeZone) + ': ' + number(recheck.oxygen) + (morning?.oxygen != null ? ' | صبح ' + number(morning.oxygen) : '');
  // Food against yesterday: «۵٫۵ کیلو | دیروز ۵٫۰», a held meal by name «۰ | وعده ۱ نگه داشته شد», nothing yet «هنوز نه».
  const meals = context.recentMeals?.filter((m) => m.cycleId === pond.cycleId) ?? [];
  const kgOn = (day: string) => meals.filter((m) => m.day === day).reduce((sum, m) => sum + m.kg, 0);
  const todayMeals = meals.filter((m) => m.day === context.day);
  const held = [...new Set(todayMeals.filter((m) => m.skipReason).map((m) => m.meal))].sort((a, b) => a - b);
  const todayKg = pond.feedKg ?? (todayMeals.length ? kgOn(context.day) : null);
  let feed = todayKg == null ? 'هنوز نه' : number(todayKg) + (todayKg && !wide ? ' کیلو' : '');
  if (todayKg != null && held.length)
    feed += ' | ' + (held.length === 1 ? 'وعده ' : 'وعده‌های ') + held.map(faDigits).join('، ') + ' نگه داشته شد';
  else if (todayKg != null && meals.some((m) => m.day === yesterday)) feed += ' | دیروز ' + number(kgOn(yesterday));
  const status = !pond.cycleId
    ? 'بدون دوره'
    : closed
      ? closed.length ? 'بسته، ناقص' : 'بسته'
      : received ? 'ممکن است کامل نباشد' : 'نرسیده';
  // م۲-۳ note 2: work not done reads «ثبت نشد», never zero or blank.
  const missed = (task: DayTask) => closed?.includes(task);
  const missedMeals = closed?.filter((t) => t.startsWith('meal-')).map((t) => Number(t.slice(5))) ?? [];
  const evening = pond.evening;
  const closedRows: [string, string][] = closed
    ? [
        missed('morning') || missed('evening')
          ? [missed('morning') && missed('evening') ? 'اکسیژن صبح و عصر' : missed('morning') ? 'اکسیژن صبح' : 'اکسیژن عصر', 'ثبت نشد']
          : evening && (evening.oxygen != null || evening.skipped)
            ? ['اکسیژن صبح و عصر', (morning?.oxygen != null ? number(morning.oxygen) : 'اندازه‌گیری نشد') + ' و ' + (evening.oxygen != null ? number(evening.oxygen) : 'اندازه‌گیری نشد')]
            : ['اکسیژن صبح', morning?.oxygen != null ? number(morning.oxygen) : 'اندازه‌گیری نشد'],
        missedMeals.length
          ? [(missedMeals.length === 1 ? 'وعده ' : 'وعده‌های ') + missedMeals.map(faDigits).join(' و '), 'ثبت نشد']
          : ['غذای امروز', todayKg == null ? 'ثبت نشد' : feed],
        ['تلفات', missed('mortality') || pond.mortalities == null ? 'ثبت نشد' : faDigits(pond.mortalities)],
      ]
    : [];
  const pill = <StatusPill tone="neutral" label={status} />;
  return (
    <Lift radius={wide ? 20 : undefined} style={wide ? { flexGrow: 1 } : undefined}
      accessibilityRole="button"
      accessibilityLabel={pondName(pond) + '، ' + status}
      onPress={onPress}
    >
      <Card
        variant={received ? 'plain' : 'soft'}
        gap={wide ? 12 : 10}
        // ن۲-۳: cards in one row of the grid are as tall as the tallest, so their tops and edges line up.
        style={wide ? { paddingHorizontal: 18, borderRadius: 20, flexGrow: 1 } : undefined}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <AzText variant="headline">{pondName(pond)}</AzText>
          {urgent && <StatusPill tone="crit" label={closed ? 'بحرانی صبح' : 'بحرانی'} />}
          {!wide && (
            <>
              <View style={{ flex: 1 }} />
              {pill}
            </>
          )}
        </View>
        {wide && pill}
        {closed && pond.cycleId ? (
          // م۲-۳ draws the closed day's values in regular weight.
          closedRows.map(([label, value]) => <Metric key={label} label={label} value={value} regular />)
        ) : received ? (
          <>
            <Metric label={recheck ? 'اکسیژن' : 'اکسیژن صبح'} value={oxygen} />
            <Metric label={wide ? 'غذا' : 'غذای امروز'} value={feed} />
            <Metric
              label="تلفات"
              value={pond.mortalities == null ? 'ثبت نشده' : faDigits(pond.mortalities)}
            />
          </>
        ) : (
          <Metric
            label={pond.cycleId ? 'آخرین ثبت اکسیژن' : 'دوره پرورش'}
            value={pond.cycleId ? (prevDay ? dated(prevDay) : 'داده‌ای نرسیده') : 'دوره باز ندارد'}
          />
        )}
      </Card>
    </Lift>
  );
}

export function OwnerHome({
  farm,
  person,
  navigation,
  user,
  onFarms,
  signOut,
}: {
  farm: Me['farms'][number];
  person: string;
  navigation: WorkspaceNavigation;
  user: string;
  onFarms?: () => void;
  signOut: () => void;
}) {
  // «صفحه پیدا نشد» in the middle of this page, when the address names no page of this role (home.tsx).
  const missing = usePageMissing();
  const session = useSession();
  const { authed } = session;
  const mobile = session.status === 'signedIn' && session.me ? formatIranMobile(session.me.user.mobile) : '';
  useWarmInventory(user, farm.id);
  const unread = useInbox().inbox?.unread ?? 0;
  const [consultDeep, setConsultDeep] = useState(false);
  const [consultFooter, setConsultFooter] = useState<ReactNode>(null);
  const { width, wide, rail: medium } = useShell();
  const [context, setContext] = useState<Context | null>(null);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const [inviting, setInviting] = useState(false);
  const [addingPond, setAddingPond] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const [staff, setStaff] = useState<
    {
      id: string;
      name: string | null;
      role: string;
      revokedAt: string | null;
      lastReceivedAt: string | null;
      device?: string | null;
      queued?: number | null;
    }[]
  >([]);
  useEffect(() => {
    let alive = true;
    authed<typeof staff>('/me/farms/' + farm.id + '/staff')
      .then((list) => alive && setStaff(list))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [authed, farm.id, now]);
  useEffect(() => {
    let alive = true,
      reading = false;
    async function refresh() {
      if (reading) return;
      reading = true;
      try {
        const data = await authed<Context>('/me/farms/' + farm.id + '/morning');
        if (alive) {
          setContext(data);
          setError('');
        }
      } catch (e) {
        if (!alive) return;
        const denied = e instanceof ApiError && (e.status === 403 || e.status === 401);
        if (denied) setContext(null);
        setError(denied ? 'دسترسی این حساب به مزرعه تأیید نشد.' : 'دریافت اطلاعات تازه مزرعه انجام نشد.');
      } finally {
        reading = false;
      }
    }
    void refresh();
    const timer = setInterval(() => {
      setNow(new Date());
      if (AppState.currentState !== 'background') void refresh();
    }, 60_000);
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        setNow(new Date());
        void refresh();
      }
    });
    return () => {
      alive = false;
      clearInterval(timer);
      sub.remove();
    };
  }, [authed, farm.id, revision]);
  // Board م۸: colleagues' reports of a wrong record, and the page of one record or report on a phone.
  const [reportRev, setReportRev] = useState(0);
  const reports = useReports(farm.id, reportRev + revision);
  const openReports = (reports ?? []).filter((r) => !r.resolution);
  const [detail, setDetail] = useState<OwnerDetail | null>(null);
  const [editing, setEditing] = useState<Report | 'record' | null>(null);
  const [keeping, setKeeping] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pondRev, setPondRev] = useState(0);
  const keep = async (r: Report) => {
    setKeeping(r.id);
    try {
      await authed('/me/farms/' + farm.id + '/reports/' + r.id + '/keep', { method: 'POST' });
      setNotice('گزارش رد شد و همان ' + valueText(r.entity, targetFromReport(r).values, true) + ' ماند. ' + (r.author ?? 'همکار') + ' تصمیم شما را می‌بیند.');
      setDetail(null);
    } catch {
      setNotice('رد گزارش ثبت نشد. اتصال را بررسی کنید و دوباره بزنید.');
    }
    setKeeping(null);
    setReportRev((n) => n + 1);
  };
  const corrected = (text: string) => {
    setEditing(null);
    setDetail(null);
    setNotice(text);
    setReportRev((n) => n + 1);
    setPondRev((n) => n + 1);
  };
  const openReport = (r: Report) => {
    setNotice(null);
    if (wide) setEditing(r);
    else setDetail({ report: r, target: targetFromReport(r), back: { label: 'امروز', onPress: () => setDetail(null) } });
  };
  // «مشاور هوشمند» chosen again from the menu starts over at its overview.
  const [advisorRun, setAdvisorRun] = useState(0);
  const [advisorDeep, setAdvisorDeep] = useState(false);
  const open = (destination: Destination) => {
    if (destination === 'advisor') setAdvisorRun((n) => n + 1);
    setDetail(null);
    setNotice(null);
    navigation.patch({ destination, directoryPond: null });
  };
  const { destination, directoryPond } = navigation.view;
  // م۳-۱ goes back to where the pond was opened: «امروز» from today's cards, «استخرها» from the list.
  const [pondFrom, setPondFrom] = useState<Destination>('ponds');
  const [billMonth, setBillMonth] = useState<string | null>(null);
  const [report, setReport] = useState<string | null>(null);
  const [reportFocus, setReportFocus] = useState<string | null>(null);
  useEffect(() => setReport(null), [destination, directoryPond]);
  useEffect(() => { if (destination !== 'subscription') setBillMonth(null); }, [destination]);
  // The phone's «بازه» sits in the top bar (م۳-۱); each press asks the pond page to open its range sheet.
  const [rangeAsk, setRangeAsk] = useState(0);
  const openPond = (pond: string | null) => {
    setDetail(null);
    setNotice(null);
    if (pond) setPondFrom(destination === 'ponds' ? 'ponds' : destination);
    navigation.patch({ destination: 'ponds', directoryPond: pond });
  };
  const directory = context?.directory;
  // The pond pages' addresses use these names (`/ponds/4a`).
  useEffect(() => {
    if (context) registerPonds(context.directory ?? context.ponds);
  }, [context]);
  const closedDay = useOwnerDay(farm.id, context?.day);
  // م۲-۳: once the day is closed, each pond's unfinished tasks; a pond with gaps comes first.
  const gaps = (p: DirectoryPond) => (closedDay ? closedDay.rows.filter((r) => r.missing.includes(p.id)).map((r) => r.task) : undefined);
  useWarmPonds(farm.id, (directory ?? []).map((p) => p.id));
  useWarmRead('/me/farms/' + farm.id + '/consultants');
  useWarmRead('/me/farms/' + farm.id + '/history-imports');
  const ranked = [...(directory ?? [])].sort((a, b) => {
    const priority = (p: DirectoryPond) =>
      closedDay && p.cycleId && gaps(p)!.length ? -1 : critical(p, context!) ? 0 : hasRecords(p) ? 1 : p.cycleId ? 2 : 3;
    return priority(a) - priority(b);
  });
  const records = ranked.some(hasRecords);
  // Board م۲-۱ note 2: which phone sent data and until when, «گوشی علی رضایی ۶:۳۲».
  const sender = staff
    .filter((m) => m.role !== 'owner' && !m.revokedAt && m.lastReceivedAt)
    .sort((a, b) => (a.lastReceivedAt! < b.lastReceivedAt! ? 1 : -1))[0];
  const names = Object.fromEntries(staff.map((m) => [m.id, m.name]));
  // The open alerts' last re-measure by pond label, for the pond cards (م۲-۱, م۲-۲, ن۱-۳).
  const alerts = useRead<{ pond: string; closedAt: string | null; resolvedAt?: string | null; rechecks?: { at: string; oxygen: number }[] }[]>(
    farm ? '/me/farms/' + farm.id + '/oxygen-alerts' : null).data;
  const rechecks: Record<string, { at: string; oxygen: number }> = Object.fromEntries(
    (alerts ?? []).filter((a) => !a.closedAt && !a.resolvedAt && a.rechecks?.length).map((a) => [a.pond, a.rechecks!.at(-1)!]));
  // «وعده ۱ نگه داشته شد» beside the alert, by pond label.
  const heldMeals: Record<string, string> = Object.fromEntries((context?.ponds ?? []).flatMap((p) => {
    const held = [...new Set((context?.recentMeals ?? []).filter((m) => m.cycleId === p.cycleId && m.day === context?.day && m.skipReason).map((m) => m.meal))].sort((a, b) => a - b);
    return held.length ? [[p.label, (held.length === 1 ? 'وعده ' : 'وعده‌های ') + held.map(faDigits).join('، ') + ' نگه داشته شد']] : [];
  }));
  const phones = staff
    .filter((m) => m.role !== 'owner' && !m.revokedAt && m.lastReceivedAt)
    .sort((a, b) => (a.lastReceivedAt! < b.lastReceivedAt! ? 1 : -1));
  const latest = ranked
    .map((p) => p.morning?.receivedAt)
    .filter((at): at is string => !!at)
    .sort()
    .at(-1);
  const ownerTitles: Partial<Record<Destination, string>> = {
    account: 'بیشتر',
    settings: 'مزرعه و استخرها',
    alerts: 'هشدارها',
    review: 'در انتظار بررسی',
  };
  // م۵-۱ titles the phone page «کارکنان»; the desktop nav keeps «کارکنان و گوشی‌ها» (م۵-۴).
  const pondBack =
    pondFrom === 'ponds'
      ? { label: 'استخرها', onPress: () => openPond(null) }
      : { label: ownerTitles[pondFrom] ?? destinationTitle[pondFrom], onPress: () => open(pondFrom) };
  const title = !wide && destination === 'staff' ? 'کارکنان' : ownerTitles[destination] ?? destinationTitle[destination];
  const accountPage = ['profile', 'support', 'staff', 'alerts', 'settings', 'about', 'review'].includes(destination);
  const subtitle =
    context &&
    new Intl.DateTimeFormat('fa-IR', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(context.day)) +
      ' | ' +
      (records ? 'ساعت ' + clock(now, context.timeZone) + (wide ? ' | تا این لحظه دریافت شده' : '') : farm.name);
  // Mahdi, 2026-12-09: the tab bar never disappears on the phone, not even on a pushed page.
  const tabBar = !wide && (
    <TabBar
      items={tabs}
      rail={medium}
      value={
        destination === 'today' || destination === 'advisor' || destination === 'plan'
          ? 'today'
          : destination === 'ponds' || destination === 'stock'
            ? destination
            : 'account'
      }
      onChange={open}
    />
  );
  const columns = wide ? Math.max(2, Math.min(4, Math.floor((width - 324) / 246))) : 1;
  const cardWidth = (width - 260 - 64 - (columns - 1) * 16) / columns;
  return (
    <AppShell bar={tabBar} sidebar={<DesktopNav owner farm={farm.name} person={person} active={destination} farms={onFarms} open={open} />}>
      {missing ? <NotFoundPage onHome={missing} /> : <>
        <Screen
          maxWidth={wide ? undefined : 560}
          gradientHeight={wide ? 260 : 300}
          bottomSpace={wide || medium || destination === 'review' || detail || (destination === 'consultants' && consultDeep) ? 20 : TAB_BAR_SPACE + 16}
          footer={
            !wide && destination === 'consultants' && consultFooter ? (
              consultFooter
            ) : !wide && detail && context ? (
              <OwnerDetailFooter
                detail={detail}
                zone={context.timeZone}
                busy={keeping === detail.report?.id}
                onEdit={() => setEditing(detail.report ?? 'record')}
                onKeep={() => detail.report && void keep(detail.report)}
              />
            ) : undefined
          }
          top={
            !wide && !report &&
            (detail ? (
              <TopBar title={detailTitle(detail)} start={<BackButton label={detail.back.label} onPress={detail.back.onPress} />} />
            ) : destination === 'today' ? (
              <LargeTitle title={title} subtitle={subtitle || farm.name} />
            ) : destination === 'ponds' && directoryPond ? (
              <TopBar
                title={pondTitle(directory?.find((p) => p.id === directoryPond)?.label ?? '')}
                start={<BackButton label={pondBack.label} onPress={pondBack.onPress} />}
                end={<GlassButton label="بازه" showLabel onPress={() => setRangeAsk((n) => n + 1)} />}
              />
            ) : destination === 'consultants' && !consultDeep ? (
              <TopBar title="مشاوران" start={<BackButton label="بیشتر" onPress={() => open('account')} />} />
            ) : accountPage && destination !== 'profile' ? (
              <TopBar
                title={title}
                start={
                  destination === 'review' ? (
                    <BackButton label="کارکنان" onPress={() => open('staff')} />
                  ) : (
                    <BackButton label="بیشتر" onPress={() => open('account')} />
                  )
                }
                end={
                  destination === 'staff' ? (
                    <Button label="دعوت" onPress={() => setInviting(true)} />
                  ) : destination === 'settings' && context?.directory ? (
                    <Button label="افزودن" onPress={() => setAddingPond(true)} />
                  ) : undefined
                }
              />
            ) : undefined)
          }
          contentStyle={{
            paddingTop: wide ? 26 : 8,
            paddingHorizontal: wide ? 32 : 16,
            gap: wide ? 20 : 12,
          }}
        >
          {destination === 'stock' ? (
            <Inventory farm={farm} user={user} wide={wide} />
          ) : destination === 'about' ? (
            <>
              {wide && <PageHeader title="درباره" back={{ label: 'حساب کاربری', onPress: () => open('account') }} />}
              <ListGroup>
                <ListRow title="آبزیار" value={'نسخه ' + appVersion} />
              </ListGroup>
            </>
          ) : destination === 'notifications' || destination === 'notifySettings' ? (
            <>
              {(wide || destination === 'notifications') && (
                <Notifications wide={wide} back={() => open('account')} settings={() => open('notifySettings')}
                  open={(i) => open(i.kind === 'alert' ? 'alerts' : i.kind === 'consult' ? 'consultants' : 'today')} />
              )}
              {destination === 'notifySettings' && <NotificationSettings wide={wide} owner back={() => open('notifications')} />}
            </>
          ) : report && !wide ? (
            <CycleReport farmId={farm.id} cycleId={report} back={() => setReport(null)}
              backLabel={pondTitle(context?.directory?.find((p) => p.id === directoryPond)?.label ?? '') || 'استخر'} />
          ) : destination === 'advisor' || destination === 'plan' ? (
            <Advisor key={destination + advisorRun} farmId={farm.id} farmName={farm.name} wide={wide} home={() => open('today')} initial={destination === 'plan' ? 'plan' : undefined} onDeep={setAdvisorDeep} />
          ) : destination === 'reports' ? (
            <CycleReports farmId={farm.id} farmName={farm.name} focus={reportFocus} />
          ) : destination === 'subscription' ? (
            <Subscription farmId={farm.id} farmName={farm.name} wide={wide} initial={billMonth} back={() => open('account')} />
          ) : destination === 'alerts' ? (
            <AlertHistory farmId={farm.id} wide={wide} zone={context?.timeZone ?? 'Asia/Tehran'} openPond={openPond} />
          ) : destination === 'history' ? (
            <HistoryImport farmId={farm.id} farmName={farm.name} ponds={context?.directory ?? context?.ponds ?? NO_PONDS} wide={wide}
              back={() => open(wide ? 'settings' : 'account')} />
          ) : destination === 'consultants' ? (
            <Consultants farmId={farm.id} ponds={context?.directory ?? context?.ponds ?? NO_PONDS} wide={wide} onDeep={setConsultDeep} footer={setConsultFooter} />
          ) : destination === 'profile' ? (
            <AccountProfile wide={wide} back={() => open('account')} signOut={signOut} />
          ) : destination === 'support' ? (
            <>
              {wide && <PageHeader title={title} back={{ label: 'حساب کاربری', onPress: () => open('account') }} />}
              <Support />
            </>
          ) : destination === 'account' ? (
            <>
              <AzText variant={wide ? 'dTitle1' : 'largeTitle'} accessibilityRole="header">
                {wide ? 'حساب کاربری' : 'بیشتر'}
              </AzText>
              {/* ع۱-۱ «همین صفحه برای همه نقش‌ها»: the same grouped page as the expert's «بیشتر» (پ-۶), with the owner's rows. */}
              <View style={{ gap: 16 }}>
                <ListGroup>
                  <ListRow
                    title={person}
                    subtitle={'صاحب مزرعه | ⁦' + mobile + '⁩'}
                    lead={<Avatar name={person} />}
                    onPress={() => open('profile')}
                  />
                </ListGroup>
                {/* Mahdi, 2026-12-09: on desktop the sidebar, its farm picker and the bell already hold these; no item twice. */}
                <ListGroup>
                  {!wide && <ListRow title="مزرعه" value={farm.name} onPress={onFarms} />}
                  {!wide && <ListRow title="مزرعه و استخرها" onPress={() => open('settings')} />}
                  {!wide && <ListRow title="کارکنان و گوشی‌ها" onPress={() => open('staff')} />}
                  {!wide && <ListRow title="مشاوران" onPress={() => open('consultants')} />}
                  <ListRow title="سابقه از اکسل" onPress={() => open('history')} />
                  {!wide && <ListRow title="هشدارها" onPress={() => open('alerts')} />}
                  {!wide && <ListRow title="اشتراک آبزیار" onPress={() => { setBillMonth(null); open('subscription'); }} />}
                  {!wide && <ListRow title="اعلان‌ها" value={unread ? faDigits(unread) + ' تازه' : undefined} onPress={() => open('notifications')} />}
                </ListGroup>
                <ThemeCard />
                <ListGroup>
                  <ListRow title="تماس با پشتیبانی" onPress={() => open('support')} />
                  <ListRow title="درباره" value={'نسخه ' + appVersion} onPress={() => open('about')} />
                </ListGroup>
                <SignOutButton danger onConfirm={signOut} />
              </View>
            </>
          ) : (
            <>
              {destination !== 'ponds' && destination !== 'staff' && destination !== 'review' && !(destination === 'settings' && context) && wide && (
                <View style={{ gap: 4 }}>
                  <AzText variant={wide ? 'dTitle1' : 'largeTitle'} accessibilityRole="header">
                    {title}
                  </AzText>
                  {subtitle && (
                    <AzText variant="subhead" color="text2">
                      {subtitle}
                    </AzText>
                  )}
                </View>
              )}
              {error && (
                <InlineWarning retry={() => setRevision((n) => n + 1)}>{error}</InlineWarning>
              )}
              {!context && !error && (
                <PageSkeleton wide={wide} label="در حال دریافت اطلاعات مزرعه…" />
              )}
              {notice && (
                <Banner kind="ok" title={notice} actions={<Button kind="plain" size={wide ? 'deskSm' : 'sm'} label="بستن" onPress={() => setNotice(null)} />} />
              )}
              {context && editing && (
                <CorrectionForm
                  farmId={farm.id}
                  zone={context.timeZone}
                  target={editing === 'record' ? detail!.target : targetFromReport(editing)}
                  report={editing === 'record' ? null : editing}
                  wide={wide}
                  onClose={() => setEditing(null)}
                  onDone={corrected}
                />
              )}
              {context &&
                (detail && !wide ? (
                  <OwnerDetailBody farmId={farm.id} detail={detail} zone={context.timeZone} />
                ) : destination === 'staff' ? (
                  <FarmTeam farmId={farm.id} zone={context.timeZone} day={context.day} wide={wide} inviting={inviting} setInviting={setInviting} openReview={() => open('review')} />
                ) : destination === 'review' ? (
                  <ReviewQueue farmId={farm.id} zone={context.timeZone} wide={wide} />
                ) : destination === 'settings' ? (
                  <>
                    <FarmOverview
                      context={context}
                      farm={farm}
                      person={person}
                      openPond={openPond}
                      wide={wide}
                      adding={addingPond}
                      setAdding={setAddingPond}
                      importHistory={() => open('history')}
                      onAdded={(text) => {
                        setNotice(text);
                        setRevision((n) => n + 1);
                      }}
                    />
                    <OwnerCriticalProtocol
                      key={farm.id}
                      farmId={farm.id}
                      initialSteps={context.criticalSteps}
                    />
                  </>
                ) : destination === 'ponds' && directoryPond ? (
                  <>
                  <OwnerPondPage
                    key={directoryPond}
                    farmId={farm.id}
                    pondId={directoryPond}
                    zone={context.timeZone}
                    wide={wide}
                    rangeAsk={rangeAsk}
                    revision={pondRev}
                    onNotice={setNotice}
                    onRecord={
                      wide
                        ? undefined
                        : (t) => {
                            setNotice(null);
                            setDetail({
                              report: null,
                              target: t,
                              back: { label: pondTitle(t.pond ?? ''), onPress: () => setDetail(null) },
                            });
                          }
                    }
                  />
                  {(() => {
                    const open = context?.ponds.find((p) => p.id === directoryPond)?.cycleId;
                    return open ? <FeedSheetPanel key={open} farmId={farm.id} cycleId={open} canEdit wide={wide} /> : null;
                  })()}
                  <PondCycles farmId={farm.id} pondId={directoryPond} open={(id) => { setReportFocus(id); if (wide) open('reports'); else setReport(id); }} />
                  </>
                ) : destination === 'ponds' ? (
                  <>
                    {wide && (
                      <View style={{ alignSelf: 'flex-start' }}>
                        <Button kind="secondary" size="desk" label="گزارش دوره‌ها" onPress={() => { setReportFocus(null); open('reports'); }} />
                      </View>
                    )}
                    <PondDirectory context={context} wide={wide} selected={directoryPond} open={openPond} />
                  </>
                ) : (
                  <>
                    {/* Desktop م۲-۲ says «تا این لحظه دریافت شده» in the subtitle and lists the phones below. */}
                    {/* ع۳-۳: an overdue bill leads «امروز». */}
                    {destination === 'today' && (
                      <SubscriptionReminder farmId={farm.id} wide={wide} pay={(m) => { setBillMonth(m); open('subscription'); }} />
                    )}
                    {destination === 'today' && context && (
                      <AdvisorEntry wide={wide} owner ready={!!context.planReady} plan={() => open('plan')} />
                    )}
                    {destination === 'today' && records && !wide && !closedDay && (
                      <SyncBar
                        state="sending"
                        text={
                          sender?.name && context
                            ? 'تا این لحظه دریافت شده | گوشی ' + sender.name + ' ' + clock(sender.lastReceivedAt!, context.timeZone)
                            : latest
                            ? 'تا این لحظه دریافت شده | آخرین دریافت اکسیژن و دما ' +
                              clock(latest, context.timeZone)
                            : 'تا این لحظه دریافت شده'
                        }
                      />
                    )}
                    {destination === 'today' && openReports.length > 0 && (
                      <ReportBanners reports={openReports} zone={context.timeZone} wide={wide} busy={keeping} onOpen={openReport} onKeep={(r) => void keep(r)} />
                    )}
                    <OwnerCriticalAlerts
                      farmId={farm.id}
                      timeZone={context.timeZone}
                      showEmpty={false}
                      wide={wide}
                      names={names}
                      held={heldMeals}
                    />
                    {destination === 'today' && !wide && <AdvisorRow farmId={farm.id} open={() => open('advisor')} />}
                    {destination === 'today' && closedDay && <OwnerDaySummary report={closedDay} wide={wide} />}
                    {destination === 'today' &&
                      (!directory ? (
                        <Card>
                          <AzText color="text2">اطلاعات ثبت‌های امروز در دسترس نیست.</AzText>
                        </Card>
                      ) : !records ? (
                        <>
                          <EmptyState icon={ClipboardTextIcon} title="هنوز ثبتی از امروز نرسیده است">ثبت‌های رسیده از مزرعه اینجا نمایش داده می‌شوند.</EmptyState>
                          <View
                            style={{
                              flexDirection: 'row',
                              justifyContent: 'space-between',
                              paddingHorizontal: 16,
                            }}
                          >
                            <AzText variant="footnote" weight={600} color="text2">
                              استخرها
                            </AzText>
                            <AzText variant="footnote" color="text2">
                              {faDigits(ranked.length) +
                                ' استخر | ' +
                                faDigits(ranked.filter((p) => p.cycleId).length) +
                                ' با دوره باز'}
                            </AzText>
                          </View>
                          <ListGroup>
                            {ranked.map((p) => (
                              <ListRow
                                key={p.id}
                                title={pondName(p)}
                                subtitle={p.cycleId ? 'داده‌ای نرسیده' : 'بدون دوره'}
                                onPress={p.cycleId ? () => openPond(p.id) : undefined}
                              />
                            ))}
                          </ListGroup>
                        </>
                      ) : (
                        <View
                          style={{
                            flexDirection: wide ? 'row' : 'column',
                            flexWrap: wide ? 'wrap' : 'nowrap',
                            gap: wide ? 16 : 12,
                          }}
                        >
                          {ranked.map((pond) => (
                            <View key={pond.id} style={wide ? { width: cardWidth, alignSelf: 'stretch' } : undefined}>
                              <OwnerPond
                                pond={pond}
                                context={context}
                                wide={wide}
                                closed={gaps(pond)}
                                recheck={rechecks[pond.label]}
                                onPress={() => openPond(pond.id)}
                              />
                            </View>
                          ))}
                        </View>
                      ))}
                    {destination === 'today' && wide && context && phones.length > 0 && (
                      <Card gap={10} style={{ borderRadius: 20, paddingHorizontal: 18 }}>
                        <AzText variant="dTitle3">گوشی‌ها</AzText>
                        <DeskTable
                          columns={[1.2, 1.2, 1, 1]}
                          head={['گوشی', 'کاربر', 'آخرین ارسال', 'در صف']}
                          rows={phones.map((m) => ({
                            key: m.id,
                            cells: [
                              <AzText key="d" variant="dBody">{m.device ? faDigits(m.device) : 'نامشخص'}</AzText>,
                              <AzText key="n" variant="dBody">{m.name ?? 'بی‌نام'}</AzText>,
                              <AzText key="t" variant="dBody">{sentAt(m.lastReceivedAt!, context)}</AzText>,
                              // م۲-۲ note 5: «نامعلوم» when the phone has not said what it still holds.
                              m.queued == null
                                ? <AzText key="q" variant="dBody" color="text2">نامعلوم</AzText>
                                : <AzText key="q" variant="dBody">{faDigits(m.queued)}</AzText>,
                            ],
                          }))}
                        />
                      </Card>
                    )}
                  </>
                ))}
            </>
          )}
        </Screen>
          </>}
    </AppShell>
  );
}
