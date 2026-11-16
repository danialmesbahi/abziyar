import { expect, it } from 'vitest';
import { uuidv7, uuidv7Time } from './uuid';

it('is a valid v7 uuid carrying its timestamp', () => {
  const t = Date.UTC(2026, 10, 16, 12, 0, 0);
  const id = uuidv7(t);
  expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  expect(uuidv7Time(id)).toBe(t);
});

it('sorts by creation time', () => {
  const a = uuidv7(1_000_000);
  const b = uuidv7(1_000_001);
  expect(a < b).toBe(true);
});
