import { describe, expect, it } from 'vitest';
import { normalizeIranMobile, toAsciiDigits } from './mobile';

describe('normalizeIranMobile', () => {
  it.each([
    ['09123456789', '+989123456789'],
    ['۰۹۱۲ ۳۴۵ ۶۷۸۹', '+989123456789'],
    ['٠٩١٢٣٤٥٦٧٨٩', '+989123456789'],
    ['+98 912 345 6789', '+989123456789'],
    ['00989123456789', '+989123456789'],
    ['989123456789', '+989123456789'],
    ['9123456789', '+989123456789'],
    ['0912-345-6789', '+989123456789'],
  ])('%s → %s', (input, expected) => {
    expect(normalizeIranMobile(input)).toBe(expected);
  });

  it.each(['', '02112345678', '0912345678', '091234567890', '+19123456789', 'abc'])('rejects %s', (input) => {
    expect(normalizeIranMobile(input)).toBeNull();
  });
});

it('toAsciiDigits', () => {
  expect(toAsciiDigits('روز ۱۲')).toBe('روز 12');
});

it('toPersianDigits and formatIranMobile', async () => {
  const { toPersianDigits, formatIranMobile } = await import('./mobile');
  expect(toPersianDigits('اکسیژن 5.2')).toBe('اکسیژن ۵٫۲');
  expect(formatIranMobile('+989123456789')).toBe('۰۹۱۲ ۳۴۵ ۶۷۸۹');
  expect(formatIranMobile('+989123456789', false)).toBe('0912 345 6789');
});

import { typeIranMobile as typed } from './mobile';
describe('typeIranMobile', () => {
  it('groups 4 3 4 while typing and adds the leading 0', () => {
    expect(typed('9')).toBe('۰۹');
    expect(typed('0912')).toBe('۰۹۱۲');
    expect(typed('09123')).toBe('۰۹۱۲ ۳');
    expect(typed('9123456789')).toBe('۰۹۱۲ ۳۴۵ ۶۷۸۹');
    expect(typed('۰۹۱۲ ۳۴۵ ۶۷۸۹۹')).toBe('۰۹۱۲ ۳۴۵ ۶۷۸۹');
    expect(typed('+989123456789')).toBe('۰۹۱۲ ۳۴۵ ۶۷۸۹');
    expect(typed('00989123456789')).toBe('۰۹۱۲ ۳۴۵ ۶۷۸۹');
    expect(typed('')).toBe('');
    expect(typed('+')).toBe('+');
    expect(typed('+۹۸')).toBe('+۹۸');
    expect(typed('+۹۸۹')).toBe('۰۹');
    expect(typed('00')).toBe('۰۰');
    expect(typed('0')).toBe('۰');
  });
});
