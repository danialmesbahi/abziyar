import { Children, useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { radius } from '@abziyar/tokens/typed';
import { useAz } from '../theme/ThemeProvider';
import { AzText } from '../primitives/AzText';
import { useInsideSurface } from './nesting';

export type Tone = 'default' | 'ok' | 'warn' | 'crit';
const TONE = { default: 'text', ok: 'ok', warn: 'warn', crit: 'crit' } as const;

/**
 * Stat tile (final UI p-stat): label 13, the number and its unit together in 22 bold with an optional tone,
 * an optional small outline tag («تخمینی») and one short grey line. Flat grey inside a card.
 */
export function StatTile({ label, value, unit, sub, tag, tone = 'default', desk, unavailable }: { unavailable?: boolean; label: string; value: string; unit?: string; sub?: string; tag?: string; tone?: Tone; desk?: boolean }) {
  const { c, shadow } = useAz();
  const nested = useInsideSurface() !== 'none';
  return (
    <View style={{ flex: 1, minWidth: 0, backgroundColor: nested ? c.fill1 : c.surface, borderRadius: radius.stat, paddingVertical: 12, paddingHorizontal: 14, gap: 2, boxShadow: nested ? undefined : shadow['1'] }}>
      <AzText variant="footnote" color="text2">{label}</AzText>
      <View style={{ flexDirection: 'row', alignItems: 'center', columnGap: 6, flexWrap: 'wrap' }}>
        <AzText variant={unavailable ? 'subhead' : desk ? 'numMetric' : 'numStat'} weight={unavailable ? 500 : undefined} color={unavailable ? 'text3' : TONE[tone]} style={unavailable ? { lineHeight: desk ? 36 : 30 } : undefined}>{unit ? `${value} ${unit}` : value}</AzText>
        {tag ? (
          <View style={{ borderRadius: 999, paddingHorizontal: 7, boxShadow: `inset 0 0 0 1px ${c.controlLine}`, backgroundColor: c.surface }}>
            <AzText variant="caption2" weight={600} color="text2" style={{ lineHeight: 18 }}>{tag}</AzText>
          </View>
        ) : null}
      </View>
      {sub ? <AzText variant="caption" weight={400} color="text3">{sub}</AzText> : null}
    </View>
  );
}

/**
 * A row of stat tiles that never squeezes them (Mahdi 2026-12-09: no label breaking mid-word, no clipped number).
 * It measures its own width and puts as many tiles on a line as fit at `min` points each (default 136, 156 with
 * `desk`), all of one width; the rest move to the next line and a short last line keeps the same tile width.
 * Text is never made smaller to fit.
 */
export function StatGrid({ children, min, desk, max, gap = 8 }: { children: ReactNode; min?: number; desk?: boolean; max?: number; gap?: number }) {
  const items = Children.toArray(children).filter(Boolean);
  const [width, setWidth] = useState(0);
  const least = min ?? (desk ? 156 : 136);
  const fit = width ? Math.max(1, Math.floor((width + gap) / (least + gap))) : items.length;
  const columns = Math.max(1, Math.min(items.length, max ?? items.length, fit));
  const rows: ReactNode[][] = [];
  for (let i = 0; i < items.length; i += columns) rows.push(items.slice(i, i + columns));
  return (
    <View style={{ gap }} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {rows.map((row, r) => (
        <View key={r} style={{ flexDirection: 'row', gap }}>
          {row}
          {rows.length > 1 && Array.from({ length: columns - row.length }, (_, i) => <View key={`p${i}`} style={{ flex: 1 }} />)}
        </View>
      ))}
    </View>
  );
}

export interface Fact {
  label: string;
  value: string;
  unit?: string;
  tone?: Tone;
}

/** Number tiles inside a card (efacts): grey, radius 14, label 13 and value 17 bold. Replaces cluttered hint lines. */
export function Facts({ items, columns = 2 }: { items: Fact[]; columns?: 2 | 3 }) {
  const { c } = useAz();
  const rows: Fact[][] = [];
  for (let i = 0; i < items.length; i += columns) rows.push(items.slice(i, i + columns));
  return (
    <View style={{ gap: 8 }}>
      {rows.map((row, r) => (
        <View key={r} style={{ flexDirection: 'row', gap: 8 }}>
          {row.map((f) => (
            <View key={f.label} style={{ flex: 1, minWidth: 0, backgroundColor: c.fill1, borderRadius: radius.md, paddingVertical: 10, paddingHorizontal: 12, gap: 2 }}>
              <AzText variant="footnote" color="text2" style={{ lineHeight: 18 }}>{f.label}</AzText>
              <View style={{ flexDirection: columns === 3 ? 'column' : 'row', alignItems: columns === 3 ? 'flex-start' : 'baseline', gap: columns === 3 ? 0 : 4 }}>
                <AzText variant="headline" weight={700} color={TONE[f.tone ?? 'default']} tabular style={{ lineHeight: 24 }}>{f.value}</AzText>
                {f.unit ? <AzText variant={columns === 3 ? 'caption' : 'footnote'} weight={500} color="text2" style={columns === 3 ? { lineHeight: 16 } : undefined}>{f.unit}</AzText> : null}
              </View>
            </View>
          ))}
          {Array.from({ length: columns - row.length }, (_, i) => <View key={`p${i}`} style={{ flex: 1 }} />)}
        </View>
      ))}
    </View>
  );
}

/** One «label … value» line inside a card (a plan's totals, a fee and what is paid): label grey at the start, value at the end. */
export function LabelValue({ label, value, desk }: { label: string; value: string; desk?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
      <AzText variant={desk ? 'dBody' : 'subhead'} color="text2" style={{ flexShrink: 1 }}>{label}</AzText>
      <AzText variant={desk ? 'dBody' : 'subhead'} weight={600}>{value}</AzText>
    </View>
  );
}
