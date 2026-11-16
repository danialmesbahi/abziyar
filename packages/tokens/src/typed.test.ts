import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { colors, contrast, radius, size, type, version } from './typed';
// @ts-expect-error plain JS build script without types
import { render, SOURCE, TARGET } from '../scripts/generate.mjs';

const json = JSON.parse(readFileSync(new URL('./tokens.json', import.meta.url), 'utf8'));

it('typed.generated.ts is up to date with tokens.json (run `pnpm --filter @abziyar/tokens generate`)', () => {
  expect(readFileSync(TARGET, 'utf8')).toBe(render(JSON.parse(readFileSync(SOURCE, 'utf8'))));
});
const themes = ['day', 'night'] as const;

describe('generated tokens match tokens.json', () => {
  it('has the same version and every colour', () => {
    expect(version).toBe(json.version);
    for (const c of json.color.tokens) {
      const k = c.name.replace(/-([a-z0-9])/g, (_: string, x: string) => x.toUpperCase()) as keyof typeof colors.day;
      expect(colors.day[k]).toBe(c.value.day);
      expect(colors.night[k]).toBe(c.value.night ?? c.value.day);
    }
  });
  it('keeps the final UI v19 measurements', () => {
    expect(colors.day.primary).toBe('#027493');
    expect(colors.day.onPrimary).toBe('#FFFFFF');
    expect(size.field).toBe(48);
    expect(size.fieldNumber).toBe(56);
    expect(type.numEntry.fontSize).toBe(24);
    expect(size.row).toBe(46);
    expect(radius.card).toBe(22);
    expect(radius['2xl']).toBe(40);
    expect(size.tabbar).toBe(62);
  });
});

// text pairs the design system promises (usage notes); 4.5:1 for text, 3:1 for control edges and large glyphs
const TEXT: [keyof typeof colors.day, keyof typeof colors.day][] = [
  ['text', 'bg'], ['text', 'surface'], ['text', 'tile'], ['text', 'raised'],
  ['text2', 'bg'], ['text2', 'surface'], ['text2', 'tile'], ['text2', 'fill1'],
  ['text3', 'surface'], ['text3', 'bg'],
  ['accentText', 'surface'], ['accentText', 'bg'],
  ['onPrimary', 'primary'], ['onPrimary', 'primaryPressed'],
  ['crit', 'surface'], ['ok', 'surface'], ['warn', 'surface'],
  ['onWarnSolid', 'warnSolid'], ['onCritSolid', 'critSolid'], ['onOkSolid', 'okSolid'],
];
const EDGE: [keyof typeof colors.day, keyof typeof colors.day][] = [
  ['borderControl', 'surface'], ['focus', 'surface'], ['accentGraphic', 'surface'],
];

describe('contrast', () => {
  for (const th of themes) {
    for (const [fg, bg] of TEXT) {
      it(`${th}: ${fg} on ${bg} >= 4.5`, () => {
        expect(contrast(colors[th][fg], colors[th][bg])).toBeGreaterThanOrEqual(4.5);
      });
    }
    for (const [fg, bg] of EDGE) {
      it(`${th}: ${fg} on ${bg} >= 3`, () => {
        expect(contrast(colors[th][fg], colors[th][bg])).toBeGreaterThanOrEqual(3);
      });
    }
  }
  it('white label on danger >= 4.5 in both themes', () => {
    for (const th of themes) expect(contrast('#FFFFFF', colors[th].danger)).toBeGreaterThanOrEqual(4.5);
  });
});
