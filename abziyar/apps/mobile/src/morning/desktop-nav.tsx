import { AzText, clear, CountBadge, faDigits, Glass, PressFeedback, type AzIcon, useAz } from '@abziyar/ui';
import { useInbox } from './notifications';
import { ThemeToggle } from '@/components/theme-choice';
import {
  AddressBookIcon,
  ArticleIcon,
  BuildingsIcon,
  ClockCounterClockwiseIcon,
  DeviceMobileIcon,
  UserListIcon,
  ArrowsLeftRightIcon,
  BellIcon,
  BrainIcon,
  UsersIcon,
  TreeStructureIcon,
  CreditCardIcon,
  CaretDownIcon,
  CloudArrowUpIcon,
  GearIcon,
  HandCoinsIcon,
  NotePencilIcon,
  HouseIcon,
  ListChecksIcon,
  PackageIcon,
  QuestionIcon,
  TrayIcon,
  UserCircleIcon,
  WavesIcon,
} from 'phosphor-react-native';
import { Pressable, ScrollView, View } from 'react-native';
import './desktop-nav.css';
import { Logo } from '@/components/logo';

export type Destination =
  | 'today'
  | 'stock'
  | 'ponds'
  | 'records'
  | 'sync'
  | 'staff'
  | 'settings'
  | 'profile' | 'support' | 'about' | 'pondOrder'
  | 'guide'
  | 'account'
  | 'alerts'
  | 'notifications' | 'notifySettings'
  | 'consultants'
  | 'history'
  | 'subscription'
  | 'reports'
  | 'loans'
  | 'review'
  | 'requests' | 'capacity' | 'earnings' | 'notes'
  | 'advisor' | 'plan'
  | 'customers' | 'users' | 'billing' | 'advisers' | 'payouts' | 'devices' | 'access';
export const destinationTitle = {
  today: 'امروز',
  advisor: 'مشاور هوشمند',
  plan: 'برنامه فردا',
  ponds: 'استخرها',
  stock: 'انبار',
  records: 'ثبت‌های امروز',
  sync: 'وضعیت ارسال',
  settings: 'تنظیم مزرعه',
  staff: 'کارکنان و گوشی‌ها',
  guide: 'راهنما',
  profile:'حساب من',support:'تماس با پشتیبانی',about:'درباره',pondOrder:'ترتیب استخرها',
  account: 'حساب کاربری',
  alerts: 'اعلان‌ها',
  notifications: 'اعلان‌ها',
  notifySettings: 'تنظیم اعلان‌ها',
  consultants: 'مشاورها',
  history: 'وارد کردن سابقه از اکسل',
  subscription: 'اشتراک آبزیار',
  reports: 'گزارش دوره‌ها',
  loans: 'قرض‌ها و انتقال‌ها',
  review: 'در انتظار بررسی',
  requests: 'مزرعه‌ها و درخواست‌ها',
  capacity: 'پروفایل و ظرفیت',
  earnings: 'دریافتی‌ها',
  notes: 'یادداشت‌های من',
  customers: 'مشتری‌ها',
  users: 'کاربران و نقش‌ها',
  billing: 'استخر فعال و صورتحساب',
  advisers: 'مشاوران',
  payouts: 'پرداخت به مشاوران',
  devices: 'سلامت گوشی‌ها',
  access: 'سابقه دسترسی',
};
// Web only: the hover tint fades in instead of snapping (react-native-web passes these through to CSS).

export function DesktopNav({
  farm,
  person,
  active,
  open,
  farms,
  owner = false,
  keeper = false,
  consultant = false,
  admin = false,
}: {
  farm: string;
  person: string;
  active: Destination;
  open: (d: Destination) => void;
  farms?: () => void;
  owner?: boolean;
  /** The store keeper's menu (boards ب۱-۳, ب۳-۴): «انبار» and «قرض‌ها و انتقال‌ها». */
  keeper?: boolean;
  /** The consultant's menu (boards ش۱-۲, ش۱-۷, ش۲-۳, ش۳-۱); `farm` is the farm chosen in «مزرعه‌ها و درخواست‌ها». */
  consultant?: boolean;
  /** The Abziyar team's panel (boards ت۱ to ت۵); `farm` is «پنل مدیریت آبزیار». */
  admin?: boolean;
}) {
  const { c, isNight } = useAz();
  const unread = useInbox().inbox?.unread ?? 0;
  // The pages under «بیشتر» and the inbox have no menu row: the name and the bell at the foot show where you are.
  const me = (['account', 'profile', 'support', 'about', 'pondOrder'] as Destination[]).includes(active);
  const bell = active === 'notifications' || active === 'notifySettings';
  function item(label: string, Icon: AzIcon, d?: Destination) {
    // م۱۲: the Excel import is a page of «مزرعه و استخرها».
    const on = active === d || (d === 'settings' && active === 'history') || (d === 'ponds' && active === 'reports');
    return (
      <PressFeedback
        scale={0.97}
        accessibilityRole="button"
        accessibilityLabel={label}
        aria-current={on ? 'page' : undefined}
        disabled={!d}
        accessibilityState={{ selected: on, disabled: !d }}
        onPress={() => d && open(d)}
        style={({ pressed }) => ({
          outlineColor: c.focus,
          height: 40,
          paddingHorizontal: 12,
          gap: 10,
          borderRadius: 12,
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: on ? c.glassTint : d && pressed ? c.fill2 : clear(c.fill2),
        })}
      >
        <Icon size={20} weight={on ? 'fill' : 'regular'} color={on ? c.accentText : c.text2} />
        <AzText variant="dBody" color={d ? 'text' : 'text3'} weight={on ? 600 : 400}>
          {label}
        </AzText>
      </PressFeedback>
    );
  }
  return (
    <Glass
      radius={20}
      material="sidebar"
      style={{ width: 248, marginVertical: 12, marginStart: 12, zIndex: 1 }}
      contentStyle={{ flex: 1, paddingVertical: 16, paddingHorizontal: 12 }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8, paddingTop: 8, paddingBottom: 16 }}>
        <Logo size={28} />
        <AzText variant="headline" weight={700} style={{ fontSize: 17, lineHeight: 24 }}>آبزیار</AzText>
        <View style={{ flex: 1 }} />
        <ThemeToggle />
      </View>
      {consultant ? null : <PressFeedback
        scale={0.96}
        accessibilityRole={farms ? 'button' : undefined}
        disabled={!farms}
        onPress={farms}
        accessibilityLabel={farm}
        style={{
          alignSelf: 'flex-start',
          marginHorizontal: 4,
          marginTop: 2,
          marginBottom: 12,
          borderRadius: 18,
        }}
      >
        <Glass
          material="sidebar"
          radius={18}
          fill={isNight ? 'rgba(36,47,66,.56)' : 'rgba(255,255,255,.58)'}
          contentStyle={{ flexDirection: 'row', alignItems: 'center', gap: 4, height: 36, paddingStart: 16, paddingEnd: 12 }}
        >
          <AzText variant="footnote" weight={600} style={{ fontSize: 14, lineHeight: 24 }}>
            {farm}
          </AzText>
          {farms && <CaretDownIcon size={14} color={c.text2} />}
        </Glass>
      </PressFeedback>}
      <ScrollView nativeID="expert-desktop-menu" style={{ flex: 1 }} contentContainerStyle={{ gap: 2 }}>
        {admin ? (
          <>
            {item('مشتری‌ها', BuildingsIcon, 'customers')}
            {item('کاربران و نقش‌ها', UserListIcon, 'users')}
            {item('استخر فعال و صورتحساب', ArticleIcon, 'billing')}
            {item('مشاوران', UsersIcon, 'advisers')}
            {item('پرداخت به مشاوران', HandCoinsIcon, 'payouts')}
            {item('سلامت گوشی‌ها', DeviceMobileIcon, 'devices')}
            {item('سابقه دسترسی', ClockCounterClockwiseIcon, 'access')}
          </>
        ) : consultant ? (
          <>
            {item('مزرعه‌ها و درخواست‌ها', TrayIcon, 'requests')}
            {item('پروفایل و ظرفیت', UserCircleIcon, 'capacity')}
            {item('دریافتی‌ها', HandCoinsIcon, 'earnings')}
            {!!farm && (
              <AzText variant="caption" color="text3" weight={600} style={{ paddingHorizontal: 12, paddingTop: 16, paddingBottom: 4 }}>
                {farm}
              </AzText>
            )}
            {item('امروز', HouseIcon, farm ? 'today' : undefined)}
            {item('استخرها', WavesIcon, farm ? 'ponds' : undefined)}
            {item('یادداشت‌های من', NotePencilIcon, 'notes')}
          </>
        ) : <>
        {!keeper && item('امروز', HouseIcon, 'today')}
        {owner && item('مشاور هوشمند', BrainIcon, 'advisor')}
        {!keeper && item('استخرها', WavesIcon, 'ponds')}
        {item('انبار', PackageIcon,'stock')}
        {keeper && item('قرض‌ها و انتقال‌ها', ArrowsLeftRightIcon, 'loans')}
        {owner && item('هشدارها', BellIcon, 'alerts')}
        <AzText
          variant="caption"
          color="text3"
          weight={600}
          style={{ paddingHorizontal: 12, paddingTop: 16, paddingBottom: 4 }}
        >
          {owner ? 'مزرعه' : 'حساب و مزرعه'}
        </AzText>
        {owner ? (
          <>
            {item('کارکنان و گوشی‌ها', UsersIcon, 'staff')}
            {item('مشاورها', AddressBookIcon, 'consultants')}
            {item('در انتظار بررسی', TrayIcon, 'review')}
            {item('مزرعه و استخرها', TreeStructureIcon, 'settings')}
            {item('اشتراک آبزیار', CreditCardIcon, 'subscription')}
          </>
        ) : keeper ? (
          item('راهنما', QuestionIcon, 'guide')
        ) : (
          <>
            {item('ثبت‌های امروز', ListChecksIcon, 'records')}
            {item('وضعیت ارسال', CloudArrowUpIcon, 'sync')}
            {item('تنظیم مزرعه', GearIcon, 'settings')}
            {item('راهنما', QuestionIcon, 'guide')}
          </>
        )}
        </>}
      </ScrollView>
      <View
        style={{
          borderTopWidth: 1,
          borderColor: c.border,
          flexDirection: 'row',
          alignItems: 'center',
          paddingTop: 10,
          paddingHorizontal: 4,
          paddingBottom: 2,
          gap: 8,
        }}
      >
        <PressFeedback
          scale={0.95}
          accessibilityRole="button"
          accessibilityLabel="حساب کاربری"
          aria-current={me ? 'page' : undefined}
          accessibilityState={{ selected: me }}
          onPress={() => open('account')}
          style={({ pressed }) => ({
            outlineColor: c.focus,
            borderRadius: 12,
            backgroundColor: me ? c.glassTint : pressed ? c.fill2 : clear(c.fill2),
            height: 44,
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            paddingHorizontal: 8,
          })}
        >
          <UserCircleIcon size={22} weight={me ? 'fill' : 'regular'} color={me ? c.accentText : c.text2} />
          <AzText variant="dBody" weight={600}>
            {person}
          </AzText>
        </PressFeedback>
        <PressFeedback
          scale={0.95}
          accessibilityRole="button"
          accessibilityLabel={unread ? 'اعلان‌ها، ' + faDigits(unread) + ' خوانده‌نشده' : 'اعلان‌ها'}
          aria-current={bell ? 'page' : undefined}
          accessibilityState={{ selected: bell }}
          onPress={() => open('notifications')}
          style={({ pressed }) => ({
            outlineColor: c.focus,
            width: 44,
            height: 44,
            borderRadius: 22,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: bell ? c.glassTint : pressed ? c.fill2 : clear(c.fill2),
          })}
        >
          <BellIcon size={22} weight={bell ? 'fill' : 'regular'} color={bell ? c.accentText : c.text2} />
          {!!unread && <CountBadge count={unread} style={{ position: 'absolute', top: 4, right: 4 }} />}
        </PressFeedback>
      </View>
    </Glass>
  );
}
