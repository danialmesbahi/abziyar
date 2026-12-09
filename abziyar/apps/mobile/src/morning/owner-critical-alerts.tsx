import { QueryClient, useQuery } from '@tanstack/react-query';
import { InlineWarning, AzText, Banner, Button, TextField, faDigits, formatNumber, EmptyState, BellIcon } from '@abziyar/ui';
import { useState } from 'react';
import { View } from 'react-native';
import { useSession } from '@/auth/session';
import { pondTitle } from './model';

type Alert = {
  id: string;
  authorId: string;
  pond: string;
  occurredAt: string;
  oxygen: number;
  threshold: number;
  actionAt: string | null;
  closedAt: string | null;
  rechecks?: { at: string; oxygen: number }[];
  resolvedAt?: string | null;
};
export function OwnerCriticalAlerts({
  farmId,
  timeZone = 'Asia/Tehran',
  showEmpty = false,
  wide = false,
  names,
  held,
}: {
  farmId: string;
  timeZone?: string;
  showEmpty?: boolean;
  wide?: boolean;
  /** Staff names by user id, so the card can say who acted (م۲-۲). */
  names?: Record<string, string | null>;
  /** «وعده ۱ نگه داشته شد» by pond label, read after the re-measure (م۲-۱, ن۱-۳). */
  held?: Record<string, string>;
}) {
  const session = useSession();
  const user = session.status === 'signedIn' ? session.me?.user.id : null;
  const [client] = useState(() => new QueryClient());
  const result = useQuery(
    {
      queryKey: ['oxygen-alerts', user, farmId],
      queryFn: () => session.authed<Alert[]>('/me/farms/' + farmId + '/oxygen-alerts'),
      enabled: !!user,
      refetchInterval: 15000,
      staleTime: 5000,
    },
    client,
  );
  const [expanded, setExpanded] = useState(false);
  // A re-measure at or above the threshold closes the alert like a correction does (پ-۴ note 2).
  const active = (result.data ?? []).filter((x) => !x.closedAt && !x.resolvedAt);
  const latestClosed = result.data?.find((x) => x.closedAt || x.resolvedAt);
  const sorted = [...active, ...(latestClosed ? [latestClosed] : [])];
  if (!sorted.length)
    return result.isError ? (
      <Button kind="plain" label="دریافت دوباره هشدارهای اکسیژن" onPress={() => void result.refetch()} />
    ) : showEmpty && result.isSuccess ? (
      <EmptyState icon={BellIcon} title="هشدار اکسیژنی نیست">اگر اکسیژن استخری از حد هشدار پایین‌تر برود، اینجا نشان داده می‌شود.</EmptyState>
    ) : null;
  const clock = (time: string) =>
    new Intl.DateTimeFormat('fa-IR', { timeZone, hour: 'numeric', minute: '2-digit', hourCycle: 'h23' }).format(
      new Date(time),
    );
  return (
    <View style={{ gap: 8 }}>
      {(expanded ? sorted : sorted.slice(0, 1)).map((a) => {
        const last = a.rechecks?.at(-1);
        const n = (v: number) => formatNumber(v, { decimals: 1 });
        if (last) return (
          <Banner key={a.authorId + a.id} kind={a.resolvedAt || a.closedAt ? 'info' : 'crit'}
            title={pondTitle(a.pond) + (a.resolvedAt ? ': اکسیژن به ' + n(last.oxygen) + ' رسید' : ': اکسیژن هنوز زیر آستانه ' + n(a.threshold))}>
            {[
              clock(a.occurredAt) + ': ' + n(a.oxygen),
              // The desktop (م۲-۲) names who acted; the phone and tablet (م۲-۱, ن۱-۳) do not.
              a.actionAt && 'هواده روشن ' + clock(a.actionAt) + (wide && names?.[a.authorId] ? '، ' + names[a.authorId] : ''),
              'دوباره ' + clock(last.at) + ': ' + n(last.oxygen),
              !a.resolvedAt && held?.[a.pond],
            ].filter(Boolean).join(' | ')}
          </Banner>
        );
        return (
        <Banner
          key={a.authorId + a.id}
          kind={a.closedAt ? 'info' : 'crit'}
          title={
            // Boards م۲-۱, ن۲-۲: «استخر ۳: اکسیژن ۲٫۸ در ۶:۱۵»; desktop م۲-۲ adds the threshold to the title.
            'استخر ' +
            faDigits(a.pond) +
            ': اکسیژن ' +
            formatNumber(a.oxygen, { decimals: 1 }) +
            ' در ' +
            clock(a.occurredAt) +
            (wide ? '، زیر آستانه ' + formatNumber(a.threshold, { decimals: 1 }) : '')
          }
        >
          {[
            ...(wide ? [] : ['زیر آستانه ' + formatNumber(a.threshold, { decimals: 1 })]),
            a.actionAt
              ? 'هواده روشن شد ' + clock(a.actionAt)
              : a.closedAt
                ? 'هشدار با اصلاح پیش از ثبت بسته شد'
                : 'اقدام هنوز ثبت نشده',
            ...(wide && a.actionAt && names?.[a.authorId] ? [names[a.authorId]!] : []),
          ].join(' | ')}
        </Banner>
        );
      })}
      {sorted.length > 1 && (
        <Button
          size="sm"
          kind="plain"
          label={expanded ? 'بستن فهرست هشدارها' : 'دیدن بقیه هشدارها'}
          onPress={() => setExpanded(!expanded)}
        />
      )}
    </View>
  );
}

export function OwnerCriticalProtocol({
  farmId,
  initialSteps,
}: {
  farmId: string;
  initialSteps?: string[] | null;
}) {
  return <ProtocolForm key={farmId} farmId={farmId} initialSteps={initialSteps ?? []} />;
}
function ProtocolForm({ farmId, initialSteps }: { farmId: string; initialSteps: string[] }) {
  const { authed } = useSession();
  const [text, setText] = useState(initialSteps.join('\n'));
  const [saved, setSaved] = useState(initialSteps.join('\n'));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const steps = text
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
  const valid = steps.length <= 8 && steps.every((s) => s.length <= 240);
  async function submit() {
    if (busy || !valid) return;
    setBusy(true);
    setError('');
    try {
      const next = await authed<{ steps: string[] }>('/me/farms/' + farmId + '/critical-steps', {
        method: 'PUT',
        body: { steps },
      });
      setSaved(next.steps.join('\n'));
      setText(next.steps.join('\n'));
    } catch {
      setError('دستورالعمل ذخیره نشد. دوباره تلاش کنید.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <View style={{ gap: 12 }}>
      <TextField
        multiline
        label="دستورالعمل هشدار اکسیژن"
        helper="هر گام تأییدشده مزرعه را در یک خط بنویسید."
        value={text}
        onChangeText={setText}
        error={!valid ? 'حداکثر ۸ گام و ۲۴۰ حرف در هر گام مجاز است.' : undefined}
      />
      {!!error && <InlineWarning kind="crit">{error}</InlineWarning>}
      <Button
        label="ذخیره دستورالعمل"
        loading={busy}
        disabled={!valid || text === saved}
        onPress={() => void submit()}
      />
    </View>
  );
}
