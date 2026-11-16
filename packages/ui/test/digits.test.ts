import { describe, expect, it } from 'vitest';
import { cleanNumberInput, faDigits, formatNumber, latinDigits, parseNumber } from '../src/format/digits';

describe('Persian digits', () => {
  it('turns Latin and Arabic-Indic digits into Persian', () => {
    expect(faDigits('6:48')).toBe('۶:۴۸');
    expect(faDigits(1405)).toBe('۱۴۰۵');
    expect(faDigits('٣٫٦')).toBe('۳٫۶');
  });
  it('reads them back as a Latin number string', () => {
    expect(latinDigits('۳٫۶')).toBe('3.6');
    expect(latinDigits('۱٬۸۶۰')).toBe('1860');
    expect(latinDigits('5،2')).toBe('5.2');
  });
});

describe('formatNumber', () => {
  it('uses «٫» and «٬» like the final UI', () => {
    expect(formatNumber(1860)).toBe('۱٬۸۶۰');
    expect(formatNumber(12.4)).toBe('۱۲٫۴');
    expect(formatNumber(28, { decimals: 1 })).toBe('۲۸٫۰');
    expect(formatNumber(1860, { grouping: false })).toBe('۱۸۶۰');
  });
  it('drops trailing zeros by default and rounds to two places', () => {
    expect(formatNumber(4.0)).toBe('۴');
    expect(formatNumber(3.456)).toBe('۳٫۴۶');
  });
  it('shows a dash for values that cannot be shown', () => {
    expect(formatNumber(Number.NaN)).toBe('—');
    expect(formatNumber(Number.POSITIVE_INFINITY)).toBe('—');
  });
  it('writes negatives with a minus, but never «−۰» for a value that rounds to zero', () => {
    expect(formatNumber(-1.5)).toBe('−۱٫۵');
    expect(formatNumber(-0.001)).toBe('۰');
    expect(formatNumber(-0.04, { decimals: 1 })).toBe('۰٫۰');
    expect(formatNumber(-0.06, { decimals: 1 })).toBe('−۰٫۱');
  });
});

describe('number entry (records cannot be fixed later, so entry must be exact)', () => {
  it('parses Persian, Arabic and Latin input with either separator', () => {
    expect(parseNumber('۵٫۶')).toBe(5.6);
    expect(parseNumber('5.6')).toBe(5.6);
    expect(parseNumber(' ۲۸ ')).toBe(28);
  });
  it('rejects empty and malformed text instead of guessing', () => {
    for (const s of ['', '.', '٫', '-', '۵٫۶٫۱', 'abc', '۵a']) expect(parseNumber(s)).toBeNaN();
  });
  it('keeps one decimal separator, caps the fraction and shows Persian digits as you type', () => {
    expect(cleanNumberInput('5.67', 1)).toBe('۵٫۶');
    expect(cleanNumberInput('۵٫۶٫۷', 2)).toBe('۵٫۶۷');
    expect(cleanNumberInput('12a3')).toBe('۱۲۳');
    expect(cleanNumberInput('7.', 1)).toBe('۷٫');
    // whole-number fields drop a pasted fraction rather than gluing it on (7.5 must never become 75)
    expect(cleanNumberInput('7.5', 0)).toBe('۷');
  });
});
