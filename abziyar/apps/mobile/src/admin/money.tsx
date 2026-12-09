import { InlineWarning, AzText, Button, faDigits, ListGroup, ListRow, Sheet, TextField, EmptyState, CreditCardIcon, HandCoinsIcon } from '@abziyar/ui';
import { useState } from 'react';
import { View } from 'react-native';
import { PhoneBar } from '@/advisor/plan';
import { DeskTable } from '@/components/desk-table';
import { DeskHead, Page, useFrame } from '@/consultant/ui';
import { dayDm, dm, money, monthYear, useRead, useSend, type Billing, type BillRow, type PayoutRow, type Payouts } from './data';
import { MonthPick, Note, Strong } from './ui';

const daysSince = (today: string, day: string) => Math.round((Date.parse(today) - Date.parse(day)) / 86_400_000);
const latin = (s: string) => s.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
const tracking = (t: string) => '⁦' + faDigits(t) + '⁩';

/**
 * ت۲-۱ (desktop) and ت۲-۲ (phone): each finished month's active ponds, pond-days and bill for every customer. Payments
 * are recorded by hand in the pilot: «ثبت پرداخت» with the bank's tracking number, «دیدن» for one already recorded.
 */
export function BillingPage({ back }: { back?: () => void }) {
  const { wide } = useFrame();
  const r = useRead<Billing>('/admin/billing');
  const [month, setMonth] = useState<string | null>(null);
  const [paying, setPaying] = useState<BillRow | null>(null);
  const [seen, setSeen] = useState<BillRow | null>(null);
  const m = r.data?.months.find((x) => x.month === month) ?? r.data?.months[0];
  const today = r.data?.today ?? '';
  const left = (b: BillRow) => (m ? faDigits(daysSince(today, m.issuedOn)) + ' روز از صدور' : '');
  const pay = (b: BillRow) => (b.status === 'paid' ? 'پرداخت شد' + (wide && b.paidOn ? ' ' + dayDm(b.paidOn) : '') : b.status === 'none' ? (wide ? '—' : 'صادر نشده')
    : b.status === 'waiting' ? 'منتظر تأیید' : 'پرداخت نشده');
  const range = m ? 'ماه کامل ' + dayDm(m.from).replace(/ .*/, '') + ' تا ' + dayDm(m.to) : '';
  const head = (
    <>
      {wide ? <DeskHead title="استخر فعال و صورتحساب" sub="صورتحساب دستی در پایلوت" /> : <PhoneBar title="استخر فعال و صورتحساب" back={back} label="بیشتر" />}
      {m && (
        <MonthPick months={r.data!.months.map((x) => x.month)} value={m.month} onChange={setMonth} label={monthYear}
          note={wide ? range + ' | صورتحساب ' + dayDm(m.issuedOn) + ' صادر شد | استخر فعال: استخری که در آن ماه دوره باز داشته' : 'ماه کامل | صادر شد ' + dayDm(m.issuedOn)} />
      )}
    </>
  );
  return (
    <Page>
      {head}
      {!!r.error && <InlineWarning retry={r.load}>{r.error}</InlineWarning>}
      {r.data && !m && <EmptyState icon={CreditCardIcon} title="هنوز ماه کاملی برای صورتحساب نیست">صورتحساب هر ماه بعد از تمام شدنش اینجا می‌آید.</EmptyState>}
      {m && (wide ? (
        <DeskTable columns={[2.2, 1, 1, 1.3, 1.9, 0.8]} head={['مشتری', 'استخر-روز', 'استخر فعال', 'صورتحساب', 'پرداخت', '']}
          rows={m.rows.map((b) => ({
            key: b.id,
            cells: [b.name, faDigits(b.pondDays), faDigits(b.active), b.issued ? 'صادر شد ' + dayDm(m.issuedOn) : 'صادر نشده',
              b.status === 'unpaid' || b.status === 'waiting' ? <Strong key="s">{pay(b) + ' | ' + left(b)}</Strong> : pay(b),
              b.status === 'paid' ? <Button key="b" size="deskSm" kind="secondary" label="دیدن" onPress={() => setSeen(b)} />
                : b.status === 'none' ? '' : <Button key="b" size="deskSm" kind="secondary" label="ثبت پرداخت" onPress={() => setPaying(b)} />],
          }))} />
      ) : (
        <ListGroup>
          {m.rows.map((b) => (
            <ListRow key={b.id} title={b.name} strong={b.status === 'unpaid'} chevron value={pay(b)}
              onPress={b.status === 'paid' ? () => setSeen(b) : b.status === 'none' ? undefined : () => setPaying(b)}
              subtitle={[faDigits(b.active) + ' استخر فعال', b.issued && faDigits(b.pondDays) + ' استخر-روز', (b.status === 'unpaid' || b.status === 'waiting') && left(b)].filter(Boolean).join(' | ')} />
          ))}
        </ListGroup>
      ))}
      {paying && m && <PayBill b={paying} month={m.month} today={today} close={() => setPaying(null)} done={() => (setPaying(null), r.load())} />}
      <Sheet visible={!!seen} title={seen?.name ?? ''} subtitle={m ? monthYear(m.month) : undefined} onClose={() => setSeen(null)}>
        {seen && (
          <ListGroup>
            <ListRow title="مبلغ" value={money(seen.amount) + ' تومان'} />
            <ListRow title="تاریخ واریز" value={seen.paidOn ? dayDm(seen.paidOn) : '—'} />
            <ListRow title="شماره پیگیری" value={seen.tracking ? tracking(seen.tracking) : '—'} />
          </ListGroup>
        )}
      </Sheet>
    </Page>
  );
}

/** ت۲-۲ note 2: «ثبت پرداخت» with the bank's tracking number; one the owner already reported (ع۳-۲) is filled in. */
function PayBill({ b, month, today, close, done }: { b: BillRow; month: string; today: string; close: () => void; done: () => void }) {
  const [t, setT] = useState(b.reported?.tracking ?? '');
  const [error, setError] = useState('');
  const { send, busy } = useSend();
  const ok = latin(t).trim().length >= 3;
  async function save() {
    try {
      for (const f of b.farms) await send('/admin/billing/' + f.farmId + '/' + month, { tracking: latin(t).trim(), paidOn: b.reported?.paidOn ?? today });
      done();
    } catch {
      setError('پرداخت ثبت نشد. دوباره بفرستید.');
    }
  }
  return (
    <Sheet visible title={'ثبت پرداخت | ' + b.name} subtitle={monthYear(month) + ' | ' + money(b.amount) + ' تومان'} onClose={close}>
      <TextField label="شماره پیگیری بانک" value={t} onChangeText={setT} keyboardType="number-pad" ltr error={error || undefined}
        helper={b.reported ? 'صاحب مزرعه این شماره را فرستاده است؛ با رسید بانک بخوانید.' : undefined} />
      <Button full size="lg" label="ثبت پرداخت" disabled={!ok} loading={busy} onPress={() => void save()} />
    </Sheet>
  );
}

/**
 * ت۴-۲ (desktop; on the phone from «مشاوران»، «پرداخت‌ها»): each finished month, what the farms paid each consultant,
 * Abziyar's share and the consultant's part. Nothing is paid out before the farm pays.
 */
export function PayoutsPage({ back }: { back?: () => void }) {
  const { wide } = useFrame();
  const r = useRead<Payouts>('/admin/payouts');
  const [month, setMonth] = useState<string | null>(null);
  const [paying, setPaying] = useState<PayoutRow | null>(null);
  const [seen, setSeen] = useState<PayoutRow | null>(null);
  const m = r.data?.months.find((x) => x.month === month) ?? r.data?.months[0];
  const state = (p: PayoutRow) => (p.state === 'paid' ? 'پرداخت شد' + (p.payoutAt ? ' | ' + dm(p.payoutAt) : '') : p.state === 'ready' ? 'آماده پرداخت' : 'منتظر پرداخت مزرعه');
  const sum = m ? [monthYear(m.month), 'دریافت‌شده ' + money(m.received), 'سهم آبزیار ' + money(m.share), 'هنوز دریافت نشده ' + money(m.due) + ' تومان'].join(' | ') : '';
  return (
    <Page>
      {wide ? <DeskHead title="پرداخت به مشاوران" sub={sum} /> : <PhoneBar title="پرداخت به مشاوران" back={back} label="مشاوران" />}
      {!wide && m && <AzText variant="subhead" color="text2">{sum}</AzText>}
      {m && <MonthPick months={r.data!.months.map((x) => x.month)} value={m.month} onChange={setMonth} label={monthYear}
        note="ماه‌هایی که تمام شده‌اند و صاحب مزرعه پرداخته است" />}
      {!!r.error && <InlineWarning retry={r.load}>{r.error}</InlineWarning>}
      {r.data && !m && <EmptyState icon={HandCoinsIcon} title="هنوز ماه تمام‌شده‌ای با همکاری مشاور نیست" />}
      {m && (wide ? (
        <DeskTable columns={[1.6, 1, 1.3, 1.1, 1.3, 1.6, 0.8]} head={['مشاور', 'همکاری‌ها', 'دریافت از مزرعه‌ها', 'سهم آبزیار', 'پرداختی به مشاور', 'وضعیت', '']}
          rows={m.rows.map((p) => ({
            key: p.id,
            cells: [p.name, faDigits(p.farms) + ' مزرعه', p.received || !p.due ? money(p.received) : '۰ | صادرشده ' + money(p.due),
              p.share ? money(p.share) : '—', p.state === 'waiting' ? money(p.dueNet) + ' بعد از دریافت' : money(p.net),
              p.state === 'ready' ? <Strong key="s">{state(p)}</Strong> : state(p),
              p.state === 'paid' ? <Button key="b" size="deskSm" kind="secondary" label="رسید" onPress={() => setSeen(p)} />
                : p.state === 'ready' ? <Button key="b" size="deskSm" kind="secondary" label="ثبت پرداخت" onPress={() => setPaying(p)} /> : ''],
          }))} />
      ) : (
        <ListGroup>
          {m.rows.map((p) => (
            <ListRow key={p.id} title={p.name} strong={p.state === 'ready'} value={state(p)} chevron={p.state !== 'waiting'}
              onPress={p.state === 'paid' ? () => setSeen(p) : p.state === 'ready' ? () => setPaying(p) : undefined}
              subtitle={faDigits(p.farms) + ' مزرعه | ' + (p.state === 'waiting' ? money(p.dueNet) + ' بعد از دریافت' : 'پرداختی ' + money(p.net))} />
          ))}
        </ListGroup>
      ))}
      {m && <Note>همه مبلغ‌ها به تومان.</Note>}
      {paying && <PayOut p={paying} close={() => setPaying(null)} done={() => (setPaying(null), r.load())} />}
      <Sheet visible={!!seen} title={'رسید | ' + (seen?.name ?? '')} onClose={() => setSeen(null)}>
        {seen && (
          <ListGroup>
            <ListRow title="پرداختی به مشاور" value={money(seen.net) + ' تومان'} />
            <ListRow title="تاریخ" value={seen.payoutAt ? dm(seen.payoutAt) : '—'} />
            <ListRow title="شماره پیگیری" value={seen.tracking ? tracking(seen.tracking) : '—'} />
          </ListGroup>
        )}
      </Sheet>
    </Page>
  );
}

/** ت۴-۲ note 2: the bank's tracking number; the consultant sees the receipt in «دریافتی‌ها» (ش۳). */
function PayOut({ p, close, done }: { p: PayoutRow; close: () => void; done: () => void }) {
  const [t, setT] = useState('');
  const [error, setError] = useState('');
  const { send, busy } = useSend();
  async function save() {
    try {
      await send('/admin/payouts', { ids: p.ids, tracking: latin(t).trim() });
      done();
    } catch {
      setError('پرداخت ثبت نشد. دوباره بفرستید.');
    }
  }
  return (
    <Sheet visible title={'ثبت پرداخت | ' + p.name} subtitle={money(p.net) + ' تومان به حساب مشاور'} onClose={close}>
      <View style={{ gap: 12 }}>
        <TextField label="شماره پیگیری بانک" value={t} onChangeText={setT} keyboardType="number-pad" ltr error={error || undefined} />
        <Button full size="lg" label="ثبت پرداخت" disabled={latin(t).trim().length < 3} loading={busy} onPress={() => void save()} />
      </View>
    </Sheet>
  );
}
