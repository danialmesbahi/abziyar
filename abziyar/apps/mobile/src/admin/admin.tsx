import { AzText, BackButton, ListGroup, ListRow, TabBar, type TabItem, DESKTOP_MIN } from '@abziyar/ui';
import {
  ArticleIcon, BuildingsIcon, ClockCounterClockwiseIcon, DeviceMobileIcon, ListBulletsIcon, UserListIcon, UsersIcon,
} from 'phosphor-react-native';
import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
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
  { key: 'customers', label: 'مشتری‌ها', icon: BuildingsIcon },
  { key: 'advisers', label: 'مشاوران', icon: UsersIcon },
  { key: 'more', label: 'بیشتر', icon: ListBulletsIcon },
];
type More = 'billing' | 'users' | 'devices' | 'access' | 'payouts' | 'account' | 'about';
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
  const { width } = useWindowDimensions();
  const wide = width >= DESKTOP_MIN, rail = width >= 600 && !wide;
  const [page, setPage] = useState<Destination>('customers');
  const [tab, setTab] = useState<Tab>('customers');
  const [more, setMore] = useState<More | null>(null);
  const bar = <TabBar items={tabs} value={tab} onChange={(t) => (setTab(t), setMore(null))} rail={rail} />;
  // The name at the foot of the sidebar opens «حساب کاربری», as in every other role; choosing it again returns to its menu.
  const [accountKey, setAccountKey] = useState(0);
  const team = [{ name: 'تیم آبزیار', sub: 'پنل مدیریت' }];
  const back = () => setMore(null);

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
      <Page>
        <View style={{ alignItems: 'flex-start' }}><BackButton label="بیشتر" onPress={back} /></View>
        <AzText variant="largeTitle" accessibilityRole="header">درباره</AzText>
        <ListGroup><ListRow title="آبزیار" value={'نسخه ' + appVersion} /></ListGroup>
      </Page>
    );
  else
    content = (
      <Page>
        <AzText variant="largeTitle" accessibilityRole="header">بیشتر</AzText>
        <ListGroup>
          <ListRow title={me.user.fullName ?? ''} subtitle={'تیم آبزیار | ⁦' + formatIranMobile(me.user.mobile) + '⁩'} lead={<Avatar />} chevron
            onPress={() => setMore('account')} />
        </ListGroup>
        <ListGroup>
          {MORE.map((m) => <ListRow key={m.key} title={m.label} icon={m.icon} chevron onPress={() => setMore(m.key)} />)}
        </ListGroup>
        <ThemeCard />
        <ListGroup>
          <ListRow title="درباره" value={'نسخه ' + appVersion} chevron onPress={() => setMore('about')} />
        </ListGroup>
        <SignOutButton danger onConfirm={signOut} />
      </Page>
    );

  return (
    <Frame.Provider value={{ wide, rail, bar }}>
      <View style={{ flex: 1, flexDirection: 'row' }}>
        {wide ? (
          <DesktopNav admin farm="پنل مدیریت آبزیار" person={me.user.fullName ?? 'تیم آبزیار'} active={page}
            open={(d) => { if (d === 'notifications') return; if (d === 'account') setAccountKey((k) => k + 1); setPage(d); }} />
        ) : (
          rail && bar
        )}
        {content}
      </View>
    </Frame.Provider>
  );
}
