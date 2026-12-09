import { type ReactNode, useEffect, useRef, useState } from 'react';
import { browserRemembered, rememberBrowser } from '@/utils/token-store';
import { Animated, Easing, Platform, View, useWindowDimensions } from 'react-native';
import { AzText, Glass, Reveal, Screen, Switch, useAz, useReducedMotion } from '@abziyar/ui';
import { Aurora } from './aurora';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const desktop = width >= 840;
  const { c, shadow, isNight: night } = useAz();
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
  // One quiet light behind the mark: a faint aqua haze that drifts too slowly to notice, nothing more.
  // Each pool is at most 900 across, so it fades out well inside its box and never shows an edge.
  const haze = (w: number, dy = 0) => {
    const d = Math.min(w * 1.2, 900);
    return [
      { color: c.accent, size: d, x: w * 0.62, y: 20 + dy, dx: -d * 0.08, dy: 18, period: 14000, strength: night ? 0.16 : 0.22 },
      { color: c.primary, size: d * 0.85, x: w * 0.38, y: 60 + dy, dx: d * 0.08, dy: -12, period: 17000, strength: night ? 0.18 : 0.08 },
    ];
  };
  if (!desktop)
    return (
      <Screen
        top={top}
        scroll={false}
        maxWidth={560}
        contentStyle={{ flexGrow: 1, paddingTop: logo ? 56 : 8 }}
        // The haze starts at the screen's top edge, behind the status bar and the back button, so the band above the
        // content is the same colour as the page under it (it was cut at the content's top edge on the phone).
        backdrop={<Aurora blobs={haze(width, insets.top + (top ? 52 : 0))} style={{ top: 0, left: 0, right: 0, height: 520 }} />}
      >
        <View style={{ flex: 1, gap: 16 }}>
          {mark}
          {children}
        </View>
      </Screen>
    );
  return (
    <Screen gradientHeight={260} scroll maxWidth={472} contentStyle={{ flexGrow: 1, paddingTop: 90 }}>
      <Aurora blobs={haze(width)} style={{ top: -90, left: -(width - 472) / 2 - 16, width, height: 520 }} />
      <Glass radius={24} material="thick" contentStyle={{ paddingHorizontal: 22, paddingVertical: 24, gap: 12 }}>
        {mark}
        {children}
      </Glass>
      <AzText variant="footnote" color="text2" align="center" prose>
        ورود در وب اینترنت می‌خواهد. برای ثبت بی‌اینترنت در مزرعه از اپ گوشی استفاده کنید.
      </AzText>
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
