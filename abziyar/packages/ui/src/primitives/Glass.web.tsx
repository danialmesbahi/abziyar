import { Glass as LiquidGlass } from '@samasante/liquid-glass';
import { View } from 'react-native';
import { size } from '@abziyar/tokens/typed';
import { useAz } from '../theme/ThemeProvider';
import { useGlassMode } from './Blur';
import type { GlassProps } from './Glass';
import { GlassRim } from './GlassRim';

export type { GlassProps } from './Glass';

/**
 * Web Liquid Glass. The material is @samasante/liquid-glass: in Chrome and Edge it bends the live
 * page through the control, in Safari and Firefox it frosts, tints and edge-lights it (bending the
 * live page there is not possible on the web platform). The DS fill, lift shadow and rim stay on
 * top, and the layout and touches stay on the plain View, so every control keeps its size.
 */
export function Glass({ children, radius, material = 'regular', rim, fill, style, contentStyle, pointerEvents }: GlassProps) {
  const { c, shadow, isNight } = useAz();
  const mode = useGlassMode();
  const thick = material !== 'regular';
  const sidebarShadow = isNight
    ? 'inset 0 1px 0 rgba(255,255,255,.16), inset 0 0 0 1px rgba(255,255,255,.08), 0 10px 30px rgba(0,0,0,.50)'
    : 'inset 0 1px 0 rgba(255,255,255,.95), inset 0 0 0 1px rgba(255,255,255,.55), 0 10px 30px rgba(11,40,60,.16)';
  const materialShadow = material === 'sidebar' ? sidebarShadow : thick ? shadow['3'] : shadow.glass;
  if (mode === 'opaque') {
    return (
      <View pointerEvents={pointerEvents} style={[{ borderRadius: radius, backgroundColor: c.raised, boxShadow: shadow['2'] }, style]}>
        <View style={[{ borderRadius: radius }, contentStyle]}>{children}</View>
      </View>
    );
  }
  const blur = material === 'toast' || material === 'sidebar' ? 24 : thick ? 30 : size.glassBlur;
  return (
    <View pointerEvents={pointerEvents} style={[{ borderRadius: radius }, style]}>
      <LiquidGlass
        aria-hidden
        radius={radius}
        optics={{ frost: blur, saturate: blur >= 24 ? 1.8 : 1.9, sheenDark: false }}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          // The library sizes a bare wrap to fit its content; this layer has none, so fill the control.
          width: '100%',
          height: '100%',
          borderRadius: radius,
          pointerEvents: 'none',
          boxShadow: materialShadow,
          background: fill ?? (thick ? c.glassThick : c.glass),
        }}
      >
        {/* A child keeps the library in its material mode (frost, tint, edge light, Chromium bend). */}
        <span />
      </LiquidGlass>
      <View style={[{ borderRadius: radius }, contentStyle]}>{children}</View>
      {(rim ?? !thick) && <GlassRim first={c.glassRim1} last={c.glassRim2} radius={radius} />}
    </View>
  );
}
