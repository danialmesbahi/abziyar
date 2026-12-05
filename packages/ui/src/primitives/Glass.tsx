import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { size } from '@abziyar/tokens/typed';
import { useAz } from '../theme/ThemeProvider';
import { Blur, useGlassMode } from './Blur';
import { shadowList, splitShadow } from './shadow';

export interface GlassProps {
  children?: ReactNode;
  /** Corner radius; glass controls are capsules or circles. */
  radius: number;
  /** `regular` = nav buttons, tab bar, rail (blur 14). `thick` = sheets, menus, toast (blur 30 / 24). */
  material?: 'regular' | 'thick' | 'toast';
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
export function Glass({
  children,
  radius,
  material = 'regular',
  rim,
  fill,
  style,
  contentStyle,
  pointerEvents,
}: GlassProps) {
  const { c, shadow, isNight } = useAz();
  const mode = useGlassMode();
  const thick = material !== 'regular';
  const { drop, inset } = splitShadow(mode === 'opaque' ? shadow['2'] : thick ? shadow['3'] : shadow.glass);
  const showRim = mode === 'blur' && (rim ?? !thick);
  const lift = mode === 'system' ? undefined : drop || undefined;
  const bg =
    mode === 'opaque'
      ? c.raised
      : (fill ?? (mode === 'system' ? 'transparent' : thick ? c.glassThick : c.glass));
  const blurRadius = material === 'toast' ? 24 : thick ? 30 : size.glassBlur;
  return (
    <View pointerEvents={pointerEvents} style={[{ borderRadius: radius, boxShadow: lift }, style]}>
      <View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: 'hidden' }]}
      >
        {mode !== 'opaque' && <Blur radius={blurRadius} cornerRadius={radius} night={isNight} />}
        <View style={[StyleSheet.absoluteFill, { backgroundColor: bg }]} />
      </View>
      <View style={[{ borderRadius: radius }, contentStyle]}>{children}</View>
      <View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          {
            borderRadius: radius,
            boxShadow: shadowList(
              mode !== 'system' && inset,
              showRim && `inset 1px 1px 0 0 ${c.glassRim1}`,
              showRim && `inset -1px -1px 0 0 ${c.glassRim2}`,
            ),
          },
        ]}
      />
    </View>
  );
}
