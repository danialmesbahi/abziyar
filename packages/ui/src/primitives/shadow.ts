/** Splits a CSS box-shadow list into its drop and inset parts (commas inside rgba() are kept). */
export function splitShadow(value: string): { drop: string; inset: string } {
  const parts: string[] = [];
  let depth = 0;
  let cur = '';
  for (const ch of value) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ',' && depth === 0) {
      parts.push(cur.trim());
      cur = '';
    } else cur += ch;
  }
  if (cur.trim()) parts.push(cur.trim());
  return {
    drop: parts.filter((p) => !p.startsWith('inset')).join(', '),
    inset: parts.filter((p) => p.startsWith('inset')).join(', '),
  };
}

/** Joins box-shadow parts, skipping empty ones. */
export const shadowList = (...parts: (string | false | undefined | null)[]) => parts.filter(Boolean).join(', ') || undefined;

/** An inset hairline ring, the design system's way of drawing control edges and status rings. */
export const ring = (width: number, color: string) => `inset 0 0 0 ${width}px ${color}`;
