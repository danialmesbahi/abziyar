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
