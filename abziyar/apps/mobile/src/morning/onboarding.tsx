import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, View } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { BellRingingIcon } from '@abziyar/ui';
import { AzText, Banner, Button, GlassButton, ListGroup, ListRow, Progress, Screen, TopBar, useAz } from '@abziyar/ui';
import { useSession } from '@/auth/session';
import { Logo } from '@/components/logo';
import { ApiError } from '@/utils/api';
import { read, write } from './storage';
import type { Context } from './model';

/**
 * The expert's first open of a farm on a phone (ک۱-۵ to ک۱-۷): download what offline work needs, a three-page intro,
 * then the reason for notifications before the system's own question. The web works online only and skips all three.
 */
const HISTORY_DAYS = 14;
type Step = 'prepare' | 'intro' | 'notify';
const keyOf = {
  prepared: (user: string, farm: string) => 'onboarding:prepared:' + user + ':' + farm,
  intro: (user: string) => 'onboarding:intro:' + user,
  notify: (user: string) => 'onboarding:notify:' + user,
};

export function useOnboarding(user: string, farm: string) {
  const [steps, setSteps] = useState<Step[] | null>(Platform.OS === 'web' ? [] : null);
  useEffect(() => {
    if (Platform.OS === 'web') return;
    let alive = true;
    void (async () => {
      const prepared = await read<{ done: number; total: number }>(keyOf.prepared(user, farm));
      const intro = await read<boolean>(keyOf.intro(user));
      const notify = await read<string>(keyOf.notify(user));
      const next: Step[] = [];
      if (!prepared || prepared.done < prepared.total) next.push('prepare');
      if (!intro) next.push('intro');
      if (!notify) next.push('notify');
      if (alive) setSteps(next);
    })().catch(() => alive && setSteps([]));
    return () => {
      alive = false;
    };
  }, [user, farm]);
  const finish = useCallback((step: Step) => setSteps((s) => (s ? s.filter((x) => x !== step) : s)), []);
  return { step: steps?.[0] ?? null, loading: steps === null, finish };
}

export function Onboarding({
  step,
  user,
  farm,
  farmName,
  finish,
}: {
  step: Step;
  user: string;
  farm: string;
  farmName: string;
  finish: (step: Step) => void;
}) {
  if (step === 'prepare') return <Prepare user={user} farm={farm} farmName={farmName} done={() => finish('prepare')} />;
  if (step === 'intro')
    return <Intro close={() => {
      void write(keyOf.intro(user), true);
      finish('intro');
    }} />;
  return <Notify user={user} done={() => finish('notify')} />;
}

/** ک۱-۵: the one step that needs the internet. Each part is kept as it lands, so «دوباره» continues instead of starting over. */
function Prepare({ user, farm, farmName, done }: { user: string; farm: string; farmName: string; done: () => void }) {
  const { authed } = useSession();
  const [progress, setProgress] = useState(0);
  const [offline, setOffline] = useState<'net' | 'server' | null>(null);
  const [attempt, retry] = useState(0);
  const running = useRef(false);
  // The run outlives a re-render: a parent render that hands over a new «done» must not stop it half way.
  const finish = useRef(done);
  finish.current = done;
  const mounted = useRef(true);
  useEffect(() => () => void (mounted.current = false), []);
  useEffect(() => {
    if (running.current) return;
    running.current = true;
    const alive = () => mounted.current;
    void (async () => {
      const key = keyOf.prepared(user, farm);
      const saved = await read<{ done: number; total: number; day?: string }>(key);
      const scope = 'round:' + user + ':' + farm;
      let day = saved?.day;
      // Two plans (morning and evening, with ponds, cycles and thresholds), then the last 14 days of records.
      const total = 2 + HISTORY_DAYS;
      let doneCount = saved?.done ?? 0;
      setProgress(doneCount / total);
      try {
        while (doneCount < total) {
          if (doneCount === 0) {
            const context = await authed<Context>('/me/farms/' + farm + '/morning');
            day = context.day;
            await write(scope + ':context', { ...context, slot: 'morning' });
          } else if (doneCount === 1) {
            const context = await authed<Context>('/me/farms/' + farm + '/morning?slot=evening');
            await write(scope + ':evening:context', { ...context, slot: 'evening' });
          } else {
            const date = new Date(Date.parse(day + 'T12:00:00Z') - (doneCount - 2) * 86_400_000).toISOString().slice(0, 10);
            try {
              await write('day-report:' + user + ':' + farm + ':' + date, await authed('/me/farms/' + farm + '/days/' + date));
            } catch (e) {
              // A day before the farm or the person joined has no report; it is skipped, not retried.
              if (!(e instanceof ApiError && e.status >= 400 && e.status < 500)) throw e;
            }
          }
          doneCount++;
          await write(key, { done: doneCount, total, day });
          if (!alive()) return;
          setProgress(doneCount / total);
        }
        if (alive()) finish.current();
      } catch (e) {
        if (alive()) setOffline(e instanceof ApiError && e.status === 0 ? 'net' : 'server');
      } finally {
        running.current = false;
      }
    })();
  }, [authed, user, farm, attempt]);
  return (
    <Screen maxWidth={560} contentStyle={{ paddingHorizontal: 16, gap: 16, flexGrow: 1 }}>
      <View style={{ height: 120 }} />
      <Logo size={72} />
      <AzText variant="title2" align="center">{'آماده‌سازی ' + farmName}</AzText>
      <Progress value={progress} label="استخرها، دوره‌ها و ثبت‌های ۱۴ روز گذشته" />
      <AzText variant="subhead" color="text2" align="center">بعد از این، اپ بدون اینترنت هم کار می‌کند.</AzText>
      <View style={{ flexGrow: 1 }} />
      {offline && (
        // ui-rules-allow: the first download is a two-line notice (what happened, and that it resumes), a Banner by design.
        <Banner kind="warn" title={offline === 'net' ? 'اینترنت قطع شد' : 'دریافت کامل نشد'}
          actions={<Button kind="secondary" size="sm" label="دوباره" onPress={() => {
            setOffline(null);
            retry((n) => n + 1);
          }} />}>
          دریافت از همان‌جا ادامه پیدا می‌کند.
        </Banner>
      )}
    </Screen>
  );
}

const pages = [
  { title: 'یک کار، همه استخرها', text: 'اکسیژن صبح را پشت سر هم برای همه استخرها ثبت کنید، همان ترتیبی که راه می‌روید.' },
  { title: 'بی‌اینترنت هم ذخیره می‌شود', text: 'هر ثبت روی گوشی می‌ماند و «در صف ارسال» یعنی با برگشت اینترنت خودش فرستاده می‌شود.' },
  { title: 'پیش از ثبت، یک بار ببینید', text: 'پیش از ثبت عددها را بازبینی کنید؛ بعد از ثبت فقط صاحب مزرعه اصلاح می‌کند.' },
];

/** ک۱-۶: three pages, one sentence each. «بعداً» closes it any time; «بیشتر، راهنما» opens it again. */
export function Intro({ close }: { close: () => void }) {
  const [page, setPage] = useState(0);
  const last = page === pages.length - 1;
  return (
    <Screen
      maxWidth={560}
      top={<TopBar end={<GlassButton label="بعداً" showLabel onPress={close} />} />}
      contentStyle={{ paddingHorizontal: 16, gap: 16, flexGrow: 1 }}
      footer={
        <View style={{ gap: 16 }}>
          <Dots count={pages.length} on={page} />
          <Button label={last ? 'شروع کار' : 'بعدی'} size="lg" full onPress={() => (last ? close() : setPage(page + 1))} />
        </View>
      }
    >
      <View style={{ height: 16 }} />
      <Illustration page={page} />
      <AzText variant="title2" align="center">{pages[page]!.title}</AzText>
      <AzText variant="subhead" color="text2" align="center">{pages[page]!.text}</AzText>
    </Screen>
  );
}

function Dots({ count, on }: { count: number; on: number }) {
  const { c } = useAz();
  return (
    <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'center' }} accessibilityLabel={'صفحه ' + (on + 1) + ' از ' + count}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={{ width: i === on ? 22 : 8, height: 8, borderRadius: 4, backgroundColor: i === on ? c.primary : c.fill2 }} />
      ))}
    </View>
  );
}

function Illustration({ page }: { page: number }) {
  const { c, shadow } = useAz();
  const tile = (x: number, y: number) => (
    <>
      <Rect x={x} y={y} width={74} height={56} rx={14} fill="url(#w)" stroke={c.surface} strokeWidth={3} />
      <Path d={`M${x + 14} ${y + 30} q8 -6 16 0 t16 0 t16 0`} fill="none" stroke="rgba(255,255,255,.55)" strokeWidth={2} strokeLinecap="round" />
    </>
  );
  const check = (x: number, y: number) => (
    <>
      <Circle cx={x} cy={y} r={11} fill={c.okSolid} />
      <Path d={`M${x - 6} ${y} l4 4 l8 -8`} stroke="#fff" strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
  return (
    <View style={{ height: 300, padding: 18, borderRadius: 24, backgroundColor: c.surface, boxShadow: shadow['1'] }}>
      <Svg viewBox="0 0 400 210" width="100%" height="100%">
        <Defs>
          <LinearGradient id="w" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#3FCBEB" />
            <Stop offset="1" stopColor="#0589AA" />
          </LinearGradient>
        </Defs>
        {page === 0 && (
          <>
            <Circle cx={340} cy={52} r={22} fill="#F5A524" />
            <Circle cx={340} cy={52} r={34} fill="#F5A524" opacity={0.18} />
            {tile(28, 40)}{check(90, 44)}
            {tile(118, 40)}{check(180, 44)}
            {tile(208, 40)}
            <Circle cx={270} cy={44} r={11} fill={c.critSolid} />
            <Path d="M270 38 v7 M270 50 v.5" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" />
            {tile(28, 120)}{tile(118, 120)}{tile(208, 120)}{tile(298, 120)}
            <Path d="M65 68 H155 H245 V120 M245 148 H155 H65" fill="none" stroke={c.accentText} strokeWidth={2.5} strokeDasharray="2 7" strokeLinecap="round" />
            <Circle cx={65} cy={148} r={13} fill={c.primary} stroke={c.surface} strokeWidth={4} />
            <Circle cx={65} cy={148} r={24} fill="none" stroke={c.primary} strokeOpacity={0.35} strokeWidth={2} />
          </>
        )}
        {page === 1 && (
          <>
            {/* The phone keeps the records; a dotted line waits for the signal to come back (read right to left). */}
            <Rect x={196} y={18} width={100} height={176} rx={20} fill={c.fill1} stroke={c.text3} strokeWidth={3} />
            {tile(209, 40)}{check(271, 44)}
            {tile(209, 104)}
            <Circle cx={271} cy={108} r={11} fill="#F5A524" />
            <Path d="M271 102 v6 l4 3" stroke="#fff" strokeWidth={2.4} fill="none" strokeLinecap="round" />
            <Path d="M184 110 H140" fill="none" stroke={c.accentText} strokeWidth={2.5} strokeDasharray="2 7" strokeLinecap="round" />
            <Path d="M86 96 a18 18 0 0 1 34 4 a13 13 0 0 1 -2 26 h-34 a14 14 0 0 1 2 -30 z" fill={c.surface} stroke={c.accentText} strokeWidth={2.5} />
            <Path d="M100 112 l8 -8 l8 8 M108 104 v18" stroke={c.accentText} strokeWidth={2.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}
        {page === 2 && (
          <>
            {/* A reviewed list, then the lock that only the owner opens. */}
            <Rect x={132} y={24} width={180} height={162} rx={18} fill={c.fill1} />
            {[0, 1, 2, 3].map((i) => (
              <G key={i}>
                {check(284, 54 + i * 36)}
                <Rect x={262 - (i % 2 ? 84 : 110)} y={48 + i * 36} width={i % 2 ? 84 : 110} height={12} rx={6} fill={c.fill2} />
              </G>
            ))}
            <Rect x={62} y={104} width={58} height={48} rx={12} fill={c.primary} />
            <Path d="M76 104 v-12 a15 15 0 0 1 30 0 v12" fill="none" stroke={c.primary} strokeWidth={6} strokeLinecap="round" />
            <Circle cx={91} cy={126} r={6} fill={c.onPrimary} />
          </>
        )}
      </Svg>
    </View>
  );
}

/** Asks the system; the web uses the browser's own question. Builds without the notifications module say no. */
export async function askNotifications(): Promise<boolean> {
  try {
    if (Platform.OS === 'web') return typeof Notification !== 'undefined' && (await Notification.requestPermission()) === 'granted';
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const N = require('expo-notifications') as typeof import('expo-notifications');
    return (await N.requestPermissionsAsync()).granted;
  } catch {
    return false;
  }
}

/** ک۱-۷: the reason in one sentence before the system window. «بعداً» leaves a small reminder in «بیشتر». */
function Notify({ user, done }: { user: string; done: () => void }) {
  const { c } = useAz();
  const [busy, setBusy] = useState(false);
  return (
    <Screen
      maxWidth={560}
      contentStyle={{ paddingHorizontal: 16, gap: 16, flexGrow: 1 }}
      footer={
        <View style={{ gap: 8 }}>
          <Button label="اجازه می‌دهم" size="lg" full loading={busy} onPress={() => {
            setBusy(true);
            void askNotifications().then((granted) => write(keyOf.notify(user), granted ? 'granted' : 'denied')).finally(done);
          }} />
          <Button kind="plain" label="بعداً" full onPress={() => void write(keyOf.notify(user), 'later').finally(done)} />
        </View>
      }
    >
      <View style={{ height: 120 }} />
      <View style={{ width: 68, height: 68, borderRadius: 34, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' }}>
        <BellRingingIcon size={34} color={c.onPrimary} />
      </View>
      <AzText variant="title2" align="center">هشدار اکسیژن را از دست ندهید</AzText>
      <AzText variant="subhead" color="text2" align="center">
        وقتی عددی که ثبت می‌کنید از آستانه بگذرد، یا وقت اندازه‌گیری دوباره برسد، حتی اگر اپ بسته باشد خبرتان می‌کنیم. فقط برای همین هشدارها.
      </AzText>
    </Screen>
  );
}

/** The small reminder «بیشتر» keeps after «بعداً» on ک۱-۷. */
export function NotifyReminder({ user }: { user: string }) {
  const [later, setLater] = useState(false);
  useEffect(() => {
    if (Platform.OS === 'web') return;
    let alive = true;
    void read<string>(keyOf.notify(user)).then((v) => alive && setLater(v === 'later'));
    return () => {
      alive = false;
    };
  }, [user]);
  if (!later) return null;
  return (
    <ListGroup>
      <ListRow title="هشدار اکسیژن روی گوشی" subtitle="اعلان هنوز اجازه داده نشده" value="اجازه" chevron
        onPress={() => void askNotifications().then((granted) => {
          void write(keyOf.notify(user), granted ? 'granted' : 'denied');
          setLater(false);
        })} />
    </ListGroup>
  );
}
