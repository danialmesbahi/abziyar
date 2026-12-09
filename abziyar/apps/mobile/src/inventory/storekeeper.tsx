import { SignOutButton } from '@/components/sign-out-button';
import { NotFoundPage, usePageMissing } from '@/screens/not-found';
import { InlineWarning, AzText, Card, AppShell, ListGroup, ListRow, ShellPage, TabBar, type TabItem, faDigits, useShell, TopBar } from '@abziyar/ui';
import { PackageIcon, ListBulletsIcon } from '@abziyar/ui';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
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
  { key: 'stock', label: 'انبار', icon: PackageIcon, sf: 'shippingbox', sfSelected: 'shippingbox.fill' },
  { key: 'account', label: 'بیشتر', icon: ListBulletsIcon, sf: 'list.bullet' },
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
  // «صفحه پیدا نشد» in the middle of this page, when the address names no page of this role (home.tsx).
  const missing = usePageMissing();
  const { wide, rail } = useShell();
  const destination = navigation.view.destination;
  type Page = 'stock' | 'account' | 'loans' | 'guide' | 'profile' | 'support' | 'about' | 'notifications' | 'notifySettings';
  const pages: Page[] = ['account', 'loans', 'guide', 'profile', 'support', 'about', 'notifications', 'notifySettings'];
  const page: Page = pages.includes(destination as Page) ? (destination as Page) : 'stock';
  const tab = page === 'stock' || page === 'loans' ? 'stock' : 'account';
  const open = (d: Page) => navigation.patch({ destination: d });
  const person = me.user.fullName ?? me.user.mobile;
  const unread = useInbox().inbox?.unread ?? 0;
  // On the phone the pages under «بیشتر» go back to it; the desktop menu is always there.
  const head = (title: string) => (wide ? <AzText variant="dTitle1" accessibilityRole="header">{title}</AzText> : null);
  // The phone's pages under «بیشتر» get the shared top bar: their title in the middle, «بیشتر» to go back.
  const phoneTitle = { support: 'تماس با پشتیبانی', about: 'درباره', guide: 'راهنما' }[page as string];
  const bar = <TabBar items={tabs} value={tab} onChange={open} rail={rail} />;
  // ع۱-۱ «همین صفحه برای همه نقش‌ها»: the same grouped page as the owner's and the expert's «بیشتر», with the keeper's rows.
  const account = (
    <>
      <AzText variant={wide ? 'dTitle1' : 'largeTitle'} accessibilityRole="header">بیشتر</AzText>
      <View style={{ gap: 16 }}>
        <ListGroup>
          <ListRow title={person} subtitle={'انباردار | ⁦' + formatIranMobile(me.user.mobile) + '⁩'} lead={<Avatar name={person} />} onPress={() => open('profile')} />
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
    <AppShell scene={false} bar={bar}
      sidebar={<DesktopNav keeper farm={farm.name} person={me.user.fullName ?? me.user.mobile} active={page} open={(d) => open(d as never)} farms={chooseFarm} />}>
      {missing ? <NotFoundPage onHome={missing} bar={bar} /> : <>
        <ShellPage bar={bar} top={!wide && phoneTitle ? <TopBar title={phoneTitle} start={<BackButton label="بیشتر" onPress={() => open('account')} />} /> : undefined}>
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
              {head('راهنما')}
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
        </ShellPage>
          </>}
    </AppShell>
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
  if (!loans.data) return loans.error ? <InlineWarning retry={() => void loans.reload()}>{loans.error}</InlineWarning> : <PageSkeleton wide={wide} title={wide ? 'قرض‌ها و انتقال‌ها' : undefined} label="در حال دریافت قرض‌ها…" />;
  return wide ? (
    <LoansPage farmName={farm.name} farmId={farm.id} items={items} loans={loans.data} send={loans.send} />
  ) : (
    <OpenLoans data={loans.data} back={back} send={loans.send} />
  );
}
