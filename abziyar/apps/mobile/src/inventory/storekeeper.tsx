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
  useAz,
  faDigits, DESKTOP_MIN
} from '@abziyar/ui';
import { PackageIcon, ListBulletsIcon } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { useSession, type Me } from '@/auth/session';
import { ThemeCard } from '@/components/theme-choice';
import { appVersion, Avatar, Support } from '@/morning/account';
import { DesktopNav } from '@/morning/desktop-nav';
import { PageSkeleton } from '@/components/page-skeleton';
import { AccountProfile } from '@/morning/profile';
import { NotificationSettings, Notifications, useInbox } from '@/morning/notifications';
import { BackButton } from '@abziyar/ui';
import { formatIranMobile } from '@abziyar/domain';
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
  const { c } = useAz();
  const wide = width >= DESKTOP_MIN,
    rail = width >= 600 && !wide;
  const destination = navigation.view.destination;
  type Page = 'stock' | 'account' | 'loans' | 'guide' | 'profile' | 'support' | 'about' | 'notifications' | 'notifySettings';
  const pages: Page[] = ['account', 'loans', 'guide', 'profile', 'support', 'about', 'notifications', 'notifySettings'];
  const page: Page = pages.includes(destination as Page) ? (destination as Page) : 'stock';
  const tab = page === 'stock' || page === 'loans' ? 'stock' : 'account';
  const open = (d: Page) => navigation.patch({ destination: d });
  const person = me.user.fullName ?? me.user.mobile;
  const unread = useInbox().inbox?.unread ?? 0;
  // On the phone the pages under «بیشتر» go back to it; the desktop menu is always there.
  const head = (title: string) =>
    wide ? <AzText variant="dTitle1" accessibilityRole="header">{title}</AzText> : (
      <View style={{ alignItems: 'flex-start' }}><BackButton label="بیشتر" onPress={() => open('account')} /></View>
    );
  const bar = <TabBar items={tabs} value={tab} onChange={open} rail={rail} />;
  // ع۱-۱ «همین صفحه برای همه نقش‌ها»: the same grouped page as the owner's and the expert's «بیشتر», with the keeper's rows.
  const account = (
    <>
      <AzText variant={wide ? 'dTitle1' : 'largeTitle'} accessibilityRole="header">بیشتر</AzText>
      <View style={{ gap: 16 }}>
        <ListGroup>
          <ListRow title={person} subtitle={'انباردار | ⁦' + formatIranMobile(me.user.mobile) + '⁩'} lead={<Avatar />} onPress={() => open('profile')} />
        </ListGroup>
        <ListGroup>
          <ListRow title="مزرعه" value={farm.name} onPress={chooseFarm} />
          <ListRow title="اعلان‌ها" value={unread ? faDigits(unread) + ' تازه' : undefined} onPress={() => open('notifications')} />
          {!wide && <ListRow title="راهنما" onPress={() => open('guide')} />}
        </ListGroup>
        <ThemeCard />
        <ListGroup>
          <ListRow title="تماس با پشتیبانی" onPress={() => open('support')} />
          <ListRow title="درباره" value={'نسخه ' + appVersion} onPress={() => open('about')} />
        </ListGroup>
        <SignOutButton danger onConfirm={signOut} />
      </View>
    </>
  );
  return (
    <View
      style={{
        flex: 1,
        flexDirection: 'row',
        backgroundColor: c.bg,
        // The same page gradient as the owner's and the expert's, so the sidebar's glass looks the same.
        backgroundImage: wide || rail ? `linear-gradient(180deg, ${c.bgTint} 0px, ${c.bg} ${wide ? 260 : 300}px)` : undefined,
      }}
    >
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
          ) : page === 'profile' ? (
            <AccountProfile wide={wide} back={() => open('account')} signOut={signOut} />
          ) : page === 'notifications' || page === 'notifySettings' ? (
            <>
              {(wide || page === 'notifications') && (
                <Notifications wide={wide} back={() => open('account')} settings={() => open('notifySettings')}
                  open={() => open('stock')} advisors={false} />
              )}
              {page === 'notifySettings' && <NotificationSettings wide={wide} owner={false} back={() => open('notifications')} />}
            </>
          ) : page === 'support' ? (
            <>{head('تماس با پشتیبانی')}<Support /></>
          ) : page === 'about' ? (
            <>{head('درباره')}<ListGroup><ListRow title="آبزیار" value={'نسخه ' + appVersion} /></ListGroup></>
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
  if (!loans.data) return loans.error ? <AzText color="text2">{loans.error}</AzText> : <PageSkeleton wide={wide} title={wide ? 'قرض‌ها و انتقال‌ها' : undefined} label="در حال دریافت قرض‌ها…" />;
  return wide ? (
    <LoansPage farmName={farm.name} farmId={farm.id} items={items} loans={loans.data} send={loans.send} />
  ) : (
    <OpenLoans data={loans.data} back={back} send={loans.send} />
  );
}
