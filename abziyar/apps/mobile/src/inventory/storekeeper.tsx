import { SignOutButton } from '@/components/sign-out-button';
import {
  AzText,
  Button,
  Glass,
  GlassScene,
  ListGroup,
  ListRow,
  Screen,
  TabBar,
  TAB_BAR_SPACE,
  type TabItem,
} from '@abziyar/ui';
import { PackageIcon, ListBulletsIcon } from 'phosphor-react-native';
import { useWindowDimensions, View } from 'react-native';
import type { Me } from '@/auth/session';
import { Logo } from '@/components/logo';
import type { WorkspaceNavigation } from '@/morning/use-workspace-navigation';
import { Inventory } from './inventory';

const tabs: TabItem<'stock' | 'account'>[] = [
  { key: 'stock', label: 'انبار', icon: PackageIcon },
  { key: 'account', label: 'بیشتر', icon: ListBulletsIcon },
];
export function Storekeeper({
  me,
  farm,
  navigation,
  chooseFarm,
  signOut,
}: {
  me: Me;
  farm: Me['farms'][number];
  navigation: WorkspaceNavigation;
  chooseFarm?: () => void;
  signOut: () => void;
}) {
  const { width } = useWindowDimensions();
  const wide = width >= 840,
    rail = width >= 600 && !wide;
  const tab = navigation.view.destination === 'account' ? 'account' : 'stock';
  const setTab = (destination: 'stock' | 'account') => navigation.patch({ destination });
  const bar = <TabBar items={tabs} value={tab} onChange={setTab} rail={rail} />;
  return (
    <View style={{ flex: 1, flexDirection: 'row' }}>
      {wide ? (
        <Glass
          material="thick"
          radius={20}
          style={{ width: 248, marginVertical: 12, marginStart: 12 }}
          contentStyle={{ padding: 16, gap: 12 }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Logo size={28} />
            <AzText variant="headline">آبزیار</AzText>
          </View>
          <ListRow title={farm.name} onPress={chooseFarm} />
          <ListRow
            title="انبار"
            icon={PackageIcon}
            selected={tab === 'stock'}
            onPress={() => setTab('stock')}
            chevron={false}
          />
          <ListRow
            title="حساب و مزرعه"
            selected={tab === 'account'}
            onPress={() => setTab('account')}
            chevron={false}
          />
        </Glass>
      ) : (
        rail && bar
      )}
      <GlassScene overlay={!wide && !rail && bar}>
        <Screen
          maxWidth={wide ? undefined : 560}
          bottomSpace={!wide && !rail ? TAB_BAR_SPACE + 16 : 16}
          contentStyle={{ paddingHorizontal: wide ? 32 : 16, paddingTop: wide ? 26 : 8 }}
        >
          {tab === 'stock' ? (
            <Inventory farm={farm} user={me.user.id} wide={wide} />
          ) : (
            <>
              <AzText variant={wide ? 'dTitle1' : 'largeTitle'}>بیشتر</AzText>
              <ListGroup>
                <ListRow title={me.user.fullName ?? me.user.mobile} subtitle={'انباردار | ' + farm.name} />
                <ListRow title="مزرعه" value={farm.name} onPress={chooseFarm} />
              </ListGroup>
              <SignOutButton onConfirm={signOut} />
            </>
          )}
        </Screen>
      </GlassScene>
    </View>
  );
}
