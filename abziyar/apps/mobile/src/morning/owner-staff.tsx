import { formatIranMobile, normalizeIranMobile, toPersianDigits, typeIranMobile } from '@abziyar/domain';
import { PageSkeleton } from '@/components/page-skeleton';
import {
  AlertDialog,
  AzText,
  Banner,
  Button,
  Card,
  InlineWarning,
  ListGroup,
  ListRow,
  MotionModal,
  MultiChoiceList,
  SectionHeader,
  Sheet,
  StatusPill,
  TextField,
  faDigits,
  useAz,
} from '@abziyar/ui';
import { useEffect, useState, type ReactNode } from 'react';
import { Platform, View } from 'react-native';
import { type Me, useSession } from '@/auth/session';
import { farmRoleNames } from '@/auth/farm-roles';
import { DeskTable } from '@/components/desk-table';
import { ApiError } from '@/utils/api';
import { useHeld } from './owner-review';

type Member = {
  id: string;
  role: Me['farms'][number]['role'];
  hasStorekeeperRole?: boolean;
  name: string | null;
  mobile: string | null;
  revokedAt: string | null;
  lastReceivedAt: string | null;
  device?: string | null;
  /** false while an invitation has never been used to sign in (م۵-۱ «در انتظار ورود»). */
  signedIn?: boolean;
};
const pending = (m: Member) => !m.revokedAt && m.signedIn === false;
const label = (m: Member) => m.name || (m.mobile ? formatIranMobile(m.mobile) : 'عضو پیشین');

/** «۶:۳۲», «دیروز ۱۸:۰۵» or «۳۱ مهر ۱۹:۰۵»; desktop says «امروز» too (م۵-۴). */
function when(at: string, zone: string, today: string, wide: boolean) {
  const date = new Date(at);
  const local = new Intl.DateTimeFormat('en-CA', { timeZone: zone }).format(date);
  const clock = new Intl.DateTimeFormat('fa-IR', { hour: 'numeric', minute: '2-digit', hourCycle: 'h23', timeZone: zone }).format(date);
  const days = Math.round((Date.parse(today) - Date.parse(local)) / 86_400_000);
  if (days === 0) return (wide ? 'امروز ' : '') + clock;
  if (days === 1) return 'دیروز ' + clock;
  return new Intl.DateTimeFormat('fa-IR', { month: 'long', day: 'numeric', timeZone: zone }).format(date) + ' ' + clock;
}
const revokedOn = (at: string, zone: string) =>
  'لغو ' + new Intl.DateTimeFormat('fa-IR', { month: 'long', day: 'numeric', timeZone: zone }).format(new Date(at));

/** Boards م۵-۱ (phone) and م۵-۴ (desktop): people, their phones, invitations and revoked access. */
export function FarmTeam({
  farmId,
  zone,
  day,
  wide,
  inviting,
  setInviting,
  openReview,
}: {
  farmId: string;
  zone: string;
  day: string;
  wide: boolean;
  inviting: boolean;
  setInviting: (v: boolean) => void;
  /** م۵-۱ note 3 / م۵-۴ note 3: a revoked person's records waiting in «در انتظار بررسی» (م۶). */
  openReview: () => void;
}) {
  const { authed, peek } = useSession();
  const { c } = useAz();
  const held = useHeld(farmId).rows ?? [];
  const waitingFor = (m: Member) => held.filter((h) => h.userId === m.id).length;
  const waitingText = (m: Member) => faDigits(waitingFor(m)) + ' ثبت در انتظار بررسی';
  const [rows, setRows] = useState<Member[] | null>(() => peek<Member[]>('/me/farms/' + farmId + '/staff'));
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [open, setOpen] = useState<Member | null>(null);
  const [revoking, setRevoking] = useState<Member | null>(null);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'warn'; text: string } | null>(null);
  useEffect(() => {
    let alive = true;
    setError(false);
    void authed<Member[]>('/me/farms/' + farmId + '/staff')
      .then((data) => alive && setRows(data.filter((m) => m.role !== 'owner')))
      .catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
  }, [authed, farmId, retry]);
  const refresh = () => setRetry((n) => n + 1);
  async function act(member: Member, kind: 'invite' | 'revoke') {
    setOpen(null);
    setRevoking(null);
    try {
      const r = await authed<{ sms?: boolean }>('/me/farms/' + farmId + '/staff/' + member.id + '/' + kind, { method: 'POST' });
      setNotice(
        kind === 'revoke'
          ? { kind: 'ok', text: pending(member) ? 'دعوت ' + label(member) + ' لغو شد.' : 'دسترسی ' + label(member) + ' لغو شد.' }
          : r.sms === false
            ? { kind: 'warn', text: 'پیامک دعوت نرفت. کمی بعد دوباره بفرستید.' }
            : { kind: 'ok', text: 'پیامک دعوت دوباره برای ' + label(member) + ' رفت.' },
      );
    } catch {
      setNotice({ kind: 'warn', text: kind === 'revoke' ? 'لغو انجام نشد. اتصال را بررسی کنید و دوباره بزنید.' : 'پیامک فرستاده نشد. اتصال را بررسی کنید.' });
    }
    refresh();
  }
  const invite = (
    <InviteForm
      visible={inviting}
      wide={wide}
      farmId={farmId}
      onClose={() => setInviting(false)}
      onDone={(name, sms) => {
        setInviting(false);
        setNotice(sms ? { kind: 'ok', text: 'پیامک دعوت برای ' + name + ' رفت.' } : { kind: 'warn', text: 'دعوت ثبت شد ولی پیامک نرفت. از ردیف او دوباره بفرستید.' });
        refresh();
      }}
    />
  );
  if (error && !rows)
    return (
      <Card>
        <AzText color="text2">فهرست کارکنان دریافت نشد.</AzText>
        <Button kind="secondary" label="دوباره" onPress={refresh} />
      </Card>
    );
  if (!rows) return <PageSkeleton label="در حال دریافت کارکنان…" />;
  const current = rows.filter((r) => !r.revokedAt);
  const former = rows.filter((r) => r.revokedAt);
  const waiting = current.filter(pending);
  const roles = (m: Member) => farmRoleNames(m).join(' و ');
  const subtitle = (m: Member) =>
    m.revokedAt
      ? revokedOn(m.revokedAt, zone) + (waitingFor(m) ? ' | ' + waitingText(m) : '')
      : pending(m)
        ? roles(m) + ' | دعوت شد، هنوز وارد نشده'
        : [roles(m), m.device && faDigits(m.device), m.lastReceivedAt ? 'آخرین ارسال ' + when(m.lastReceivedAt, zone, day, false) : 'هنوز ارسالی نرسیده']
            .filter(Boolean)
            .join(' | ');
  const banner = notice && (
    <Banner kind={notice.kind} title={notice.text} actions={<Button kind="plain" size="sm" label="بستن" onPress={() => setNotice(null)} />} />
  );
  const details = open && (
    <MemberDetails
      member={open}
      wide={wide}
      rows={[
        ['نقش', roles(open)],
        ['موبایل', open.mobile ? formatIranMobile(open.mobile) : '—'],
        ['گوشی', open.device ? faDigits(open.device) : '—'],
        ['آخرین ارسال', open.lastReceivedAt ? when(open.lastReceivedAt, zone, day, true) : '—'],
        ['وضعیت', open.revokedAt ? revokedOn(open.revokedAt, zone) : pending(open) ? 'در انتظار ورود' : 'فعال'],
      ]}
      onClose={() => setOpen(null)}
      actions={
        open.revokedAt ? [] : pending(open)
          ? [
              <Button key="s" kind="secondary" full={!wide} size={wide ? 'desk' : 'lg'} label="فرستادن دوباره پیامک" onPress={() => void act(open, 'invite')} />,
              <Button key="c" kind="plain" danger full={!wide} label="لغو دعوت" onPress={() => void act(open, 'revoke')} />,
            ]
          : [<Button key="r" kind="plain" danger full={!wide} label="لغو دسترسی" onPress={() => { setRevoking(open); setOpen(null); }} />]
      }
    />
  );
  const confirm = (
    <AlertDialog
      visible={!!revoking}
      title={revoking ? 'دسترسی ' + label(revoking) + ' لغو شود؟' : ''}
      message="دیگر نمی‌تواند وارد شود. ثبت‌هایی که روی گوشی‌اش مانده، اگر برسند، اول به «در انتظار بررسی» می‌روند و تا تأیید شما در عددها حساب نمی‌شوند."
      onDismiss={() => setRevoking(null)}
      actions={[
        { label: 'لغو دسترسی', style: 'destructive', onPress: () => revoking && void act(revoking, 'revoke') },
        { label: 'انصراف', style: 'default', onPress: () => setRevoking(null) },
      ]}
    />
  );
  if (wide) {
    const counts = [
      faDigits(current.length - waiting.length) + ' نفر فعال',
      waiting.length > 0 && faDigits(waiting.length) + ' دعوت در انتظار',
      former.length > 0 && faDigits(former.length) + ' لغوشده',
    ].filter(Boolean).join(' | ');
    const dim = (m: Member) => (m.revokedAt ? 'text3' : undefined);
    return (
      <>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
          <View style={{ gap: 4 }}>
            <AzText variant="dTitle1" accessibilityRole="header">کارکنان و گوشی‌ها</AzText>
            <AzText variant="subhead" color="text2">{counts}</AzText>
          </View>
          <Button label="دعوت همکار" size="desk" onPress={() => setInviting(true)} />
        </View>
        {banner}
        <DeskTable
          columns={[1.2, 1.2, 1.2, 1, 1, 1.4, 0.3]}
          head={['نام', 'نقش', 'موبایل', 'گوشی', 'آخرین ارسال', 'وضعیت', '']}
          rows={[...current, ...former].map((m) => ({
            key: m.id,
            label: label(m),
            onPress: () => setOpen(m),
            cells: [
              <AzText key="n" variant="dBody" color={dim(m)}>{label(m)}</AzText>,
              <AzText key="r" variant="dBody" color={dim(m)}>{roles(m)}</AzText>,
              <AzText key="m" variant="dBody" color={dim(m)}>{m.mobile ? formatIranMobile(m.mobile) : '—'}</AzText>,
              <AzText key="d" variant="dBody" color={dim(m)}>{m.device ? faDigits(m.device) : '—'}</AzText>,
              <AzText key="t" variant="dBody" color={dim(m)}>{m.lastReceivedAt ? when(m.lastReceivedAt, zone, day, true) : '—'}</AzText>,
              m.revokedAt ? (
                // Two texts side by side lose the spaces at their edges, so the gap carries them around «|».
                <View key="s" style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'nowrap', width: '200%', gap: 6 }}>
                  <AzText variant="dBody" color="text3" numberOfLines={1}>{revokedOn(m.revokedAt, zone)}</AzText>
                  {waitingFor(m) > 0 && <AzText variant="dBody" color="text3">|</AzText>}
                  {waitingFor(m) > 0 && (
                    <AzText variant="dBody" weight={700} numberOfLines={1} accessibilityRole="link" onPress={openReview} style={{ color: c.primary }}>
                      {waitingText(m)}
                    </AzText>
                  )}
                </View>
              ) : pending(m) ? (
                <View key="s" style={{ alignItems: 'flex-start' }}><StatusPill tone="neutral" icon={null} label="در انتظار ورود" /></View>
              ) : (
                <AzText key="s" variant="dBody">فعال</AzText>
              ),
              m.revokedAt && waitingFor(m) ? null : <AzText key="x" variant="dBody" color="text2" weight={600} style={{ textAlign: 'left' }}>…</AzText>,
            ],
          }))}
        />
        {details}
        {confirm}
        {invite}
      </>
    );
  }
  const row = (m: Member) => (
    <ListRow
      key={m.id}
      title={label(m)}
      titleEnd={pending(m) ? <StatusPill tone="neutral" icon={null} label="در انتظار ورود" /> : undefined}
      subtitle={subtitle(m)}
      onPress={() => (m.revokedAt && waitingFor(m) ? openReview() : setOpen(m))}
    />
  );
  return (
    <>
      {banner}
      {current.length > 0 ? (
        <ListGroup>{current.map(row)}</ListGroup>
      ) : (
        <AzText color="text2">هنوز همکاری دعوت نشده است. با «دعوت» شماره موبایل همکار را بزنید.</AzText>
      )}
      {former.length > 0 && (
        <View style={{ gap: 16 }}>
          <SectionHeader title="دسترسی لغوشده" />
          <ListGroup>{former.map(row)}</ListGroup>
        </View>
      )}
      {details}
      {confirm}
      {invite}
    </>
  );
}

function MemberDetails({
  member,
  wide,
  rows,
  actions,
  onClose,
}: {
  member: Member;
  wide: boolean;
  rows: [string, string][];
  actions: ReactNode[];
  onClose: () => void;
}) {
  const { c, shadow } = useAz();
  const body = (
    <>
      <ListGroup>
        {rows.map(([t, v]) => <ListRow key={t} title={t} value={v} />)}
      </ListGroup>
      {actions.length > 0 && <View style={{ gap: 8, alignItems: wide ? 'flex-start' : 'stretch' }}>{actions}</View>}
    </>
  );
  return wide ? (
    <MotionModal visible maxWidth={480} onClose={onClose}>
      <View style={{ backgroundColor: c.raised, borderRadius: 22, padding: 24, gap: 16, boxShadow: shadow['3'] }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <AzText variant="dTitle2">{label(member)}</AzText>
          <Button kind="plain" label="بستن" size="sm" onPress={onClose} />
        </View>
        {body}
      </View>
    </MotionModal>
  ) : (
    <Sheet visible title={label(member)} cancelLabel={null} doneLabel="بستن" onDone={onClose} height={520} onClose={onClose}>
      {body}
    </Sheet>
  );
}

type RoleKey = 'farm_expert' | 'storekeeper';
/** Board م۵-۲ (sheet) and م۵-۴ note 1 (desktop window): mobile, name and role, then the invitation SMS (ک۱-۱). */
function InviteForm({
  visible,
  wide,
  farmId,
  onClose,
  onDone,
}: {
  visible: boolean;
  wide: boolean;
  farmId: string;
  onClose: () => void;
  onDone: (name: string, sms: boolean) => void;
}) {
  const { authed } = useSession();
  const { c, shadow } = useAz();
  const [mobile, setMobile] = useState('');
  const [name, setName] = useState('');
  const [roles, setRoles] = useState<RoleKey[]>(['farm_expert']);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!visible) return;
    setMobile('');
    setName('');
    setRoles(['farm_expert']);
    setError('');
  }, [visible]);
  const shown = typeIranMobile(mobile);
  const normal = normalizeIranMobile(shown);
  const mobileError = mobile.replace(/\s/g, '').length >= 11 && !normal ? 'این شماره موبایل ایران نیست.' : undefined;
  const valid = !!normal && roles.length > 0 && !busy;
  const dirty = mobile.trim() !== '' || name.trim() !== '';
  async function send() {
    if (!valid) return;
    setBusy(true);
    setError('');
    try {
      const r = await authed<{ sms: boolean }>('/me/farms/' + farmId + '/staff', {
        method: 'POST',
        body: {
          mobile: normal,
          name: name.trim() || undefined,
          role: roles.includes('farm_expert') ? 'farm_expert' : 'storekeeper',
          storekeeper: roles.includes('farm_expert') && roles.includes('storekeeper'),
        },
      });
      onDone(name.trim() || formatIranMobile(normal!), r.sms);
    } catch (e) {
      setError(
        e instanceof ApiError && e.status === 409
          ? 'این شماره همین حالا در مزرعه دسترسی دارد.'
          : 'دعوت فرستاده نشد. اتصال را بررسی کنید و دوباره بزنید.',
      );
    } finally {
      setBusy(false);
    }
  }
  const fields = (
    <>
      <TextField
        label="شماره موبایل"
        desk={wide}
        ltr
        autoFocus
        keyboardType="phone-pad"
        textContentType="telephoneNumber"
        value={shown}
        placeholder={toPersianDigits('0912 345 6789')}
        onChangeText={(v) => {
          // As on sign-in: backspace on a grouping space removes the digit before it.
          const digits = (t: string) => t.replace(/\s/g, '');
          if (v.length < shown.length && digits(v) === digits(shown)) v = digits(v).slice(0, -1);
          setMobile(v);
        }}
        error={mobileError}
      />
      <TextField label="نام" desk={wide} value={name} onChangeText={setName} maxLength={80} />
      <View style={{ gap: wide ? 6 : 8 }}>
        {/* The same label as «شماره موبایل» and «نام» above, so the three fields read as one form. */}
        <AzText variant={wide ? 'dTable' : 'subhead'} weight={600} style={{ lineHeight: wide ? 24 : 23 }}>نقش</AzText>
        <MultiChoiceList
          options={[
            { key: 'farm_expert', label: 'کارشناس مزرعه', subtitle: 'ثبت روزانه، صفحه استخرها، انبار' },
            { key: 'storekeeper', label: 'انباردار', subtitle: 'فقط انبار' },
          ]}
          value={roles}
          onChange={setRoles}
        />
      </View>
      {!!error && <InlineWarning>{error}</InlineWarning>}
    </>
  );
  const submit = (
    <Button label="فرستادن پیامک دعوت" full={!wide} size={wide ? 'desk' : 'lg'} disabled={!valid} loading={busy} onPress={() => void send()} />
  );
  return wide ? (
    <MotionModal visible={visible} maxWidth={520} onClose={onClose} keepOpen={dirty}>
      <View style={{ backgroundColor: c.raised, borderRadius: 22, padding: 24, gap: 16, boxShadow: shadow['3'] }}>
        <AzText variant="dTitle2">دعوت همکار</AzText>
        {fields}
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {submit}
          <Button kind="secondary" size="desk" label="انصراف" onPress={onClose} />
        </View>
      </View>
    </MotionModal>
  ) : (
    <Sheet visible={visible} title="دعوت همکار" cancelLabel="انصراف" height={640} onClose={onClose} keepOpen={dirty}>
      {fields}
      <View style={{ flexGrow: 1 }} />
      {submit}
    </Sheet>
  );
}
