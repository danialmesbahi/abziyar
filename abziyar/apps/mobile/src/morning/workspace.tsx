import { SignOutButton } from '@/components/sign-out-button';
import { registerPonds } from '@/navigation/url';
import { NotFoundPage, usePageMissing } from '@/screens/not-found';
import { AdvisorEntry } from '@/advisor/entry';
import { useWarmRead } from '@/consultant/data';
import { PlanPage } from '@/advisor/plan';
import { PageHeader, CheckIcon, EmptyState, ListBulletsIcon, HouseIcon, PackageIcon, WavesIcon } from '@abziyar/ui';
import {
  AzText,
  BackButton,
  Banner,
  Button,
  Card,
  Chip,
  CriticalScreen,
  GlassButton,
  AppShell,
  TopBar,
  TabBar,
  TAB_BAR_SPACE,
  type TabItem,
  LargeTitle,
  SyncBar,
  Sheet,
  AlertDialog,
  faDigits,
  latinDigits,
  formatNumber,
  SectionHeader,
  InlineWarning,
  ListGroup,
  ListRow,
  Progress,
  Screen,
  useAz,
  Reveal, useShell,
  parseNumber,
} from '@abziyar/ui';
import { duration } from '@abziyar/tokens/typed';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Keyboard, Platform, View } from 'react-native';
import type { Me } from '@/auth/session';
import {
  farmClock,
  inspect,
  measuredAt,
  nextPond,
  pondTitle,
  operation,
  reading,
  reasonLabel,
  receiptLabel,
  slotNow,
  type Form,
  type Pond,
  type Row,
} from './model';
import { createOp } from '@/sync/record';
import { roundColumns } from './table-layout';
import { RouteTransition } from '@/utils/route-transition';
import { signalFeedback } from './feedback';
import { needsReceipt } from './delivery';
import { DesktopNav, destinationTitle, type Destination } from './desktop-nav';
import { MealRound, useMealReceipts } from '@/inventory/meal-round';
import { Inventory, useWarmInventory } from '@/inventory/inventory';
import { DailyRecords } from './daily-records';
import { PageSkeleton } from '@/components/page-skeleton';
import { AccountMenu, appVersion, pendingCounts, Support } from './account';
import { AccountProfile } from './profile';
import { NotificationSettings, Notifications } from './notifications';
import { useDayReport } from './use-day-report';
import { ClosedDay, DayCloseScreen } from './day-close';
import { PondObservation } from './observation';
import { PondNote } from './notes';
import { useSession } from '@/auth/session';
import type { DayTask } from '@abziyar/sync';
import { PondDirectory } from './pond-directory';
import { Thresholds } from './thresholds';
import { ReviewFrame, RoundReview } from './round-review';
import { nextRecheck, openAlerts, openNotice, updateNotice, addRecheck } from './critical-delivery';
import { RecheckForm } from './recheck';
import { PondEntry } from './pond-entry';
import { PhoneCard, SyncStatusPage, SystemBanners } from './sync-status';
import { Intro, Onboarding, useOnboarding } from './onboarding';
import { useNet } from '@/sync/net';
import { newId, useRound } from './use-round';
import { PondList, pondMeals } from './today-board';
import { read as readStore, write as writeStore } from './storage';
import type { WorkspaceNavigation } from './use-workspace-navigation';

type ExpertTab = 'today' | 'ponds' | 'stock' | 'account';
const expertTabs: TabItem<ExpertTab>[] = [
  { key: 'today', label: 'امروز', icon: HouseIcon, sf: 'house', sfSelected: 'house.fill' },
  { key: 'ponds', label: 'استخرها', icon: WavesIcon, sf: 'water.waves' },
  { key: 'stock', label: 'انبار', icon: PackageIcon, sf: 'shippingbox', sfSelected: 'shippingbox.fill' },
  { key: 'account', label: 'بیشتر', icon: ListBulletsIcon, sf: 'list.bullet' },
];

type Page = 'today' | 'entry' | 'review';
/** Top-level screens: the phone tab bar, and on desktop every sidebar destination. */
const PHONE_PEERS = ['today', 'ponds', 'stock', 'account'] as const;
const DESK_PEERS = ['today', ...Object.keys(destinationTitle)];
function rowSummary(row?: Row) {
  if (!row) return 'مانده';
  if (row.form.reason)
    return (
      'اندازه‌گیری نشد · ' + reasonLabel[row.form.reason] + (row.form.note ? ' · ' + row.form.note : '')
    );
  return (
    formatNumber(reading(row.form.oxygen)) +
    ' میلی‌گرم در لیتر · ' +
    formatNumber(reading(row.form.temp)) +
    ' درجه · ' +
    faDigits(row.form.time)
  );
}
export function MorningWorkspace({
  user,
  person,
  farm,
  onBack,
  signOut,
  navigation,
}: {
  navigation: WorkspaceNavigation;
  user: string;
  person: string;
  farm: Me['farms'][number];
  onBack?: () => void;
  signOut: () => void;
}) {
  // «صفحه پیدا نشد» in the middle of this page, when the address names no page of this role (home.tsx).
  const missing = usePageMissing();
  const { c } = useAz();
  const { view, patch, settle, registerGuard } = navigation;
  const state = useRound(user, farm.id, view.day, view.slot);
  const dayReport = useDayReport(user,farm.id,state.loaded?.context.day);
  // The pond pages' addresses use these names (`/ponds/4a`).
  const loadedContext = state.loaded?.context;
  useEffect(() => {
    if (loadedContext) registerPonds(loadedContext.directory ?? loadedContext.ponds);
  }, [loadedContext]);
  const closed = !!dayReport.report?.closure;
  // Today is open for per-pond entry unless its report says it was closed. Not waiting for the report keeps the
  // page from drawing the older layout first and swapping it a moment later (Mahdi 2026-12-09).
  const openToday = !closed && !view.day;
  const slotLabel = (state.loaded?.context.slot ?? view.slot) === 'evening' ? 'عصر' : 'صبح';
  const roundTitle = 'اکسیژن و دمای ' + slotLabel;
  const [discard, setDiscard] = useState<string | null>(null);
  const [savedRow, setSavedRow] = useState<{ pond: string; revision: number } | null>(null);
  const [formReset, resetForm] = useState(0);
  const [recordOpen, setRecordOpen] = useState(false);
  const [desktopField, setDesktopField] = useState<'oxygen' | 'temp' | 'time'>('oxygen');
  const [desktopFocus, focusPond] = useState<string | null>(null);
  const { destination, skipPond, chooser: showPonds, partial: confirmPartial } = view;
  const meals = useMealReceipts(user, farm.id, state.loaded?.context.day);
  const sendAll = () => { void state.send(); meals.refresh(); dayReport.refresh(); };
  useWarmInventory(user, farm.id);
  useWarmRead('/me/farms/' + farm.id + '/records');
  const onboarding = useOnboarding(user, farm.id);
  const net = useNet();
  const roundState = state.loaded?.round;
  const editing =
    view.editing && state.loaded?.context.ponds.some((p) => p.id === view.editing) ? view.editing : null;
  // Replaying a pre-submit entry must not unlock a row the server has already accepted.
  const wanted =
    view.page === 'entry' &&
    roundState?.submitted &&
    !(editing && (roundState.rows[editing]?.receipt?.status === 'rejected' ||
      (roundState.day === state.today && (!roundState.rows[editing] || openToday))))
      ? 'review'
      : closed && view.page === 'entry' ? 'today' : view.page;
  // A pond opened in the evening asks for the evening round: until it has loaded, the page it was opened from stays
  // on screen, so the morning form never shows for a moment before the evening one (Mahdi 2026-12-09).
  const slotPending = !!state.loaded && state.loaded.context.slot !== view.slot;
  const lastPage = useRef(wanted);
  const page = slotPending && wanted === 'entry' ? lastPage.current : wanted;
  lastPage.current = page;
  const setPage = (page: Page) => patch({ page });
  const setDestination = (destination: Destination) => patch({ destination });
  const setEditing = (editing: string | null) => patch({ editing });
  const setSkipPond = (skipPond: string | null) => patch({ skipPond });
  const setShowPonds = (chooser: boolean) => patch({ chooser });
  const setConfirmPartial = (partial: boolean) => patch({ partial });
  const responseLock = useRef(false);
  const oxygenInputs = useRef(new Map<string, { focus: () => void }>());
  const [saveBlocked, setSaveBlocked] = useState(false);
  const saveEntry = useRef<(() => void) | null>(null);
  const submitLock = useRef(false);
  // Switching morning/evening is an in-place change: only what belonged to the other slot's round is dropped.
  const loadedSlot = state.loaded?.context.slot;
  // «امروز» always lists the round the clock is in now; a pond's morning/evening chip changes only that pond's page.
  const liveContext = state.loaded?.context;
  const clockSlot = liveContext && !view.day ? slotNow(liveContext) : null;
  useLayoutEffect(() => {
    if (view.page === 'today' && clockSlot && view.slot !== clockSlot && !Object.keys(state.unsaved).length) settle({ slot: clockSlot });
  }, [view.page, view.slot, clockSlot, settle, state.unsaved]);
  useEffect(() => {
    setDiscard(null); setSavedRow(null); setRecordOpen(false); setSaveBlocked(false);
    submitLock.current = false; responseLock.current = false;
  }, [loadedSlot]);
  const { width, wide, rail: medium } = useShell();
  // ک۱۱-۱: the threshold page is a sub-page of «بیشتر» without the tab bar, like the board.
  // Mahdi, 2026-12-09: the tab bar never disappears on the phone, not even on a pushed page or a form.
  const showTabs = !wide;
  const bottomSpace = showTabs && !medium ? TAB_BAR_SPACE + 16 : 16;
  const home = () => {
    setDestination('today');
    focusPond(null);
    setSkipPond(null);
    setPage('today');
    setEditing(null);
    setShowPonds(false);
    patch({ closing:false, observation:null, taskPond:null, partial: false, timePond: null, directoryPond: null, meal: null,
      ...(clockSlot && { slot: clockSlot }) });
  };
  const title = page === 'today' ? 'امروز' : page === 'review' ? 'بازبینی دور ' + slotLabel : roundTitle;
  const { loaded, change } = state;
  const criticalId = loaded?.round.pendingCritical?.pondId;
  useEffect(() => {
    if (criticalId) signalFeedback('critical');
  }, [criticalId]);
  useLayoutEffect(
    () =>
      registerGuard((target) => {
        if (
          loaded?.round.pendingCritical ||
          Object.values(loaded?.round.rows ?? {}).some((row) => row.critical && !row.action)
        )
          return false;
        return !(
          submitLock.current ||
          ((target.farm !== view.farm || target.day !== view.day || target.slot !== view.slot) && Object.keys(state.unsaved).length)
        );
      }),
    [registerGuard, loaded, state.unsaved, view.farm, view.day, view.slot],
  );
  // Everything still on this device (round, meals, pond records, stock), for the offline line on «امروز».
  const [queued, setQueued] = useState(0);
  const [offlineAt, setOfflineAt] = useState<string | null>(null);
  const [recheckPond, setRecheckPond] = useState<string | null>(null);
  const [noteSaves, setNoteSaves] = useState(0);
  const { authed } = useSession();
  const [sentMeals, setSentMeals] = useState<Record<string, number>>({});
  const [mealFailure, setMealFailure] = useState<string | null>(null);
  const [askCommit, setAskCommit] = useState(true);
  const [storeItem, setStoreItem] = useState<string | null>(null);
  useEffect(() => {
    void readStore<boolean>('commit-confirm-off:' + user).then((off) => setAskCommit(!off)).catch(() => {});
  }, [user]);
  const stock = useCallback(() => authed<{ items: { id: string; balance: number }[] }>('/me/farms/' + farm.id + '/inventory'), [authed, farm.id]);
  useEffect(() => {
    let live = true;
    stock().then((s) => live && setStoreItem([...s.items].sort((a, b) => b.balance - a.balance)[0]?.id ?? null)).catch(() => {});
    return () => { live = false; };
  }, [stock]);
  // A phone has no browser «offline» event: a request that never reached the server also counts as offline here.
  const online = state.connected && !net.offlineSince;
  useEffect(() => setOfflineAt((v) => (online ? null : v ?? net.offlineSince ?? new Date().toISOString())), [online, net.offlineSince]);
  useEffect(() => {
    if (online) return;
    let active = true;
    const update = () => void pendingCounts(user, farm.id, view.day ?? '').then((v) => active && setQueued(v.total)).catch(() => {});
    update();
    const timer = setInterval(update, 5000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [online, user, farm.id, view.day]);
  // ک۱-۵ to ک۱-۷: a phone's first open of this farm downloads what offline work needs, then the intro and notifications.
  if (onboarding.loading) return null;
  if (onboarding.step)
    return <Onboarding step={onboarding.step} user={user} farm={farm.id} farmName={farm.name} finish={(step) => {
      onboarding.finish(step);
      if (step === 'prepare') state.reload();
    }} />;
  if (!loaded)
    return (
      <Screen maxWidth={640}>
        {state.error ? (
          <>
            <AzText variant="largeTitle">امروز</AzText>
            <InlineWarning retry={state.reload}>{state.error}</InlineWarning>
            <>
        {onBack && <Button kind="plain" label="انتخاب مزرعه" onPress={onBack} />}
        <SignOutButton onConfirm={signOut} />
      </>
          </>
        ) : (
          // The today page in outline while the farm's plan arrives; after 6 s the way out shows under it.
          <PageSkeleton title="امروز" label="در حال دریافت برنامه مزرعه…" slow={<>
            <AzText color="text2">دریافت برنامه مزرعه بیشتر از معمول طول کشیده است.</AzText>
            <>
        {onBack && <Button kind="plain" label="انتخاب مزرعه" onPress={onBack} />}
        <SignOutButton onConfirm={signOut} />
      </>
          </>} />
        )}
      </Screen>
    );
  const { round, context } = loaded;
  const ponds = context.ponds;
  const completed = ponds.filter((p) => round.rows[p.id]).length;
  const remaining = ponds.filter((p) => !round.rows[p.id]);
  const anyDraft =
    completed > 0 || Object.keys(round.scratch).length > 0 || Object.keys(state.unsaved).length > 0;
  const morningItem = context.schedule?.find((s) => s.title === 'اکسیژن و دمای صبح');
  const morningTime = morningItem?.time;
  const mealNumber = (title: string) => {
    const match = /^وعده\s+([0-9۰-۹]+)$/.exec(title);
    return match ? Number(latinDigits(match[1]!)) : null;
  };
  const laterTasks = context.schedule?.filter(s => s !== morningItem) ?? [];
  const completedMeal = (n: number) => meals.finished.includes(n) || (ponds.length > 0 && ponds.every(p =>
    context.recentMeals?.some(m => m.cycleId === p.cycleId && m.meal === n && m.day === context.day)));
  const scheduled = laterTasks.filter(task => {
    const n = mealNumber(task.title);
    return n == null || !completedMeal(n);
  });
  const nextTask = round.submitted ? scheduled.find(task => mealNumber(task.title) || task.title === 'اکسیژن و دمای عصر') : undefined;
  // پ-۲ «انجام شده»: once a meal is done, finished rounds are listed (check, end time, one line) instead of the round banner.
  const yesterday = new Date(Date.parse(context.day + 'T12:00:00Z') - 86_400_000).toISOString().slice(0, 10);
  const mealsOn = (day: string, n: number) => context.recentMeals?.filter((m) => m.day === day && m.meal === n) ?? [];
  const doneMeals = laterTasks.map((t) => mealNumber(t.title)).filter((n): n is number => n != null && completedMeal(n));
  const clockOf = (at: string) =>
    new Intl.DateTimeFormat('fa-IR', { hour: 'numeric', minute: '2-digit', hourCycle: 'h23', timeZone: context.timeZone }).format(new Date(at));
  const nextMeal = nextTask ? mealNumber(nextTask.title) : null;
  const yesterdayKg = nextMeal ? mealsOn(yesterday, nextMeal).reduce((sum, m) => sum + m.kg, 0) : 0;
  const openTask = (title: string) => {
    if(closed)return;
    if(title === 'تلفات'){patch({destination:'ponds',directoryPond:null});return;}
    const n = mealNumber(title);
    if (n) patch({ meal:n, destination:'today', page:'today' });
    else if (title === 'اکسیژن و دمای عصر') patch({ slot:'evening', page:'entry', editing:null, chooser:false, timePond:null, skipPond:null });
  };
  const TaskPanel = wide ? Card : View;
  // Desktop «کار بعدی»: one tile per pond for that task (the oxygen rounds: today's entry, a draft, or the last
  // reading against its threshold; a meal: given today, or yesterday's kilos). Tiles share the card's height.
  const PondGlance = () => {
    const meal = nextTask ? mealNumber(nextTask.title) : null;
    const shown = ponds.slice(0, ponds.length > 8 ? 7 : 8);
    const tile = (key: string, title: string, line: string, tone: 'text2' | 'ok' | 'warn' | 'crit' | 'accentText', done?: boolean) => (
      <View key={key} style={{ flexGrow: 1, flexBasis: '22%', minWidth: 120, justifyContent: 'center', gap: 2,
        paddingHorizontal: 12, paddingVertical: 10, borderRadius: 12, backgroundColor: c.fill1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <AzText variant="dBodyStrong">{title}</AzText>
          {done && <CheckIcon size={14} weight="bold" color={c.ok} />}
        </View>
        <AzText variant="dFootnote" color={tone}>{line}</AzText>
      </View>
    );
    return (
      <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignContent: 'stretch', gap: 8 }}>
        {shown.map((p) => {
          const name = pondTitle(p.label);
          if (meal) {
            const today = mealsOn(context.day, meal).some((m) => m.cycleId === p.cycleId);
            const kg = mealsOn(yesterday, meal).filter((m) => m.cycleId === p.cycleId).reduce((sum, m) => sum + m.kg, 0);
            return today ? tile(p.id, name, 'داده شد', 'ok', true)
              : tile(p.id, name, kg > 0 ? 'دیروز ' + formatNumber(kg) + ' کیلو' : 'دیروز ثبت نشد', 'text2');
          }
          const row = round.rows[p.id];
          if (row) {
            const o = row.form.oxygen ? 'اکسیژن ' + faDigits(row.form.oxygen) : 'اندازه‌گیری نشد';
            return tile(p.id, name, (nextTask ? 'صبح: ' : '') + o, row.critical ? 'crit' : nextTask ? 'text2' : 'ok', !nextTask);
          }
          if (state.unsaved[p.id] || round.scratch[p.id]) return tile(p.id, name, 'نیمه‌کاره', 'accentText');
          const last = p.previous?.oxygen ?? null;
          if (last == null) return tile(p.id, name, 'اندازهٔ قبلی ندارد', 'text2');
          const low = p.threshold != null && last < p.threshold;
          return tile(p.id, name, 'قبلی ' + formatNumber(last, { decimals: 1 }) + (low ? '، زیر حد هشدار' : ''), low ? 'warn' : 'text2');
        })}
        {ponds.length > shown.length && tile('more', '+' + faDigits(ponds.length - shown.length), 'استخر دیگر', 'text2')}
      </View>
    );
  };
  const count = faDigits(completed) + ' از ' + faDigits(ponds.length) + ' استخر';
  const pond =
    ponds.find((p) => p.id === (editing ?? desktopFocus ?? round.current)) ?? remaining[0] ?? ponds[0];
  const resume = anyDraft && !round.submitted && remaining.length > 0;
  const resumePond =
    remaining.find((p) => p.id === round.current) ??
    remaining.find((p) => state.unsaved[p.id] || round.scratch[p.id]) ??
    remaining[0];
  const date = new Intl.DateTimeFormat('fa-IR', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(context.day + 'T12:00:00Z'));
  const waiting = Object.values(round.rows).filter((r) => needsReceipt(r, loaded.liveEpoch)).length;
  const rejected = Object.values(round.rows).filter(
    (r) => r.receipt && r.receipt.status !== 'applied',
  ).length;
  const criticalDraft = round.pendingCritical;
  const alertPond =
    ponds.find((p) => p.id === criticalDraft?.pondId) ??
    ponds.find((p) => round.rows[p.id]?.critical && !round.rows[p.id]?.action);
  const error = state.error ? <InlineWarning kind="crit">{state.error}</InlineWarning> : null;
  function openMissing(task:DayTask, id:string) {
    if (closed)return;
    if (task==='mortality') patch({observation:{kind:'mortality',pond:id}});
    else if(task==='morning'||task==='evening') patch({closing:false,destination:'today',slot:task,page:'entry',editing:id,taskPond:id});
    else patch({closing:false,destination:'today',page:'today',meal:Number(task.slice(5)),taskPond:id});
  }
  const observation = view.observation && dayReport.report?.ponds.find(p=>p.id===view.observation?.pond);
  // پ-۴ note 2: an alert stays open until a re-measure reaches the threshold; the today page leads with it.
  const alerts = view.day || closed ? [] : openAlerts(round).filter((n) => ponds.some((p) => p.id === n.pondId));
  const pondLabel = (id: string) => ponds.find((p) => p.id === id)?.label ?? '';
  const recheckNotice = recheckPond ? alerts.find((n) => n.pondId === recheckPond) : undefined;
  function aeratorOn(pondId: string) {
    const at = new Date().toISOString();
    void change((base) => {
      const previous = base.rows[pondId];
      const rows = previous && !previous.action ? { ...base.rows, [pondId]: { ...previous, action: 'started' as const, actionAt: at } } : base.rows;
      return updateNotice({ ...base, rows }, pondId, { actionAt: at });
    }).then(() => signalFeedback('pondSaved')).catch(() => {});
  }
  function select(p: Pond) {
    if (page === 'review') setEditing(p.id);
    else {
      focusPond(p.id);
      void change((base) => ({ ...base, current: p.id })).catch(() => {});
    }
    setShowPonds(false);
    setPage('entry');
  }
  // Mahdi 2026-12-09: each pond is sent on its own, once, from its page; after that only the farm owner corrects it.
  const liveCommit = openToday;
  async function sendMeals(p: Pond, m: Record<number, number>, at?: string) {
    const item = [...(context.recentMeals ?? [])].reverse().find((x) => x.cycleId === p.cycleId && x.itemId)?.itemId ?? p.lastFeedItemId ?? storeItem;
    if (!Object.keys(m).length) return;
    if (!item) {
      setMealFailure('وعده‌های ' + pondTitle(p.label) + ' ثبت نشد: خوراکی در انبار نیست. اول خوراک را در انبار ثبت کنید.');
      return;
    }
    setMealFailure(null);
    for (const [n, kg] of Object.entries(m)) {
      const op = createOp('feedings', { pondId: p.id, cycleId: p.cycleId, localDate: context.day, meal: Number(n), feedKg: kg, feedItemId: item });
      await dayReport.enqueue(at ? { ...op, occurredAt: at } : op);
      setSentMeals((x) => ({ ...x, [p.id + ':' + n]: kg }));
    }
  }
  async function sendExtras(p: Pond, row: Row) {
    const f = row.form;
    const base = { pondId: p.id, cycleId: p.cycleId, localDate: context.day };
    if (view.slot !== 'evening' && !f.reason) {
      const loss = f.lossKg?.trim() ? parseNumber(f.lossKg) : null;
      const g = f.bioG?.trim() ? parseNumber(f.bioG) : null;
      const n = f.bioN?.trim() ? Math.round(parseNumber(f.bioN)) : null;
      if (loss != null && loss > 0) await dayReport.enqueue({ ...createOp('mortalities', { ...base, weightKg: loss }), occurredAt: row.occurredAt });
      if (g != null && g > 0 && n != null && n >= 1)
        await dayReport.enqueue({ ...createOp('biometries', { ...base, sampleCount: n, avgWeightG: g }), occurredAt: row.occurredAt });
    }
  }
  async function save(pond: Pond, row: Row) {
    if(closed)throw new Error('day_closed');
    const commit = liveCommit;
    await change((base) => {
      const scratch = { ...base.scratch };
      delete scratch[pond.id];
      const previous = base.rows[pond.id];
      if (previous?.op && previous.receipt?.status !== 'rejected') throw new Error('locked');
      const saved: Row = { ...row };
      if (base.submitted || commit) {
        if (!previous && base.day !== state.today) throw new Error('round_closed');
        saved.op = operation({ ...saved, op: previous?.op }, pond, base, new Date().toISOString(), newId);
      }
      const rows = { ...base.rows, [pond.id]: saved };
      const corrected = !row.critical ? updateNotice(base, pond.id, { closedAt: new Date().toISOString() }) : base;
      return { ...corrected, rows, scratch, current: nextPond(ponds, rows, pond.id),
        ...(commit && !base.submitted && { submitted: true, submittedAt: new Date().toISOString() }),
        ...(previous?.receipt?.status === 'rejected' && { rejectedHistory: [...(base.rejectedHistory ?? []), { pondId: pond.id, row: previous }] }) };
    });
    setSavedRow(previous => ({ pond: pond.id, revision: (previous?.revision ?? 0) + 1 }));
    signalFeedback('pondSaved');
    setSkipPond(null);
    if (commit) {
      focusPond(null);
      setEditing(null);
      home();
      await sendExtras(pond, row);
      return;
    }
    if (editing || (!round.rows[pond.id] && completed + 1 >= ponds.length)) setPage('review');
    focusPond(null);
    setEditing(null);
  }
  async function submit() {
    if (closed || !state.connected || submitLock.current || round.submitted) return;
    if (remaining.length && !confirmPartial) {
      setConfirmPartial(true);
      return;
    }
    submitLock.current = true;
    try {
      await change((base) => {
        if (base.submitted) return base;
        const rows = { ...base.rows };
        const at = new Date().toISOString();
        for (const p of ponds) {
          const row = rows[p.id];
          if (row) rows[p.id] = { ...row, op: operation(row, p, base, at, newId) };
        }
        return { ...base, submitted: true, submittedAt: at, rows };
      });
      // The morning's losses and biometries (pond-entry extras) go with the round.
      if (view.slot !== 'evening') {
        for (const p of ponds) {
          const f = round.rows[p.id]?.form;
          if (!f || f.reason) continue;
          const at = round.rows[p.id]!.occurredAt;
          const base = { pondId: p.id, cycleId: p.cycleId, localDate: context.day };
          const loss = f.lossKg?.trim() ? parseNumber(f.lossKg) : null;
          const g = f.bioG?.trim() ? parseNumber(f.bioG) : null;
          const n = f.bioN?.trim() ? Math.round(parseNumber(f.bioN)) : null;
          if (loss != null && loss > 0) await dayReport.enqueue({ ...createOp('mortalities', { ...base, weightKg: loss }), occurredAt: at });
          if (g != null && g > 0 && n != null && n >= 1)
            await dayReport.enqueue({ ...createOp('biometries', { ...base, sampleCount: n, avgWeightG: g }), occurredAt: at });
        }
      }
      signalFeedback('roundSubmitted');
      setConfirmPartial(false);
    } catch {
      /* The storage error stays on this screen. */
    } finally {
      submitLock.current = false;
    }
  }
  let desktopAlert;
  if (alertPond) {
    const row = criticalDraft
      ? { form: criticalDraft.form, threshold: criticalDraft.threshold }
      : round.rows[alertPond.id]!;
    const respond = (action: 'started' | 'later') => {
      if (criticalDraft) {
        if (responseLock.current) return;
        responseLock.current = true;
        const actionAt = action === 'started' ? new Date().toISOString() : undefined;
        const form: Form = {
          ...criticalDraft.form,
          oxygenAlert: {
            value: reading(criticalDraft.form.oxygen),
            time: criticalDraft.form.time,
            action,
            actionAt,
          },
        };
        const v = inspect(form, alertPond);
        const at = measuredAt(context.day, form.time, context.timeZone);
        void (async () => {
          await change((base) => {
            if (base.pendingCritical !== criticalDraft) return base;
            const responded = actionAt ? updateNotice(base, alertPond.id, { actionAt }) : base;
            return {
              ...responded,
              pendingCritical: undefined,
              current: alertPond.id,
              scratch: { ...base.scratch, [alertPond.id]: form },
            };
          });
          if (criticalDraft.resumeSave && at && !Object.keys(v.errors).length && !v.needs.length) {
            await save(alertPond, {
              form,
              threshold: criticalDraft.threshold,
              occurredAt: at,
              critical: true,
              action,
              actionAt,
            });
          } else {
            focusPond(alertPond.id);
            if (round.rows[alertPond.id]) setEditing(alertPond.id);
            resetForm((n) => n + 1);
            setPage('entry');
          }
        })()
          .catch(() => {})
          .finally(() => {
            responseLock.current = false;
          });
        return;
      }
      void change((base) => {
        const previous = base.rows[alertPond.id];
        if (!previous || previous.action) return base;
        const updated = {
          ...previous,
          action,
          actionAt: action === 'started' ? new Date().toISOString() : undefined,
        };
        return { ...base, rows: { ...base.rows, [alertPond.id]: updated } };
      }).catch(() => {});
    };
    const alertTitle = 'اکسیژن استخر ' + faDigits(alertPond.label) + ' بحرانی است';
    const alert = (
      <CriticalScreen
        dialog={wide}
        title={alertTitle}
        value={formatNumber(reading(row.form.oxygen))}
        unit="میلی‌گرم در لیتر"
        detail={
          'زیر حد هشدار ' + formatNumber(row.threshold ?? context.threshold ?? NaN, { decimals: 1 }) +
          ' | ساعت ' + faDigits(row.form.time.replace(/^0(?=\d:)/, ''))
        }
        // The farm's steps say «این استخر»; board ک۲-۴ names the pond.
        steps={(context.criticalSteps ?? []).map((step) => step.replaceAll('این استخر', pondTitle(alertPond.label)))}
        status="خبر این هشدار جدا از دور برای صاحب مزرعه فرستاده می‌شود؛ بی‌اینترنت، در صف می‌ماند و با برگشت اینترنت اول از همه می‌رود."
        primary={{ label: 'هواده روشن شد', onPress: () => respond('started') }}
        secondary={{ label: 'بعداً، ادامه دور', onPress: () => respond('later') }}
      >
        {error}
      </CriticalScreen>
    );
    if (wide) desktopAlert = alert;
    else return alert;
  }
  // Board ک۲-۷ shortens the skip reason in the pond list.
  const listReason: Partial<Record<keyof typeof reasonLabel, string>> = { equipment_failure: 'دستگاه خراب است' };
  /** « دیروز ۶:۰۵» after the previous value (ک۲-۱۴); the day counts from the round's day, as on the phone. */
  function previousWhen(previous: NonNullable<Pond['previous']>, field: 'oxygen' | 'temp') {
    const at = previous[field === 'oxygen' ? 'oxygenAt' : 'tempAt'];
    if (!at) return '';
    const from = previous[field === 'oxygen' ? 'oxygenDay' : 'tempDay'] ?? previous.day;
    const days = Math.round((Date.parse(context.day) - Date.parse(from)) / 86400000);
    if (days !== 1) return ' ' + receiptLabel(at, context.timeZone, context.day);
    return ' دیروز ' + new Intl.DateTimeFormat('fa-IR', { hour: 'numeric', minute: '2-digit', hourCycle: 'h23', timeZone: context.timeZone }).format(new Date(at));
  }
  function pondList() {
    return (
      <ListGroup>
        {ponds.map((p) => {
          const row = round.rows[p.id],
            draft = state.unsaved[p.id] ?? round.scratch[p.id];
          const status = row
            ? row.form.reason
              ? 'اندازه‌گیری نشد'
              : 'وارد شد'
            : draft
              ? 'نیمه‌کاره'
              : 'مانده';
          return (
            <ListRow
              key={p.id}
              title={pondTitle(p.label)}
              subtitle={
                row
                  ? row.form.reason
                    ? 'اندازه‌گیری نشد | ' + (listReason[row.form.reason] ?? reasonLabel[row.form.reason])
                    : 'وارد شد | ' +
                      formatNumber(reading(row.form.oxygen)) +
                      ' و ' +
                      formatNumber(reading(row.form.temp)) +
                      (row.critical ? ' | بحرانی' : '')
                  : p.id === pond?.id
                    ? 'الان این‌جا هستید | ' + status
                    : status
              }
              selected={p.id === pond?.id}
              strong={p.id === pond?.id}
              done={!!row && !row.form.reason}
              onPress={() => select(p)}
            />
          );
        })}
      </ListGroup>
    );
  }
  // Mahdi 2026-12-09: desktop gets the same one-pond page as the phone while ponds are sent one by one.
  const entryWide = wide && !liveCommit;
  const entryPhone = !entryWide && page === 'entry';
  const reviewDialog = wide && page === 'review' && !round.submitted;

  const openPonds = () => {
    Keyboard.dismiss();
    setShowPonds(true);
  };
  // پ-۲: offline with records still on this device shows how many wait and «ارسال» (opens the sync status page).
  const offlineCount = Math.max(waiting, queued);
  const offlineQueue = !online && offlineCount > 0;
  const syncText = net.updateRequired
    ? 'تا برنامه را به‌روز نکنید، ثبت‌ها فرستاده نمی‌شوند'
    : offlineQueue
    ? 'اینترنت قطع' + (offlineAt ? ' از ' + clockOf(offlineAt) : '') + ' | ' + faDigits(offlineCount) + ' ثبت هنوز فرستاده نشده'
    : !online
    ? 'اینترنت قطع است. کار نیمه‌کاره ' + (Platform.OS === 'web' ? 'در همین مرورگر' : 'روی همین گوشی') + ' می‌ماند.'
    : rejected
      ? faDigits(rejected) + ' ثبت نیاز به اصلاح دارد'
      : waiting
        ? faDigits(waiting) + ' ثبت هنوز فرستاده نشده'
        : round.submitted
          ? 'همه ثبت‌های دور رسید'
          : Object.keys(state.unsaved).length
            ? 'نیمه‌کاره، هنوز ذخیره نشده'
            : anyDraft
              ? 'نیمه‌کاره روی همین گوشی مانده'
              : !wide && context.lastReceivedAt
                ? 'همه رسید | ' + receiptLabel(context.lastReceivedAt, context.timeZone, context.day)
                : 'اینترنت وصل است | کار نیمه‌کاره‌ای نیست';
  const status = (
    <SyncBar
      state={!online ? 'offline' : rejected || net.updateRequired ? 'failed' : waiting ? 'sending' : 'sent'}
      text={syncText}
      {...(offlineQueue && destination !== 'sync' ? { action: 'ارسال', onAction: () => setDestination('sync') } : {})}
    />
  );
  const entryButton = (desk: boolean) => pond && !(liveCommit && round.rows[pond.id]?.op && round.rows[pond.id]?.receipt?.status !== 'rejected') && (
    <Button
                    size={desk ? 'desk' : 'lg'}
                    label={
                      state.errorKind === 'storage'
                        ? 'دوباره'
                        : liveCommit
                          ? 'ثبت ' + pondTitle(pond.label)
                        : round.submitted
                          ? (round.rows[pond.id] ? 'ثبت دوباره استخر ' : 'ثبت استخر ') + faDigits(pond.label)
                        : editing || round.rows[pond.id]
                          ? 'ذخیره و بازگشت'
                          : remaining.length === 1
                            ? 'ذخیره و بازبینی دور'
                            : 'ذخیره و استخر بعدی'
                    }
                    disabled={saveBlocked}
                    onPress={() => saveEntry.current?.()}
                  />
  );
  const header = wide || (medium && liveCommit && page === 'entry') ? undefined : page === 'today' ? (
    <LargeTitle title="امروز" subtitle={date + ' | ' + farm.name} />
  ) : (
    <TopBar
      title={
        page === 'review'
          ? 'بازبینی دور ' + slotLabel
          : editing && pond && !liveCommit
            ? 'اصلاح استخر ' + faDigits(pond.label)
            : liveCommit && pond && page === 'entry' ? pondTitle(pond.label) : undefined
      }
      start={
        editing && !liveCommit ? <GlassButton label="انصراف" showLabel onPress={() => {
          setEditing(null);
          setPage('review');
        }} /> : <BackButton label="امروز" onPress={home} />
      }
      end={
        entryPhone && pond && !liveCommit && (!editing || round.rows[pond.id]?.receipt?.status === 'rejected') ? (
          <GlassButton
            label="اندازه‌گیری نشد"
            showLabel
            onPress={() => {
              Keyboard.dismiss();
              setSkipPond(pond.id);
            }}
          />
        ) : undefined
      }
    />
  );
  const reviewFooter = <View style={{ gap: 6 }}>
    {!!remaining.length && <AzText variant="footnote" color="text2" align="center">
                  {(remaining.length === 1 ? 'استخر ' : 'استخرهای ') + remaining.map(p => faDigits(p.label)).join('، ') + (remaining.length === 1 ? ' هنوز مانده است.' : ' هنوز مانده‌اند.')}
                </AzText>}
    <Button
                    disabled={!completed || !state.connected}
                    label={'ثبت دور | ' + faDigits(completed) + ' از ' + faDigits(ponds.length)}
                    size={wide ? 'desk' : 'lg'}
                    onPress={() => void submit()}
                  />
  </View>;
  const openDestination = (d: Destination) => {
    home();
    setDestination(d);
  };
  const tabs = showTabs && (
    <TabBar
      rail={medium}
      items={expertTabs}
      value={destination === 'today' || destination === 'plan' ? 'today' : destination === 'ponds' ? 'ponds' : destination === 'stock' ? 'stock' : 'account'}
      onChange={(key) => {
        openDestination(key);
      }}
    />
  );
  const subPage = !wide && !recordOpen && !['today', 'account', 'profile', 'notifications', 'notifySettings', 'plan', 'ponds', 'stock', 'settings', 'sync'].includes(destination);
  // ک۱-۶ note 1: on the phone «بیشتر، راهنما» opens the intro again.
  if (destination === 'guide' && !wide) return <Intro close={() => openDestination('account')} />;
  return (
    // The page arrives with a short fade once the farm plan is in, instead of popping over the empty frame.
    <Reveal offset={0} time={duration.base} style={{ flex: 1 }}>
    <AppShell bar={tabs} sidebar={<DesktopNav farm={farm.name} person={person} active={destination} open={openDestination} farms={onBack} />}>
      {missing ? <NotFoundPage onHome={missing} /> : <>
        <RouteTransition enterInitially={false} peers={wide ? DESK_PEERS : PHONE_PEERS} screen={
          destination !== 'today' ? destination : view.closing ? 'day-close' : view.meal != null
            ? 'meal-' + view.meal : reviewDialog ? 'entry' : page
        }>
        {view.closing && destination === 'today' ? <DayCloseScreen report={dayReport.report} error={dayReport.failure} busy={dayReport.busy} wide={wide}
          back={home} close={()=>void dayReport.close().then(done=>{if(done)home();})} refresh={dayReport.refresh} open={openMissing}/> : view.meal != null && destination==='today' && !closed ? (
            <MealRound key={context.day+':'+view.meal} user={user} farm={farm.id} context={context} initialPond={view.taskPond} number={view.meal} wide={wide}
              close={home} onSubmitted={meals.refresh}/>
        ) : destination !== 'today' ? (
          <Screen
            // Mahdi, 2026-12-09: a sub-page of «بیشتر» on the phone has the same top bar as every inner page (the round
            // back button and the centred title on one row), not a back button above a large title.
            top={subPage ? <TopBar title={destinationTitle[destination]} start={<BackButton label="بیشتر" onPress={() => openDestination('account')} />} /> : undefined}
            gradientHeight={wide ? 260 : 300}
            bottomSpace={bottomSpace}
            maxWidth={wide ? undefined : 560}
            contentStyle={{ paddingHorizontal: wide ? 32 : 16, paddingTop: wide ? 26 : 2 }}
          >
            {destination === 'stock' ? <Inventory farm={farm} user={user} wide={wide}/> : destination === 'ponds' ? (
              <PondDirectory notes={{authed,user,farm:farm.id,refresh:noteSaves}} biometry={{user,farm:farm.id,canRecord:!closed && !!dayReport.report,enqueue:dayReport.enqueue}} observe={closed || !dayReport.report ? undefined : (kind,pond)=>patch({observation:{kind,pond}})} recheck={closed || view.day ? undefined : setRecheckPond} context={context} round={round} wide={wide} selected={view.directoryPond}
                open={(directoryPond) => patch({ directoryPond })} reload={state.reload} />
            ) : (destination === 'records' && recordOpen) || destination === 'settings' || ['profile', 'notifications', 'notifySettings', 'plan'].includes(destination) || (destination === 'sync' && !wide) ? null : (
            // Phone: final UI .p-large (title, 2 to the grey line, 10 + 8 to the content); desktop keeps the 16 gap.
            <View style={{ gap: wide ? 16 : 2, marginBottom: wide ? 0 : 2 }}>
            {/* Mahdi, 2026-12-09: a desktop page opened from «حساب کاربری» has the shared back beside its title too. */}
            {wide && ['support', 'about', 'pondOrder'].includes(destination) ? (
              <PageHeader title={destinationTitle[destination]} back={{ label: 'حساب کاربری', onPress: () => openDestination('account') }} />
            ) : !subPage && <AzText variant={wide ? 'dTitle1' : 'largeTitle'} accessibilityRole="header" style={wide ? undefined : { letterSpacing: -0.2 }}>
              {!wide && destination === 'account' ? 'بیشتر' : destinationTitle[destination]}
            </AzText>}
            {['records','sync','settings','guide','alerts'].includes(destination) && <AzText variant="subhead" color="text2">{date + ' | ' + farm.name}</AzText>}
            </View>
            )}
            {destination === 'records' && <>
              <DailyRecords farm={farm.id} user={user} context={context} wide={wide} onDetailChange={setRecordOpen}/>
              {!round.submitted && !recordOpen && <Button kind="plain" label="بازبینی دور" onPress={()=>{home();setPage('review');}}/>}
            </>}
            {destination === 'sync' && (
              <SyncStatusPage user={user} farm={farm.id} context={context} wide={wide} label={pondLabel} revision={meals.finished.length}
                back={() => openDestination('account')}
                sendNow={sendAll}
                fix={(item) => {
                  const o = item.open;
                  if (!o) return;
                  if (o.kind === 'pond') {
                    openDestination('ponds');
                    patch({ directoryPond: o.pond });
                  } else if (o.kind === 'meal') {
                    openDestination('today');
                    patch({ meal: o.meal });
                  } else {
                    setDestination('today');
                    setEditing(o.pond);
                    setPage('entry');
                  }
                }} />
            )}
            {destination === 'settings' && <Thresholds farm={farm.id} farmName={farm.name} wide={wide} timeZone={context.timeZone}
              back={() => openDestination('account')} onSaved={state.reload} />}
            {destination === 'guide' && wide && (
              <Card title="ثبت اکسیژن و دمای صبح">
                <AzText>
                  از «امروز» دور را شروع کنید. برای هر استخر اکسیژن و دما را وارد کنید. برای تغییر ساعت روی
                  ساعت بزنید.
                </AzText>
                <AzText>
                  اگر اندازه‌گیری ممکن نیست، «اندازه‌گیری نشد» را بزنید و دلیل را انتخاب کنید. در پایان،
                  ردیف‌ها را بازبینی کنید و «ثبت دور» را بزنید.
                </AzText>
              </Card>
            )}
            {destination === 'account' && <AccountMenu person={person} role={farm.role} farm={farm} user={user}
              context={context} open={openDestination} chooseFarm={onBack} signOut={signOut} sendAll={sendAll} sidebar={wide}/>}
            {destination === 'profile' && <AccountProfile wide={wide} back={() => openDestination('account')} signOut={signOut} sendAll={sendAll}
              user={user} farm={farm.id} day={context.day}/>}
            {(destination === 'notifications' || (wide && destination === 'notifySettings')) && (
              <Notifications wide={wide} back={() => openDestination('account')} settings={() => openDestination('notifySettings')}
                open={(i) => openDestination(i.kind === 'alert' ? 'alerts' : 'today')} />
            )}
            {destination === 'notifySettings' && <NotificationSettings wide={wide} owner={farm.role === 'owner'} back={() => openDestination('notifications')} />}
            {destination === 'support' && <Support/>}
            {destination === 'plan' && <PlanPage farmId={farm.id} owner={farm.role === 'owner'} wide={wide} back={() => openDestination('today')} />}
            {destination === 'about' && <ListGroup><ListRow title="آبزیار" value={'نسخه '+appVersion}/></ListGroup>}
            {/* Mahdi, 2026-12-09: a farm with no pond says so instead of an empty page. */}
            {destination === 'pondOrder' && ((context.directory??ponds).length ? <ListGroup>{(context.directory??ponds).map((p,i)=><ListRow key={p.id}
              title={'استخر '+faDigits(p.label)} value={faDigits(i+1)} />)}</ListGroup>
              : <EmptyState icon={WavesIcon} title="هنوز استخری نیست">صاحب مزرعه استخرها را در «مزرعه و استخرها» می‌افزاید. ترتیبشان اینجا دیده می‌شود.</EmptyState>)}
            {destination === 'alerts' && (
              <Card title="هشدارهای دور صبح">
                {ponds.some((p) => round.rows[p.id]?.critical) ? (
                  ponds
                    .filter((p) => round.rows[p.id]?.critical)
                    .map((p) => (
                      <ListRow
                        key={p.id}
                        title={'اکسیژن استخر ' + faDigits(p.label) + ' بحرانی است'}
                        subtitle={rowSummary(round.rows[p.id])}
                      />
                    ))
                ) : (
                  <AzText color="text2">برای دور صبح این دستگاه هشدار اکسیژن ثبت نشده است.</AzText>
                )}
              </Card>
            )}
          </Screen>
        ) : (
          <Screen
            top={header}
            bottomSpace={bottomSpace}
            footer={
              !wide && page === 'review' && !round.submitted ? reviewFooter : !wide && !(medium && liveCommit) && entryPhone && pond && entryButton(false)
            }
            gradientHeight={wide ? 260 : 300}
            maxWidth={wide || (medium && entryPhone && liveCommit) ? undefined : 560}
            contentStyle={{
              flexGrow: 1,
              // Board ک۲-۹ packs the review page at 12.
              gap: wide ? 20 : page === 'review' ? 12 : 16,
              paddingHorizontal: wide ? 32 : 16,
              paddingTop: wide ? 26 : 8,
            }}
          >
            {wide && !entryPhone && (
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: 16,
                }}
              >
                <View style={{ gap: 4 }}>
                  <AzText variant="dTitle1" accessibilityRole="header">
                    {page === 'entry' ? 'دور ' + roundTitle : title}
                  </AzText>
                  <AzText variant="subhead" color="text2" style={{fontSize:14,lineHeight:24}}>
                    {/* ک۲-۱۴: the round page counts its ponds; today names the farm (پ-۷). */}
                    {date} | {page === 'entry' ? faDigits(ponds.length) + ' استخر' : farm.name}
                  </AzText>
                </View>
                {page === 'today' && status}
              </View>
            )}
            {page === 'today' && <SystemBanners />}
            {!state.connected && page !== 'today' && (wide && page === 'entry' ? (
              // ک۸-۴: the web keeps no queue; it says where the draft stays and offers a retry.
              <Banner kind="warn" title="اتصال قطع شد"
                actions={<Button kind="secondary" size="sm" label="دوباره امتحان کنید" onPress={() => {
                  if (Platform.OS !== 'web' || navigator.onLine) state.reload();
                }} />}>
                عددهای واردشده در همین مرورگر نگه داشته شده‌اند. با برگشت اتصال، «بازبینی و ثبت دور» دوباره فعال می‌شود.
              </Banner>
            ) : <InlineWarning>{syncText}</InlineWarning>)}
            {(page !== 'entry' || state.errorKind !== 'storage') && error}
            {state.errorKind === 'conflict' && (
              <Button
                kind="plain"
                size="sm"
                label="بازخوانی آخرین نسخه"
                onPress={() => {
                  resetForm((n) => n + 1);
                  state.reload();
                }}
              />
            )}
            {page === 'today' && state.otherDays.length > 0 && (
              <ListGroup>
                {Array.from(new Set([state.today, ...state.otherDays]))
                  .filter((d) => d !== context.day)
                  .map((d) => (
                    <ListRow
                      key={d}
                      title={
                        'دور ' +
                        new Intl.DateTimeFormat('fa-IR', {
                          month: 'long',
                          day: 'numeric',
                          timeZone: 'UTC',
                        }).format(new Date(d + 'T12:00:00Z'))
                      }
                      onPress={() => {
                        home();
                        patch({ day: d === state.today ? null : d });
                      }}
                    />
                  ))}
              </ListGroup>
            )}
            {page === 'today' && !closed && (
              <>
                {!wide && status}
                {!!mealFailure && <InlineWarning kind="crit">{mealFailure}</InlineWarning>}
                {context.planReady && <AdvisorEntry wide={wide} ready plan={() => openDestination('plan')} />}
                {!view.day && slotPending && <PageSkeleton wide={wide} label="در حال دریافت اطلاعات استخرها…" />}
                {!view.day && !slotPending && (
                  <PondList context={context} round={round} slotLabel={slotLabel} sent={sentMeals} open={(p) => patch({ closing: false, destination: 'today', page: 'entry', editing: p.id, taskPond: p.id,
                    slot: slotNow(context) })} />
                )}
                {alerts.map((n) => {
                  const last = n.rechecks?.at(-1);
                  const label = faDigits(pondLabel(n.pondId));
                  const oxygen = (v: number) => formatNumber(v, { decimals: 1 });
                  return (
                    <Banner
                      key={n.pondId}
                      kind="crit"
                      title={n.actionAt ? 'استخر ' + label + ': اکسیژن هنوز زیر حد هشدار ' + oxygen(n.threshold) : 'استخر ' + label + ': اکسیژن ' + oxygen(n.oxygen) + '، بحرانی'}
                      actions={n.actionAt
                        ? <Button kind="plain" size="sm" label="اندازه‌گیری دوباره" onPress={() => setRecheckPond(n.pondId)} />
                        : <Button kind="plain" size="sm" label="هواده روشن شد" onPress={() => aeratorOn(n.pondId)} />}
                    >
                      {n.actionAt
                        ? 'هواده روشن شد ' + clockOf(n.actionAt) + (last ? ' | دوباره ' + oxygen(last.oxygen) + ' ' + clockOf(last.at) : ' | دوباره ' + clockOf(nextRecheck(n)))
                        : 'اقدام هنوز ثبت نشده'}
                    </Banner>
                  );
                })}
                {round.submitted && doneMeals.length === 0 && !liveCommit && <Banner kind="ok" title={'دور صبح ثبت شد' + (round.submittedAt ? '، ' + new Intl.DateTimeFormat('fa-IR',{hour:'numeric',minute:'2-digit',hourCycle:'h23',timeZone:context.timeZone}).format(new Date(round.submittedAt)) : '')}
                  actions={<Button kind="plain" label="مشاهده دور" size="sm" onPress={()=>setPage('review')}/>}>{count + ' | قفل شد'}</Banner>}
                {/* Mahdi 2026-12-09: with every pond entered on its own page, the next-task card and «بقیه کارهای امروز» go. */}
                {!liveCommit && (<View
                  style={{
                    flexDirection: wide ? 'row' : 'column',
                    // Side by side only while both keep a readable width; narrower, the lists drop under the card.
                    flexWrap: wide ? 'wrap' : 'nowrap',
                    // Side-by-side cards share one height. On the desktop the next task carries a glance at every
                    // pond for that task, which fills its height with something to read instead of empty space.
                    alignItems: 'stretch',
                    gap: 16,
                  }}
                >
                  <Card
                    variant="hero"
                    gap={wide ? 16 : 10}
                    style={wide ? { flexGrow: 1.5, flexShrink: 1, flexBasis: 520, paddingHorizontal: 20, paddingVertical: 18, borderRadius: 20 } : undefined}
                  >
                    <View style={wide ? { flexDirection: 'row', alignItems: 'flex-start', gap: 16 } : { gap: 10 }}>
                    <View style={{ flex: wide ? 1 : undefined, gap: wide ? 6 : 10 }}>
                    <AzText variant="caption" color="text3" weight={400}>
                      {nextTask ? 'کار بعدی' : resume ? 'ادامه دور' : anyDraft ? 'دور صبح' : 'کار بعدی'}
                    </AzText>
                    <AzText variant={wide ? 'dTitle2' : 'title3'} style={wide?{lineHeight:30}:undefined}>{nextTask?.title ?? 'اکسیژن و دمای صبح'}</AzText>
                    {resume && (
                      <Progress
                        label={faDigits(completed) + ' از ' + faDigits(ponds.length) + ' وارد شد'}
                        value={completed / ponds.length}
                      />
                    )}
                    <AzText variant="footnote" color="text2">
                      {nextTask ? faDigits(ponds.length) + ' استخر' + (nextTask.time ? ' | از ' + faDigits(nextTask.time.replace(/^0/, '')) : '') +
                        (yesterdayKg > 0 ? ' | دیروز ' + formatNumber(yesterdayKg) + ' کیلوگرم' : '') : resume
                        ? 'ادامه از استخر ' +
                          faDigits(resumePond.label) +
                          (state.unsaved[resumePond.id] || round.scratch[resumePond.id]
                            ? ' | نیمه‌کاره'
                            : '')
                        : ponds.length
                          ? anyDraft
                            ? count
                            : faDigits(ponds.length) +
                              ' استخر' +
                              (morningTime ? ' | از ' + faDigits(morningTime.replace(/^0/, '')) : '') +
                              (wide ? ' | جدول ورود برای همه استخرها' : '')
                          : 'استخری با دوره فعال وجود ندارد.'}
                    </AzText>
                    </View>
                    {ponds.length > 0 && (!round.submitted || !!nextTask) && (
                      <Button
                        label={
                          nextTask ? 'شروع' : round.submitted || completed === ponds.length
                            ? 'مشاهده دور'
                            : anyDraft
                              ? 'ادامه'
                              : 'شروع'
                        }
                        size={wide ? 'desk' : 'md'}
                        full={!wide}
                        style={wide ? { minWidth: 120 } : undefined}
                        onPress={() => {
                          if (nextTask) {openTask(nextTask.title);return;}
                          if (resume) focusPond(resumePond.id);
                          setPage(round.submitted || completed === ponds.length ? 'review' : 'entry');
                        }}
                      />
                    )}
                    </View>
                    {wide && ponds.length > 0 && <PondGlance />}
                  </Card>
                  <View style={wide ? { flexGrow: 1, flexShrink: 1, flexBasis: 320, gap: 16 } : { gap: 16 }}>
                  {round.submitted && doneMeals.length > 0 && (() => {
                    const rows = ponds.map((p) => round.rows[p.id]).filter(Boolean);
                    const critical = rows.filter((r) => r!.critical);
                    const unacted = critical.some((r) => !r!.action);
                    return (
                      <View style={{ gap: 16, flex: wide ? 1 : undefined }}>
                        <SectionHeader title="انجام شده" />
                        <ListGroup>
                          <ListRow
                            title="اکسیژن و دمای صبح"
                            icon={CheckIcon}
                            subtitle={count.replace(' استخر', '') + (critical.length ? ' | ' + faDigits(critical.length) + ' بحرانی' + (unacted ? '، اقدام ثبت نشده' : '') : '')}
                            value={round.submittedAt ? clockOf(round.submittedAt) : undefined}
                            onPress={() => setPage('review')}
                          />
                          {doneMeals.map((n) => {
                            const fed = mealsOn(context.day, n);
                            const held = ponds.filter((p) => fed.some((m) => m.cycleId === p.cycleId && m.skipReason));
                            const last = fed.reduce<string | null>((at, m) => (!at || m.occurredAt > at ? m.occurredAt : at), null);
                            const reached = fed.length ? new Set(fed.map((m) => m.cycleId)).size : ponds.length;
                            return (
                              <ListRow
                                key={n}
                                title={'وعده ' + faDigits(n)}
                                icon={CheckIcon}
                                subtitle={faDigits(reached) + ' از ' + faDigits(ponds.length) +
                                  (held.length ? ' | استخر ' + held.map((p) => faDigits(p.label)).join('، ') + ' نگه داشته شد' : '')}
                                value={last ? clockOf(last) : undefined}
                                onPress={() => patch({ meal: n, destination: 'today', page: 'today' })}
                              />
                            );
                          })}
                        </ListGroup>
                      </View>
                    );
                  })()}
                  {laterTasks.length || alerts.some((n) => n.actionAt) ? (
                    <TaskPanel
                      style={
                        wide
                          ? {
                              flex: 1,
                              paddingHorizontal: 18,
                              paddingVertical: 16,
                              borderRadius: 20,
                              gap: 12,
                            }
                          : { gap: 8 }
                      }
                    >
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between',paddingHorizontal:wide?0:16 }}>
                        <AzText variant={wide ? 'dTable' : 'footnote'} color={wide?'text2':'text3'} weight={wide?400:600} style={wide ? { lineHeight: 24 } : undefined}>
                          بقیه کارهای امروز
                        </AzText>
                        {!wide && (
                          <AzText variant="footnote" weight={500} color="accentText">
                            به ترتیب ساعت
                          </AzText>
                        )}
                      </View>
                      <ListGroup>
                        {alerts.filter((n) => n.actionAt).map((n) => (
                          <ListRow
                            key={'recheck' + n.pondId}
                            title="اندازه‌گیری دوباره"
                            subtitle={pondTitle(pondLabel(n.pondId))}
                            value={clockOf(nextRecheck(n))}
                            onPress={() => setRecheckPond(n.pondId)}
                          />
                        ))}
                        {scheduled.filter(s => s !== nextTask).map(s => {
                          const opensTask = !view.day && (mealNumber(s.title) || s.title === 'اکسیژن و دمای عصر' || s.title=== 'تلفات');
                          return (
                            <ListRow
                              key={s.title}
                              title={s.title}
                              value={s.time ? faDigits(s.time.replace(/^0/, '')) : 'هر وقت'}
                              end={opensTask ? undefined : <View style={{ width: 16 }} />}
                              onPress={opensTask ? () => openTask(s.title) : undefined}
                            />
                          );
                        })}
                      </ListGroup>
                    </TaskPanel>
                  ) : (
                    <AzText variant="footnote" color="text2">
                      برنامه دیگری برای امروز ثبت نشده است.
                    </AzText>
                  )}
                  </View>
                </View>)}
              </>
            )}
            {page === 'today' && !view.day && (dayReport.report?.closure
              ? <ClosedDay report={dayReport.report}/>
              // پ-۱ note 5: a secondary 44 pt button at the foot of the page, after a flexible spacer.
              : <>{!wide && <View style={{ flexGrow: 1 }} />}<Button kind="secondary" size={wide?'desk':'md'} full={!wide} label="پایان ثبت امروز" onPress={()=>{dayReport.refresh();patch({closing:true});}}/></>)}
            {(page === 'entry' || reviewDialog) && pond && (
              <>
                {(wide || medium) && liveCommit && (
                  // The pond page's own desktop header (پ-۸): back, the pond as the page title, the day under it.
                  <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
                    <BackButton label="امروز" onPress={home} />
                    <View style={{ flex: 1, minWidth: 240, gap: 4 }}>
                      <AzText variant="dTitle1" accessibilityRole="header">{pondTitle(pond.label)}</AzText>
                      <AzText variant="subhead" color="text2" style={{ fontSize: 14, lineHeight: 24 }}>{date + ' | ' + farm.name}</AzText>
                    </View>
                    <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', paddingTop: 4 }}>
                      {entryButton(true)}
                    </View>
                  </View>
                )}
                {!entryWide && !liveCommit && (
                  <Progress
                    label={
                      (editing ? '' : roundTitle + ' | ') +
                      faDigits(completed) +
                      ' از ' +
                      faDigits(ponds.length) +
                      ' وارد شد'
                    }
                    value={completed / ponds.length}
                  />
                )}
                {!entryWide && (
                  <Sheet
                    title="استخرهای این دور"
                    cancelLabel={null}
                    height={700}
                    visible={showPonds}
                    onClose={() => setShowPonds(false)}
                    doneLabel="بستن"
                    onDone={() => setShowPonds(false)}
                  >
                    {pondList()}
                    <Button
                      kind={remaining.length ? 'plain' : 'primary'}
                      full
                      label="بازبینی و ثبت دور"
                      onPress={() => {
                        setShowPonds(false);
                        setEditing(null);
                        setPage('review');
                      }}
                    />
                  </Sheet>
                )}
                <View
                  style={
                    entryWide
                      ? {
                          borderRadius: 18,
                          overflow: Platform.OS === 'web' ? 'visible' : 'hidden',
                          backgroundColor: c.surface,
                        }
                      : { flexGrow: 1 }
                  }
                >
                  {entryWide && (
                    <View
                      nativeID="expert-round-table-header"
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 12,
                        borderTopLeftRadius: 18,
                        borderTopRightRadius: 18,
                        backgroundColor: c.surface,
                        paddingVertical: 11,
                        paddingHorizontal: 16,
                        borderBottomWidth: 1,
                        borderColor: c.border,
                      }}
                    >
                      {(
                        [
                          ['pond', 'استخر'],
                          ['oxygen', 'اکسیژن (میلی‌گرم در لیتر)'],
                          ['temp', 'دما (سانتی‌گراد)'],
                          ['time', 'ساعت'],
                          ['status', 'وضعیت'],
                          ['actions', ''],
                        ] as const
                      ).map(([key, text]) => (
                        <AzText
                          key={key}
                          variant="footnote"
                          weight={600}
                          color="text3"
                          style={roundColumns[key]}
                        >
                          {text}
                        </AzText>
                      ))}
                    </View>
                  )}
                  {ponds.map((p) => {
                    const row = round.rows[p.id];
                    const visible = (entryWide && !round.submitted) || p.id === pond.id;
                    if (!visible) return null;
                    return (
                      <PondEntry
                        saveRef={!entryWide ? saveEntry : undefined}
                        onSaveBlocked={!entryWide ? setSaveBlocked : undefined}
                        key={p.id + ':' + state.loaded?.context.slot + ':' + formReset}
                        pond={p}
                        context={context}
                        wide={entryWide}
                        active={p.id === (desktopFocus ?? pond.id)}
                        allowShortcut={!reviewDialog && !alertPond && !round.submitted && !showPonds && !confirmPartial}
                        select={(field) => {
                          focusPond(p.id);
                          if (field) setDesktopField(field);
                        }}
                        initial={state.unsaved[p.id] ?? round.scratch[p.id]}
                        registerOxygen={
                          entryWide
                            ? (node) => {
                                if (node) oxygenInputs.current.set(p.id, node);
                                else oxygenInputs.current.delete(p.id);
                              }
                            : undefined
                        }
                        storageFailed={state.errorKind === 'storage' ? state.error : undefined}
                        saved={row}
                        savedRevision={savedRow?.pond === p.id ? savedRow.revision : 0}
                        skipOpen={skipPond === p.id}
                        openSkip={liveCommit ? () => { Keyboard.dismiss(); setSkipPond(p.id); } : undefined}
                        slotSwitch={!entryWide && liveCommit ? (
                          <View style={{ flexDirection: 'row', gap: 8 }}>
                            <Chip label="صبح" accessibilityLabel="اکسیژن و دمای صبح" selected={view.slot !== 'evening'} onPress={() => patch({ slot: 'morning' })} />
                            <Chip label="عصر" accessibilityLabel="اکسیژن و دمای عصر" selected={view.slot === 'evening'} onPress={() => patch({ slot: 'evening' })} />
                          </View>
                        ) : undefined}
                        timeOpen={view.timePond === p.id}
                        setTimeOpen={(open) => patch({ timePond: open ? p.id : null })}
                        closeSkip={() => setSkipPond(null)}
                        choosePond={openPonds}
                        onCritical={(form, threshold, resumeSave) =>
                          change((base) => {
                            if (
                              base.pendingCritical ||
                              (base.submitted && base.rows[p.id]?.receipt?.status !== 'rejected' && (base.rows[p.id] || base.day !== state.today))
                            )
                              return base;
                            const notice = openNotice(base, { id: newId(), pondId: p.id, oxygen: reading(form.oxygen), threshold,
                              occurredAt: measuredAt(context.day, form.time, context.timeZone)! });
                            return {
                              ...notice,
                              current: p.id,
                              pendingCritical: { pondId: p.id, form, threshold, resumeSave },
                            };
                          })
                        }
                        onDraft={(form) => {
                          if (!row) state.saveScratch(p.id, form);
                        }}
                        onSave={async (value) => {
                          await save(p, value);
                          if (entryWide && !editing) {
                            const next = nextPond(ponds, { ...round.rows, [p.id]: value }, p.id);
                            if (next) oxygenInputs.current.get(next)?.focus();
                          }
                        }}
                        extras={liveCommit}
                        meals={liveCommit ? pondMeals(context, p, sentMeals) : undefined}
                        desk={(wide || medium) && liveCommit}
                        locked={liveCommit && !!row?.op && row.receipt?.status !== 'rejected'}
                        confirmCommit={askCommit}
                        onNeverAsk={() => {
                          setAskCommit(false);
                          void writeStore('commit-confirm-off:' + user, true).catch(() => {});
                        }}
                        onMeals={async (m) => {
                          await sendMeals(p, m);
                        }}
                        onCancel={() => {
                          setEditing(null);
                          resetForm((n) => n + 1);
                          setPage('review');
                        }}
                      />
                    );
                  })}
                </View>
                                {entryWide && state.connected && (
                  <View style={{ flexDirection: 'row', gap: 24, alignItems: 'center', flexWrap: 'wrap',
                    backgroundColor: c.fill1, borderRadius: 16, padding: 16 }}>
                    <AzText variant="headline">{'خانهٔ انتخاب‌شده: ' + (desktopField === 'oxygen' ? 'اکسیژن' : desktopField === 'temp' ? 'دما' : 'ساعت') + ' استخر ' + faDigits(pond.label)}</AzText>
                    <AzText variant="footnote" color="text2">{desktopField === 'time' ? 'ساعت اندازه‌گیری | ۲۴ ساعته' :
                      (pond.previous?.[desktopField] != null
                        ? 'قبلی: ' + formatNumber(pond.previous[desktopField]!, { decimals: 1 }) +
                          previousWhen(pond.previous, desktopField)
                        : 'قبلی ندارد') +
                      (desktopField === 'oxygen' ? ((pond.threshold ?? context.threshold) != null ? ' | هشدار زیر ' + formatNumber((pond.threshold ?? context.threshold)!, { decimals: 1 }) : '') + ' | ناممکن زیر ۰ و بالای ۲۰' : ' | عادی ۲۰ تا ۳۵ | ناممکن زیر ۵ و بالای ۴۵')}</AzText>
                  </View>
                )}
                {entryWide && (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                    <Button
                      label="بازبینی و ثبت دور"
                      size="desk"
                      disabled={!state.connected}
                      onPress={() => {
                        setEditing(null);
                        setPage('review');
                      }}
                    />
                    <AzText variant="footnote" color="text2">
                      {state.connected
                        ? faDigits(completed) + ' استخر وارد شده، ' + faDigits(remaining.length) + ' مانده. پیش از ثبت، بازبینی همه ردیف‌ها باز می‌شود.'
                        : 'بدون اینترنت از مرورگر ثبت نمی‌شود. اگر در مزرعه‌اید، با برنامهٔ گوشی ادامه دهید.'}
                    </AzText>
                  </View>
                )}
                {entryWide && !state.connected && <PhoneCard phone={context.phone} context={context} />}
              </>
            )}
            {page === 'review' && (
              <ReviewFrame dialog={reviewDialog} title={'بازبینی دور ' + slotLabel} onClose={() => setPage('entry')}>
                {!round.submitted && (
                  <Banner title="آخرین فرصت اصلاح">
                    عددها را یک بار نگاه کنید. بعد از ثبت، فقط صاحب مزرعه می‌تواند اصلاح کند.
                  </Banner>
                )}
                <AzText variant="caption" weight={400} color="text3">
                  اکسیژن: میلی‌گرم در لیتر | دما: درجه سانتی‌گراد
                </AzText>
                {round.submitted && rejected > 0 && <Banner kind="warn" title={faDigits(Object.values(round.rows).filter(r => r.receipt?.status === 'applied').length) + ' ثبت رسید، ' + faDigits(rejected) + ' ثبت پذیرفته نشد'}>
                  برای اصلاح، ردیف پذیرفته‌نشده را انتخاب کنید.
                </Banner>}
                <RoundReview
                  ponds={ponds}
                  round={round}
                  epoch={loaded.liveEpoch}
                  timeZone={context.timeZone}
                  onSelect={select}
                  allowLate={round.day === state.today}
                />
                {!round.submitted && (
                  <AzText variant="footnote" color="text2">
                    برای اصلاح، ردیف را لمس کنید.
                  </AzText>
                )}
                {wide && !round.submitted && reviewFooter}
                {round.submitted && ponds.filter(p => round.rows[p.id]?.receipt?.status === 'rejected').map(p => (
                  <View key={p.id} style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                    <Button label={'اصلاح استخر ' + faDigits(p.label)} onPress={() => select(p)} />
                    <Button kind="secondary" label={'کنار گذاشتن عدد استخر ' + faDigits(p.label)} onPress={() => setDiscard(p.id)} />
                  </View>
                ))}
                <AlertDialog visible={!!discard && round.rows[discard]?.receipt?.status === 'rejected'} title="این عدد کنار گذاشته شود؟"
                  message="این استخر در دور «مانده» شمرده می‌شود و دلیل رد در سابقه می‌ماند."
                  onDismiss={() => setDiscard(null)}
                  actions={[{label:'برگشت', onPress:() => setDiscard(null)}, {label:'کنار گذاشتن', style:'destructive', onPress:() => {
                    if (!discard) return;
                    const id = discard;
                    void change(base => {
                      const previous = base.rows[id];
                      if (previous?.receipt?.status !== 'rejected') return base;
                      const rows = { ...base.rows };
                      delete rows[id];
                      return { ...updateNotice(base, id, {closedAt: new Date().toISOString()}), rows,
                        rejectedHistory: [...(base.rejectedHistory ?? []), {pondId: id, row:previous}] };
                    }).then(() => setDiscard(null)).catch(() => {});
                  }}]} />
                <AlertDialog
                  visible={confirmPartial && !round.submitted && remaining.length > 0}
                  title={faDigits(remaining.length) + ' استخر مانده است'}
                  message={
                    (remaining.length === 1 ? 'استخر ' : 'استخرهای ') +
                    remaining.map((p) => faDigits(p.label)).join('، ') +
                    (remaining.length === 1 ? ' هنوز نه عدد دارد و نه دلیل.' : ' هنوز نه عدد دارند و نه دلیل.') +
                    ' بعد از ثبت دور، ثبت جداگانه فقط تا پایان ثبت امروز امکان دارد.'
                  }
                  onDismiss={() => setConfirmPartial(false)}
                  actions={[
                    {
                      label: 'برگرد و وارد کن',
                      style: 'primary',
                      onPress: () => {
                        setConfirmPartial(false);
                        if (remaining[0]) select(remaining[0]);
                      },
                    },
                    { label: 'همین‌طور ثبت کن', onPress: () => void submit() },
                  ]}
                />
                {waiting > 0 && (
                  <Button
                    label="تلاش دوباره برای ارسال"
                    loading={state.busy}
                    onPress={() => void state.send()}
                  />
                )}
              </ReviewFrame>
            )}
          </Screen>
        )}
        </RouteTransition>
      {recheckNotice && (
        <RecheckForm
          notice={recheckNotice}
          pond={pondLabel(recheckNotice.pondId)}
          day={context.day}
          timeZone={context.timeZone}
          onSave={async (at, oxygen) => {
            await change((base) => addRecheck(base, recheckNotice.pondId, at, oxygen));
            signalFeedback('pondSaved');
          }}
          onClose={() => setRecheckPond(null)}
        />
      )}
      {view.observation?.kind === 'note' && observation && dayReport.report && !closed && <PondNote key={'note'+observation.id} pond={observation} user={user} farm={farm.id} day={dayReport.report.day} timeZone={dayReport.report.timeZone} onSave={dayReport.enqueue} onClose={()=>{patch({observation:null});setNoteSaves(n=>n+1);}}/>}
      {view.observation && view.observation.kind !== 'note' && observation && dayReport.report && !closed && <PondObservation key={view.observation.kind+observation.id} kind={view.observation.kind} pond={observation} report={dayReport.report} onSave={dayReport.enqueue} onClose={()=>patch({observation:null})}/>}
      {desktopAlert}
          </>}
    </AppShell>
    </Reveal>
  );
}
