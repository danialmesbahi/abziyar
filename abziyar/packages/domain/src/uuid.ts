/**
 * RFC 9562 UUID version 7: 48-bit Unix ms timestamp + random bits. Phones
 * create record ids offline with this, so ids are unique without the server
 * and sort by creation time. Same layout as the database's uuidv7().
 */
export function uuidv7(
  now: number = Date.now(),
  fillRandom: (b: Uint8Array<ArrayBuffer>) => void = (b) => {
    // Web Crypto: Node 19+, browsers; React Native gets it from expo-crypto's polyfill.
    (globalThis as unknown as { crypto: { getRandomValues(b: Uint8Array<ArrayBuffer>): unknown } }).crypto.getRandomValues(b);
  },
): string {
  const b = new Uint8Array(new ArrayBuffer(16));
  fillRandom(b);
  let ms = Math.floor(now);
  for (let i = 5; i >= 0; i--) {
    b[i] = ms % 256;
    ms = Math.floor(ms / 256);
  }
  b[6] = ((b[6] ?? 0) & 0x0f) | 0x70;
  b[8] = ((b[8] ?? 0) & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/** The creation time encoded in a v7 id (ms since epoch). */
export function uuidv7Time(id: string): number {
  return Number.parseInt(id.replace(/-/g, '').slice(0, 12), 16);
}
