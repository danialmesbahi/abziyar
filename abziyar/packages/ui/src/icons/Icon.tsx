import type { ComponentType } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import type { IconWeight } from '../primitives/icon';
import { glyphs, type IconName } from './glyphs';

export type IconProps = { name: IconName; size?: number; color?: string; weight?: IconWeight; mirrored?: boolean; style?: StyleProp<ViewStyle> };
export type NamedIcon = ComponentType<Omit<IconProps, 'name'>>;

/**
 * The Abziyar icon set (Mahdi, 2026-12-09): custom solid glyphs drawn with Codex to icons/SPEC.md, in the manner of
 * SF Symbols «.fill» — one bold silhouette with cut-out details on a 24-unit grid, legible in sun and for readers of
 * every age. Colour always comes from the theme (accent-text, text-2, on-primary…). `weight` is accepted for the old
 * call sites and has no effect: the set has a single weight.
 */
export function Icon({ name, size = 24, color = '#000', mirrored = false, style }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" style={mirrored ? [{ transform: [{ scaleX: -1 }] }, style] : style}>
      {glyphs[name].paths.map((d, i) => <Path key={i} d={d} fill={color} fillRule="evenodd" clipRule="evenodd" />)}
    </Svg>
  );
}

/** A named icon component with the props every page already passes (`icon={PhoneIcon}`). */
export function glyphIcon(name: IconName): NamedIcon {
  const C: NamedIcon = (p) => <Icon name={name} {...p} />;
  C.displayName = name;
  return C;
}
