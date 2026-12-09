import { useEffect, useRef, useState } from 'react';
import { Animated, Platform, Pressable, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { radius, size } from '@abziyar/tokens/typed';
import { useAz } from '../theme/ThemeProvider';
import { useReducedMotion } from '../theme/Motion';
import { homeIndicatorBand, statusBand } from './Screen';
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
  /** SF Symbol for the system tab bar on iOS (GlassScene.ios), and its selected form. */
  sf?: string;
  sfSelected?: string;
}

// Web only: hover tints fade instead of snapping (react-native-web passes these through to CSS).
const hoverFade = { transitionProperty: 'background-color', transitionDuration: '150ms' } as object;

/** Bottom distance of the floating tab bar: 21 above the screen edge on phones with a home indicator. */
export function tabBarBottom(insetBottom: number): number {
  return Math.max(21, insetBottom - 13);
}

/**
 * Band the tab bar takes at the bottom: 21 + 62 + 1 (board `.p-content` ends at the bar's top).
 * Screens add their own 16 content padding on top of it.
 */
export const TAB_BAR_SPACE = 84;

/**
 * iOS 26 floating glass tab bar: capsule 62 high, 25 from the screen sides, icons 24, labels 11.
 * Unselected tabs use the label colour; the selected one is accent on a neutral glass lozenge (no tint).
 * Put it in an absolutely positioned layer over the screen.
 */
/**
 * Where each tab bar's lozenge last stood, by its set of tabs. A screen that draws its own tab bar (the consultant's
 * pages) mounts a new one on every tab change; the new one slides from here instead of appearing on the new tab.
 */
const lastAt = new Map<string, { a: number; b: number }>();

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
  const { c, isNight } = useAz();
  const insets = useSafeAreaInsets();
  const win = useWindowDimensions();
  const reduced = useReducedMotion();
  const hoverFill = isNight ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.04)';
  // One lozenge slides from the old tab to the new one. Its two edges are separate springs and the
  // leading edge is stiffer, so it stretches toward the new tab and settles (Telegram-style).
  const [frames, setFrames] = useState<Record<string, { x: number; width: number }>>({});
  const [track, setTrack] = useState(0);
  const a = useRef(new Animated.Value(0)).current;
  const b = useRef(new Animated.Value(0)).current;
  const memo = items.map((i) => i.key).join('|');
  const at = useRef<{ a: number; b: number } | null>(rail ? null : lastAt.get(memo) ?? null);
  const fresh = useRef(true);
  // iOS and Android read `left` from the start edge in RTL while layout x is physical: read RTL from the
  // layout (first tab on the right) and mirror there. Web keeps the physical x.
  const first = items[0] && frames[items[0].key];
  const last = items.length > 1 ? frames[items[items.length - 1]!.key] : undefined;
  const swap = Platform.OS !== 'web' && !!first && !!last && first.x > last.x;
  const frame = rail ? undefined : frames[value];
  const target = frame && (!swap || track) ? (swap ? { a: track - frame.x - frame.width, b: track - frame.x } : { a: frame.x, b: frame.x + frame.width }) : undefined;
  useEffect(() => {
    if (!target) return;
    const from = at.current;
    at.current = target;
    lastAt.set(memo, target);
    const first = fresh.current;
    fresh.current = false;
    if (!from || reduced) {
      a.setValue(target.a);
      b.setValue(target.b);
      return;
    }
    // A bar just mounted starts where the previous one left off.
    if (first) {
      a.setValue(from.a);
      b.setValue(from.b);
    }
    const forward = target.a > from.a;
    const edge = (v: Animated.Value, toValue: number, lead: boolean) =>
      Animated.spring(v, { toValue, useNativeDriver: false, mass: 1, stiffness: lead ? 380 : 190, damping: lead ? 30 : 22 });
    const anim = Animated.parallel([edge(a, target.a, !forward), edge(b, target.b, forward)]);
    anim.start();
    return () => anim.stop();
  }, [target?.a, target?.b, reduced, a, b, memo]);
  const sliding = !!target;
  const tabs = items.map(({ key, label, icon: Icon, badge, disabled }) => {
    const selected = key === value;
    const color = disabled ? c.textDisabled : selected ? c.accentText : c.text;
    return (
      <Pressable
        key={key}
        onPress={() => onChange(key)}
        disabled={disabled}
        accessibilityRole="tab"
        accessibilityState={{ selected, disabled: !!disabled }}
        accessibilityLabel={badge ? `${label}، ${badge} هشدار` : label}
        onLayout={
          rail
            ? undefined
            : ({ nativeEvent: { layout } }) =>
                setFrames((f) => (f[key]?.x === layout.x && f[key]?.width === layout.width ? f : { ...f, [key]: { x: layout.x, width: layout.width } }))
        }
        style={({ hovered, pressed }: { hovered?: boolean; pressed?: boolean }) => ({
          // Mahdi, 2026-12-09: the tab just chosen drops its hover tint at once (the lozenge takes over); a fade there
          // read as the hover flashing in and out on release.
          ...(selected ? null : hoverFade),
          flex: rail ? undefined : 1,
          minWidth: 0,
          borderRadius: rail ? 18 : radius.pill,
          width: rail ? 72 : undefined,
          paddingVertical: rail ? 10 : undefined,
          backgroundColor: selected && !sliding ? c.glassSel : !selected && !disabled && (hovered || pressed) ? hoverFill : 'transparent',
          alignItems: 'center',
          justifyContent: 'center',
          gap: rail ? 3 : 2,
        })}
      >
        <View>
          {/* Tablet rail (.t-rail span): icon 26 and a 15 label line; tab bar: 24 and 14. */}
          <Icon size={rail ? 26 : 24} color={color} weight={selected ? 'fill' : 'regular'} />
          {badge ? (
            <CountBadge count={badge} style={{ position: 'absolute', top: -4, end: rail ? 0 : -12 }} />
          ) : null}
        </View>
        <AzText
          variant="caption2"
          weight={selected ? 600 : 500}
          style={{ color, lineHeight: rail ? 15 : 14 }}
          numberOfLines={1}
        >
          {label}
        </AzText>
      </Pressable>
    );
  });
  if (rail)
    return (
      // The rail paints its own strip of the page background (c.bg under the bg-tint gradient, as the pages and the
      // desktop sidebar do), so its glass and the strip around it match the page next to it in every role. A page that
      // did not paint that background (the consultant's, the admin's) left the strip flat and darker.
      <View style={[{ zIndex: 1, paddingStart: 12, backgroundColor: c.bg },
        Platform.OS === 'web' ? ({ backgroundImage: `linear-gradient(180deg, ${c.bgTint} 0px, ${c.bg} 300px)` } as object) : null]}>
      <Glass radius={26} style={{ width: 92, flex: 1, marginTop: 4 + statusBand(insets.top, win.width, win.height), marginBottom: 12 + homeIndicatorBand(insets.bottom, win.width, win.height) }}>
        <View accessibilityRole="tablist" style={{ alignItems: 'center', gap: 6, paddingTop: 12 }}>
          {tabs}
        </View>
      </Glass>
      </View>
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
        style={{ width: '100%' }}
        contentStyle={{ height: size.tabbar, padding: 4 }}
      >
        <View accessibilityRole="tablist" onLayout={(e) => setTrack(e.nativeEvent.layout.width)} style={{ flex: 1, flexDirection: 'row' }}>
          {sliding ? (
            <Animated.View
              pointerEvents="none"
              style={{ position: 'absolute', top: 0, bottom: 0, left: a, width: Animated.subtract(b, a), borderRadius: radius.pill, backgroundColor: c.glassSel }}
            />
          ) : null}
          {tabs}
        </View>
      </Glass>
    </View>
  );
}
