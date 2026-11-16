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
