import { AzText, Glass, type AzIcon, useAz } from '@abziyar/ui';
import {
  BellIcon,
  CaretDownIcon,
  CloudArrowUpIcon,
  GearIcon,
  HouseIcon,
  ListChecksIcon,
  PackageIcon,
  QuestionIcon,
  UserCircleIcon,
  WavesIcon,
} from 'phosphor-react-native';
import { Pressable, ScrollView, View } from 'react-native';
import './desktop-nav.css';
import { Logo } from '@/components/logo';

export type Destination =
  | 'today'
  | 'ponds'
  | 'records'
  | 'sync'
  | 'settings'
  | 'guide'
  | 'account'
  | 'alerts';
export const destinationTitle = {
  today: 'امروز',
  ponds: 'استخرها',
  records: 'ثبت‌های امروز',
  sync: 'وضعیت ارسال',
  settings: 'تنظیم مزرعه',
  guide: 'راهنما',
  account: 'حساب کاربری',
  alerts: 'اعلان‌ها',
};
export function DesktopNav({
  farm,
  person,
  active,
  open,
  farms,
}: {
  farm: string;
  person: string;
  active: Destination;
  open: (d: Destination) => void;
  farms?: () => void;
}) {
  const { c } = useAz();
  function item(label: string, Icon: AzIcon, d?: Destination) {
    const on = active === d;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        disabled={!d}
        accessibilityState={{ selected: on, disabled: !d }}
        onPress={() => d && open(d)}
        style={{
          outlineColor: c.focus,
          height: 40,
          paddingHorizontal: 12,
          gap: 12,
          borderRadius: 20,
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: on ? c.glassTint : 'transparent',
        }}
      >
        <Icon size={20} weight={on ? 'fill' : 'regular'} color={on ? c.accentText : c.text2} />
        <AzText variant="dBody" color={on ? 'accentText' : d ? 'text' : 'text3'} weight={on ? 600 : 400}>
          {label}
        </AzText>
      </Pressable>
    );
  }
  return (
    <Glass
      radius={20}
      material="thick"
      style={{ width: 248, marginVertical: 12, marginStart: 12 }}
      contentStyle={{ flex: 1, paddingVertical: 16, paddingHorizontal: 12 }}
    >
      <View
        style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 6, height: 48 }}
      >
        <Logo size={28} />
        <AzText variant="headline">آبزیار</AzText>
      </View>
      <Pressable
        accessibilityRole={farms ? 'button' : undefined}
        disabled={!farms}
        onPress={farms}
        accessibilityLabel={farm}
        style={{
          alignSelf: 'flex-start',
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          height: 36,
          paddingHorizontal: 12,
          marginHorizontal: 4,
          marginTop: 8,
          marginBottom: 10,
          borderRadius: 18,
          backgroundColor: c.glass,
        }}
      >
        <AzText variant="footnote" weight={600}>
          {farm}
        </AzText>
        {farms && <CaretDownIcon size={14} color={c.text2} />}
      </Pressable>
      <ScrollView nativeID="expert-desktop-menu" style={{ flex: 1 }} contentContainerStyle={{ gap: 2 }}>
        {item('امروز', HouseIcon, 'today')}
        {item('استخرها', WavesIcon, 'ponds')}
        {item('انبار', PackageIcon)}
        <AzText
          variant="caption"
          color="text3"
          style={{ paddingHorizontal: 12, paddingTop: 17, paddingBottom: 6 }}
        >
          حساب و مزرعه
        </AzText>
        {item('ثبت‌های امروز', ListChecksIcon, 'records')}
        {item('وضعیت ارسال', CloudArrowUpIcon, 'sync')}
        {item('تنظیم مزرعه', GearIcon, 'settings')}
        {item('راهنما', QuestionIcon, 'guide')}
      </ScrollView>
      <View
        style={{
          borderTopWidth: 1,
          borderColor: c.border,
          flexDirection: 'row',
          alignItems: 'center',
          paddingTop: 10,
        }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="حساب کاربری"
          onPress={() => open('account')}
          style={{
            height: 44,
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
            paddingHorizontal: 8,
          }}
        >
          <UserCircleIcon size={22} color={c.text2} />
          <AzText variant="dBody" weight={600}>
            {person}
          </AzText>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="اعلان‌ها"
          onPress={() => open('alerts')}
          style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
        >
          <BellIcon size={22} color={c.text2} />
        </Pressable>
      </View>
    </Glass>
  );
}
