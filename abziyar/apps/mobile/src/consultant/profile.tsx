import { AzText, BackButton, Button, Card, faDigits, latinDigits, LargeTitle, ListGroup, ListRow, NumberField, Sheet, Switch, TopBar, useAz, LabelValue } from '@abziyar/ui';
import { ThemeCard } from '@/components/theme-choice';
import { ClockIcon, HandCoinsIcon } from '@abziyar/ui';
import { useState } from 'react';
import { View } from 'react-native';
import { SignOutButton } from '@/components/sign-out-button';
import { useSession } from '@/auth/session';
import { appVersion, Avatar, Support } from '@/morning/account';
import { AccountProfile } from '@/morning/profile';
import { formatIranMobile } from '@abziyar/domain';
import { Bar, Person, Verified } from '@/morning/consultants';
import { errorText, list, money, net, percent, useRead, when, year, type ConsultantData, type Earnings } from './data';
import { Caption, DeskHead, Page, useFrame } from './ui';

type Send = (path: string, body?: object) => Promise<void>;
type Settings = { maxPonds: number; maxFarms: number; acceptsExtra: boolean; listed: boolean };

function useSettings(data: ConsultantData, send: Send) {
  const p = data.profile!;
  const [error, setError] = useState('');
  async function save(patch: Partial<Settings>) {
    setError('');
    try {
      await send('/me/consultant/settings', { maxPonds: p.maxPonds, maxFarms: p.maxFarms, acceptsExtra: p.acceptsExtra, listed: p.listed, ...patch });
    } catch (e) {
      setError(errorText(e));
      throw e;
    }
  }
  return { save, error };
}

const topicsLine = (p: NonNullable<ConsultantData['profile']>) => list(p.topics.map((t) => t.replace(' و رشد', '')));
const historyLine = (data: ConsultantData) => {
  const h = data.history!;
  return faDigits(h.farms) + ' مزرعه | ' + faDigits(h.ponds) + ' استخر' + (h.since ? ' | از ' + year(h.since) : '');
};
export const consultantRole = (data: ConsultantData) =>
  ({ name: 'مشاور آبزیار', sub: 'تأییدشده' + (data.history?.since ? ' | از ' + year(data.history.since) : '') });
const free = (data: ConsultantData) => Math.max(0, data.profile!.maxPonds - (data.load?.ponds ?? 0));
const nowLine = (data: ConsultantData) =>
  'الان: ' + faDigits(data.load?.ponds ?? 0) + ' از ' + faDigits(data.profile!.maxPonds) + ' استخر | ' + faDigits(data.load?.farms ?? 0) + ' از ' + faDigits(data.profile!.maxFarms) + ' مزرعه';

/** ش۱-۶: a new fee per pond per month for the team's approval; owners see the old one until then. */
function FeeSheet({ data, send, close }: { data: ConsultantData; send: Send; close: () => void }) {
  const p = data.profile!;
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const fee = Number(latinDigits(text).replace(/\D/g, '')) || 0;
  async function save() {
    setBusy(true);
    try {
      await send('/me/consultant/fee', { fee });
      close();
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
    }
  }
  return (
    <Sheet visible title="هزینه تازه" onClose={close} cancelLabel="انصراف" keepOpen={!!text}>
      <NumberField label="هزینه هر استخر در ماه" labelNote="تومان" value={text} onChangeValue={(t) => setText(t)} grouped validateInteger autoFocus
        helper={(fee ? 'دریافتی شما ' + money(net(fee, data.share)) + ' بعد از سهم ' + percent(data.share) + '   ' : '') + 'الان ' + money(p.fee ?? 0)} />
      <AzText variant="footnote" color="text2">
        {'تا تیم آبزیار تأیید نکند، صاحبان مزرعه همان ' + money(p.fee ?? 0) + ' را می‌بینند. همکاری‌های فعلی و درخواست‌هایی که منتظر پاسخ شما هستند با هزینه قبلی می‌مانند.'}
      </AzText>
      {!!error && <AzText variant="footnote" color="crit">{error}</AzText>}
      <View style={{ flexGrow: 1 }} />
      <Button full size="lg" label="فرستادن برای تأیید آبزیار" loading={busy} disabled={!fee || fee === p.fee || busy} onPress={() => void save()} />
    </Sheet>
  );
}

function MaxSheet({ which, data, save, close }: { which: 'maxPonds' | 'maxFarms'; data: ConsultantData; save: (patch: Partial<Settings>) => Promise<void>; close: () => void }) {
  const p = data.profile!;
  const floor = Math.max(1, which === 'maxPonds' ? data.load?.ponds ?? 0 : data.load?.farms ?? 0);
  const [text, setText] = useState(faDigits(p[which]));
  const n = Number(latinDigits(text)) || 0;
  const [busy, setBusy] = useState(false);
  return (
    <Sheet visible title={which === 'maxPonds' ? 'حداکثر استخر' : 'حداکثر مزرعه'} onClose={close} cancelLabel="انصراف">
      <NumberField label={which === 'maxPonds' ? 'حداکثر استخر' : 'حداکثر مزرعه'} value={text} onChangeValue={(t) => setText(t)} validateInteger autoFocus
        error={n && n < floor ? 'کمتر از کار فعلی‌تان (' + faDigits(floor) + ') نمی‌شود.' : undefined} helper={nowLine(data)} />
      <View style={{ flexGrow: 1 }} />
      <Button full size="lg" label="ذخیره" loading={busy} disabled={n < floor || busy}
        onPress={async () => {
          setBusy(true);
          try {
            await save({ [which]: n });
            close();
          } catch {
            setBusy(false);
          }
        }} />
    </Sheet>
  );
}

/** ش۱-۱ on the phone, ش۱-۷ on the desktop: what owners see in the consultants list, the capacity and the fee. */
export function ProfilePage({ data, send, openEarnings, signOut }: { data: ConsultantData; send: Send; openEarnings: () => void; signOut: () => void }) {
  const { c } = useAz();
  const { wide } = useFrame();
  const p = data.profile!;
  const settings = useSettings(data, send);
  const [sheet, setSheet] = useState<'fee' | 'maxPonds' | 'maxFarms' | null>(null);
  const earnings = useRead<Earnings>(wide ? null : '/me/consultant/earnings');
  const ready = earnings.data?.items.filter((i) => i.state === 'ready').reduce((s, i) => s + i.net, 0) ?? 0;
  const toggle = (k: 'acceptsExtra' | 'listed') => void settings.save({ [k]: !p[k] }).catch(() => {});
  const switches = (
    <ListGroup>
      <ListRow title="درخواست بیشتر از ظرفیت" subtitle="وقتی پر هستید هم صاحب مزرعه بتواند درخواست بفرستد"
        end={<Switch label="درخواست بیشتر از ظرفیت" value={p.acceptsExtra} onValueChange={() => toggle('acceptsExtra')} />} />
      <ListRow title="در فهرست مشاوران دیده شوم"
        end={<Switch label="در فهرست مشاوران دیده شوم" value={p.listed} onValueChange={() => toggle('listed')} />} />
    </ListGroup>
  );
  const load = (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
        <AzText variant="footnote" color="text2">{nowLine(data)}</AzText>
        <AzText variant="footnote" color="text2">{faDigits(free(data)) + ' استخر' + (p.maxFarms ? ' | ' + faDigits(Math.max(0, p.maxFarms - (data.load?.farms ?? 0))) + ' مزرعه' : '') + ' خالی'}</AzText>
      </View>
      <Bar value={(data.load?.ponds ?? 0) / Math.max(p.maxPonds, 1)} />
    </View>
  );
  const pending = p.feeProposed != null && (
    <View style={{ backgroundColor: c.fill1, borderRadius: 16, padding: 14, gap: 6 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <ClockIcon size={18} color={c.text2} />
        <AzText variant="subhead" weight={700}>منتظر تأیید آبزیار</AzText>
      </View>
      <AzText variant="footnote" color="text2">
        {money(p.feeProposed) + ' تومان | دریافتی ' + money(net(p.feeProposed, data.share)) + (p.feeProposedAt ? ' | فرستاده ' + when(p.feeProposedAt) : '')}
      </AzText>
      {p.reviewNote ? <AzText variant="footnote" color="warn">{p.reviewNote}</AzText> : null}
      <Button size={wide ? 'deskSm' : 'sm'} kind="secondary" label="پس گرفتن پیشنهاد" onPress={() => void send('/me/consultant/fee', { fee: null })} />
    </View>
  );
  const sheets = (
    <>
      {sheet === 'fee' && <FeeSheet data={data} send={send} close={() => setSheet(null)} />}
      {(sheet === 'maxPonds' || sheet === 'maxFarms') && <MaxSheet which={sheet} data={data} save={settings.save} close={() => setSheet(null)} />}
    </>
  );
  const error = settings.error ? <AzText variant="footnote" color="crit">{settings.error}</AzText> : null;

  // Desktop, in the signup's language (ش۴-۶): one centred column, who you are on top, then capacity and fee side by side.
  if (wide)
    return (
      <Page>
        <View style={{ width: '100%', gap: 20, paddingBottom: 24 }}>
          <DeskHead title="پروفایل و ظرفیت" sub="آنچه صاحبان مزرعه در فهرست مشاوران می‌بینند" />
          {error}
          <Card style={{ padding: 24 }}>
            {/* Narrow desktop: the support note wraps under the details instead of squeezing them. */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
              <Person large />
              <View style={{ flexGrow: 1, flexShrink: 1, flexBasis: 320, gap: 6, alignItems: 'flex-start' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <AzText variant="dTitle2">{p.fullName}</AzText>
                  <Verified />
                </View>
                <AzText variant="dBody" color="text2">{topicsLine(p) + ' | ' + p.city + (p.years != null ? ' | ' + faDigits(p.years) + ' سال سابقه' : '')}</AzText>
                <AzText variant="dFootnote" color="text2">{'سابقه در آبزیار: ' + historyLine(data)}</AzText>
              </View>
              <View style={{ alignSelf: 'center', flexGrow: 0, flexBasis: 220, maxWidth: 260 }}>
                <AzText variant="dFootnote" color="text3">برای تغییر نام، شهر یا مدرک با پشتیبانی آبزیار تماس بگیرید؛ دوباره بررسی می‌شود.</AzText>
              </View>
            </View>
          </Card>
          {/* Side-by-side cards share one height; the fee card's «دریافتی‌ها» row sits at its foot. */}
          {/* The two cards stand side by side only while each keeps a readable width; narrower, they stack. */}
          <View style={{ flexDirection: 'row', gap: 20, alignItems: 'stretch', flexWrap: 'wrap' }}>
            <Card style={{ flexGrow: 3, flexShrink: 1, flexBasis: 380, padding: 24 }} gap={16}>
              <AzText variant="dTitle3">ظرفیت</AzText>
              <View style={{ flexDirection: 'row', gap: 16 }}>
                <View style={{ flex: 1 }}><DeskMax label="حداکثر استخر" value={p.maxPonds} floor={Math.max(1, data.load?.ponds ?? 0)} save={(n) => settings.save({ maxPonds: n })} /></View>
                <View style={{ flex: 1 }}><DeskMax label="حداکثر مزرعه" value={p.maxFarms} floor={Math.max(1, data.load?.farms ?? 0)} save={(n) => settings.save({ maxFarms: n })} /></View>
              </View>
              {load}
              {switches}
            </Card>
            <Card style={{ flexGrow: 2, flexShrink: 1, flexBasis: 300, padding: 24 }} gap={14}>
              <AzText variant="dTitle3">هزینه، هر استخر در ماه</AzText>
              <LabelValue desk label="هزینه تأییدشده" value={money(p.fee ?? 0) + ' تومان'} />
              <LabelValue desk label={'دریافتی شما، بعد از سهم ' + percent(data.share)} value={money(net(p.fee ?? 0, data.share)) + ' تومان'} />
              {pending || <View style={{ alignItems: 'flex-start' }}><Button size="deskSm" kind="secondary" label="پیشنهاد هزینه تازه" onPress={() => setSheet('fee')} /></View>}
              <View style={{ height: 1, backgroundColor: c.border, marginTop: 'auto', marginBottom: 2 }} />
              <ListRow title="دریافتی‌ها" subtitle="پرداخت‌ها و صورت‌حساب‌ها" chevron onPress={openEarnings} lead={<HandCoinsIcon size={22} color={c.accentText} />} />
            </Card>
          </View>
        </View>
        {sheets}
      </Page>
    );

  // Mahdi, 2026-12-09: the phone keeps «پروفایل» as its own tab; «بیشتر» (MorePhone) is the other roles' page.
  return (
    <Page top={<LargeTitle title="پروفایل" subtitle="آنچه صاحبان مزرعه در فهرست مشاوران می‌بینند" />}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Person large />
        <View style={{ flex: 1, gap: 4, alignItems: 'flex-start' }}>
          <AzText variant="title2" weight={700}>{p.fullName}</AzText>
          <Verified />
          <AzText variant="footnote" color="text2">{topicsLine(p) + ' | ' + p.city}</AzText>
        </View>
      </View>
      {error}
      <Caption>ظرفیت</Caption>
      <ListGroup>
        <ListRow title="حداکثر استخر" value={faDigits(p.maxPonds)} chevron onPress={() => setSheet('maxPonds')} />
        <ListRow title="حداکثر مزرعه" value={faDigits(p.maxFarms)} chevron onPress={() => setSheet('maxFarms')} />
      </ListGroup>
      {load}
      {switches}
      <Caption>هزینه</Caption>
      <ListGroup>
        <ListRow title="هزینه مشاوره" subtitle="هر استخر در ماه | تأییدشده آبزیار" value={money(p.fee ?? 0) + ' تومان'} chevron onPress={() => setSheet('fee')} />
        <ListRow title="دریافتی شما" subtitle={'بعد از سهم ' + percent(data.share) + ' آبزیار'} value={money(net(p.fee ?? 0, data.share)) + ' تومان'} />
        <ListRow title="دریافتی‌ها" subtitle={'آماده پرداخت ' + money(ready) + ' تومان'} chevron onPress={openEarnings}
          lead={<HandCoinsIcon size={24} color={c.accentText} />} />
      </ListGroup>
      {pending}
      <Caption>سابقه</Caption>
      <ListGroup>
        <ListRow title="سال‌های سابقه" subtitle="نوشته خودتان؛ با همین توضیح دیده می‌شود" value={p.years != null ? faDigits(p.years) + ' سال' : '—'} />
        <ListRow title="سابقه در آبزیار" value={historyLine(data)} />
      </ListGroup>
      {sheets}
    </Page>
  );
}


/**
 * «بیشتر» on the consultant's phone (Mahdi, 2026-12-09: «همه پنل‌ها یکسان»): who you are, the earnings, theme, help,
 * sign out at the foot, and its pages under a top bar with «بیشتر» to go back, the same as the other roles'.
 */
export function MorePhone({ data, signOut, openEarnings }: { data: ConsultantData; signOut: () => void; openEarnings: () => void }) {
  const [sub, setSub] = useState<'main' | 'account' | 'support' | 'about'>('main');
  const me = useSession();
  const user = me.status === 'signedIn' ? me.me?.user : undefined;
  const earnings = useRead<Earnings>('/me/consultant/earnings');
  const ready = earnings.data?.items.filter((i) => i.state === 'ready').reduce((s, i) => s + i.net, 0) ?? 0;
  const main = () => setSub('main');
  if (sub === 'account')
    return (
      <Page>
        <AccountProfile wide={false} back={main} backLabel="بیشتر" signOut={signOut} otherRoles={[consultantRole(data)]} />
      </Page>
    );
  if (sub !== 'main')
    return (
      <Page top={<TopBar title={sub === 'support' ? 'تماس با پشتیبانی' : 'درباره'} start={<BackButton label="بیشتر" onPress={main} />} />}>
        {sub === 'support' ? <Support /> : <ListGroup><ListRow title="آبزیار" value={'نسخه ' + appVersion} /></ListGroup>}
      </Page>
    );
  return (
    <Page top={<LargeTitle title="بیشتر" />}>
      <View style={{ gap: 16, flexGrow: 1 }}>
        <ListGroup>
          <ListRow title={user?.fullName ?? data.profile?.fullName ?? ''} subtitle={'مشاور | ⁦' + formatIranMobile(user?.mobile ?? '') + '⁩'}
            lead={<Avatar name={user?.fullName} />} onPress={() => setSub('account')} />
        </ListGroup>
        <ListGroup>
          <ListRow title="دریافتی‌ها" subtitle={ready ? 'آماده پرداخت ' + money(ready) + ' تومان' : undefined} onPress={openEarnings} />
        </ListGroup>
        <ThemeCard />
        <ListGroup>
          <ListRow title="تماس با پشتیبانی" onPress={() => setSub('support')} />
          <ListRow title="درباره" value={'نسخه ' + appVersion} onPress={() => setSub('about')} />
        </ListGroup>
        <View style={{ flexGrow: 1 }} />
        <SignOutButton danger onConfirm={signOut} />
      </View>
    </Page>
  );
}

/** ش۱-۷: a maximum typed in place; saved when the field is left, never under the current work. */
function DeskMax({ label, value, floor, save }: { label: string; value: number; floor: number; save: (n: number) => Promise<void> }) {
  const [text, setText] = useState(faDigits(value));
  const n = Number(latinDigits(text)) || 0;
  const bad = n < floor;
  return (
    <NumberField desk label={label} value={text} validateInteger onChangeValue={(t) => setText(t)}
      error={bad && text ? 'کمتر از کار فعلی‌تان (' + faDigits(floor) + ') نمی‌شود.' : undefined}
      onBlur={() => {
        if (!bad && n !== value) void save(n).catch(() => setText(faDigits(value)));
        else if (bad) setText(faDigits(value));
      }} />
  );
}

/**
 * «حساب من» for the consultant on the desktop (the name at the foot of the sidebar), the same grouped page as the
 * other roles' (ع۱-۱ «همین صفحه برای همه نقش‌ها»), full width like theirs: who you are, theme, support, about, sign out. The consultant's
 * profile and capacity stay on their own page.
 */
export function AccountPage({ signOut, role, otherRoles, support = true }: {
  signOut: () => void;
  /** The role on the person row, e.g. مشاور or تیم آبزیار. */
  role: string;
  /** Roles that are not a farm membership, for the «نقش‌ها» card. */
  otherRoles: { name: string; sub: string }[];
  /** The Abziyar team is the support: it has no «تماس با پشتیبانی» row. */
  support?: boolean;
}) {
  const s = useSession();
  const me = s.status === 'signedIn' ? s.me : null;
  const [sub, setSub] = useState<'menu' | 'profile' | 'support' | 'about'>('menu');
  const back = () => setSub('menu');
  const head = (title: string) => (
    <View style={{ gap: 8, alignItems: 'flex-start' }}>
      <Button size="deskSm" kind="plain" label="حساب کاربری" onPress={back} />
      <AzText variant="dTitle1" accessibilityRole="header">{title}</AzText>
    </View>
  );
  return (
    <Page>
      <View style={{ width: '100%', gap: 16, paddingBottom: 24 }}>
        {sub === 'profile' ? (
          <AccountProfile wide back={back} signOut={signOut} otherRoles={otherRoles} />
        ) : sub === 'support' ? (
          <>{head('تماس با پشتیبانی')}<Support /></>
        ) : sub === 'about' ? (
          <>{head('درباره')}<ListGroup><ListRow title="آبزیار" value={'نسخه ' + appVersion} /></ListGroup></>
        ) : (
          <>
            <AzText variant="dTitle1" accessibilityRole="header">حساب کاربری</AzText>
            <ListGroup>
              <ListRow title={me?.user.fullName ?? ''} subtitle={role + ' | ⁦' + (me ? formatIranMobile(me.user.mobile) : '') + '⁩'} lead={<Avatar name={me?.user.fullName} />} chevron
                onPress={() => setSub('profile')} />
            </ListGroup>
            <ThemeCard />
            <ListGroup>
              {support && <ListRow title="تماس با پشتیبانی" chevron onPress={() => setSub('support')} />}
              <ListRow title="درباره" value={'نسخه ' + appVersion} chevron onPress={() => setSub('about')} />
            </ListGroup>
            <SignOutButton danger onConfirm={signOut} />
          </>
        )}
      </View>
    </Page>
  );
}
