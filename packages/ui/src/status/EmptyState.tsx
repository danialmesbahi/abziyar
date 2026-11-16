import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useAz } from '../theme/ThemeProvider';
import { AzText } from '../primitives/AzText';
import type { AzIcon } from '../primitives/icon';

/** Empty, error or not-enough-data state: plain 48 glyph, title, one sentence, at most one action. */
export function EmptyState({ icon: Icon, title, children, tone = 'neutral', action }: { icon: AzIcon; title: string; children?: string; tone?: 'neutral' | 'crit' | 'accent'; action?: ReactNode }) {
  const { c } = useAz();
  const col = { neutral: c.text2, crit: c.crit, accent: c.accentText }[tone];
  return (
    <View style={{ alignItems: 'center', gap: 8, paddingVertical: 40, paddingHorizontal: 24, maxWidth: 360, alignSelf: 'center' }}>
      <View style={{ marginBottom: 8 }}><Icon size={48} color={col} /></View>
      <AzText variant="title3" align="center" accessibilityRole="header">{title}</AzText>
      {children ? <AzText variant="subhead" color="text2" align="center" style={{ lineHeight: 24 }}>{children}</AzText> : null}
      {action ? <View style={{ marginTop: 12 }}>{action}</View> : null}
    </View>
  );
}
