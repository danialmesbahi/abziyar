// Persian numerals and separators, as the design system writes them:
// digits ۰–۹, «٫» for the decimal point and «٬» for thousands, on every platform.

const FA = '۰۱۲۳۴۵۶۷۸۹';
const AR = '٠١٢٣٤٥٦٧٨٩';
export const DECIMAL = '٫';
export const THOUSANDS = '٬';

/** Turns Latin (and Arabic-Indic) digits into Persian digits; other characters stay. */
export function faDigits(input: string | number): string {
  return String(input).replace(/[0-9٠-٩]/g, (d) => {
    const i = d >= '0' && d <= '9' ? d.charCodeAt(0) - 48 : AR.indexOf(d);
    return FA[i]!;
  });
}

/**
 * Marks a run of numbers as right-to-left («۲٫۸ | ۲۸٫۴»). Persian digits are weak for bidi, so a value made
 * only of numbers and «|» otherwise lays out left to right and the first number lands on the left.
 */
export function rtlRun(input: string): string {
  return '\u200F' + input;
}

/** Turns Persian/Arabic digits and separators back into a plain Latin number string ("2.8"). */
export function latinDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String(FA.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(AR.indexOf(d)))
    .replace(/[٫,،]/g, '.')
    .replace(/[٬\s]/g, '');
}

/**
 * Formats a number for display: Persian digits, «٫» decimal, «٬» thousands.
 * `decimals` fixes the fraction length; by default up to 2 digits without trailing zeros.
 */
export function formatNumber(value: number, opts: { decimals?: number; grouping?: boolean } = {}): string {
  if (!Number.isFinite(value)) return '—';
  const { decimals, grouping = true } = opts;
  let s = decimals === undefined ? String(Math.round(Math.abs(value) * 100) / 100) : Math.abs(value).toFixed(decimals);
  // a value that rounds to zero is shown without a minus sign («۰», never «−۰»)
  const neg = value < 0 && /[1-9]/.test(s);
  let [int = '0', frac] = s.split('.');
  if (grouping && int.length > 3) int = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  s = (neg ? '−' : '') + int.replace(/,/g, THOUSANDS) + (frac ? DECIMAL + frac : '');
  return faDigits(s);
}

/** Parses what a person typed in a number field (Persian or Latin digits, «٫» or "."). NaN when empty or invalid. */
export function parseNumber(input: string): number {
  const s = latinDigits(input.trim()).split(THOUSANDS).join('');
  if (!/^-?\d*(\.\d*)?$/.test(s) || s === '' || s === '.' || s === '-') return NaN;
  return Number(s);
}

/**
 * Cleans the live text of a number field: keeps digits and one decimal separator,
 * shows them in Persian, and caps the fraction length.
 */
export function cleanNumberInput(input: string, maxDecimals = 2, grouped = false): string {
  const raw = latinDigits(input);
  const sign = /^[-−]/.test(raw) ? '-' : '';
  const s = raw.replace(/[^0-9.]/g, '');
  const [int = '', ...rest] = s.split('.');
  const hasDot = s.includes('.');
  const frac = rest.join('').slice(0, maxDecimals);
  const whole = grouped ? int.replace(/\B(?=(\d{3})+(?!\d))/g, THOUSANDS) : int;
  return faDigits(sign + whole + (hasDot && maxDecimals > 0 ? DECIMAL + frac : ''));
}
