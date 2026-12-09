import { AlertDialog, AppShell, AzText, TabBar, type TabItem, useShell, LargeTitle } from '@abziyar/ui';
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

type Tab = 'farms' | 'requests' | 'profile' | 'more';
const tabs = (verified: boolean): TabItem<Tab>[] => [
  { key: 'farms', label: 'مزرعه‌ها', icon: PlantIcon },
  { key: 'requests', label: 'درخواست‌ها', icon: TrayIcon },
  { key: 'profile', label: 'پروفایل', icon: UserCircleIcon },
  // Mahdi, 2026-12-09: the profile keeps its own tab; once verified «بیشتر» follows, the same page as every other role's.
  ...(verified ? [{ key: 'more' as const, label: 'بیشتر', icon: ListBulletsIcon }] : []),
];

/**
 * The consultant's app (boards ش۱ to ش۴). Before the team's verification only the profile: the three signup steps,
 * then «در حال بررسی» or «نیاز به اصلاح». After it, on the phone «مزرعه‌ها»، «درخواست‌ها» and «پروفایل»; on the desktop
 * the menu holds the requests, the profile and the earnings, then the chosen farm's day, ponds and the notes.
 */
export function Consultant({ me, signOut }: { me: Me; signOut: () => void }) {
  const { wide, rail } = useShell();
  const c = useConsultant();
  const [tab, setTab] = useState<Tab>('farms');
  const [page, setPage] = useState<Destination>('requests');
  // Choosing «حساب کاربری» (sidebar) or «پروفایل» (tab) again returns to its first page, like the other roles.
  const [accountKey, setAccountKey] = useState(0);
  const [farm, setFarm] = useState<Request | null>(null);
  const [opened, setOpened] = useState<Request | null>(null);
  const [earnings, setEarnings] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const person = c.data?.profile?.fullName ?? me.user.fullName ?? '';
  const send = async (path: string, body: object = {}) => c.send(path, body);
  const verified = c.data?.state === 'verified';
  // ش۴-۴, ش۴-۵: before the verification the profile tab is the one with something in it.
  const state = c.data?.state;
  useEffect(() => {
    if (state === 'review' || state === 'fix') setTab('profile');
    if (state === 'verified') setTab('farms');
  }, [state]);
  // ش۱-۲: the desktop menu opens with the first running farm under «امروز» and «استخرها».
  const firstActive = c.data?.requests?.find((r) => r.status === 'active');
  useEffect(() => {
    if (wide && firstActive) setFarm((f) => f ?? firstActive);
  }, [wide, firstActive]);
  const bar = <TabBar items={tabs(verified)} value={tab} onChange={(t) => ((t === 'profile' || t === 'more') && setAccountKey((k) => k + 1), setTab(t), setFarm(null), setOpened(null), setEarnings(false))} rail={rail} />;

  let content;
  if (!c.data) content = <Page><AzText color="text2">{c.error || ''}</AzText></Page>;
  else if (c.data.state === 'new')
    content = <Signup data={c.data} user={me.user.id} reload={c.load} cancel={() => setLeaving(true)} />;
  else if (!verified) content = tab === 'profile' || wide ? <Review data={c.data} reload={c.load} exit={() => setLeaving(true)} /> : (
    <Page top={<LargeTitle title={tab === 'farms' ? 'مزرعه‌ها' : 'درخواست‌ها'} />}>
      <AzText color="text2">بعد از تأیید پروفایل، مزرعه‌ها و درخواست‌ها این‌جا می‌آیند.</AzText>
    </Page>
  );
  else if (wide) {
    const openFarm = (r: Request) => (setFarm(r), setPage('today'));
    content =
      page === 'capacity' ? <ProfilePage data={c.data} send={send} openEarnings={() => setPage('earnings')} signOut={signOut} />
      : page === 'earnings' ? <EarningsPage person={person} />
      : page === 'notes' ? <NotesPage person={person} />
      : page === 'account' ? <AccountPage key={accountKey} role="مشاور" otherRoles={[consultantRole(c.data)]} signOut={signOut} />
      : (page === 'today' || page === 'ponds') && farm ? <FarmToday key={farm.id + page} r={farm} pondsOnly={page === 'ponds'} />
      : <RequestsDesk data={c.data} send={send} person={person} openFarm={openFarm} />;
  } else if (opened) content = <RequestPhone data={c.data} r={opened} send={send} back={() => setOpened(null)} />;
  else if (farm) content = <FarmToday r={farm} back={() => setFarm(null)} />;
  else if (tab === 'requests') content = <RequestsPhone data={c.data} open={setOpened} />;
  else if (earnings) content = <EarningsPage person={person} back={() => setEarnings(false)} backLabel={tab === 'more' ? 'بیشتر' : 'پروفایل'} />;
  else if (tab === 'profile')
    content = <ProfilePage key={accountKey} data={c.data} send={send} openEarnings={() => setEarnings(true)} signOut={signOut} />;
  else if (tab === 'more') content = <MorePhone key={accountKey} data={c.data} signOut={signOut} openEarnings={() => setEarnings(true)} />;
  else content = <FarmsPhone data={c.data} openFarm={setFarm} />;

  // Before the verification the desktop has no menu: nothing is there to see yet (ش۴-۶ note 1).
  const nav = wide && verified;
  return (
    <Frame.Provider value={{ wide, rail, bar: c.data?.state === 'new' ? null : bar }}>
      <AppShell scene={false} bar={c.data?.state === 'new' ? null : bar}
        sidebar={nav && <DesktopNav consultant farm={farm?.farm ?? ''} person={person} active={page} open={(d) => { if (d === 'account') setAccountKey((k) => k + 1); setPage(d); }} />}>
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
