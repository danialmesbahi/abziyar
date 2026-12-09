import { useEffect, useId, useRef, useState } from 'react';
import { Platform, View } from 'react-native';
import { formatIranMobile, normalizeIranMobile, toPersianDigits, typeIranMobile } from '@abziyar/domain';
import {
  AlertDialog,
  AzText,
  BackButton,
  Button,
  Card,
  faDigits,
  InlineWarning,
  ListGroup,
  ListRow,
  MotionModal,
  SectionHeader,
  Sheet,
  TextField,
  TopBar,
  useAz,
  PageHeader,
  InfoRow,
  StatusPill,
} from '@abziyar/ui';
import { DeviceMobileIcon, LaptopIcon, PhoneIcon, PlantIcon, SignOutIcon, UserIcon } from '@abziyar/ui';
import { SignOutAction } from '@/components/sign-out-button';
import { OtpInput } from '@/components/otp-input';
import { DeskTable } from '@/components/desk-table';
import { usePhoneCaret } from '@/components/phone-caret';
import { farmRoleNames } from '@/auth/farm-roles';
import { type Me, useSession } from '@/auth/session';
import { ApiError, errorMessage } from '@/utils/api';
import { Avatar, pendingCounts } from './account';

type Device = { id: string; label: string | null; current: boolean; lastSeenAt: string | null; createdAt: string };
type MeFarm = Me['farms'][number] & { invitedBy?: string | null };

const longDay = (s: string) => new Intl.DateTimeFormat('fa-IR', { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(s));
const clock = (d: Date) => new Intl.DateTimeFormat('fa-IR', { hour: 'numeric', minute: '2-digit' }).format(d);
/** «الان», «امروز ۸:۱۰», «دیروز ۱۸:۲۰», «۲۰ مهر» (ع۱-۱, ع۱-۴). */
function seen(iso: string | null) {
  if (!iso) return '';
  const d = new Date(iso);
  const ago = Date.now() - d.getTime();
  if (ago < 120_000) return 'الان';
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  if (d >= start) return 'امروز ' + clock(d);
  if (d.getTime() >= start.getTime() - 86_400_000) return 'دیروز ' + clock(d);
  return new Intl.DateTimeFormat('fa-IR', { day: 'numeric', month: 'long' }).format(d);
}
/** A session's label: «وب: Chrome روی مک» for a browser, the phone's model for the app. */
function device(label: string | null) {
  if (label?.startsWith('وب')) return { kind: 'وب', name: label.replace(/^وب:?\s*/, '') || 'مرورگر' };
  return { kind: 'اپ', name: label || 'گوشی' };
}

/**
 * Board ع۱-۳: signing out with records still on the phone. «اول ارسال کن، بعد خروج» sends and leaves only once all of
 * them arrived; leaving anyway repeats the number. With nothing queued, a plain confirmation.
 */
export function SignOutDialog({ visible, onClose, user, farm, day, signOut, sendAll }: {
  visible: boolean; onClose: () => void; user?: string; farm?: string; day?: string;
  signOut: () => void; sendAll?: () => void;
}) {
  const [pending, setPending] = useState(0);
  const [sending, setSending] = useState(false);
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    if (!visible || !user || !farm || !day) return;
    setLeft(null);
    void pendingCounts(user, farm, day).then((p) => setPending(p.total)).catch(() => setPending(0));
  }, [visible, user, farm, day]);
  async function sendThenExit() {
    if (sending || !user || !farm || !day) return;
    setSending(true);
    sendAll?.();
    let total = pending;
    for (let i = 0; i < 12 && total > 0; i++) {
      await new Promise((r) => setTimeout(r, 1500));
      total = (await pendingCounts(user, farm, day).catch(() => ({ total }))).total;
    }
    setSending(false);
    setPending(total);
    if (total === 0) signOut();
    else setLeft(total);
  }
  const n = faDigits(pending);
  return (
    <AlertDialog
      visible={visible}
      title={pending ? n + ' ثبت هنوز ارسال نشده' : 'خروج از حساب؟'}
      message={
        pending
          ? (left != null ? 'اینترنت نیست یا ارسال کامل نشد؛ ' + faDigits(left) + ' ثبت هنوز روی گوشی است. ' : '') +
            'اگر حالا خارج شوید، این ' + n + ' ثبت روی همین گوشی می‌مانند و تا شما دوباره با همین حساب وارد نشوید، به صاحب مزرعه نمی‌رسند.'
          // Same shape as ع۱-۳ with an empty queue: what leaving means, then the exit and staying.
          : 'همه ثبت‌های این گوشی به سرور رسیده‌اند. برای ثبت دوباره باید با کد پیامکی وارد شوید.'
      }
      onDismiss={() => { if (!sending) onClose(); }}
      actions={pending ? [
        { label: sending ? 'در حال ارسال…' : 'اول ارسال کن، بعد خروج', style: 'primary', onPress: () => void sendThenExit() },
        { label: 'خروج، ' + n + ' ثبت روی گوشی می‌ماند', style: 'default', onPress: signOut },
        { label: 'ماندن در حساب', style: 'default', onPress: onClose },
      ] : [
        { label: 'خروج از حساب', style: 'destructivePrimary', onPress: signOut },
        { label: 'ماندن در حساب', style: 'default', onPress: onClose },
      ]}
    />
  );
}

/** Board ع۱-۲: a new number, a code to it, then sign-in moves there. Phone: its own page; desktop: a window. */
function MobileChange({ wide, current, onDone, onClose }: { wide: boolean; current: string; onDone: () => void; onClose: () => void }) {
  const { authed } = useSession();
  const { c, shadow } = useAz();
  const [mobile, setMobile] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [challenge, setChallenge] = useState<{ challengeId: string; resendIn: number; at: number } | null>(null);
  const [code, setCode] = useState('');
  const [now, setNow] = useState(Date.now());
  const fieldId = useId();
  usePhoneCaret(fieldId, !wide && !challenge, c.focus);
  const shown = typeIranMobile(mobile);
  const normal = normalizeIranMobile(shown);
  useEffect(() => {
    if (!challenge) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [challenge]);
  async function request() {
    if (!normal || busy) return;
    setBusy(true);
    setError('');
    try {
      const r = await authed<{ challengeId: string; resendIn: number }>('/auth/mobile/request', { method: 'POST', body: { mobile: shown } });
      setChallenge({ ...r, at: Date.now() });
      setCode('');
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  async function verify(value: string) {
    if (!challenge || busy) return;
    setBusy(true);
    setError('');
    try {
      await authed('/auth/mobile/verify', { method: 'POST', body: { challengeId: challenge.challengeId, code: value } });
      onDone();
    } catch (e) {
      setError(e instanceof ApiError && e.code === 'otp_wrong' ? 'کد درست نیست' : errorMessage(e));
      setCode('');
    } finally {
      setBusy(false);
    }
  }
  const wait = challenge ? Math.max(0, Math.ceil((challenge.at + challenge.resendIn * 1000 - now) / 1000)) : 0;
  const numberStep = (
    <>
      <AzText variant="subhead" color="text2">
        {'شماره فعلی: '}
        <AzText variant="subhead" color="text2" style={{ writingDirection: 'ltr' }}>{'⁦' + formatIranMobile(current) + '⁩'}</AzText>
      </AzText>
      <TextField
        nativeID={fieldId}
        label="شماره تازه"
        desk={wide}
        value={shown}
        onChangeText={(v) => {
          const digits = (t: string) => t.replace(/\s/g, '');
          if (v.length < shown.length && digits(v) === digits(shown)) v = digits(v).slice(0, -1);
          setMobile(v);
          setError('');
        }}
        placeholder={toPersianDigits('0935 210 4477')}
        keyboardType="phone-pad"
        textContentType="telephoneNumber"
        autoFocus
        ltr
        error={error || undefined}
        onSubmitEditing={() => void request()}
      />
      <AzText variant="footnote" color="text2">
        یک کد به شماره تازه فرستاده می‌شود. بعد از تأیید، ورود فقط با شماره تازه است و به شماره قبلی و صاحب مزرعه پیامک خبر می‌رود.
      </AzText>
      {!wide && <View style={{ flexGrow: 1 }} />}
      <View style={wide ? { flexDirection: 'row', gap: 8, justifyContent: 'flex-end' } : undefined}>
        <Button label="فرستادن کد به شماره تازه" full={!wide} size={wide ? 'desk' : 'lg'} disabled={!normal || busy} loading={busy} onPress={() => void request()} />
        {wide && <Button label="انصراف" kind="secondary" size="desk" onPress={onClose} />}
      </View>
    </>
  );
  const codeStep = challenge && (
    <>
      <AzText variant="subhead" color="text2">
        {'کد ' + toPersianDigits('5') + ' رقمی به '}
        <AzText variant="subhead" color="text2" style={{ writingDirection: 'ltr' }}>{'⁦' + formatIranMobile(normal ?? shown) + '⁩'}</AzText>
        {' فرستاده شد.'}
      </AzText>
      <OtpInput length={5} value={code} error={!!error} disabled={busy} checking={busy && code.length === 5}
        onChange={(v) => { setCode(v); setError(''); if (v.length === 5) void verify(v); }} />
      {!!error && <AzText variant="footnote" weight={600} color="crit" align="center">{error}</AzText>}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        {wait > 0 ? (
          <AzText variant="footnote" color="text2">{'ارسال دوباره تا ' + toPersianDigits(Math.floor(wait / 60) + ':' + String(wait % 60).padStart(2, '0'))}</AzText>
        ) : (
          <Button kind="plain" size={wide ? 'deskSm' : 'md'} label="ارسال دوباره" onPress={() => void request()} disabled={busy} />
        )}
        <Button kind="plain" size={wide ? 'deskSm' : 'md'} label="شماره را عوض کنید" onPress={() => { setChallenge(null); setError(''); }} />
      </View>
    </>
  );
  if (wide) return (
    <MotionModal visible maxWidth={480} onClose={onClose} keepOpen={!!mobile}>
      <View style={{ backgroundColor: c.raised, borderRadius: 22, padding: 24, gap: 16, boxShadow: shadow['3'] }}>
        <AzText variant="dTitle2">{challenge ? 'کد تأیید' : 'شماره تازه'}</AzText>
        {challenge ? codeStep : numberStep}
      </View>
    </MotionModal>
  );
  return (
    <View style={{ flex: 1, gap: 16 }}>
      <View style={{ marginHorizontal: -16, marginTop: -2, marginBottom: -8 }}>
        <TopBar title={challenge ? 'کد تأیید' : 'شماره تازه'}
          start={<BackButton label={challenge ? 'شماره تازه' : 'حساب من'} onPress={() => (challenge ? setChallenge(null) : onClose())} />} />
      </View>
      {challenge ? codeStep : numberStep}
    </View>
  );
}

/** ع۱-۱: the name on the phone, in a sheet; ع۱-۴ edits it in place and saves on leaving the field. */
function useNameSave() {
  const { authed } = useSession();
  return async (name: string) => {
    await authed('/me/profile', { method: 'POST', body: { fullName: name } });
  };
}

/** Boards ع۱-۱ (phone) and ع۱-۴ (desktop): who I am, my roles and the devices signed in with this account. */
export function AccountProfile({ wide, back, signOut, sendAll, user, farm, day, otherRoles = [], backLabel = 'بیشتر' }: {
  wide: boolean; back: () => void; signOut: () => void; sendAll?: () => void; user?: string; farm?: string; day?: string;
  /** Roles that are not a farm membership, such as the consultant's, listed before the farm roles. */
  otherRoles?: { name: string; sub: string }[];
  /** The phone back button's label: the page this one was opened from. */
  backLabel?: string;
}) {
  const s = useSession();
  const { c } = useAz();
  const { authed } = s;
  const me = s.status === 'signedIn' ? s.me : null;
  const save = useNameSave();
  const [devices, setDevices] = useState<Device[] | null>(null);
  const [error, setError] = useState('');
  const [target, setTarget] = useState<Device | 'others' | null>(null);
  const [version, reload] = useState(0);
  const [nameEdit, setNameEdit] = useState<string | null>(null);
  const [name, setName] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [nameError, setNameError] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const onSignOut = () => setLeaving(true);
  const leaveDialog = <SignOutDialog visible={leaving} onClose={() => setLeaving(false)} user={user} farm={farm} day={day} signOut={signOut} sendAll={sendAll} />;
  const [mobile, setMobile] = useState<string | null>(null);
  const [farms, setFarms] = useState<MeFarm[] | null>(null);
  const lastName = useRef<string | null>(null);
  useEffect(() => {
    let active = true;
    void authed<Device[]>('/auth/devices')
      .then((d) => { if (active) { setDevices(d); setError(''); } })
      .catch(() => { if (active) setError('فهرست دستگاه‌ها دریافت نشد.'); });
    // The session keeps a cached profile; this page reads the fresh one for «دعوت …» and a just-saved name.
    void authed<Me & { farms: MeFarm[] }>('/me').then((m) => {
      if (!active) return;
      setFarms(m.farms);
      setName((n) => n ?? m.user.fullName);
      setMobile(m.user.mobile);
    }).catch(() => {});
    return () => { active = false; };
  }, [authed, version]);
  if (!me) return null;
  const currentName = name ?? me.user.fullName ?? '';
  const currentMobile = mobile ?? me.user.mobile;
  const shownName = currentName || formatIranMobile(currentMobile);
  const roles = (farms ?? me.farms) as MeFarm[];
  const roleNames = [...new Set(roles.flatMap(farmRoleNames))].join('، ');
  async function commitName(value: string) {
    const v = value.trim();
    if (v === (lastName.current ?? currentName) || !v) return true;
    try {
      await save(v);
      lastName.current = v;
      setName(v);
      setSavedAt(new Date());
      setNameError('');
      return true;
    } catch (e) {
      setNameError(errorMessage(e));
      return false;
    }
  }
  const roleSub = (f: MeFarm) => [f.name, f.joinedAt ? 'از ' + longDay(f.joinedAt) : '', f.invitedBy ? 'دعوت ' + f.invitedBy : ''].filter(Boolean).join(' | ');
  const revokeDialog = (
    <AlertDialog
      visible={!!target}
      title={target === 'others' ? 'همهٔ دستگاه‌های دیگر بیرون شوند؟' : 'این دستگاه از حساب شما بیرون شود؟'}
      message={target === 'others' ? 'روی همهٔ آن‌ها باید دوباره با کد پیامکی وارد شد. همین دستگاه وارد می‌ماند.' : 'برای استفادهٔ دوباره روی آن دستگاه، باید دوباره با کد پیامکی وارد شد.'}
      onDismiss={() => setTarget(null)}
      actions={[
        { label: 'انصراف', style: 'default', onPress: () => setTarget(null) },
        {
          label: target === 'others' ? 'بله، همه بیرون شوند' : 'بله، بیرون شود',
          style: 'destructive',
          onPress: () => {
            const t = target;
            setTarget(null);
            if (!t) return;
            void authed(t === 'others' ? '/auth/devices/revoke-others' : '/auth/devices/' + t.id + '/revoke', { method: 'POST' })
              .then(() => reload((n) => n + 1))
              .catch(() => setError('خروج دستگاه انجام نشد.'));
          },
        },
      ]}
    />
  );
  const changed = () => { setMobileOpen(false); reload((n) => n + 1); };
  if (mobileOpen && !wide) return <MobileChange wide={false} current={currentMobile} onClose={() => setMobileOpen(false)} onDone={changed} />;

  // Mahdi, 2026-12-09: the people using this are 40 and older, some much older, so every fact sits in its own large row
  // with a plain label and its own button. The desktop uses the full width like every other page (cards side by side);
  // the phone stacks the same cards.
  const others = (devices ?? []).filter((d) => !d.current);
  const here = Platform.OS === 'web' ? 'همین مرورگر' : 'همین گوشی';
  const btn = wide ? 'desk' : 'sm';
  const half = wide ? { flex: 1, minWidth: 360 } : undefined;
  const deviceIcon = (name: string) => (/مک|ویندوز|mac|windows|linux|لپ/i.test(name) ? LaptopIcon : DeviceMobileIcon);
  const hero = (
    <Card variant="hero" gap={0}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
        <Avatar large name={currentName} />
        {/* Mahdi, 2026-12-09: the phone sits right under the name, labelled, on the same right edge. With no role the
            line held only the number, which turned the line left-to-right and pushed it to the far edge. */}
        <View style={{ flex: 1, minWidth: 160, gap: 6 }}>
          <AzText variant={wide ? 'dTitle2' : 'title2'}>{shownName}</AzText>
          {roleNames ? <AzText variant={wide ? 'dBody' : 'subhead'} color="text2">{roleNames}</AzText> : null}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <PhoneIcon size={wide ? 16 : 18} color={c.text2} />
            <AzText variant={wide ? 'dBody' : 'subhead'} color="text2">{'\u200fموبایل: ⁦' + formatIranMobile(currentMobile) + '⁩'}</AzText>
          </View>
        </View>
      </View>
    </Card>
  );
  const info = (
    <Card title="اطلاعات شما" gap={0} style={half}>
      <InfoRow first icon={UserIcon} label="نام و نام خانوادگی" value={shownName}
        note={savedAt ? 'ذخیره شد، ساعت ' + clock(savedAt) : undefined}
        action={<Button kind="secondary" size={btn} label="تغییر نام" onPress={() => setNameEdit(currentName)} />} />
      <InfoRow icon={PhoneIcon} label="شماره موبایل" value={'‏⁦' + formatIranMobile(currentMobile) + '⁩'} note="کد ورود به این شماره پیامک می‌شود"
        action={<Button kind="secondary" size={btn} label="تغییر شماره" onPress={() => setMobileOpen(true)} />} />
    </Card>
  );
  const farmsCard = (
    <Card title="مزرعه‌ها و نقش شما" gap={0} style={half}>
      {otherRoles.map((r, i) => <InfoRow key={r.name} first={i === 0} icon={UserIcon} label="نقش" value={r.name} note={r.sub} />)}
      {roles.map((f, i) => (
        <InfoRow key={f.id} first={!otherRoles.length && i === 0} icon={PlantIcon} label={farmRoleNames(f).join('، ')} value={f.name}
          note={[f.joinedAt ? 'از ' + longDay(f.joinedAt) : '', f.invitedBy ? 'با دعوت ' + f.invitedBy : ''].filter(Boolean).join(' | ') || undefined} />
      ))}
      {roles.some((f) => f.role === 'owner') && (
        <AzText variant="footnote" color="text2" style={{ paddingTop: 10 }}>برای دادن مزرعه به شخص دیگر، با پشتیبانی آبزیار تماس بگیرید.</AzText>
      )}
    </Card>
  );
  const devicesCard = (
    <Card title="دستگاه‌هایی که با حساب شما وارد شده‌اند" gap={0}
      titleEnd={wide && others.length > 1 ? <Button kind="secondary" size="deskSm" label="بیرون کردن همهٔ دستگاه‌های دیگر" onPress={() => setTarget('others')} /> : undefined}>
      <AzText variant="footnote" color="text2" style={{ paddingBottom: 4 }}>اگر دستگاهی را نمی‌شناسید، «بیرون کردن» را بزنید تا دیگر به حساب شما دسترسی نداشته باشد.</AzText>
      {!!error && (
        <View style={{ gap: 8, paddingVertical: 8 }}>
          <InlineWarning>{error}</InlineWarning>
          <Button label="دوباره" kind="plain" onPress={() => reload((n) => n + 1)} />
        </View>
      )}
      {devices?.map((d, i) => {
        const { kind, name: dn } = device(d.label);
        return (
          <InfoRow key={d.id} first={i === 0} icon={deviceIcon(dn)}
            label={d.current ? here : kind === 'وب' ? 'مرورگر' : 'اپ آبزیار'}
            value={dn}
            note={d.current ? 'همین الان در حال استفاده' : 'آخرین استفاده: ' + seen(d.lastSeenAt ?? d.createdAt)}
            action={d.current ? <StatusPill tone="brand" label="همین دستگاه" /> : <Button kind="secondary" size={btn} label="بیرون کردن" onPress={() => setTarget(d)} />} />
        );
      })}
      {!wide && others.length > 1 && (
        <View style={{ paddingTop: 12 }}>
          <Button kind="secondary" full label="بیرون کردن همهٔ دستگاه‌های دیگر" onPress={() => setTarget('others')} />
        </View>
      )}
    </Card>
  );
  return (
    <View style={{ gap: 16, flexGrow: 1 }}>
      {wide ? (
        <PageHeader title="حساب من" sub="نام و شماره شما، مزرعه‌هایتان و دستگاه‌هایی که با حساب شما وارد شده‌اند"
          actions={<Button size="desk" kind="destructive" icon={SignOutIcon} label="خروج از حساب" onPress={onSignOut} />} />
      ) : (
        <View style={{ marginHorizontal: -16, marginTop: -2, marginBottom: -8 }}>
          <TopBar title="حساب من" start={<BackButton label={backLabel} onPress={back} />} />
        </View>
      )}
      {hero}
      {wide ? <View style={{ flexDirection: 'row', gap: 16, alignItems: 'stretch', flexWrap: 'wrap' }}>{info}{farmsCard}</View> : <>{info}{farmsCard}</>}
      {devicesCard}
      {!wide && (
        <>
          <View style={{ flexGrow: 1, minHeight: 8 }} />
          <SignOutAction danger onPress={onSignOut} />
        </>
      )}
      {mobileOpen && wide && <MobileChange wide current={currentMobile} onClose={() => setMobileOpen(false)} onDone={changed} />}
      <Sheet visible={nameEdit != null} title="تغییر نام" cancelLabel="انصراف" doneLabel="ذخیره" height={300}
        doneDisabled={!nameEdit || nameEdit.trim().length < 2}
        onClose={() => { setNameEdit(null); setNameError(''); }}
        onDone={() => void commitName(nameEdit ?? '').then((ok) => { if (ok) setNameEdit(null); })}>
        <TextField label="نام و نام خانوادگی" desk={wide} value={nameEdit ?? ''} onChangeText={(v) => { setNameEdit(v); setNameError(''); }} autoFocus
          error={nameError || undefined} helper="همکاران و صاحب مزرعه شما را با این نام می‌بینند." />
        <View style={{ flexGrow: 1 }} />
        <View />
      </Sheet>
      {revokeDialog}
      {leaveDialog}
    </View>
  );
}
