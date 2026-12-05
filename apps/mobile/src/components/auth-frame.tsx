import type { ReactNode } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { Card, Screen } from '@abziyar/ui';
import { Logo } from './logo';

export function AuthFrame({ children, logo = true }: { children: ReactNode; logo?: boolean }) {
  const desktop = useWindowDimensions().width >= 840;
  const mark = logo && (
    <View style={{ alignItems: 'center' }}>
      <Logo size={desktop ? 64 : 72} />
    </View>
  );
  return (
    <Screen
      scroll={desktop}
      maxWidth={desktop ? 472 : 480}
      contentStyle={{ flexGrow: 1, paddingTop: desktop ? 88 : 48 }}
    >
      {desktop ? (
        <Card gap={16}>
          {mark}
          {children}
        </Card>
      ) : (
        <View style={{ flex: 1, gap: 16 }}>
          {mark}
          {children}
        </View>
      )}
    </Screen>
  );
}
