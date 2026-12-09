import type { ReactNode } from 'react';
import { Platform, View } from 'react-native';
import { AzText, clear, PressFeedback, useAz } from '@abziyar/ui';
/** Desktop table (board `.d-table`): 18 radius surface, a 13/600 grey head row and 50 high rows with hairlines. */
export function DeskTable({
  columns,
  head,
  rows,
}: {
  columns: number[];
  head: string[];
  rows: { key: string; cells: ReactNode[]; sub?: string; onPress?: () => void; label?: string; selected?: boolean }[];
}) {
  const { c } = useAz();
  // A column never gets narrower than its longest word, number or button (min-content on the web), so a narrow table
  // wraps its text onto more lines instead of cutting «ثبت پرداخت» or a sum short (Mahdi 2026-12-09: no squeezed text).
  const cell = (i: number) => ({ flex: columns[i], flexBasis: 0, minWidth: Platform.OS === 'web' ? ('min-content' as unknown as number) : 0 });
  return (
    <View style={{ backgroundColor: c.surface, borderRadius: 18, overflow: 'hidden' }}>
      <View style={{ flexDirection: 'row', gap: 12, paddingVertical: 11, paddingHorizontal: 16, borderBottomWidth: 1, borderColor: c.border }}>
        {head.map((h, i) => (
          <AzText key={h} variant="footnote" weight={600} color="text3" style={cell(i)}>
            {h}
          </AzText>
        ))}
      </View>
      {rows.map((r, n) => {
        const box = { paddingVertical: 8, paddingHorizontal: 16, minHeight: 50, justifyContent: 'center' as const, borderTopWidth: n ? 1 : 0, borderColor: c.border };
        const content = (
          <>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            {r.cells.map((v, i) => (
              <View key={i} style={[cell(i), { alignItems: 'flex-start' }]}>
                {typeof v === 'string' ? <AzText variant="dBody">{v}</AzText> : v}
              </View>
            ))}
          </View>
          {r.sub ? (
            <AzText variant="caption" weight={400} color="text3" style={{ lineHeight: 18 }}>
              {r.sub}
            </AzText>
          ) : null}
          </>
        );
        // A row without its own action stays a plain view, so buttons inside it (م۶-۲ «تأیید») are not nested in a
        // disabled button, which the browser would make unclickable.
        return r.onPress ? (
          <PressFeedback
            key={r.key}
            // A table row only tints when pressed; shrinking a full-width row read as a jump (Mahdi 2026-12-09).
            scale={1}
            onPress={r.onPress}
            accessibilityRole="button"
            accessibilityLabel={r.label}
            style={({ pressed }) => ({ ...box, backgroundColor: r.selected ? c.glassTint : pressed ? c.fill2 : clear(c.fill2) })}
          >
            {content}
          </PressFeedback>
        ) : (
          <View key={r.key} style={box}>
            {content}
          </View>
        );
      })}
    </View>
  );
}
