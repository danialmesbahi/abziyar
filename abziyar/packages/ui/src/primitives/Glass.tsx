import type { ReactNode } from 'react';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { size } from '@abziyar/tokens/typed';
import { useAz } from '../theme/ThemeProvider';
import { Blur, useGlassMode } from './Blur';
import { splitShadow } from './shadow';
import { GlassRim } from './GlassRim';

export interface GlassProps {
  children?: ReactNode;
  /** Corner radius; glass controls are capsules or circles. */
  radius: number;
  /** Regular controls use a 14px blur, sidebars and toasts 24px, sheets and menus 30px. */
  material?: 'regular' | 'thick' | 'toast' | 'sidebar';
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
  const sidebarShadow = isNight
    ? 'inset 0 1px 0 rgba(255,255,255,.16), inset 0 0 0 1px rgba(255,255,255,.08), 0 10px 30px rgba(0,0,0,.50)'
    : 'inset 0 1px 0 rgba(255,255,255,.95), inset 0 0 0 1px rgba(255,255,255,.55), 0 10px 30px rgba(11,40,60,.16)';
  const materialShadow = material === 'sidebar' ? sidebarShadow : thick ? shadow['3'] : shadow.glass;
  const { drop, inset } = splitShadow(mode === 'opaque' ? shadow['2'] : materialShadow);
  // The board's rim and lift stay on the system glass too, so a control reads as the design's glass on iOS 26.
  const showRim = mode !== 'opaque' && (rim ?? !thick);
  const lift = drop || undefined;
  const bg =
    mode === 'opaque'
      ? c.raised
      : (fill ?? (mode === 'system' ? 'transparent' : thick ? c.glassThick : c.glass));
  const blurRadius = material === 'toast' || material === 'sidebar' ? 24 : thick ? 30 : size.glassBlur;
  if (Platform.OS === 'web') {
    // The backdrop filter, fill and inset shadows share one compositing layer in the artboards.
    const filter = mode === 'blur' ? `blur(${blurRadius}px) saturate(${blurRadius >= 24 ? 180 : 190}%)` : undefined;
    const surface = {
      borderRadius: radius,
      backgroundColor: bg,
      boxShadow: mode === 'opaque' ? shadow['2'] : materialShadow,
      backdropFilter: filter,
      WebkitBackdropFilter: filter,
    };
    return (
      <View pointerEvents={pointerEvents} style={[surface, style]}>
        <View style={[{ borderRadius: radius }, contentStyle]}>{children}</View>
        {showRim && <GlassRim first={c.glassRim1} last={c.glassRim2} radius={radius} />}
      </View>
    );
  }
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
            boxShadow: mode !== 'system' && inset ? inset : undefined,
          },
        ]}
      />
      {showRim && <GlassRim first={c.glassRim1} last={c.glassRim2} radius={radius} />}
    </View>
  );
}
