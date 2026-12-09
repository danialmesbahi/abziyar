import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Platform, Pressable, TextInput, View } from 'react-native';
import {
  AlertDialog,
  AzText,
  BackButton,
  Button,
  Card,
  Chip,
  InlineWarning,
  InsideSurface,
  ListGroup,
  ListRow,
  MotionModal,
  MultiChoiceList,
  ChoiceList,
  SectionHeader,
  StatTile,
  textStyle,
  TopBar,
  faDigits,
  formatNumber,
  useAz,
} from '@abziyar/ui';
import { CheckIcon, InfoIcon, LockSimpleIcon, CaretDownIcon } from '@abziyar/ui';
import { useSession } from '@/auth/session';
import { ApiError, errorMessage as baseMessage } from '@/utils/api';
import { pondTitle } from './model';
import {
  FIELDS,
  KINDS,
  TEMPLATE,
  build,
  dayLabel,
  download,
  fileKinds,
  filePonds,
  matchPonds,
  preview,
  readFile,
  resolve,
  showCell,
  type Built,
  type Field,
  type FileInfo,
  type Kind,
  type PondMap,
  type Problem,
  type Rec,
} from './history-parse';

type Counts = { ponds: number; cycles: number; feeding: number; water: number; biometry: number; harvest: number; stock: number };
type Summary = {
  id: string; fileName: string; fileKind: 'xlsx' | 'csv'; sheets: number; sizeBytes: number; rowsOk: number; rowsWarn: number;
  rowsSkipped: number; problems: Problem[]; createdAt: string; revertedAt: string | null; undoUntil: string; canUndo: boolean;
  counts: Counts; years: string[];
};
type Cycle = { pondId: string; pond: string; stockedOn: string; endedOn: string | null; stockedCount: number | null; feedKg: number; lastG: number | null; harvestKg: number };
type Page = { v: 'home' } | { v: 'wizard' } | { v: 'summary'; id: string } | { v: 'fix'; id: string } | { v: 'cycles'; id: string };

const MAX_BYTES = 20 * 1024 * 1024;
const fa = (n: number) => formatNumber(n);
const mb = (bytes: number) =>
  bytes < 100 * 1024 ? formatNumber(Math.max(1, Math.round(bytes / 1024))) + ' کیلوبایت' : formatNumber(bytes / 1024 / 1024, { decimals: 1 }) + ' مگابایت';
const when = (iso: string) =>
  new Intl.DateTimeFormat('fa-IR', { day: 'numeric', month: 'long', timeZone: 'Asia/Tehran' }).format(new Date(iso)) + '، ' +
  new Intl.DateTimeFormat('fa-IR', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Tehran' }).format(new Date(iso));
const dm = (iso: string) => new Intl.DateTimeFormat('fa-IR', { day: 'numeric', month: 'long', timeZone: 'Asia/Tehran' }).format(new Date(iso));
const years = (s: Summary) => (s.years.length ? faDigits(s.years.join(' و ')) : '');

function errorMessage(e: unknown) {
  if (e instanceof ApiError && e.code === 'too_late') return 'هفت روز از این ورود گذشته و دیگر برگردانده نمی‌شود.';
  if (e instanceof ApiError && e.code === 'reverted') return 'این ورود پیش‌تر برگردانده شده است.';
  if (e instanceof ApiError && e.code === 'unknown_pond') return 'یکی از استخرها دیگر در مزرعه نیست. استخرها را دوباره تطبیق دهید.';
  return baseMessage(e);
}

/**
 * Boards م۱۲-۱ to م۱۲-۵: the owner brings the farm's history from before Abziyar in from an Excel or CSV file. On a
 * wide screen the four steps (upload, columns and ponds, review, import); on the phone the list of past imports and a
 * link to do it on a computer.
 */
export function HistoryImport({ farmId, farmName, ponds, wide, back }: {
  farmId: string; farmName: string; ponds: { id: string; label: string }[]; wide: boolean; back: () => void;
}) {
  const { authed, peek } = useSession();
  const [stack, setStack] = useState<Page[]>([wide ? { v: 'wizard' } : { v: 'home' }]);
  const page = stack.at(-1)!;
  const push = (p: Page) => setStack((s) => [...s, p]);
  const pop = () => (stack.length > 1 ? setStack((s) => s.slice(0, -1)) : back());
  const base = `/me/farms/${farmId}/history-imports`;
  // Warmed by the owner's home, so the page opens drawn; the load below refreshes it in place.
  const [items, setItems] = useState<Summary[] | null>(() => peek<{ items: Summary[] }>(base)?.items ?? null);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(
    () => authed<{ items: Summary[] }>(base).then((r) => setItems(r.items), (e) => setError(errorMessage(e))),
    [authed, base],
  );
  useEffect(() => {
    void load();
  }, [load]);
  const put = (s: Summary) => setItems((l) => (l ? [s, ...l.filter((x) => x.id !== s.id)].sort((a, b) => b.createdAt.localeCompare(a.createdAt)) : [s]));
  const label = (id: string) => ponds.find((p) => p.id === id)?.label ?? '';

  const content = (() => {
    if (page.v === 'wizard')
      return <Wizard farmId={farmId} ponds={ponds} label={label} past={items} openPast={(id) => push({ v: 'summary', id })}
        done={(s) => { put(s); setStack((st) => [...st.slice(0, -1), { v: 'summary', id: s.id }]); }} />;
    if (page.v === 'home')
      return <PhoneHome farmId={farmId} items={items} error={error} open={(id) => push({ v: 'summary', id })} />;
    const s = items?.find((x) => x.id === page.id);
    if (!s) return error ? <InlineWarning kind="crit">{error}</InlineWarning> : null;
    if (page.v === 'summary')
      return <SummaryView s={s} base={base} wide={wide} put={put} cycles={() => push({ v: 'cycles', id: s.id })} fix={() => push({ v: 'fix', id: s.id })}
        again={() => setStack([{ v: 'wizard' }])} />;
    if (page.v === 'fix')
      return <FixView s={s} base={base} wide={wide} done={(n) => { put(n); pop(); }} />;
    return <CyclesView s={s} base={base} wide={wide} />;
  })();

  if (wide)
    return (
      <View style={{ gap: 20 }}>
        <View style={{ gap: 4 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            {stack.length > 1 && page.v !== 'summary' && <BackButton onPress={pop} />}
            <AzText variant="dTitle1" accessibilityRole="header">
              {page.v === 'cycles' && items ? 'دوره‌های ' + years(items.find((x) => x.id === page.id)!) : 'وارد کردن سابقه از اکسل'}
            </AzText>
          </View>
          <AzText variant="subhead" color="text2">{farmName + ' | سابقه پیش از آبزیار'}</AzText>
        </View>
        {content}
      </View>
    );
  const title = page.v === 'home' ? 'سابقه از اکسل' : page.v === 'cycles' ? 'دوره‌ها' : page.v === 'fix' ? 'اصلاح سطرها' : 'ورود از اکسل';
  return (
    <>
      <View style={{ marginHorizontal: -16, marginTop: -2, marginBottom: -4 }}>
        <TopBar title={title} start={<BackButton onPress={pop} />} />
      </View>
      {content}
    </>
  );
}

// ————— the four steps (م۱۲-۱ to م۱۲-۳) —————

function Steps({ step }: { step: 1 | 2 | 3 | 4 }) {
  const { c } = useAz();
  const names = ['بارگذاری', 'تطبیق ستون‌ها', 'بررسی', 'وارد کردن'];
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, maxWidth: 760 }} accessibilityRole="progressbar"
      accessibilityLabel={'گام ' + faDigits(step) + ' از ۴، ' + names[step - 1]}>
      {names.map((n, i) => {
        const k = i + 1;
        const done = k < step || step === 4;
        const on = k === step && step !== 4;
        return (
          <View key={n} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: i < 3 ? 1 : undefined }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={{
                width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center',
                backgroundColor: done || on ? c.primary : undefined, boxShadow: done || on ? undefined : `inset 0 0 0 1.5px ${c.controlLine}`,
              }}>
                {done ? <CheckIcon size={14} weight="bold" color={c.onPrimary} />
                  : <AzText variant="dFootnote" weight={600} style={{ color: on ? c.onPrimary : c.text2 }}>{faDigits(k)}</AzText>}
              </View>
              <AzText variant="dTable" weight={done || on ? 600 : 500} color={done || on ? 'text' : 'text2'}>{n}</AzText>
            </View>
            {i < 3 && <View style={{ flex: 1, height: 2, borderRadius: 1, backgroundColor: k < step || step === 4 ? c.primary : c.border }} />}
          </View>
        );
      })}
    </View>
  );
}

function Panel({ children, style, note }: { children: ReactNode; style?: object; note?: string }) {
  const { c, shadow } = useAz();
  return (
    <View accessibilityLabel={note} style={[{ backgroundColor: c.surface, borderRadius: 20, paddingVertical: 16, paddingHorizontal: 18, gap: 12, boxShadow: shadow['1'] }, style]}>
      <InsideSurface.Provider value="card">{children}</InsideSurface.Provider>
    </View>
  );
}

/** A desk table inside a panel (board `.d-table`): grey 13 head, rows of 50 with hairlines, a highlighted or grey row. */
function Table({ columns, head, rows }: {
  columns: number[]; head: string[];
  rows: { key: string; cells: ReactNode[]; tone?: 'sel' | 'soft' }[];
}) {
  const { c } = useAz();
  const cell = (i: number) => ({ flex: columns[i], flexBasis: 0, minWidth: 0 });
  return (
    <View>
      <View style={{ flexDirection: 'row', gap: 12, paddingVertical: 11, paddingHorizontal: 16, borderBottomWidth: 1, borderColor: c.border }}>
        {head.map((h, i) => <AzText key={h} variant="footnote" weight={600} color="text3" style={cell(i)}>{h}</AzText>)}
      </View>
      {rows.map((r, n) => (
        <View key={r.key} style={{
          flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, paddingHorizontal: 16, minHeight: 50,
          borderTopWidth: n ? 1 : 0, borderColor: c.border, backgroundColor: r.tone === 'sel' ? c.accentSoft : undefined,
        }}>
          {r.cells.map((v, i) => (
            <View key={i} style={[cell(i), { alignItems: 'flex-start' }]}>
              {typeof v === 'string' ? <AzText variant="dBody" color={r.tone === 'soft' ? 'text3' : 'text'}>{v}</AzText> : v}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

/** The field box of a table cell (board `.dcell`): 36 high, radius 10, a hairline, a blue ring while chosen. */
function SelectCell({ label, empty, focused, onPress, a11y }: { label: string; empty?: boolean; focused?: boolean; onPress: () => void; a11y: string }) {
  const { c } = useAz();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={a11y}
      style={{
        alignSelf: 'stretch', height: 36, borderRadius: 10, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 6,
        backgroundColor: c.surface, boxShadow: focused ? `inset 0 0 0 2px ${c.focus}` : `inset 0 0 0 1px ${c.controlLine}`,
      }}>
      <AzText variant="dBody" weight={empty ? 600 : 400} numberOfLines={1} style={{ flex: 1 }}>{label}</AzText>
      <CaretDownIcon size={14} color={c.text3} />
    </Pressable>
  );
}
function InputCell({ value, onChange, placeholder, a11y, ok }: { value: string; onChange: (v: string) => void; placeholder?: string; a11y: string; ok?: boolean }) {
  const { c } = useAz();
  const [focus, setFocus] = useState(false);
  return (
    <View style={{ alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <TextInput value={value} onChangeText={onChange} placeholder={placeholder} accessibilityLabel={a11y} placeholderTextColor={c.text3}
        onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
        style={{
          flex: 1, height: 36, borderRadius: 10, paddingHorizontal: 10, ...textStyle('dBody'), lineHeight: undefined, color: c.text, textAlign: 'right',
          backgroundColor: c.surface, boxShadow: focus ? `inset 0 0 0 2px ${c.focus}` : `inset 0 0 0 1px ${c.controlLine}`, outlineStyle: 'none',
        } as object} />
      {ok && <CheckIcon size={18} weight="bold" color={c.ok} />}
    </View>
  );
}

export function Picker<K extends string>({ title, options, value, onPick, onClose }: {
  title: string; options: { key: K; label: string }[]; value: K | null; onPick: (k: K) => void; onClose: () => void;
}) {
  const { c, shadow } = useAz();
  return (
    <MotionModal visible maxWidth={440} onClose={onClose}>
      <View style={{ backgroundColor: c.raised, borderRadius: 22, padding: 24, gap: 14, boxShadow: shadow['3'], maxHeight: 620 }}>
        <AzText variant="dTitle3">{title}</AzText>
        <View style={{ flexShrink: 1, overflow: 'scroll' as 'hidden' }}>
          <ChoiceList options={options} value={value} onChange={(k) => { onPick(k); onClose(); }} />
        </View>
        <Button kind="secondary" size="desk" label="بستن" onPress={onClose} />
      </View>
    </MotionModal>
  );
}

function pickFile(onFile: (f: File) => void) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.xlsx,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv';
  input.onchange = () => input.files?.[0] && onFile(input.files[0]);
  input.click();
}

function Wizard({ farmId, ponds, label, past, openPast, done }: {
  farmId: string; ponds: { id: string; label: string }[]; label: (id: string) => string; past: Summary[] | null;
  openPast: (id: string) => void; done: (s: Summary) => void;
}) {
  const { authed } = useSession();
  const { c } = useAz();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [info, setInfo] = useState<FileInfo | null>(null);
  const [reading, setReading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [excluded, setExcluded] = useState<Kind[]>([]);
  const [sheet, setSheet] = useState(0);
  const [pondMap, setPondMap] = useState<PondMap>({});
  const [picking, setPicking] = useState<{ type: 'col'; sheet: number; col: number } | { type: 'pond'; name: string } | null>(null);
  const [focus, setFocus] = useState<string | null>(null);
  const [built, setBuilt] = useState<Built | null>(null);
  const [answers, setAnswers] = useState<Record<string, string | number[]>>({});
  const [busy, setBusy] = useState(false);
  const drop = useRef<unknown>(null);

  const take = useCallback(async (f: File) => {
    setError(null);
    if (!/\.(xlsx|csv)$/i.test(f.name)) return setError('این فایل اکسل (xlsx) یا CSV نیست. اگر فایل xls قدیمی است، در اکسل با «ذخیره به‌عنوان» xlsx بسازید.');
    if (f.size > MAX_BYTES) return setError('فایل بیشتر از ۲۰ مگابایت است.');
    setReading(true);
    try {
      const r = await readFile(f);
      if (!r.sheets.length) throw new Error('empty');
      setInfo(r);
      setExcluded([]);
      setSheet(0);
      setPondMap(matchPonds(filePonds(r, []).map((p) => p.name), ponds));
    } catch {
      setError('این فایل خوانده نشد. اگر رمز دارد یا خراب است، یک نسخه ساده از آن را بفرستید.');
    } finally {
      setReading(false);
    }
  }, [ponds]);

  // م۱۲-۱ note 1: the file is dragged onto the box, or chosen.
  useEffect(() => {
    if (Platform.OS !== 'web' || step !== 1) return;
    const el = drop.current as unknown as HTMLElement | null;
    if (!el?.addEventListener) return;
    const over = (e: DragEvent) => e.preventDefault();
    const dropped = (e: DragEvent) => {
      e.preventDefault();
      const f = e.dataTransfer?.files?.[0];
      if (f) void take(f);
    };
    el.addEventListener('dragover', over);
    el.addEventListener('drop', dropped);
    return () => {
      el.removeEventListener('dragover', over);
      el.removeEventListener('drop', dropped);
    };
  }, [step, take]);

  const kinds = info ? fileKinds(info) : [];
  const fp = useMemo(() => (info ? filePonds(info, excluded) : []), [info, excluded]);
  const field = (f: Field | null, kindsOff: Kind[]) => (f && kindsOff.some((k) => KINDS.find((x) => x.key === k)!.fields.includes(f)) ? 'skip' : f);
  const leftCols = info
    ? info.sheets.map((s) => s.columns.filter((col) => field(col.field, excluded) === null).length)
    : [];
  const leftPonds = fp.filter((p) => pondMap[p.name] === null || pondMap[p.name] === undefined).length;
  const setField = (si: number, ci: number, f: Field) =>
    setInfo((i) => {
      if (!i) return i;
      const sheets = i.sheets.map((s, n) => (n !== si ? s : { ...s, columns: s.columns.map((col, m) => (m === ci ? { ...col, field: f } : col)) }));
      const next = { ...i, sheets };
      const names = filePonds(next, excluded).map((p) => p.name);
      setPondMap((pm) => ({ ...matchPonds(names.filter((n) => !(n in pm)), ponds), ...pm }));
      return next;
    });

  if (step === 1 || !info)
    return (
      <View style={{ gap: 20 }}>
        <Steps step={1} />
        <Pressable ref={drop as never} onPress={() => pickFile((f) => void take(f))} accessibilityRole="button" accessibilityLabel="انتخاب فایل اکسل"
          style={{ height: 140, borderRadius: 16, backgroundColor: c.fill1, alignItems: 'center', justifyContent: 'center', gap: 4 }}>
          <AzText variant="footnote" color="text2">{reading ? 'در حال خواندن فایل…' : 'فایل اکسل را این‌جا بکشید یا انتخاب کنید'}</AzText>
          <AzText variant="footnote" color="text2">اکسل یا CSV | تا ۲۰ مگابایت</AzText>
        </Pressable>
        {error && <InlineWarning kind="crit">{error}</InlineWarning>}
        {info && (
          <>
            <Panel>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: c.fill1, alignItems: 'center', justifyContent: 'center' }}>
                  <AzText variant="caption" weight={700} color="ok">{info.kind === 'csv' ? 'CSV' : 'XLS'}</AzText>
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <AzText variant="headline">{faDigits(info.name)}</AzText>
                  <AzText variant="footnote" color="text2">
                    {(info.kind === 'csv' ? 'CSV' : 'اکسل') + ' | ' + faDigits(info.sheets.length) + ' برگه | ' + mb(info.size) + ' | بارگذاری شد'}
                  </AzText>
                </View>
                <Button kind="secondary" size="deskSm" label="برداشتن" onPress={() => { setInfo(null); setError(null); }} />
              </View>
            </Panel>
            <View style={{ gap: 8 }}>
              <AzText variant="headline">این فایل چه دارد؟</AzText>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {KINDS.filter((k) => kinds.includes(k.key)).map((k) => {
                  const on = !excluded.includes(k.key);
                  return <Chip key={k.key} label={k.label} icon={on ? CheckIcon : undefined}
                    accessibilityLabel={k.label + (on ? '، دارد' : '، ندارد')}
                    onPress={() => setExcluded((x) => (on ? [...x, k.key] : x.filter((y) => y !== k.key)))} />;
                })}
              </View>
              {!kinds.length && <AzText variant="footnote" color="text2">آبزیار ستون آشنایی پیدا نکرد. در گام بعد معنی هر ستون را انتخاب کنید.</AzText>}
            </View>
          </>
        )}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Button size="desk" label="ادامه: تطبیق ستون‌ها" disabled={!info} onPress={() => setStep(2)} />
          <Button kind="secondary" size="desk" label="دریافت قالب آبزیار" onPress={() => download('قالب آبزیار.csv', TEMPLATE)} />
        </View>
        {!!past?.length && (
          <View style={{ gap: 8, marginTop: 8 }}>
            <SectionHeader title="ورودهای قبلی" />
            <PastList items={past} open={openPast} />
          </View>
        )}
      </View>
    );

  if (step === 2) {
    const s = info.sheets[sheet]!;
    const cols = s.columns.map((col) => ({ ...col, field: field(col.field, excluded) }));
    const linked = fp.filter((p) => typeof pondMap[p.name] === 'string' && pondMap[p.name] !== 'skip').length;
    const aside = fp.filter((p) => pondMap[p.name] === 'skip').length;
    const left = [
      leftPonds ? faDigits(leftPonds) + ' استخر' : '',
      ...info.sheets.map((sh, i) => (leftCols[i] ? faDigits(leftCols[i]!) + ' ستون برگه ' + sh.name : '')),
    ].filter(Boolean);
    const fieldOptions = (Object.keys(FIELDS) as Field[]).filter((f) => f !== 'calc').map((f) => ({ key: f, label: FIELDS[f] }));
    const pondOptions = [...ponds.map((p) => ({ key: p.id, label: pondTitle(p.label) })), { key: 'skip', label: 'وارد نشود' }];
    return (
      <View style={{ gap: 20 }}>
        <Steps step={2} />
        <View style={{ flexDirection: 'row', gap: 16, alignItems: 'stretch' }}>
          <Panel style={{ flex: 1.6, minWidth: 0 }}>
            <AzText variant="subhead" color="text2" style={{ fontSize: 14 }}>{'برگه ' + s.name + ' | ' + faDigits(info.sheets.length) + ' برگه'}</AzText>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {info.sheets.map((sh, i) => (
                <Chip key={sh.name + i} label={sh.name + (leftCols[i] && i !== sheet ? ' | ' + faDigits(leftCols[i]!) + ' ستون مانده' : '')}
                  selected={i === sheet} icon={!leftCols[i] && i !== sheet ? CheckIcon : undefined} onPress={() => setSheet(i)} />
              ))}
            </View>
            <Table columns={[1.2, 1.4, 0.9, 1]} head={['ستون در فایل', 'در آبزیار', 'نمونه در فایل', 'وارد می‌شود']}
              rows={cols.map((col, i) => {
                const id = sheet + ':' + i;
                const soft = col.field === 'calc' || col.field === 'skip';
                return {
                  key: id,
                  tone: focus === id ? 'sel' : soft ? 'soft' : undefined,
                  cells: [
                    faDigits(col.header),
                    col.field === 'calc' ? (
                      <Pressable onPress={() => { setFocus(id); setPicking({ type: 'col', sheet, col: i }); }} accessibilityRole="button"
                        accessibilityLabel={'معنی ستون ' + col.header}>
                        <AzText variant="dBody" color="text3">وارد نمی‌شود</AzText>
                      </Pressable>
                    ) : (
                      <SelectCell label={col.field ? FIELDS[col.field] : 'مانده | انتخاب کنید'} empty={!col.field} focused={focus === id}
                        a11y={'معنی ستون ' + col.header} onPress={() => { setFocus(id); setPicking({ type: 'col', sheet, col: i }); }} />
                    ),
                    col.field === 'calc' ? 'حساب‌شده' : <AzText variant="dBody" color={soft ? 'text3' : 'text'} style={{ writingDirection: 'ltr' }}>{showCell(col.sample)}</AzText>,
                    preview(col.field, col.sample),
                  ],
                };
              })} />
          </Panel>
          <Panel style={{ flex: 1, minWidth: 0 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <AzText variant="callout" weight={600}>استخرها</AzText>
              <AzText variant="footnote" color="text2">{faDigits(linked) + ' وصل | ' + faDigits(aside) + ' کنار | ' + faDigits(leftPonds) + ' مانده'}</AzText>
            </View>
            {fp.length ? (
              <Table columns={[1, 1]} head={['در فایل', 'استخر در آبزیار']}
                rows={fp.map((p) => {
                  const v = pondMap[p.name];
                  return {
                    key: p.name,
                    tone: v === 'skip' ? 'soft' : undefined,
                    cells: [
                      faDigits(p.name),
                      v === 'skip' ? (
                        <Pressable onPress={() => setPicking({ type: 'pond', name: p.name })} accessibilityRole="button" accessibilityLabel={'استخر آبزیار برای ' + p.name}>
                          <AzText variant="dBody" color="text3">وارد نشود</AzText>
                        </Pressable>
                      ) : v ? (
                        <SelectCell label={pondTitle(label(v))} a11y={'استخر آبزیار برای ' + p.name} onPress={() => setPicking({ type: 'pond', name: p.name })} />
                      ) : (
                        <Pressable onPress={() => setPicking({ type: 'pond', name: p.name })} accessibilityRole="button" accessibilityLabel={'استخر آبزیار برای ' + p.name}>
                          <AzText variant="dBody" weight={700}>مانده | انتخاب کنید</AzText>
                        </Pressable>
                      ),
                    ],
                  };
                })} />
            ) : (
              <AzText variant="footnote" color="text2">این فایل ستون استخر ندارد. اگر هر برگه مال یک استخر است، نام برگه همان نام استخر حساب می‌شود.</AzText>
            )}
          </Panel>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Button size="desk" label="ادامه: بررسی" disabled={left.length > 0}
            onPress={() => { setBuilt(build(info, pondMap, excluded, label)); setAnswers({}); setStep(3); }} />
          <Button kind="secondary" size="desk" label="بازگشت" onPress={() => setStep(1)} />
          {left.length > 0 && <AzText variant="footnote" color="text2">{'هنوز مانده: ' + left.join(' و ')}</AzText>}
        </View>
        {picking?.type === 'col' && (
          <Picker title={'ستون «' + faDigits(info.sheets[picking.sheet]!.columns[picking.col]!.header) + '» در آبزیار'}
            options={fieldOptions} value={info.sheets[picking.sheet]!.columns[picking.col]!.field}
            onPick={(f) => setField(picking.sheet, picking.col, f)} onClose={() => { setPicking(null); setFocus(null); }} />
        )}
        {picking?.type === 'pond' && (
          <Picker title={'«' + faDigits(picking.name) + '» در آبزیار'} options={pondOptions} value={pondMap[picking.name] ?? null}
            onPick={(v) => setPondMap((m) => ({ ...m, [picking.name]: v }))} onClose={() => setPicking(null)} />
        )}
      </View>
    );
  }

  const b = built!;
  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      const r = applyAnswers(b.problems, answers);
      const records = [...b.records.filter((x) => !r.replaced.has(x)), ...r.records];
      if (!records.length) throw new ApiError(400, 'nothing');
      const s = await authed<Summary>(`/me/farms/${farmId}/history-imports`, {
        method: 'POST',
        body: {
          fileName: info.name.slice(0, 160), fileKind: info.kind, sheets: info.sheets.length, sizeBytes: info.size,
          rowsOk: b.ok + b.warn + r.rows, rowsWarn: Math.max(0, b.warn - r.cleared), rowsSkipped: b.skipped,
          records: records.map(clean), problems: r.left.map(problemOut),
        },
      });
      done(s);
    } catch (e) {
      setError(e instanceof ApiError && e.code === 'nothing' ? 'سطر سالمی برای وارد کردن نیست.' : errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <View style={{ gap: 20 }}>
      <Steps step={3} />
      <Review problems={b.problems} answers={answers} setAnswers={setAnswers} ok={b.ok} warn={b.warn} skipped={b.skipped}
        skippedNote={b.skippedPonds.map(faDigits).join('، ')} busy={busy} error={error} submit={submit} back={() => setStep(2)} />
    </View>
  );
}

/** The records an answered problem brings, the cycle records it replaces, and the problems still open. */
function applyAnswers(problems: Problem[], answers: Record<string, string | number[]>) {
  const records: Rec[] = [];
  const replaced = new Set<Rec>();
  const left: Problem[] = [];
  let rows = 0;
  let cleared = 0;
  for (const p of problems) {
    // Abziyar's suggestion stands until the owner types another value (م۱۲-۳ note 2).
    const a = answers[p.id] ?? p.suggestion ?? undefined;
    const r = a === undefined ? null : resolve(p, a);
    if (p.draft.type === 'count') {
      if (r) {
        replaced.add(p.draft.records[0]!);
        records.push(...r);
        cleared++;
      }
      continue;
    }
    if (r) {
      records.push(...r);
      rows += p.draft.type === 'dup' ? (a as number[]).length : 1;
    } else left.push(p);
  }
  return { records, replaced, left, rows, cleared };
}
const clean = (r: Rec) => ({ ...r, warning: r.warning ?? null });
const problemOut = (p: Problem) => ({
  id: p.id.slice(0, 80), sheet: p.sheet.slice(0, 80), row: p.row, where: p.where.slice(0, 160), value: p.value.slice(0, 160),
  issue: p.issue.slice(0, 160), suggestion: p.suggestion?.slice(0, 160) ?? null, draft: p.draft,
});

/** م۱۲-۳: the four counts, the rows to fix with Abziyar's suggestion in place, and the import. */
function Review({ problems, answers, setAnswers, ok, warn, skipped, skippedNote, busy, error, submit, back, fixing }: {
  problems: Problem[]; answers: Record<string, string | number[]>; setAnswers: (f: (a: Record<string, string | number[]>) => Record<string, string | number[]>) => void;
  ok: number; warn: number; skipped: number; skippedNote: string; busy: boolean; error: string | null; submit: () => void; back?: () => void; fixing?: boolean;
}) {
  const [dup, setDup] = useState<Problem | null>(null);
  const r = applyAnswers(problems, answers);
  const blocking = problems.filter((p) => p.draft.type !== 'count');
  const need = r.left.length;
  const okNow = ok + r.rows;
  const warnNow = Math.max(0, warn - r.cleared);
  const total = okNow + warnNow;
  const answer = (p: Problem) => answers[p.id];
  return (
    <>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        {!fixing && <StatTile desk label="سالم" value={fa(okNow)} tone="ok" sub="وارد می‌شود" />}
        {!fixing && <StatTile desk label="با هشدار" value={fa(warnNow)} tone="warn" sub="وارد می‌شود، با برچسب" />}
        <StatTile desk label="نیاز به اصلاح" value={fa(need)} tone={need ? 'crit' : 'default'} sub="وارد نمی‌شود" />
        {!fixing && <StatTile desk label="کنار گذاشته" value={fa(skipped)} sub={skippedNote || 'استخرهای «وارد نشود»'} />}
        {fixing && <StatTile desk label="درست شد" value={fa(r.rows)} tone="ok" sub="وارد می‌شود" />}
      </View>
      {problems.length > 0 && (
        <Panel style={{ paddingVertical: 0, paddingHorizontal: 0, gap: 0 }}>
          <Table columns={[1.2, 1, 1.3, 1.3]} head={['جا در فایل', 'مقدار', 'مشکل', 'پیشنهاد']}
            rows={problems.map((p) => ({
              key: p.id,
              cells: [
                p.where,
                p.value,
                p.issue,
                p.draft.type === 'dup' ? (
                  <Pressable onPress={() => setDup(p)} accessibilityRole="button">
                    <AzText variant="dBody" color={answer(p) ? 'text' : 'accentText'}>
                      {answer(p) ? faDigits((answer(p) as number[]).length) + ' ردیف می‌ماند' : 'انتخاب ردیف‌هایی که بمانند'}
                    </AzText>
                  </Pressable>
                ) : (
                  <InputCell value={typeof answer(p) === 'string' ? (answer(p) as string) : (p.suggestion ?? '')}
                    placeholder={p.draft.type === 'count' ? 'تعداد ذخیره‌سازی' : p.draft.type === 'date' ? '۱۴۰۴/۰۸/۰۱' : 'عدد'}
                    a11y={'اصلاح ' + p.where} ok={!!resolve(p, (answer(p) as string | undefined) ?? p.suggestion ?? '')}
                    onChange={(v) => setAnswers((a) => ({ ...a, [p.id]: v }))} />
                ),
              ],
            }))} />
        </Panel>
      )}
      {!problems.length && <InlineWarning kind="ok">هیچ سطری مشکل ندارد.</InlineWarning>}
      {error && <InlineWarning kind="crit">{error}</InlineWarning>}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <Button size="desk" label={'وارد کردن ' + fa(fixing ? r.rows : total) + ' سطر'} loading={busy} disabled={busy || (fixing ? !r.rows : !total)} onPress={submit} />
        {blocking.length > 0 && (
          <Button kind="secondary" size="desk" label="دریافت فهرست مشکلات"
            onPress={() => download('مشکلات ورود.csv', [['جا در فایل', 'مقدار', 'مشکل', 'پیشنهاد'], ...r.left.map((p) => [p.where, p.value, p.issue, p.suggestion ?? ''])])} />
        )}
        {back && <Button kind="plain" size="desk" label="بازگشت" onPress={back} />}
        <AzText variant="footnote" color="text2">
          {(fixing ? fa(r.rows) + ' سطر درست شد' : fa(okNow) + ' سالم و ' + fa(warnNow) + ' با هشدار') + (need ? ' | ' + fa(need) + ' سطر تا اصلاح وارد نمی‌شود' : '')}
        </AzText>
      </View>
      {dup && (
        <DupPicker p={dup} value={(answers[dup.id] as number[] | undefined) ?? dup.draft.records.map((_, i) => i)}
          onDone={(v) => { setAnswers((a) => ({ ...a, [dup.id]: v })); setDup(null); }} onClose={() => setDup(null)} />
      )}
    </>
  );
}

function DupPicker({ p, value, onDone, onClose }: { p: Problem; value: number[]; onDone: (v: number[]) => void; onClose: () => void }) {
  const { c, shadow } = useAz();
  const [keep, setKeep] = useState<string[]>(value.map(String));
  return (
    <MotionModal visible maxWidth={480} onClose={onClose}>
      <View style={{ backgroundColor: c.raised, borderRadius: 22, padding: 24, gap: 14, boxShadow: shadow['3'] }}>
        <AzText variant="dTitle3">کدام ردیف‌ها بمانند؟</AzText>
        <AzText variant="dBody" color="text2">{p.value + '. اگر واقعاً چند برداشت جدا بوده، همه را نگه دارید.'}</AzText>
        <MultiChoiceList options={p.draft.records.map((r, i) => ({ key: String(i), label: 'ردیف ' + faDigits(i + 1) + ' | ' + dayLabel(r.date) }))}
          value={keep} onChange={setKeep} />
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <Button size="desk" label="ثبت" disabled={!keep.length} onPress={() => onDone(keep.map(Number).sort())} />
          <Button kind="secondary" size="desk" label="فقط یکی" onPress={() => onDone([0])} />
          <Button kind="plain" size="desk" label="انصراف" onPress={onClose} />
        </View>
      </View>
    </MotionModal>
  );
}

// ————— after the import (م۱۲-۴) —————

function SummaryView({ s, base, wide, put, cycles, fix, again }: {
  s: Summary; base: string; wide: boolean; put: (s: Summary) => void; cycles: () => void; fix: () => void; again: () => void;
}) {
  const { authed } = useSession();
  const { c } = useAz();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const revert = async () => {
    setBusy(true);
    setError(null);
    try {
      put(await authed<Summary>(`${base}/${s.id}/revert`, { method: 'POST' }));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  const left = s.problems.length;
  const reverted = !!s.revertedAt;
  const facts: [string, number, string?][] = [
    ['دوره‌ها', s.counts.cycles, 'در ' + fa(s.counts.ponds) + ' استخر'],
    ['روز غذادهی', s.counts.feeding],
    ['اکسیژن و دما', s.counts.water],
    ['بیومتری', s.counts.biometry],
    ['برداشت', s.counts.harvest],
    ['گردش انبار', s.counts.stock],
  ];
  const title = reverted ? 'این ورود برگردانده شد' : 'سابقه ' + (years(s) || 'مزرعه') + ' وارد شد';
  return (
    <>
      {wide && <Steps step={4} />}
      <Panel>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <View style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: reverted ? c.fill2 : c.ok }}>
            <CheckIcon size={22} weight="bold" color={reverted ? c.text3 : c.onPrimary} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <AzText variant={wide ? 'dTitle2' : 'title3'}>{title}</AzText>
            <AzText variant="footnote" color="text2">
              {'از فایل «' + faDigits(s.fileName) + '» | ' + when(s.createdAt) + (reverted ? ' | برگردانده شد ' + dm(s.revertedAt!) : '')}
            </AzText>
          </View>
        </View>
        {!reverted && (
          <View style={{ flexDirection: 'row', flexWrap: wide ? 'nowrap' : 'wrap', gap: 8 }}>
            {facts.map(([l, v, small]) => (
              <View key={l} style={{ flex: 1, flexBasis: wide ? 0 : '30%', minWidth: wide ? 0 : 96, backgroundColor: c.fill1, borderRadius: 14, paddingVertical: 10, paddingHorizontal: 12, gap: 2 }}>
                <AzText variant="footnote" color="text2" style={{ lineHeight: 18 }}>{l}</AzText>
                {/* A digits-only line would read left to right and sit at the left; the row keeps it at the start. */}
                <View style={{ flexDirection: 'row' }}><AzText variant="headline" weight={700} tabular style={{ lineHeight: 24 }}>{fa(v)}</AzText></View>
                {small ? <AzText variant="caption" weight={400} color="text2" style={{ lineHeight: 16 }}>{small}</AzText> : null}
              </View>
            ))}
          </View>
        )}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 20, rowGap: 6 }}>
          <Stat n={s.rowsOk} text=" سطر وارد شد" />
          {s.rowsWarn > 0 && <Stat n={s.rowsWarn} text=" با برچسب هشدار" tone="warn" />}
          {left > 0 && <Stat n={left} text=" منتظر اصلاح" tone="crit" />}
          {s.rowsSkipped > 0 && <Stat n={s.rowsSkipped} text=" سطر کنار گذاشته شد" />}
        </View>
      </Panel>
      {!reverted && (
        <ListGroup>
          <ListRow icon={LockSimpleIcon} title="برچسب «از اکسل»" subtitle="این ثبت‌ها قفل‌اند، مثل ثبت کارشناس، و در عددهای امروز اثری ندارند." />
          <ListRow icon={InfoIcon} title="مشاور هوشمند" subtitle="از این سابقه برای مقایسه استخرها و سنجیدن دقت پیش‌بینی‌ها استفاده می‌کند (د۴)." />
        </ListGroup>
      )}
      {error && <InlineWarning kind="crit">{error}</InlineWarning>}
      <View style={{ flexDirection: wide ? 'row' : 'column', alignItems: wide ? 'center' : 'stretch', gap: 12 }}>
        {!reverted && s.counts.cycles > 0 && <Button size={wide ? 'desk' : 'lg'} label={'دیدن دوره‌های ' + (years(s) || 'وارد شده')} onPress={cycles} />}
        {!reverted && left > 0 && wide && <Button kind="secondary" size="desk" label={'اصلاح ' + fa(left) + ' سطر مانده'} onPress={fix} />}
        {wide && <Button kind="secondary" size="desk" label="فایل دیگر" onPress={again} />}
        {s.canUndo && (
          <Button kind="plain" danger size={wide ? 'desk' : 'lg'} label="برگرداندن این ورود" loading={busy} disabled={busy} onPress={() => setAsking(true)} />
        )}
      </View>
      {s.canUndo && (
        <AzText variant="footnote" color="text3">{'برگرداندن تا ' + dm(s.undoUntil) + ' ممکن است.'}</AzText>
      )}
      <AlertDialog visible={asking} title="این ورود برگردانده شود؟"
        message={'همه ' + fa(s.rowsOk) + ' سطری که از «' + faDigits(s.fileName) + '» وارد شد با هم پاک می‌شود. ورودهای دیگر دست نمی‌خورند.'}
        onDismiss={() => setAsking(false)}
        actions={[
          { label: 'برگرداندن', style: 'destructivePrimary', onPress: () => { setAsking(false); void revert(); } },
          { label: 'انصراف', style: 'default', onPress: () => setAsking(false) },
        ]} />
    </>
  );
}
function Stat({ n, text, tone }: { n: number; text: string; tone?: 'warn' | 'crit' }) {
  return (
    <AzText variant="dTable" color="text2">
      <AzText variant="dTable" weight={700} color={tone ?? 'text'}>{fa(n)}</AzText>
      {text}
    </AzText>
  );
}


function FixView({ s, base, wide, done }: { s: Summary; base: string; wide: boolean; done: (s: Summary) => void }) {
  const { authed } = useSession();
  const [answers, setAnswers] = useState<Record<string, string | number[]>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      const r = applyAnswers(s.problems, answers);
      done(await authed<Summary>(`${base}/${s.id}/fix`, {
        method: 'POST', body: { rowsOk: r.rows, records: r.records.map(clean), problems: r.left.map(problemOut) },
      }));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  if (!wide) return <InlineWarning kind="info">اصلاح سطرها روی کامپیوتر انجام می‌شود.</InlineWarning>;
  return (
    <Review fixing problems={s.problems} answers={answers} setAnswers={setAnswers} ok={0} warn={0} skipped={0} skippedNote=""
      busy={busy} error={error} submit={submit} />
  );
}

function CyclesView({ s, base, wide }: { s: Summary; base: string; wide: boolean }) {
  const { authed } = useSession();
  const [items, setItems] = useState<Cycle[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    authed<{ items: Cycle[] }>(`${base}/${s.id}/cycles`).then((r) => setItems(r.items), (e) => setError(errorMessage(e)));
  }, [authed, base, s]);
  if (error) return <InlineWarning kind="crit">{error}</InlineWarning>;
  if (!items) return null;
  const span = (x: Cycle) => dayLabel(x.stockedOn) + ' تا ' + (x.endedOn ? dayLabel(x.endedOn) : 'نامعلوم');
  const count = (x: Cycle) => (x.stockedCount ? fa(x.stockedCount) + ' قطعه' : 'نامعلوم');
  if (wide)
    return (
      <Panel style={{ paddingVertical: 0, paddingHorizontal: 0, gap: 0 }}>
        <Table columns={[0.8, 1.4, 1, 0.9, 0.9, 0.9]} head={['استخر', 'دوره', 'ذخیره‌سازی', 'غذای کل', 'آخرین وزن', 'برداشت']}
          rows={items.map((x, i) => ({
            key: x.pondId + i,
            cells: [pondTitle(x.pond), span(x), count(x), fa(x.feedKg) + ' کیلو', x.lastG ? fa(x.lastG) + ' گرم' : '—', x.harvestKg ? fa(x.harvestKg) + ' کیلو' : '—'],
          }))} />
      </Panel>
    );
  return (
    <ListGroup>
      {items.map((x, i) => (
        <ListRow key={x.pondId + i} title={pondTitle(x.pond) + ' | ' + span(x)}
          subtitle={[count(x), 'غذا ' + fa(x.feedKg) + ' کیلو', x.harvestKg ? 'برداشت ' + fa(x.harvestKg) + ' کیلو' : ''].filter(Boolean).join(' | ')} />
      ))}
    </ListGroup>
  );
}

// ————— the phone (م۱۲-۵) —————

function PastList({ items, open }: { items: Summary[]; open: (id: string) => void }) {
  return (
    <ListGroup>
      {items.map((s) => {
        const rest = s.revertedAt
          ? 'برگردانده شد ' + dm(s.revertedAt)
          : s.problems.length ? faDigits(s.problems.length) + ' مشکل مانده' : 'بی‌مشکل';
        return (
          <ListRow key={s.id} title={faDigits(s.fileName)}
            subtitle={(s.fileKind === 'csv' ? 'CSV' : 'اکسل') + ' | ' + dm(s.createdAt) + ' | ' + fa(s.rowsOk) + ' سطر | ' + rest}
            value={s.revertedAt ? undefined : 'دیدن'} onPress={s.revertedAt ? undefined : () => open(s.id)} />
        );
      })}
    </ListGroup>
  );
}

function PhoneHome({ farmId, items, error, open }: { farmId: string; items: Summary[] | null; error: string | null; open: (id: string) => void }) {
  const { authed } = useSession();
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const left = items?.find((s) => !s.revertedAt && s.problems.length);
  const send = async () => {
    setBusy(true);
    setErr(null);
    try {
      await authed(`/me/farms/${farmId}/history-imports/link`, { method: 'POST' });
      setSent(true);
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <Card gap={12}>
        <AzText variant="title3">این کار کامپیوتر می‌خواهد</AzText>
        <AzText variant="callout" color="text2">
          {'بارگذاری، تطبیق ستون‌ها و اصلاح مشکلات فقط روی کامپیوتر است. لینک را برای خودتان بفرستید' +
            (left ? '؛ همان ورود و ' + faDigits(left.problems.length) + ' مشکل مانده‌اش باز می‌شود.' : ' و روی کامپیوتر باز کنید.')}
        </AzText>
        <Button kind="secondary" size="lg" label={sent ? 'لینک فرستاده شد' : 'فرستادن لینک با پیامک'} loading={busy} disabled={busy || sent} onPress={send} />
        {err && <InlineWarning kind="crit">{err}</InlineWarning>}
      </Card>
      {error && <InlineWarning kind="crit">{error}</InlineWarning>}
      {!!items?.length && (
        <>
          <SectionHeader title="ورودهای قبلی" />
          <PastList items={items} open={open} />
        </>
      )}
    </>
  );
}
