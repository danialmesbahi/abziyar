/**
 * Iranian mobile numbers as people type them («۰۹۱۲ ۳۴۵ ۶۷۸۹», 09123456789,
 * +98 912…, 0098912…, 912…) normalised to E.164 (+989123456789).
 * Returns null when the input is not an Iranian mobile number.
 */
export function normalizeIranMobile(input: string): string | null {
  const ascii = toAsciiDigits(input).replace(/[\s\-().‌‏‎]/g, '');
  const m = /^(?:\+98|0098|98|0)?(9\d{9})$/.exec(ascii);
  return m ? `+98${m[1]}` : null;
}

/** Persian (۰–۹) and Arabic-Indic (٠–٩) digits to ASCII. */
export function toAsciiDigits(s: string): string {
  return s.replace(/[۰-۹٠-٩]/g, (d) => {
    const c = d.charCodeAt(0);
    return String(c >= 0x06f0 ? c - 0x06f0 : c - 0x0660);
  });
}

/** ASCII digits to Persian (۰–۹) for display. Decimal point becomes «٫». */
export function toPersianDigits(s: string | number): string {
  return String(s)
    .replace(/(\d)\.(\d)/g, '$1٫$2')
    .replace(/\d/g, (d) => String.fromCharCode(0x06f0 + Number(d)));
}

/** +989123456789 → «۰۹۱۲ ۳۴۵ ۶۷۸۹» for display. */
export function formatIranMobile(e164: string, persian = true): string {
  const m = /^\+98(9\d{2})(\d{3})(\d{4})$/.exec(e164);
  const s = m ? `0${m[1]} ${m[2]} ${m[3]}` : e164;
  return persian ? toPersianDigits(s) : s;
}

/**
 * A mobile number as it is being typed: grouped 4 3 4 (۰۹۱۲ ۳۴۵ ۶۷۸۹) at every keystroke, with the leading 0
 * added when the person starts at 9, and +98 / 0098 turned into 0. Persian digits, at most 11 of them.
 */
export function typeIranMobile(input: string): string {
  const raw = toAsciiDigits(input).trim();
  let d = raw.replace(/\D/g, '');
  // A country code still being typed stays as typed (+۹, ۰۰۹) until the national number starts.
  const code = raw.startsWith('+') ? '98' : d.startsWith('00') ? '0098' : null;
  if (code && code.startsWith(d)) return toPersianDigits((raw.startsWith('+') ? '+' : '') + d);
  if (code && d.startsWith(code)) d = '0' + d.slice(code.length);
  else if (d.length > 11 && d.startsWith('98')) d = '0' + d.slice(2);
  if (d.startsWith('9')) d = '0' + d;
  d = d.slice(0, 11);
  const groups = [d.slice(0, 4), d.slice(4, 7), d.slice(7)].filter(Boolean);
  return toPersianDigits(groups.join(' '));
}
