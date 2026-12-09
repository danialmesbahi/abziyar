import { AppShell, AzText, BackButton, ListGroup, ListRow, TabBar, type TabItem, useShell, LargeTitle, TopBar } from '@abziyar/ui';
import {
  ArticleIcon, BuildingsIcon, ClockCounterClockwiseIcon, DeviceMobileIcon, ListBulletsIcon, UserListIcon, UsersIcon,
} from '@abziyar/ui';
import { useState } from 'react';
import { usePlace } from '@/navigation/use-place';
import { adminPages } from '@/navigation/url';
import { NotFoundPage } from '@/screens/not-found';
import { View } from 'react-native';
import type { Me } from '@/auth/session';
import { formatIranMobile } from '@abziyar/domain';
import { SignOutButton } from '@/components/sign-out-button';
import { ThemeCard } from '@/components/theme-choice';
import { AccountPage } from '@/consultant/profile';
import { appVersion, Avatar } from '@/morning/account';
import { AccountProfile } from '@/morning/profile';
import { Frame, Page } from '@/consultant/ui';
import { DesktopNav, type Destination } from '@/morning/desktop-nav';
import { AdvisersPage } from './advisers';
import { CustomersPage } from './customers';
import { BillingPage, PayoutsPage } from './money';
import { AccessPage, DevicesPage } from './support';
import { UsersPage } from './users';

type Tab = 'customers' | 'advisers' | 'more';
const tabs: TabItem<Tab>[] = [
  { key: 'customers', label: 'مشتری‌ها', icon: BuildingsIcon, sf: 'building.2', sfSelected: 'building.2.fill' },
  { key: 'advisers', label: 'مشاوران', icon: UsersIcon, sf: 'person.2', sfSelected: 'person.2.fill' },
  { key: 'more', label: 'بیشتر', icon: ListBulletsIcon, sf: 'list.bullet' },
];
type More = 'billing' | 'users' | 'devices' | 'access' | 'payouts' | 'account' | 'about';
const MORE_PAGES: More[] = ['billing', 'users', 'devices', 'access', 'payouts', 'account', 'about'];
const MORE: { key: More; label: string; icon: typeof BuildingsIcon }[] = [
  { key: 'billing', label: 'استخر فعال و صورتحساب', icon: ArticleIcon },
  { key: 'users', label: 'کاربران و نقش‌ها', icon: UserListIcon },
  { key: 'devices', label: 'سلامت گوشی‌ها', icon: DeviceMobileIcon },
  { key: 'access', label: 'سابقه دسترسی', icon: ClockCounterClockwiseIcon },
];

/**
 * The Abziyar team's panel (boards ت۱ to ت۵). On the desktop the menu holds its seven pages; on the phone «مشتری‌ها»،
 * «مشاوران» and «بیشتر», where the other pages open with a back button to it.
 */
export function Admin({ me, signOut }: { me: Me; signOut: () => void }) {
  const { wide, rail } = useShell();
  // One address per page (`/billing`, `/users`…); the desktop menu and the phone's tabs read the same one.
  const [place, go] = usePlace();
  const open = (p: string) => go({ page: p === 'customers' ? '' : p, sub: null, farm: null });
  const page = (place.page || 'customers') as Destination;
  const tab: Tab = page === 'customers' || page === 'advisers' ? page : 'more';
  const more = (MORE_PAGES as string[]).includes(page) ? (page as More) : null;
  const bar = <TabBar items={tabs} value={tab} onChange={open} rail={rail} />;
  // The name at the foot of the sidebar opens «حساب کاربری», as in every other role; choosing it again returns to its menu.
  const [accountKey, setAccountKey] = useState(0);
  const team = [{ name: 'تیم آبزیار', sub: 'پنل مدیریت' }];
  const back = () => open('more');
  // An address that names no page of the panel: «صفحه پیدا نشد» in the middle of the panel's own page.
  const lost = !!place.raw || !!place.sub || (!!place.page && !adminPages.has(place.page));

  let content;
  if (wide) {
    content =
      page === 'billing' ? <BillingPage />
      : page === 'users' ? <UsersPage />
      : page === 'advisers' ? <AdvisersPage />
      : page === 'payouts' ? <PayoutsPage />
      : page === 'devices' ? <DevicesPage />
      : page === 'access' ? <AccessPage />
      : page === 'account' ? <AccountPage key={accountKey} role="تیم آبزیار" otherRoles={team} support={false} signOut={signOut} />
      : <CustomersPage />;
  } else if (tab === 'customers') content = <CustomersPage />;
  else if (tab === 'advisers') content = <AdvisersPage />;
  else if (more === 'billing') content = <BillingPage back={back} />;
  else if (more === 'users') content = <UsersPage back={back} />;
  else if (more === 'devices') content = <DevicesPage back={back} />;
  else if (more === 'access') content = <AccessPage back={back} />;
  else if (more === 'payouts') content = <PayoutsPage back={back} />;
  else if (more === 'account') content = <Page><AccountProfile wide={false} back={back} signOut={signOut} otherRoles={team} /></Page>;
  else if (more === 'about')
    content = (
      <Page top={<TopBar title="درباره" start={<BackButton label="بیشتر" onPress={back} />} />}>
        <ListGroup><ListRow title="آبزیار" value={'نسخه ' + appVersion} /></ListGroup>
      </Page>
    );
  else
    content = (
      <Page top={<LargeTitle title="بیشتر" />}>
        <ListGroup>
          <ListRow title={me.user.fullName ?? ''} subtitle={'تیم آبزیار | ⁦' + formatIranMobile(me.user.mobile) + '⁩'} lead={<Avatar name={me.user.fullName} />} chevron
            onPress={() => open('account')} />
        </ListGroup>
        <ListGroup>
          {MORE.map((m) => <ListRow key={m.key} title={m.label} chevron onPress={() => open(m.key)} />)}
        </ListGroup>
        <ThemeCard />
        <ListGroup>
          <ListRow title="درباره" value={'نسخه ' + appVersion} chevron onPress={() => open('about')} />
        </ListGroup>
        {/* Like every role's «بیشتر»: plain rows, «خروج از حساب» at the foot of the page. */}
        <View style={{ flexGrow: 1 }} />
        <SignOutButton danger onConfirm={signOut} />
      </Page>
    );

  if (lost) content = <NotFoundPage onHome={() => open('customers')} bar={bar} />;
  return (
    <Frame.Provider value={{ wide, rail, bar }}>
      <AppShell scene={false} bar={bar}
        sidebar={<DesktopNav admin farm="پنل مدیریت آبزیار" person={me.user.fullName ?? 'تیم آبزیار'} active={page}
          open={(d) => { if (d === 'notifications') return; if (d === 'account') setAccountKey((k) => k + 1); open(d); }} />}>
        {content}
      </AppShell>
    </Frame.Provider>
  );
}
