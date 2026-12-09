import { Pressable, View } from 'react-native';
import { radius, size } from '@abziyar/tokens/typed';
import { useAz } from '../theme/ThemeProvider';
import { AzText } from '../primitives/AzText';
import type { AzIcon } from '../primitives/icon';

export interface ActionTileItem {
  /** One or two words, never two lines: «تلفات»، «تعویض آب». */
  label: string;
  icon: AzIcon;
  onPress?: () => void;
  disabled?: boolean;
}

/**
 * «ثبت تازه» actions as Contacts-style tiles (Dani 2026-11-12): white tile 72, bold Phosphor icon 24
 * and a 13 label, both accent-text, no disc behind the icon. Up to three columns on phones, rows kept even.
 */
export function ActionTiles({ items, columns: asked }: { items: ActionTileItem[]; columns?: number }) {
  // At most three across, spread evenly over the rows: four tiles make a 2×2 grid, never three and one alone.
  const columns = asked ?? Math.ceil(items.length / Math.ceil(items.length / 3));
  const rows: ActionTileItem[][] = [];
  for (let i = 0; i < items.length; i += columns) rows.push(items.slice(i, i + columns));
  return (
    <View style={{ gap: 8 }}>
      {rows.map((row, r) => (
        <View key={r} style={{ flexDirection: 'row', gap: 8 }}>
          {row.map((it) => (
            <ActionTile key={it.label} {...it} />
          ))}
          {Array.from({ length: columns - row.length }, (_, i) => (
            <View key={`pad${i}`} style={{ flex: 1 }} />
          ))}
        </View>
      ))}
    </View>
  );
}

export function ActionTile({ label, icon: Icon, onPress, disabled }: ActionTileItem) {
  const { c, shadow } = useAz();
  const fg = disabled ? c.textDisabled : c.accentText;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => ({
        flex: 1,
        minWidth: 0,
        height: size.actionTile,
        borderRadius: radius.tile,
        backgroundColor: pressed ? c.fill1 : c.surface,
        boxShadow: shadow['1'],
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingHorizontal: 4,
      })}
    >
      <Icon size={24} color={fg} weight="bold" />
      <AzText variant="footnote" weight={600} style={{ color: fg, lineHeight: 18 }} numberOfLines={1}>
        {label}
      </AzText>
    </Pressable>
  );
}
