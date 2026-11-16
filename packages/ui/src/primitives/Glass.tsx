import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { size } from '@abziyar/tokens/typed';
import { useAz } from '../theme/ThemeProvider';
import { Blur, HAS_BLUR, SYSTEM_GLASS } from './Blur';
import { shadowList, splitShadow } from './shadow';

export interface GlassProps {
  children?: ReactNode;
  /** Corner radius; glass controls are capsules or circles. */
  radius: number;
  /** `regular` = nav buttons, tab bar, rail (blur 14). `thick` = sheets, menus, toast (blur 30 / 24). */
  material?: 'regular' | 'thick';
  /** Draws the light rim (iOS 26 refraction edge). Default true for regular glass. */
  rim?: boolean;
  /** Replaces the glass fill, e.g. a selected state. */
  fill?: string;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  pointerEvents?: 'auto' | 'none' | 'box-none' | 'box-only';
}

/**
 * Liquid Glass for the navigation and control layer only (DS rule: content is never glass).
 * Clear neutral fill over a backdrop blur, a soft lift shadow, a hairline edge and a light rim
 * brightest at the top-left and bottom-right corners, like iOS 26. On iOS 26 itself the system
 * Liquid Glass (expo-glass-effect) replaces the fill, rim and lift.
 */
export function Glass({ children, radius, material = 'regular', rim, fill, style, contentStyle, pointerEvents }: GlassProps) {
  const { c, shadow, isNight } = useAz();
  const thick = material === 'thick';
  const { drop, inset } = splitShadow(thick ? shadow['3'] : shadow.glass);
  // iOS 26 system glass brings its own edge light and lift; elsewhere we draw them like the final UI
  const showRim = !SYSTEM_GLASS && (rim ?? !thick);
  const lift = SYSTEM_GLASS && !thick ? undefined : drop || undefined;
  // without a real blur (Android, older iOS) the clear fill would let content show through, so use the thick fill;
  // over system glass a regular control needs no fill at all
  const bg = fill ?? (thick || !HAS_BLUR ? c.glassThick : SYSTEM_GLASS ? 'transparent' : c.glass);
  return (
    <View pointerEvents={pointerEvents} style={[{ borderRadius: radius, boxShadow: lift }, style]}>
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: 'hidden' }]}>
        <Blur radius={thick ? 30 : size.glassBlur} night={isNight} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: bg }]} />
      </View>
      <View style={[{ borderRadius: radius }, contentStyle]}>{children}</View>
      <View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          {
            borderRadius: radius,
            boxShadow: shadowList(!SYSTEM_GLASS && inset, showRim && `inset 1px 1px 0 0 ${c.glassRim1}`, showRim && `inset -1px -1px 0 0 ${c.glassRim2}`),
          },
        ]}
      />
    </View>
  );
}
