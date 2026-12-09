import { useCallback, useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { PlusIcon } from '@abziyar/ui';
import {
  AlertDialog,
  AzText,
  BackButton,
  Button,
  ChoiceList,
  faDigits,
  formatNumber,
  InlineWarning,
  ListGroup,
  ListRow,
  MotionModal,
  NumberField,
  parseNumber,
  SectionHeader,
  Sheet,
  TopBar,
  useAz,
} from '@abziyar/ui';
import { useSession } from '@/auth/session';
import { ApiError } from '@/utils/api';
import { pondTitle } from './model';

/** Boards ک۱۱-۱ to ک۱۱-۳: the farm's alert thresholds and the ponds that keep their own. */
type Field = 'oxygen' | 'mortality';
type Data = {
  oxygen: number | null;
  mortality: number | null;
  ponds: { id: string; label: string; oxygen: number | null; mortality: number | null }[];
  changes: { pondId: string | null; field: Field; by: string | null; at: string }[];
  last: { by: string | null; at: string } | null;
};
const SUGGESTED_OXYGEN = 4;
const names = { oxygen: 'کمینه اکسیژن', mortality: 'بیشینه تلفات روزانه' } as const;
const units = { oxygen: 'میلی‌گرم در لیتر', mortality: 'کیلوگرم' } as const;
const show = (field: Field, v: number) => (field === 'oxygen' ? formatNumber(v, { decimals: 1 }) : formatNumber(v));
const valid = (field: Field, v: number) =>
  field === 'oxygen' ? v >= 2 && v <= 8 : Number.isInteger(v) && v >= 1 && v <= 100_000;
const range = (field: Field) => (field === 'oxygen' ? 'مجاز ۲ تا ۸' : 'عدد درست، از ۱');
const shortDate = (at: string, timeZone?: string) =>
  new Intl.DateTimeFormat('fa-IR', { day: 'numeric', month: 'long', timeZone }).format(new Date(at));
const pondName = (label: string) => pondTitle(label);

function useThresholds(farm: string) {
  const { authed, peek } = useSession();
  // Back on «تنظیم مزرعه», the last thresholds show at once while they refresh.
  const [data, setData] = useState<Data | null>(() => peek<Data>('/me/farms/' + farm + '/thresholds'));
  const [error, setError] = useState('');
  const load = useCallback(() => {
    void authed<Data>('/me/farms/' + farm + '/thresholds')
      .then((d) => { setData(d); setError(''); })
      .catch(() => setError('آستانه‌ها خوانده نشد. اتصال را بررسی کنید.'));
  }, [authed, farm]);
  useEffect(load, [load]);
  const save = useCallback(
    async (pondId: string | null, field: Field, value: number | null) => {
      await authed('/me/farms/' + farm + '/thresholds', { method: 'PUT', body: { pondId, field, value } });
    },
    [authed, farm],
  );
  return { data, error, load, save };
}
const failure = (e: unknown) =>
  e instanceof ApiError && e.code === 'out_of_range'
    ? 'این عدد بیرون از بازه مجاز است.'
    : e instanceof ApiError && e.status === 403
      ? 'تغییر آستانه برای این حساب مجاز نیست.'
      : 'ذخیره ممکن نشد. اتصال را بررسی کنید و دوباره بزنید.';

export function Thresholds({ farm, farmName, wide, timeZone, back, onSaved }: {
  farm: string; farmName: string; wide: boolean; timeZone: string; back: () => void; onSaved: () => void;
}) {
  const t = useThresholds(farm);
  const session = useSession();
  // Only the owner removes a threshold (Mahdi, 2026-12-09); the server refuses it for anyone else too.
  const owner = session.status === 'signedIn' && session.me?.farms.find((f) => f.id === farm)?.role === 'owner';
  if (!t.data)
    return (
      <>
        {!wide && <PhoneTop back={back} />}
        {wide && <DeskTop farmName={farmName} count={null} />}
        {t.error ? <InlineWarning retry={t.load}>{t.error}</InlineWarning> : <AzText variant="subhead" color="text2">در حال خواندن…</AzText>}
      </>
    );
  const props = { owner, data: t.data, save: t.save, reload: () => { t.load(); onSaved(); }, timeZone };
  return wide ? <DeskThresholds {...props} farmName={farmName} /> : <PhoneThresholds {...props} back={back} />;
}

function PhoneTop({ back }: { back: () => void }) {
  return (
    <View style={{ marginHorizontal: -16, marginTop: -2, marginBottom: -8 }}>
      <TopBar title="آستانه هشدار" start={<BackButton label="بیشتر" onPress={back} />} />
    </View>
  );
}
function DeskTop({ farmName, count }: { farmName: string; count: number | null }) {
  return (
    <View style={{ gap: 4 }}>
      <AzText variant="dTitle1" accessibilityRole="header">آستانه هشدار</AzText>
      <AzText variant="subhead" color="text2" style={{ fontSize: 14, lineHeight: 24 }}>
        {farmName + (count != null ? ' | ' + faDigits(count) + ' استخر' : '')}
      </AzText>
    </View>
  );
}

type Props = { owner: boolean; data: Data; save: (p: string | null, f: Field, v: number | null) => Promise<void>; reload: () => void; timeZone: string };
type Edit = { kind: 'field'; pond: string | null; field: Field } | { kind: 'pond'; pond: string } | { kind: 'add' } | null;

/** The note under the field: whom the value reaches. */
function reach(data: Data, pond: string | null, field: Field) {
  if (pond) {
    const p = data.ponds.find((x) => x.id === pond)!;
    const farm = data[field];
    return 'فقط روی ' + pondName(p.label) + ' اثر دارد.' + (farm != null ? ' خالی بگذارید تا آستانه مزرعه (' + show(field, farm) + ') بگیرد.' : '');
  }
  const own = data.ponds.filter((p) => p[field] != null);
  if (!own.length) return 'برای همه ' + faDigits(data.ponds.length) + ' استخر.';
  const list = own.map((p) => pondName(p.label)).join('، ');
  return 'برای ' + faDigits(data.ponds.length - own.length) + ' استخر، جز ' + list + '. ' + list + (own.length > 1 ? ' آستانه جدا دارند.' : ' آستانه جدا دارد.');
}

/** Mahdi, 2026-12-09: an owner can remove a threshold set before; it asks first. */
type Removal = { pond: string | null; fields: Field[]; label: string } | null;
function RemoveDialog({ ask, onCancel, onConfirm }: { ask: Removal; onCancel: () => void; onConfirm: () => void }) {
  return (
    <AlertDialog
      visible={!!ask}
      title={ask ? ask.label + ' حذف شود؟' : ''}
      message={ask?.pond ? 'این استخر دوباره آستانه مزرعه را می‌گیرد.' : 'برای این مورد دیگر هشدار داده نمی‌شود، مگر در استخرهایی که آستانه جدا دارند.'}
      onDismiss={onCancel}
      actions={[
        { label: 'برگشت', onPress: onCancel },
        { label: 'حذف', style: 'destructivePrimary', onPress: onConfirm },
      ]}
    />
  );
}

function PhoneThresholds({ owner, data, save, reload, timeZone, back }: Props & { back: () => void }) {
  const [edit, setEdit] = useState<Edit>(null);
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [ask, setAsk] = useState<Removal>(null);
  const own = data.ponds.filter((p) => p.oxygen != null || p.mortality != null);
  async function remove(r: NonNullable<Removal>) {
    setAsk(null);
    setBusy(true);
    setError('');
    try {
      for (const f of r.fields) await save(r.pond, f, null);
      setEdit(null);
      reload();
    } catch (e) {
      setError(failure(e));
    } finally {
      setBusy(false);
    }
  }
  const openField = (pond: string | null, field: Field) => {
    const current = pond ? data.ponds.find((p) => p.id === pond)?.[field] : data[field];
    setValue(current != null ? show(field, current) : '');
    setError('');
    setEdit({ kind: 'field', pond, field });
  };
  async function commit(pond: string | null, field: Field, v: number | null) {
    setBusy(true);
    setError('');
    try {
      await save(pond, field, v);
      setEdit(null);
      reload();
    } catch (e) {
      setError(failure(e));
    } finally {
      setBusy(false);
    }
  }
  const field = edit?.kind === 'field' ? edit.field : 'oxygen';
  const parsed = parseNumber(value);
  const ok = edit?.kind === 'field' && (value.trim() ? valid(field, parsed) : owner && !!edit.pond);
  const editedPond = edit && edit.kind !== 'add' ? data.ponds.find((p) => p.id === edit.pond) : undefined;
  const last = data.last && 'آخرین تغییر: ' + (data.last.by ?? 'نامشخص') + '، ' + shortDate(data.last.at, timeZone);
  return (
    <>
      <PhoneTop back={back} />
      <SectionHeader title="همه استخرها" />
      <ListGroup>
        {(['oxygen', 'mortality'] as const).map((f) => (
          <ListRow key={f} title={names[f]} value={data[f] != null ? show(f, data[f]!) + ' ' + units[f] : 'تعیین نشده'} onPress={() => openField(null, f)} />
        ))}
      </ListGroup>
      <SectionHeader title="استخرهای جدا" />
      <ListGroup>
        {own.map((p) => (
          <ListRow key={p.id} title={pondName(p.label)} value="جدا" onPress={() => setEdit({ kind: 'pond', pond: p.id })}
            subtitle={(['oxygen', 'mortality'] as const).filter((f) => p[f] != null).map((f) => (f === 'oxygen' ? 'کمینه اکسیژن ' : 'بیشینه تلفات ') + show(f, p[f]!)).join(' | ')} />
        ))}
        {own.length < data.ponds.length && <ListRow title="افزودن استخر" icon={PlusIcon} chevron={false} onPress={() => setEdit({ kind: 'add' })} />}
      </ListGroup>
      {last && <AzText variant="footnote" color="text2">{last}</AzText>}
      <Sheet visible={edit?.kind === 'field'} onClose={() => !busy && setEdit(null)} cancelLabel="انصراف" keepOpen={busy}
        title={names[field]} subtitle={editedPond ? pondName(editedPond.label) : undefined}>
        <View style={{ gap: 14 }}>
          <NumberField label={field === 'oxygen' ? 'هشدار زیر' : 'هشدار بالای'} labelNote={units[field]} value={value} onChangeValue={setValue}
            decimals={field === 'oxygen' ? 1 : 0} big={false} autoFocus
            placeholder={editedPond && data[field] != null ? 'از مزرعه، ' + show(field, data[field]!) : undefined}
            helper={field === 'oxygen' ? ['پیشنهاد عمومی ' + show('oxygen', SUGGESTED_OXYGEN), range(field)] : range(field)}
            error={value.trim() && !valid(field, parsed) ? 'این عدد بیرون از بازه مجاز است.' : undefined} />
          {edit?.kind === 'field' && <AzText variant="footnote" color="text2">{reach(data, edit.pond, field)}</AzText>}
          {!!error && <InlineWarning>{error}</InlineWarning>}
          <Button full size="lg" label="ذخیره" disabled={!ok || busy} loading={busy}
            onPress={() => edit?.kind === 'field' && void commit(edit.pond, field, value.trim() ? parsed : null)} />
          {owner && edit?.kind === 'field' && (edit.pond ? editedPond?.[field] : data[field]) != null && (
            <Button full kind="destructive" label="حذف این آستانه" disabled={busy}
              onPress={() => setAsk({ pond: edit.pond, fields: [field], label: 'آستانه ' + names[field] })} />
          )}
        </View>
      </Sheet>
      <Sheet visible={edit?.kind === 'pond'} onClose={() => !busy && setEdit(null)} cancelLabel="بستن" title={editedPond ? pondName(editedPond.label) : ''}>
        <View style={{ gap: 14 }}>
          {editedPond && (
            <ListGroup>
              {(['oxygen', 'mortality'] as const).map((f) => (
                <ListRow key={f} title={names[f]} onPress={() => openField(editedPond.id, f)}
                  value={editedPond[f] != null ? show(f, editedPond[f]!) : data[f] != null ? 'از مزرعه، ' + show(f, data[f]!) : 'تعیین نشده'} />
              ))}
            </ListGroup>
          )}
          {!!error && <InlineWarning>{error}</InlineWarning>}
          {owner && editedPond && (
            <Button full kind="destructive" label="حذف آستانه‌های جدای این استخر" disabled={busy}
              onPress={() => setAsk({ pond: editedPond.id, fields: (['oxygen', 'mortality'] as const).filter((f) => editedPond[f] != null), label: 'آستانه‌های جدای ' + pondName(editedPond.label) })} />
          )}
        </View>
      </Sheet>
      <Sheet visible={edit?.kind === 'add'} onClose={() => setEdit(null)} cancelLabel="انصراف" title="افزودن استخر">
        <ChoiceList value={null} onChange={(id) => openField(id, 'oxygen')}
          options={data.ponds.filter((p) => !own.includes(p)).map((p) => ({ key: p.id, label: pondName(p.label) }))} />
      </Sheet>
      <RemoveDialog ask={ask} onCancel={() => setAsk(null)} onConfirm={() => ask && void remove(ask)} />
    </>
  );
}

function DeskThresholds({ owner, data, save, reload, timeZone, farmName }: Props & { farmName: string }) {
  const { c, shadow } = useAz();
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [active, setActive] = useState<{ pond: string | null; field: Field } | null>(null);
  const [added, setAdded] = useState<string[]>([]);
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [ask, setAsk] = useState<Removal>(null);
  async function remove(r: NonNullable<Removal>) {
    setAsk(null);
    setBusy(true);
    setError('');
    try {
      for (const f of r.fields) await save(r.pond, f, null);
      const k = r.fields.map((f) => key(r.pond, f));
      setDrafts(Object.fromEntries(Object.entries(drafts).filter(([d]) => !k.includes(d))));
      setActive(null);
      reload();
    } catch (e) {
      setError(failure(e));
    } finally {
      setBusy(false);
    }
  }
  const key = (pond: string | null, field: Field) => (pond ?? 'farm') + ':' + field;
  const current = (pond: string | null, field: Field) => (pond ? data.ponds.find((p) => p.id === pond)?.[field] ?? null : data[field]);
  const text = (pond: string | null, field: Field) => {
    const k = key(pond, field);
    if (k in drafts) return drafts[k];
    const v = current(pond, field);
    return v != null ? show(field, v) : '';
  };
  const rows = [null, ...data.ponds.filter((p) => p.oxygen != null || p.mortality != null || added.includes(p.id)).map((p) => p.id)];
  const changed = Object.entries(drafts).filter(([k, v]) => {
    const [pond, field] = k.split(':') as [string, Field];
    const was = current(pond === 'farm' ? null : pond, field);
    const now = v.trim() ? parseNumber(v) : null;
    return now !== was;
  });
  const invalid = changed.some(([k, v]) => {
    const [pond, field] = k.split(':') as [string, Field];
    return v.trim() ? !valid(field, parseNumber(v)) : pond === 'farm' || !owner;
  });
  const lastOf = (pond: string | null) => {
    const ch = data.changes.filter((x) => x.pondId === pond).sort((a, b) => (a.at < b.at ? 1 : -1))[0];
    return ch ? (ch.by ?? 'نامشخص') + ' | ' + shortDate(ch.at, timeZone) : '—';
  };
  async function commit() {
    setBusy(true);
    setError('');
    try {
      for (const [k, v] of changed) {
        const [pond, field] = k.split(':') as [string, Field];
        await save(pond === 'farm' ? null : pond, field, v.trim() ? parseNumber(v) : null);
      }
      setDrafts({});
      setAdded([]);
      setSaved(true);
      reload();
    } catch (e) {
      setError(failure(e));
    } finally {
      setBusy(false);
    }
  }
  const cols = [0.8, 1, 1, 0.9];
  const cellStyle = (i: number) => ({ flex: cols[i], minWidth: 0 });
  const activeLabel = active && names[active.field] + ' ' + (active.pond ? pondName(data.ponds.find((p) => p.id === active.pond)!.label) : 'همه استخرها');
  const input = (pond: string | null, field: Field) => {
    const inherited = pond && current(pond, field) == null && !(key(pond, field) in drafts);
    if (inherited)
      return (
        <Pressable accessibilityRole="button" accessibilityLabel={names[field] + ' جدا برای ' + pondName(data.ponds.find((p) => p.id === pond)!.label)}
          onPress={() => { setDrafts({ ...drafts, [key(pond, field)]: '' }); setActive({ pond, field }); }} style={{ height: 36, justifyContent: 'center' }}>
          <AzText variant="dBody">{data[field] != null ? 'از مزرعه، ' + show(field, data[field]!) : 'از مزرعه'}</AzText>
        </Pressable>
      );
    return (
      <NumberField compact desk big={false} label={names[field]} value={text(pond, field)} decimals={field === 'oxygen' ? 1 : 0}
        autoFocus={!!pond && added.includes(pond) && field === 'oxygen'}
        onFocus={() => setActive({ pond, field })}
        onChangeValue={(v) => { setDrafts({ ...drafts, [key(pond, field)]: v }); setSaved(false); }}
        placeholder={pond && data[field] != null ? 'از مزرعه، ' + show(field, data[field]!) : undefined}
        error={(() => { const v = text(pond, field); return v.trim() && !valid(field, parseNumber(v)) ? range(field) : undefined; })()} />
    );
  };
  return (
    <>
      <DeskTop farmName={farmName} count={data.ponds.length} />
      <View style={{ borderRadius: 22, backgroundColor: c.surface, boxShadow: shadow['1'], overflow: 'hidden' }}>
        <View style={{ flexDirection: 'row', gap: 20, paddingHorizontal: 24, paddingVertical: 14, borderBottomWidth: 1, borderColor: c.border }}>
          {['دامنه', 'کمینه اکسیژن (میلی‌گرم در لیتر)', 'بیشینه تلفات روزانه (میگو)', 'آخرین تغییر'].map((h, i) => (
            <AzText key={h} variant="dTable" color="text2" weight={600} style={cellStyle(i)}>{h}</AzText>
          ))}
        </View>
        {rows.map((pond, r) => (
          <View key={pond ?? 'farm'} style={{ flexDirection: 'row', alignItems: 'center', gap: 20, paddingHorizontal: 24, paddingVertical: 10,
            borderTopWidth: r ? 1 : 0, borderColor: c.border, backgroundColor: active?.pond === pond && active ? c.accentSoft : undefined }}>
            <AzText variant="dBody" style={cellStyle(0)}>{pond ? pondName(data.ponds.find((p) => p.id === pond)!.label) : 'همه استخرها'}</AzText>
            <View style={cellStyle(1)}>{input(pond, 'oxygen')}</View>
            <View style={cellStyle(2)}>{input(pond, 'mortality')}</View>
            <AzText variant="dBody" style={cellStyle(3)}>{lastOf(pond)}</AzText>
          </View>
        ))}
      </View>
      {rows.length - 1 < data.ponds.length && (
        <View style={{ flexDirection: 'row' }}>
          <Button size="desk" kind="secondary" icon={PlusIcon} label="افزودن آستانه جدا برای یک استخر" onPress={() => setAdding(true)} />
        </View>
      )}
      {active && (
        <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 16, paddingHorizontal: 24, paddingVertical: 18, borderRadius: 18, backgroundColor: c.fill2 }}>
          <AzText variant="title3">{'خانه فعال: ' + activeLabel}</AzText>
          <AzText variant="footnote" color="text2">
            {[range(active.field), ...(active.field === 'oxygen' ? ['پیشنهاد عمومی ' + show('oxygen', SUGGESTED_OXYGEN)] : []),
              active.pond ? 'فقط روی ' + pondName(data.ponds.find((p) => p.id === active.pond)!.label) + ' اثر دارد' : reach(data, null, active.field).replace(/\.$/, '')].join(' | ')}
          </AzText>
          {owner && current(active.pond, active.field) != null && (
            <Button size="desk" kind="destructive" label="حذف این آستانه" disabled={busy}
              onPress={() => setAsk({ pond: active.pond, fields: [active.field], label: 'آستانه ' + names[active.field] })} />
          )}
        </View>
      )}
      {!!error && <InlineWarning>{error}</InlineWarning>}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
        <Button size="desk" label="ذخیره" disabled={!changed.length || invalid || busy} loading={busy} onPress={() => void commit()} />
        <AzText variant="footnote" color="text2">
          {saved ? 'ذخیره شد. ' : ''}گوشی‌ها آستانه تازه را با اتصال بعدی می‌گیرند و تا آن وقت با قبلی هشدار می‌دهند.
        </AzText>
      </View>
      <RemoveDialog ask={ask} onCancel={() => setAsk(null)} onConfirm={() => ask && void remove(ask)} />
      <MotionModal visible={adding} maxWidth={420} onClose={() => setAdding(false)}>
        <View style={{ gap: 14, padding: 20, borderRadius: 22, backgroundColor: c.surface }}>
          <AzText variant="title2">افزودن آستانه جدا</AzText>
          <ChoiceList value={null} onChange={(id) => { setAdded([...added, id]); setDrafts({ ...drafts, [key(id, 'oxygen')]: '' }); setActive({ pond: id, field: 'oxygen' }); setAdding(false); }}
            options={data.ponds.filter((p) => !rows.includes(p.id)).map((p) => ({ key: p.id, label: pondName(p.label) }))} />
          <Button size="desk" kind="secondary" label="انصراف" onPress={() => setAdding(false)} />
        </View>
      </MotionModal>
    </>
  );
}
