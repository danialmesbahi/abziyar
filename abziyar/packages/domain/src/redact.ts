import { toAsciiDigits } from './mobile';

/**
 * Error reports leave the phone. Before they do, and again on the server,
 * anything that could describe a farm is removed: readings and other numbers,
 * phone numbers, ids, names and Persian text, emails and tokens. What stays is
 * the shape of the error (its type, the code that failed and where).
 */

/** Longest stored text per field, after redaction. */
export const CLIENT_ERROR_LIMITS = { message: 500, stack: 4000, stackLines: 30, route: 200 } as const;

/** Stands in for a kept stack position while the rest of the line is redacted. */
const KEPT = '\u0000';
const SENSITIVE_KEYS =
  'name|fullName|firstName|lastName|accountName|farmName|pondName|label|mobile|phone|tel|email|note|skipNote|address|iban|sheba|code|token|password';

/** Arabic-script words (Persian names, pond labels, farm names), joined across spaces and ZWNJ. */
const ARABIC_RUN = /[؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿][؀-ۿݐ-ݿﭐ-﷿ﹰ-﻿‌\s]*/g;

/** A stack frame line: keep its `:line:column` so the failing code can be found. */
const FRAME = /^\s*at\s|@|\.(?:js|mjs|cjs|ts|tsx|bundle)\b/;
const POSITION = /:\d+(?::\d+)?(?=\)|\s|$)/g;

function redactLine(line: string, keepPositions: boolean): string {
  const kept: string[] = [];
  let s = line;
  if (keepPositions) {
    s = s.replace(POSITION, (m) => {
      kept.push(m);
      return KEPT;
    });
  }
  s = s
    // Tokens first: they contain digits and dots.
    .replace(/\beyJ[\w-]+\.[\w-]+\.[\w-]*/g, '<token>')
    .replace(/\bBearer\s+\S+/gi, 'Bearer <token>')
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '<email>')
    .replace(/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi, '<id>')
    .replace(
      new RegExp(`(["']?)\\b(${SENSITIVE_KEYS})\\1(\\s*[:=]\\s*)("[^"]*"|'[^']*'|[^\\s,;}&)]+)`, 'gi'),
      '$1$2$1$3<redacted>',
    )
    // Phone numbers: seven or more digits, possibly grouped («0912 345 6789», +98-912-…).
    .replace(/(?:\+|\b00)?\d(?:[\s\-()]*\d){6,}/g, '<phone>')
    .replace(ARABIC_RUN, (m) => (m.endsWith(' ') ? '<fa> ' : '<fa>'))
    // Remaining numbers (readings such as 4.2 mg/L, 12.5 kg, 400000 fish), but not
    // digits that are part of a word (Int32Array, utf8, v1).
    .replace(/(?<![A-Za-z_$\d.<])[-+]?\d+(?:[.,]\d+)?/g, '#');
  let i = 0;
  return keepPositions ? s.replace(/\u0000/g, () => kept[i++] ?? '') : s;
}

/**
 * Removes farm data from an error message, stack or route. With `stack`, the
 * `:line:column` of each frame survives; the first line (which repeats the
 * message) is redacted like a message.
 */
export function redactErrorText(text: string, opts: { stack?: boolean; max?: number } = {}): string {
  const ascii = toAsciiDigits(text.replace(/\u0000/g, '')).replace(/\u066b/g, '.').replace(/\u066c/g, ',');
  const lines = ascii.split(/\r?\n/);
  const out = (opts.stack ? lines.slice(0, CLIENT_ERROR_LIMITS.stackLines) : lines).map((l) =>
    redactLine(l, !!opts.stack && FRAME.test(l)),
  );
  const joined = out.join('\n');
  const max = opts.max ?? (opts.stack ? CLIENT_ERROR_LIMITS.stack : CLIENT_ERROR_LIMITS.message);
  return joined.length > max ? joined.slice(0, max - 1) + '…' : joined;
}
