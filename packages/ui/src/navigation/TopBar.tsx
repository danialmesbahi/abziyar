import type { ReactNode } from 'react';
import { View } from 'react-native';
import { size } from '@abziyar/tokens/typed';
import { AzText } from '../primitives/AzText';

/**
 * Phone top bar, 52 high: glass buttons at the start and end, the title centred between them
 * (at least 16 from either side). The back button is a 44 glass circle with the chevron only.
 */
export function TopBar({ title, start, end }: { title?: string; start?: ReactNode; end?: ReactNode }) {
  return (
    <View style={{ height: size.topbar, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 16, zIndex: 5 }}>
      <View style={{ flex: 1, flexBasis: 0, flexDirection: 'row', justifyContent: 'flex-start', gap: 8 }}>{start}</View>
      {title ? (
        <AzText variant="headline" numberOfLines={1} accessibilityRole="header" style={{ flexShrink: 1 }}>{title}</AzText>
      ) : null}
      <View style={{ flex: 1, flexBasis: 0, flexDirection: 'row', justifyContent: 'flex-end', gap: 8 }}>{end}</View>
    </View>
  );
}

/** Large title of a tab's first screen («امروز»، «استخرها»): 34 bold, an optional grey line and an element at the end. */
export function LargeTitle({ title, subtitle, end }: { title: string; subtitle?: string; end?: ReactNode }) {
  return (
    <View style={{ paddingTop: 2, paddingHorizontal: 16, paddingBottom: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <AzText variant="largeTitle" accessibilityRole="header" style={{ letterSpacing: -0.2, flexShrink: 1 }}>{title}</AzText>
        {end}
      </View>
      {subtitle ? <AzText variant="subhead" color="text2" style={{ marginTop: 2 }}>{subtitle}</AzText> : null}
    </View>
  );
}
