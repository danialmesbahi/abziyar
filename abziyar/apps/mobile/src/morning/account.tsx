import { SignOutAction } from '@/components/sign-out-button';
import { useEffect, useState } from 'react';
import { Linking, Platform, View } from 'react-native';
import Constants from 'expo-constants';
import { UserIcon } from 'phosphor-react-native';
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

export function Avatar({ large = false }: { large?: boolean }) {
  const { c } = useAz();
  const size = large ? 64 : 40;
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        alignItems: 'center',
        justifyContent: 'flex-end',
        overflow: 'hidden',
        backgroundColor: c.fill2,
      }}
    >
      <UserIcon size={size * 0.8} weight="fill" color={c.text3} style={{ marginBottom: -size * 0.1 }} />
    </View>
  );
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
  person,
  role,
  farm,
  user,
  context,
  open,
  chooseFarm,
  signOut,
}: {
  person: string;
  role: Me['farms'][number]['role'];
  farm: { id: string; name: string; hasStorekeeperRole?: boolean };
  user: string;
  context: Context;
  open: (d: Destination) => void;
  chooseFarm?: () => void;
  signOut: () => void;
}) {
  const s = useSession();
  const mobile = s.status === 'signedIn' && s.me ? formatIranMobile(s.me.user.mobile) : '';
  const [pending, setPending] = useState<{ total: number; today: number } | null>(null);
  const [confirm, setConfirm] = useState(false);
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
    <View style={{ gap: 16 }}>
      <ListGroup>
        <ListRow
          title={person}
          subtitle={farmRoleNames({ ...farm, role }).join('، ') + ' | ⁦' + mobile + '⁩'}
          lead={<Avatar />}
          onPress={() => open('profile')}
        />
      </ListGroup>
      <NotifyReminder user={user} />
      <ListGroup>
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
      </ListGroup>
      <ListGroup>
        <ListRow title="مزرعه" value={farm.name} onPress={chooseFarm} />
        <ListRow title="آستانه هشدار" onPress={() => open('settings')} />
        <ListRow title="ترتیب استخرها" onPress={() => open('pondOrder')} />
      </ListGroup>
      <ListGroup>
        <ListRow title="راهنما" onPress={() => open('guide')} />
        <ListRow title="تماس با پشتیبانی" onPress={() => open('support')} />
        <ListRow title="درباره" value={'نسخه ' + appVersion} onPress={() => open('about')} />
      </ListGroup>
      <SignOutAction danger onPress={() => setConfirm(true)} />
      <AlertDialog
        visible={confirm}
        title={pending?.total ? faDigits(pending.total) + ' ثبت هنوز ارسال نشده' : 'خروج از حساب؟'}
        // Board ع۱-۳ copy. Its «اول ارسال کن، بعد خروج» needs a send-everything step that does not exist yet (open item).
        message={
          pending?.total
            ? 'اگر حالا خارج شوید، این ' + faDigits(pending.total) +
              ' ثبت روی همین گوشی می‌مانند و تا شما دوباره با همین حساب وارد نشوید، به صاحب مزرعه نمی‌رسند.'
            : undefined
        }
        onDismiss={() => setConfirm(false)}
        actions={[
          {
            label: pending?.total ? 'خروج، ' + faDigits(pending.total) + ' ثبت روی گوشی می‌ماند' : 'خروج از حساب',
            // ع۱-۳ draws the queue-keeping exit as a plain capsule.
            style: pending?.total ? 'default' : 'destructive',
            onPress: signOut,
          },
          { label: 'ماندن در حساب', style: 'default', onPress: () => setConfirm(false) },
        ]}
      />
    </View>
  );
}

export function AccountProfile() {
  const s = useSession();
  const { authed } = s;
  const me = s.status === 'signedIn' ? s.me : null;
  const [devices, setDevices] = useState<Device[] | null>(null);
  const [error, setError] = useState('');
  const [target, setTarget] = useState<Device | null>(null);
  const [version, reload] = useState(0);
  useEffect(() => {
    let active = true;
    void authed<Device[]>('/auth/devices')
      .then((d) => {
        if (active) {
          setDevices(d);
          setError('');
        }
      })
      .catch(() => {
        if (active) setError('فهرست دستگاه‌ها دریافت نشد.');
      });
    return () => {
      active = false;
    };
  }, [authed, version]);
  if (!me) return null;
  const name = me.user.fullName || formatIranMobile(me.user.mobile);
  const roleNames = [...new Set(me.farms.flatMap(farmRoleNames))].join('، ');
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <Avatar large />
        <View>
          <AzText variant="title2">{name}</AzText>
          <AzText variant="footnote" color="text2">
            {roleNames}
          </AzText>
        </View>
      </View>
      <ListGroup>
        <ListRow title="نام" value={name} />
        <ListRow title="شماره موبایل" value={'⁦' + formatIranMobile(me.user.mobile) + '⁩'} />
      </ListGroup>
      <SectionHeader title="نقش‌ها" />
      <ListGroup>
        {me.farms.map((f) => (
          <ListRow
            key={f.id}
            title={farmRoleNames(f).join('، ')}
            subtitle={f.name + (f.joinedAt ? ' | از ' + dayLabel(f.joinedAt) : '')}
          />
        ))}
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
          {devices.map((d) => (
            <ListRow
              key={d.id}
              title={d.current ? (Platform.OS === 'web' ? 'همین مرورگر' : 'این گوشی') : d.label || 'دستگاه'}
              subtitle={[d.current ? d.label : null, dayLabel(d.lastSeenAt ?? d.createdAt)]
                .filter(Boolean)
                .join(' | ')}
              value={d.current ? undefined : 'خروج'}
              onPress={d.current ? undefined : () => setTarget(d)}
            />
          ))}
        </ListGroup>
      )}
      <AlertDialog
        visible={!!target}
        title="خروج این دستگاه از حساب؟"
        onDismiss={() => setTarget(null)}
        actions={[
          { label: 'انصراف', style: 'default', onPress: () => setTarget(null) },
          {
            label: 'خروج این دستگاه',
            style: 'destructive',
            onPress: () => {
              if (!target) return;
              const id = target.id;
              setTarget(null);
              void s
                .authed('/auth/devices/' + id + '/revoke', { method: 'POST' })
                .then(() => reload((n) => n + 1))
                .catch(() => setError('خروج این دستگاه انجام نشد.'));
            },
          },
        ]}
      />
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
        <AzText color="text2">اطلاعات تماس پشتیبانی هنوز ثبت نشده است.</AzText>
      )}
      {!!error && <InlineWarning>{error}</InlineWarning>}
    </View>
  );
}
