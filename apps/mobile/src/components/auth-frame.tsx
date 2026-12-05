import type { ReactNode } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { AzText, Card, Screen } from '@abziyar/ui';
import { Logo } from './logo';

export function AuthFrame({
  children,
  logo = true,
  top,
}: {
  children: ReactNode;
  logo?: boolean;
  top?: ReactNode;
}) {
  const desktop = useWindowDimensions().width >= 840;
  const mark = logo && <Logo size={desktop ? 64 : 72} />;
  return (
    <Screen
      gradientHeight={desktop ? 260 : 300}
      top={!desktop && top}
      scroll={desktop}
      maxWidth={desktop ? 472 : 560}
      contentStyle={{ flexGrow: 1, paddingTop: desktop ? 90 : logo ? 56 : 8 }}
    >
      {desktop ? (
        <>
          <Card gap={12} style={{ paddingHorizontal: 18, paddingVertical: 16, borderRadius: 20 }}>
            {mark}
            {children}
          </Card>
          <AzText variant="footnote" color="text2" align="center">
            ورود در وب اینترنت می‌خواهد. برای ثبت بی‌اینترنت در مزرعه از اپ گوشی استفاده کنید.
          </AzText>
        </>
      ) : (
        <View style={{ flex: 1, gap: 16 }}>
          {mark}
          {children}
        </View>
      )}
    </Screen>
  );
}
