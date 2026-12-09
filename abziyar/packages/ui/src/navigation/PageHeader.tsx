import type { ReactNode } from 'react';
import { View } from 'react-native';
import { AzText } from '../primitives/AzText';
import { useShell } from './AppShell';

/**
 * The head of a page, the same on every role: the title (desktop 1 on the laptop, the large title on the phone), the grey
 * line under it, and the page's own buttons at the far end. One place to change how every page starts.
 */
export function PageHeader({ title, sub, actions }: { title: string; sub?: string; actions?: ReactNode }) {
  const { wide } = useShell();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 16 }}>
      <View style={{ flex: 1, gap: 4 }}>
        <AzText variant={wide ? 'dTitle1' : 'largeTitle'} accessibilityRole="header">{title}</AzText>
        {sub ? <AzText variant="subhead" color="text2">{sub}</AzText> : null}
      </View>
      {actions ? <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>{actions}</View> : null}
    </View>
  );
}
