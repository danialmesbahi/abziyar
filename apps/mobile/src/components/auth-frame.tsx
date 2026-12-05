import { type ReactNode, useState } from 'react';
import { browserRemembered, rememberBrowser } from '@/utils/token-store';
import { Platform, View, useWindowDimensions } from 'react-native';
import { AzText, Card, Screen, Switch, useAz } from '@abziyar/ui';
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
  const { shadow } = useAz();
  const mark = logo && (
    <View style={{ alignSelf: 'center', borderRadius: desktop ? 16 : 18, boxShadow: shadow['2'] }}>
      <Logo size={desktop ? 64 : 72} />
    </View>
  );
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
          <AzText variant="footnote" color="text2" align="center" prose>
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

export function RememberBrowser() {
  const [remember, setRemember] = useState(browserRemembered);
  if (Platform.OS !== 'web') return null;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <Switch
        label="این مرورگر را به خاطر بسپار"
        value={remember}
        onValueChange={(choice) => {
          rememberBrowser(choice);
          setRemember(choice);
        }}
      />
      <AzText>این مرورگر را به خاطر بسپار</AzText>
    </View>
  );
}
