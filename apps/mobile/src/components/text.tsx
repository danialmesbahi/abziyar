import { Text as RNText, type TextProps } from 'react-native';
import { useTheme } from '@/theme';

type Props = TextProps & {
  /** Design-system text style: large-title, title-2, headline, body, subhead, footnote… */
  variant?: string;
  /** Colour token: text, text-2, text-3, accent-text, crit… */
  tone?: string;
  align?: 'auto' | 'center' | 'left' | 'right';
};

export function Text({ variant = 'body', tone = 'text', align, style, ...rest }: Props) {
  const t = useTheme();
  return (
    <RNText
      {...rest}
      style={[t.text(variant), { color: t.c(tone), textAlign: align ?? 'auto', writingDirection: 'rtl' }, style]}
    />
  );
}
