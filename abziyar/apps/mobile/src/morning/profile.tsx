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
} from '@abziyar/ui';
import { SignOutAction } from '@/components/sign-out-button';
import { SignOutIcon } from 'phosphor-react-native';
import { OtpInput } from '@/components/otp-input';
import { DeskTable } from '@/components/desk-table';
import { ThemeCard } from '@/components/theme-choice';
import { usePhoneCaret } from '@/components/phone-caret';
import { farmRoleNames } from '@/auth/farm-roles';
import { type Me, useSession } from '@/auth/session';
import { ApiError, errorMessage } from '@/utils/api';
import { appVersion, Avatar, pendingCounts } from './account';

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
export function AccountProfile({ wide, back, signOut, sendAll, user, farm, day, support, about }: {
  wide: boolean; back: () => void; signOut: () => void; sendAll?: () => void; user?: string; farm?: string; day?: string;
  /** Desktop only: the sidebar name opens this page directly, so support and «درباره» live at its foot. */
  support?: () => void; about?: () => void;
}) {
  const s = useSession();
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
      title={target === 'others' ? 'خروج همه دستگاه‌های دیگر؟' : 'خروج این دستگاه از حساب؟'}
      message={target === 'others' ? 'همه دستگاه‌ها جز همین یکی دوباره باید وارد شوند.' : undefined}
      onDismiss={() => setTarget(null)}
      actions={[
        { label: 'انصراف', style: 'default', onPress: () => setTarget(null) },
        {
          label: target === 'others' ? 'خروج همه دستگاه‌های دیگر' : 'خروج این دستگاه',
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

  if (wide) {
    const others = (devices ?? []).filter((d) => !d.current);
    return (
      <View style={{ gap: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
          <View style={{ gap: 4 }}>
            <AzText variant="dTitle1" accessibilityRole="header">حساب من</AzText>
            <AzText variant="subhead" color="text2">از نام بالای ستون کناری باز می‌شود</AzText>
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 16, alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <Card gap={12} style={{ flex: 1, minWidth: 340 }}>
            <AzText variant="footnote" color="text2">مشخصات</AzText>
            <TextField label="نام" desk value={nameEdit ?? currentName} onChangeText={setNameEdit}
              onBlur={() => { if (nameEdit != null) void commitName(nameEdit).then((ok) => { if (ok) setNameEdit(null); }); }}
              error={nameError || undefined}
              helper={'با بیرون آمدن از خانه ذخیره می‌شود' + (savedAt ? ' | ذخیره شد ' + clock(savedAt) : '')} />
            <TextField label="شماره موبایل" desk readOnly confirmedNumber ltr value={formatIranMobile(currentMobile)} />
            <Button size="desk" kind="secondary" full label="عوض کردن شماره" onPress={() => setMobileOpen(true)} />
          </Card>
          <Card gap={12} style={{ flex: 1, minWidth: 340 }}>
            <AzText variant="footnote" color="text2">نقش‌ها</AzText>
            {roles.map((f) => (
              <View key={f.id} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
                <AzText variant="dBody" color="text2">{farmRoleNames(f).join('، ')}</AzText>
                <AzText variant="dBody">{roleSub(f)}</AzText>
              </View>
            ))}
            {roles.some((f) => f.role === 'owner') && (
              <AzText variant="footnote" color="text2">مالکیت مزرعه را فقط تیم آبزیار جابه‌جا می‌کند.</AzText>
            )}
          </Card>
        </View>
        <Card gap={12}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <AzText variant="dTitle2">دستگاه‌ها</AzText>
            {others.length > 0 && <Button size="deskSm" kind="secondary" label="خروج از همه دستگاه‌های دیگر" onPress={() => setTarget('others')} />}
          </View>
          {!!error && <InlineWarning>{error}</InlineWarning>}
          {devices && (
            <DeskTable columns={[3, 3, 2, 1]} head={['دستگاه', 'نوع', 'آخرین فعالیت', '']}
              rows={devices.map((d) => {
                const { kind, name: dn } = device(d.label);
                return {
                  key: d.id,
                  cells: [dn, kind + (d.current ? ' | ' + (Platform.OS === 'web' ? 'همین مرورگر' : 'همین گوشی') : ''),
                    d.current ? 'الان' : seen(d.lastSeenAt ?? d.createdAt),
                    d.current ? '' : <Button size="deskSm" kind="plain" label="خروج" onPress={() => setTarget(d)} />],
                };
              })} />
          )}
        </Card>
        <ThemeCard />
        {/* Support, «درباره» and the app's sign-out (exit icon, red) share the row at the foot of the page. */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          {support && <Button size="deskSm" kind="secondary" label="تماس با پشتیبانی" onPress={support} />}
          {about && <Button size="deskSm" kind="plain" label={'درباره | نسخه ' + appVersion} onPress={about} />}
          <View style={{ flex: 1 }} />
          <Button size="deskSm" kind="plain" danger icon={SignOutIcon} label="خروج از حساب" onPress={onSignOut} />
        </View>
        {mobileOpen && <MobileChange wide current={currentMobile} onClose={() => setMobileOpen(false)} onDone={changed} />}
        {revokeDialog}
        {leaveDialog}
      </View>
    );
  }

  return (
    <View style={{ gap: 12 }}>
      <View style={{ marginHorizontal: -16, marginTop: -2, marginBottom: -4 }}>
        <TopBar title="حساب من" start={<BackButton label="بیشتر" onPress={back} />} />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <Avatar large />
        <View>
          <AzText variant="title2">{shownName}</AzText>
          <AzText variant="footnote" color="text2">{roleNames}</AzText>
        </View>
      </View>
      <ListGroup>
        <ListRow title="نام" value={shownName} onPress={() => setNameEdit(currentName)} />
        <ListRow title="شماره موبایل" value={'⁦' + formatIranMobile(currentMobile) + '⁩'} onPress={() => setMobileOpen(true)} />
      </ListGroup>
      <SectionHeader title="نقش‌ها" />
      <ListGroup>
        {roles.map((f) => <ListRow key={f.id} title={farmRoleNames(f).join('، ')} subtitle={roleSub(f)} />)}
      </ListGroup>
      <SectionHeader title="دستگاه‌هایی که با این حساب وارد شده‌اند" />
      {!!error && (
        <>
          <InlineWarning>{error}</InlineWarning>
          <Button label="دوباره" kind="plain" onPress={() => reload((n) => n + 1)} />
        </>
      )}
      {devices && (
        <ListGroup>
          {devices.map((d) => {
            const { kind, name: dn } = device(d.label);
            return (
              <ListRow key={d.id}
                title={d.current ? (Platform.OS === 'web' ? 'همین مرورگر' : 'این گوشی') : dn}
                subtitle={d.current
                  ? [dn, 'آخرین ارسال ' + clock(new Date(d.lastSeenAt ?? d.createdAt))].join(' | ')
                  : [kind, seen(d.lastSeenAt ?? d.createdAt)].join(' | ')}
                value={d.current ? undefined : 'خروج'}
                onPress={d.current ? undefined : () => setTarget(d)} />
            );
          })}
        </ListGroup>
      )}
      <View style={{ flexGrow: 1, minHeight: 24 }} />
      <SignOutAction danger onPress={onSignOut} />
      <Sheet visible={nameEdit != null} title="نام" cancelLabel="انصراف" doneLabel="ذخیره" height={300}
        doneDisabled={!nameEdit || nameEdit.trim().length < 2}
        onClose={() => { setNameEdit(null); setNameError(''); }}
        onDone={() => void commitName(nameEdit ?? '').then((ok) => { if (ok) setNameEdit(null); })}>
        <TextField label="نام" value={nameEdit ?? ''} onChangeText={(v) => { setNameEdit(v); setNameError(''); }} autoFocus
          error={nameError || undefined} helper="همکاران و صاحب مزرعه شما را با این نام می‌بینند." />
        <View style={{ flexGrow: 1 }} />
        <View />
      </Sheet>
      {revokeDialog}
      {leaveDialog}
    </View>
  );
}
