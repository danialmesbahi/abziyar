import { InlineWarning, AlertDialog, AppShell, AzText, TabBar, type TabItem, useShell, LargeTitle } from '@abziyar/ui';
import { PlantIcon, TrayIcon, UserCircleIcon, ListBulletsIcon } from '@abziyar/ui';
import { useEffect, useState } from 'react';

import type { Me } from '@/auth/session';
import { DesktopNav, type Destination } from '@/morning/desktop-nav';
import { useConsultant, type Request } from './data';
import { EarningsPage } from './earnings';
import { FarmToday, NotesPage } from './farm';
import { AccountPage, consultantRole, MorePhone, ProfilePage } from './profile';
import { FarmsPhone, RequestPhone, RequestsDesk, RequestsPhone } from './requests';
import { Review, Signup } from './signup';
import { Frame, Page } from './ui';
import { usePlace } from '@/navigation/use-place';
import { consultantPages } from '@/navigation/url';
import { NotFoundPage } from '@/screens/not-found';

type Tab = 'farms' | 'requests' | 'profile' | 'more';
const tabs = (verified: boolean): TabItem<Tab>[] => [
  { key: 'farms', label: 'مزرعه‌ها', icon: PlantIcon, sf: 'leaf', sfSelected: 'leaf.fill' },
  { key: 'requests', label: 'درخواست‌ها', icon: TrayIcon, sf: 'tray', sfSelected: 'tray.fill' },
  { key: 'profile', label: 'پروفایل', icon: UserCircleIcon, sf: 'person.crop.circle', sfSelected: 'person.crop.circle.fill' },
  // Mahdi, 2026-12-09: the profile keeps its own tab; once verified «بیشتر» follows, the same page as every other role's.
  ...(verified ? [{ key: 'more' as const, label: 'بیشتر', icon: ListBulletsIcon, sf: 'list.bullet' }] : []),
];

/**
 * The consultant's app (boards ش۱ to ش۴). Before the team's verification only the profile: the three signup steps,
 * then «در حال بررسی» or «نیاز به اصلاح». After it, on the phone «مزرعه‌ها»، «درخواست‌ها» and «پروفایل»; on the desktop
 * the menu holds the requests, the profile and the earnings, then the chosen farm's day, ponds and the notes.
 */
export function Consultant({ me, signOut }: { me: Me; signOut: () => void }) {
  const { wide, rail } = useShell();
  const c = useConsultant();
  // One address per page: `/requests/2`, `/today/1`, `/ponds/1`, `/earnings`, `/profile`, `/more`… A request is named by
  // its place in the consultant's list, not by its database id.
  const [place, go] = usePlace();
  const to = (page: string, sub: string | null = null) => go({ page, sub, farm: null });
  const find = (n: string | null) => (n && /^[1-9][0-9]{0,3}$/.test(n) && c.data?.requests?.[+n - 1]) || null;
  const nameOf = (r: Request) => String((c.data?.requests?.findIndex((x) => x.id === r.id) ?? -1) + 1);
  const placed = place.page === 'today' || place.page === 'ponds' ? find(place.sub) : null;
  // Choosing «حساب کاربری» (sidebar) or «پروفایل» (tab) again returns to its first page, like the other roles.
  const [accountKey, setAccountKey] = useState(0);
  // The desktop menu keeps the farm last chosen under «امروز» and «استخرها» while another page is open.
  const [picked, setPicked] = useState<Request | null>(null);
  const farm = placed ?? (wide ? picked : null);
  const opened = place.page === 'requests' ? find(place.sub) : null;
  const earnings = place.page === 'earnings';
  const [leaving, setLeaving] = useState(false);
  const person = c.data?.profile?.fullName ?? me.user.fullName ?? '';
  const send = async (path: string, body: object = {}) => c.send(path, body);
  const verified = c.data?.state === 'verified';
  // ش۴-۴, ش۴-۵: before the verification the profile tab is the one with something in it.
  const state = c.data?.state;
  const tab: Tab = place.page === 'requests' ? 'requests'
    : (place.page === 'more' || place.page === 'account') && verified ? 'more'
    : ['profile', 'capacity', 'earnings', 'account', 'more'].includes(place.page) || (!place.page && (state === 'review' || state === 'fix')) ? 'profile'
    : 'farms';
  const page = (!place.page || place.page === 'farms' ? 'requests' : place.page === 'profile' ? 'capacity' : place.page === 'more' ? 'account' : place.page) as Destination;
  // ش۱-۲: the desktop menu opens with the first running farm under «امروز» and «استخرها».
  const firstActive = c.data?.requests?.find((r) => r.status === 'active');
  useEffect(() => {
    if (placed) setPicked(placed);
    else if (wide && firstActive) setPicked((f) => f ?? firstActive);
  }, [wide, firstActive, placed]);
  const bar = <TabBar items={tabs(verified)} value={tab} onChange={(t) => ((t === 'profile' || t === 'more') && setAccountKey((k) => k + 1), to(t))} rail={rail} />;
  // An address outside the consultant's pages, or a request this account does not have: «صفحه پیدا نشد».
  const subPage = place.page === 'requests' || place.page === 'today' || place.page === 'ponds';
  const lost = !!place.raw || (!!place.page && !consultantPages.has(place.page)) || (!!place.sub && !subPage) || (!!place.sub && !!c.data?.requests && !find(place.sub));

  let content;
  if (!c.data) content = <Page>{c.error ? <InlineWarning retry={() => void c.load()}>{c.error}</InlineWarning> : null}</Page>;
  else if (c.data.state === 'new')
    content = <Signup data={c.data} user={me.user.id} reload={c.load} cancel={() => setLeaving(true)} />;
  else if (!verified) content = tab === 'profile' || wide ? <Review data={c.data} reload={c.load} exit={() => setLeaving(true)} /> : (
    <Page top={<LargeTitle title={tab === 'farms' ? 'مزرعه‌ها' : 'درخواست‌ها'} />}>
      <AzText color="text2">بعد از تأیید پروفایل، مزرعه‌ها و درخواست‌ها این‌جا می‌آیند.</AzText>
    </Page>
  );
  else if (wide) {
    const openFarm = (r: Request) => to('today', nameOf(r));
    content =
      page === 'capacity' ? <ProfilePage data={c.data} send={send} openEarnings={() => to('earnings')} signOut={signOut} />
      : page === 'earnings' ? <EarningsPage person={person} />
      : page === 'notes' ? <NotesPage person={person} />
      : page === 'account' ? <AccountPage key={accountKey} role="مشاور" otherRoles={[consultantRole(c.data)]} signOut={signOut} />
      : (page === 'today' || page === 'ponds') && farm ? <FarmToday key={farm.id + page} r={farm} pondsOnly={page === 'ponds'} />
      : <RequestsDesk data={c.data} send={send} person={person} openFarm={openFarm} />;
  } else if (opened) content = <RequestPhone data={c.data} r={opened} send={send} back={() => to('requests')} />;
  else if (farm) content = <FarmToday r={farm} back={() => to('farms')} />;
  else if (tab === 'requests') content = <RequestsPhone data={c.data} open={(r) => to('requests', nameOf(r))} />;
  else if (earnings) content = <EarningsPage person={person} back={() => to('profile')} />;
  else if (tab === 'profile')
    content = <ProfilePage key={accountKey} data={c.data} send={send} openEarnings={() => to('earnings')} signOut={signOut} />;
  else if (tab === 'more') content = <MorePhone key={accountKey} data={c.data} signOut={signOut} />;
  else content = <FarmsPhone data={c.data} openFarm={(r) => to('today', nameOf(r))} />;

  if (lost && c.data && c.data.state !== 'new') content = <NotFoundPage onHome={() => to('')} bar={bar} />;
  // Before the verification the desktop has no menu: nothing is there to see yet (ش۴-۶ note 1).
  const nav = wide && verified;
  return (
    <Frame.Provider value={{ wide, rail, bar: c.data?.state === 'new' ? null : bar }}>
      <AppShell scene={false} bar={c.data?.state === 'new' ? null : bar}
        sidebar={nav && <DesktopNav consultant farm={farm?.farm ?? ''} person={person} active={page} open={(d) => { if (d === 'account') setAccountKey((k) => k + 1); to(d, d === 'today' || d === 'ponds' ? farm ? nameOf(farm) : null : null); }} />}>
        {content}
      </AppShell>
      <AlertDialog visible={leaving} title={c.data?.state === 'new' ? 'بیرون رفتن از ثبت‌نام؟' : 'خروج از حساب؟'}
        message={c.data?.state === 'new' ? 'نوشته‌ها و مدرک‌های فرستاده‌شده نگه داشته می‌شوند و بعد از ورود دوباره ادامه می‌دهید.'
          : 'بررسی پروفایل ادامه دارد. نتیجه با پیامک می‌رسد و با همین شماره دوباره وارد می‌شوید.'}
        onDismiss={() => setLeaving(false)}
        actions={[{ label: 'خروج', style: 'destructive', onPress: () => (setLeaving(false), signOut()) }, { label: c.data?.state === 'new' ? 'ادامه ثبت‌نام' : 'ماندن', style: 'primary', onPress: () => setLeaving(false) }]} />
    </Frame.Provider>
  );
}
