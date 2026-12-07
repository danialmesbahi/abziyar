import { SignOutButton } from '@/components/sign-out-button';
import {
  AzText,
  Card,
  GlassScene,
  ListGroup,
  ListRow,
  Screen,
  TabBar,
  TAB_BAR_SPACE,
  type TabItem,
} from '@abziyar/ui';
import { PackageIcon, ListBulletsIcon } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { useSession, type Me } from '@/auth/session';
import { DesktopNav } from '@/morning/desktop-nav';
import type { WorkspaceNavigation } from '@/morning/use-workspace-navigation';
import { LoansPage, OpenLoans, useLoans, type StockItem } from './feed-loans';
import { Inventory, type InventoryData } from './inventory';

const tabs: TabItem<'stock' | 'account'>[] = [
  { key: 'stock', label: 'انبار', icon: PackageIcon },
  { key: 'account', label: 'بیشتر', icon: ListBulletsIcon },
];

/**
 * The store keeper's app (boards ب۱ to ب۳). On the phone two tabs, «انبار» and «بیشتر»; «قرض‌های باز» opens from the
 * stock page. On the desktop the menu holds «انبار» and «قرض‌ها و انتقال‌ها».
 */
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
  const destination = navigation.view.destination;
  const page = destination === 'account' || destination === 'loans' || destination === 'guide' ? destination : 'stock';
  const tab = page === 'account' ? 'account' : 'stock';
  const open = (d: 'stock' | 'account' | 'loans' | 'guide') => navigation.patch({ destination: d });
  const bar = <TabBar items={tabs} value={tab} onChange={open} rail={rail} />;
  const account = (
    <>
      <AzText variant={wide ? 'dTitle1' : 'largeTitle'}>{wide ? 'حساب و مزرعه' : 'بیشتر'}</AzText>
      <ListGroup>
        <ListRow title={me.user.fullName ?? me.user.mobile} subtitle={'انباردار | ' + farm.name} />
        <ListRow title="مزرعه" value={farm.name} onPress={chooseFarm} />
      </ListGroup>
      <SignOutButton onConfirm={signOut} />
    </>
  );
  return (
    <View style={{ flex: 1, flexDirection: 'row' }}>
      {wide ? (
        <DesktopNav keeper farm={farm.name} person={me.user.fullName ?? me.user.mobile} active={page} open={(d) => open(d as never)} farms={chooseFarm} />
      ) : (
        rail && bar
      )}
      <GlassScene overlay={!wide && !rail && bar}>
        <Screen
          maxWidth={wide ? undefined : 560}
          bottomSpace={!wide && !rail ? TAB_BAR_SPACE + 16 : 16}
          contentStyle={{ paddingHorizontal: wide ? 32 : 16, paddingTop: wide ? 26 : 8 }}
        >
          {page === 'account' ? (
            account
          ) : page === 'loans' ? (
            <Loans farm={farm} wide={wide} back={() => open('stock')} />
          ) : page === 'guide' ? (
            <>
              <AzText variant="dTitle1">راهنما</AzText>
              <Card title="ورود و شمارش خوراک">
                <AzText>هر بار خوراک رسید «ورود خوراک» را بزنید و تعداد کیسه یا کیلو را بنویسید. عکس بارنامه اختیاری است.</AzText>
                <AzText>اگر شمارش انبار با عدد آبزیار فرق داشت، «شمارش و اصلاح موجودی» را بزنید و دلیل را بنویسید.</AzText>
              </Card>
              <Card title="قرض و انتقال">
                <AzText>خوراکی که به مزرعه دیگر می‌رود را با «انتقال یا قرض» ثبت کنید. قرض تا برگشت کامل در «قرض‌های باز» می‌ماند.</AzText>
              </Card>
            </>
          ) : (
            <Inventory farm={farm} user={me.user.id} wide={wide} keeper openLoans={() => open('loans')} />
          )}
        </Screen>
      </GlassScene>
    </View>
  );
}

/** ب۳-۳ on the phone, ب۳-۵ on the desktop. The loan form there needs this farm's stock. */
function Loans({ farm, wide, back }: { farm: Me['farms'][number]; wide: boolean; back: () => void }) {
  const { authed } = useSession();
  const loans = useLoans(farm.id);
  const [items, setItems] = useState<StockItem[]>([]);
  useEffect(() => {
    authed<InventoryData>('/me/farms/' + farm.id + '/inventory').then((d) => setItems(d.items)).catch(() => {});
  }, [authed, farm.id, loans.data]);
  if (!loans.data) return loans.error ? <AzText color="text2">{loans.error}</AzText> : null;
  return wide ? (
    <LoansPage farmName={farm.name} farmId={farm.id} items={items} loans={loans.data} send={loans.send} />
  ) : (
    <OpenLoans data={loans.data} back={back} send={loans.send} />
  );
}
