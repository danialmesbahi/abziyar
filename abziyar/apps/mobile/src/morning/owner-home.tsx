import {
  AzText,
  BackButton,
  TopBar,
  Button,
  Card,
  GlassScene,
  LargeTitle,
  ListGroup,
  ListRow,
  Screen,
  StatusPill,
  SyncBar,
  TAB_BAR_SPACE,
  TabBar,
  faDigits,
  formatNumber,
  useAz,
  type TabItem,
} from '@abziyar/ui';
import { ListBulletsIcon, HouseIcon, PackageIcon, WavesIcon } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { AppState, Pressable, View, useWindowDimensions } from 'react-native';
import { type Me, useSession } from '@/auth/session';
import { Inventory, useWarmInventory } from '@/inventory/inventory';
import { ApiError } from '@/utils/api';
import { OwnerClosedDay } from './day-close';
import { DesktopNav, destinationTitle, type Destination } from './desktop-nav';
import { type Context, type DirectoryPond } from './model';
import { OwnerCriticalAlerts, OwnerCriticalProtocol } from './owner-critical-alerts';
import { AccountProfile, Support } from './account';
import { FarmOverview, FarmTeam } from './owner-farm';
import { PondDirectory } from './pond-directory';
import type { WorkspaceNavigation } from './use-workspace-navigation';

type Tab = 'today' | 'ponds' | 'stock' | 'account';
const tabs: TabItem<Tab>[] = [
  { key: 'today', label: 'امروز', icon: HouseIcon },
  { key: 'ponds', label: 'استخرها', icon: WavesIcon },
  { key: 'stock', label: 'انبار', icon: PackageIcon },
  { key: 'account', label: 'بیشتر', icon: ListBulletsIcon },
];
const number = (value: number) => formatNumber(value, { decimals: 1 });
const pondName = (p: DirectoryPond) => 'استخر ' + faDigits(p.label);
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
  return new Intl.DateTimeFormat('fa-IR', { hour: 'numeric', minute: '2-digit', timeZone: zone }).format(
    new Date(date),
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
      <AzText variant="subhead" color="text2">
        {label}
      </AzText>
      <AzText variant="subhead" weight={600} style={{ flexShrink: 1 }}>
        {value}
      </AzText>
    </View>
  );
}

function OwnerPond({
  pond,
  context,
  wide,
  onPress,
}: {
  pond: DirectoryPond;
  context: Context;
  wide: boolean;
  onPress: () => void;
}) {
  const received = hasRecords(pond);
  const urgent = critical(pond, context);
  const old = context.ponds.find((p) => p.cycleId === pond.cycleId)?.previous;
  const prevDay = old?.oxygen != null ? (old.oxygenDay ?? old.day) : undefined;
  const yesterday = new Date(Date.parse(context.day) - 86_400_000).toISOString().slice(0, 10);
  const morning = pond.morning;
  let oxygen =
    morning?.oxygen != null ? number(morning.oxygen) : morning?.skipped ? 'اندازه‌گیری نشد' : 'ثبت نشده';
  if (morning?.oxygen != null && old?.oxygen != null && prevDay) {
    oxygen += ' | ' + (prevDay === yesterday ? 'دیروز' : dated(prevDay)) + ' ' + number(old.oxygen);
  }
  if (morning?.occurredAt) oxygen += ' | ساعت ' + clock(morning.occurredAt, context.timeZone);
  const status = !pond.cycleId ? 'بدون دوره' : received ? 'ممکن است کامل نباشد' : 'نرسیده';
  const pill = <StatusPill tone="neutral" label={status} />;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={pondName(pond) + '، ' + status}
      onPress={onPress}
    >
      <Card
        variant={received ? 'plain' : 'soft'}
        gap={wide ? 12 : 10}
        style={wide ? { paddingHorizontal: 18, borderRadius: 20 } : undefined}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <AzText variant="headline">{pondName(pond)}</AzText>
          {urgent && <StatusPill tone="crit" label="بحرانی" />}
          {!wide && (
            <>
              <View style={{ flex: 1 }} />
              {pill}
            </>
          )}
        </View>
        {wide && pill}
        {received ? (
          <>
            <Metric label="اکسیژن صبح" value={oxygen} />
            <Metric
              label="غذای امروز"
              value={pond.feedKg == null ? 'ثبت نشده' : number(pond.feedKg) + ' کیلو'}
            />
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
    </Pressable>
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
  const { authed } = useSession();
  const { c } = useAz();
  useWarmInventory(user, farm.id);
  const width = useWindowDimensions().width;
  const wide = width >= 840,
    medium = !wide && width >= 600;
  const [context, setContext] = useState<Context | null>(null);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const [now, setNow] = useState(() => new Date());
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
  const open = (destination: Destination) => navigation.patch({ destination, directoryPond: null });
  const openPond = (directoryPond: string | null) =>
    navigation.patch({ destination: 'ponds', directoryPond });
  const { destination, directoryPond } = navigation.view;
  const directory = context?.directory;
  const ranked = [...(directory ?? [])].sort((a, b) => {
    const priority = (p: DirectoryPond) =>
      critical(p, context!) ? 0 : hasRecords(p) ? 1 : p.cycleId ? 2 : 3;
    return priority(a) - priority(b);
  });
  const records = ranked.some(hasRecords);
  const latest = ranked
    .map((p) => p.morning?.receivedAt)
    .filter((at): at is string => !!at)
    .sort()
    .at(-1);
  const ownerTitles: Partial<Record<Destination, string>> = {
    account: 'بیشتر',
    settings: 'مزرعه و استخرها',
    alerts: 'هشدارها',
  };
  const title = ownerTitles[destination] ?? destinationTitle[destination];
  const accountPage = ['profile', 'support', 'staff', 'alerts', 'settings'].includes(destination);
  const subtitle =
    context &&
    new Intl.DateTimeFormat('fa-IR', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(context.day)) +
      ' | ' +
      (records ? 'ساعت ' + clock(now, context.timeZone) : farm.name);
  const tabBar = !wide && (
    <TabBar
      items={tabs}
      rail={medium}
      value={
        destination === 'today'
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
    <View
      style={{
        flex: 1,
        flexDirection: 'row',
        backgroundColor: c.bg,
        backgroundImage: 'linear-gradient(180deg, ' + c.bgTint + ' 0px, ' + c.bg + ' 260px)',
      }}
    >
      {wide && (
        <DesktopNav owner farm={farm.name} person={person} active={destination} farms={onFarms} open={open} />
      )}
      {medium && tabBar}
      <GlassScene overlay={!medium && tabBar}>
        <Screen
          maxWidth={wide ? undefined : 560}
          gradientHeight={wide ? 260 : 300}
          bottomSpace={wide || medium ? 20 : TAB_BAR_SPACE + 16}
          top={
            !wide &&
            (destination === 'today' ? (
              <LargeTitle title={title} subtitle={subtitle || farm.name} />
            ) : accountPage ? (
              <TopBar title={title} start={<BackButton label="بیشتر" onPress={() => open('account')} />} />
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
          ) : destination === 'profile' || destination === 'support' ? (
            <>
              {wide && (
                <AzText variant="dTitle1" accessibilityRole="header">
                  {title}
                </AzText>
              )}
              {destination === 'profile' ? <AccountProfile /> : <Support />}
            </>
          ) : destination === 'account' ? (
            <>
              <AzText variant={wide ? 'dTitle1' : 'largeTitle'} accessibilityRole="header">
                بیشتر
              </AzText>
              <ListGroup>
                <ListRow
                  title={person}
                  subtitle={'صاحب مزرعه | ' + farm.name}
                  onPress={() => open('profile')}
                />
                <ListRow title="کارکنان و گوشی‌ها" onPress={() => open('staff')} />
                <ListRow title="مزرعه و استخرها" onPress={() => open('settings')} />
                <ListRow title="هشدارها" onPress={() => open('alerts')} />
                {onFarms && <ListRow title="انتخاب مزرعه" onPress={onFarms} />}
                <ListRow title="تماس با پشتیبانی" onPress={() => open('support')} />
                <ListRow title="خروج از حساب" onPress={signOut} />
              </ListGroup>
            </>
          ) : (
            <>
              {destination !== 'ponds' && wide && (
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
                <Card>
                  <AzText color="text2" accessibilityLiveRegion="polite">
                    {error}
                  </AzText>
                  <Button label="دوباره" kind="secondary" onPress={() => setRevision((n) => n + 1)} />
                </Card>
              )}
              {!context && !error && (
                <AzText color="text2" accessibilityLiveRegion="polite">
                  در حال دریافت اطلاعات مزرعه…
                </AzText>
              )}
              {context &&
                (destination === 'staff' ? (
                  <FarmTeam farmId={farm.id} zone={context.timeZone} wide={wide} />
                ) : destination === 'settings' ? (
                  <>
                    <FarmOverview context={context} farm={farm} person={person} openPond={openPond} wide={wide} />
                    <OwnerCriticalProtocol
                      key={farm.id}
                      farmId={farm.id}
                      initialSteps={context.criticalSteps}
                    />
                  </>
                ) : destination === 'ponds' ? (
                  <PondDirectory context={context} wide={wide} selected={directoryPond} open={openPond} />
                ) : (
                  <>
                    {destination === 'today' && records && (
                      <SyncBar
                        state="sending"
                        text={
                          latest
                            ? 'تا این لحظه دریافت شده | آخرین دریافت اکسیژن و دما ' +
                              clock(latest, context.timeZone)
                            : 'تا این لحظه دریافت شده'
                        }
                      />
                    )}
                    <OwnerCriticalAlerts
                      farmId={farm.id}
                      timeZone={context.timeZone}
                      showEmpty={destination === 'alerts'}
                    />
                    {destination === 'today' && <OwnerClosedDay farmId={farm.id} day={context.day} />}
                    {destination === 'today' &&
                      (!directory ? (
                        <Card>
                          <AzText color="text2">اطلاعات ثبت‌های امروز در دسترس نیست.</AzText>
                        </Card>
                      ) : !records ? (
                        <>
                          <Card>
                            <AzText variant="headline">هنوز ثبتی از امروز نرسیده است</AzText>
                            <AzText variant="subhead" color="text2">
                              ثبت‌های رسیده از مزرعه اینجا نمایش داده می‌شوند.
                            </AzText>
                          </Card>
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
                            <View key={pond.id} style={wide ? { width: cardWidth } : undefined}>
                              <OwnerPond
                                pond={pond}
                                context={context}
                                wide={wide}
                                onPress={() => openPond(pond.id)}
                              />
                            </View>
                          ))}
                        </View>
                      ))}
                  </>
                ))}
            </>
          )}
        </Screen>
      </GlassScene>
    </View>
  );
}
