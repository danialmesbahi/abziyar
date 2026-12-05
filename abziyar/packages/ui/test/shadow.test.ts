import { expect, it } from 'vitest';
import { ring, shadowList, splitShadow } from '../src/primitives/shadow';
import { shadows } from '@abziyar/tokens/typed';

it('splits the glass shadow into its hairline (inset) and lift (drop) parts, keeping rgba() intact', () => {
  const { drop, inset } = splitShadow(shadows.day.glass);
  expect(inset).toBe('inset 0 0 0 0.5px rgba(15,23,42,0.06)');
  expect(drop).toBe('0 1px 2px rgba(15,23,42,0.05), 0 8px 22px rgba(15,23,42,0.10)');
});

it('joins only the parts that are set', () => {
  expect(shadowList(false, 'a', undefined, 'b')).toBe('a, b');
  expect(shadowList(false, null)).toBeUndefined();
  expect(ring(2, '#027493')).toBe('inset 0 0 0 2px #027493');
});
