import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import {
  AzText,
  BackButton,
  Button,
  Card,
  InlineWarning,
  ListGroup,
  ListRow,
  MotionModal,
  SectionHeader,
  Sheet,
  StatTile,
  TextField,
  TopBar,
  faDigits,
  formatNumber,
  useAz,
} from '@abziyar/ui';
import { WarningIcon } from 'phosphor-react-native';
import { useSession } from '@/auth/session';
import { DeskTable } from '@/components/desk-table';
import { errorMessage } from '@/utils/api';
import { Rows } from './consultants';
import { isoToJalali, readDate } from './history-parse';

type BillPond = { pondId: string; label: string; days: number; from: string | null; to: string | null };
type Bill = {
  month: string; from: string; to: string; current: boolean; active: number; pondDays: number; amount: number;
  issuedOn: string; dueOn: string; status: 'current' | 'due' | 'overdue' | 'waiting' | 'paid';
  payment: { tracking: string; paidOn: string; submittedAt: string; confirmedAt: string | null } | null; ponds: BillPond[];
};
type State = { price: number; account: { sheba: string; holder: string }; today: string; bills: Bill[] };

const MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
const money = (n: number) => faDigits(formatNumber(n));
const monthName = (key: string) => MONTHS[Number(key.slice(5)) - 1]!;
const monthYear = (key: string) => monthName(key) + ' ' + faDigits(key.slice(0, 4));
const dm = (day: string) => new Intl.DateTimeFormat('fa-IR', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(day));
const days = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);
/** «۷۷۲ ۰۱۹»: a tracking number read in threes. */
const tracking = (t: string) => '\u2066' + faDigits(t.replace(/\s/g, '').replace(/(\d{3})(?=\d)/g, '$1 ')) + '\u2069';
/** «استخر ۱ تا ۶ و ۸»: runs of three or more numbered ponds are written as a range. */
function pondList(labels: string[]) {
  const nums = labels.filter((l) => /^\d+$/.test(l)).map(Number).sort((a, b) => a - b);
  const parts: string[] = [];
  for (let i = 0; i < nums.length; ) {
    let j = i;
    while (j + 1 < nums.length && nums[j + 1] === nums[j]! + 1) j++;
    if (j - i >= 2) parts.push(nums[i] + ' تا ' + nums[j]);
    else for (let k = i; k <= j; k++) parts.push(String(nums[k]));
    i = j + 1;
  }
  parts.push(...labels.filter((l) => !/^\d+$/.test(l)));
  const text = parts.length > 1 ? parts.slice(0, -1).join('، ') + ' و ' + parts.at(-1) : parts[0] ?? '';
  return faDigits((nums.length ? 'استخر ' : '') + text);
}
const due = (b: Bill, today: string) => {
  const left = days(today, b.dueOn);
  return left >= 0 ? faDigits(left) + ' روز مانده' : faDigits(-left) + ' روز از مهلت گذشته';
};
const statusLine = (b: Bill, today: string) =>
  b.status === 'paid' ? 'پرداخت شد ' + dm(b.payment!.paidOn)
    : b.status === 'waiting' ? 'منتظر تأیید تیم آبزیار'
      : b.status === 'overdue' ? due(b, today)
        : 'مهلت پرداخت ' + dm(b.dueOn);

function useSubscription(farmId: string) {
  const session = useSession();
  const { peek } = session;
  const authed = session.status === 'signedIn' ? session.authed : null;
  const [state, setState] = useState<State | null>(() => peek<State>('/me/farms/' + farmId + '/subscription'));
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(async () => {
    if (!authed) return;
    setError(null);
    try {
      setState(await authed<State>('/me/farms/' + farmId + '/subscription'));
    } catch (e) {
      setError(errorMessage(e));
    }
  }, [authed, farmId]);
  useEffect(() => void load(), [load]);
  return { state, setState, error, load, authed };
}

/**
 * Boards ع۳-۱ (phone), ع۳-۲ (one bill) and ع۳-۴ (desktop): what the farm pays and why. A past bill's page shows where
 * each pond's share comes from and takes the manual deposit's tracking number, which then waits for the team (ت۲).
 */
export function Subscription({ farmId, farmName, wide, back, initial }: {
  farmId: string; farmName: string; wide: boolean; back: () => void; initial?: string | null;
}) {
  const { c } = useAz();
  const { state, setState, error, load, authed } = useSubscription(farmId);
  const [month, setMonth] = useState<string | null>(initial ?? null);
  const [paying, setPaying] = useState(false);
  const [code, setCode] = useState('');
  const [date, setDate] = useState('');
  const [failure, setFailure] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => setMonth(initial ?? null), [initial]);

  const problem = error && (
    <View style={{ gap: 8 }}>
      <InlineWarning>{error}</InlineWarning>
      <Button kind="plain" label="دوباره" onPress={() => void load()} />
    </View>
  );
  const bar = (title: string, label: string, onPress: () => void) =>
    !wide && (
      <View style={{ marginHorizontal: -16, marginTop: -2, marginBottom: -4 }}>
        <TopBar title={title} start={<BackButton label={label} onPress={onPress} />} />
      </View>
    );
  const today = state?.today ?? '';
  const current = state?.bills.find((b) => b.current);
  const past = state?.bills.filter((b) => !b.current) ?? [];
  const bill = month ? state?.bills.find((b) => b.month === month) : null;

  if (month) {
    const open = () => {
      setCode(bill?.payment?.tracking ?? '');
      setDate(isoToJalali(bill?.payment?.paidOn ?? today));
      setFailure(null);
      setPaying(true);
    };
    const read = readDate(date);
    const paidOn = read && 'ok' in read ? read.ok : null;
    const valid = code.replace(/\s/g, '').length >= 3 && !!paidOn && !!bill && paidOn <= today && paidOn >= bill.issuedOn;
    const send = async () => {
      if (!authed || !bill || !valid) return;
      setBusy(true);
      setFailure(null);
      try {
        setState(await authed<State>('/me/farms/' + farmId + '/subscription/' + bill.month + '/payment', {
          method: 'POST', body: JSON.stringify({ tracking: code.replace(/\s/g, ''), paidOn }),
        }));
        setPaying(false);
      } catch (e) {
        setFailure(errorMessage(e));
      } finally {
        setBusy(false);
      }
    };
    const full = bill?.ponds.filter((p) => !p.from && !p.to) ?? [];
    const part = bill?.ponds.filter((p) => p.from || p.to) ?? [];
    const form = (
      <View style={{ gap: 12 }}>
        <TextField label="شماره پیگیری" value={code} onChangeText={setCode} ltr desk={wide} keyboardType="number-pad" />
        <TextField label="تاریخ واریز" value={date} onChangeText={setDate} ltr desk={wide} helper="مثل ۱۴۰۵/۰۹/۰۳" />
        {failure && <InlineWarning>{failure}</InlineWarning>}
      </View>
    );
    return (
      <View style={{ gap: 12, flexGrow: 1, width: '100%', maxWidth: wide ? 560 : undefined }}>
        {bar(bill ? 'صورتحساب ' + monthYear(bill.month) : 'صورتحساب', 'اشتراک', () => setMonth(null))}
        {wide && (
          <View style={{ gap: 8 }}>
            <View style={{ alignSelf: 'flex-start' }}><BackButton label="اشتراک آبزیار" onPress={() => setMonth(null)} /></View>
            {bill && <AzText variant="dTitle1" accessibilityRole="header">{'صورتحساب ' + monthYear(bill.month)}</AzText>}
          </View>
        )}
        {problem}
        {bill && (
          <>
            <Card variant="hero">
              <Rows items={[
                [bill.current ? 'برآورد تا امروز' : 'مبلغ', money(bill.amount) + ' تومان'],
                ...(bill.current
                  ? [['صدور', dm(bill.issuedOn) + ' | مهلت پرداخت ' + dm(bill.dueOn)] as [string, string]]
                  : bill.status === 'paid' || bill.status === 'waiting'
                    ? [
                        [bill.status === 'paid' ? 'پرداخت شد' : 'وضعیت', bill.status === 'paid' ? dm(bill.payment!.paidOn) : 'منتظر تأیید تیم آبزیار'],
                        ['شماره پیگیری', tracking(bill.payment!.tracking)],
                        ...(bill.status === 'waiting' ? [['تاریخ واریز', dm(bill.payment!.paidOn)] as [string, string]] : []),
                      ] as [string, string][]
                    : [['مهلت پرداخت', dm(bill.dueOn) + ' | ' + due(bill, today)] as [string, string]]),
              ]} />
            </Card>
            {!!bill.ponds.length && <SectionHeader title="استخرها" />}
            {!!bill.ponds.length && (
              <ListGroup>
                {!!full.length && (
                  <ListRow title={pondList(full.map((p) => p.label))} value={money(full.length * state!.price)}
                    subtitle={(bill.current ? 'دوره باز از اول ماه' : 'دوره باز در همه ماه') + ' | ' + faDigits(full.length) + ' × ' + money(state!.price)} />
                )}
                {part.map((p) => (
                  <ListRow key={p.pondId} title={pondList([p.label])} value={money(state!.price)}
                    subtitle={'دوره' + (p.from ? ' از ' + dm(p.from) : '') + (p.to ? ' تا ' + dm(p.to) : '')} />
                ))}
              </ListGroup>
            )}
            {(bill.status === 'due' || bill.status === 'overdue' || bill.status === 'waiting') && (
              <Card gap={10}>
                <AzText variant="headline" weight={700}>واریز به حساب آبزیار</AzText>
                <AzText variant="subhead" color="text2">{'شبا \u2066' + faDigits(state!.account.sheba) + '\u2069 | ' + state!.account.holder}</AzText>
                <AzText variant="subhead" color="text2">بعد از واریز، شماره پیگیری را ثبت کنید تا تیم آبزیار تأیید کند.</AzText>
              </Card>
            )}
            {(bill.status === 'due' || bill.status === 'overdue' || bill.status === 'waiting') && (
              <>
                {!wide && <View style={{ flexGrow: 1, minHeight: 24 }} />}
                <Button size={wide ? 'desk' : 'lg'} kind={bill.status === 'waiting' ? 'secondary' : 'primary'}
                  label={bill.status === 'waiting' ? 'ویرایش شماره پیگیری' : 'ثبت شماره پیگیری واریز'} onPress={open} />
              </>
            )}
          </>
        )}
        {wide ? (
          paying && (
            <MotionModal visible maxWidth={440} onClose={() => setPaying(false)}>
              <View style={{ backgroundColor: c.raised, borderRadius: 22, padding: 24, gap: 14 }}>
                <AzText variant="dTitle3">ثبت شماره پیگیری واریز</AzText>
                {form}
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <View style={{ flex: 1 }}><Button size="desk" label="ثبت" disabled={!valid || busy} onPress={() => void send()} /></View>
                  <View style={{ flex: 1 }}><Button size="desk" kind="secondary" label="انصراف" onPress={() => setPaying(false)} /></View>
                </View>
              </View>
            </MotionModal>
          )
        ) : (
          <Sheet visible={paying} title="ثبت شماره پیگیری واریز" cancelLabel="انصراف" doneLabel="ثبت" height={420}
            onClose={() => setPaying(false)} keepOpen={!!code.trim()} doneDisabled={!valid || busy} onDone={() => void send()}>
            {form}
          </Sheet>
        )}
      </View>
    );
  }

  if (wide) {
    return (
      <View style={{ gap: 20 }}>
        <View style={{ gap: 4 }}>
          <AzText variant="dTitle1" accessibilityRole="header">اشتراک آبزیار</AzText>
          <AzText variant="subhead" color="text2">{farmName + ' | مبنا: استخر فعال در ماه'}</AzText>
        </View>
        {problem}
        {state && current && (
          <View style={{ flexDirection: 'row', gap: 16 }}>
            <StatTile desk label="هر استخر فعال در ماه" value={money(state.price)} sub="تومان" />
            <StatTile desk label={monthName(current.month) + ' تا امروز، ' + dm(today)} value={faDigits(current.active) + ' استخر فعال'}
              sub={faDigits(current.pondDays) + ' استخر-روز'} />
            <StatTile desk label={'برآورد ' + monthName(current.month)} value={money(current.amount)} sub={'تومان | صدور ' + dm(current.issuedOn)} />
          </View>
        )}
        {state && (
          <DeskTable
            columns={[1.3, 1, 1.2, 1.4, 3, 0.8]}
            head={['ماه', 'استخر فعال', 'استخر-روز', 'مبلغ', 'وضعیت', '']}
            rows={state.bills.map((b) => ({
              key: b.month,
              label: monthYear(b.month),
              onPress: () => setMonth(b.month),
              cells: [
                monthYear(b.month),
                faDigits(b.active),
                faDigits(b.pondDays) + (b.current ? ' تا امروز' : ''),
                money(b.amount) + (b.current ? ' برآورد' : ''),
                b.current ? 'ماه جاری'
                  : b.status === 'paid' || b.status === 'waiting'
                    ? statusLine(b, today) + ' | پیگیری ' + tracking(b.payment!.tracking)
                    : statusLine(b, today),
                b.current ? '' : (
                  <AzText key="a" variant="dBody" weight={700} color={b.status === 'overdue' ? 'crit' : 'accentText'}>
                    {b.status === 'paid' ? 'رسید' : b.status === 'waiting' ? 'جزئیات' : 'پرداخت'}
                  </AzText>
                ),
              ],
            }))}
          />
        )}
        <AzText variant="footnote" color="text2">همه مبلغ‌ها به تومان.</AzText>
      </View>
    );
  }

  return (
    <View style={{ gap: 12 }}>
      {bar('اشتراک آبزیار', 'بیشتر', back)}
      {problem}
      {state && (
        <>
          <Card variant="hero" gap={6}>
            <AzText variant="subhead" color="text2">هر استخر فعال در ماه</AzText>
            <AzText variant="largeTitle" weight={700}>{money(state.price) + ' تومان'}</AzText>
            <AzText variant="subhead" color="text2">استخر فعال یعنی استخری که در آن ماه دوره باز داشته است. استخر بدون دوره هزینه ندارد.</AzText>
          </Card>
          {current && (
            <Card>
              <Rows items={[
                [monthName(current.month) + ' تا امروز، ' + dm(today), faDigits(current.active) + ' استخر فعال'],
                ['برآورد صورتحساب ' + monthName(current.month), money(current.amount) + ' تومان'],
                ['صدور', dm(current.issuedOn) + ' | مهلت پرداخت ' + dm(current.dueOn)],
              ]} />
            </Card>
          )}
          {!!past.length && <SectionHeader title="صورتحساب‌ها" />}
          {!!past.length && (
            <ListGroup>
              {past.map((b) => (
                <ListRow key={b.month} title={monthYear(b.month)} value={money(b.amount)}
                  subtitle={faDigits(b.active) + ' استخر فعال | ' + statusLine(b, today)} onPress={() => setMonth(b.month)} />
              ))}
            </ListGroup>
          )}
        </>
      )}
    </View>
  );
}

/**
 * Board ع۳-۳: an unpaid bill past its due day, at the top of the owner's «امروز». Nothing is cut off for it; only the
 * owner sees it.
 */
export function SubscriptionReminder({ farmId, wide, pay }: { farmId: string; wide: boolean; pay: (month: string) => void }) {
  const { c } = useAz();
  const { state } = useSubscription(farmId);
  const late = state?.bills.filter((b) => b.status === 'overdue') ?? [];
  const b = late.at(-1);
  if (!b || !state) return null;
  return (
    <View style={{ gap: 12 }}>
      <Card>
        <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
          <WarningIcon size={28} color={c.warn} />
          <View style={{ flex: 1, gap: 4 }}>
            <AzText variant="headline" weight={700}>{'صورتحساب ' + monthName(b.month) + ' پرداخت نشده'}</AzText>
            <AzText>{due(b, state.today) + ' | ' + money(late.reduce((s, x) => s + x.amount, 0)) + ' تومان'}</AzText>
            <View style={{ alignSelf: 'flex-start', marginTop: 8 }}>
              <Button kind="secondary" size={wide ? 'deskSm' : 'sm'} label="پرداخت" onPress={() => pay(b.month)} />
            </View>
          </View>
        </View>
      </Card>
      <AzText variant="footnote" color="text2" style={{ paddingHorizontal: 4 }}>ثبت روزانه، هشدارها و مشاور هوشمند بی‌وقفه ادامه دارند.</AzText>
    </View>
  );
}
