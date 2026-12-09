import { SignOutAction } from '@/components/sign-out-button';
import { ThemeCard } from '@/components/theme-choice';
import { useEffect, useState } from 'react';
import { Linking, Platform, useWindowDimensions, View } from 'react-native';
import Constants from 'expo-constants';
import { Avatar as AzAvatar, EmptyState, AddressBookIcon } from '@abziyar/ui';
import { formatIranMobile } from '@abziyar/domain';
import {
  AlertDialog,
  AzText,
  Button,
  faDigits,
  InlineWarning,
  ListGroup,
  ListRow,
  SectionHeader,
  useAz,
} from '@abziyar/ui';
import { farmRoleNames } from '@/auth/farm-roles';
import { type Me, useSession } from '@/auth/session';
import { keys, read } from './storage';
import { needsReceipt } from './delivery';
import type { Context, Round } from './model';
import type { Destination } from './desktop-nav';
import { NotifyReminder } from './onboarding';
import { SignOutDialog } from './profile';
import { useInbox } from './notifications';

export const appVersion = faDigits(Constants.expoConfig?.version ?? '').replaceAll('.', '٫');
const dayLabel = (s: string) =>
  new Intl.DateTimeFormat('fa-IR', { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(s));
type Device = {
  id: string;
  label: string | null;
  current: boolean;
  lastSeenAt: string | null;
  createdAt: string;
};

/** The person's avatar: the shared «آبزیار» avatar with the first letter of their name (see @abziyar/ui Avatar). */
export function Avatar({ large = false, name }: { large?: boolean; name?: string | null }) {
  return <AzAvatar name={name} size={large ? 64 : 40} />;
}

/** What stays on this phone once a push of `sending` operations lands: the owner's «در صف» (م۲-۲). */
export async function queuedAfter(user: string, farm: string, sending: number) {
  try {
    return Math.max(0, (await pendingCounts(user, farm, '')).total - sending);
  } catch {
    return undefined;
  }
}
export async function pendingCounts(user: string, farm: string, day: string) {
  const result = { total: 0, today: 0 };
  for (const key of await keys('round:' + user + ':' + farm + ':')) {
    const round = await read<Round>(key);
    if (!round?.submitted) continue;
    const count = Object.values(round.rows).filter((row) => needsReceipt(row)).length;
    result.total += count;
    if (round.day === day) result.today += count;
  }
  for (const key of await keys('feeding:' + user + ':' + farm + ':')) {
    const meal = await read<{
      submitted?: boolean;
      rows: Record<string, { op?: unknown; result?: unknown }>;
    }>(key);
    if (!meal?.submitted) continue;
    const count = Object.values(meal.rows).filter((r) => r.op && !r.result).length;
    result.total += count;
    if (key.includes(':' + day + ':')) result.today += count;
  }
  for (const key of await keys('pond-op:' + user + ':' + farm + ':')) {
    const entry = await read<{ result?: unknown }>(key);
    if (entry && !entry.result) {
      result.total++;
      if (key.includes(':' + day + ':')) result.today++;
    }
  }
  for (const key of await keys('inventory:' + user + ':' + farm + ':pending:')) {
    const op = await read<{ localDate: string }>(key);
    if (op) {
      result.total++;
      if (op.localDate === day) result.today++;
    }
  }
  return result;
}

export function AccountMenu({
  sidebar,
  person,
  role,
  farm,
  user,
  context,
  open,
  chooseFarm,
  signOut,
  sendAll,
}: {
  person: string;
  role: Me['farms'][number]['role'];
  farm: { id: string; name: string; hasStorekeeperRole?: boolean };
  user: string;
  context: Context;
  open: (d: Destination) => void;
  chooseFarm?: () => void;
  signOut: () => void;
  sendAll?: () => void;
  /** Desktop: the sidebar already lists the day's records, sending, farm settings, the guide, the farm picker and the
   * bell, so this page keeps only what the sidebar lacks (Mahdi, 2026-12-09: no item twice). The phone keeps them all. */
  sidebar?: boolean;
}) {
  const s = useSession();
  const mobile = s.status === 'signedIn' && s.me ? formatIranMobile(s.me.user.mobile) : '';
  const [pending, setPending] = useState<{ total: number; today: number } | null>(null);
  const [confirm, setConfirm] = useState(false);
  const unread = useInbox().inbox?.unread ?? 0;
  const phone = useWindowDimensions().width < 600;
  useEffect(() => {
    let active = true;
    const update = () =>
      void pendingCounts(user, farm.id, context.day)
        .then((v) => {
          if (active) setPending(v);
        })
        .catch(() => {
          if (active) setPending(null);
        });
    update();
    const timer = setInterval(update, 10000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [user, farm.id, context.day]);
  return (
    <View style={{ gap: 16, flexGrow: 1 }}>
      <ListGroup>
        <ListRow
          title={person}
          subtitle={farmRoleNames({ ...farm, role }).join('، ') + ' | ⁦' + mobile + '⁩'}
          lead={<Avatar name={person} />}
          onPress={() => open('profile')}
        />
      </ListGroup>
      <NotifyReminder user={user} />
      {!sidebar && <ListGroup>
        <ListRow
          title="ثبت‌های امروز"
          value={
            context.activityCount != null && pending
              ? faDigits(context.activityCount + pending.today)
              : undefined
          }
          onPress={() => open('records')}
        />
        <ListRow
          title="وضعیت ارسال"
          value={pending ? (pending.total ? faDigits(pending.total) + ' در صف' : 'صف خالی است') : undefined}
          onPress={() => open('sync')}
        />
        <ListRow title="اعلان‌ها" value={unread ? faDigits(unread) + ' تازه' : undefined} onPress={() => open('notifications')} />
      </ListGroup>}
      <ListGroup>
        {!sidebar && <ListRow title="مزرعه" value={farm.name} onPress={chooseFarm} />}
        {!sidebar && <ListRow title="آستانه هشدار" onPress={() => open('settings')} />}
        <ListRow title="ترتیب استخرها" onPress={() => open('pondOrder')} />
      </ListGroup>
      <ThemeCard />
      <ListGroup>
        {!sidebar && <ListRow title="راهنما" onPress={() => open('guide')} />}
        <ListRow title="تماس با پشتیبانی" onPress={() => open('support')} />
        <ListRow title="درباره" value={'نسخه ' + appVersion} onPress={() => open('about')} />
      </ListGroup>
      {/* ع۱-۳, پ-۶: on a phone «خروج از حساب» sits at the foot of the page; wider screens keep it under the list. */}
      {phone && <View style={{ flexGrow: 1 }} />}
      <SignOutAction danger onPress={() => setConfirm(true)} />
      <SignOutDialog visible={confirm} onClose={() => setConfirm(false)} user={user} farm={farm.id} day={context.day}
        signOut={signOut} sendAll={sendAll} />
    </View>
  );
}

export function Support() {
  const email = process.env.EXPO_PUBLIC_SUPPORT_EMAIL?.trim();
  const phone = process.env.EXPO_PUBLIC_SUPPORT_PHONE?.trim();
  const [error, setError] = useState('');
  const contact = (url: string) =>
    void Linking.openURL(url).catch(() => setError('باز کردن راه تماس ممکن نشد.'));
  return (
    <View style={{ gap: 12 }}>
      {email || phone ? (
        <ListGroup>
          {phone && (
            <ListRow title="تلفن پشتیبانی" value={faDigits(phone)} onPress={() => contact('tel:' + phone)} />
          )}
          {email && (
            <ListRow title="ایمیل پشتیبانی" value={email} onPress={() => contact('mailto:' + email)} />
          )}
        </ListGroup>
      ) : (
        <EmptyState compact icon={AddressBookIcon} title="شمارهٔ پشتیبانی هنوز ثبت نشده است" />
      )}
      {!!error && <InlineWarning>{error}</InlineWarning>}
    </View>
  );
}
