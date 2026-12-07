import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import {
  AzText,
  BackButton,
  Button,
  Card,
  ChoiceList,
  FieldFrame,
  InlineWarning,
  ListGroup,
  ListRow,
  MotionModal,
  Reveal,
  SectionHeader,
  SegmentedControl,
  Sheet,
  StatTile,
  StatusPill,
  TextField,
  TopBar,
  faDigits,
  formatNumber,
  latinDigits,
  parseNumber,
  useAz,
} from '@abziyar/ui';
import { radius, size } from '@abziyar/tokens/typed';
import { CaretDownIcon, TruckIcon } from 'phosphor-react-native';
import { useSession } from '@/auth/session';
import { DeskTable } from '@/components/desk-table';
import { errorMessage } from '@/utils/api';
import { newId } from '@/morning/use-round';

export type Loan = {
  id: string;
  kind: 'loan' | 'transfer';
  side: 'gave' | 'took';
  incoming: boolean;
  peer: { farmId: string | null; name: string; phone: string | null; inAbziyar: boolean };
  item: string;
  bagKg: number;
  kg: number;
  day: string;
  at: string;
  dueOn: string | null;
  by: string | null;
  arrived: { at: string; kg: number; by: string | null; reason: string | null } | null;
  returned: number;
  remaining: number | null;
  returns: { id: string; day: string; kg: number; by: string | null }[];
  status: 'transit' | 'open' | 'arrived' | 'closed';
  canReturn: boolean;
};
export type LoansData = { day: string; keeper: boolean; peers: { id: string; name: string }[]; loans: Loan[] };
export type StockItem = { id: string; name: string; balance: number; bagKg: number; dailyUse: number };

const DAY = 86_400_000;
/** Days of feed left under which the stock is low (ب۳-۱ note 3). */
const LOW_DAYS = 7;
export const kilos = (n: number) => (n < 0 ? 'منفی ' : '') + formatNumber(Math.abs(n));
export const dateLabel = (d: string, year = false) =>
  new Intl.DateTimeFormat('fa-IR', { month: 'long', day: 'numeric', ...(year && { year: 'numeric' }), timeZone: 'UTC' }).format(new Date(d));
const clock = (at: string) => new Intl.DateTimeFormat('fa-IR', { hour: 'numeric', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Tehran' }).format(new Date(at));
const between = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / DAY);
const addDays = (d: string, n: number) => new Date(Date.parse(d) + n * DAY).toISOString().slice(0, 10);
/** «خوراک پرورش، دانه ۳» reads «دانه ۳» in a short line. */
export const shortName = (name: string) => (name.split('، ').pop() ?? name).replace(/^خوراک /, '');
const left = (n: number) => (n >= 0 ? faDigits(n) + ' روز دیگر' : faDigits(-n) + ' روز دیر');

/** The outline tag of a farm: «در آبزیار» or «بیرون از آبزیار». */
function Tag({ label }: { label: string }) {
  const { c } = useAz();
  return (
    <View style={{ borderRadius: 999, paddingHorizontal: 9, height: 24, justifyContent: 'center', alignSelf: 'center', backgroundColor: c.surface, boxShadow: `inset 0 0 0 1px ${c.controlLine}` }}>
      <AzText variant="caption" weight={600} style={{ lineHeight: 18 }}>{label}</AzText>
    </View>
  );
}
const where = (l: Loan) => (l.peer.inAbziyar ? 'در آبزیار' : 'بیرون از آبزیار');

const cache = new Map<string, LoansData>();

/** Loans and transfers of this farm, from its own side, and the farm's actions on them. */
export function useLoans(farmId: string, enabled = true) {
  const session = useSession();
  const authed = session.status === 'signedIn' ? session.authed : null;
  const path = '/me/farms/' + farmId + '/feed-loans';
  const [data, setData] = useState<LoansData | null>(() => cache.get(farmId) ?? null);
  const [error, setError] = useState('');
  const keep = useCallback((next: LoansData) => {
    cache.set(farmId, next);
    setData(next);
  }, [farmId]);
  const reload = useCallback(async () => {
    if (!authed || !enabled) return;
    try {
      keep(await authed<LoansData>(path));
      setError('');
    } catch (e) {
      setError(errorMessage(e));
    }
  }, [authed, path, keep, enabled]);
  useEffect(() => void reload(), [reload]);
  const send = useCallback(
    async (to: string, body: object) => {
      if (!authed) return;
      keep(await authed<LoansData>(path + to, { body }));
    },
    [authed, path, keep],
  );
  return { data, error, reload, send };
}

/**
 * The desktop select box (board `.d-field` with a caret): label over a 36 box. Its list (`menu`) floats under the box
 * over the rest of the window, so opening it never changes the window's height.
 */
export function SelectBox({ label, value, onPress, menu, flex }: { label: string; value: string; onPress: () => void; menu?: ReactNode; flex?: boolean }) {
  const { c, shadow } = useAz();
  const open = !!menu;
  return (
    // react-native-web gives every View z-index 0, so a row holding an open box must lift itself too (see `lift`).
    <View style={{ zIndex: open ? 20 : 0, flex: flex ? 1 : undefined }}>
      <FieldFrame desk label={label}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label + '، ' + value}
          aria-expanded={open}
          onPress={onPress}
          style={{ height: size.dField, borderRadius: radius.dField, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: c.surface, boxShadow: `inset 0 0 0 1px ${open ? c.focus : c.controlLine}` }}
        >
          <AzText variant="dBody" numberOfLines={1} style={{ flex: 1 }}>{value}</AzText>
          <CaretDownIcon size={14} color={c.text3} style={{ transform: [{ rotate: open ? '180deg' : '0deg' }] }} />
        </Pressable>
      </FieldFrame>
      {open && (
        <Reveal offset={-6} time={160} style={{ position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 6, zIndex: 20 }}>
          <View style={{ borderRadius: 16, backgroundColor: c.surface, boxShadow: shadow['3'], maxHeight: 280, overflow: 'scroll' as never }}>{menu}</View>
        </Reveal>
      )}
    </View>
  );
}

/** The z-index for a row that holds an open select box, so its list floats over the rows after it. */
export const lift = (open: boolean) => (open ? 20 : 0);

/** A desktop window (board `.d-modal`): title, content and the actions at its foot. */
export function Window({ title, close, keepOpen, actions, children }: { title: string; close: () => void; keepOpen?: boolean; actions: ReactNode; children: ReactNode }) {
  const { c, shadow } = useAz();
  return (
    <MotionModal visible maxWidth={600} onClose={close} keepOpen={keepOpen}>
      <View style={{ backgroundColor: c.surface, borderRadius: 28, boxShadow: shadow['3'] }}>
        <AzText variant="headline" accessibilityRole="header" style={{ fontSize: 19, lineHeight: 28, paddingTop: 22, paddingHorizontal: 24, paddingBottom: 8 }}>
          {title}
        </AzText>
        <View style={{ paddingTop: 8, paddingHorizontal: 24, paddingBottom: 16, gap: 14 }}>{children}</View>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', paddingTop: 14, paddingHorizontal: 24, paddingBottom: 20 }}>{actions}</View>
      </View>
    </MotionModal>
  );
}

const DUE = [7, 14, 21, 30];

/**
 * ب۳-۱ (phone) and ب۳-۴ (desktop): «انتقال یا قرض خوراک». A loan comes back by its date; a transfer does not. The total
 * and the stock left after it show as the bags are typed, with «کم» under a week of feed.
 */
export function LoanForm({ farmId, items, loans, wide, close, send }: {
  farmId: string;
  items: StockItem[];
  loans: LoansData;
  wide: boolean;
  close: () => void;
  send: (to: string, body: object) => Promise<void>;
}) {
  const [kind, setKind] = useState<'loan' | 'transfer'>('loan');
  const [dest, setDest] = useState<string>(loans.peers[0]?.id ?? 'outside');
  const [side, setSide] = useState<'gave' | 'took'>('gave');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [itemId, setItemId] = useState(items.find((i) => i.balance > 0)?.id ?? items[0]?.id ?? '');
  const [due, setDue] = useState(addDays(loans.day, 14));
  const [bags, setBags] = useState('');
  const [picker, setPicker] = useState<'dest' | 'item' | 'due' | 'side' | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const id = useRef(newId());
  const item = items.find((i) => i.id === itemId);
  const outside = dest === 'outside';
  const peer = loans.peers.find((p) => p.id === dest);
  const count = parseNumber(bags);
  const total = item && Number.isInteger(count) && count > 0 ? count * item.bagKg : 0;
  const out = outside && side === 'took' ? -total : total;
  const after = item ? item.balance - out : 0;
  const days = item && item.dailyUse > 0 ? Math.max(0, Math.round(after / item.dailyUse)) : null;
  const low = total > 0 && days != null && days < LOW_DAYS;
  const valid = !!item && total > 0 && (!outside || !!name.trim()) && (!!peer || outside);
  const verb = kind === 'loan' ? 'قرض' : 'انتقال';
  const action = 'ثبت ' + verb + (total ? ' ' + kilos(total) + ' کیلوگرم' : '');
  const destName = outside ? name.trim() || 'مزرعه بیرون از آبزیار' : (peer?.name ?? '');
  async function save() {
    if (!valid || busy || !item) return;
    setBusy(true);
    setError('');
    try {
      await send('', {
        id: id.current,
        kind,
        side: outside ? side : 'gave',
        peer: outside ? { name: name.trim(), ...(phone.trim() && { phone: latinDigits(phone.trim()) }) } : { farmId: dest },
        itemId: item.id,
        kg: total,
        localDate: loans.day,
        ...(kind === 'loan' && { dueOn: due }),
      });
      close();
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  }
  const destOptions = [...loans.peers.map((p) => ({ key: p.id, label: p.name, subtitle: 'در آبزیار' })), { key: 'outside', label: 'مزرعه بیرون از آبزیار', subtitle: 'با نام و شماره تماس' }];
  const itemOptions = items.map((i) => ({ key: i.id, label: i.name, subtitle: kilos(i.balance) + ' کیلو' }));
  const dueOptions = DUE.map((n) => ({ key: addDays(loans.day, n), label: dateLabel(addDays(loans.day, n)), subtitle: faDigits(n) + ' روز دیگر' }));
  const sideOptions = [{ key: 'gave' as const, label: 'ما می‌دهیم' }, { key: 'took' as const, label: 'ما می‌گیریم' }];
  const choices =
    picker === 'dest' ? <ChoiceList options={destOptions} value={dest} onChange={(k) => { setDest(k); setPicker(null); }} />
    : picker === 'item' ? <ChoiceList options={itemOptions} value={itemId} onChange={(k) => { setItemId(k); setPicker(null); }} />
    : picker === 'due' ? <ChoiceList options={dueOptions} value={due} onChange={(k) => { setDue(k); setPicker(null); }} />
    : picker === 'side' ? <ChoiceList options={sideOptions} value={side} onChange={(k) => { setSide(k); setPicker(null); }} />
    : null;
  const toggle = (p: typeof picker) => setPicker(picker === p ? null : p);
  const kindControl = (
    <SegmentedControl
      segments={[{ key: 'loan', label: 'قرض، برمی‌گردد' }, { key: 'transfer', label: 'انتقال، برنمی‌گردد' }]}
      value={kind}
      onChange={setKind}
    />
  );
  const outsideFields = outside && (
    <>
      <TextField label="نام مزرعه یا صاحب آن" desk={wide} value={name} onChangeText={setName} maxLength={100} />
      <TextField label="شماره تماس" labelNote="اختیاری" desk={wide} keyboardType="phone-pad" value={faDigits(phone)} onChangeText={(v) => setPhone(latinDigits(v))} maxLength={20} />
    </>
  );
  const bagNote = item ? 'کیسه ' + formatNumber(item.bagKg) + ' کیلویی' : undefined;
  const bagsField = (
    <TextField
      label="تعداد کیسه"
      labelNote={wide ? undefined : bagNote}
      helper={wide ? [bagNote, total ? 'جمع: ' + kilos(total) + ' کیلوگرم' : undefined].filter(Boolean).join(' | ') || undefined : undefined}
      desk={wide}
      autoFocus
      keyboardType="number-pad"
      value={faDigits(bags)}
      onChangeText={(v) => setBags(latinDigits(v).replace(/\D/g, ''))}
    />
  );
  const lowLine = low && item ? 'بعد از این ' + verb + ' فقط حدود ' + faDigits(days!) + ' روز خوراک ' + shortName(item.name) + ' می‌ماند.' : null;
  if (wide)
    return (
      <Window
        title="انتقال یا قرض خوراک"
        close={close}
        keepOpen={!!bags}
        actions={
          <>
            <Button size="desk" disabled={!valid || busy} loading={busy} label={action} onPress={() => void save()} />
            <Button size="desk" kind="secondary" label="انصراف" onPress={close} />
          </>
        }
      >
        {!!error && <InlineWarning>{error}</InlineWarning>}
        <View style={{ gap: 8 }}>
          <AzText variant="headline">نوع</AzText>
          <View style={{ width: 340 }}>{kindControl}</View>
        </View>
        <View style={{ flexDirection: 'row', gap: 12, zIndex: lift(picker === 'dest' || picker === 'item') }}>
          <SelectBox flex label="به مزرعه" value={outside ? destName : destName + ' | در آبزیار'} onPress={() => toggle('dest')} menu={picker === 'dest' && choices} />
          <SelectBox flex label="خوراک" value={item?.name ?? '—'} onPress={() => toggle('item')} menu={picker === 'item' && choices} />
        </View>
        {outside && <SelectBox label="جهت" value={sideOptions.find((s) => s.key === side)!.label} onPress={() => toggle('side')} menu={picker === 'side' && choices} />}
        {outsideFields}
        <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start', zIndex: lift(picker === 'due') }}>
          <View style={{ flex: 1 }}>{bagsField}</View>
          {kind === 'loan' ? <SelectBox flex label="برگشت تا" value={dateLabel(due, true)} onPress={() => toggle('due')} menu={picker === 'due' && choices} /> : <View style={{ flex: 1 }} />}
        </View>
        {item && total > 0 && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <AzText variant="dTable" color="text2">
              {'موجودی ' + shortName(item.name) + ' بعد از ' + (out >= 0 ? 'خروج' : 'ورود') + ': ' + kilos(after) + ' کیلو' + (days != null ? '، حدود ' + faDigits(days) + ' روز' : '')}
            </AzText>
            {low && <StatusPill tone="warn" label="کم" icon={null} />}
          </View>
        )}
      </Window>
    );
  return (
    <Sheet visible title="انتقال یا قرض خوراک" onClose={close} keepOpen={!!bags} cancelLabel="انصراف" height={2000}>
      {!!error && <InlineWarning>{error}</InlineWarning>}
      {kindControl}
      <ListGroup>
        <ListRow title="به مزرعه" titleEnd={!outside ? <Tag label="در آبزیار" /> : undefined} value={destName} onPress={() => toggle('dest')} />
        {outside && <ListRow title="جهت" value={sideOptions.find((s) => s.key === side)!.label} onPress={() => toggle('side')} />}
        <ListRow title="خوراک" value={item?.name ?? '—'} onPress={() => toggle('item')} />
        {kind === 'loan' && <ListRow title="برگشت تا" value={dateLabel(due)} onPress={() => toggle('due')} />}
      </ListGroup>
      {choices}
      {outsideFields}
      {bagsField}
      {total > 0 && item && (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <StatTile label="جمع" value={kilos(total)} sub="کیلوگرم" />
          <StatTile label="موجودی بعد" value={kilos(after)} sub="کیلو" tone={low || after < 0 ? 'warn' : 'default'} />
        </View>
      )}
      {lowLine && <InlineWarning>{lowLine}</InlineWarning>}
      <View style={{ flexGrow: 1 }} />
      <Button full size="lg" disabled={!valid || busy} loading={busy} label={action} onPress={() => void save()} />
    </Sheet>
  );
}

/**
 * ب۳-۲: feed on its way from another farm. The stock rises only when this farm confirms; the stock list shows the
 * number it will reach. «مقدار فرق دارد» asks the weight that came and why.
 */
export function IncomingCard({ loan, day, send }: { loan: Loan; day: string; send: (to: string, body: object) => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [differ, setDiffer] = useState(false);
  const { c } = useAz();
  const bags = loan.kg / loan.bagKg;
  async function confirm(kg: number, reason?: string) {
    setBusy(true);
    setError('');
    try {
      await send('/' + loan.id + '/arrive', { kg, ...(reason && { reason }) });
      setDiffer(false);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Card>
      <View style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <TruckIcon size={26} weight="fill" color={c.accentText} />
          <AzText variant="headline" weight={700} style={{ flex: 1 }}>خوراک در راه</AzText>
          <Tag label={loan.kind === 'loan' ? 'قرض' : 'انتقال'} />
        </View>
        <View style={{ gap: 2 }}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
            <AzText variant="numHero" tabular>{kilos(loan.kg)}</AzText>
            <AzText variant="subhead" color="text2">کیلو</AzText>
          </View>
          <AzText variant="subhead" color="text2">{(Number.isInteger(bags) ? faDigits(bags) + ' کیسه ' : '') + loan.item}</AzText>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <StatTile label="از" value={loan.peer.name} sub={[loan.by, (loan.day === day ? 'امروز ' : dateLabel(loan.day) + ' ') + clock(loan.at)].filter(Boolean).join('، ')} />
          {loan.dueOn && <StatTile label="برگشت تا" value={dateLabel(loan.dueOn)} sub={left(between(day, loan.dueOn))} />}
        </View>
        {!!error && <InlineWarning>{error}</InlineWarning>}
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <View style={{ flex: 1 }}><Button full label="تأیید رسیدن" loading={busy && !differ} disabled={busy} onPress={() => void confirm(loan.kg)} /></View>
          <View style={{ flex: 1 }}><Button full kind="secondary" label="مقدار فرق دارد" disabled={busy} onPress={() => setDiffer(true)} /></View>
        </View>
      </View>
      {differ && <ArrivalForm loan={loan} busy={busy} close={() => setDiffer(false)} save={confirm} />}
    </Card>
  );
}

function ArrivalForm({ loan, busy, close, save }: { loan: Loan; busy: boolean; close: () => void; save: (kg: number, reason: string) => Promise<void> }) {
  const [kg, setKg] = useState('');
  const [reason, setReason] = useState('');
  const n = parseNumber(kg);
  const valid = kg !== '' && Number.isFinite(n) && n >= 0 && n !== loan.kg && !!reason.trim();
  return (
    <Sheet visible title="مقدار فرق دارد" onClose={close} keepOpen={!!kg} cancelLabel="انصراف">
      <TextField autoFocus label="وزن رسیده" labelNote="کیلوگرم" helper={'فرستاده: ' + kilos(loan.kg) + ' کیلوگرم'} keyboardType="decimal-pad" value={faDigits(kg)} onChangeText={(v) => setKg(latinDigits(v))} />
      <TextField label="دلیل" placeholder="مثلاً کیسه پاره" value={reason} maxLength={250} onChangeText={setReason} />
      <Button full size="lg" disabled={!valid || busy} loading={busy} label={'ثبت رسیدن' + (valid ? ' ' + kilos(n) + ' کیلوگرم' : '')} onPress={() => void save(n, reason.trim())} />
    </Sheet>
  );
}

/** ب۳-۳ «ثبت برگشت»: which loan, then how much came back; a return can be part of what is left. */
export function ReturnForm({ loans, day, first, wide, close, send }: {
  loans: Loan[];
  day: string;
  first?: string;
  wide: boolean;
  close: () => void;
  send: (to: string, body: object) => Promise<void>;
}) {
  const [loanId, setLoanId] = useState(first ?? loans[0]?.id ?? '');
  const [kg, setKg] = useState('');
  const [picking, setPicking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const id = useRef(newId());
  const loan = loans.find((l) => l.id === loanId);
  const n = parseNumber(kg);
  const valid = !!loan && kg !== '' && n > 0 && n <= (loan.remaining ?? 0);
  const label = (l: Loan) => l.peer.name + ' | ' + shortName(l.item);
  async function save() {
    if (!valid || busy) return;
    setBusy(true);
    setError('');
    try {
      await send('/' + loanId + '/returns', { id: id.current, kg: n, localDate: day });
      close();
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  }
  const options = loans.map((l) => ({ key: l.id, label: label(l), subtitle: 'مانده ' + kilos(l.remaining ?? 0) + ' کیلو' }));
  const field = (
    <TextField
      label="مقدار برگشت"
      labelNote="کیلوگرم"
      desk={wide}
      helper={loan ? 'مانده: ' + kilos(loan.remaining ?? 0) + ' کیلو. برگشت می‌تواند چند بار و کمتر از کل باشد.' : undefined}
      error={kg !== '' && loan && n > (loan.remaining ?? 0) ? 'بیشتر از مانده قرض است.' : undefined}
      autoFocus
      keyboardType="decimal-pad"
      value={faDigits(kg)}
      onChangeText={(v) => setKg(latinDigits(v))}
    />
  );
  const action = 'ثبت برگشت' + (valid ? ' ' + kilos(n) + ' کیلوگرم' : '');
  const choices = picking && <ChoiceList options={options} value={loanId} onChange={(k) => { setLoanId(k); setPicking(false); }} />;
  if (wide)
    return (
      <Window
        title="ثبت برگشت"
        close={close}
        keepOpen={!!kg}
        actions={
          <>
            <Button size="desk" disabled={!valid || busy} loading={busy} label={action} onPress={() => void save()} />
            <Button size="desk" kind="secondary" label="انصراف" onPress={close} />
          </>
        }
      >
        {!!error && <InlineWarning>{error}</InlineWarning>}
        <SelectBox label="قرض" value={loan ? label(loan) : '—'} onPress={() => setPicking(!picking)} menu={choices} />
        {field}
      </Window>
    );
  return (
    <Sheet visible title="ثبت برگشت" onClose={close} keepOpen={!!kg} cancelLabel="انصراف">
      {!!error && <InlineWarning>{error}</InlineWarning>}
      <ListGroup>
        <ListRow title="قرض" value={loan ? label(loan) : '—'} onPress={loans.length > 1 ? () => setPicking(!picking) : undefined} chevron={loans.length > 1} />
      </ListGroup>
      {choices}
      {field}
      <Button full size="lg" disabled={!valid || busy} loading={busy} label={action} onPress={() => void save()} />
    </Sheet>
  );
}

/** ب۳-۳: the loans still open, «داده‌ایم» and «گرفته‌ایم», each with what is left and its date. */
export function OpenLoans({ data, back, send }: { data: LoansData; back: () => void; send: (to: string, body: object) => Promise<void> }) {
  const [returning, setReturning] = useState<string | null>(null);
  const open = data.loans.filter((l) => l.kind === 'loan' && (l.status === 'open' || l.status === 'transit'));
  const gave = open.filter((l) => l.side === 'gave');
  const took = open.filter((l) => l.side === 'took' && !l.incoming);
  const card = (l: Loan) => {
    const daysLeft = l.dueOn ? between(data.day, l.dueOn) : null;
    const owed = l.arrived?.kg ?? l.kg;
    return (
      <Card key={l.id}>
        <View style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <AzText variant="headline" weight={700} style={{ flex: 1 }} numberOfLines={2}>{l.peer.name}</AzText>
            <Tag label={where(l)} />
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <StatTile label="مانده" value={kilos(l.remaining ?? 0)} sub={(l.returned > 0 ? 'از ' + kilos(owed) + ' کیلو' : 'کیلو') + '، ' + shortName(l.item)} />
            <StatTile
              label="برگشت تا"
              value={l.dueOn ? dateLabel(l.dueOn) : '—'}
              sub={daysLeft == null ? undefined : left(daysLeft)}
              tone={daysLeft != null && daysLeft < LOW_DAYS ? 'warn' : 'default'}
            />
          </View>
          {l.canReturn && <Button full size="lg" label="ثبت برگشت" onPress={() => setReturning(l.id)} />}
        </View>
      </Card>
    );
  };
  return (
    <>
      <TopBar title="قرض‌های باز" start={<BackButton label="انبار" onPress={back} />} />
      {gave.length > 0 && <SectionHeader title="داده‌ایم" />}
      {gave.map(card)}
      {took.length > 0 && <SectionHeader title="گرفته‌ایم" />}
      {took.map(card)}
      {!open.length && <AzText color="text2">قرض بازی نیست.</AzText>}
      {returning && (
        <ReturnForm loans={open.filter((l) => l.canReturn)} first={returning} day={data.day} wide={false} close={() => setReturning(null)} send={send} />
      )}
    </>
  );
}

const kindLabel = (l: Loan) => (l.kind === 'loan' ? 'قرض ' : 'انتقال ') + (l.side === 'gave' ? 'داده' : 'گرفته');

/**
 * ب۳-۵ (and ب۳-۴ behind its window): every loan and transfer with its other side, what is left and its date. A closed
 * loan goes faded to the foot; a row opens the returns it had.
 */
export function LoansPage({ farmName, farmId, items, loans, send }: {
  farmName: string;
  farmId: string;
  items: StockItem[];
  loans: LoansData;
  send: (to: string, body: object) => Promise<void>;
}) {
  const [form, setForm] = useState<'loan' | 'return' | null>(null);
  const [opened, setOpened] = useState<string | null>(null);
  const openCount = loans.loans.filter((l) => l.kind === 'loan' && (l.status === 'open' || l.status === 'transit')).length;
  const returnable = loans.loans.filter((l) => l.canReturn);
  const rows = [...loans.loans].sort((a, b) => Number(a.status === 'closed') - Number(b.status === 'closed'));
  const status = (l: Loan): ReactNode => {
    if (l.status === 'transit') return <StatusPill key="s" tone="neutral" label="در راه" icon={null} />;
    if (l.status === 'open') {
      const d = l.dueOn ? between(loans.day, l.dueOn) : null;
      if (d == null) return 'باز';
      return d < 0 ? <StatusPill key="s" tone="warn" label="دیر" icon={null} /> : <StatusPill key="s" tone="neutral" label={faDigits(d) + ' روز مانده'} icon={null} />;
    }
    if (l.kind === 'transfer')
      return l.arrived ? 'رسید | تأیید ' + dateLabel(l.arrived.at.slice(0, 10)) : 'رسید';
    const last = l.returns.at(-1);
    return 'برگشت کامل' + (last ? ' ' + dateLabel(last.day) : '');
  };
  const faded = (l: Loan, v: ReactNode) => (l.status === 'closed' && typeof v === 'string' ? <AzText key="f" variant="dBody" color="text3">{v}</AzText> : v);
  return (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 16 }}>
        <View style={{ gap: 4, flex: 1 }}>
          <AzText variant="dTitle1" accessibilityRole="header">قرض‌ها و انتقال‌ها</AzText>
          <AzText variant="subhead" color="text2">{farmName + ' | ' + faDigits(openCount) + ' قرض باز'}</AzText>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {loans.keeper && <Button size="desk" kind="secondary" label="ثبت برگشت" disabled={!returnable.length} onPress={() => setForm('return')} />}
          {loans.keeper && <Button size="desk" label="انتقال یا قرض" disabled={!items.length} onPress={() => setForm('loan')} />}
        </View>
      </View>
      {loans.loans.filter((l) => l.incoming).map((l) => <IncomingCard key={l.id} loan={l} day={loans.day} send={send} />)}
      {rows.length ? (
        <DeskTable
          columns={[1, 0.9, 1.7, 0.7, 0.8, 0.6, 0.7, 1.3]}
          head={['تاریخ', 'نوع', 'طرف', 'خوراک', 'مقدار', 'مانده', 'مهلت', 'وضعیت']}
          rows={rows.map((l) => ({
            key: l.id,
            onPress: l.returns.length || l.arrived?.reason ? () => setOpened(opened === l.id ? null : l.id) : undefined,
            label: kindLabel(l) + '، ' + l.peer.name,
            sub:
              opened === l.id
                ? [
                    l.arrived?.reason ? 'رسید ' + kilos(l.arrived.kg) + ' کیلو: ' + l.arrived.reason : null,
                    ...l.returns.map((r) => 'برگشت ' + dateLabel(r.day) + ': ' + kilos(r.kg) + ' کیلو' + (r.by ? '، ' + r.by : '')),
                  ].filter(Boolean).join(' | ')
                : undefined,
            cells: [
              l.day === loans.day ? 'امروز ' + clock(l.at) : dateLabel(l.day),
              kindLabel(l),
              l.peer.name + (l.peer.inAbziyar ? ' | در آبزیار' : ''),
              shortName(l.item),
              kilos(l.kg) + ' کیلو',
              l.remaining == null ? '—' : kilos(l.remaining),
              l.dueOn ? dateLabel(l.dueOn) : '—',
              status(l),
            ].map((v) => faded(l, v)),
          }))}
        />
      ) : (
        <AzText color="text2">هنوز قرض یا انتقالی ثبت نشده است.</AzText>
      )}
      {form === 'loan' && <LoanForm farmId={farmId} items={items} loans={loans} wide close={() => setForm(null)} send={send} />}
      {form === 'return' && <ReturnForm loans={returnable} day={loans.day} wide close={() => setForm(null)} send={send} />}
    </>
  );
}
