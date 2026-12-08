import { useCallback, useEffect, useState } from 'react';
import { Linking, Platform, ScrollView, View } from 'react-native';
import {
  ClipboardTextIcon,
  FlagIcon,
  WarningOctagonIcon,
  UserCircleCheckIcon,
  CheckIcon,
} from 'phosphor-react-native';
import {
  AzText,
  BackButton,
  Button,
  Chip,
  faDigits,
  GlassButton,
  InlineWarning,
  ListGroup,
  ListRow,
  MotionModal,
  SectionHeader,
  Sheet,
  StatusPill,
  Switch,
  TextField,
  TopBar,
  useAz,
} from '@abziyar/ui';
import { DeskTable } from '@/components/desk-table';
import { useSession } from '@/auth/session';
import { errorMessage } from '@/utils/api';

export type NoticeItem = {
  id: string;
  kind: 'alert' | 'day' | 'report' | 'consult';
  farmId: string;
  farmName: string;
  at: string;
  receivedAt: string;
  read: boolean;
  detail: {
    pond?: string; oxygen?: number; threshold?: number; actionAt?: string | null; last?: { at: string; oxygen: number } | null;
    by?: string | null; day?: string; status?: 'accepted' | 'declined'; reason?: string | null; payBy?: string | null; requestId?: string; missing?: { task: string; ponds: string[] }[]; entity?: string; resolution?: string | null;
  };
};
type Prefs = {
  other?: boolean; day?: boolean; reports?: boolean; plan?: boolean; advisor?: boolean; payment?: boolean; billing?: boolean;
  quiet?: { on: boolean; from: string; to: string };
};
type Inbox = { items: NoticeItem[]; unread: number; prefs: Prefs };

// The bell's count follows reads made on any page.
const listeners = new Set<() => void>();
const changed = () => listeners.forEach((f) => f());

/** «اعلان‌ها» for the signed-in person, refreshed every minute and after each read. */
export function useInbox(poll = 60_000) {
  const { authed, peek } = useSession();
  const [inbox, setInbox] = useState<Inbox | null>(() => peek<Inbox>('/me/notifications'));
  const [error, setError] = useState('');
  const load = useCallback(() => {
    void authed<Inbox>('/me/notifications')
      .then((r) => { setInbox(r); setError(''); })
      .catch(() => setError('اعلان‌ها دریافت نشد.'));
  }, [authed]);
  useEffect(() => {
    load();
    listeners.add(load);
    const t = setInterval(load, poll);
    return () => { listeners.delete(load); clearInterval(t); };
  }, [load, poll]);
  const markRead = useCallback(async (ids?: string[]) => {
    setInbox((b) => b && {
      ...b,
      items: b.items.map((i) => (!ids || ids.includes(i.id) ? { ...i, read: true } : i)),
      unread: ids ? b.items.filter((i) => !i.read && !ids.includes(i.id)).length : 0,
    });
    await authed('/me/notifications/read', { method: 'POST', body: ids ? { ids } : {} }).catch(() => {});
    changed();
  }, [authed]);
  return { inbox, error, load, markRead };
}

const clock = (iso: string) => new Intl.DateTimeFormat('fa-IR', { hour: 'numeric', minute: '2-digit' }).format(new Date(iso));
const startOf = (d: Date) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x.getTime(); };
function dayKey(iso: string) { return startOf(new Date(iso)); }
/** «امروز، چهارشنبه ۷ آبان», «دیروز، سه‌شنبه ۶ آبان», then «دوشنبه ۵ آبان». */
function dayHeader(key: number) {
  const label = new Intl.DateTimeFormat('fa-IR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(key));
  const today = startOf(new Date());
  return key === today ? 'امروز، ' + label : key === today - 86_400_000 ? 'دیروز، ' + label : label;
}
/** Desktop «زمان»: «امروز ۹:۴۰», «دیروز ۲۱:۳۱», «۵ آبان ۱۰:۲۰». */
function when(iso: string) {
  const key = dayKey(iso), today = startOf(new Date());
  const d = key === today ? 'امروز' : key === today - 86_400_000 ? 'دیروز'
    : new Intl.DateTimeFormat('fa-IR', { day: 'numeric', month: 'long' }).format(new Date(iso));
  return d + ' ' + clock(iso);
}
const num = (n: number) => faDigits(String(n).replace('.', '٫'));
const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : xs.slice(0, -1).join('، ') + ' و ' + xs.at(-1));
const taskName = (t: string) => (t === 'morning' ? 'صبح' : t === 'evening' ? 'عصر' : t === 'mortality' ? 'تلفات'
  : t.startsWith('meal-') ? 'وعده ' + faDigits(t.slice(5)) : t);
const entityName: Record<string, string> = {
  water_readings: 'اکسیژن و دما', feedings: 'غذا', mortalities: 'تلفات', water_exchanges: 'تعویض آب', biometries: 'زیست‌سنجی',
};
const pondName = (label?: string) => (label && /^\d/.test(label) ? 'استخر ' + faDigits(label) : faDigits(label ?? ''));

/** The words of one notification: title, the line under it, and the desktop's «جزئیات» without the time. */
export function describe(i: NoticeItem) {
  const d = i.detail;
  if (i.kind === 'alert') {
    const parts = [d.actionAt ? 'اقدام شد ' + clock(d.actionAt) : null, d.last ? 'دوباره ' + clock(d.last.at) + ': ' + num(d.last.oxygen) : null]
      .filter(Boolean) as string[];
    return { title: pondName(d.pond) + ': اکسیژن ' + num(d.oxygen ?? 0) + '، بحرانی', detail: [...parts, ...(d.by ? [d.by] : [])].join(' | '), line: [clock(i.at), ...parts].join(' | '), action: 'دیدن' };
  }
  if (i.kind === 'day') {
    const missing = d.missing ?? [];
    const count = missing.reduce((n, m) => n + m.ponds.length, 0);
    const what = missing.map((m) => taskName(m.task) + ' ' + (m.ponds.length > 1 ? 'استخر ' : '') + list(m.ponds.map((p) => (m.ponds.length > 1 ? faDigits(p) : pondName(p))))).join('، ');
    return count
      ? { title: 'روز بسته شد، ' + faDigits(count) + ' ثبت ناقص', detail: [what, d.by].filter(Boolean).join(' | '), line: [what, d.by, clock(i.at)].filter(Boolean).join(' | '), action: 'دیدن' }
      : { title: 'ثبت روز کامل است', detail: (d.by ?? '') + ' روز را بست', line: (d.by ?? '') + ' روز را بست | ' + clock(i.at), action: 'دیدن' };
  }
  if (i.kind === 'consult') {
    const yes = d.status === 'accepted';
    const what = yes
      ? 'پرداخت ماه اول تا ' + (d.payBy ? new Intl.DateTimeFormat('fa-IR', { day: 'numeric', month: 'long' }).format(new Date(d.payBy)) + '، ' + clock(d.payBy) : '')
      : '«' + (d.reason ?? '') + '»';
    return { title: (d.by ?? 'مشاور') + (yes ? ' درخواست شما را پذیرفت' : ' نپذیرفت'), detail: what, line: what + ' | ' + clock(i.at), action: yes ? 'پرداخت' : 'دیدن' };
  }
  const what = (entityName[d.entity ?? ''] ?? 'ثبت') + (d.pond ? ' ' + pondName(d.pond) : '');
  return { title: 'گزارش اشتباه از ' + (d.by ?? 'همکار'), detail: what, line: what + ' | ' + clock(i.at), action: 'بررسی' };
}

function Lead({ item }: { item: NoticeItem }) {
  const { c } = useAz();
  const Icon = item.kind === 'alert' ? WarningOctagonIcon : item.kind === 'day' ? ClipboardTextIcon : item.kind === 'consult' ? UserCircleCheckIcon : FlagIcon;
  const color = item.kind === 'alert' ? c.crit : item.kind === 'day' ? ((item.detail.missing ?? []).length ? c.warn : c.accentText) : c.accentText;
  return <Icon size={28} color={color} weight="fill" />;
}

const groups = { all: 'همه', alert: 'هشدار', daily: 'کار روزانه', advisors: 'مشاوران و پرداخت' } as const;
type Group = keyof typeof groups;
const inGroup = (i: NoticeItem, g: Group) => g === 'all' || (g === 'alert' ? i.kind === 'alert' : g === 'daily' ? i.kind === 'day' || i.kind === 'report' : i.kind === 'consult');

/**
 * Boards ع۲-۱ (phone, every role) and ع۲-۳ (desktop): the inbox by day, unread in bold with a dot; opening one marks
 * it read and goes to its page.
 */
export function Notifications({ wide, back, open, settings, advisors = true }: {
  wide: boolean; back: () => void; open: (item: NoticeItem) => void; settings: () => void;
  /** «مشاوران و پرداخت» as a filter; the store keeper has nothing to do with consultants or payments. */
  advisors?: boolean;
}) {
  const { c } = useAz();
  const { inbox, error, load, markRead } = useInbox();
  const [group, setGroup] = useState<Group>('all');
  const go = (i: NoticeItem) => { if (!i.read) void markRead([i.id]); open(i); };
  const items = inbox?.items ?? [];
  if (wide) {
    const shown = items.filter((i) => inGroup(i, group));
    return (
      <View style={{ gap: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
          <View style={{ gap: 4 }}>
            <AzText variant="dTitle1" accessibilityRole="header">اعلان‌ها</AzText>
            {inbox && <AzText variant="subhead" color="text2">{inbox.unread ? faDigits(inbox.unread) + ' خوانده‌نشده' : 'همه خوانده شده'}</AzText>}
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {!!inbox?.unread && <Button size="desk" kind="secondary" label="همه خوانده شد" onPress={() => void markRead()} />}
            <Button size="desk" kind="secondary" label="تنظیم اعلان‌ها" onPress={settings} />
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {(Object.keys(groups) as Group[]).filter((g) => advisors || g !== 'advisors').map((g) => <Chip key={g} label={groups[g]} selected={group === g} onPress={() => setGroup(g)} />)}
        </View>
        {!!error && <InlineWarning>{error}</InlineWarning>}
        {inbox && (shown.length ? (
          <DeskTable columns={[4, 4, 2, 1]} head={['اعلان', 'جزئیات', 'زمان', '']}
            rows={shown.map((i) => {
              const t = describe(i);
              return {
                key: i.id,
                cells: [
                  <AzText key="t" variant="dBody" weight={i.read ? 400 : 700} numberOfLines={1}>{t.title}</AzText>,
                  t.detail, when(i.at),
                  <Button key="a" size="deskSm" kind="plain" label={t.action} onPress={() => go(i)} />,
                ],
              };
            })} />
        ) : (
          <AzText color="text2">{group === 'advisors' ? 'از مشاوران و پرداخت هنوز اعلانی نیست.' : 'اعلانی نیست.'}</AzText>
        ))}
      </View>
    );
  }
  const days: { key: number; items: NoticeItem[] }[] = [];
  for (const i of items) {
    const k = dayKey(i.at);
    const last = days.at(-1);
    if (last?.key === k) last.items.push(i);
    else days.push({ key: k, items: [i] });
  }
  return (
    <View style={{ gap: 12 }}>
      <View style={{ marginHorizontal: -16, marginTop: -2, marginBottom: -4 }}>
        <TopBar title="اعلان‌ها" start={<BackButton label="بیشتر" onPress={back} />}
          end={<GlassButton label="تنظیم" showLabel onPress={settings} />} />
      </View>
      {!!error && (
        <>
          <InlineWarning>{error}</InlineWarning>
          <Button label="دوباره" kind="plain" onPress={load} />
        </>
      )}
      {inbox && !items.length && <AzText color="text2" align="center">اعلانی نیست.</AzText>}
      {days.map((d, n) => (
        <View key={d.key} style={{ gap: 12 }}>
          <SectionHeader title={dayHeader(d.key)} action={n === 0 && inbox?.unread ? 'همه خوانده شد' : undefined} onAction={() => void markRead()} />
          <ListGroup>
            {d.items.map((i) => {
              const t = describe(i);
              return (
                <ListRow key={i.id} title={t.title} subtitle={t.line} strong={!i.read} lead={<Lead item={i} />}
                  end={!i.read ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: c.accentText }} /> : undefined}
                  chevron onPress={() => go(i)} accessibilityHint={i.read ? undefined : 'خوانده‌نشده'} />
              );
            })}
          </ListGroup>
        </View>
      ))}
    </View>
  );
}

function usePermission() {
  const [state, setState] = useState<'granted' | 'denied' | 'unknown'>('unknown');
  useEffect(() => {
    if (Platform.OS === 'web') {
      const p = typeof Notification === 'undefined' ? 'denied' : Notification.permission;
      setState(p === 'granted' ? 'granted' : p === 'denied' ? 'denied' : 'unknown');
      return;
    }
    try {
      // Loaded lazily: an older development build without the module keeps working.
      const N = require('expo-notifications') as typeof import('expo-notifications');
      void N.getPermissionsAsync().then((p) => setState(p.granted ? 'granted' : p.canAskAgain ? 'unknown' : 'denied')).catch(() => {});
    } catch {
      setState('unknown');
    }
  }, []);
  return state;
}

/** Board ع۲-۲: what reaches this person, by group. The critical alert has no switch. Phone: its own page; desktop: a window. */
export function NotificationSettings({ wide, owner, back }: { wide: boolean; owner: boolean; back: () => void }) {
  const { authed, peek } = useSession();
  const { c, shadow } = useAz();
  const permission = usePermission();
  const [prefs, setPrefs] = useState<Prefs | null>(() => peek<Prefs>('/me/notification-settings'));
  const [error, setError] = useState('');
  const [quietEdit, setQuietEdit] = useState<{ from: string; to: string } | null>(null);
  useEffect(() => {
    void authed<Prefs>('/me/notification-settings').then(setPrefs).catch(() => setError('تنظیم اعلان‌ها دریافت نشد.'));
  }, [authed]);
  const quiet = { on: true, from: '23:00', to: '05:00', ...prefs?.quiet };
  function save(patch: Prefs) {
    const before = prefs;
    setPrefs((p) => ({ ...p, ...patch }));
    void authed<Prefs>('/me/notification-settings', { method: 'PUT', body: patch })
      .then((p) => { setPrefs(p); setError(''); })
      .catch((e) => { setPrefs(before); setError(errorMessage(e)); });
  }
  const on = (k: keyof Omit<Prefs, 'quiet'>) => prefs?.[k] !== false;
  const toggle = (k: keyof Omit<Prefs, 'quiet'>, title: string, subtitle?: string) => (
    <ListRow title={title} subtitle={subtitle}
      end={<Switch value={on(k)} onValueChange={(v) => save({ [k]: v })} label={title} disabled={!prefs} />} />
  );
  const t = (s: string) => faDigits(s.replace(/^0(\d)/, '$1'));
  const body = (
    <View style={{ gap: 12 }}>
      {!!error && <InlineWarning>{error}</InlineWarning>}
      <SectionHeader title="هشدار" />
      <ListGroup>
        <ListRow title={Platform.OS === 'web' ? 'اعلان در این مرورگر' : 'اعلان در این گوشی'}
          subtitle={permission === 'granted' ? 'اجازه داده شده در تنظیمات ' + (Platform.OS === 'web' ? 'مرورگر' : 'گوشی') : 'اجازه داده نشده'}
          end={permission === 'granted' ? <StatusPill tone="neutral" icon={CheckIcon} label="روشن" /> : <StatusPill tone="warn" label="خاموش" />}
          chevron={Platform.OS !== 'web'} onPress={Platform.OS !== 'web' ? () => void Linking.openSettings() : undefined} />
        <ListRow title="هشدار بحرانی" subtitle="از این‌جا خاموش نمی‌شود | ساعت سکوت را هم می‌شکند"
          end={<StatusPill tone="neutral" icon={null} label="همیشه روشن" />} />
        {toggle('other', 'هشدارهای دیگر', 'زیر آستانه ولی نه بحرانی')}
      </ListGroup>
      <SectionHeader title="کار روزانه" />
      <ListGroup>
        {owner && toggle('day', 'بسته شدن روز و ثبت‌های ناقص')}
        {toggle('reports', owner ? 'گزارش اشتباه و اصلاح' : 'اصلاح ثبت من')}
        {toggle('plan', 'برنامه فردا و پیش‌بینی')}
      </ListGroup>
      {owner && (
        <>
          <SectionHeader title="مشاوران و پرداخت" />
          <ListGroup>
            {toggle('advisor', 'پاسخ مشاور و تمدید')}
            {toggle('payment', 'یادآوری پرداخت', '۳ روز و ۱ روز پیش از مهلت')}
            {toggle('billing', 'صورتحساب آبزیار')}
          </ListGroup>
        </>
      )}
      <SectionHeader title="ساعت سکوت" />
      <ListGroup>
        <ListRow title={'از ' + t(quiet.from) + ' تا ' + t(quiet.to)} subtitle="هشدار بحرانی در سکوت هم می‌آید"
          onPress={() => setQuietEdit({ from: quiet.from, to: quiet.to })}
          end={<Switch value={quiet.on} onValueChange={(v) => save({ quiet: { ...quiet, on: v } })} label="ساعت سکوت" disabled={!prefs} />} />
      </ListGroup>
      <Sheet visible={!!quietEdit} title="ساعت سکوت" cancelLabel="انصراف" doneLabel="ذخیره" height={320}
        doneDisabled={!quietEdit || !/^([01]\d|2[0-3]):[0-5]\d$/.test(quietEdit.from) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(quietEdit.to)}
        onClose={() => setQuietEdit(null)}
        onDone={() => { if (quietEdit) save({ quiet: { on: true, ...quietEdit } }); setQuietEdit(null); }}>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ flex: 1 }}><TextField label="از" ltr value={quietEdit?.from ?? ''} onChangeText={(v) => setQuietEdit((q) => q && { ...q, from: v })} placeholder="23:00" /></View>
          <View style={{ flex: 1 }}><TextField label="تا" ltr value={quietEdit?.to ?? ''} onChangeText={(v) => setQuietEdit((q) => q && { ...q, to: v })} placeholder="05:00" /></View>
        </View>
      </Sheet>
    </View>
  );
  if (wide) return (
    <MotionModal visible maxWidth={560} onClose={back}>
      <View style={{ backgroundColor: c.raised, borderRadius: 22, padding: 24, gap: 8, boxShadow: shadow['3'], maxHeight: '86vh' as never }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <AzText variant="dTitle2">تنظیم اعلان‌ها</AzText>
          <Button size="deskSm" kind="secondary" label="بستن" onPress={back} />
        </View>
        <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ paddingBottom: 4 }}>{body}</ScrollView>
      </View>
    </MotionModal>
  );
  return (
    <View style={{ gap: 12 }}>
      <View style={{ marginHorizontal: -16, marginTop: -2, marginBottom: -16 }}>
        <TopBar title="تنظیم اعلان‌ها" start={<BackButton label="اعلان‌ها" onPress={back} />} />
      </View>
      {body}
    </View>
  );
}
