/**
 * Boards م۱۲-۱ to م۱۲-۳: reading the owner's own Excel or CSV file, guessing what each column means, matching the
 * file's pond names to the farm's ponds, and turning rows into history records, with the rows to fix and the warnings.
 * Pure functions, so the page stays a view of this state.
 */
import { faDigits, formatNumber } from '@abziyar/ui';
import { pondTitle } from './model';

export type Cell = string | number | boolean | Date | null;
export type Field =
  | 'date' | 'pond' | 'feedKg' | 'avgG' | 'oxygenAmPm' | 'oxygenPmAm' | 'oxygenAm' | 'oxygenPm' | 'temp'
  | 'stockedCount' | 'stockedOn' | 'harvestKg' | 'item' | 'stockKg' | 'stockIn' | 'stockOut' | 'calc' | 'skip';

/** What a column becomes in Abziyar (م۱۲-۲ «در آبزیار»). */
export const FIELDS: Record<Field, string> = {
  date: 'تاریخ شمسی',
  pond: 'نام استخر',
  feedKg: 'غذای روز | واحد: کیلو',
  avgG: 'میانگین وزن، گرم',
  oxygenAmPm: 'عدد اول صبح، دوم عصر',
  oxygenPmAm: 'عدد اول عصر، دوم صبح',
  oxygenAm: 'اکسیژن صبح',
  oxygenPm: 'اکسیژن عصر',
  temp: 'دمای آب',
  stockedCount: 'تعداد ذخیره‌سازی',
  stockedOn: 'تاریخ ذخیره‌سازی',
  harvestKg: 'وزن برداشت، کیلو',
  item: 'نام خوراک',
  stockKg: 'گردش انبار، کیلو (ورود مثبت، مصرف منفی)',
  stockIn: 'ورود به انبار، کیلو',
  stockOut: 'مصرف از انبار، کیلو',
  calc: 'وارد نمی‌شود',
  skip: 'وارد نشود',
};

/** م۱۲-۱ «این فایل چه دارد؟»: the kinds of history a file can hold. */
export type Kind = 'feeding' | 'biometry' | 'water' | 'harvest' | 'stock';
export const KINDS: { key: Kind; label: string; fields: Field[] }[] = [
  { key: 'feeding', label: 'غذادهی روزانه', fields: ['feedKg'] },
  { key: 'biometry', label: 'زیست‌سنجی', fields: ['avgG'] },
  { key: 'water', label: 'اکسیژن و دما', fields: ['oxygenAmPm', 'oxygenPmAm', 'oxygenAm', 'oxygenPm', 'temp'] },
  { key: 'harvest', label: 'برداشت', fields: ['harvestKg'] },
  { key: 'stock', label: 'انبار خوراک', fields: ['item', 'stockKg', 'stockIn', 'stockOut'] },
];
const kindOf = (f: Field) => KINDS.find((k) => k.fields.includes(f))?.key;

export type Column = { index: number; header: string; sample: Cell; field: Field | null };
export type SheetMap = { name: string; columns: Column[]; rows: { row: number; cells: Cell[] }[] };
export type FileInfo = { name: string; kind: 'xlsx' | 'csv'; size: number; sheets: SheetMap[] };

/** Pond names in the file → a pond id, 'skip' («وارد نشود») or null (still to choose). */
export type PondMap = Record<string, string | null>;

const DAY = 86_400_000;

// ————— reading —————

export async function readFile(file: File): Promise<FileInfo> {
  const csv = /\.csv$/i.test(file.name) || file.type === 'text/csv';
  const base = file.name.replace(/\.(xlsx|xls|csv)$/i, '');
  if (csv) {
    const text = new TextDecoder('utf-8').decode(await file.arrayBuffer()).replace(/^﻿/, '');
    return { name: base, kind: 'csv', size: file.size, sheets: [toSheet(base, parseCsv(text))].filter((s): s is SheetMap => !!s) };
  }
  const { default: read } = await import('read-excel-file/universal-single-thread');
  const sheets = await read(await file.arrayBuffer());
  return {
    name: base,
    kind: 'xlsx',
    size: file.size,
    sheets: sheets.map((s) => toSheet(s.sheet, s.data as Cell[][])).filter((s): s is SheetMap => !!s),
  };
}

export function parseCsv(text: string): Cell[][] {
  const first = text.split(/\r?\n/, 1)[0] ?? '';
  const sep = [',', ';', '\t'].sort((a, b) => first.split(b).length - first.split(a).length)[0]!;
  const rows: Cell[][] = [];
  let row: Cell[] = [];
  let cur = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') (cur += '"'), i++;
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === sep) row.push(cur.trim() || null), (cur = '');
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cur.trim() || null);
      rows.push(row);
      (row = []), (cur = '');
    } else cur += ch;
  }
  if (cur || row.length) row.push(cur.trim() || null), rows.push(row);
  return rows;
}

const blank = (v: Cell) => v === null || v === undefined || (typeof v === 'string' && !v.trim());

/** The header is the first row with at least two filled text cells; rows under it are data. */
function toSheet(name: string, data: Cell[][]): SheetMap | null {
  const h = data.findIndex((r) => r.filter((v) => typeof v === 'string' && v.trim()).length >= 2);
  if (h < 0) return null;
  const header = data[h]!;
  const rows = data
    .slice(h + 1)
    .map((cells, i) => ({ row: h + i + 2, cells }))
    .filter((r) => r.cells.some((v) => !blank(v)));
  if (!rows.length) return null;
  const columns = header
    .map((v, index) => ({ index, header: String(v ?? '').trim() }))
    .filter((c) => c.header)
    .map((c) => {
      const sample = rows.find((r) => !blank(r.cells[c.index] ?? null))?.cells[c.index] ?? null;
      return { ...c, sample, field: guessField(c.header, sample) };
    });
  return { name, columns, rows };
}

/** Abziyar's suggestion for a column, from its header and one value (م۱۲-۲ note 1). */
export function guessField(header: string, sample: Cell): Field | null {
  const h = header.replace(/\s+/g, ' ');
  if (/بیومس|زی‌?توده|fcr|ضریب|بازماندگی|survival|تعداد میگو/i.test(h)) return 'calc';
  if (/تاریخ/.test(h)) return /ذخیره|رهاسازی|کشت/.test(h) ? 'stockedOn' : 'date';
  if (/اکسیژن|^do\b|\bdo\b/i.test(h)) {
    if (/صبح/.test(h)) return 'oxygenAm';
    if (/عصر|شب/.test(h)) return 'oxygenPm';
    return typeof sample === 'string' && /\d\s*[-–/]\s*\d/.test(digits(sample)) ? 'oxygenAmPm' : 'oxygenAm';
  }
  if (/دما|حرارت/.test(h)) return 'temp';
  if (/لارو|پست|ذخیره/.test(h)) return 'stockedCount';
  if (/برداشت|صید/.test(h)) return 'harvestKg';
  if (/نام|نوع/.test(h) && /خوراک|غذا/.test(h)) return 'item';
  if (/غذا|تناژ|خوراک روز/.test(h)) return 'feedKg';
  if (/ورود|خرید|دریافت/.test(h)) return 'stockIn';
  if (/مصرف|خروج/.test(h)) return 'stockOut';
  if (/گردش|موجودی|مقدار/.test(h)) return 'stockKg';
  if (/بیومتری|زیست|وزن/.test(h)) return 'avgG';
  if (/استخر|لاینر|حوضچه/.test(h)) return 'pond';
  return null;
}

// ————— values —————

const digits = (s: string) =>
  s.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));

export type Num = { ok: number } | { bad: string; suggestion: number | null } | null;
/** A number cell; «۱۲۵-» (a minus typed after the number) is a number kept as text, with its suggestion. */
export function readNumber(v: Cell): Num {
  if (blank(v)) return null;
  if (typeof v === 'number') return Number.isFinite(v) ? { ok: v } : { bad: String(v), suggestion: null };
  const s = digits(String(v)).trim().replace(/[٬,](?=\d{3}\b)/g, '').replace(/[٫]/g, '.').replace(/\s+/g, '');
  if (/^-?\d+(\.\d+)?$/.test(s)) return { ok: Number(s) };
  const tail = /^(\d+(?:\.\d+)?)-$/.exec(s);
  if (tail) return { bad: String(v), suggestion: -Number(tail[1]) };
  return { bad: String(v), suggestion: null };
}

/** «۳٫۱-۲٫۸»: two readings in one cell (م۱۲-۲ note 3). */
export function readPair(v: Cell): [number, number] | null {
  if (blank(v)) return null;
  if (typeof v === 'number') return [v, NaN];
  const parts = digits(String(v)).replace(/٫/g, '.').split(/\s*[-–/|]\s*/).filter(Boolean);
  if (parts.length !== 2) return null;
  const [a, b] = parts.map(Number) as [number, number];
  return Number.isFinite(a) && Number.isFinite(b) ? [a, b] : null;
}

const persianParts = (t: number) => {
  const p = new Intl.DateTimeFormat('en-u-ca-persian-nu-latn', { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: 'UTC' })
    .formatToParts(new Date(t));
  const n = (k: string) => Number(p.find((x) => x.type === k)?.value);
  return [n('year'), n('month'), n('day')] as const;
};
const doy = (m: number, d: number) => (m <= 6 ? (m - 1) * 31 : 186 + (m - 7) * 30) + d;
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);

/** A Jalali day to a Gregorian ISO day, or null when there is no such day (۳۰ اسفند of a common year, month ۱۳). */
export function jalaliToIso(jy: number, jm: number, jd: number): string | null {
  if (jm < 1 || jm > 12 || jd < 1 || jd > 31 || (jm > 6 && jd > 30)) return null;
  let t = Date.UTC(jy + 621, 2, 21) + (doy(jm, jd) - 1) * DAY;
  for (let i = 0; i < 4; i++) {
    const [y, m, d] = persianParts(t);
    const diff = (jy - y) * 365 + doy(jm, jd) - doy(m, d);
    if (!diff) return iso(t);
    t += diff * DAY;
  }
  return null;
}
export function isoToJalali(day: string) {
  const [y, m, d] = persianParts(Date.parse(day));
  return faDigits(`${y}/${String(m).padStart(2, '0')}/${String(d).padStart(2, '0')}`);
}

/** Years a farm's history can be in: 1390 to 1410 (2011 to 2032). */
const inRange = (day: string) => day >= '2011-03-21' && day <= '2032-03-20';

export type DateRead = { ok: string } | { bad: string; suggestion: string | null } | null;
export function readDate(v: Cell): DateRead {
  if (blank(v)) return null;
  if (v instanceof Date) {
    const day = iso(v.getTime());
    return inRange(day) ? { ok: day } : { bad: isoToJalali(day), suggestion: null };
  }
  if (typeof v === 'number' && v > 30000 && v < 60000) return readDate(new Date(Date.UTC(1899, 11, 30) + v * DAY));
  const s = digits(String(v)).trim();
  const m = /^(\d{2,4})[/\-.](\d{1,2})[/\-.](\d{1,2})$/.exec(s);
  if (!m) return { bad: String(v), suggestion: null };
  let [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (y < 100) y += 1400;
  if (y > 1900) {
    const t = Date.UTC(y, mo - 1, d);
    const day = iso(t);
    return Number(day.slice(5, 7)) === mo && inRange(day) ? { ok: day } : { bad: String(v), suggestion: null };
  }
  const day = jalaliToIso(y, mo, d);
  if (day && inRange(day)) return { ok: day };
  // «۱۴۴۰/۰۸/۰۱»: two year digits swapped; offered when the swap gives a day in range (م۱۲-۳).
  const ys = String(y);
  for (const alt of [ys.slice(0, 2) + ys[3] + ys[2], ys[0] + ys[2] + ys[1] + ys[3]]) {
    const again = jalaliToIso(Number(alt), mo, d);
    if (again && inRange(again)) return { bad: String(v), suggestion: isoToJalali(again) };
  }
  return { bad: String(v), suggestion: null };
}

// ————— what the page shows —————

const fa = (n: number, decimals?: number) => formatNumber(n, decimals === undefined ? {} : { decimals });
export function showCell(v: Cell) {
  if (blank(v)) return '—';
  if (v instanceof Date) return isoToJalali(iso(v.getTime()));
  if (typeof v === 'number') return fa(v);
  return faDigits(String(v));
}
/** م۱۲-۲ «وارد می‌شود»: the sample as Abziyar will keep it. */
export function preview(field: Field | null, v: Cell): string {
  if (!field || field === 'skip') return '—';
  if (field === 'calc') return '—';
  if (field === 'date' || field === 'stockedOn') {
    const d = readDate(v);
    return d && 'ok' in d
      ? new Intl.DateTimeFormat('fa-IR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(d.ok))
      : '—';
  }
  if (field === 'pond' || field === 'item') return showCell(v);
  if (field === 'oxygenAmPm' || field === 'oxygenPmAm') {
    const p = readPair(v);
    if (!p) return '—';
    const [am, pm] = field === 'oxygenAmPm' ? p : [p[1], p[0]];
    return 'صبح ' + fa(am) + ' | عصر ' + fa(pm);
  }
  const n = readNumber(v);
  if (!n || !('ok' in n)) return '—';
  const unit: Partial<Record<Field, string>> = {
    feedKg: ' کیلو', avgG: ' گرم', harvestKg: ' کیلو', stockKg: ' کیلو', stockIn: ' کیلو', stockOut: ' کیلو', stockedCount: ' قطعه',
    temp: ' درجه', oxygenAm: '', oxygenPm: '',
  };
  return fa(n.ok) + (unit[field] ?? '');
}

/** Pond names in the file: the pond column's values, or the sheet's own name when it has none. */
export function filePonds(info: FileInfo, excluded: Kind[]): { name: string; rows: number }[] {
  const out = new Map<string, number>();
  for (const s of info.sheets) {
    const fields = active(s, excluded);
    if (!fields.some((c) => pondLevel(c.field))) continue;
    const col = fields.find((c) => c.field === 'pond');
    for (const r of s.rows) {
      const name = col ? String(r.cells[col.index] ?? '').trim() : s.name;
      if (name) out.set(name, (out.get(name) ?? 0) + 1);
    }
  }
  return [...out].map(([name, rows]) => ({ name, rows }));
}
const pondLevel = (f: Field | null) =>
  !!f && !['date', 'pond', 'item', 'stockKg', 'stockIn', 'stockOut', 'calc', 'skip'].includes(f);
/** Columns still in play: a kind the owner marked as not in the file leaves its columns out. */
const active = (s: SheetMap, excluded: Kind[]) =>
  s.columns.map((c) => (c.field && excluded.includes(kindOf(c.field)!) ? { ...c, field: 'skip' as Field } : c));

const norm = (s: string) =>
  digits(s).toLowerCase().replace(/استخر|لاینر|حوضچه|pond|شماره|\s|_|-/g, '').replace(/ي/g, 'ی').replace(/ك/g, 'ک');
/** «لاینر ۱» → «استخر ۱»: the same number (and letter) matches; a reservoir is suggested «وارد نشود». */
export function matchPonds(names: string[], ponds: { id: string; label: string }[]): PondMap {
  const map: PondMap = {};
  for (const n of names) {
    if (/رزروار|مخزن|ذخیره آب|reservoir/i.test(n)) {
      map[n] = 'skip';
      continue;
    }
    const k = norm(n);
    const hit = ponds.find((p) => norm(p.label) === k || norm(pondTitle(p.label)) === k);
    map[n] = hit && k ? hit.id : null;
  }
  return map;
}

/** Detected kinds of history (م۱۲-۱ «این فایل چه دارد؟»). */
export function fileKinds(info: FileInfo): Kind[] {
  const fields = new Set(info.sheets.flatMap((s) => s.columns.map((c) => c.field)));
  return KINDS.filter((k) => k.fields.some((f) => fields.has(f))).map((k) => k.key);
}

// ————— building records —————

export type Rec =
  | { kind: 'cycle'; pondId: string; date: string; data: { stockedOn: string; endedOn: string | null; stockedCount: number | null }; warning?: string | null }
  | { kind: 'feeding'; pondId: string; date: string; data: { kg: number }; warning?: string | null }
  | { kind: 'water'; pondId: string; date: string; data: { oxygenAm?: number | null; oxygenPm?: number | null; temp?: number | null }; warning?: string | null }
  | { kind: 'biometry'; pondId: string; date: string; data: { avgG: number }; warning?: string | null }
  | { kind: 'harvest'; pondId: string; date: string; data: { kg: number }; warning?: string | null }
  | { kind: 'stock'; pondId: null; date: string; data: { item: string; kg: number }; warning?: string | null };

/**
 * A row to fix before it is imported (م۱۲-۳). `draft` is what the row becomes once fixed: its records with the bad
 * value left out, and where the fixed value goes. A duplicate group lists one draft record per row.
 */
export type Problem = {
  id: string;
  sheet: string;
  row: number;
  where: string;
  value: string;
  issue: string;
  suggestion: string | null;
  draft: { type: 'date' | 'number' | 'dup' | 'count'; records: Rec[]; target?: { rec: number; key: string }; rows?: number[]; pond?: string };
};
export type Built = {
  records: Rec[];
  problems: Problem[];
  ok: number;
  warn: number;
  skipped: number;
  skippedPonds: string[];
};

const WARN = { count: 'تعداد ذخیره‌سازی خالی', oxygen: 'اکسیژن بیرون از اندازه معمول' };

export function build(info: FileInfo, ponds: PondMap, excluded: Kind[], pondLabel: (id: string) => string): Built {
  const records: Rec[] = [];
  const problems: Problem[] = [];
  let ok = 0;
  let warn = 0;
  let skipped = 0;
  const skippedPonds = new Set<string>();
  /** Per pond: the stocked count and stocking day from the file, and every day with data. */
  const per = new Map<string, { days: string[]; count: number | null; on: string | null; harvests: string[] }>();
  const pondInfo = (id: string) => per.get(id) ?? (per.set(id, { days: [], count: null, on: null, harvests: [] }), per.get(id)!);

  for (const s of info.sheets) {
    const cols = active(s, excluded).filter((c) => c.field && c.field !== 'skip' && c.field !== 'calc');
    const col = (f: Field) => cols.find((c) => c.field === f);
    const pondCol = col('pond');
    const hasPondData = cols.some((c) => pondLevel(c.field));
    const stockCols = cols.filter((c) => ['item', 'stockKg', 'stockIn', 'stockOut'].includes(c.field!));
    for (const r of s.rows) {
      const where = s.name + '، سطر ' + faDigits(r.row);
      const cell = (f: Field) => {
        const c = col(f);
        return c ? (r.cells[c.index] ?? null) : null;
      };
      const pondName = pondCol ? String(cell('pond') ?? '').trim() : s.name;
      const pond = hasPondData ? ponds[pondName] : undefined;
      if (hasPondData && pond === 'skip' && !stockCols.length) {
        skipped++;
        skippedPonds.add(pondName);
        continue;
      }
      const date = readDate(cell('date'));
      const out: Rec[] = [];
      let bad: Problem | null = null;
      let flagged = false;
      const numberProblem = (f: Field, n: { bad: string; suggestion: number | null }, rec: number, key: string) => {
        bad ??= {
          id: s.name + ':' + r.row + ':' + f,
          sheet: s.name,
          row: r.row,
          where,
          value: '«' + faDigits(n.bad) + '»',
          issue: n.suggestion !== null ? 'عدد به شکل متن' : 'عدد خوانده نشد',
          suggestion: n.suggestion !== null ? (n.suggestion < 0 ? 'منفی ' + fa(-n.suggestion) : fa(n.suggestion)) + ' کیلو' : null,
          draft: { type: 'number', records: [], target: { rec, key } },
        };
      };
      if (hasPondData && typeof pond === 'string' && pond !== 'skip') {
        const pi = pondInfo(pond);
        const num = (f: Field) => readNumber(cell(f));
        const feed = num('feedKg');
        if (feed && 'ok' in feed) out.push({ kind: 'feeding', pondId: pond, date: '', data: { kg: Math.abs(feed.ok) } });
        else if (feed) out.push({ kind: 'feeding', pondId: pond, date: '', data: { kg: 0 } }), numberProblem('feedKg', feed, out.length - 1, 'kg');
        const avg = num('avgG');
        if (avg && 'ok' in avg && avg.ok > 0) out.push({ kind: 'biometry', pondId: pond, date: '', data: { avgG: avg.ok } });
        else if (avg && !('ok' in avg)) out.push({ kind: 'biometry', pondId: pond, date: '', data: { avgG: 0 } }), numberProblem('avgG', avg, out.length - 1, 'avgG');
        const water: { oxygenAm?: number | null; oxygenPm?: number | null; temp?: number | null } = {};
        const pairCol = col('oxygenAmPm') ?? col('oxygenPmAm');
        if (pairCol) {
          const p = readPair(r.cells[pairCol.index] ?? null);
          if (p) {
            const [a, b] = pairCol.field === 'oxygenAmPm' ? p : [p[1], p[0]];
            if (Number.isFinite(a)) water.oxygenAm = a;
            if (Number.isFinite(b)) water.oxygenPm = b;
          }
        }
        for (const [f, k] of [['oxygenAm', 'oxygenAm'], ['oxygenPm', 'oxygenPm'], ['temp', 'temp']] as const) {
          const n = num(f);
          if (n && 'ok' in n) water[k] = n.ok;
        }
        if (Object.keys(water).length) {
          if ([water.oxygenAm, water.oxygenPm].some((o) => o != null && o > 20)) flagged = true;
          const safe = {
            ...water,
            ...(water.oxygenAm != null && water.oxygenAm > 30 ? { oxygenAm: null } : {}),
            ...(water.oxygenPm != null && water.oxygenPm > 30 ? { oxygenPm: null } : {}),
            ...(water.temp != null && (water.temp > 50 || water.temp < 0) ? { temp: null } : {}),
          };
          out.push({ kind: 'water', pondId: pond, date: '', data: safe, ...(flagged ? { warning: WARN.oxygen } : {}) });
        }
        const harvest = num('harvestKg');
        if (harvest && 'ok' in harvest && harvest.ok > 0) out.push({ kind: 'harvest', pondId: pond, date: '', data: { kg: harvest.ok } });
        const count = num('stockedCount');
        if (count && 'ok' in count && count.ok > 0 && pi.count === null) pi.count = Math.round(count.ok);
        const on = readDate(cell('stockedOn'));
        if (on && 'ok' in on && !pi.on) pi.on = on.ok;
      }
      if (stockCols.length) {
        const item = String(cell('item') ?? '').trim() || 'خوراک';
        const read = (f: Field) => readNumber(cell(f));
        const net = read('stockKg');
        const into = read('stockIn');
        const outOf = read('stockOut');
        const val = (n: Num) => (n && 'ok' in n ? n.ok : 0);
        if (net && !('ok' in net)) out.push({ kind: 'stock', pondId: null, date: '', data: { item, kg: 0 } }), numberProblem('stockKg', net, out.length - 1, 'kg');
        else {
          const kg = net ? val(net) : val(into) - Math.abs(val(outOf));
          if (into && !('ok' in into)) out.push({ kind: 'stock', pondId: null, date: '', data: { item, kg: -Math.abs(val(outOf)) } }), numberProblem('stockIn', into, out.length - 1, 'kg');
          else if (outOf && !('ok' in outOf)) out.push({ kind: 'stock', pondId: null, date: '', data: { item, kg: val(into) } }), numberProblem('stockOut', outOf, out.length - 1, 'kg');
          else if (kg) out.push({ kind: 'stock', pondId: null, date: '', data: { item, kg } });
        }
      }
      if (!out.length) continue;
      if (!date || !('ok' in date)) {
        // A row with no day cannot be placed; a wrong one is fixed with the suggestion (م۱۲-۳ «تاریخ ناممکن»).
        problems.push({
          id: s.name + ':' + r.row + ':date',
          sheet: s.name,
          row: r.row,
          where,
          value: date ? faDigits(date.bad) : '—',
          issue: date ? 'تاریخ ناممکن' : 'تاریخ خالی',
          suggestion: date?.suggestion ?? null,
          draft: { type: 'date', records: out },
        });
        continue;
      }
      for (const o of out) o.date = date.ok;
      if (bad) {
        const p = bad as Problem;
        p.draft.records = out;
        problems.push(p);
        continue;
      }
      for (const o of out) {
        if (o.pondId) {
          const pi = pondInfo(o.pondId);
          pi.days.push(o.date);
          if (o.kind === 'harvest') pi.harvests.push(o.date);
        }
        records.push(o);
      }
      if (flagged) warn++;
      else ok++;
    }
  }

  // Exact repeats of a harvest (the same pond, day and weight) are asked about, not imported twice (م۱۲-۳ «تکراری؟»).
  const seen = new Map<string, number[]>();
  records.forEach((r, i) => {
    if (r.kind !== 'harvest') return;
    const k = r.pondId + r.date + r.data.kg;
    seen.set(k, [...(seen.get(k) ?? []), i]);
  });
  const drop = new Set<number>();
  const groups = [...seen.values()].filter((g) => g.length > 1);
  for (const g of groups) {
    const recs = g.map((i) => records[i]!);
    g.forEach((i) => drop.add(i));
    const first = recs[0] as Extract<Rec, { kind: 'harvest' }>;
    problems.push({
      id: 'dup:' + g.join(','),
      sheet: 'برداشت',
      row: 0,
      where: 'برداشت، ' + faDigits(g.length) + ' ردیف یکسان',
      value: pondTitle(pondLabel(first.pondId)) + ' | ' + dayLabel(first.date) + ' | هر کدام ' + fa(first.data.kg) + ' کیلو',
      issue: 'تکراری؟',
      suggestion: null,
      draft: { type: 'dup', records: recs },
    });
    ok -= g.length;
  }
  const kept = records.filter((_, i) => !drop.has(i));

  // Cycles: from the stocking day (or the first day with data) to the last harvest; a gap of 30 days starts a new one.
  for (const [pondId, pi] of per) {
    const days = [...new Set(pi.days)].sort();
    if (!days.length) continue;
    const runs: string[][] = [[]];
    for (const d of days) {
      const run = runs[runs.length - 1]!;
      if (run.length && Date.parse(d) - Date.parse(run[run.length - 1]!) > 30 * DAY) runs.push([d]);
      else run.push(d);
    }
    runs.forEach((run, i) => {
      const start = i === 0 && pi.on && pi.on <= run[0]! ? pi.on : run[0]!;
      const end = run[run.length - 1]!;
      const harvested = pi.harvests.filter((h) => h >= start && h <= end).sort().pop() ?? null;
      const count = i === 0 ? pi.count : null;
      const rec: Rec = { kind: 'cycle', pondId, date: start, data: { stockedOn: start, endedOn: harvested ?? end, stockedCount: count } };
      if (count === null) {
        // Imported anyway, but survival and biomass stay «قابل محاسبه نیست» (م۱۲-۳ note 3); the count can be typed here.
        rec.warning = WARN.count;
        warn++;
        problems.push({
          id: 'count:' + pondId + ':' + start,
          sheet: '',
          row: 0,
          where: pondTitle(pondLabel(pondId)),
          value: WARN.count,
          issue: 'بازماندگی قابل محاسبه نیست',
          suggestion: null,
          draft: { type: 'count', records: [rec], pond: pondId },
        });
      }
      kept.push(rec);
    });
  }
  return { records: kept, problems, ok, warn, skipped, skippedPonds: [...skippedPonds] };
}

export function dayLabel(day: string) {
  return new Intl.DateTimeFormat('fa-IR', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(day));
}

/**
 * Applies the owner's answer to a problem: a day, a number, a stocked count, or which repeated rows stay. Returns the
 * records to import, or null while the answer is not usable.
 */
export function resolve(p: Problem, answer: string | number[]): Rec[] | null {
  const recs = p.draft.records.map((r) => ({ ...r, data: { ...r.data } }) as Rec);
  if (p.draft.type === 'dup') {
    const keep = answer as number[];
    return keep.length ? keep.map((i) => recs[i]!).filter(Boolean) : null;
  }
  const text = String(answer).trim();
  if (!text) return null;
  if (p.draft.type === 'date') {
    const d = readDate(text);
    if (!d || !('ok' in d)) return null;
    for (const r of recs) r.date = d.ok;
    return recs;
  }
  const n = readNumber(digits(text).replace(/^منفی\s*/, '-').replace(/\s*(کیلو|گرم|قطعه)$/, ''));
  if (!n || !('ok' in n)) return null;
  if (p.draft.type === 'count') {
    if (n.ok <= 0) return null;
    const c = recs[0] as Extract<Rec, { kind: 'cycle' }>;
    c.data.stockedCount = Math.round(n.ok);
    c.warning = null;
    return [c];
  }
  const t = p.draft.target!;
  const r = recs[t.rec]!;
  (r.data as Record<string, number>)[t.key] = r.kind === 'stock' ? n.ok : Math.abs(n.ok);
  if (r.kind === 'biometry' && r.data.avgG <= 0) return null;
  return recs;
}

/** A CSV the owner opens in Excel: «دریافت قالب آبزیار» and «دریافت فهرست مشکلات». */
export function download(name: string, rows: (string | number)[][]) {
  const text = '﻿' + rows.map((r) => r.map((v) => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export const TEMPLATE = [
  ['تاریخ', 'استخر', 'غذای روز (کیلو)', 'میانگین وزن (گرم)', 'اکسیژن صبح', 'اکسیژن عصر', 'دمای آب', 'تعداد ذخیره‌سازی', 'برداشت (کیلو)'],
  ['۱۴۰۴/۰۲/۱۶', 'استخر ۱', '۵٫۵', '۰٫۰۳', '۳٫۱', '۲٫۸', '۲۸', '۲۵۰۰۰۰', ''],
];
