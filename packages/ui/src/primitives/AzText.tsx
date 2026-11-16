import { Text, type TextProps, type TextStyle } from 'react-native';
import { type, type ColorName } from '@abziyar/tokens/typed';
import { useAz } from '../theme/ThemeProvider';
import { fontFamily } from '../theme/fontFamily';

export type TypeVariant = keyof typeof type;

export interface AzTextProps extends TextProps {
  /** A design-system text style (`body`, `headline`, `numEntry`, `dBody` …). Default `body`. */
  variant?: TypeVariant;
  /** A colour token name. Default `text`. */
  color?: ColorName;
  /** Overrides the style's weight (400, 500, 600 or 700). */
  weight?: 400 | 500 | 600 | 700;
  /** Tabular (fixed-width) digits. On by default like the final UI (every screen uses tabular-nums); pass false for prose-only runs. */
  tabular?: boolean;
  align?: TextStyle['textAlign'];
}

/** Returns the React Native text style for a design-system variant. */
export function textStyle(variant: TypeVariant, weight?: number): TextStyle {
  const s = type[variant];
  return { fontSize: s.fontSize, lineHeight: s.lineHeight, fontFamily: fontFamily(weight ?? s.fontWeight) };
}

/** Text in Vazirmatn with a design-system style and colour. Writes right to left; digits are the caller's job (see `faDigits`). */
export function AzText({ variant = 'body', color = 'text', weight, tabular = true, align, style, ...rest }: AzTextProps) {
  const { c } = useAz();
  return (
    <Text
      {...rest}
      style={[
        textStyle(variant, weight),
        { color: c[color], textAlign: align, fontVariant: tabular ? ['tabular-nums'] : undefined },
        style,
      ]}
    />
  );
}
