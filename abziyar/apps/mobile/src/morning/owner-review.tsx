import { AlertDialog, AzText, Banner, Button, Card, faDigits, formatNumber } from '@abziyar/ui';
import { PageSkeleton } from '@/components/page-skeleton';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useSession } from '@/auth/session';
import { DeskTable } from '@/components/desk-table';
import { ApiError } from '@/utils/api';
import { pondTitle } from './model';

/** A record that reached the server after its author's access was revoked (GET /me/farms/:id/review). */
export type Held = {
  userId: string;
  opId: string;
  name: string | null;
  entity: string;
  data: Record<string, unknown>;
  pond: string | null;
  occurredAt: string;
  receivedAt: string;
};

/** Waiting records of a farm; the staff page counts them per person (م۵-۴ «۳ ثبت در انتظار بررسی»). */
export function useHeld(farmId: string, revision = 0) {
  const { authed, peek } = useSession();
  const [rows, setRows] = useState<Held[] | null>(() => peek<Held[]>('/me/farms/' + farmId + '/review'));
  const [error, setError] = useState(false);
  useEffect(() => {
    let alive = true;
    setError(false);
    void authed<Held[]>('/me/farms/' + farmId + '/review')
      .then((data) => alive && setRows(data))
      .catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
  }, [authed, farmId, revision]);
  return { rows, error };
}

const one = (n: unknown) => formatNumber(Number(n), { decimals: 1 });
/** «تلفات», «وعده ۴», «اکسیژن و دمای صبح»: the record's own name, as the expert's pages call it. */
function kind(h: Held) {
  const d = h.data;
  if (h.entity === 'mortalities') return 'تلفات';
  if (h.entity === 'feedings') return 'وعده ' + faDigits(Number(d.meal));
  if (h.entity === 'water_readings') return d.slot === 'evening' ? 'اکسیژن و دمای عصر' : 'اکسیژن و دمای صبح';
  if (h.entity === 'water_exchanges') return 'تعویض آب';
  if (h.entity === 'pond_notes') return 'یادداشت';
  if (h.entity === 'biometries') return 'بیومتری';
  return 'بازماندگی';
}
/** The value as the owner reads it elsewhere; `unit` adds «میگو» to a loss on desktop (م۶-۲). */
function amount(h: Held, unit: boolean) {
  const d = h.data;
  if (h.entity === 'mortalities')
    return d.weightKg != null ? one(d.weightKg) + (unit ? ' کیلو' : '') : faDigits(Number(d.count)) + (unit ? ' میگو' : '');
  if (h.entity === 'feedings') return d.skipReason ? 'نگه داشته شد' : one(d.feedKg) + ' کیلو';
  if (h.entity === 'water_readings')
    return d.oxygenMgL == null && d.tempC == null ? 'اندازه‌گیری نشد' : [d.oxygenMgL, d.tempC].map((v) => (v == null ? '—' : one(v))).join(' و ');
  if (h.entity === 'water_exchanges') return faDigits(Number(d.percent)) + '٪';
  if (h.entity === 'pond_notes') return String(d.body);
  if (h.entity === 'biometries') return one(d.avgWeightG) + ' گرم';
  return faDigits(Number(d.survivalPct)) + '٪';
}
const pondName = (h: Held) => pondTitle(h.pond ?? '—');
/** «۳۱ مهر ۱۷:۲۰»: these records are days old, so always with the date. */
const dated = (at: string, zone: string) =>
  new Intl.DateTimeFormat('fa-IR', { month: 'long', day: 'numeric', timeZone: zone }).format(new Date(at)) +
  ' ' +
  new Intl.DateTimeFormat('fa-IR', { hour: 'numeric', minute: '2-digit', hourCycle: 'h23', timeZone: zone }).format(new Date(at));
const reasons: Record<string, string> = {
  before_stocking: 'تاریخش پیش از ذخیره‌سازی این استخر است',
  cycle_closed: 'دورهٔ این استخر بسته شده است',
  duplicate_slot: 'برای همین استخر و همین نوبت ثبت دیگری حساب شده است',
  unknown_pond_or_cycle: 'این استخر یا دوره دیگر نیست',
  round_mismatch: 'با دور همان روز جور نیست',
  clock_ahead: 'ساعت گوشی ثبت‌کننده جلوتر از ساعت واقعی بود',
};
const people = (rows: Held[]) => [...new Set(rows.map((h) => h.name ?? 'همکار پیشین'))].join(' و ');

/** Boards م۶-۱ (phone) and م۶-۲ (desktop): approve or set aside what arrived after a revoke. */
export function ReviewQueue({ farmId, zone, wide }: { farmId: string; zone: string; wide: boolean }) {
  const { authed } = useSession();
  const [revision, setRevision] = useState(0);
  const { rows, error } = useHeld(farmId, revision);
  const [busy, setBusy] = useState<string | null>(null);
  const [confirmAll, setConfirmAll] = useState(false);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'warn'; text: string } | null>(null);
  const base = '/me/farms/' + farmId + '/review';

  async function decide(h: Held, verb: 'approve' | 'dismiss') {
    setBusy(h.opId);
    try {
      await authed(base + '/' + h.userId + '/' + h.opId + '/' + verb, { method: 'POST' });
      setNotice({
        kind: 'ok',
        text:
          kind(h) + ' ' + pondName(h) + (verb === 'approve' ? ' تأیید شد و در عددها حساب می‌شود.' : ' کنار گذاشته شد. در عددها نیست ولی در سابقه می‌ماند.'),
      });
    } catch (e) {
      const code = e instanceof ApiError && e.status === 409 ? e.code : undefined;
      setNotice({
        kind: 'warn',
        text: code
          ? kind(h) + ' ' + pondName(h) + ' حساب نشد: ' + (reasons[code] ?? 'با ثبت‌های دیگر جور نیست') + '. می‌توانید کنارش بگذارید.'
          : 'انجام نشد. اتصال را بررسی کنید و دوباره بزنید.',
      });
    }
    setBusy(null);
    setRevision((n) => n + 1);
  }
  async function approveAll() {
    setConfirmAll(false);
    setBusy('all');
    try {
      const r = await authed<{ approved: number; failed: { opId: string }[] }>(base + '/approve-all', { method: 'POST' });
      setNotice(
        r.failed.length
          ? { kind: 'warn', text: faDigits(r.approved) + ' ثبت تأیید شد. ' + faDigits(r.failed.length) + ' ثبت با ثبت‌های دیگر جور نبود و در صف ماند.' }
          : { kind: 'ok', text: faDigits(r.approved) + ' ثبت تأیید شد و در عددها حساب می‌شود.' },
      );
    } catch {
      setNotice({ kind: 'warn', text: 'انجام نشد. اتصال را بررسی کنید و دوباره بزنید.' });
    }
    setBusy(null);
    setRevision((n) => n + 1);
  }

  if (error && !rows)
    return (
      <Card>
        <AzText color="text2">صف «در انتظار بررسی» دریافت نشد.</AzText>
        <Button kind="secondary" label="دوباره" onPress={() => setRevision((n) => n + 1)} />
      </Card>
    );
  if (!rows) return <PageSkeleton label="در حال دریافت…" />;
  const why = 'این ثبت‌ها بعد از لغو دسترسی ' + people(rows) + ' رسیده‌اند و تا تأیید شما در عددها حساب نمی‌شوند.';
  const banner = notice && (
    <Banner kind={notice.kind} title={notice.text} actions={<Button kind="plain" size="sm" label="بستن" onPress={() => setNotice(null)} />} />
  );
  const ponds = [...new Set(rows.map((h) => h.pond))];
  const confirm = (
    <AlertDialog
      visible={confirmAll}
      title={
        faDigits(rows.length) + ' ثبت ' + people(rows) + ' در عددهای ' +
        (ponds.length === 1 ? pondName(rows[0]!) : faDigits(ponds.length) + ' استخر') + ' حساب شوند؟'
      }
      message="هر کدام با نام شما و زمان در سابقه همان ثبت می‌ماند."
      onDismiss={() => setConfirmAll(false)}
      actions={[
        { label: 'تأیید همه', style: 'primary', onPress: () => void approveAll() },
        { label: 'انصراف', style: 'default', onPress: () => setConfirmAll(false) },
      ]}
    />
  );
  const empty = (
    <Card>
      <AzText variant={wide ? 'dTitle3' : 'headline'}>ثبتی در انتظار بررسی نیست</AzText>
      <AzText variant={wide ? 'dBody' : 'subhead'} color="text2">
        اگر بعد از لغو دسترسی یک همکار، ثبتی از گوشی‌اش برسد، اینجا می‌آید و تا تأیید شما در عددها حساب نمی‌شود.
      </AzText>
    </Card>
  );
  const disabled = busy !== null;
  if (wide)
    return (
      <>
        <View style={{ gap: 4 }}>
          <AzText variant="dTitle1" accessibilityRole="header">در انتظار بررسی</AzText>
          {rows.length > 0 && (
            <AzText variant="subhead" color="text2">
              {faDigits(rows.length) + ' ثبت | از ' + people(rows)}
            </AzText>
          )}
        </View>
        {banner}
        {rows.length === 0 ? (
          empty
        ) : (
          <>
            <AzText variant="dBody" color="text2">{why}</AzText>
            <DeskTable
              columns={[1.5, 1, 1, 1.1, 1.1, 1.6]}
              head={['ثبت', 'استخر', 'مقدار', 'زمان وقوع', 'زمان رسیدن', '']}
              rows={rows.map((h) => ({
                key: h.opId,
                cells: [
                  kind(h),
                  pondName(h),
                  amount(h, true),
                  dated(h.occurredAt, zone),
                  dated(h.receivedAt, zone),
                  <View key="a" style={{ flexDirection: 'row', gap: 6 }}>
                    <Button kind="secondary" size="deskSm" label="تأیید" disabled={disabled} loading={busy === h.opId} onPress={() => void decide(h, 'approve')} />
                    <Button kind="secondary" size="deskSm" label="کنار گذاشتن" disabled={disabled} onPress={() => void decide(h, 'dismiss')} />
                  </View>,
                ],
              }))}
            />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Button kind="secondary" size="desk" label={'تأیید همه (' + faDigits(rows.length) + ')'} disabled={disabled} loading={busy === 'all'} onPress={() => setConfirmAll(true)} />
              <AzText variant="dFootnote" color="text3">هر تصمیم با نام شما و زمان در سابقه همان ثبت می‌ماند.</AzText>
            </View>
          </>
        )}
        {confirm}
      </>
    );
  return (
    <>
      {banner}
      {rows.length === 0 ? (
        empty
      ) : (
        <>
          <AzText variant="subhead" color="text2" style={{ paddingHorizontal: 4 }}>{why}</AzText>
          {rows.map((h) => (
            <Card key={h.opId} gap={8}>
              <AzText variant="headline">
                {(h.entity === 'mortalities' ? kind(h) + ' ' + pondName(h) : kind(h) + '، ' + pondName(h)) + ' | ' + amount(h, false)}
              </AzText>
              <AzText variant="footnote" color="text2">
                {dated(h.occurredAt, zone) + ' | رسید ' + dated(h.receivedAt, zone)}
              </AzText>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
                <Button size="sm" label="تأیید" disabled={disabled} loading={busy === h.opId} onPress={() => void decide(h, 'approve')} />
                <Button kind="secondary" size="sm" label="کنار گذاشتن" disabled={disabled} onPress={() => void decide(h, 'dismiss')} />
              </View>
            </Card>
          ))}
          <View style={{ flexGrow: 1, minHeight: 24 }} />
          <Button kind="secondary" full label={'تأیید همه (' + faDigits(rows.length) + ')'} disabled={disabled} loading={busy === 'all'} onPress={() => setConfirmAll(true)} />
        </>
      )}
      {confirm}
    </>
  );
}
