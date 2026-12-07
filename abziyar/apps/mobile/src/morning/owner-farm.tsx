import {
  AzText,
  Button,
  Card,
  InlineWarning,
  ListGroup,
  ListRow,
  MotionModal,
  NumberField,
  SectionHeader,
  SegmentedControl,
  Sheet,
  Switch,
  TextField,
  faDigits,
  formatNumber,
  latinDigits,
  parseNumber,
  useAz,
} from '@abziyar/ui';
import { InfoIcon } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { type Me, useSession } from '@/auth/session';
import { ApiError } from '@/utils/api';
import { DeskTable } from '@/components/desk-table';
import { cycleDay, pondTitle, type Context, type DirectoryPond } from './model';

const kinds = { earthen: 'خاکی', lined: 'لاینر', nursery: 'نرسری', reservoir: 'مخزن آب' };
function describe(pond: DirectoryPond, context: Context) {
  const age = pond.stockedOn ? cycleDay(pond.stockedOn, context.day) : null;
  return [
    pond.type && kinds[pond.type],
    pond.areaM2 != null && formatNumber(pond.areaM2) + ' متر مربع',
    pond.depthM != null && formatNumber(pond.depthM) + ' متر',
    !pond.cycleId ? 'بدون دوره' : age ? 'روز ' + faDigits(age) : 'دوره باز',
    pond.threshold != null && 'آستانه جدا ' + formatNumber(pond.threshold, { decimals: 1 }),
  ]
    .filter(Boolean)
    .join(' | ');
}
export function FarmOverview({
  context,
  farm,
  person,
  openPond,
  wide,
  adding,
  setAdding,
  onAdded,
  importHistory,
}: {
  context: Context;
  farm: Me['farms'][number];
  person: string;
  openPond: (id: string) => void;
  wide?: boolean;
  /** م۱۰-۲, م۱۰-۴: the add-pond window, opened from the page header. */
  adding: boolean;
  setAdding: (v: boolean) => void;
  onAdded: (text: string) => void;
  /** م۱۲-۱: the farm's history from before Abziyar, from an Excel file. */
  importHistory?: () => void;
}) {
  const ponds = context.directory;
  const counts = ponds ? faDigits(ponds.length) + ' استخر | ' + faDigits(ponds.filter((p) => p.cycleId).length) + ' استخر فعال' : '';
  return (
    <>
      {wide && (
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
          <View style={{ gap: 4 }}>
            <AzText variant="dTitle1" accessibilityRole="header">مزرعه و استخرها</AzText>
            {!!counts && <AzText variant="subhead" color="text2">{counts}</AzText>}
          </View>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            {importHistory && <Button kind="secondary" label="وارد کردن سابقه از اکسل" size="desk" onPress={importHistory} />}
            {ponds && <Button label="افزودن استخر" size="desk" onPress={() => setAdding(true)} />}
          </View>
        </View>
      )}
      {ponds && (
        <AddPond
          visible={adding}
          farmId={farm.id}
          ponds={ponds}
          wide={wide}
          onClose={() => setAdding(false)}
          onDone={(text) => {
            setAdding(false);
            onAdded(text);
          }}
        />
      )}
      <Card>
        <AzText variant="headline">{farm.name}</AzText>
        <AzText variant="subhead" color="text2">
          {[context.province, context.county].filter(Boolean).join('، ') || 'نشانی ثبت نشده'} | {person}
        </AzText>
        {context.threshold != null && (
          <AzText variant="subhead">
            {'آستانه اکسیژن مزرعه ' + formatNumber(context.threshold, { decimals: 1 })}
          </AzText>
        )}
      </Card>
      <SectionHeader
        title={
          ponds
            ? 'استخرها | ' +
              faDigits(ponds.filter((p) => p.cycleId).length) +
              ' فعال از ' +
              faDigits(ponds.length)
            : 'استخرها'
        }
      />
      {ponds?.length && wide ? (
        // Board م۴-۲: one row per pond, its facts in columns; a row opens the pond.
        <DeskTable
          columns={[1, 0.8, 1, 0.7, 1.6, 1]}
          head={['استخر', 'نوع', 'مساحت', 'عمق', 'دوره فعال', 'آستانه اکسیژن']}
          rows={ponds.map((p) => {
            const age = p.stockedOn ? cycleDay(p.stockedOn, context.day) : null;
            const stocked = p.stockedOn
              ? new Intl.DateTimeFormat('fa-IR', { month: 'long', day: 'numeric', timeZone: 'UTC' }).format(new Date(p.stockedOn))
              : null;
            return {
              key: p.id,
              label: pondTitle(p.label),
              onPress: () => openPond(p.id),
              cells: [
                pondTitle(p.label),
                p.type ? kinds[p.type] : '—',
                p.areaM2 != null ? formatNumber(p.areaM2) + ' متر مربع' : '—',
                p.depthM != null ? formatNumber(p.depthM) + ' متر' : '—',
                !p.cycleId ? 'بدون دوره' : [age && 'روز ' + faDigits(age), stocked && 'از ' + stocked].filter(Boolean).join(' ') || 'دوره باز',
                p.threshold != null
                  ? 'جدا، ' + formatNumber(p.threshold, { decimals: 1 })
                  : context.threshold != null
                    ? 'مزرعه، ' + formatNumber(context.threshold, { decimals: 1 })
                    : '—',
              ],
            };
          })}
        />
      ) : ponds?.length ? (
        <ListGroup>
          {ponds.map((p) => (
            <ListRow
              key={p.id}
              title={pondTitle(p.label)}
              subtitle={describe(p, context)}
              onPress={() => openPond(p.id)}
            />
          ))}
        </ListGroup>
      ) : (
        <AzText color="text2">{ponds ? 'استخری ثبت نشده است.' : 'فهرست کامل استخرها در دسترس نیست.'}</AzText>
      )}
    </>
  );
}

const types = [
  { key: 'earthen', label: 'خاکی' },
  { key: 'lined', label: 'لاینر' },
  { key: 'nursery', label: 'نرسری' },
  { key: 'reservoir', label: 'مخزن آب' },
] as const;
type PondType = (typeof types)[number]['key'];
/** «استخر ۹» is stored as «9»; any other name («نرسری ۱») as it is, with Latin digits like the rest of the labels. */
const toLabel = (name: string) => latinDigits(name.trim().replace(/^استخر\s+/, '')).replace(/\s+/g, ' ');
const SECTIONS = 'abcdefghij';

/** Boards م۱۰-۲ (desktop window) and م۱۰-۴ (phone sheet): the owner adds a pond, optionally split into sections. */
function AddPond({
  visible,
  farmId,
  ponds,
  wide,
  onClose,
  onDone,
}: {
  visible: boolean;
  farmId: string;
  ponds: DirectoryPond[];
  wide?: boolean;
  onClose: () => void;
  onDone: (text: string) => void;
}) {
  const { c, shadow } = useAz();
  const { authed } = useSession();
  const next = Math.max(0, ...ponds.map((p) => parseInt(latinDigits(p.label), 10)).filter((n) => !Number.isNaN(n))) + 1;
  const [name, setName] = useState('');
  const [type, setType] = useState<PondType>('earthen');
  const [area, setArea] = useState('');
  const [depth, setDepth] = useState('');
  const [split, setSplit] = useState(false);
  const [count, setCount] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [taken, setTaken] = useState<string | null>(null);
  useEffect(() => {
    if (!visible) return;
    setName(pondTitle(String(next)));
    setType('earthen');
    setArea('');
    setDepth('');
    setSplit(false);
    setCount('۴');
    setError('');
    setTaken(null);
  }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps
  const label = toLabel(name);
  const areaM2 = parseNumber(area) || 0;
  const depthM = parseNumber(depth) || 0;
  const sections = split ? (parseNumber(count) || 0) : null;
  const sectionsOk = !split || (sections != null && Number.isInteger(sections) && sections >= 2 && sections <= 10);
  const labels = split && sectionsOk ? [...SECTIONS.slice(0, sections!)].map((x) => label + x) : [label];
  const existing = new Set(ponds.map((p) => p.label.toLowerCase()));
  const duplicate = !!label && (labels.some((l) => existing.has(l.toLowerCase())) || existing.has(label.toLowerCase()) || taken === label);
  const title = label ? pondTitle(label) : '';
  const share = split && sectionsOk && areaM2 > 0 ? Math.round((areaM2 / sections!) * 100) / 100 : null;
  const range = split && sectionsOk ? faDigits(labels[0]!) + ' تا ' + faDigits(labels[labels.length - 1]!) : '';
  const valid = !!label && !duplicate && areaM2 > 0 && depthM > 0 && depthM <= 20 && sectionsOk && !busy;
  const dirty = area !== '' || depth !== '';
  const action = 'افزودن ' + (title || 'استخر') + (split && sectionsOk ? ' با ' + faDigits(sections!) + ' بخش' : '');
  async function save() {
    if (!valid) return;
    setBusy(true);
    setError('');
    try {
      await authed('/me/farms/' + farmId + '/ponds', { method: 'POST', body: { label, type, areaM2, depthM, sections } });
      onDone(title + (split ? ' با ' + faDigits(sections!) + ' بخش' : '') + ' افزوده شد.');
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) setTaken(label);
      else setError('استخر افزوده نشد. اتصال را بررسی کنید و دوباره بزنید.');
    } finally {
      setBusy(false);
    }
  }
  const nameField = (
    <TextField
      label="نام"
      desk={wide}
      autoFocus={wide}
      value={name}
      onChangeText={(v) => {
        setName(v);
        setTaken(null);
      }}
      maxLength={20}
      error={duplicate ? 'این نام در مزرعه هست. نام دیگری بنویسید.' : undefined}
    />
  );
  const typeField = (
    <View style={{ gap: wide ? 6 : 8 }}>
      <AzText variant={wide ? 'dTable' : 'subhead'} weight={600} style={{ lineHeight: wide ? 24 : 23 }}>نوع</AzText>
      <SegmentedControl desk={wide} segments={types.map((t) => ({ key: t.key, label: t.label }))} value={type} onChange={setType} />
    </View>
  );
  const size = (
    <View style={{ flexDirection: 'row', gap: wide ? 12 : 16 }}>
      <View style={{ flex: 1 }}>
        <NumberField label="مساحت" desk={wide} big={false} unit={wide ? undefined : 'متر مربع'} unitInLabel={!wide} helper={wide ? 'متر مربع' : undefined} grouped value={area} onChangeValue={(t) => setArea(t)} />
      </View>
      <View style={{ flex: 1 }}>
        <NumberField label="عمق" desk={wide} big={false} decimals={1} unit={wide ? undefined : 'متر'} unitInLabel={!wide} helper={wide ? 'متر' : undefined} value={depth} onChangeValue={(t) => setDepth(t)} />
      </View>
    </View>
  );
  const countField = (
    <NumberField
      label="تعداد بخش"
      desk={wide}
      big={false}
      validateInteger
      value={count}
      onChangeValue={(t) => setCount(t)}
      error={split && !sectionsOk ? 'از ۲ تا ۱۰ بخش.' : undefined}
    />
  );
  const note = 'تا دوره‌ای در این استخر شروع نشود، هزینه اشتراک ندارد.';
  const submit = <Button label={action} full={!wide} size={wide ? 'desk' : 'lg'} disabled={!valid} loading={busy} onPress={() => void save()} />;
  if (wide)
    return (
      <MotionModal visible={visible} maxWidth={600} onClose={onClose} keepOpen={dirty}>
        <View style={{ backgroundColor: c.raised, borderRadius: 22, padding: 24, gap: 16, boxShadow: shadow['3'] }}>
          <AzText variant="dTitle2">افزودن استخر</AzText>
          {nameField}
          {typeField}
          {size}
          <View style={{ gap: 6 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <AzText variant="dTable" weight={600}>بخش‌بندی</AzText>
              <Switch label="بخش‌بندی" value={split} onValueChange={setSplit} />
            </View>
            {split && (
              <>
                <View style={{ flexDirection: 'row', gap: 12 }}>
                  <View style={{ flex: 1 }}>{countField}</View>
                  <View style={{ flex: 1 }}>
                    <TextField label="نام بخش‌ها" desk readOnly value={range} />
                  </View>
                </View>
                {share != null && (
                  <AzText variant="footnote" color="text2" style={{ lineHeight: 24 }}>
                    {'هر بخش ' + formatNumber(share) + ' متر مربع؛ دوره، ثبت و هشدار جدا دارد.'}
                  </AzText>
                )}
              </>
            )}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <InfoIcon size={16} color={c.text2} />
            <AzText variant="footnote" color="text2">{note}</AzText>
          </View>
          {!!error && <InlineWarning>{error}</InlineWarning>}
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
            {submit}
            <Button kind="secondary" size="desk" label="انصراف" onPress={onClose} />
          </View>
        </View>
      </MotionModal>
    );
  return (
    <Sheet visible={visible} title="افزودن استخر" cancelLabel="انصراف" height={700} onClose={onClose} keepOpen={dirty}>
      {nameField}
      {typeField}
      {size}
      <ListGroup>
        <ListRow
          title="بخش‌بندی"
          subtitle={split && sectionsOk ? [faDigits(sections!) + ' بخش', range, share != null && 'هر کدام ' + formatNumber(share) + ' متر مربع'].filter(Boolean).join(' | ') : undefined}
          end={<Switch label="بخش‌بندی" value={split} onValueChange={setSplit} />}
          chevron={false}
        />
      </ListGroup>
      {split && countField}
      <AzText variant="footnote" color="text2">{note}</AzText>
      {!!error && <InlineWarning>{error}</InlineWarning>}
      <View style={{ flexGrow: 1 }} />
      {submit}
    </Sheet>
  );
}
