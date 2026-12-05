import { type ReactNode, useEffect, useRef, useState } from 'react';
import { browserRemembered, rememberBrowser } from '@/utils/token-store';
import { Animated, Easing, Platform, View, useWindowDimensions } from 'react-native';
import { AzText, Card, Reveal, Screen, Switch, useAz, useReducedMotion } from '@abziyar/ui';
import { Logo } from './logo';

// The mark's entrance plays once per app start, not again on the code step or when going back.
let introPlayed = false;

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
  const size = desktop ? 64 : 72;
  const [intro] = useState(() => logo && !introPlayed);
  useEffect(() => {
    if (intro) introPlayed = true;
  }, [intro]);
  const logoMark = (
    <View style={{ width: size, height: size, alignSelf: 'center' }}>
      {intro && <Ripple size={size} />}
      <View style={{ borderRadius: size / 4, boxShadow: shadow['2'] }}>
        <Logo size={size} />
      </View>
    </View>
  );
  const mark = logo && (intro ? (
    <Reveal scale={0.86} offset={6} style={{ alignSelf: 'center' }}>
      {logoMark}
    </Reveal>
  ) : logoMark);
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

/** Two soft rings that spread from the mark like a drop on still water, then stop. None with Reduce Motion. */
function Ripple({ size }: { size: number }) {
  const reduced = useReducedMotion();
  const { c } = useAz();
  const rings = [useRef(new Animated.Value(0)).current, useRef(new Animated.Value(0)).current];
  useEffect(() => {
    if (reduced) return;
    const anim = Animated.stagger(
      420,
      rings.map((v) =>
        Animated.timing(v, { toValue: 1, delay: 260, duration: 1400, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
      ),
    );
    anim.start();
    return () => anim.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);
  if (reduced) return null;
  return (
    <>
      {rings.map((v, i) => (
        <Animated.View
          key={i}
          pointerEvents="none"
          style={{
            position: 'absolute',
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: 1.5,
            borderColor: c.accentText,
            opacity: v.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 0.45, 0] }),
            transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.9, 2.4] }) }],
          }}
        />
      ))}
    </>
  );
}
