import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { radius, space } from '@abziyar/tokens/typed';
import { useAz } from '../theme/ThemeProvider';
import { AzText } from '../primitives/AzText';
import { ring, shadowList } from '../primitives/shadow';
import { InsideSurface, useInsideSurface } from './nesting';

export interface CardProps {
  children?: ReactNode;
  title?: string;
  /** Short text or element at the end of the title row (a status pill, «همه»). */
  titleEnd?: ReactNode;
  /** `hero` adds the 1.5px primary ring for the one card that needs the eye first; `soft` is a flat grey card. */
  variant?: 'plain' | 'hero' | 'soft';
  /** Gap between children. Default 10 (final UI). */
  gap?: number;
  style?: StyleProp<ViewStyle>;
}

/** Solid content surface: white, radius 22, padding 16, soft shadow. Inside another card it becomes a flat grey tile. */
export function Card({ children, title, titleEnd, variant = 'plain', gap = 10, style }: CardProps) {
  const { c, shadow } = useAz();
  const nested = useInsideSurface() !== 'none';
  const flat = nested || variant === 'soft';
  return (
    <View
      style={[
        {
          backgroundColor: flat ? c.fill1 : c.surface,
          borderRadius: nested ? radius.md : radius.card,
          padding: space[4],
          gap,
          boxShadow: flat ? undefined : shadowList(variant === 'hero' && ring(1.5, c.primary), shadow['1']),
        },
        style,
      ]}
    >
      {title || titleEnd ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          {title ? <AzText variant="title3" accessibilityRole="header" style={{ flexShrink: 1 }}>{title}</AzText> : <View />}
          {titleEnd}
        </View>
      ) : null}
      <InsideSurface.Provider value="card">{children}</InsideSurface.Provider>
    </View>
  );
}
