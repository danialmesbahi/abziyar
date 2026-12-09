import {
  AzText, BackButton, Button, Card, faDigits, ListGroup, ListRow, NumberField, Sheet, StatusPill, TextField, TopBar, useAz,
} from '@abziyar/ui';
import { CheckCircleIcon, CheckIcon, ClockIcon, InfoIcon, PlusCircleIcon, WarningIcon } from 'phosphor-react-native';
import { type ReactNode, useState } from 'react';
import { View } from 'react-native';
import { useSession } from '@/auth/session';
import { DeskTable } from '@/components/desk-table';
import { Window } from '@/inventory/feed-loans';
import { useRead } from '@/consultant/data';
import { change, CONFIDENCE, dayName, dm, n1, pond, reasonText, type Plan, type PlanRow, type Waiting } from './data';

/** The phone's top bar inside a page that already has its own padding (like «اشتراک آبزیار»). */
export function PhoneBar({ title, back, label }: { title: string; back?: () => void; label: string }) {
  return (
    <View style={{ marginHorizontal: -16, marginTop: -2, marginBottom: -4 }}>
      <TopBar title={title} start={back && <BackButton label={label} onPress={back} />} />
    </View>
  );
}

const finalKg = (r: PlanRow) => r.ownerKg ?? r.kg;
const perMeal = (r: PlanRow) => {
  const lo = Math.floor((finalKg(r) / r.meals) * 10) / 10, hi = Math.ceil((finalKg(r) / r.meals) * 10) / 10;
  return lo === hi ? n1(lo) : n1(lo) + ' تا ' + n1(hi);
};
const air = (r: PlanRow) => faDigits(r.aeratorFrom) + ' تا ' + faDigits(r.aeratorTo);
const basis = (r: PlanRow) => 'ثبت‌های ' + faDigits(r.basisDays) + ' روز' + (r.basisBio ? '، بیومتری ' + dm(r.basisBio) : '');
const ReasonIcon = { oxygen: WarningIcon, temp: InfoIcon, growth: CheckCircleIcon, mortality: WarningIcon } as const;

/** One pond's line on the phone list (د۱-۱). */
function rowLine(r: PlanRow) {
  if (r.ownerKg != null) return 'غذا ' + n1(r.ownerKg) + ' کیلو | تغییر ' + (r.changedBy ?? 'صاحب مزرعه') + ': ' + r.ownerReason;
  const same = Math.round((r.kg / Math.max(r.todayKg, 0.1) - 1) * 100) === 0;
  if (same && !r.extraHours) return 'مثل امروز | ' + n1(r.kg) + ' کیلو';
  return ['غذا ' + n1(r.kg) + ' کیلو، ' + change(r.kg, r.todayKg), 'اکسیژن شب دست‌کم ' + n1(r.oxygenMin),
    r.extraHours ? 'هواده از ' + faDigits(r.aeratorFrom) : null].filter(Boolean).join(' | ');
}

/**
 * د۱-۱ (phone), د۱-۳ (desktop): tomorrow's plan, ready from 19:00. The expert reads it; the owner can change a pond's
 * amount until its first meal. Ponds that are too new say what they still need (د۴-۱).
 */
export function PlanPage({ farmId, base, owner, wide, back, openForecast }: {
  farmId: string; base?: string; owner: boolean; wide: boolean; back?: () => void; openForecast?: (pondId: string) => void;
}) {
  const plan = useRead<Plan>((base ?? '/me/farms/' + farmId + '/advisor') + '/plan');
  const [open, setOpen] = useState<string | null>(null);
  const [waiting, setWaiting] = useState<Waiting | null>(null);
  const [changing, setChanging] = useState<PlanRow | null>(null);
  const p = plan.data;
  const title = !p || p.tomorrow ? 'برنامه فردا' : 'برنامه امروز';
  const row = p?.rows.find((r) => r.pondId === open) ?? null;
  const form = changing && p && (
    <ChangeForm farmId={farmId} day={p.day} row={changing} wide={wide} close={() => setChanging(null)} done={() => (setChanging(null), plan.load())} />
  );
  if (!p) return <>{!wide && <PhoneBar title={title} back={back} label="امروز" />}<AzText color="text2">{plan.error}</AzText></>;
  if (!wide && waiting) return <WaitingPage w={waiting} back={() => setWaiting(null)} />;
  // د۴-۱: when the only pond is too new, its page is the plan itself.
  if (!wide && p.tomorrow && !p.rows.length && p.waiting.length === 1) return <WaitingPage w={p.waiting[0]!} back={back} label="امروز" />;
  if (!wide && row)
    return (
      <>
        <PlanDetail row={row} day={p.day} tomorrow={p.tomorrow} back={() => setOpen(null)} owner={owner} change={() => setChanging(row)}
          forecast={openForecast && (() => openForecast(row.pondId))} />
        {form}
      </>
    );
  const total = p.rows.reduce((s, r) => s + finalKg(r), 0), today = p.rows.reduce((s, r) => s + r.todayKg, 0);
  const changed = p.rows.filter((r) => Math.round((finalKg(r) / Math.max(r.todayKg, 0.1) - 1) * 100) !== 0 || r.extraHours).length;
  const count = p.rows.length + p.waiting.length;
  const empty = !p.rows.length && (
    <AzText color="text2">{p.tomorrow ? 'هنوز برای هیچ استخری به اندازهٔ کافی ثبت نشده که پیشنهاد بدهیم.' : 'برنامه فردا ساعت ' + faDigits(p.readyAt) + ' آماده می‌شود.'}</AzText>
  );
  const waitingRows = p.waiting.map((w) => (
    <ListRow key={w.pondId} title={pond(w.label)} subtitle={'هنوز پیشنهاد ندارد | ' + faDigits(w.days) + ' از ' + faDigits(w.need) + ' روز ثبت کامل'}
      onPress={() => setWaiting(w)} />
  ));
  const note = (
    <AzText variant="footnote" color="text2">این فقط پیشنهاد است. فردا موقع ثبت هر وعده، همین مقدار از قبل نوشته شده و اگر لازم شد عوضش می‌کنید.</AzText>
  );

  if (wide) {
    const sel = row ?? p.rows[0] ?? null;
    return (
      <>
        <View style={{ gap: 4 }}>
          <AzText variant="dTitle1" accessibilityRole="header">{title}</AzText>
          <AzText variant="subhead" color="text2">{dayName(p.day) + ' | آماده در ' + faDigits(p.readyAt) + ' | تا وعده اول ' + (p.tomorrow ? 'فردا' : 'امروز') + ' قابل تغییر'}</AzText>
        </View>
        {empty || (
          <View style={{ flexDirection: 'row', gap: 20, alignItems: 'stretch' }}>
            <View style={{ flex: 2.4, gap: 10 }}>
              <DeskTable columns={[0.8, 1, 1.2, 1.1, 1, 0.7]}
                head={['استخر', 'برنامه غذای امروز، کیلو', 'غذای فردا، کیلو', 'اکسیژن شب، میلی‌گرم در لیتر', 'هواده', 'اطمینان']}
                rows={[
                  ...p.rows.map((r) => ({
                    key: r.pondId, selected: sel?.pondId === r.pondId, onPress: () => setOpen(r.pondId), label: pond(r.label),
                    cells: [
                      <AzText key="l" variant="dBody" weight={r.important ? 700 : 400}>{pond(r.label)}</AzText>,
                      n1(r.todayKg),
                      <AzText key="k" variant="dBody" weight={r.important ? 700 : 400}>
                        {n1(finalKg(r)) + (r.ownerKg != null ? ' | تغییر صاحب مزرعه' : finalKg(r) !== r.todayKg ? ' | ' + change(finalKg(r), r.todayKg) : '')}
                      </AzText>,
                      'دست‌کم ' + n1(r.oxygenMin), air(r), CONFIDENCE[r.confidence],
                    ],
                  })),
                  ...p.waiting.map((w) => ({ key: w.pondId, cells: [pond(w.label), '—', 'ثبت‌ها هنوز کم است', '—', '—', '—'], onPress: () => setWaiting(w) })),
                  ...p.idle.map((l) => ({ key: 'idle' + l, cells: [pond(l), '—', 'بدون دوره', '—', '—', '—'] })),
                ]} />
              <AzText variant="footnote" color="text2">غذا به کیلوگرم در روز.</AzText>
            </View>
            {sel && (
              <Card style={{ flex: 1 }} gap={12}>
                <AzText variant="headline" weight={700}>{pond(sel.label)}</AzText>
                <Reasons row={sel} />
                <AzText variant="footnote" color="text2">{'اطمینان ' + CONFIDENCE[sel.confidence] + ' | ' + basis(sel)}</AzText>
                {sel.ownerKg != null && <AzText variant="footnote">{'تغییر ' + (sel.changedBy ?? 'صاحب مزرعه') + ': ' + n1(sel.ownerKg) + ' کیلو، ' + sel.ownerReason + ' | پیشنهاد ' + n1(sel.kg)}</AzText>}
                <Actions row={sel} />
                <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
                  {owner && <Button size="deskSm" kind="secondary" label="تغییر برای این استخر" disabled={sel.started} onPress={() => setChanging(sel)} />}
                  {openForecast && <Button size="deskSm" kind="secondary" label="پیش‌بینی" onPress={() => openForecast(sel.pondId)} />}
                </View>
              </Card>
            )}
          </View>
        )}
        {waiting && <WaitingPage w={waiting} wide close={() => setWaiting(null)} />}
        {form}
      </>
    );
  }
  return (
    <>
      <PhoneBar title={title} back={back} label="امروز" />
      {empty || (
        <>
          <Card gap={6}>
            <AzText variant="footnote" color="text2">{dayName(p.day) + ' | مشاور هوشمند'}</AzText>
            <Line label={p.tomorrow ? 'غذای کل فردا' : 'غذای کل امروز'} value={n1(total) + ' کیلو | امروز ' + n1(today)} />
            <Line label="استخر با تغییر" value={faDigits(changed) + ' از ' + faDigits(count) + ' استخر با پیشنهاد'} />
          </Card>
          <AzText variant="footnote" color="text2">غذا: کیلو در روز | اکسیژن: میلی‌گرم در لیتر</AzText>
          <ListGroup>
            {p.rows.map((r) => (
              <ListRow key={r.pondId} title={pond(r.label)} subtitle={rowLine(r) + (r.actions.length ? ' | ' + faDigits(r.actions.length) + ' کار افزوده' : '')}
                titleEnd={r.important ? <StatusPill tone="neutral" label="تغییر مهم" icon={null} /> : undefined} onPress={() => setOpen(r.pondId)} />
            ))}
            {waitingRows}
          </ListGroup>
          {note}
        </>
      )}
      {form}
    </>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
      <AzText variant="subhead" color="text2">{label}</AzText>
      <AzText variant="subhead" weight={600}>{value}</AzText>
    </View>
  );
}

function Reasons({ row }: { row: PlanRow }) {
  const { c } = useAz();
  if (!row.reasons.length) return <AzText variant="footnote" color="text2">روند استخر عادی است؛ پیشنهاد همان رشد روزانه است.</AzText>;
  return (
    <ListGroup>
      {row.reasons.map((x, i) => {
        const t = reasonText(x), Icon = ReasonIcon[x.kind];
        return <ListRow key={i} title={t.title} subtitle={t.sub} lead={<Icon size={20} color={x.kind === 'oxygen' || x.kind === 'mortality' ? c.warn : c.accentText} />} />;
      })}
    </ListGroup>
  );
}

function Actions({ row }: { row: PlanRow }) {
  const { c } = useAz();
  if (!row.actions.length) return null;
  return (
    <ListGroup>
      {row.actions.map((a, i) => (
        <ListRow key={i} title={a.title} subtitle={'افزوده ' + (a.by ?? 'صاحب مزرعه')} lead={<PlusCircleIcon size={20} color={c.accentText} />} />
      ))}
    </ListGroup>
  );
}

function Tile({ label, value, sub }: { label: string; value: string; sub: string }) {
  const { c } = useAz();
  return (
    <View style={{ flex: 1, backgroundColor: c.fill1, borderRadius: 14, padding: 10, gap: 2 }}>
      <AzText variant="caption" color="text2">{label}</AzText>
      <AzText variant="headline" weight={700}>{value}</AzText>
      <AzText variant="caption2" color="text2">{sub}</AzText>
    </View>
  );
}

/** د۱-۲: tomorrow's numbers for one pond against today's, why, and how sure the advisor is. */
function PlanDetail({ row, day, tomorrow, back, owner, change: onChange, forecast }: {
  row: PlanRow; day: string; tomorrow: boolean; back: () => void; owner: boolean; change: () => void; forecast?: () => void;
}) {
  const kg = finalKg(row);
  return (
    <>
      <PhoneBar title={pond(row.label) + '، ' + (tomorrow ? 'فردا' : 'امروز')} back={back} label={tomorrow ? 'برنامه فردا' : 'برنامه امروز'} />
      <Card gap={8}>
        <AzText variant="footnote" color="text2">{tomorrow ? 'غذای روزانه فردا' : 'غذای روزانه امروز'}</AzText>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
          <AzText variant="numMetric">{n1(kg)}</AzText>
          <AzText variant="footnote" color="text2">کیلو</AzText>
        </View>
        <AzText variant="footnote" color="text2">
          {(row.ownerKg != null ? 'تغییر ' + (row.changedBy ?? 'صاحب مزرعه') + ': ' + row.ownerReason + ' | پیشنهاد مشاور هوشمند ' + n1(row.kg) + ' | '
            : change(kg, row.todayKg) + (kg !== row.todayKg ? ' از' : '') + ' ') + 'برنامه امروز، ' + n1(row.todayKg) + ' کیلو'}
        </AzText>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Tile label="هر وعده" value={perMeal(row)} sub={'کیلو، ' + faDigits(row.meals) + ' وعده'} />
          <Tile label="اکسیژن شب" value={n1(row.oxygenMin)} sub="دست‌کم، میلی‌گرم در لیتر" />
          <Tile label="هواده" value={faDigits(row.aeratorFrom)} sub={'تا ' + faDigits(row.aeratorTo) + (row.extraHours ? ' | ' + faDigits(row.extraHours) + ' ساعت بیشتر' : '')} />
        </View>
      </Card>
      <AzText variant="footnote" color="text2" weight={600}>چرا</AzText>
      <Reasons row={row} />
      <Card gap={4}>
        <AzText variant="headline" weight={700}>{'اطمینان: ' + CONFIDENCE[row.confidence]}</AzText>
        <AzText variant="footnote" color="text2">{'بر پایه ' + basis(row)}</AzText>
      </Card>
      <Actions row={row} />
      {owner && !row.started && <Button full kind="secondary" label="تغییر برای این استخر" onPress={onChange} />}
      {forecast && <Button full kind="secondary" label={'پیش‌بینی ۱۰ روز ' + pond(row.label)} onPress={forecast} />}
    </>
  );
}

/** د۱-۴: the owner's amount for one pond, with a reason the expert reads beside the advisor's suggestion. */
function ChangeForm({ farmId, day, row, wide, close, done }: { farmId: string; day: string; row: PlanRow; wide: boolean; close: () => void; done: () => void }) {
  const { authed } = useSession();
  const [text, setText] = useState(row.ownerKg != null ? n1(row.ownerKg) : '');
  const [kg, setKg] = useState<number | null>(row.ownerKg);
  const [reason, setReason] = useState(row.ownerReason ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const ok = kg != null && kg >= 0 && kg <= 5000 && !!reason.trim();
  const save = async () => {
    setBusy(true);
    setError('');
    try {
      await authed('/me/farms/' + farmId + '/advisor/plan/' + row.pondId, { method: 'POST', body: { day, kg, reason: reason.trim() } });
      done();
    } catch {
      setError('ذخیره نشد. اگر وعده اول این استخر ثبت شده باشد، برنامه‌اش دیگر عوض نمی‌شود.');
      setBusy(false);
    }
  };
  const fields: ReactNode = (
    <>
      <NumberField label="غذای روزانه" labelNote="کیلوگرم" value={text} decimals={1} autoFocus
        onChangeValue={(t, v) => (setText(t), setKg(t.trim() ? v : null))}
        helper={'پیشنهاد مشاور هوشمند: ' + n1(row.kg) + '    امروز: ' + n1(row.todayKg)} />
      <TextField label="دلیل" value={reason} onChangeText={setReason} maxLength={250} placeholder="مثلاً برداشت جزئی پنجشنبه" />
      <AzText variant="footnote" color="text2">کارشناس مقدار شما را با نام شما می‌بیند. پیشنهاد مشاور هوشمند هم کنارش می‌ماند.</AzText>
      {!!error && <AzText variant="footnote" color="crit">{error}</AzText>}
    </>
  );
  const label = 'ثبت ' + (kg != null ? n1(kg) + ' کیلو ' : '') + 'برای فردا';
  const title = pond(row.label) + '، فردا';
  if (wide)
    return (
      <Window title={title} close={close} keepOpen={!!text || !!reason}
        actions={<>
          <Button size="desk" label={label} loading={busy} disabled={!ok || busy} onPress={() => void save()} />
          <Button size="desk" kind="secondary" label="انصراف" onPress={close} />
        </>}>
        {fields}
      </Window>
    );
  return (
    <Sheet visible title={title} onClose={close} cancelLabel="انصراف" keepOpen={!!text || !!reason}>
      {fields}
      <View style={{ flexGrow: 1 }} />
      <Button full size="lg" label={label} loading={busy} disabled={!ok || busy} onPress={() => void save()} />
    </Sheet>
  );
}

/** د۴-۱: why a new pond has no suggestion yet, what it still needs, and what stands in for it meanwhile. */
export function WaitingPage({ w, back, label = 'برنامه فردا', wide, close }: { w: Waiting; back?: () => void; label?: string; wide?: boolean; close?: () => void }) {
  const { c } = useAz();
  const mark = (done: boolean) => (done ? <CheckIcon size={22} color={c.accentText} /> : <ClockIcon size={22} color={c.accentText} />);
  const body = (
    <>
      {!wide && (
        <Card gap={6}>
          <AzText variant="headline" weight={700}>{pond(w.label) + ' هنوز پیشنهاد ندارد'}</AzText>
          <AzText variant="subhead" color="text2">مشاور هوشمند برای استخری که تازه شروع شده، اول باید چند روز داده ببیند.</AzText>
        </Card>
      )}
      {wide && <AzText variant="subhead" color="text2">مشاور هوشمند برای استخری که تازه شروع شده، اول باید چند روز داده ببیند.</AzText>}
      <ListGroup>
        <ListRow title="دوره باز" value={w.stockedOn ? 'شروع ' + dm(w.stockedOn) : undefined} lead={mark(true)} />
        <ListRow title={'۷ روز اکسیژن و غذای کامل'} value={faDigits(w.days) + ' از ' + faDigits(w.need)} lead={mark(w.days >= w.need)} />
        <ListRow title="یک بیومتری" value={w.bio ? 'ثبت شد' : 'هنوز نه'} lead={mark(w.bio)} />
      </ListGroup>
      <AzText variant="footnote" color="text2">تا آن وقت، مقدار پیش‌فرض هر وعده همان مقدار دیروز است و کارشناس خودش عدد را تأیید می‌کند.</AzText>
    </>
  );
  if (wide)
    return (
      <Window title={pond(w.label) + ' هنوز پیشنهاد ندارد'} close={close!} actions={<Button size="desk" label="باشه" onPress={close!} />}>
        {body}
      </Window>
    );
  return (
    <>
      <PhoneBar title="برنامه فردا" back={back} label={label} />
      {body}
    </>
  );
}
