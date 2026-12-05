import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { radius, size } from '@abziyar/tokens/typed';
import { useAz } from '../theme/ThemeProvider';
import { Glass } from '../primitives/Glass';
import { AzText } from '../primitives/AzText';
import type { AzIcon } from '../primitives/icon';
import { CountBadge } from '../status/CountBadge';

export interface TabItem<K extends string> {
  key: K;
  label: string;
  icon: AzIcon;
  /** Red count, e.g. ponds with an open alert. */
  badge?: number;
  disabled?: boolean;
}

/** Bottom distance of the floating tab bar: 21 above the screen edge on phones with a home indicator. */
export function tabBarBottom(insetBottom: number): number {
  return Math.max(21, insetBottom - 13);
}

/** Space to leave under scrolling content so the last row clears the tab bar. */
export const TAB_BAR_SPACE = 96;

/**
 * iOS 26 floating glass tab bar: capsule 62 high, 25 from the screen sides, icons 24, labels 11.
 * Unselected tabs use the label colour; the selected one is accent on a neutral glass lozenge (no tint).
 * Put it in an absolutely positioned layer over the screen.
 */
export function TabBar<K extends string>({
  items,
  value,
  onChange,
  rail = false,
}: {
  items: TabItem<K>[];
  value: K;
  onChange: (key: K) => void;
  rail?: boolean;
}) {
  const { c } = useAz();
  const insets = useSafeAreaInsets();
  const tabs = items.map(({ key, label, icon: Icon, badge, disabled }) => {
    const selected = key === value;
    const color = disabled ? c.textDisabled : selected ? c.accentText : rail ? c.text2 : c.text;
    return (
      <Pressable
        key={key}
        onPress={() => onChange(key)}
        disabled={disabled}
        accessibilityRole="tab"
        accessibilityState={{ selected, disabled: !!disabled }}
        accessibilityLabel={badge ? `${label}، ${badge} هشدار` : label}
        style={{
          flex: rail ? undefined : 1,
          minWidth: 0,
          borderRadius: radius.pill,
          backgroundColor: !rail && selected ? c.glassSel : 'transparent',
          alignItems: 'center',
          justifyContent: 'center',
          gap: rail ? 4 : 2,
        }}
      >
        <View
          style={
            rail
              ? {
                  width: 56,
                  height: 32,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: radius.pill,
                  backgroundColor: selected ? c.glassSel : 'transparent',
                }
              : undefined
          }
        >
          <Icon size={24} color={color} weight={selected ? 'fill' : 'regular'} />
          {badge ? (
            <CountBadge count={badge} style={{ position: 'absolute', top: -4, end: rail ? 0 : -12 }} />
          ) : null}
        </View>
        <AzText
          variant={rail ? 'caption' : 'caption2'}
          weight={selected ? 600 : 500}
          style={{ color, lineHeight: rail ? 18 : 14 }}
          numberOfLines={1}
        >
          {label}
        </AzText>
      </Pressable>
    );
  });
  if (rail)
    return (
      <Glass radius={radius.pill} style={{ width: size.rail, marginStart: 12, marginVertical: 12 }}>
        <View accessibilityRole="tablist" style={{ alignItems: 'center', gap: 12, paddingVertical: 20 }}>
          {tabs}
        </View>
      </Glass>
    );
  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        start: 0,
        end: 0,
        bottom: tabBarBottom(insets.bottom),
        paddingHorizontal: 25,
        alignItems: 'center',
        zIndex: 10,
      }}
    >
      <Glass
        radius={radius.pill}
        style={{ width: '100%', maxWidth: items.length * 80 + 8 }}
        contentStyle={{ height: size.tabbar, padding: 4 }}
      >
        <View accessibilityRole="tablist" style={{ flex: 1, flexDirection: 'row' }}>
          {tabs}
        </View>
      </Glass>
    </View>
  );
}
