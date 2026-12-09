import { AlertDialog, AzText, BackButton, Button, Card, faDigits, ListGroup, ListRow, Sheet, TextField, TopBar, useAz, EmptyState, BuildingsIcon, TrayIcon } from '@abziyar/ui';
import { CheckIcon } from '@abziyar/ui';
import { useState } from 'react';
import { View } from 'react-native';
import { DeskTable } from '@/components/desk-table';
import { Bar, Rows } from '@/morning/consultants';
import {
  daysLeft, dm, dmClock, errorText, list, money, net, percent, pondRange, SECTION_NAMES, span, type ConsultantData, type Request,
} from './data';
import { DeskHead, InfoLine, Page, useFrame } from './ui';

type Send = (path: string, body?: object) => Promise<void>;
const sections = (r: Request) => list(r.sections.map((s) => SECTION_NAMES[s] ?? s));
const monthly = (r: Request) => r.fee * r.ponds.length;
const REASONS = ['ظرفیت ندارم', 'تخصص من نیست', 'فاصله یا زمان جور نیست', 'دلیل دیگر'];

/** What accepting a request does to the capacity (ش۱-۲ note 2, ش۱-۳). */
export function after(data: ConsultantData, r: Request) {
  const p = data.profile!, load = data.load ?? { ponds: 0, farms: 0 };
  const newFarm = !data.requests?.some((x) => x.id !== r.id && x.farmId === r.farmId && x.status !== 'pending');
  const ponds = load.ponds + r.ponds.length, farms = load.farms + (newFarm ? 1 : 0);
  return { ponds, farms, over: Math.max(0, ponds - p.maxPonds), overFarms: Math.max(0, farms - p.maxFarms), p };
}

/** ش۱-۳: the separate confirmation of a request bigger than the free capacity; ش۱-۵ the decline sheet. */
function useAnswer(data: ConsultantData, send: Send, done?: () => void) {
  const [asking, setAsking] = useState<Request | null>(null);
  const [declining, setDeclining] = useState<Request | null>(null);
  const [error, setError] = useState('');
  async function accept(r: Request, raise = false) {
    const a = after(data, r);
    if ((a.over || a.overFarms) && !raise) return setAsking(r);
    setAsking(null);
    try {
      await send('/me/consult/requests/' + r.id + '/accept', raise ? { raise: true } : {});
      done?.();
    } catch (e) {
      setError(errorText(e));
    }
  }
  const a = asking && after(data, asking);
  const ui = (
    <>
      {asking && a && (
        <AlertDialog visible title={a.over ? faDigits(a.over) + ' استخر بیشتر از ظرفیت شما' : 'یک مزرعه بیشتر از ظرفیت شما'}
          message={'با پذیرفتن، حداکثر شما از ' + (a.over ? faDigits(a.p.maxPonds) + ' به ' + faDigits(a.ponds) + ' استخر' : faDigits(a.p.maxFarms) + ' به ' + faDigits(a.farms) + ' مزرعه')
            + ' می‌رسد. همکاری با ' + asking.farm + ' از روز پرداخت صاحب مزرعه ' + (asking.months ? faDigits(asking.months) + ' ماه' : 'تا پایان دوره') + ' است.'}
          onDismiss={() => setAsking(null)}
          actions={[
            { label: 'پذیرفتن و ظرفیت ' + faDigits(a.over ? a.ponds : a.farms), style: 'primary', onPress: () => void accept(asking, true) },
            { label: 'انصراف', onPress: () => setAsking(null) },
          ]} />
      )}
      {declining && <Decline r={declining} close={() => setDeclining(null)} send={send} done={done} />}
    </>
  );
  return { accept, decline: setDeclining, ui, error };
}

/** ش۱-۵: one short reason or none, and the consultant's own words; the owner sees both. */
function Decline({ r, close, send, done }: { r: Request; close: () => void; send: Send; done?: () => void }) {
  const { wide } = useFrame();
  const [reason, setReason] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function save() {
    setBusy(true);
    try {
      await send('/me/consult/requests/' + r.id + '/decline', { ...(reason && { reason }), ...(text.trim() && { text: text.trim() }) });
      close();
      done?.();
    } catch (e) {
      setError(errorText(e));
      setBusy(false);
    }
  }
  return (
    <Sheet visible title="نپذیرفتن درخواست" onClose={close} cancelLabel="انصراف" keepOpen={!!text} height={wide ? 640 : 2000}>
      <AzText variant="footnote" color="text2" weight={600}>دلیل، اختیاری</AzText>
      <ListGroup>
        {REASONS.map((x) => (
          <ListRow key={x} title={x} checked={reason === x} onPress={() => setReason(reason === x ? null : x)} />
        ))}
      </ListGroup>
      <TextField label="توضیح برای صاحب مزرعه" placeholder="اختیاری" value={text} onChangeText={setText} maxLength={300} />
      <AzText variant="footnote" color="text2">
        {(r.owner ?? 'صاحب مزرعه') + ' دلیل را می‌بیند و همان لحظه سه مشاور هم‌تخصص با ظرفیت خالی به او پیشنهاد می‌شود. ظرفیت شما تغییری نمی‌کند.'}
      </AzText>
      {!!error && <AzText variant="footnote" color="crit">{error}</AzText>}
      <View style={{ flexGrow: 1 }} />
      <Button full size="lg" label="نپذیرفتن و خبر دادن" loading={busy} disabled={busy} onPress={() => void save()} />
    </Sheet>
  );
}

const asker = (r: Request) => (r.owner ? r.owner + '، ' : '') + r.farm + (r.city ? ' | ' + r.city : '');
const until = (r: Request) => {
  if (r.status === 'accepted') return 'منتظر پرداخت صاحب مزرعه';
  if (!r.endsAt) return 'تا پایان دوره';
  const d = daysLeft(r.endsAt);
  return d <= 2 ? 'تا ' + faDigits(d) + ' روز دیگر' : 'تا ' + dm(r.endsAt);
};
const capacityLine = (data: ConsultantData) =>
  faDigits(data.load?.ponds ?? 0) + ' از ' + faDigits(data.profile!.maxPonds) + ' استخر | ' + faDigits(data.load?.farms ?? 0) + ' از ' + faDigits(data.profile!.maxFarms) + ' مزرعه';

/** ش۱-۲: new requests on top with their effect on the capacity and the money, then the running collaborations. */
export function RequestsDesk({ data, send, person, openFarm }: { data: ConsultantData; send: Send; person: string; openFarm: (r: Request) => void }) {
  const answer = useAnswer(data, send);
  const pending = data.requests!.filter((r) => r.status === 'pending');
  const running = data.requests!.filter((r) => r.status !== 'pending');
  return (
    <Page>
      <DeskHead title="مزرعه‌ها و درخواست‌ها" sub={person + ' | کارشناس مشاور'} />
      {pending.map((r) => {
        const a = after(data, r);
        return (
          <Card key={r.id} gap={12}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
              <AzText variant="dBody" weight={700}>{r.kind === 'extra' ? 'درخواست ظرفیت اضافه' : 'درخواست تازه'}</AzText>
              <AzText variant="footnote" color="text2">{'پاسخ تا ' + dmClock(r.answerBy)}</AzText>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 16 }}>
              <View style={{ flex: 1, gap: 4 }}>
                <AzText variant="headline" weight={700}>{asker(r)}</AzText>
                <AzText variant="footnote" color="text2">{'استخر ' + pondRange(r.ponds) + ' | ' + span(r.months).replace('پرداخت', 'پرداخت صاحب مزرعه') + ' | ' + sections(r)}</AzText>
                {r.message ? <AzText variant="footnote" color="text2">{'«' + r.message + '»'}</AzText> : null}
              </View>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Button size="deskSm" kind="secondary" label="نمی‌پذیرم" onPress={() => answer.decline(r)} />
                <Button size="deskSm" label="پذیرفتن" onPress={() => void answer.accept(r)} />
              </View>
            </View>
            <InfoLine desk>
              {'با پذیرفتن: ' + faDigits(a.ponds) + ' از ' + faDigits(a.p.maxPonds) + ' استخر | ' + faDigits(a.farms) + ' از ' + faDigits(a.p.maxFarms) + ' مزرعه.'
                + (a.over ? ' این درخواست ' + faDigits(a.over) + ' استخر بیشتر از ظرفیت شماست.' : '')}
            </InfoLine>
            <InfoLine desk>
              {'هر ماه ' + money(monthly(r)) + ' تومان | دریافتی شما ' + money(net(monthly(r), data.share)) + ' تومان، بعد از سهم ' + percent(data.share) + ' آبزیار'}
            </InfoLine>
            {!!answer.error && <AzText variant="footnote" color="crit">{answer.error}</AzText>}
          </Card>
        );
      })}
      {running.length ? (
        <DeskTable
          columns={[1, 0.9, 1.8, 1, 1]}
          head={['مزرعه', 'استخرها', 'بخش‌ها', 'دریافتی هر ماه', 'همکاری']}
          rows={running.map((r) => ({
            key: r.id,
            label: r.farm,
            onPress: r.status === 'active' ? () => openFarm(r) : undefined,
            cells: [
              r.farm,
              r.ponds.length > 3 ? faDigits(r.ponds.length) + ' استخر' : list(r.ponds.map((x) => faDigits(x))),
              sections(r),
              money(net(monthly(r), data.share)) + ' تومان',
              <AzText key="u" variant="dBody" weight={r.endsAt && daysLeft(r.endsAt) <= 2 ? 700 : 400}>{until(r)}</AzText>,
            ],
          }))}
        />
      ) : (
        !pending.length && <EmptyState icon={TrayIcon} title="هنوز درخواستی نرسیده است">صاحبان مزرعه شما را در فهرست مشاوران پیدا می‌کنند.</EmptyState>
      )}
      <AzText variant="footnote" color="text2">{'ظرفیت: ' + capacityLine(data)}</AzText>
      {answer.ui}
    </Page>
  );
}

/** The phone's «مزرعه‌ها» tab: the farms the consultant works for; a row opens the farm's day (ش۱-۴). */
export function FarmsPhone({ data, openFarm }: { data: ConsultantData; openFarm: (r: Request) => void }) {
  const running = data.requests!.filter((r) => r.status !== 'pending');
  return (
    <Page>
      <AzText variant="largeTitle" accessibilityRole="header">مزرعه‌ها</AzText>
      {running.length ? (
        <ListGroup>
          {running.map((r) => (
            <ListRow key={r.id} title={r.farm} subtitle={'استخر ' + pondRange(r.ponds) + ' | ' + until(r)} chevron={r.status === 'active'}
              onPress={r.status === 'active' ? () => openFarm(r) : undefined} />
          ))}
        </ListGroup>
      ) : (
        <EmptyState icon={BuildingsIcon} title="هنوز با مزرعه‌ای کار نمی‌کنید">درخواست‌ها در «درخواست‌ها» می‌آیند.</EmptyState>
      )}
      <AzText variant="footnote" color="text2">{'ظرفیت: ' + capacityLine(data)}</AzText>
    </Page>
  );
}

/** The phone's «درخواست‌ها» tab: one card for each request waiting for an answer. */
export function RequestsPhone({ data, open }: { data: ConsultantData; open: (r: Request) => void }) {
  const pending = data.requests!.filter((r) => r.status === 'pending');
  return (
    <Page>
      <AzText variant="largeTitle" accessibilityRole="header">درخواست‌ها</AzText>
      {pending.length ? (
        <ListGroup>
          {pending.map((r) => (
            <ListRow key={r.id} title={asker(r)} subtitle={'استخر ' + pondRange(r.ponds) + ' | پاسخ تا ' + dmClock(r.answerBy)} chevron onPress={() => open(r)} />
          ))}
        </ListGroup>
      ) : (
        <EmptyState icon={TrayIcon} title="درخواست تازه‌ای نیست" />
      )}
    </Page>
  );
}

/** ش۱-۳ (behind its dialog) and ش۱-۵ (behind its sheet): one request on the phone. */
export function RequestPhone({ data, r, send, back }: { data: ConsultantData; r: Request; send: Send; back: () => void }) {
  const { c } = useAz();
  const answer = useAnswer(data, send, back);
  const a = after(data, r);
  return (
    <Page
      footer={
        <View style={{ gap: 8 }}>
          {!!answer.error && <AzText variant="footnote" color="crit" align="center">{answer.error}</AzText>}
          <Button full size="lg" label="پذیرفتن" onPress={() => void answer.accept(r)} />
          <Button full size="lg" kind="plain" label="نمی‌پذیرم" onPress={() => answer.decline(r)} />
        </View>
      }>
      <TopBar title={r.kind === 'extra' ? 'درخواست ظرفیت اضافه' : 'درخواست تازه'} start={<BackButton label="درخواست‌ها" onPress={back} />} />
      <Card gap={14}>
        <AzText variant="headline" weight={700}>{asker(r)}</AzText>
        <Rows items={[
          ['استخرها', pondRange(r.ponds)],
          ['بخش‌ها', sections(r)],
          ['مدت', span(r.months)],
          ['هر ماه', money(monthly(r)) + ' | دریافتی ' + money(net(monthly(r), data.share))],
          ['پاسخ تا', dmClock(r.answerBy)],
        ]} />
        {r.message ? <AzText color="text2">{'«' + r.message + '»'}</AzText> : null}
      </Card>
      <View style={{ gap: 8 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <AzText variant="subhead" color="text2">{'با پذیرفتن: ' + faDigits(a.ponds) + ' استخر، ظرفیت ' + faDigits(a.p.maxPonds)}</AzText>
          {a.over ? <AzText variant="subhead" weight={700} color="warn">{faDigits(a.over) + ' بیشتر'}</AzText> : <CheckIcon size={18} color={c.ok} />}
        </View>
        <Bar value={a.ponds / Math.max(a.p.maxPonds, 1)} />
      </View>
      {answer.ui}
    </Page>
  );
}

