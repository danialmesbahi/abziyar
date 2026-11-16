import { expect, it } from 'vitest';
import { color, colors, radius, spacing, type } from './index';

it('exposes the v3.1 primary button colour with a white label in both themes', () => {
  expect(color('day', 'primary')).toBe('#027493');
  expect(color('night', 'primary')).toBe('#027493');
  expect(color('day', 'on-primary')).toBe('#FFFFFF');
});

it('every colour has a day and a night value', () => {
  expect(Object.keys(colors.day).sort()).toEqual(Object.keys(colors.night).sort());
  for (const v of [...Object.values(colors.day), ...Object.values(colors.night)]) expect(v).toMatch(/^(#|rgba)/);
});

it('parses sizes to numbers', () => {
  expect(spacing['space-4']).toBe(16);
  expect(radius['radius-card']).toBe(22);
  expect(type['headline']).toEqual({ fontSize: 17, lineHeight: 26, fontWeight: 600 });
});

it('unknown colours fail loudly', () => {
  expect(() => color('day', 'nope')).toThrow();
});
