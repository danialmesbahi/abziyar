import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useAz } from '../theme/ThemeProvider';
import { AzText } from '../primitives/AzText';
import type { AzIcon } from '../primitives/icon';
import { useShell } from '../navigation/AppShell';

/**
 * One fact about the person with its own action, for pages read by people of every age (Mahdi, 2026-12-09): a solid
 * brand tile with a white icon (like an iOS Settings row), a small grey label over a large value, an optional grey note, and the action (a button) at the end.
 * Rows after the first get a hairline above them. The same on the phone and the desktop, a little larger on desktop.
 */
export function InfoRow({ icon: Icon, label, value, note, action, first = false }: {
  icon?: AzIcon;
  label: string;
  value: string;
  note?: string;
  action?: ReactNode;
  first?: boolean;
}) {
  const { c } = useAz();
  const { wide } = useShell();
  const tile = wide ? 44 : 40;
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        paddingVertical: 14,
        borderTopWidth: first ? 0 : 0.5,
        borderTopColor: c.border,
        flexWrap: 'wrap',
      }}
    >
      {Icon ? (
        <View style={{ width: tile, height: tile, borderRadius: 12, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={wide ? 24 : 22} color={c.onPrimary} />
        </View>
      ) : null}
      <View style={{ flex: 1, minWidth: 140, gap: 2 }}>
        <AzText variant="footnote" color="text2">{label}</AzText>
        {/* A leading RLM keeps a Latin value («Galaxy A14») on the right edge with its label. */}
        <AzText variant={wide ? 'title3' : 'headline'}>{'\u200f' + value}</AzText>
        {note ? <AzText variant="footnote" color="text2">{note}</AzText> : null}
      </View>
      {action}
    </View>
  );
}
