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
}

/** Bottom distance of the floating tab bar: 21 above the screen edge on phones with a home indicator. */
export function tabBarBottom(insetBottom: number): number {
  return insetBottom > 0 ? Math.max(21, insetBottom - 13) : 12;
}

/** Space to leave under scrolling content so the last row clears the tab bar. */
export const TAB_BAR_SPACE = 84;

/**
 * iOS 26 floating glass tab bar: capsule 62 high, 25 from the screen sides, icons 24, labels 11.
 * Unselected tabs use the label colour; the selected one is accent on a neutral glass lozenge (no tint).
 * Put it in an absolutely positioned layer over the screen.
 */
export function TabBar<K extends string>({ items, value, onChange }: { items: TabItem<K>[]; value: K; onChange: (k: K) => void }) {
  const { c } = useAz();
  const insets = useSafeAreaInsets();
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', start: 0, end: 0, bottom: tabBarBottom(insets.bottom), paddingHorizontal: 25, zIndex: 10 }}>
      <Glass radius={radius.pill} contentStyle={{ height: size.tabbar, padding: 4, flexDirection: 'row' }}>
        <View accessibilityRole="tablist" style={{ flex: 1, flexDirection: 'row' }}>
          {items.map((t) => {
            const on = t.key === value;
            const col = on ? c.accentText : c.text;
            const Icon = t.icon;
            return (
              <Pressable
                key={t.key}
                onPress={() => onChange(t.key)}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                accessibilityLabel={t.badge ? `${t.label}، ${t.badge} هشدار` : t.label}
                style={{ flex: 1, minWidth: 0, borderRadius: radius.pill, backgroundColor: on ? c.glassSel : 'transparent', alignItems: 'center', justifyContent: 'center', gap: 2 }}
              >
                <View>
                  <Icon size={24} color={col} weight={on ? 'fill' : 'regular'} />
                  {t.badge ? <CountBadge count={t.badge} style={{ position: 'absolute', top: -4, end: -12 }} /> : null}
                </View>
                <AzText variant="caption2" weight={on ? 600 : 500} style={{ color: col, lineHeight: 14 }} numberOfLines={1}>{t.label}</AzText>
              </Pressable>
            );
          })}
        </View>
      </Glass>
    </View>
  );
}
