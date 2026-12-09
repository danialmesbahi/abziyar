import { AzText, BackButton, Button, Card, faDigits, formatNumber, GlassButton, ListGroup, ListRow, NumberField, parseNumber, Sheet, TextField, TopBar, useAz, EmptyState, MagnifyingGlassIcon } from '@abziyar/ui';
import { PlusIcon } from '@abziyar/ui';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Linking, View } from 'react-native';
import { DeskTable } from '@/components/desk-table';
import { DeskHead, Page, useFrame } from '@/consultant/ui';
import { PhoneBar } from '@/advisor/plan';
import { read, write } from '@/morning/storage';
import { ago, clock, money, phone, useRead, useSend, type Customer } from './data';
import { Filters, StepPills, Strong } from './ui';

type Filter = 'all' | 'setup' | 'debtor';
const FILTERS: { key: Filter; label: string }[] = [{ key: 'all', label: 'همه' }, { key: 'setup', label: 'در حال راه‌اندازی' }, { key: 'debtor', label: 'بدهکار' }];
const place = (c: Customer) => [c.province, c.county].filter(Boolean).join('، ');
/** «نشانه مشکل» (ت۱-۱ note 2): a customer whose farms sent nothing for two days or more. */
const quiet = (c: Customer) => !!c.lastRecordAt && Date.now() - Date.parse(c.lastRecordAt) > 2 * 86_400_000;

/** ت۱-۱ (desktop) and ت۱-۴ (phone): the customers, a search over name, mobile or city, and the support filters. */
export function CustomersPage() {
  const { wide } = useFrame();
  const r = useRead<Customer[]>('/admin/customers');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [creating, setCreating] = useState(false);
  const [opened, setOpened] = useState<Customer | null>(null);
  const all = r.data ?? [];
  const q = search.trim().replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
  const shown = all.filter((c) => (filter === 'setup' ? c.setup : filter === 'debtor' ? c.debtor : true)
    && (!q || [c.name, c.owner ?? '', c.mobile.replace('+98', '0'), c.province ?? '', c.county ?? ''].some((x) => x.includes(q))));
  if (creating) return <NewCustomer close={() => setCreating(false)} done={() => (setCreating(false), r.load())} />;
  if (opened && !wide) return <CustomerPhone c={opened} back={() => setOpened(null)} />;
  const sub = faDigits(all.length) + ' مشتری | ' + faDigits(all.reduce((s, c) => s + c.open, 0)) + ' استخر فعال';
  const status = (c: Customer) => (c.setup ? (wide ? 'در حال راه‌اندازی' : 'راه‌اندازی') : 'فعال');
  const ponds = (c: Customer) => faDigits(c.open) + ' از ' + faDigits(c.ponds);
  return (
    <Page>
      {wide ? <DeskHead title="مشتری‌ها" sub={sub} end={<Button size="desk" label="مشتری تازه" onPress={() => setCreating(true)} />} />
        : (
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
            <View style={{ flex: 1, gap: 2 }}>
              <AzText variant="largeTitle" accessibilityRole="header">مشتری‌ها</AzText>
              <AzText variant="subhead" color="text2">{sub}</AzText>
            </View>
            <Button size="sm" label="مشتری تازه" onPress={() => setCreating(true)} />
          </View>
        )}
      <Filters search={search} setSearch={setSearch} placeholder="نام، موبایل یا شهر" deskPlaceholder="جست‌وجوی نام، موبایل یا شهر"
        items={FILTERS} value={filter} onChange={setFilter} />
      {!!r.error && <AzText color="crit">{r.error}</AzText>}
      {wide ? (
        <DeskTable columns={[1.6, 1.8, 0.7, 0.9, 1.1, 1]} head={['مشتری', 'استان و شهرستان', 'مزرعه', 'استخر فعال', 'وضعیت', 'آخرین ثبت']}
          rows={shown.map((c) => ({
            key: c.id,
            cells: [c.name, place(c), faDigits(c.farms.length), ponds(c), status(c), c.lastRecordAt ? (quiet(c) ? <Strong key="q">{ago(c.lastRecordAt)}</Strong> : ago(c.lastRecordAt)) : '—'],
          }))} />
      ) : shown.length ? (
        <ListGroup>
          {shown.map((c) => (
            <ListRow key={c.id} title={c.name} strong={quiet(c)} chevron value={status(c)} onPress={() => setOpened(c)}
              subtitle={[place(c), ponds(c) + (c.setup ? '' : ' استخر'), c.lastRecordAt && 'آخرین ثبت ' + (ago(c.lastRecordAt).endsWith('امروز') ? clock(c.lastRecordAt) : ago(c.lastRecordAt))].filter(Boolean).join(' | ')} />
          ))}
        </ListGroup>
      ) : r.data ? <EmptyState icon={MagnifyingGlassIcon} title="مشتری‌ای با این جست‌وجو نیست">نام یا شمارهٔ دیگری را جست‌وجو کنید.</EmptyState> : null}
    </Page>
  );
}

/** ت۱-۴ note 2: a customer on the phone opens its summary, a call to the owner and its farms. */
function CustomerPhone({ c, back }: { c: Customer; back: () => void }) {
  return (
    <Page>
      <PhoneBar title={c.name} back={back} label="مشتری‌ها" />
      <ListGroup>
        <ListRow title="مالک" value={(c.owner ?? c.name)} />
        <ListRow title="موبایل" value={phone(c.mobile)} chevron onPress={() => void Linking.openURL('tel:' + c.mobile.replace('+98', '0'))} />
        <ListRow title="استان و شهرستان" value={place(c) || '—'} />
        <ListRow title="آخرین ثبت" value={c.lastRecordAt ? ago(c.lastRecordAt) : '—'} />
      </ListGroup>
      <ListGroup>
        {c.farms.map((f) => <ListRow key={f.id} title={f.name} subtitle={faDigits(f.open) + ' از ' + faDigits(f.ponds) + ' استخر فعال'} />)}
      </ListGroup>
    </Page>
  );
}

type Pond = { label: string; area: string; depth: string; order: string };
type Draft = { owner: string; mobile: string; farm: string; province: string; county: string; ponds: Pond[]; savedAt: string | null };
const EMPTY: Draft = { owner: '', mobile: '', farm: '', province: '', county: '', ponds: [], savedAt: null };
const STEPS = ['حساب', 'مزرعه', 'استخرها', 'دعوت'];
const KEY = 'admin-new-customer';
const digits = (s: string) => s.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[^\d]/g, '');
const num = (s: string) => parseNumber(s) ?? NaN;
const e164 = (m: string) => { const d = digits(m); return /^09\d{9}$/.test(d) ? '+98' + d.slice(1) : null; };
const area = (s: string) => faDigits(formatNumber(num(s)));
const depth = (s: string) => faDigits(formatNumber(num(s), { decimals: 1 })).replace('.', '٫');

/**
 * ت۱-۲, ت۱-۳ (desktop) and ت۱-۵ (phone): a new customer in four steps, account, farm, ponds and the invitation. What is
 * typed stays on this device as a draft, so going back or closing the page loses nothing.
 */
function NewCustomer({ close, done }: { close: () => void; done: () => void }) {
  const { wide } = useFrame();
  const { c } = useAz();
  const [d, setD] = useState<Draft>(EMPTY);
  const [step, setStep] = useState(0);
  const [edit, setEdit] = useState<number | null>(null);
  const [many, setMany] = useState(false);
  const [error, setError] = useState('');
  const loaded = useRef(false);
  const { send, busy } = useSend();
  useEffect(() => void read<Draft>(KEY).then((x) => (x && setD({ ...EMPTY, ...x }), (loaded.current = true))), []);
  useEffect(() => { if (loaded.current) void write(KEY, d); }, [d]);
  const set = (p: Partial<Draft>) => setD((x) => ({ ...x, ...p, savedAt: new Date().toISOString() }));
  const setPond = (i: number, p: Partial<Pond>) => set({ ponds: d.ponds.map((x, n) => (n === i ? { ...x, ...p } : x)) });
  const addPonds = (count: number, a: string, dp = '') =>
    set({ ponds: [...d.ponds, ...Array.from({ length: count }, (_, k) => ({ label: String(d.ponds.length + k + 1), area: a, depth: dp, order: String(d.ponds.length + k + 1) }))] });
  const total = d.ponds.reduce((s, p) => s + (num(p.area) || 0), 0);
  const okAccount = d.owner.trim().length >= 2 && !!e164(d.mobile);
  const okFarm = d.farm.trim().length >= 2 && d.province.trim().length >= 2 && d.county.trim().length >= 2;
  const okPonds = d.ponds.length > 0 && d.ponds.every((p) => num(p.area) > 0 && (!p.depth || num(p.depth) > 0) && num(p.order) > 0);
  const ok = [okAccount, okFarm, okPonds, true][step];
  const sms = (d.owner.trim() || 'مالک') + ' عزیز، ' + (d.farm.trim() || 'مزرعه') + ' در آبزیار آماده است. ورود: abziyar.ir';
  const place = d.province.trim() + '، ' + d.county.trim();
  async function create(withSms: boolean) {
    setError('');
    try {
      await send('/admin/customers', {
        owner: d.owner.trim(), mobile: e164(d.mobile), farm: d.farm.trim(), province: d.province.trim(), county: d.county.trim(), sms: withSms,
        ponds: d.ponds.map((p) => ({ label: p.label, area: num(p.area), depth: p.depth ? num(p.depth) : null, order: num(p.order) })),
      });
      await write(KEY, null);
      done();
    } catch {
      setError('مشتری ساخته نشد. شماره یا نام استخرها را بررسی کنید و دوباره بفرستید.');
    }
  }
  const cancel = () => void write(KEY, null).then(close);

  const account = (
    <Card gap={14}>
      <TextField desk={wide} label="نام مالک" value={d.owner} onChangeText={(owner) => set({ owner })} />
      <TextField desk={wide} label="موبایل مالک" value={d.mobile} onChangeText={(mobile) => set({ mobile })} keyboardType="phone-pad" ltr
        error={d.mobile && !e164(d.mobile) ? 'شماره موبایل ۱۱ رقمی با ۰۹ شروع می‌شود.' : undefined} />
    </Card>
  );
  const farm = (
    <Card gap={14}>
      <TextField desk={wide} label="نام مزرعه" value={d.farm} onChangeText={(farm) => set({ farm })} />
      <TextField desk={wide} label="استان" value={d.province} onChangeText={(province) => set({ province })} />
      <TextField desk={wide} label="شهرستان" value={d.county} onChangeText={(county) => set({ county })} />
    </Card>
  );
  const pondsDesk = (
    <>
      <DeskTable columns={[1, 1, 1, 1]} head={['استخر', 'مساحت (متر مربع)', 'عمق (متر)', 'ترتیب بازدید']}
        rows={d.ponds.map((p, i) => ({
          key: String(i),
          cells: [
            'استخر ' + faDigits(p.label),
            <NumberField big={false} key="a" desk grouped decimals={0} value={p.area} onChangeValue={(v) => setPond(i, { area: v })} />,
            <NumberField big={false} key="d" desk value={p.depth} onChangeValue={(v) => setPond(i, { depth: v })} decimals={1} />,
            faDigits(p.order),
          ],
        }))} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Button size="desk" kind="secondary" icon={PlusIcon} label="افزودن استخر" onPress={() => addPonds(1, '')} />
        <AzText variant="footnote" color="text2" onPress={() => setMany(true)}>یا چند استخر هم‌اندازه با هم، مثلاً ۶ استخر ۵٬۰۰۰ متری</AzText>
      </View>
    </>
  );
  const pondsPhone = (
    <>
      {d.ponds.length ? (
        <ListGroup>
          {d.ponds.map((p, i) => (
            <ListRow key={i} title={'استخر ' + faDigits(p.label)} chevron value={'ترتیب ' + faDigits(p.order)} onPress={() => setEdit(i)}
              subtitle={(p.area ? area(p.area) + ' متر مربع' : 'مساحت ندارد') + ' | ' + (p.depth ? depth(p.depth) + ' متر' : 'عمق ندارد')} />
          ))}
        </ListGroup>
      ) : null}
      <Button full kind="secondary" icon={PlusIcon} label="افزودن استخر" onPress={() => (addPonds(1, ''), setEdit(d.ponds.length))} />
      <Button full kind="plain" label="افزودن چند استخر هم‌اندازه" onPress={() => setMany(true)} />
    </>
  );
  const invite = (
    <View style={{ flexDirection: wide ? 'row' : 'column', gap: 24, alignItems: 'stretch' }}>
      <Card gap={12} style={wide ? { flex: 1 } : undefined}>
        <AzText variant="headline" weight={700}>خلاصه</AzText>
        {[['مالک', d.owner.trim() + ' | ' + (e164(d.mobile) ? phone(e164(d.mobile)!) : '')], ['مزرعه', d.farm.trim() + ' | ' + place],
          ['استخرها', faDigits(d.ponds.length) + ' | ' + money(total) + ' متر مربع']].map(([k, v]) => (
          <View key={k} style={{ flexDirection: 'row', gap: 16 }}>
            <AzText variant="dBody" color="text2" style={{ width: wide ? 300 : 70 }}>{k}</AzText>
            <AzText variant="dBody" style={{ flex: 1 }}>{v}</AzText>
          </View>
        ))}
      </Card>
      <Card gap={12} style={wide ? { flex: 1 } : undefined}>
        <AzText variant="headline" weight={700}>پیش‌نمایش پیامک</AzText>
        <View style={{ alignSelf: 'flex-start', maxWidth: 420, backgroundColor: c.fill1, borderRadius: 18, paddingVertical: 10, paddingHorizontal: 16 }}>
          <AzText variant="dBody">{sms}</AzText>
        </View>
      </Card>
    </View>
  );
  const body = [account, farm, wide ? pondsDesk : pondsPhone, invite][step];
  const nextLabel = step === 2 ? 'بعدی: دعوت' : 'بعدی: ' + STEPS[step + 1];
  const sheets = (
    <>
      {edit != null && d.ponds[edit] && (
        <Sheet visible title={'استخر ' + faDigits(d.ponds[edit]!.label)} onClose={() => setEdit(null)} doneLabel="تمام" onDone={() => setEdit(null)}>
          <NumberField big={false} label="مساحت (متر مربع)" grouped decimals={0} value={d.ponds[edit]!.area} onChangeValue={(v) => setPond(edit, { area: v })} />
          <NumberField big={false} label="عمق (متر)" labelNote="اختیاری" decimals={1} value={d.ponds[edit]!.depth} onChangeValue={(v) => setPond(edit, { depth: v })} />
          <NumberField big={false} label="ترتیب بازدید" decimals={0} value={d.ponds[edit]!.order} onChangeValue={(v) => setPond(edit, { order: v })} />
          <Button full kind="destructive" label="حذف این استخر" onPress={() => (set({ ponds: d.ponds.filter((_, n) => n !== edit) }), setEdit(null))} />
        </Sheet>
      )}
      {many && <ManySheet close={() => setMany(false)} add={(n, a) => (addPonds(n, a), setMany(false))} />}
    </>
  );
  if (wide)
    return (
      <Page>
        <DeskHead title={'مشتری تازه' + (d.owner.trim() ? ': ' + d.owner.trim() : '')}
          sub={step === 3 ? 'گام آخر' + (d.savedAt ? ' | پیش‌نویس ذخیره شد ' + clock(d.savedAt) : '') : step === 2 && okFarm ? d.farm.trim() + ' | ' + place : 'گام ' + faDigits(step + 1) + ' از ۴'} />
        <StepPills steps={STEPS} at={step} />
        {body}
        {!!error && <AzText color="crit">{error}</AzText>}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          {step === 3 ? (
            <>
              <Button size="desk" label="ساختن مشتری و فرستادن پیامک" loading={busy} onPress={() => void create(true)} />
              <Button size="desk" kind="secondary" label="ساختن بدون پیامک" disabled={busy} onPress={() => void create(false)} />
              <Button size="desk" kind="plain" label="قبلی: استخرها" onPress={() => setStep(2)} />
            </>
          ) : (
            <>
              <Button size="desk" label={nextLabel} disabled={!ok} onPress={() => setStep(step + 1)} />
              <Button size="desk" kind="secondary" label={step ? 'قبلی' : 'انصراف'} onPress={() => (step ? setStep(step - 1) : cancel())} />
            </>
          )}
        </View>
        {sheets}
      </Page>
    );
  return (
    <Page
      footer={step === 3 ? (
        <View style={{ gap: 8 }}>
          {!!error && <AzText variant="footnote" color="crit" align="center">{error}</AzText>}
          <Button full size="lg" label="ساختن مشتری و فرستادن پیامک" loading={busy} onPress={() => void create(true)} />
          <Button full size="lg" kind="plain" label="ساختن بدون پیامک" disabled={busy} onPress={() => void create(false)} />
        </View>
      ) : <Button full size="lg" label={nextLabel} disabled={!ok} onPress={() => setStep(step + 1)} />}>
      <TopBar title={STEPS[step]}
        start={step ? <BackButton label={STEPS[step - 1]!} onPress={() => setStep(step - 1)} /> : undefined}
        end={<GlassButton label="انصراف" showLabel onPress={cancel} />} />
      <View style={{ gap: 8 }}>
        <AzText variant="footnote" color="text2">{'گام ' + faDigits(step + 1) + ' از ۴ | ' + STEPS.join('، ')}</AzText>
        <View style={{ height: 4, borderRadius: 2, backgroundColor: c.fill2 }}>
          <View style={{ width: `${((step + 1) / 4) * 100}%`, height: 4, borderRadius: 2, backgroundColor: c.primary }} />
        </View>
      </View>
      {body}
      {sheets}
    </Page>
  );
}

/** ت۱-۵ note 3: «تعداد» and «مساحت هر کدام» for ponds of one size. */
function ManySheet({ close, add }: { close: () => void; add: (n: number, area: string) => void }) {
  const [n, setN] = useState('');
  const [a, setA] = useState('');
  const ok = useMemo(() => num(n) >= 1 && num(n) <= 100 && num(a) > 0, [n, a]);
  return (
    <Sheet visible title="چند استخر هم‌اندازه" onClose={close}>
      <NumberField big={false} label="تعداد" decimals={0} value={n} onChangeValue={setN} />
      <NumberField big={false} label="مساحت هر کدام (متر مربع)" grouped decimals={0} value={a} onChangeValue={setA} />
      <Button full size="lg" label="افزودن" disabled={!ok} onPress={() => add(num(n), a)} />
    </Sheet>
  );
}
