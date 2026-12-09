import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { AzText, Button, InlineWarning, NumberField, SectionHeader, Sheet, StatTile, faDigits, formatNumber, parseNumber } from '@abziyar/ui';
import { TEAM_INPUT_LIMITS } from '@abziyar/domain';
import { useSession } from '@/auth/session';
import { DeskTable } from '@/components/desk-table';
import { errorMessage } from '@/utils/api';

/** One row of the farm workbook («غذادهی روزانه»), as GET …/cycles/:id/feed-sheet returns it (feed-sheet.ts). */
type Day = {
  date: string; day: number; feedKg: number; feedToDateKg: number; fcr: number | null; feedingFcr: number | null;
  biomassKg: number | null; weightG: number | null; measured: boolean; count: number | null; nextWeightG: number | null;
  feedingPct: number | null; suggestedKg: number | null; variancePct: number | null; targetFeedKg: number | null;
};
type Input = { d: string; feedingFcr: number | null; fcr: number | null; feedingPct: number | null; nextWeightG: number | null;
  targetGainG: number | null; targetDays: number | null; by: string | null };
type Sheet = { pond: string; stockedCount: number; days: Day[]; tomorrowKg: number | null; inputs: Input[] };

const n = (v: number | null, d = 0) => (v == null ? '—' : faDigits(formatNumber(v, { decimals: d })));
const chunk = <T,>(list: T[], size: number) => Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, i * size + size));
const dm = (day: string) => new Intl.DateTimeFormat('fa-IR', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(day));

const FIELDS = [
  ['feedingFcr', 'FCR غذادهی', 'از این روز تا تغییر بعدی'],
  ['fcr', 'FCR (دستی)', 'به جای میانگین FCR غذادهی، از این روز'],
  ['feedingPct', 'درصد غذادهی (دستی)', 'به جای جدول، از این روز'],
  ['nextWeightG', 'پیش‌بینی بیومتری فردا (دستی)', 'گرم، فقط همین روز'],
  ['targetGainG', 'هدف رشد', 'گرم'],
  ['targetDays', 'در چند روز', 'روز'],
] as const;
type Key = (typeof FIELDS)[number][0];
/** A typed team number out of its range says so in the field, and the sheet keeps it from saving (Mahdi 2026-12-09). */
function problem(k: Key, text: string | undefined): string | undefined {
  if (!text?.trim()) return undefined;
  const v = parseNumber(text);
  const [lo, hi] = TEAM_INPUT_LIMITS[k];
  const range = 'بین ' + faDigits(formatNumber(lo, { decimals: lo < 1 ? 2 : 0 })) + ' و ' + faDigits(formatNumber(hi)) + ' بنویسید.';
  if (!Number.isFinite(v)) return 'عدد بنویسید.';
  if (k === 'targetDays' && !Number.isInteger(v)) return 'تعداد روز عدد درست است.';
  if (v < lo || v > hi) return range;
  return undefined;
}

/**
 * The farm workbook of one open cycle, worked out from what each person records: the expert's feed, biometry,
 * harvest and losses, and the team's numbers. The owner (and Abziyar staff) set the team's numbers by tapping a day.
 */
export function FeedSheetPanel({ farmId, cycleId, canEdit, wide }: { farmId: string; cycleId: string; canEdit: boolean; wide: boolean }) {
  const session = useSession();
  const authed = session.status === 'signedIn' ? session.authed : null;
  const path = '/me/farms/' + farmId + '/cycles/' + cycleId + '/feed-sheet';
  const [sheet, setSheet] = useState<Sheet | null>(() => session.peek<Sheet>(path));
  const [error, setError] = useState<string | null>(null);
  const [edit, setEdit] = useState<string | null>(null);
  const [values, setValues] = useState<Record<Key, string>>({} as Record<Key, string>);
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    if (!authed) return;
    try {
      setSheet(await authed<Sheet>(path));
      setError(null);
    } catch (e) {
      setError(errorMessage(e));
    }
  }, [authed, path]);
  useEffect(() => void load(), [load]);

  const open = (date: string) => {
    const i = sheet?.inputs.find((x) => String(x.d).slice(0, 10) === date);
    setValues(Object.fromEntries(FIELDS.map(([k]) => [k, i?.[k] != null ? faDigits(String(i[k])) : ''])) as Record<Key, string>);
    setEdit(date);
  };
  const errors = Object.fromEntries(FIELDS.map(([k]) => [k, problem(k, values[k])])) as Record<Key, string | undefined>;
  const pairMissing = !!values.targetGainG?.trim() !== !!values.targetDays?.trim();
  const invalid = pairMissing || FIELDS.some(([k]) => errors[k]);
  const save = async () => {
    if (!authed || !edit || invalid) return;
    setBusy(true);
    try {
      const body = Object.fromEntries(FIELDS.map(([k]) => [k, values[k]?.trim() ? parseNumber(values[k]) : null]));
      await authed(path, { method: 'PUT', body: { day: edit, ...body } });
      setEdit(null);
      await load();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  if (!sheet) return error ? <InlineWarning>{error}</InlineWarning> : null;
  const today = sheet.days.at(-1);
  const rows = [...sheet.days].reverse();
  const tiles = [
    <StatTile key="t" desk={wide} label="غذای پیشنهادی فردا" value={n(sheet.tomorrowKg, 1)} unit="کیلو" />,
    <StatTile key="b" desk={wide} label="بیومس" value={n(today?.biomassKg ?? null)} unit="کیلو" />,
    <StatTile key="c" desk={wide} label="تعداد" value={n(today?.count ?? null)} />,
    <StatTile key="w" desk={wide} label="بیومتری" value={n(today?.weightG ?? null, 2)} unit="گرم" />,
    <StatTile key="f" desk={wide} label="FCR" value={n(today?.fcr ?? null, 2)} />,
    <StatTile key="s" desk={wide} label="مجموع غذا" value={n(today?.feedToDateKg ?? null)} unit="کیلو" />,
  ];
  // Today's row before any meal is in: no feed yet is not «0٪ of the suggestion».
  const fed = (r: Day) => (r === today && !r.feedKg ? '—' : n(r.feedKg, 1));
  const variance = (r: Day) => (r.variancePct == null || (r === today && !r.feedKg) ? '—' : n(r.variancePct) + '٪');
  return (
    <View style={{ gap: 12 }}>
      <SectionHeader title="جدول غذادهی (اکسل)" />
      {!!error && <InlineWarning>{error}</InlineWarning>}
      {/* Two tiles a row on the phone, three on wider screens, so no label breaks mid-word (Mahdi 2026-12-09). */}
      {chunk(tiles, wide ? 3 : 2).map((row, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 8 }}>{row}</View>
      ))}
      {wide ? (
        <DeskTable
          columns={[1, 0.5, 0.8, 0.9, 0.8, 0.7, 0.7, 0.7, 0.9, 0.9, 1, 1, 0.9]}
          head={['تاریخ', 'روز', 'غذا', 'پیشنهادی', 'مغایرت', 'درصد', 'FCR', 'FCR غذادهی', 'بیومتری', 'پیش‌بینی', 'بیومس', 'تعداد', 'هدف رشد']}
          rows={rows.map((r) => ({
            key: r.date,
            label: dm(r.date),
            onPress: canEdit ? () => open(r.date) : undefined,
            cells: [
              dm(r.date), faDigits(r.day), fed(r), n(r.suggestedKg, 1), variance(r),
              n(r.feedingPct, 2), n(r.fcr, 2), n(r.feedingFcr, 2), n(r.weightG, 2) + (r.measured ? ' ●' : ''), n(r.nextWeightG, 2),
              n(r.biomassKg), n(r.count), r.targetFeedKg == null ? '—' : n(r.targetFeedKg, 1) + ' کیلو',
            ],
          }))}
        />
      ) : (
        <DeskTable
          columns={[1, 0.8, 0.9, 0.8, 0.9]}
          head={['تاریخ', 'غذا', 'پیشنهادی', 'مغایرت', 'بیومتری']}
          rows={rows.slice(0, 14).map((r) => ({
            key: r.date,
            label: dm(r.date),
            onPress: canEdit ? () => open(r.date) : undefined,
            cells: [dm(r.date), fed(r), n(r.suggestedKg, 1), variance(r),
              n(r.weightG, 2) + (r.measured ? ' ●' : '')],
          }))}
        />
      )}
      <AzText variant="footnote" color="text2">
        ● بیومتری اندازه‌گیری‌شده. غذا، بیومتری، برداشت و تلفات از ثبت کارشناس می‌آیند؛ FCR غذادهی، درصد و هدف رشد را تیم ابزیار یا مالک تعیین می‌کند{canEdit ? ' (روی روز بزنید)' : ''}.
      </AzText>
      <Sheet visible={!!edit} onClose={() => !busy && setEdit(null)} cancelLabel="انصراف" keepOpen={busy}
        title="عددهای تیم" subtitle={edit ? dm(edit) : undefined}>
        <View style={{ gap: 12 }}>
          {FIELDS.map(([k, label, note]) => (
            <NumberField key={k} label={label} labelNote={note} value={values[k] ?? ''} decimals={k === 'targetDays' ? 0 : 2} big={false}
              error={errors[k] ?? (pairMissing && (k === 'targetGainG' || k === 'targetDays') ? 'هدف رشد و تعداد روز را با هم بنویسید.' : undefined)}
              onChangeValue={(t) => setValues((v) => ({ ...v, [k]: t }))} />
          ))}
          <Button full size="lg" label="ذخیره" disabled={busy || invalid} loading={busy} onPress={() => void save()} />
        </View>
      </Sheet>
    </View>
  );
}
