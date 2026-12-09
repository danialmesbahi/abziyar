import type { ReactNode } from 'react';
import { View } from 'react-native';
import { BackButton } from '../actions/IconButton';
import { AzText } from '../primitives/AzText';
import { useShell } from './AppShell';

/**
 * The head of a page, the same on every role: the back button (on a page opened from another) on the same line as the
 * title, the title (desktop 1 on the laptop, the large title on the phone), the grey line under it, and the page's own
 * buttons at the far end. One place to change how every page starts (Mahdi, 2026-12-09: back sits beside the title).
 */
export function PageHeader({ title, sub, actions, back }: {
  title: string;
  sub?: string;
  actions?: ReactNode;
  back?: { label?: string; onPress: () => void };
}) {
  const { wide } = useShell();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
      {back ? <BackButton label={back.label} onPress={back.onPress} /> : null}
      <View style={{ flex: 1, minWidth: 200, gap: 4, justifyContent: 'center', minHeight: back ? 44 : undefined }}>
        <AzText variant={wide ? 'dTitle1' : 'largeTitle'} accessibilityRole="header">{title}</AzText>
        {sub ? <AzText variant="subhead" color="text2">{sub}</AzText> : null}
      </View>
      {actions ? <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end', paddingTop: back ? 4 : 0 }}>{actions}</View> : null}
    </View>
  );
}
