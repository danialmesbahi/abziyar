// Demo screens that rebuild final UI v19 boards with the library, for side-by-side review.
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  HouseIcon, WavesIcon, PackageIcon, ListIcon, HeartIcon, DropIcon, CameraIcon, ScalesIcon, PercentIcon, BasketIcon,
  ClockIcon, CaretDownIcon, CheckCircleIcon,
} from 'phosphor-react-native';
import {
  AzText, Button, BackButton, GlassButton, ActionTiles, NumberField, Card, ListGroup, ListRow, SectionHeader, StatTile,
  StatusPill, SyncBar, Progress, SheetPanel, AlertPanel, TopBar, LargeTitle, TabBar, TAB_BAR_SPACE, Screen, useAz,
  ChoiceList, SheetNote, Chip, Banner,
} from '../../src';
import { Phone } from './Phone';

type Tab = 'today' | 'ponds' | 'store' | 'more';
const TABS = [
  { key: 'today' as const, label: 'امروز', icon: HouseIcon },
  { key: 'ponds' as const, label: 'استخرها', icon: WavesIcon },
  { key: 'store' as const, label: 'انبار', icon: PackageIcon },
  { key: 'more' as const, label: 'بیشتر', icon: ListIcon },
];

function Tabs({ value }: { value: Tab }) {
  const [v, setV] = useState<Tab>(value);
  return <TabBar items={TABS} value={v} onChange={setV} />;
}

export function Today() {
  return (
    <Phone id="p-1" time="6:10">
      <Screen bottomSpace={TAB_BAR_SPACE} top={<LargeTitle title="امروز" subtitle="سه‌شنبه ۶ آبان | مزرعه نمونه" />}>
        <SyncBar state="sent" text="همه رسید | دیروز ۲۱:۴۰" />
        <Card variant="hero" gap={6}>
          <AzText variant="caption" color="text2">کار بعدی</AzText>
          <AzText variant="title3" weight={700}>اکسیژن و دمای صبح</AzText>
          <AzText variant="footnote" color="text2">۷ استخر | از ۶:۰۰</AzText>
          <Button label="شروع" size="lg" full />
        </Card>
        <View>
          <SectionHeader title="بقیه کارهای امروز" action="به ترتیب ساعت" />
          <ListGroup>
            <ListRow title="وعده ۱" value="۷:۰۰" chevron onPress={() => {}} />
            <ListRow title="وعده ۲" value="۱۱:۰۰" chevron onPress={() => {}} />
            <ListRow title="وعده ۳" value="۱۵:۰۰" chevron onPress={() => {}} />
            <ListRow title="اکسیژن و دمای عصر" value="۱۷:۰۰" chevron onPress={() => {}} />
            <ListRow title="وعده ۴" value="۱۹:۰۰" chevron onPress={() => {}} />
            <ListRow title="تلفات و تعویض آب" value="هر وقت" chevron onPress={() => {}} />
          </ListGroup>
        </View>
        <Button label="پایان ثبت امروز" kind="secondary" size="lg" full />
      </Screen>
      <Tabs value="today" />
    </Phone>
  );
}

export function Pond() {
  return (
    <Phone id="p-4" time="10:52">
      <Screen bottomSpace={TAB_BAR_SPACE} top={<TopBar title="استخر ۳" start={<BackButton />} end={<GlassButton label="سابقه" showLabel />} />}>
        <View style={{ gap: 8 }}>
          <AzText variant="footnote" color="text2">روز ۴۵ دوره | ذخیره‌سازی ۲۲ شهریور</AzText>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            <StatusPill tone="crit" label="اکسیژن ۳٫۶ | ۶:۴۸" />
            <StatusPill tone="neutral" label="هواده روشن ۶:۱۸" icon={null} />
          </View>
        </View>
        <View>
          <SectionHeader title="امروز" />
          <ListGroup>
            <ListRow title="اکسیژن و دمای صبح" value="۲۸٫۸ | ۲٫۸" done />
            <ListRow title="اندازه‌گیری دوباره" subtitle="هوادهی ۴٫۰ | بعدی ۷:۲۰" value="۳٫۶ | ۶:۴۸" done chevron onPress={() => {}} />
            <ListRow title="وعده‌ها" subtitle="وعده ۱ نگه داشته شد" value="۰ از ۴" />
            <ListRow title="تلفات" value="ثبت نشده" />
          </ListGroup>
        </View>
        <View>
          <SectionHeader title="ثبت تازه" />
          <ActionTiles items={[
            { label: 'تلفات', icon: HeartIcon },
            { label: 'تعویض آب', icon: DropIcon },
            { label: 'یادداشت و عکس', icon: CameraIcon },
            { label: 'زیست‌سنجی', icon: ScalesIcon },
            { label: 'بازماندگی', icon: PercentIcon },
            { label: 'برداشت', icon: BasketIcon },
          ]} />
        </View>
        <View>
          <SectionHeader title="وضعیت دوره" />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}><StatTile label="میانگین وزن" value="۱۲٫۴" unit="گرم" sub="زیست‌سنجی ۳ روز پیش" /></View>
            <View style={{ flex: 1 }}><StatTile label="زی‌توده" value="۱٬۸۶۰" unit="کیلوگرم" tag="تخمینی" /></View>
          </View>
        </View>
      </Screen>
      <Tabs value="ponds" />
    </Phone>
  );
}

function RoundBody({ pond, time, o2, setO2, ask, temp }: { pond: string; time: string; o2: string; setO2: (s: string) => void; ask?: boolean; temp?: string }) {
  const { c } = useAz();
  return (
    <>
      <View style={{ gap: 8 }}>
        <AzText variant="footnote" color="text2">اکسیژن و دمای صبح | {pond === 'استخر ۲' ? '۱' : '۰'} از ۷ وارد شد</AzText>
        <Progress value={pond === 'استخر ۲' ? 1 / 7 : 0} />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <AzText variant="dTitle1" weight={700}>{pond}</AzText>
          <CaretDownIcon size={18} color={c.text2} weight="bold" />
        </View>
        <Chip label={`${time}، الان`} icon={ClockIcon} />
      </View>
      <NumberField
        label="اکسیژن محلول"
        autoFocus={!ask && pond === 'استخر ۱'}
        labelNote="میلی‌گرم در لیتر"
        value={o2}
        onChangeValue={(t) => setO2(t)}
        helper={[pond === 'استخر ۲' ? 'دیروز صبح: ۵٫۶' : 'دیروز صبح: ۵٫۲', 'هشدار زیر ۴٫۰']}
        ask={ask ? { question: 'این عدد با دیروز ۳٫۸ فرق دارد. درست است؟', onConfirm: () => {}, onFix: () => {}, confirmLabel: 'درست است، ذخیره', fixLabel: 'اصلاح' } : undefined}
      />
      <NumberField label="دمای آب" labelNote="درجه سانتی‌گراد" value={temp ?? ''} onChangeValue={() => {}} helper={pond === 'استخر ۲' ? 'دیروز صبح: ۲۸٫۰' : ['دیروز صبح: ۲۸٫۱', 'عادی ۲۰ تا ۳۵']} />
    </>
  );
}

export function Round() {
  const [o2, setO2] = useState('۵٫۶');
  return (
    <Phone id="k2-1" time="6:10">
      <Screen top={<TopBar start={<BackButton />} end={<GlassButton label="اندازه‌گیری نشد" showLabel />} />}>
        <RoundBody pond="استخر ۱" time="۶:۱۰" o2={o2} setO2={setO2} />
        <Button label="ذخیره و استخر بعدی" size="lg" full />
      </Screen>
    </Phone>
  );
}

export function RoundAsk() {
  const [o2, setO2] = useState('۹٫۴');
  return (
    <Phone id="k2-2" time="6:12">
      <Screen scroll={false} top={<TopBar start={<BackButton />} end={<GlassButton label="اندازه‌گیری نشد" showLabel />} />}>
        <RoundBody pond="استخر ۲" time="۶:۱۲" o2={o2} setO2={setO2} ask temp="۲۸٫۳" />
        <View style={{ flex: 1 }} />
        <Button label="ذخیره و استخر بعدی" size="lg" full disabled />
      </Screen>
    </Phone>
  );
}

function Scrim() {
  const { c } = useAz();
  return <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: c.scrim, zIndex: 20 }]} />;
}

export function SkipSheet() {
  const [o2, setO2] = useState('');
  const [why, setWhy] = useState<'broken' | 'empty' | 'noaccess' | 'other'>('broken');
  return (
    <Phone id="k2-5" time="6:20">
      <Screen top={<TopBar start={<BackButton />} end={<GlassButton label="اندازه‌گیری نشد" showLabel />} />}>
        <RoundBody pond="استخر ۴" time="۶:۲۰" o2={o2} setO2={setO2} />
      </Screen>
      <Scrim />
      <View style={{ position: 'absolute', start: 0, end: 0, bottom: 0, zIndex: 30 }}>
        <SheetPanel onClose={() => {}} title="چرا اندازه‌گیری نشد؟" subtitle="استخر ۴" cancelLabel="انصراف">
          <ChoiceList
            options={[{ key: 'empty', label: 'استخر خالی است' }, { key: 'broken', label: 'دستگاه اندازه‌گیری خراب است' }, { key: 'noaccess', label: 'دسترسی نشد' }, { key: 'other', label: 'دلیل دیگر' }]}
            value={why}
            onChange={setWhy}
          />
          <SheetNote>این استخر در دور اکسیژن صبح «اندازه‌گیری نشد» شمرده می‌شود و دلیلش در سابقه می‌ماند.</SheetNote>
          <Button label="ثبت دلیل" size="lg" full />
        </SheetPanel>
      </View>
    </Phone>
  );
}

export function ReviewDialog() {
  return (
    <Phone id="k2-10" time="6:31">
      <Screen top={<TopBar title="بازبینی دور صبح" start={<BackButton />} />}>
        <Banner kind="info" title="آخرین فرصت اصلاح">عددها را یک بار نگاه کنید. بعد از ثبت، فقط صاحب مزرعه می‌تواند اصلاح کند.</Banner>
        <ListGroup>
          {['۱', '۲', '۳', '۴', '۵'].map((n) => <ListRow key={n} title={`استخر ${n}`} value="۵٫۶ | ۲۸٫۱" />)}
        </ListGroup>
        <Button label="ثبت دور" size="lg" full />
      </Screen>
      <Scrim />
      <View style={{ position: 'absolute', top: 0, bottom: 0, start: 0, end: 0, alignItems: 'center', justifyContent: 'center', zIndex: 30 }}>
        <AlertPanel
          title="۱ استخر مانده است"
          message="استخر ۸ هنوز نه عدد دارد و نه دلیل. بعد از ثبت دور، این استخر فقط تا پایان ثبت امروز جداگانه ثبت می‌شود."
          actions={[{ label: 'برگرد و وارد کن', onPress: () => {}, style: 'primary' }, { label: 'همین‌طور ثبت کن', onPress: () => {} }]}
        />
      </View>
    </Phone>
  );
}

export const SCREENS = [Today, Pond, Round, RoundAsk, SkipSheet, ReviewDialog];
export { CheckCircleIcon };
