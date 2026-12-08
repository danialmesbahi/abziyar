import { createContext, memo, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import {
  CaretLeftIcon,
  CheckCircleIcon,
  CheckIcon,
  ClockIcon,
  InfoIcon,
  SealCheckIcon,
  UserIcon,
  UsersThreeIcon,
  WarningIcon,
  XCircleIcon,
} from 'phosphor-react-native';
import { normalizeIranMobile } from '@abziyar/domain';
import {
  AlertDialog,
  AzText,
  BackButton,
  Button,
  Card,
  Chip,
  faDigits,
  formatNumber,
  InlineWarning,
  ListGroup,
  ListRow,
  MotionModal,
  SearchField,
  SectionHeader,
  SegmentedControl,
  Sheet,
  TextField,
  TopBar,
  useAz,
  Lift,
} from '@abziyar/ui';
import { DeskTable } from '@/components/desk-table';
import { useSession } from '@/auth/session';
import { ApiError, errorMessage as baseMessage } from '@/utils/api';

/** The server's refusals of a request, in the words of the boards. */
function errorMessage(e: unknown) {
  if (!(e instanceof ApiError)) return baseMessage(e);
  switch (e.code) {
    case 'pond_taken': return 'یکی از این استخرها همین حالا مشاور دیگری دارد یا درخواستش منتظر پاسخ است.';
    case 'full': return 'ظرفیت خالی این مشاور همین حالا کمتر از استخرهای انتخاب‌شده است.';
    case 'no_extra': return 'این مشاور درخواست بیشتر از ظرفیت نمی‌پذیرد.';
    case 'not_renewable': return 'برای این همکاری تمدیدی منتظر پاسخ است یا همکاری فعال نیست.';
    case 'not_due': return 'این ماه پرداخت شده یا مهلتش گذشته است.';
    case 'not_open': case 'not_active': return 'وضعیت این درخواست عوض شده است. صفحه را دوباره ببینید.';
    case 'gateway_unavailable': return 'درگاه پرداخت هنوز آماده نیست.';
    default: return baseMessage(e);
  }
}

export type Consultant = {
  id: string; fullName: string; specialty: string; topics: string[]; city: string; years: number | null; bio: string | null;
  fee: number; capacity: number; used: number; free: number; acceptsExtra: boolean; watched: boolean;
  farms: number; activeFarms: number; ponds: number; since: string | null; responseHours: number | null;
  history?: { farm: string; city: string; ponds: number; period: string }[];
};
type Payment = {
  id: string; requestId: string; month: number; amount: number; periodFrom: string | null; periodTo: string | null;
  dueAt: string; paidAt: string | null; tracking: string | null; status: 'due' | 'paid' | 'cancelled';
};
type Status = 'pending' | 'declined' | 'no_response' | 'accepted' | 'payment_expired' | 'cancelled' | 'active' | 'ended' | 'completed';
type Req = {
  id: string; consultantId: string; kind: 'new' | 'extra' | 'renewal'; renews: string | null; pondIds: string[]; ponds: string[];
  months: number | null; sections: Section[]; message: string | null; fee: number; status: Status; sentAt: string;
  respondedAt: string | null; declineReason: string | null; payBy: string | null; startsAt: string | null; endsAt: string | null;
  endedAt: string | null; consultant: { fullName: string; specialty: string; city: string; fee: number | null };
  payments: Payment[]; suggestions: Consultant[];
};
type Section = 'water' | 'feed' | 'mortality' | 'biometry' | 'store';
type Draft = { pondIds: string[]; months: number | null; sections: Section[]; message: string };
type Page =
  | { v: 'table' } | { v: 'list' } | { v: 'mine' } | { v: 'payments' }
  | { v: 'profile'; id: string }
  | { v: 'form'; id: string; draft?: Draft; renews?: string }
  | { v: 'request'; id: string }
  | { v: 'collab'; id: string }
  | { v: 'receipt'; id: string };

const SECTIONS: { key: Section; label: string }[] = [
  { key: 'water', label: 'اکسیژن و دما' }, { key: 'feed', label: 'غذا' }, { key: 'mortality', label: 'تلفات' },
  { key: 'biometry', label: 'زیست‌سنجی' }, { key: 'store', label: 'انبار' },
];
const DEFAULT_SECTIONS: Section[] = ['water', 'feed', 'mortality', 'biometry'];
const ORDINAL = ['اول', 'دوم', 'سوم', 'چهارم', 'پنجم', 'ششم', 'هفتم', 'هشتم', 'نهم', 'دهم', 'یازدهم', 'دوازدهم'];
const TOPICS = ['کیفیت آب', 'تغذیه', 'بیماری'];
const OPEN: Status[] = ['pending', 'accepted', 'active'];

const money = (n: number) => faDigits(formatNumber(n));
const fmt = (o: Intl.DateTimeFormatOptions) => (iso: string | Date) => new Intl.DateTimeFormat('fa-IR', o).format(new Date(iso));
const dm = fmt({ day: 'numeric', month: 'long' });
const dmy = fmt({ day: 'numeric', month: 'long', year: 'numeric' });
const wdm = fmt({ weekday: 'long', day: 'numeric', month: 'long' });
const clock = fmt({ hour: 'numeric', minute: '2-digit' });
const monthOnly = fmt({ month: 'long' });
const monthYear = fmt({ month: 'long', year: 'numeric' });
const ordinal = (m: number) => ORDINAL[m - 1] ?? faDigits(m);
const addMonths = (iso: string, m: number) => { const d = new Date(iso); d.setMonth(d.getMonth() + m); return d.toISOString(); };
const list = (xs: string[]) => '\u200f' + (xs.length < 2 ? xs.join('') : xs.slice(0, -1).join('، ') + ' و ' + xs.at(-1));
const labels = (ponds: string[]) => ponds.map((p) => faDigits(p));
/** «۱، ۲، ۴، ۵» read from the right: a leading digit would otherwise turn the line left to right. */
const pondLine = (ponds: string[]) => '\u200f' + labels(ponds).join('، ');
const sectionNames = (s: Section[]) => SECTIONS.filter((x) => s.includes(x.key)).map((x) => x.label).join('، ');
const span = (months: number | null) => (months ? faDigits(months) + ' ماه' : 'تا پایان دوره');
const tracking = (t: string | null) => '\u2066' + faDigits((t ?? '').replace(/(\d{3})(?=\d)/g, '$1 ')) + '\u2069';
const pondChip = (label: string) => (/^[0-9۰-۹]/.test(label) ? 'استخر ' + faDigits(label) : faDigits(label));
const hoursLeft = (iso: string) => Math.max(0, Math.round((Date.parse(iso) - Date.now()) / 3_600_000));
const daysLeft = (iso: string) => Math.max(0, Math.ceil((Date.parse(iso) - Date.now()) / 86_400_000));
const answerBy = (r: Req) => new Date(Date.parse(r.sentAt) + 3 * 86_400_000).toISOString();
/** The months a payment covers: the server fills them when paid; a month to come follows the start. */
function period(r: Req, p: Payment) {
  if (p.periodFrom && p.periodTo) return { from: p.periodFrom, to: p.periodTo };
  if (!r.startsAt) return null;
  return { from: addMonths(r.startsAt, p.month - 1), to: addMonths(r.startsAt, p.month) };
}
function response(h: number | null) {
  if (h == null) return 'هنوز پاسخی نداده';
  return h < 24 ? 'کمتر از ۱ روز' : faDigits(Math.round(h / 24)) + ' روز';
}

/** Where a page's bottom actions go on the phone: the screen's own footer, pinned under the scrolling page as on the boards. */
const Slot = createContext<((n: ReactNode) => void) | null>(null);
function Footer({ children }: { children: ReactNode }) {
  const set = useContext(Slot);
  useEffect(() => { set?.(<View style={{ gap: 4, paddingHorizontal: 16, paddingTop: 8 }}>{children}</View>); });
  useEffect(() => () => set?.(null), [set]);
  if (set) return null;
  return <><View style={{ flexGrow: 1, minHeight: 24 }} /><View style={{ gap: 4 }}>{children}</View></>;
}

/**
 * Boards م۷-۱ to م۷-۸ and م۱۱-۱ to م۱۱-۷: the owner's consultants. On the phone it opens on the list of verified
 * consultants (م۷-۱); on the desktop on the farm's requests and collaborations (م۷-۷, م۱۱-۶).
 */
export const Consultants = memo(function Consultants({ farmId, ponds, wide, onDeep, footer }: {
  farmId: string; ponds: { id: string; label: string }[]; wide: boolean; onDeep?: (deep: boolean) => void;
  /** The phone screen's footer; memo keeps a footer change from rendering the page again. */
  footer?: (n: ReactNode) => void;
}) {
  return (
    <Slot.Provider value={wide ? null : footer ?? null}>
      <ConsultantsPage farmId={farmId} ponds={ponds} wide={wide} onDeep={onDeep} />
    </Slot.Provider>
  );
});

function ConsultantsPage({ farmId, ponds, wide, onDeep }: {
  farmId: string; ponds: { id: string; label: string }[]; wide: boolean; onDeep?: (deep: boolean) => void;
}) {
  const { authed, peek } = useSession();
  const { c } = useAz();
  const root: Page = wide ? { v: 'table' } : { v: 'list' };
  const [stack, setStack] = useState<Page[]>([root]);
  const page = stack.at(-1)!;
  const push = (p: Page) => setStack((s) => [...s, p]);
  const pop = () => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s));
  const replace = (p: Page) => setStack((s) => [...s.slice(0, -1), p]);
  useEffect(() => { onDeep?.(stack.length > 1); }, [stack.length, onDeep]);
  useEffect(() => { setStack([wide ? { v: 'table' } : { v: 'list' }]); }, [wide]);

  const [requests, setRequests] = useState<Req[] | null>(() => peek<{ requests: Req[] }>(`/me/farms/${farmId}/consult-requests`)?.requests ?? null);
  const [error, setError] = useState('');
  const load = useCallback(() => authed<{ requests: Req[] }>(`/me/farms/${farmId}/consult-requests`)
    .then((r) => { setRequests(r.requests); setError(''); })
    .catch((e) => setError(errorMessage(e))), [authed, farmId]);
  useEffect(() => { void load(); }, [load]);

  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');
  async function act<T>(fn: () => Promise<T>) {
    setBusy(true);
    setFailure('');
    try { return await fn(); } catch (e) { setFailure(errorMessage(e)); return undefined; } finally { setBusy(false); }
  }
  const base = `/me/farms/${farmId}`;
  const send = (consultantId: string, d: Draft, kind: 'new' | 'extra' | 'renewal', renews?: string) =>
    act(async () => {
      const r = await authed<{ id: string }>(base + '/consult-requests', {
        method: 'POST', body: { consultantId, kind, renews, pondIds: d.pondIds, months: d.months, sections: d.sections, message: d.message.trim() || undefined },
      });
      await load();
      return r.id;
    });
  const pay = (p: Payment) => act(async () => {
    await authed(base + '/consult-payments/' + p.id + '/pay', { method: 'POST' });
    await load();
    return p.id;
  });
  const cancel = (r: Req) => act(async () => { await authed(base + '/consult-requests/' + r.id + '/cancel', { method: 'POST' }); await load(); return true; });
  const end = (r: Req) => act(async () => { await authed(base + '/consult-requests/' + r.id + '/end', { method: 'POST' }); await load(); return true; });

  const byId = (id: string) => requests?.find((r) => r.id === id);
  const renewalOf = (id: string) => requests?.find((r) => r.renews === id && OPEN.includes(r.status));
  /** Ponds with a consultant now or a request waiting (one consultant per pond, م۷-۳ note 1). */
  const busyPonds = (except?: string) => {
    const m = new Map<string, string>();
    for (const r of requests ?? []) {
      if (!OPEN.includes(r.status) || r.id === except || r.renews === except) continue;
      for (const p of r.pondIds) m.set(p, r.consultant.fullName);
    }
    return m;
  };
  const payments = (requests ?? []).flatMap((r) => r.payments.map((p) => ({ r, p })));
  const [ending, setEnding] = useState<Req | null>(null);
  const [renewing, setRenewing] = useState<Req | null>(null);

  const top = (title?: string) => (
    <View style={{ marginHorizontal: -16, marginTop: -2, marginBottom: -4 }}>
      <TopBar title={title} start={<BackButton onPress={pop} />} />
    </View>
  );
  const problems = (
    <>
      {!!error && <><InlineWarning>{error}</InlineWarning><Button label="دوباره" kind="plain" onPress={() => void load()} /></>}
      {!!failure && <InlineWarning>{failure}</InlineWarning>}
    </>
  );
  // Desktop sub-pages fill the page like every other desktop page (Mahdi: «باید مثل بقیه قسمتا تمام صفحه باشه»).
  const column = (body: ReactNode) => (wide ? <View style={{ width: '100%', gap: 12, flexGrow: 1 }}>{body}</View> : body);
  const openRequest = (r: Req) => push(['active', 'ended', 'completed'].includes(r.status) ? { v: 'collab', id: r.id } : { v: 'request', id: r.id });

  const endDialog = ending && (
    <AlertDialog
      visible
      title={'همکاری با ' + ending.consultant.fullName + ' تمام شود؟'}
      message={'دسترسی او به ' + (ending.ponds.length > 1 ? 'استخر ' + list(labels(ending.ponds)) : pondChip(ending.ponds[0] ?? '')) + ' همین لحظه بسته می‌شود' +
        (ending.payments.some((p) => p.status === 'due') ? ' و پرداخت ماه ' + ordinal(ending.payments.find((p) => p.status === 'due')!.month) + ' لغو می‌شود' : '') +
        '. یادداشت‌هایش در صفحه استخرها می‌مانند.'}
      onDismiss={() => setEnding(null)}
      actions={[
        { label: 'پایان همکاری', style: 'destructivePrimary', onPress: () => { const r = ending; setEnding(null); void end(r); } },
        { label: 'انصراف', style: 'default', onPress: () => setEnding(null) },
      ]}
    />
  );
  const renewal = renewing && (
    <Renewal r={renewing} wide={wide} busy={busy} onClose={() => setRenewing(null)}
      change={() => { const r = renewing; setRenewing(null); push({ v: 'form', id: r.consultantId, renews: r.id, draft: { pondIds: r.pondIds, months: 3, sections: r.sections, message: '' } }); }}
      send={(months) => void send(renewing.consultantId, { pondIds: renewing.pondIds, months, sections: renewing.sections, message: '' }, 'renewal', renewing.id)
        .then((id) => { if (id) setRenewing(null); })} />
  );

  if (page.v === 'table') {
    const rows = (requests ?? []).filter((r) => r.kind !== 'renewal' || !requests?.some((x) => x.id === r.renews && x.status === 'active'))
      .filter((r) => r.status !== 'cancelled');
    const active = rows.filter((r) => r.status === 'active').length;
    const closed = rows.filter((r) => ['declined', 'no_response', 'payment_expired'].includes(r.status)).length;
    const waiting = rows.filter((r) => r.status === 'pending').length;
    return (
      <View style={{ gap: 20 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
          <View style={{ gap: 4 }}>
            <AzText variant="dTitle1" accessibilityRole="header">مشاورها</AzText>
            {requests && (
              <AzText variant="subhead" color="text2">
                {closed
                  ? faDigits(active) + ' همکاری فعال | ' + faDigits(closed) + ' درخواست بسته'
                  : faDigits(active) + ' مشاور فعال | ' + faDigits(waiting) + ' درخواست منتظر پاسخ'}
              </AzText>
            )}
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Button size="desk" kind="secondary" label="پرداخت‌ها" onPress={() => push({ v: 'payments' })} />
            <Button size="desk" label="پیدا کردن مشاور" onPress={() => push({ v: 'list' })} />
          </View>
        </View>
        {problems}
        {requests && (rows.length ? (
          <DeskTable columns={[3, 2, 2, 2, 4, 3]} head={['مشاور', 'استخرها', 'مدت', 'هر ماه', 'وضعیت', 'کار']}
            rows={rows.map((r) => {
              const faded = ['no_response', 'ended', 'completed'].includes(r.status);
              const tone = faded ? 'text3' : 'text';
              const due = r.payments.find((p) => p.status === 'due');
              const renew = renewalOf(r.id);
              const t = (s: string, k: string) => <AzText key={k} variant="dBody" color={tone} numberOfLines={1}>{s}</AzText>;
              const link = (label: string, onPress: () => void) => (
                <Pressable key={label} accessibilityRole="button" onPress={onPress}>
                  <AzText variant="dBody" weight={700} color="accentText">{label}</AzText>
                </Pressable>
              );
              const status: ReactNode = (() => {
                const strong = (a: string, b?: string) => (
                  <AzText key="s" variant="dBody" color={tone} numberOfLines={1}>
                    <AzText variant="dBody" weight={700} color={tone}>{a}</AzText>{b ? ' | ' + b : ''}
                  </AzText>
                );
                switch (r.status) {
                  case 'active': return t('فعال | ' + (renew ? 'تمدید منتظر پاسخ تا ' + dm(answerBy(renew)) : due ? 'پرداخت بعدی ' + dm(due.dueAt) : 'تا پایان دوره'), 's');
                  case 'pending': return strong('منتظر پاسخ تا ' + dm(answerBy(r)));
                  case 'accepted': return strong('پذیرفت', 'پرداخت تا ' + dm(r.payBy!));
                  case 'declined': return strong('نپذیرفت', r.declineReason ?? undefined);
                  case 'payment_expired': return strong('مهلت پرداخت گذشت', dm(r.payBy!));
                  case 'no_response': return t('بی‌پاسخ ماند | مهلت ۳ روز گذشت', 's');
                  default: return t('پایان یافت', 's');
                }
              })();
              const work: ReactNode = (() => {
                switch (r.status) {
                  case 'active': return (
                    <View key="w" style={{ flexDirection: 'row', gap: 6 }}>
                      {renew ? link('دیدن تمدید', () => push({ v: 'request', id: renew.id })) : link('تمدید', () => setRenewing(r))}
                      <AzText variant="dBody" color="text3">|</AzText>
                      {link('پایان همکاری', () => setEnding(r))}
                    </View>
                  );
                  case 'pending': return link('لغو درخواست', () => void cancel(r));
                  case 'accepted': return link('پرداخت', () => due && void pay(due).then((id) => id && push({ v: 'receipt', id })));
                  case 'declined': case 'no_response':
                    return r.suggestions.length ? link(faDigits(r.suggestions.length) + ' مشاور هم‌تخصص', () => push({ v: 'request', id: r.id })) : link('پیدا کردن مشاور', () => push({ v: 'list' }));
                  case 'payment_expired': return link('فرستادن دوباره', () => void send(r.consultantId, { pondIds: r.pondIds, months: r.months, sections: r.sections, message: r.message ?? '' }, 'new'));
                  default: return '';
                }
              })();
              const duration = r.status === 'active' ? (r.endsAt ? 'تا ' + dm(r.endsAt) : 'تا پایان دوره')
                : ['ended', 'completed'].includes(r.status) && r.startsAt
                  ? monthOnly(r.startsAt) + ' تا ' + monthYear(r.endedAt ?? r.endsAt ?? r.startsAt)
                  : r.status === 'pending' && r.months ? span(r.months) + ' از پرداخت' : span(r.months);
              return {
                key: r.id,
                onPress: () => openRequest(r),
                label: r.consultant.fullName,
                cells: [t(r.consultant.fullName, 'n'), t(pondLine(r.ponds), 'p'), t(duration, 'd'),
                  t(money(r.fee * r.pondIds.length) + ' تومان', 'm'), status, work],
              };
            })} />
        ) : (
          <Card>
            <AzText color="text2">هنوز مشاوری برای این مزرعه نیست.</AzText>
            <Button size="desk" label="پیدا کردن مشاور" onPress={() => push({ v: 'list' })} />
          </Card>
        ))}
        {endDialog}
        {renewal}
      </View>
    );
  }

  if (page.v === 'list') {
    return <Directory wide={wide} farmId={farmId} requests={requests} deep={stack.length > 1} back={pop}
      mine={() => push({ v: 'mine' })} open={(id) => push({ v: 'profile', id })} />;
  }

  if (page.v === 'mine') {
    const shown = (requests ?? []).filter((r) => r.status !== 'cancelled');
    return column(
      <View style={{ gap: 12 }}>
        {top('مشاورهای من')}
        {problems}
        <ListGroup>
          {shown.map((r) => (
            <ListRow key={r.id} title={r.consultant.fullName} subtitle={pondLine(r.ponds) + ' | ' + statusLine(r)}
              onPress={() => openRequest(r)} />
          ))}
        </ListGroup>
        <ListGroup>
          <ListRow title="پرداخت‌ها" value={faDigits(payments.filter((x) => x.p.status === 'paid').length) + ' رسید'} onPress={() => push({ v: 'payments' })} />
        </ListGroup>
      </View>,
    );
  }

  if (page.v === 'profile') {
    return column(<Profile farmId={farmId} id={page.id} top={top()} ask={(c) => push({ v: 'form', id: c.id })} />);
  }

  if (page.v === 'form') {
    return column(
      <RequestForm farmId={farmId} consultantId={page.id} ponds={ponds} taken={busyPonds(page.renews)} draft={page.draft}
        renewal={!!page.renews} busy={busy} failure={failure} back={pop}
        send={(d, kind) => void send(page.id, d, page.renews ? 'renewal' : kind, page.renews).then((id) => id && replace({ v: 'request', id }))} />,
    );
  }

  if (page.v === 'payments') {
    const due = payments.filter((x) => x.p.status === 'due').sort((a, b) => a.p.dueAt.localeCompare(b.p.dueAt));
    const paid = payments.filter((x) => x.p.status === 'paid').sort((a, b) => (b.p.paidAt ?? '').localeCompare(a.p.paidAt ?? ''));
    const head = (x: { r: Req; p: Payment }) => x.r.consultant.fullName + ' | ماه ' + ordinal(x.p.month);
    return column(
      <View style={{ gap: 12 }}>
        {top('پرداخت‌ها')}
        {problems}
        {!!due.length && <SectionHeader title="پرداخت بعدی" />}
        {!!due.length && (
          <ListGroup>
            {due.map((x) => {
              const pr = period(x.r, x.p);
              return (
                <ListRow key={x.p.id} title={head(x)} value={money(x.p.amount)}
                  subtitle={[pr ? dm(pr.from) + ' تا ' + dm(pr.to) : null, 'پرداخت تا ' + dm(x.p.dueAt)].filter(Boolean).join(' | ')}
                  onPress={() => push(x.p.month === 1 ? { v: 'request', id: x.r.id } : { v: 'collab', id: x.r.id })} />
              );
            })}
          </ListGroup>
        )}
        {!!paid.length && <SectionHeader title="پرداخت‌شده" />}
        {!!paid.length && (
          <ListGroup>
            {paid.map((x) => (
              <ListRow key={x.p.id} title={head(x)} value={money(x.p.amount)}
                subtitle={dm(x.p.paidAt!) + '، ' + clock(x.p.paidAt!) + ' | پیگیری ' + tracking(x.p.tracking)}
                onPress={() => push({ v: 'receipt', id: x.p.id })} />
            ))}
          </ListGroup>
        )}
        {requests && !due.length && !paid.length && <AzText color="text2">هنوز پرداختی نیست.</AzText>}
        <AzText variant="footnote" color="text2">همه مبلغ‌ها به تومان و به حساب آبزیار است.</AzText>
      </View>,
    );
  }

  if (page.v === 'receipt') {
    const x = payments.find((y) => y.p.id === page.id);
    if (!x) return column(<View style={{ gap: 12 }}>{top('رسید پرداخت')}{problems}</View>);
    const { r, p } = x;
    const pr = period(r, p);
    const next = r.payments.find((q) => q.month === p.month + 1 && q.status === 'due');
    return column(
      <View style={{ gap: 12, flexGrow: 1 }}>
        {top('رسید پرداخت')}
        <Card variant="hero" gap={12}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <CheckIcon size={20} color={c.text} />
            <AzText variant="headline" weight={700}>پرداخت شد</AzText>
          </View>
          <AzText variant="largeTitle" weight={700}>{money(p.amount) + ' تومان'}</AzText>
          <Rows items={[
            ['به', 'آبزیار، برای مشاوره ' + r.consultant.fullName],
            ['برای', 'ماه ' + ordinal(p.month) + (pr ? ' | ' + dm(pr.from) + ' تا ' + dm(pr.to) : '')],
            ['شماره پیگیری', tracking(p.tracking)],
            ['زمان', dm(p.paidAt!) + '، ' + clock(p.paidAt!)],
          ]} />
        </Card>
        <Steps items={[
          ...(p.month === 1 ? [{ done: true, title: 'همکاری شروع شد', sub: r.consultant.fullName + ' از همین حالا استخر ' + list(labels(r.ponds)) + ' را می‌بیند' }] : []),
          ...(next ? [{ done: false, title: 'پرداخت ماه ' + ordinal(next.month), sub: money(next.amount) + ' تومان | تا ' + dm(next.dueAt) + ' | یادآوری ۳ روز پیش از آن' }] : []),
          { done: false, title: 'پایان همکاری', sub: r.endsAt ? dmy(r.endsAt) : 'پایان دوره استخرها' },
        ]} />
        <Footer><Button size="lg" kind="secondary" label="دیدن همه پرداخت‌ها" onPress={() => push({ v: 'payments' })} /></Footer>
      </View>,
    );
  }

  const r = byId(page.id);
  if (!r) return column(<View style={{ gap: 12 }}>{top('درخواست مشاوره')}{problems}</View>);

  if (page.v === 'collab') {
    const due = r.payments.find((p) => p.status === 'due');
    const paid = r.payments.filter((p) => p.status === 'paid');
    const live = r.status === 'active';
    const renew = renewalOf(r.id);
    const total = r.months;
    const current = paid.length;
    return column(
      <View style={{ gap: 12, flexGrow: 1 }}>
        {top('همکاری')}
        {problems}
        <Card gap={14}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Person />
            <View style={{ flex: 1 }}>
              <AzText variant="title3" weight={700}>{r.consultant.fullName}</AzText>
              <AzText variant="subhead" color="text2">{r.consultant.specialty + ' | ' + r.consultant.city}</AzText>
            </View>
            <Tag label={live ? 'فعال' : r.status === 'ended' ? 'پایان زودتر' : 'پایان یافت'} ok={live} />
          </View>
          {r.startsAt && (
            <View style={{ gap: 8 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <AzText variant="subhead" color="text2">{total ? 'ماه ' + faDigits(Math.min(current, total)) + ' از ' + faDigits(total) : 'ماه ' + faDigits(current)}</AzText>
                <AzText variant="subhead" color="text2">{dm(r.startsAt) + ' تا ' + (r.endsAt ? dmy(r.endsAt) : 'پایان دوره')}</AzText>
              </View>
              <Bar value={total ? Math.min(current, total) / total : 1} />
            </View>
          )}
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Tile label="استخرها" value={list(labels(r.ponds))} />
            <Tile label="هر ماه" value={money(r.fee * r.pondIds.length)} sub="تومان" />
          </View>
          <AzText variant="subhead" color="text2">بخش‌هایی که می‌بینند</AzText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {SECTIONS.filter((s) => r.sections.includes(s.key)).map((s) => (
              <View key={s.key} style={{ borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3, boxShadow: `inset 0 0 0 1px ${c.controlLine}`, backgroundColor: c.surface }}>
                <AzText variant="footnote" weight={700}>{s.label}</AzText>
              </View>
            ))}
          </View>
        </Card>
        {live && due && (
          <Card gap={12}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
              <View style={{ gap: 2 }}>
                <AzText variant="subhead" color="text2">{'پرداخت ماه ' + ordinal(due.month)}</AzText>
                <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
                  <AzText variant="title2" weight={700}>{money(due.amount)}</AzText>
                  <AzText variant="footnote" color="text2">تومان</AzText>
                </View>
              </View>
              <View style={{ gap: 2, alignItems: 'flex-end' }}>
                <AzText variant="subhead" color="text2">مهلت</AzText>
                <AzText variant="headline" weight={700}>{dm(due.dueAt)}</AzText>
                <AzText variant="footnote" color="text2">{faDigits(daysLeft(due.dueAt)) + ' روز مانده'}</AzText>
              </View>
            </View>
            <Button size="lg" kind="secondary" label={'پرداخت ماه ' + ordinal(due.month)} disabled={busy}
              onPress={() => void pay(due).then((id) => id && push({ v: 'receipt', id }))} />
          </Card>
        )}
        {renew && (
          <InlineWarning kind="info">{'تمدید ' + span(renew.months) + ' منتظر پاسخ تا ' + dm(answerBy(renew))}</InlineWarning>
        )}
        <ListGroup>
          <ListRow title="یادداشت‌های توصیه" subtitle="هنوز یادداشتی نگذاشته" value={faDigits(0)} />
          <ListRow title="پرداخت‌ها" value={faDigits(paid.length) + ' رسید'} onPress={() => push({ v: 'payments' })} />
        </ListGroup>
        {live && (
          <Footer>
            {!renew && <Button size="lg" kind="secondary" label="تمدید همکاری" onPress={() => setRenewing(r)} />}
            <Button size="lg" kind="plain" danger label="پایان همکاری" onPress={() => setEnding(r)} />
          </Footer>
        )}
        {endDialog}
        {renewal}
      </View>,
    );
  }

  // page.v === 'request': waiting, accepted (م۷-۵), declined or unanswered (م۱۱-۱), payment missed (م۱۱-۲).
  return column(
    <RequestPage r={r} farmId={farmId} top={top('درخواست مشاوره')} problems={problems} busy={busy}
      pay={() => { const p = r.payments.find((q) => q.status === 'due'); if (p) void pay(p).then((id) => id && replace({ v: 'receipt', id })); }}
      cancel={() => void cancel(r)}
      again={() => void send(r.consultantId, { pondIds: r.pondIds, months: r.months, sections: r.sections, message: r.message ?? '' }, 'new').then((id) => id && replace({ v: 'request', id }))}
      suggest={(c) => push({ v: 'form', id: c.id, draft: { pondIds: r.pondIds, months: r.months, sections: r.sections, message: r.message ?? '' } })}
      all={() => push({ v: 'list' })} />,
  );
}

function statusLine(r: Req) {
  switch (r.status) {
    case 'pending': return 'منتظر پاسخ تا ' + dm(answerBy(r));
    case 'accepted': return 'پذیرفت، پرداخت تا ' + dm(r.payBy!);
    case 'declined': return 'نپذیرفت';
    case 'no_response': return 'بی‌پاسخ ماند';
    case 'payment_expired': return 'مهلت پرداخت گذشت';
    case 'active': return r.kind === 'renewal' ? 'تمدید فعال' : 'فعال' + (r.endsAt ? ' تا ' + dm(r.endsAt) : '');
    default: return 'پایان یافت';
  }
}

export function Person({ large = false }: { large?: boolean }) {
  const { c } = useAz();
  const s = large ? 64 : 48;
  return (
    <View style={{ width: s, height: s, borderRadius: s / 2, backgroundColor: c.fill2, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}>
      <UserIcon size={s * 0.82} color={c.text2} weight="fill" style={{ marginBottom: -s * 0.12 }} />
    </View>
  );
}

export function Tag({ label, ok }: { label: string; ok?: boolean }) {
  const { c } = useAz();
  return (
    <View style={{ borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4, backgroundColor: ok ? c.okBg : c.fill1 }}>
      <AzText variant="footnote" weight={700} color={ok ? 'ok' : 'text2'}>{label}</AzText>
    </View>
  );
}

export function Verified() {
  const { c } = useAz();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 3, boxShadow: `inset 0 0 0 1px ${c.controlLine}`, backgroundColor: c.surface }}>
      <CheckIcon size={14} color={c.text} />
      <AzText variant="footnote" weight={700}>تأییدشده آبزیار</AzText>
    </View>
  );
}

function Tile({ label, value, sub, warn }: { label: string; value: string; sub?: string; warn?: boolean }) {
  const { c } = useAz();
  return (
    <View style={{ flex: 1, minWidth: 0, backgroundColor: c.fill1, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 14, gap: 2 }}>
      <AzText variant="footnote" color="text2">{label}</AzText>
      <AzText variant="headline" weight={700} color={warn ? 'warn' : 'text'} numberOfLines={1} adjustsFontSizeToFit>{value}</AzText>
      {sub ? <AzText variant="footnote" color="text2">{sub}</AzText> : null}
    </View>
  );
}

export function Bar({ value }: { value: number }) {
  const { c } = useAz();
  return (
    <View style={{ height: 6, borderRadius: 3, backgroundColor: c.fill2, overflow: 'hidden' }}>
      <View style={{ width: `${Math.round(Math.max(0, Math.min(1, value)) * 100)}%`, height: 6, borderRadius: 3, backgroundColor: c.primary }} />
    </View>
  );
}

/** Label and value lines inside a card: grey label at the start, the value at the end. */
export function Rows({ items }: { items: [string, string][] }) {
  return (
    <View style={{ gap: 10 }}>
      {items.map(([k, v]) => (
        <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
          <AzText color="text2">{k}</AzText>
          <AzText style={{ flexShrink: 1, textAlign: 'left' }}>{v}</AzText>
        </View>
      ))}
    </View>
  );
}

/** The request's path, each step with its time (م۷-۵ note 3, م۱۱-۲). */
export function Steps({ items }: { items: { done: boolean; title: string; sub: string }[] }) {
  const { c } = useAz();
  return (
    <ListGroup>
      {items.map((s) => (
        <ListRow key={s.title} title={s.title} subtitle={s.sub}
          end={s.done ? <CheckIcon size={24} color={c.accentText} /> : <ClockIcon size={24} color={c.accentText} />} />
      ))}
    </ListGroup>
  );
}

function ConsultantCard({ k, onPress, wide }: { k: Consultant; onPress: () => void; wide?: boolean }) {
  const { c } = useAz();
  const full = k.free <= 0;
  return (
    <Lift accessibilityRole="button" accessibilityLabel={k.fullName} onPress={onPress}
      style={{ opacity: full && !k.acceptsExtra ? 0.6 : 1, flexBasis: wide ? '48%' : undefined, flexGrow: 1 }}>
      <Card gap={14}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Person />
          <View style={{ flex: 1, gap: 2 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <AzText variant="title3" weight={700}>{k.fullName}</AzText>
              <SealCheckIcon size={22} color={c.accentText} weight="fill" />
            </View>
            <AzText variant="subhead" color="text2">{k.specialty + '، ' + k.city}</AzText>
          </View>
          <CaretLeftIcon size={22} color={c.text2} />
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Tile label="هزینه هر استخر" value={money(k.fee)} sub="تومان در ماه" />
          <Tile label="ظرفیت خالی" value={full ? 'پر' : faDigits(k.free) + ' استخر'} warn={full}
            sub={full ? faDigits(k.used) + ' از ' + faDigits(k.capacity) + ' استخر' : 'از ' + faDigits(k.capacity)} />
        </View>
        {full && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <InfoIcon size={22} color={c.accentText} weight="fill" />
            <AzText variant="subhead" color="text2">{k.acceptsExtra ? 'درخواست ظرفیت اضافه را می‌پذیرد.' : 'فعلاً درخواست تازه نمی‌پذیرد.'}</AzText>
          </View>
        )}
      </Card>
    </Lift>
  );
}

/** م۷-۱: verified consultants, the free ones first, then the full who take extra requests, then the rest. */
function Directory({ wide, farmId, requests, deep, back, mine, open }: {
  wide: boolean; farmId: string; requests: Req[] | null; deep: boolean; back: () => void; mine: () => void; open: (id: string) => void;
}) {
  const { authed, peek } = useSession();
  const { c } = useAz();
  const [items, setItems] = useState<Consultant[] | null>(() => peek<{ items: Consultant[] }>(`/me/farms/${farmId}/consultants`)?.items ?? null);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [free, setFree] = useState(false);
  const [topic, setTopic] = useState<string | null>(null);
  const [inviting, setInviting] = useState<string | null>(null);
  const [invited, setInvited] = useState(false);
  useEffect(() => {
    void authed<{ items: Consultant[] }>(`/me/farms/${farmId}/consultants`).then((r) => setItems(r.items)).catch((e) => setError(errorMessage(e)));
  }, [authed, farmId]);
  const shown = (items ?? []).filter((k) => (!free || k.free > 0)
    && (!topic || [k.specialty, ...(k.topics ?? [])].some((t) => t.includes(topic)))
    && (!q.trim() || [k.fullName, k.specialty, k.city, ...(k.topics ?? [])].some((t) => t.includes(q.trim()))));
  const live = (requests ?? []).filter((r) => r.status === 'active');
  const waiting = (requests ?? []).filter((r) => r.status === 'pending' || r.status === 'accepted');
  const summary = [live.map((r) => r.consultant.fullName).join('، '), waiting.length ? faDigits(waiting.length) + ' درخواست منتظر پاسخ' : '']
    .filter(Boolean).join(' و ');
  const mobile = normalizeIranMobile(inviting ?? '');
  return (
    <View style={{ gap: 12 }}>
      {wide ? (
        <View style={{ gap: 4 }}>
          {deep && <View style={{ marginBottom: 8 }}><BackButton label="مشاورها" onPress={back} /></View>}
          <AzText variant="dTitle1" accessibilityRole="header">پیدا کردن مشاور</AzText>
          <AzText variant="subhead" color="text2">مشاوران تأییدشده در آبزیار</AzText>
        </View>
      ) : (
        <View style={{ gap: 2, paddingBottom: 6 }}>
          <AzText variant="largeTitle" accessibilityRole="header">مشاوران</AzText>
          <AzText variant="subhead" color="text2">مشاوران تأییدشده در آبزیار</AzText>
        </View>
      )}
      {!wide && !!requests?.some((r) => r.status !== 'cancelled') && (
        <ListGroup>
          <ListRow title="مشاورهای من" subtitle={summary || 'درخواست‌ها و همکاری‌های گذشته'} onPress={mine}
            lead={<View style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' }}>
              <UsersThreeIcon size={24} color={c.onPrimary} /></View>} />
        </ListGroup>
      )}
      <View style={{ maxWidth: wide ? 560 : undefined }}>
        <SearchField value={q} onChangeText={setQ} placeholder="نام، تخصص یا شهر" desk={wide} />
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Chip label="ظرفیت خالی" selected={free} onPress={() => setFree((f) => !f)} />
        {TOPICS.map((t) => <Chip key={t} label={t} selected={topic === t} onPress={() => setTopic((x) => (x === t ? null : t))} />)}
      </View>
      {!!error && <InlineWarning>{error}</InlineWarning>}
      <View style={wide ? { flexDirection: 'row', flexWrap: 'wrap', gap: 12 } : { gap: 12 }}>
        {shown.map((k) => <ConsultantCard key={k.id} k={k} wide={wide} onPress={() => open(k.id)} />)}
      </View>
      {items && !shown.length && <AzText color="text2">مشاوری با این جست‌وجو پیدا نشد.</AzText>}
      <ListGroup>
        <ListRow title="مشاورتان در آبزیار نیست؟" subtitle={invited ? 'شماره رسید؛ پس از تأیید تیم آبزیار در فهرست می‌آید.' : 'شماره‌اش را بدهید تا دعوت شود'}
          onPress={() => setInviting('')} />
      </ListGroup>
      <Sheet visible={inviting != null} title="دعوت مشاور" cancelLabel="انصراف" doneLabel="فرستادن" height={320}
        doneDisabled={!mobile} onClose={() => setInviting(null)}
        onDone={() => {
          if (!mobile) return;
          void authed(`/me/farms/${farmId}/consult-invites`, { method: 'POST', body: { mobile: '0' + mobile.slice(-10) } })
            .then(() => { setInvited(true); setInviting(null); })
            .catch((e) => setError(errorMessage(e)));
        }}>
        <TextField label="شماره موبایل مشاور" value={inviting ?? ''} onChangeText={setInviting} keyboardType="phone-pad" autoFocus
          helper="با پیامک دعوت می‌شود. تا پروفایلش را بسازد و تیم آبزیار تأییدش کند، در فهرست دیده نمی‌شود." />
      </Sheet>
    </View>
  );
}

/** م۷-۲: who the consultant is, what the system counts, the approved fee, and the one action that fits their capacity. */
function Profile({ farmId, id, top, ask }: { farmId: string; id: string; top: ReactNode; ask: (c: Consultant) => void }) {
  const { authed } = useSession();
  const [k, setK] = useState<Consultant | null>(null);
  const [error, setError] = useState('');
  const load = useCallback(() => authed<Consultant>(`/me/farms/${farmId}/consultants/${id}`).then(setK).catch((e) => setError(errorMessage(e))), [authed, farmId, id]);
  useEffect(() => { void load(); }, [load]);
  if (!k) return <View style={{ gap: 12 }}>{top}{!!error && <InlineWarning>{error}</InlineWarning>}</View>;
  const full = k.free <= 0;
  const watch = () => void authed(`/me/farms/${farmId}/consultants/${k.id}/watch`, { method: 'POST' }).then(load).catch((e) => setError(errorMessage(e)));
  return (
    <View style={{ gap: 12, flexGrow: 1 }}>
      {top}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <Person large />
        <View style={{ flex: 1, gap: 6, alignItems: 'flex-start' }}>
          <AzText variant="title2" weight={700}>{k.fullName}</AzText>
          <Verified />
          <AzText variant="subhead" color="text2">{k.specialty + ' | ' + k.city}</AzText>
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Card style={{ flex: 1 }} gap={4}>
          <AzText variant="subhead" color="text2">سابقه</AzText>
          <AzText variant="title2" weight={700}>{k.years != null ? faDigits(k.years) + ' سال' : '—'}</AzText>
          <AzText variant="footnote" color="text2">نوشته خود مشاور</AzText>
        </Card>
        <Card style={{ flex: 1 }} gap={4}>
          <AzText variant="subhead" color="text2">در آبزیار</AzText>
          <AzText variant="title2" weight={700}>{faDigits(k.farms) + ' مزرعه'}</AzText>
          <AzText variant="footnote" color="text2">{faDigits(k.ponds) + ' استخر' + (k.since ? ' از ' + faDigits(new Intl.DateTimeFormat('fa-IR-u-nu-latn', { year: 'numeric' }).format(new Date(k.since))) : '')}</AzText>
        </Card>
      </View>
      <Card gap={10}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <AzText color="text2">{'ظرفیت: ' + faDigits(Math.min(k.used, k.capacity)) + ' از ' + faDigits(k.capacity) + ' استخر'}</AzText>
          <AzText color={full ? 'warn' : 'text2'}>{full ? 'ظرفیت پر' : faDigits(k.free) + ' استخر خالی'}</AzText>
        </View>
        <Bar value={k.capacity ? Math.min(1, k.used / k.capacity) : 1} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <AzText color="text2">مزرعه‌ها</AzText>
          <AzText>{faDigits(k.activeFarms)}</AzText>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <AzText color="text2">پاسخ معمول</AzText>
          <AzText>{response(k.responseHours)}</AzText>
        </View>
      </Card>
      <Card gap={6}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <AzText variant="headline" weight={700}>هزینه مشاوره</AzText>
          <Verified />
        </View>
        <AzText variant="title2" weight={700}>{money(k.fee) + ' تومان'}</AzText>
        <AzText color="text2">هر استخر در ماه</AzText>
        <AzText variant="subhead" color="text2" style={{ marginTop: 6 }}>
          پرداخت فقط از راه آبزیار است. آبزیار بعد از هر ماه همکاری سهم مشاور را به او می‌پردازد.
        </AzText>
      </Card>
      {!!k.bio && <Card><AzText>{k.bio}</AzText></Card>}
      {!!k.history?.length && (
        <>
          <SectionHeader title="سابقه در آبزیار" />
          <ListGroup>
            {k.history.map((h) => <ListRow key={h.farm + h.period} title={h.farm + ' | ' + h.city} subtitle={faDigits(h.ponds) + ' استخر | ' + h.period} />)}
          </ListGroup>
        </>
      )}
      {!!error && <InlineWarning>{error}</InlineWarning>}
      <Footer>
        {!full ? (
          <Button size="lg" label="درخواست مشاوره" onPress={() => ask(k)} />
        ) : k.acceptsExtra ? (
          <Button size="lg" label="درخواست ظرفیت اضافه" onPress={() => ask(k)} />
        ) : (
          <Button size="lg" label={k.watched ? 'وقتی ظرفیت خالی شد خبرتان می‌کنیم' : 'وقتی ظرفیت خالی شد خبرم کن'} disabled={k.watched} onPress={watch} />
        )}
      </Footer>
    </View>
  );
}

/**
 * م۷-۳ and م۷-۴: ponds, months, sections and a message. A pond with another consultant is dashed with their name; going
 * over the free capacity turns the form into an extra-capacity request, when the consultant takes those.
 */
function RequestForm({ farmId, consultantId, ponds, taken, draft, renewal, busy, failure, back, send }: {
  farmId: string; consultantId: string; ponds: { id: string; label: string }[]; taken: Map<string, string>; draft?: Draft;
  renewal: boolean; busy: boolean; failure: string; back: () => void; send: (d: Draft, kind: 'new' | 'extra') => void;
}) {
  const { authed } = useSession();
  const { c } = useAz();
  const [k, setK] = useState<Consultant | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    void authed<Consultant>(`/me/farms/${farmId}/consultants/${consultantId}`).then(setK).catch((e) => setError(errorMessage(e)));
  }, [authed, farmId, consultantId]);
  const [picked, setPicked] = useState<string[]>(draft?.pondIds.filter((p) => !taken.has(p)) ?? []);
  const [months, setMonths] = useState<number | null>(draft ? draft.months : 3);
  const [sections, setSections] = useState<Section[]>(draft?.sections ?? DEFAULT_SECTIONS);
  const [message, setMessage] = useState(draft?.message ?? '');
  const watch = () => void authed(`/me/farms/${farmId}/consultants/${consultantId}/watch`, { method: 'POST' })
    .then(() => setK((x) => x && { ...x, watched: true })).catch((e) => setError(errorMessage(e)));
  const header = (title: string) => (
    <View style={{ marginHorizontal: -16, marginTop: -2, marginBottom: -4 }}>
      <TopBar title={title} start={<BackButton onPress={back} />} />
    </View>
  );
  if (!k) return <View style={{ gap: 12 }}>{header('درخواست مشاوره')}{!!error && <InlineWarning>{error}</InlineWarning>}</View>;
  const n = picked.length;
  const over = renewal ? 0 : Math.max(0, n - k.free);
  const extra = !renewal && (k.free <= 0 || over > 0);
  const blocked = extra && !k.acceptsExtra;
  const monthly = n * k.fee;
  const title = renewal ? 'تمدید همکاری' : extra && k.acceptsExtra ? 'درخواست ظرفیت اضافه' : 'درخواست مشاوره';
  const order = [...ponds].sort((a, b) => Number(taken.has(a.id)) - Number(taken.has(b.id)));
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const d: Draft = { pondIds: picked, months, sections, message };
  return (
    <View style={{ gap: 12, flexGrow: 1 }}>
      {header(title)}
      {k.free <= 0 && !renewal && (
        <Card gap={6}>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <WarningIcon size={26} color={c.warn} />
            <View style={{ flex: 1, gap: 4 }}>
              <AzText variant="headline" weight={700}>{'ظرفیت ' + k.fullName + ' پر است'}</AzText>
              <AzText>{faDigits(k.used) + ' از ' + faDigits(k.capacity) + ' استخر. ' +
                (k.acceptsExtra ? 'او گفته درخواست بیشتر از ظرفیت را هم می‌پذیرد، ولی ممکن است نپذیرد.' : 'فعلاً درخواست تازه نمی‌پذیرد.')}</AzText>
            </View>
          </View>
        </Card>
      )}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Person />
        <View style={{ flex: 1 }}>
          <AzText variant="title3">{k.fullName}</AzText>
          <AzText variant="subhead" color="text2">
            {k.free > 0 ? faDigits(k.free) + ' استخر خالی' : 'ظرفیت پر' + (k.acceptsExtra ? ' | درخواست اضافه را می‌پذیرد' : '')}
          </AzText>
        </View>
      </View>
      <SectionHeader title="استخرها" />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {order.map((p) => {
          const who = taken.get(p.id);
          return (
            <Chip key={p.id} label={pondChip(p.label) + (who ? ' | ' + who : '')} selected={picked.includes(p.id)} disabled={!!who}
              onPress={() => toggle(p.id)} />
          );
        })}
      </View>
      {n > 0 && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          {over > 0 || k.free <= 0 ? <InfoIcon size={20} color={c.text} /> : <CheckIcon size={20} color={c.text} />}
          <AzText variant="subhead" color="text2">
            {faDigits(n) + ' استخر انتخاب شد | ' + (renewal ? 'همان ظرفیت همکاری فعلی' : extra ? faDigits(k.free <= 0 ? n : over) + ' استخر بیشتر از ظرفیت' : 'در ظرفیت خالی')}
          </AzText>
        </View>
      )}
      {blocked && <InlineWarning>بیشتر از ظرفیت خالی این مشاور است و او درخواست اضافه نمی‌پذیرد.</InlineWarning>}
      <SectionHeader title="مدت" />
      <SegmentedControl segments={[{ key: '1', label: '۱ ماه' }, { key: '3', label: '۳ ماه' }, { key: 'end', label: 'تا پایان دوره' }]}
        value={months == null ? 'end' : String(months) === '1' ? '1' : '3'} onChange={(v) => setMonths(v === 'end' ? null : Number(v))} />
      {!extra && n > 0 && (
        <Card gap={10}>
          <Rows items={[
            ['هر ماه', money(monthly) + ' تومان'],
            [months ? 'کل ' + faDigits(months) + ' ماه' : 'کل تا پایان دوره', months ? money(monthly * months) + ' تومان' : 'برآوردی، به طول دوره بستگی دارد'],
          ]} />
          <AzText variant="subhead" color="text2">
            {faDigits(n) + ' استخر × ' + money(k.fee) + ' تومان. هر ماه پیش از شروعش به آبزیار پرداخت می‌شود.'}
          </AzText>
        </Card>
      )}
      {!extra && (
        <>
          <SectionHeader title="بخش‌هایی که می‌بیند" />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {SECTIONS.map((s) => (
              <Chip key={s.key} label={s.label} selected={sections.includes(s.key)}
                onPress={() => setSections((x) => (x.includes(s.key) ? x.filter((y) => y !== s.key) : [...x, s.key]))} />
            ))}
          </View>
        </>
      )}
      <TextField label="پیام برای مشاور" value={message} onChangeText={setMessage} multiline maxLength={500}
        placeholder="اختیاری؛ مثلاً مشکل فعلی استخرها" />
      {(!!error || !!failure) && <InlineWarning>{error || failure}</InlineWarning>}
      <Footer>
      <AzText variant="footnote" color="text2" align="center">
        {renewal ? 'پولی گرفته نمی‌شود تا ' + k.fullName + ' بپذیرد. پاسخ تا ۳ روز.'
          : extra ? 'اگر بپذیرد: هر ماه ' + money(monthly) + ' تومان، پرداخت بعد از پذیرفتن'
            : 'الان پولی گرفته نمی‌شود. پرداخت بعد از پذیرفتن مشاور است.'}
      </AzText>
      <Button size="lg" label={renewal ? 'فرستادن درخواست تمدید' : extra ? 'فرستادن درخواست ظرفیت اضافه' : 'فرستادن درخواست'}
        disabled={!n || !sections.length || blocked || busy} onPress={() => send(d, extra ? 'extra' : 'new')} />
      {extra && !renewal && (
        <Button size="lg" kind="plain" label={k.watched ? 'وقتی ظرفیت خالی شد خبرتان می‌کنیم' : 'وقتی ظرفیت خالی شد خبرم کن'} disabled={k.watched} onPress={watch} />
      )}
      </Footer>
    </View>
  );
}

/** م۷-۵, م۱۱-۱ and م۱۱-۲, and the wait before an answer. */
function RequestPage({ r, farmId, top, problems, busy, pay, cancel, again, suggest, all }: {
  r: Req; farmId: string; top: ReactNode; problems: ReactNode; busy: boolean; pay: () => void; cancel: () => void; again: () => void;
  suggest: (c: Consultant) => void; all: () => void;
}) {
  const { authed } = useSession();
  const { c } = useAz();
  const name = r.consultant.fullName;
  const [now, setNow] = useState<Consultant | null>(null);
  const [count, setCount] = useState<number | null>(null);
  const [asking, setAsking] = useState(false);
  useEffect(() => {
    if (r.status === 'payment_expired') {
      void authed<Consultant>(`/me/farms/${farmId}/consultants/${r.consultantId}`).then(setNow).catch(() => {});
    }
    if (r.status === 'declined' || r.status === 'no_response') {
      void authed<{ items: Consultant[] }>(`/me/farms/${farmId}/consultants`).then((x) => setCount(x.items.length)).catch(() => {});
    }
  }, [authed, farmId, r.consultantId, r.status]);
  const first = r.payments.find((p) => p.month === 1);
  const scope: [string, string][] = [
    ['استخرها', pondLine(r.ponds)],
    ['مدت', r.months ? span(r.months) + ' از روز پرداخت' : 'تا پایان دوره'],
    ['بخش‌ها', sectionNames(r.sections)],
  ];
  const sent = { done: true, title: 'درخواست فرستاده شد', sub: wdm(r.sentAt) + '، ' + clock(r.sentAt) };
  const took = r.respondedAt ? { done: true, title: name + ' پذیرفت', sub: wdm(r.respondedAt) + '، ' + clock(r.respondedAt) } : null;

  if (r.status === 'declined' || r.status === 'no_response') {
    const rest = count == null ? 0 : count - r.suggestions.length - 1;
    return (
      <View style={{ gap: 12 }}>
        {top}
        {problems}
        <Card gap={10}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <XCircleIcon size={28} color={c.warn} weight="fill" />
            <AzText variant="headline" weight={700}>{r.status === 'declined' ? name + ' نپذیرفت' : name + ' پاسخ نداد'}</AzText>
          </View>
          <AzText color="text2" style={{ paddingStart: 38 }}>{r.status === 'declined' ? '«' + (r.declineReason ?? '') + '»' : 'مهلت ۳ روز پاسخ گذشت.'}</AzText>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <CheckCircleIcon size={28} color={c.ok} weight="fill" />
            <AzText>پولی از شما گرفته نشده است.</AzText>
          </View>
        </Card>
        {r.suggestions.length ? (
          <>
            <View style={{ gap: 2, marginTop: 8 }}>
              <AzText variant="headline" weight={700}>مشاوران دیگر برای همین درخواست</AzText>
              <AzText variant="subhead" color="text2">
                {'استخر ' + list(labels(r.ponds)) + '، ' + (r.months ? 'به مدت ' + span(r.months) : 'تا پایان دوره') + '، ' + r.consultant.specialty}
              </AzText>
            </View>
            {r.suggestions.map((k) => (
              <Card key={k.id} gap={14}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <Person />
                  <View style={{ flex: 1 }}>
                    <AzText variant="title3" weight={700}>{k.fullName}</AzText>
                    <AzText variant="subhead" color="text2">{k.specialty + '، ' + k.city}</AzText>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <Tile label="هزینه ماهانه" value={money(k.fee * r.pondIds.length)} sub={'تومان برای ' + faDigits(r.pondIds.length) + ' استخر'} />
                  <Tile label="ظرفیت خالی" value={faDigits(k.free)} sub="استخر" />
                </View>
                <Button size="lg" kind="secondary" label="ادامه با این مشاور" onPress={() => suggest(k)} />
              </Card>
            ))}
          </>
        ) : (
          <AzText color="text2">اکنون مشاور هم‌تخصصی با ظرفیت خالی برای همین استخرها نیست.</AzText>
        )}
        <Button size="lg" kind="plain" label={rest > 0 ? 'دیدن ' + faDigits(rest) + ' مشاور دیگر' : 'دیدن همه مشاوران'} onPress={all} />
      </View>
    );
  }

  if (r.status === 'payment_expired') {
    return (
      <View style={{ gap: 12, flexGrow: 1 }}>
        {top}
        {problems}
        <Card gap={10}>
          <AzText variant="headline" weight={700}>درخواست بسته شد</AzText>
          <AzText variant="callout">
            {name + ' درخواست را ' + dm(r.respondedAt!) + ' پذیرفت، ولی ماه اول تا ' + dm(r.payBy!) + '، ' + clock(r.payBy!) + ' پرداخت نشد.'}
          </AzText>
          <AzText variant="subhead" color="text2">{'پولی گرفته نشده است. ظرفیت ' + name + ' آزاد شد و به او هم خبر داده شد.'}</AzText>
        </Card>
        <Steps items={[sent, ...(took ? [took] : []), { done: false, title: 'مهلت پرداخت گذشت', sub: wdm(r.payBy!) + '، ' + clock(r.payBy!) }]} />
        <Footer>
        {now && (
          <AzText variant="footnote" color="text2" align="center">
            {name + ' باید دوباره بپذیرد. ' + (now.free > 0 ? 'الان ' + faDigits(now.free) + ' استخر خالی دارد.' : 'الان ظرفیتش پر است.')}
          </AzText>
        )}
        <Button size="lg" label="فرستادن دوباره همین درخواست" disabled={busy} onPress={again} />
        </Footer>
      </View>
    );
  }

  if (r.status === 'accepted' && first) {
    return (
      <View style={{ gap: 12, flexGrow: 1 }}>
        {top}
        {problems}
        <Card variant="hero" gap={12}>
          <AzText variant="headline" weight={700}>{name + ' درخواست شما را پذیرفت'}</AzText>
          <Rows items={scope} />
        </Card>
        <Card gap={10}>
          <Rows items={[
            ['ماه اول', money(first.amount) + ' تومان'],
            ...(r.months ? [['کل ' + faDigits(r.months) + ' ماه', money(first.amount * r.months) + ' تومان'] as [string, string]] : []),
            ['مهلت پرداخت', 'تا ' + dm(r.payBy!) + '، ' + clock(r.payBy!) + ' | ' + faDigits(hoursLeft(r.payBy!)) + ' ساعت'],
          ]} />
          <AzText variant="subhead" color="text2">مبلغ به آبزیار پرداخت می‌شود. آبزیار بعد از پایان هر ماه همکاری سهم مشاور را به او می‌پردازد.</AzText>
        </Card>
        <Steps items={[sent, ...(took ? [took] : []), { done: false, title: 'پرداخت ماه اول', sub: 'بعد از پرداخت، همکاری همان لحظه شروع می‌شود' }]} />
        <Footer>
          <Button size="lg" label={'پرداخت ' + money(first.amount) + ' تومان'} disabled={busy} onPress={pay} />
          <Button size="lg" kind="plain" label="انصراف از درخواست" onPress={() => setAsking(true)} />
        </Footer>
        <AlertDialog visible={asking} title="انصراف از درخواست؟" message={'پولی گرفته نشده است. به ' + name + ' خبر داده می‌شود و ظرفیتش آزاد می‌شود.'}
          onDismiss={() => setAsking(false)}
          actions={[
            { label: 'انصراف از درخواست', style: 'destructivePrimary', onPress: () => { setAsking(false); cancel(); } },
            { label: 'ماندن', style: 'default', onPress: () => setAsking(false) },
          ]} />
      </View>
    );
  }

  // Waiting for an answer, or cancelled.
  const open = r.status === 'pending';
  return (
    <View style={{ gap: 12, flexGrow: 1 }}>
      {top}
      {problems}
      <Card gap={12}>
        <AzText variant="headline" weight={700}>{open ? 'منتظر پاسخ ' + name : 'درخواست لغو شد'}</AzText>
        <Rows items={scope} />
      </Card>
      <Steps items={[sent, open
        ? { done: false, title: 'منتظر پاسخ ' + name, sub: 'تا ' + wdm(answerBy(r)) + '، ' + clock(answerBy(r)) + '. هنوز پولی گرفته نمی‌شود.' }
        : { done: false, title: 'لغو شد', sub: r.endedAt ? wdm(r.endedAt) + '، ' + clock(r.endedAt) : '' }]} />
      {open && <Footer><Button size="lg" kind="plain" label="لغو درخواست" disabled={busy} onPress={cancel} /></Footer>}
    </View>
  );
}

/** م۱۱-۴ on the phone (a sheet) and م۱۱-۷ on the desktop (a window): new months at today's approved fee. */
function Renewal({ r, wide, busy, onClose, change, send }: {
  r: Req; wide: boolean; busy: boolean; onClose: () => void; change: () => void; send: (months: number | null) => void;
}) {
  const { c, shadow } = useAz();
  const [months, setMonths] = useState<number | null>(3);
  const fee = r.consultant.fee ?? r.fee;
  const n = r.pondIds.length;
  const monthly = fee * n;
  const from = r.endsAt ?? new Date().toISOString();
  const to = months ? addMonths(from, months) : null;
  const name = r.consultant.fullName;
  const changed = fee !== r.fee;
  const segments = (
    <SegmentedControl desk={wide} segments={[{ key: '1', label: '۱ ماه' }, { key: '3', label: '۳ ماه' }, { key: 'end', label: 'تا پایان دوره' }]}
      value={months == null ? 'end' : months === 1 ? '1' : '3'} onChange={(v) => setMonths(v === 'end' ? null : Number(v))} />
  );
  const feeLine = faDigits(n) + ' استخر × ' + money(fee) + ' تومان' + (changed ? ' (پیش‌تر ' + money(r.fee) + ')' : '') + '، هزینه تأییدشده امروز ' + name + '.';
  const pondsLine = 'همان ' + list(labels(r.ponds));
  if (wide) {
    return (
      <MotionModal visible maxWidth={560} onClose={onClose}>
        <View style={{ backgroundColor: c.raised, borderRadius: 22, padding: 32, gap: 16, boxShadow: shadow['3'] }}>
          <AzText variant="dTitle2">{'تمدید همکاری با ' + name}</AzText>
          <AzText variant="dBodyStrong">مدت تازه</AzText>
          {segments}
          <AzText variant="dBody" color="text2">{span(months) + ' | ' + dm(from) + ' تا ' + (to ? dmy(to) : 'پایان دوره')}</AzText>
          <AzText variant="dBodyStrong">استخرها و بخش‌ها</AzText>
          <Pressable accessibilityRole="button" onPress={change}
            style={{ borderRadius: 12, paddingVertical: 12, paddingHorizontal: 16, boxShadow: `inset 0 0 0 1px ${c.controlLine}`, backgroundColor: c.surface }}>
            <AzText variant="dBody">{pondsLine + ' | ' + sectionNames(r.sections)}</AzText>
          </Pressable>
          <View style={{ backgroundColor: c.fill1, borderRadius: 16, padding: 20, gap: 12 }}>
            <Rows items={[['هر ماه', money(monthly) + ' تومان'], ['کل', months ? money(monthly * months) + ' تومان' : 'برآوردی، تا پایان دوره']]} />
            <AzText variant="dFootnote" color="text2">{feeLine}</AzText>
          </View>
          <AzText variant="dFootnote" color="text2">{'پولی گرفته نمی‌شود تا ' + name + ' بپذیرد. پاسخ تا ۳ روز.'}</AzText>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
            <Button size="desk" label="فرستادن درخواست تمدید" disabled={busy} onPress={() => send(months)} />
            <Button size="desk" kind="secondary" label="انصراف" onPress={onClose} />
          </View>
        </View>
      </MotionModal>
    );
  }
  return (
    <Sheet visible title="تمدید همکاری" cancelLabel="انصراف" height={640} onClose={onClose}>
      <SectionHeader title="مدت تازه" />
      {segments}
      <Card gap={10}>
        <AzText variant="subhead" color="text2">کل تمدید</AzText>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
          <AzText variant="largeTitle" weight={700}>{months ? money(monthly * months) : money(monthly)}</AzText>
          <AzText variant="footnote" color="text2">{months ? 'تومان' : 'تومان هر ماه'}</AzText>
        </View>
        <AzText variant="subhead" color="text2">
          {(months ? faDigits(months) + ' ماه × ' + money(monthly) + ' تومان | ' : '') + 'هر ماه ' + faDigits(n) + ' استخر × ' + money(fee) + (changed ? ' (پیش‌تر ' + money(r.fee) + ')' : '')}
        </AzText>
        <View style={{ backgroundColor: c.fill1, borderRadius: 14, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ gap: 2 }}>
            <AzText variant="footnote" color="text2">از</AzText>
            <AzText variant="headline" weight={700}>{dmy(from)}</AzText>
          </View>
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ flex: 1, height: 2, backgroundColor: c.fill2 }} />
            <CaretLeftIcon size={14} color={c.text2} weight="fill" style={{ marginStart: -4 }} />
          </View>
          <View style={{ gap: 2, alignItems: 'flex-end' }}>
            <AzText variant="footnote" color="text2">تا</AzText>
            <AzText variant="headline" weight={700}>{to ? dmy(to) : 'پایان دوره'}</AzText>
          </View>
        </View>
        <AzText variant="subhead" color="text2">{'بی‌فاصله بعد از همکاری فعلی. هزینه، مبلغ تأییدشده امروز ' + name + ' است.'}</AzText>
      </Card>
      <ListGroup>
        <ListRow title="استخرها و بخش‌ها" subtitle={pondsLine + ' | همان بخش‌ها'} value="تغییر" onPress={change} />
      </ListGroup>
      <View style={{ flexGrow: 1 }} />
      <AzText variant="footnote" color="text2" align="center">{'پولی گرفته نمی‌شود تا ' + name + ' بپذیرد. پاسخ تا ۳ روز.'}</AzText>
      <Button size="lg" label="فرستادن درخواست تمدید" disabled={busy} onPress={() => send(months)} />
    </Sheet>
  );
}
