import { InlineWarning, AzText, Button, Card, faDigits, ListGroup, ListRow, Sheet, TAB_BAR_SPACE, TextField, EmptyState, TrayIcon, LargeTitle } from '@abziyar/ui';
import { useState } from 'react';
import { Image, Linking, Platform, View } from 'react-native';
import { PhoneBar } from '@/advisor/plan';
import { useSession } from '@/auth/session';
import { DeskTable } from '@/components/desk-table';
import { DeskHead, Page, useFrame } from '@/consultant/ui';
import { Window } from '@/inventory/feed-loans';
import { daysAgo, money, useRead, useSend, type ConsultantRow, type Consultants } from './data';
import { PayoutsPage } from './money';
import { Filters } from './ui';

type Tab = 'queue' | 'verified' | 'fix';
const DOC: Record<string, string> = { id_front: 'کارت ملی', id_back: 'کارت ملی', degree: 'مدرک دانشگاهی', experience: 'سابقه کار' };
const docs = (k: ConsultantRow) => [...new Set(k.files.map((f) => DOC[f.kind]).filter(Boolean))];
const kind = (k: ConsultantRow) => (k.state === 'fee' ? 'تغییر هزینه' : k.state === 'review' ? 'مشاور تازه' : k.state === 'fix' ? 'نیاز به اصلاح' : 'تأییدشده');
const sent = (k: ConsultantRow) => { const at = k.state === 'fee' ? k.feeProposedAt : k.submittedAt; if (!at) return '—'; const d = daysAgo(at); return d ? faDigits(d) + ' روز پیش' : 'امروز'; };
const proposed = (k: ConsultantRow) => k.feeProposed ?? k.fee ?? 0;
const topics = (k: ConsultantRow) => (k.topics.length < 2 ? k.topics.join('') : k.topics.slice(0, -1).join('، ') + ' و ' + k.topics.at(-1));

/**
 * ت۴-۱ (desktop) and ت۴-۳ (phone): new consultants and fee changes wait here. Each fee is read beside the median of the
 * verified consultants in the same city, with Abziyar's share and what the consultant receives. «نیاز به اصلاح» needs a
 * note, which reaches the consultant.
 */
export function AdvisersPage() {
  const { wide } = useFrame();
  const r = useRead<Consultants>('/admin/consultants');
  const [tab, setTab] = useState<Tab>('queue');
  const [chosen, setChosen] = useState<string | null>(null);
  const [payouts, setPayouts] = useState(false);
  const rows = r.data?.rows ?? [];
  const of = (t: Tab) => rows.filter((k) => (t === 'queue' ? k.state === 'review' || k.state === 'fee' : k.state === t));
  const list = of(tab);
  const open = list.find((k) => k.id === chosen) ?? (wide && tab === 'queue' ? list[0] : undefined);
  if (payouts && !wide) return <PayoutsPage back={() => setPayouts(false)} />;
  if (!wide && open && r.data) return <Detail k={open} data={r.data} back={() => setChosen(null)} done={() => (setChosen(null), r.load())} />;
  const tabs = [{ key: 'queue' as Tab, label: 'منتظر تأیید (' + faDigits(of('queue').length) + ')' }, { key: 'verified' as Tab, label: 'تأییدشده (' + faDigits(of('verified').length) + ')' },
    { key: 'fix' as Tab, label: 'نیاز به اصلاح (' + faDigits(of('fix').length) + ')' }];
  return (
    <Page top={wide ? undefined : <LargeTitle title="مشاوران" subtitle="تأیید هویت، مدرک و هزینه" />}>
      {wide && <DeskHead title="مشاوران" sub="تأیید هویت، مدرک و هزینه" />}
      <Filters items={tabs} value={tab} onChange={(t) => (setTab(t), setChosen(null))} />
      {!!r.error && <InlineWarning retry={r.load}>{r.error}</InlineWarning>}
      {wide ? (
        <>
          <DeskTable columns={[1.5, 1, 1.7, 1.6, 1, 0.6]} head={['مشاور', 'درخواست', 'هزینه هر استخر در ماه', 'مدارک', 'فرستاده‌شده', '']}
            rows={list.map((k) => ({
              key: k.id, selected: open?.id === k.id, onPress: () => setChosen(k.id), label: k.name,
              cells: [k.name + ' | ' + k.city, kind(k),
                k.state === 'fee' ? money(k.fee ?? 0) + ' به ' + money(k.feeProposed ?? 0) + ' تومان' : money(proposed(k)) + ' تومان',
                k.state === 'fee' ? '—' : docs(k).join('، ') || '—', sent(k),
                <Button key="b" size="deskSm" kind="secondary" label="بررسی" onPress={() => setChosen(k.id)} />],
            }))} />
          {open && r.data && <Detail k={open} data={r.data} done={() => (setChosen(null), r.load())} />}
        </>
      ) : (
        <>
          {list.length ? (
            <ListGroup>
              {list.map((k) => <ListRow key={k.id} title={k.name} chevron onPress={() => setChosen(k.id)} subtitle={kind(k) + ' | ' + k.city + ' | ' + sent(k)} />)}
            </ListGroup>
          ) : r.data ? <EmptyState icon={TrayIcon} title="درخواستی اینجا نیست" /> : null}
          <ListGroup><ListRow title="پرداخت‌ها" subtitle="پرداخت به مشاوران، هر ماه" chevron onPress={() => setPayouts(true)} /></ListGroup>
        </>
      )}
    </Page>
  );
}

function Detail({ k, data, back, done }: { k: ConsultantRow; data: Consultants; back?: () => void; done: () => void }) {
  const { wide } = useFrame();
  const { send, busy } = useSend();
  const [fixing, setFixing] = useState(false);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [file, setFile] = useState<{ title: string; uri: string } | null>(null);
  const { authed } = useSession();
  const fee = proposed(k);
  const share = Math.round(fee * data.share);
  const median = data.medians[k.city];
  const pending = k.state === 'review' || k.state === 'fee';
  async function decide(approve: boolean) {
    try {
      await send('/admin/consultants/' + k.id + '/decision', approve ? { approve } : { approve, note: note.trim() });
      setFixing(false);
      done();
    } catch {
      setError('تصمیم ثبت نشد. دوباره بفرستید.');
    }
  }
  async function view(kindKey: string) {
    const f = await authed<{ mime: string; data: string }>('/admin/consultants/' + k.id + '/files/' + kindKey);
    const uri = 'data:' + f.mime + ';base64,' + f.data;
    if (f.mime === 'application/pdf' && Platform.OS === 'web') void Linking.openURL(uri);
    else setFile({ title: DOC[kindKey] ?? '', uri });
  }
  const fileKinds = k.files.filter((f, i, a) => a.findIndex((x) => DOC[x.kind] === DOC[f.kind]) === i);
  const facts: [string, string][] = [
    ['هزینه پیشنهادی', money(fee) + ' تومان، هر استخر در ماه'],
    ['میانه هزینه مشاوران ' + k.city, median ? money(median) + ' تومان' : '—'],
    ['سهم آبزیار', faDigits(Math.round(data.share * 100)) + '٪ | ' + money(share) + ' تومان'],
    ['دریافتی مشاور', money(fee - share) + ' تومان'],
  ];
  const fixWindow = fixing && (wide ? (
    <Window title={'نیاز به اصلاح | ' + k.name} close={() => setFixing(false)} actions={<>
      <Button size="desk" label="فرستادن به مشاور" disabled={note.trim().length < 3} loading={busy} onPress={() => void decide(false)} />
      <Button size="desk" kind="secondary" label="انصراف" onPress={() => setFixing(false)} /></>}>
      <TextField desk multiline label="توضیح برای مشاور" value={note} onChangeText={setNote} error={error || undefined} />
    </Window>
  ) : (
    <Sheet visible title={'نیاز به اصلاح | ' + k.name} onClose={() => setFixing(false)}>
      <TextField multiline label="توضیح برای مشاور" value={note} onChangeText={setNote} error={error || undefined} />
      <Button full size="lg" label="فرستادن به مشاور" disabled={note.trim().length < 3} loading={busy} onPress={() => void decide(false)} />
    </Sheet>
  ));
  const viewer = file && (
    <Sheet visible title={file.title} cancelLabel="بستن" onClose={() => setFile(null)}>
      <Image source={{ uri: file.uri }} style={{ width: '100%', aspectRatio: 1.4 }} resizeMode="contain" accessibilityLabel={file.title} />
    </Sheet>
  );
  if (wide)
    return (
      <Card gap={16}>
        <AzText variant="subhead" color="text2">{k.name}</AzText>
        {/* Label over value, two to a row while they fit: a fixed label column squeezed the values on a narrow desktop. */}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 20, columnGap: 24 }}>
          {facts.map(([a, b]) => (
            <View key={a} style={{ flexGrow: 1, flexBasis: 280, gap: 4 }}>
              <AzText variant="dFootnote" color="text2">{a}</AzText>
              <AzText variant="dBody">{b}</AzText>
            </View>
          ))}
        </View>
        {pending && (
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            <Button size="deskSm" label="تأیید مشاور و هزینه" loading={busy && !fixing} onPress={() => void decide(true)} />
            <Button size="deskSm" kind="secondary" label="نیاز به اصلاح" onPress={() => setFixing(true)} />
            {fileKinds.map((f) => <Button key={f.kind} size="deskSm" kind="plain" label={'دیدن ' + DOC[f.kind]} onPress={() => void view(f.kind)} />)}
          </View>
        )}
        {k.reviewNote && <AzText variant="footnote" color="text2">{'توضیح فرستاده‌شده: ' + k.reviewNote}</AzText>}
        {fixWindow}
        {viewer}
      </Card>
    );
  return (
    <Page footer={pending ? (
      <View style={{ gap: 8, paddingBottom: TAB_BAR_SPACE - 8 }}>
        {!!error && !fixing && <InlineWarning kind="crit">{error}</InlineWarning>}
        <Button full size="lg" label="تأیید مشاور و هزینه" loading={busy && !fixing} onPress={() => void decide(true)} />
        <Button full size="lg" kind="plain" label="نیاز به اصلاح" onPress={() => setFixing(true)} />
      </View>
    ) : undefined}>
      <PhoneBar title={k.name} back={back} label="مشاوران" />
      <Card gap={6}>
        <AzText variant="footnote" color="text2">{kind(k) + ' | ' + k.city + ' | فرستاده ' + sent(k)}</AzText>
        <AzText variant="title2" weight={700}>{k.name}</AzText>
        <AzText variant="body" color="text2">{topics(k) + (k.years != null ? ' | ' + faDigits(k.years) + ' سال سابقه' : '')}</AzText>
      </Card>
      {k.state !== 'fee' && fileKinds.length > 0 && (
        <ListGroup>
          {fileKinds.map((f) => (
            <ListRow key={f.kind} title={DOC[f.kind]!} subtitle={f.kind === 'degree' ? k.specialty : 'بارگذاری شد'} value="دیدن" chevron onPress={() => void view(f.kind)} />
          ))}
        </ListGroup>
      )}
      <ListGroup>
        <ListRow title="هزینه پیشنهادی" subtitle="هر استخر در ماه" value={money(fee)} />
        {k.state === 'fee' && <ListRow title="هزینه فعلی" value={money(k.fee ?? 0)} />}
        <ListRow title={'میانه مشاوران ' + k.city} value={median ? money(median) : '—'} />
        <ListRow title={'سهم آبزیار ' + faDigits(Math.round(data.share * 100)) + '٪'} value={money(share)} />
        <ListRow title="دریافتی مشاور" value={money(fee - share)} />
      </ListGroup>
      {fixWindow}
      {viewer}
    </Page>
  );
}
