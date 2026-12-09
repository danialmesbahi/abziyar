import { InlineWarning, AlertDialog, AzText, BackButton, Button, Card, faDigits, ListGroup, ListRow, StatTile, StatusPill, TopBar } from '@abziyar/ui';
import { useState } from 'react';
import { View } from 'react-native';
import { DeskTable } from '@/components/desk-table';
import { dm, money, useRead, year, type Earnings } from './data';
import { DeskHead, Page, useFrame } from './ui';

type Item = Earnings['items'][number];
const period = (i: Item) => (i.from && i.to ? dm(i.from) + ' تا ' + dm(i.to) : '');
const tracking = (t: string | null) => '⁦' + faDigits((t ?? '').replace(/(\d{3})(?=\d)/g, '$1 ')) + '⁩';
const monthName = (iso: string) => new Intl.DateTimeFormat('fa-IR', { month: 'long', timeZone: 'Asia/Tehran' }).format(new Date(iso));
const status = (i: Item) =>
  i.state === 'paid' ? 'پرداخت شد ' + dm(i.payoutAt!) + (i.tracking ? ' | پیگیری ' + tracking(i.tracking) : '') : i.state === 'ready' ? 'آماده پرداخت' : 'در حال همکاری | بعد از ' + (i.to ? dm(i.to) : 'پایان ماه');

/** ش۳-۱ (desktop), ش۳-۲ (phone): each paid month of each collaboration, Abziyar's share and what comes to the consultant. */
export function EarningsPage({ person, back, backLabel = 'پروفایل' }: { person: string; back?: () => void; backLabel?: string }) {
  const { wide } = useFrame();
  const e = useRead<Earnings>('/me/consultant/earnings');
  const [change, setChange] = useState(false);
  const items = e.data?.items ?? [];
  const ready = items.filter((i) => i.state === 'ready');
  const readySum = ready.reduce((s, i) => s + i.net, 0);
  const thisYear = year(new Date().toISOString());
  const paidSum = items.filter((i) => i.state === 'paid' && year(i.payoutAt!) === thisYear).reduce((s, i) => s + i.net, 0);
  const lastReady = ready[0]?.to;
  const account = e.data?.iban ? 'شبا \u2066' + faDigits(wide ? e.data.iban : e.data.iban.replace('**** **** **** ', '**** ')) + '\u2069 | ' + (e.data.name ?? '') : 'حسابی ثبت نشده';
  const dialog = (
    <AlertDialog visible={change} title="تغییر حساب"
      message="حساب تازه تا تأیید تیم آبزیار و پیامک تأیید به شماره شما اعمال نمی‌شود، تا پول به حساب اشتباه نرود. برای تغییر با پشتیبانی آبزیار تماس بگیرید."
      onDismiss={() => setChange(false)} actions={[{ label: 'باشه', style: 'primary', onPress: () => setChange(false) }]} />
  );
  if (wide)
    return (
      <Page>
        <DeskHead title="دریافتی‌ها" sub={person + ' | کارشناس مشاور'} />
        <View style={{ flexDirection: 'row', gap: 16, alignItems: 'stretch' }}>
          <StatTile desk label="آماده پرداخت" value={money(readySum)} sub={'تومان' + (lastReady ? ' | ' + monthName(lastReady) : '')} />
          <StatTile desk label={'دریافت‌شده در ' + thisYear} value={money(paidSum)} sub="تومان" />
          <Card style={{ flex: 1.2 }} gap={8}>
            <AzText variant="headline" weight={700}>حساب بانکی</AzText>
            <AzText variant="footnote" color="text2">{account}</AzText>
            <Button size="deskSm" kind="secondary" label="تغییر حساب" onPress={() => setChange(true)} />
          </Card>
        </View>
        {items.length ? (
          <DeskTable columns={[1, 0.9, 0.8, 0.7, 0.8, 1.5]} head={['دوره', 'مزرعه', 'پرداخت مزرعه', 'سهم آبزیار', 'دریافتی شما', 'وضعیت']}
            rows={items.map((i) => ({
              key: i.id,
              cells: [period(i), i.farm, money(i.amount), money(i.share), money(i.net),
                <AzText key="s" variant="dBody" weight={i.state === 'ready' ? 700 : 400}>{status(i)}</AzText>],
            }))} />
        ) : (
          e.error ? <InlineWarning retry={e.load}>{e.error}</InlineWarning> : <AzText color="text2">هنوز ماهی پرداخت نشده است.</AzText>
        )}
        <AzText variant="footnote" color="text2">همه مبلغ‌ها به تومان.</AzText>
        {dialog}
      </Page>
    );
  return (
    <Page top={<TopBar title="دریافتی‌ها" start={back && <BackButton label={backLabel} onPress={back} />} />}>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <StatTile label="آماده پرداخت" value={money(readySum)} sub={'تومان' + (lastReady ? ' | ' + monthName(lastReady) : '')} />
        <StatTile label={'دریافت‌شده در ' + thisYear} value={money(paidSum)} sub="تومان" />
      </View>
      <ListGroup>
        <ListRow title="حساب بانکی" subtitle={account} value="تغییر" chevron onPress={() => setChange(true)} />
      </ListGroup>
      <AzText variant="footnote" color="text2" weight={600}>ماه‌ها</AzText>
      <ListGroup>
        {items.map((i) => (
          <ListRow key={i.id} title={i.farm + ' | ' + period(i)}
            titleEnd={i.state !== 'paid' ? <StatusPill tone="neutral" label={i.state === 'ready' ? 'آماده پرداخت' : 'ماه جاری'} icon={null} /> : undefined}
            subtitle={i.state === 'paid' ? status(i) : 'مزرعه ' + money(i.amount) + ' | سهم آبزیار ' + money(i.share)} value={money(i.net)} />
        ))}
      </ListGroup>
      <AzText variant="footnote" color="text2">همه مبلغ‌ها به تومان.</AzText>
      {dialog}
    </Page>
  );
}
