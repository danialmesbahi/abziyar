import { InlineWarning, AzText, Button, Chip, faDigits, ListGroup, ListRow, Sheet, StatusPill, TextField, EmptyState, EyeIcon } from '@abziyar/ui';
import { useState } from 'react';
import { View } from 'react-native';
import { PhoneBar } from '@/advisor/plan';
import { DeskTable } from '@/components/desk-table';
import { DeskHead, Page, useFrame } from '@/consultant/ui';
import { Window } from '@/inventory/feed-loans';
import { entityName } from '@/morning/sync-status';
import { ago, clock, useRead, useSend, version, when, type Device, type Devices, type LogRow, type Look } from './data';
import { Filters, Note, Strong } from './ui';

type Filter = 'all' | 'old' | 'silent';
const FILTERS: { key: Filter; label: string }[] = [{ key: 'all', label: 'همه' }, { key: 'old', label: 'نسخه قدیمی' }, { key: 'silent', label: 'بیش از ۷ روز بی‌ارسال' }];
const REASONS = ['تماس مشتری', 'درخواست مالک', 'بررسی خطا'];
const farmOf = (d: Device) => d.farms.map((f) => f.name).join('، ');
const deviceLine = (d: Device) => (d.device ? faDigits(d.device) : 'گوشی') + ' | ' + version(d.version);
const queue = (d: Device) => (d.queued == null ? 'نامعلوم' : faDigits(d.queued) + (d.queued && d.sentAt ? ' | ' + ago(d.sentAt) : ''));
const STATUS: Record<string, string> = { applied: 'رسید', rejected: 'رد شد', conflict: 'هم‌زمانی' };

/**
 * ت۳-۱ (desktop; on the phone behind ت۳-۴): each phone as it last reported itself, with the two common support
 * problems as filters. Opening a phone's queue asks a reason first (ت۳-۲, ت۳-۴).
 */
export function DevicesPage({ back }: { back?: () => void }) {
  const { wide } = useFrame();
  const r = useRead<Devices>('/admin/devices');
  const [filter, setFilter] = useState<Filter>('all');
  const [asking, setAsking] = useState<Device | null>(null);
  const [look, setLook] = useState<{ d: Device; v: Look } | null>(null);
  const rows = (r.data?.rows ?? []).filter((d) => (filter === 'old' ? d.old : filter === 'silent' ? d.silent : true));
  const sub = faDigits(r.data?.rows.length ?? 0) + ' گوشی';
  const sign = (d: Device) => (d.old ? <StatusPill key="p" tone="warn" label="نسخه قدیمی" icon={null} /> : '');
  return (
    <Page>
      {wide ? <DeskHead title="سلامت گوشی‌ها" sub={sub} /> : <PhoneBar title="سلامت گوشی‌ها" back={back} label="بیشتر" />}
      <Filters items={FILTERS} value={filter} onChange={setFilter} />
      {r.data && <Note>{'وضعیت هر گوشی همان است که خود گوشی در آخرین ارسالش گزارش داده | به‌روز شده ' + clock(r.data.at)}</Note>}
      {!!r.error && <InlineWarning retry={r.load}>{r.error}</InlineWarning>}
      {wide ? (
        <DeskTable columns={[1.3, 1.3, 1.6, 1.2, 0.9, 1.1]} head={['کاربر', 'مزرعه', 'گوشی و نسخه', 'آخرین ارسال', 'در صف، آخرین گزارش', 'نشانه']}
          rows={rows.map((d) => ({
            key: d.id, label: 'دیدن صف گوشی ' + (d.name ?? ''), onPress: () => setAsking(d),
            cells: [d.name ?? '—', farmOf(d), deviceLine(d), d.sentAt ? (d.silent ? <Strong key="s">{ago(d.sentAt)}</Strong> : ago(d.sentAt)) : '—', queue(d), sign(d)],
          }))} />
      ) : (
        <ListGroup>
          {rows.map((d) => (
            <ListRow key={d.id} title={d.name ?? '—'} strong={d.silent} chevron onPress={() => setAsking(d)} titleEnd={d.old ? <StatusPill tone="warn" label="نسخه قدیمی" icon={null} /> : undefined}
              subtitle={[farmOf(d), deviceLine(d), d.sentAt ? 'آخرین ارسال ' + ago(d.sentAt) : null, d.queued == null ? 'صف نامعلوم' : faDigits(d.queued) + ' در صف'].filter(Boolean).join(' | ')} />
          ))}
        </ListGroup>
      )}
      {asking && <AskReason d={asking} close={() => setAsking(null)} shown={(v) => (setLook({ d: asking, v }), setAsking(null))} />}
      {look && <QueueView d={look.d} v={look.v} close={() => setLook(null)} />}
    </Page>
  );
}

/**
 * ت۳-۲ (desktop window) and ت۳-۴ (phone sheet): the reason is required, the common ones are one tap and stay editable,
 * and the person is told before looking that the look is logged and shown to the farm's owner.
 */
function AskReason({ d, close, shown }: { d: Device; close: () => void; shown: (v: Look) => void }) {
  const { wide } = useFrame();
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const { send, busy } = useSend();
  const farm = d.farms[0];
  const ok = reason.trim().length >= 3 && !!farm;
  const title = (wide ? 'دیدن صف گوشی ' : 'صف گوشی ') + (d.name ?? '');
  async function see() {
    try {
      shown(await send<Look>('/admin/devices/' + d.id + '/look', { farmId: farm!.id, reason: reason.trim() }));
    } catch {
      setError('دیدن صف ممکن نشد. دوباره امتحان کنید.');
    }
  }
  const body = (
    <View style={{ gap: 12 }}>
      {!wide && <AzText variant="subhead" color="text2">{[farmOf(d), d.device && faDigits(d.device), 'نسخه ' + version(d.version),
        (d.queued == null ? 'صف نامعلوم' : faDigits(d.queued) + ' ثبت در صف') + (d.sentAt ? '، گزارش ' + ago(d.sentAt) : '')].filter(Boolean).join(' | ')}</AzText>}
      <TextField desk={wide} label="دلیل" value={reason} onChangeText={setReason} error={error || undefined} />
      <View style={{ flexDirection: 'row', gap: 8, flexWrap: wide ? 'wrap' : 'nowrap' }}>
        {REASONS.map((x) => <Chip key={x} label={x} selected={reason.startsWith(x)} onPress={() => setReason(x === 'تماس مشتری' ? x + ': ثبت‌ها نرسیده' : x)} />)}
      </View>
      <AzText variant={wide ? 'footnote' : 'subhead'} color="text2">
        {'این نگاه با نام شما در سابقه دسترسی ثبت می‌شود و صاحب ' + (farm?.name ?? 'مزرعه') + ' هم آن را می‌بیند.'}
      </AzText>
    </View>
  );
  if (wide)
    return (
      <Window title={title} close={close} actions={<>
        <Button size="desk" label="دیدن" disabled={!ok} loading={busy} onPress={() => void see()} />
        <Button size="desk" kind="secondary" label="انصراف" onPress={close} />
      </>}>{body}</Window>
    );
  return (
    <Sheet visible title={title} cancelLabel="انصراف" onClose={close}>
      {body}
      <Button full size="lg" label="دیدن" disabled={!ok} loading={busy} onPress={() => void see()} />
    </Sheet>
  );
}

/** What the look shows: the phone's own report and what it sent in the last two weeks. */
function QueueView({ d, v, close }: { d: Device; v: Look; close: () => void }) {
  const { wide } = useFrame();
  const list = (
    <ListGroup>
      <ListRow title="در صف، آخرین گزارش" value={v.device.queued == null ? 'نامعلوم' : faDigits(v.device.queued) + (v.device.sentAt ? ' | ' + ago(v.device.sentAt) : '')} />
      <ListRow title="منتظر تصمیم صاحب مزرعه" value={faDigits(v.held)} />
      {v.ops.slice(0, 12).map((o, i) => (
        <ListRow key={i} title={(entityName[o.entity as keyof typeof entityName] ?? 'ثبت') + ' | ' + (STATUS[o.status] ?? o.status)}
          subtitle={when(o.at) + (o.reason ? ' | ' + o.reason : '')} />
      ))}
    </ListGroup>
  );
  const title = 'صف گوشی ' + (d.name ?? '');
  if (wide) return <Window title={title} close={close} actions={<Button size="desk" kind="secondary" label="بستن" onPress={close} />}>{list}</Window>;
  return <Sheet visible title={title} subtitle={deviceLine(d)} cancelLabel="بستن" onClose={close}>{list}</Sheet>;
}

/** ت۳-۳ (desktop; on the phone from «بیشتر»): who looked, when, at what and why. It cannot be deleted. */
export function AccessPage({ back }: { back?: () => void }) {
  const { wide } = useFrame();
  const r = useRead<LogRow[]>('/admin/access-log');
  const rows = r.data ?? [];
  return (
    <Page>
      {wide ? <DeskHead title="سابقه دسترسی پشتیبانی" sub="غیرقابل حذف" /> : <PhoneBar title="سابقه دسترسی" back={back} label="بیشتر" />}
      {!!r.error && <InlineWarning retry={r.load}>{r.error}</InlineWarning>}
      {wide ? (
        <DeskTable columns={[1, 1, 1, 1.4, 1.6]} head={['زمان', 'کارمند', 'مزرعه', 'چه دید', 'دلیل']}
          rows={rows.map((l) => ({ key: l.id, cells: [when(l.at), l.staff ?? '—', l.farm ?? '—', l.what, l.reason ?? ''] }))} />
      ) : rows.length ? (
        <ListGroup>
          {rows.map((l) => <ListRow key={l.id} title={l.what} subtitle={[when(l.at), l.staff, l.farm, l.reason].filter(Boolean).join(' | ')} />)}
        </ListGroup>
      ) : r.data ? <EmptyState icon={EyeIcon} title="هنوز نگاهی ثبت نشده است" /> : null}
      <Note>هر نگاه به داده مزرعه دلیل می‌خواهد و این‌جا و برای صاحب همان مزرعه ثبت می‌شود.</Note>
    </Page>
  );
}
