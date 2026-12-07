import { AlertDialog, AzText, ListGroup, ListRow, TabBar, type TabItem } from '@abziyar/ui';
import {
  ArticleIcon, BuildingsIcon, ClockCounterClockwiseIcon, DeviceMobileIcon, ListBulletsIcon, SignOutIcon, UserListIcon, UsersIcon,
} from 'phosphor-react-native';
import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import type { Me } from '@/auth/session';
import { ThemeRow } from '@/components/theme-choice';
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
type More = 'billing' | 'users' | 'devices' | 'access' | 'payouts';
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
  const wide = width >= 840, rail = width >= 600 && !wide;
  const [page, setPage] = useState<Destination>('customers');
  const [tab, setTab] = useState<Tab>('customers');
  const [more, setMore] = useState<More | null>(null);
  const bar = <TabBar items={tabs} value={tab} onChange={(t) => (setTab(t), setMore(null))} rail={rail} />;
  const [leaving, setLeaving] = useState(false);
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
      : <CustomersPage />;
  } else if (tab === 'customers') content = <CustomersPage />;
  else if (tab === 'advisers') content = <AdvisersPage />;
  else if (more === 'billing') content = <BillingPage back={back} />;
  else if (more === 'users') content = <UsersPage back={back} />;
  else if (more === 'devices') content = <DevicesPage back={back} />;
  else if (more === 'access') content = <AccessPage back={back} />;
  else if (more === 'payouts') content = <PayoutsPage back={back} />;
  else
    content = (
      <Page>
        <AzText variant="largeTitle" accessibilityRole="header">بیشتر</AzText>
        <ListGroup>
          {MORE.map((m) => <ListRow key={m.key} title={m.label} icon={m.icon} chevron onPress={() => setMore(m.key)} />)}
        </ListGroup>
        <ListGroup>
          <ThemeRow />
        </ListGroup>
        <ListGroup>
          <ListRow title="خروج از حساب" icon={SignOutIcon} destructive onPress={signOut} />
        </ListGroup>
      </Page>
    );

  return (
    <Frame.Provider value={{ wide, rail, bar }}>
      <View style={{ flex: 1, flexDirection: 'row' }}>
        {wide ? (
          <DesktopNav admin farm="پنل مدیریت آبزیار" person="تیم آبزیار" active={page}
            open={(d) => (d === 'account' ? setLeaving(true) : d === 'notifications' ? undefined : setPage(d))} />
        ) : (
          rail && bar
        )}
        {content}
      </View>
      <AlertDialog visible={leaving} title={(me.user.fullName ?? '') + ' | تیم آبزیار'} message="از پنل مدیریت خارج می‌شوید؟" onDismiss={() => setLeaving(false)}
        actions={[{ label: 'ماندن', onPress: () => setLeaving(false) }, { label: 'خروج', style: 'destructive', onPress: () => (setLeaving(false), signOut()) }]} />
    </Frame.Provider>
  );
}
