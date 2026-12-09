import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useAz } from '../theme/ThemeProvider';
import { useShell } from '../navigation/AppShell';
import { AzText } from '../primitives/AzText';
import type { AzIcon } from '../primitives/icon';

/**
 * Empty, error or not-enough-data state (Mahdi, 2026-12-09: «خیلی لخته، نیاز به آیکونی داره»): the icon on a soft
 * round tile, a short title that says what is missing, one plain sentence on what will show here or what to do, and
 * at most one action. It stands on its own card; `bare` drops the card where the state already sits inside one (a
 * dialog, a card, a list group). `compact` tightens it for a small area such as one section of a page.
 */
export function EmptyState({ icon: Icon, title, children, tone = 'neutral', action, bare, compact }: {
  icon: AzIcon;
  title: string;
  children?: ReactNode;
  tone?: 'neutral' | 'crit' | 'accent';
  action?: ReactNode;
  bare?: boolean;
  compact?: boolean;
}) {
  const { c, shadow } = useAz();
  const { wide } = useShell();
  const tile = compact ? 52 : 64;
  const fg = tone === 'crit' ? c.onCritSolid : c.accentText;
  const bg = tone === 'crit' ? c.critSolid : c.accentSoft;
  return (
    <View
      style={{
        alignItems: 'center',
        gap: 6,
        paddingVertical: compact ? 20 : 32,
        paddingHorizontal: 24,
        ...(bare ? null : { backgroundColor: c.surface, borderRadius: 22, boxShadow: shadow['1'] }),
      }}
    >
      <View style={{ width: tile, height: tile, borderRadius: tile / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
        <Icon size={compact ? 24 : 30} color={fg} />
      </View>
      <AzText variant={wide ? 'dTitle3' : 'headline'} align="center" accessibilityRole="header" style={{ maxWidth: 420 }}>{title}</AzText>
      {children ? (
        <AzText variant={wide ? 'dBody' : 'subhead'} color="text2" align="center" style={{ maxWidth: 420, lineHeight: wide ? 24 : 22 }}>{children}</AzText>
      ) : null}
      {action ? <View style={{ marginTop: 12 }}>{action}</View> : null}
    </View>
  );
}
