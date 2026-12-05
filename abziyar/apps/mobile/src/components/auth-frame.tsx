import { type ReactNode, useEffect, useRef, useState } from 'react';
import { browserRemembered, rememberBrowser } from '@/utils/token-store';
import { Animated, Easing, Platform, View, useWindowDimensions } from 'react-native';
import { AzText, Glass, Reveal, Screen, Switch, useAz, useReducedMotion } from '@abziyar/ui';
import { BellRingingIcon, CloudSlashIcon, PackageIcon } from 'phosphor-react-native';
import { Aurora, Waves } from './aurora';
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
  const { width, height } = useWindowDimensions();
  const desktop = width >= 840;
  // The brand panel needs room beside a 400 form; a narrow desktop window keeps the single column.
  const split = width >= 1080;
  const { c, shadow, isNight: night } = useAz();
  const size = desktop ? 64 : 76;
  const [intro] = useState(() => logo && !introPlayed);
  useEffect(() => {
    if (intro) introPlayed = true;
  }, [intro]);
  const logoMark = (
    <View style={{ width: size, height: size, alignSelf: 'center' }}>
      {intro && <Ripple size={size} />}
      {/* An aqua glow under the mark, as if lit from the water below. */}
      <View style={{ borderRadius: size / 4, boxShadow: shadow['2'] + ', 0 14px 36px rgba(9, 183, 220, 0.38)' }}>
        <Logo size={size} />
      </View>
    </View>
  );
  const mark = logo && (intro ? (
    <Reveal scale={0.86} offset={6} style={{ alignSelf: 'center' }}>
      {logoMark}
    </Reveal>
  ) : logoMark);
  // Light pools behind the form: aqua and deep teal, stronger at night so the glass still has light to bend.
  const pools = (w: number) => [
    { color: c.accent, size: w * 1.1, x: w * 0.85, y: 40, dx: -w * 0.12, dy: 36, period: 9000, strength: night ? 0.38 : 0.6 },
    { color: c.primary, size: w * 0.95, x: w * 0.1, y: 150, dx: w * 0.14, dy: -24, period: 11000, strength: night ? 0.45 : 0.3 },
    { color: '#7FE3F5', size: w * 0.7, x: w * 0.5, y: -40, dx: w * 0.08, dy: 40, period: 13000, strength: night ? 0.16 : 0.65 },
  ];
  if (!desktop)
    return (
      <Screen top={top} scroll={false} maxWidth={560} contentStyle={{ flexGrow: 1, paddingTop: logo ? 48 : 8 }}>
        <Aurora blobs={pools(Math.min(width, 560))} style={{ top: logo ? -48 : -8, left: -16, right: -16, height: 540 }} />
        {logo && (
          // The lower screen is the pond: the form card floats on it.
          <View pointerEvents="none" style={{ position: 'absolute', top: 262, left: -16, right: -16, height: height - 262 + 48 }}>
            <Waves width={Math.min(width, 560)} color={c.accent} height={height - 262 + 48} opacity={night ? 1.2 : 1} />
          </View>
        )}
        <View style={{ flex: 1, gap: 16 }}>
          {mark}
          {children}
        </View>
      </Screen>
    );
  const note = (
    <AzText variant="footnote" color="text2" align="center" prose>
      ورود در وب اینترنت می‌خواهد. برای ثبت بی‌اینترنت در مزرعه از اپ گوشی استفاده کنید.
    </AzText>
  );
  const form = (
    <View style={{ width: '100%', maxWidth: 420, alignSelf: 'center', gap: 16 }}>
      <Glass radius={28} material="thick" contentStyle={{ paddingHorizontal: 24, paddingVertical: 28, gap: 14 }}>
        {mark}
        {children}
      </Glass>
      {note}
    </View>
  );
  return (
    <Screen
      scroll
      grey
      contentStyle={{ flexGrow: 1, padding: 16, paddingTop: 16, flexDirection: 'row', gap: 16, minHeight: height }}
    >
      <View style={{ flex: 1, justifyContent: 'center', paddingVertical: 40, paddingHorizontal: split ? 24 : 0 }}>
        {!split && <Aurora blobs={pools(width)} style={{ top: -16, left: -16, right: -16, height: height }} />}
        {split && <Aurora blobs={pools(width * 0.5)} style={{ top: -16, left: -16, right: -8, height: height }} />}
        {form}
      </View>
      {split && <BrandPanel height={height - 32} width={Math.min(760, width * 0.5)} />}
    </Screen>
  );
}

/** Desktop brand side: deep water, drifting light, three plain promises and rolling waves at the foot. */
function BrandPanel({ height, width }: { height: number; width: number }) {
  const { c } = useAz();
  const points = [
    { icon: CloudSlashIcon, text: 'اکسیژن، دما و وعده‌ها حتی بی‌اینترنت در مزرعه ثبت می‌شوند.' },
    { icon: BellRingingIcon, text: 'اکسیژن پایین همان لحظه به صاحب مزرعه هشدار می‌دهد.' },
    { icon: PackageIcon, text: 'انبار خوراک با هر وعده خودش به‌روز می‌شود.' },
  ];
  return (
    <View
      style={{
        width,
        minHeight: height,
        borderRadius: 32,
        overflow: 'hidden',
        backgroundColor: '#04364A',
        backgroundImage: 'linear-gradient(160deg, #027493 0%, #04425A 45%, #021E2C 100%)',
        padding: 40,
        justifyContent: 'space-between',
      }}
    >
      <Aurora
        style={{ top: 0, left: 0, right: 0, bottom: 0 }}
        blobs={[
          { color: c.accent, size: width * 1.1, x: width * 0.2, y: height * 0.15, dx: width * 0.15, dy: 40, period: 10000, strength: 0.45 },
          { color: '#7FE3F5', size: width * 0.8, x: width * 0.9, y: height * 0.55, dx: -width * 0.12, dy: -50, period: 12500, strength: 0.22 },
        ]}
      />
      <Reveal delay={120} offset={10}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Logo size={44} />
          <AzText variant="dTitle3" style={{ color: '#FFFFFF' }}>آبزیار</AzText>
        </View>
      </Reveal>
      <View style={{ gap: 28, paddingBottom: 96 }}>
        <Reveal delay={200} offset={14}>
          <AzText variant="dTitle1" style={{ color: '#FFFFFF', fontSize: 40, lineHeight: 54, maxWidth: 440 }}>
            هر صبح مزرعه، در یک نگاه
          </AzText>
        </Reveal>
        <View style={{ gap: 12 }}>
          {points.map((p, i) => (
            <Reveal key={p.text} delay={300 + i * 90} offset={10}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 14,
                  maxWidth: 460,
                  paddingVertical: 12,
                  paddingHorizontal: 16,
                  borderRadius: 18,
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                  borderWidth: 1,
                  borderColor: 'rgba(255, 255, 255, 0.12)',
                }}
              >
                <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: 'rgba(127, 227, 245, 0.18)', alignItems: 'center', justifyContent: 'center' }}>
                  <p.icon size={20} color="#7FE3F5" />
                </View>
                <AzText variant="dBody" style={{ color: 'rgba(255, 255, 255, 0.92)', flex: 1 }}>{p.text}</AzText>
              </View>
            </Reveal>
          ))}
        </View>
      </View>
      <Waves width={width} color="#09B7DC" height={140} opacity={1.6} />
    </View>
  );
}

/** Phone sign-in form on thick glass (radius 32, the phone's corner); on desktop the frame already is the card. */
export function FormCard({ glass, children }: { glass: boolean; children: ReactNode }) {
  if (!glass) return <>{children}</>;
  return (
    <Reveal delay={180} offset={24}>
      <Glass radius={32} material="thick" contentStyle={{ padding: 16, paddingTop: 18, gap: 16 }}>
        {children}
      </Glass>
    </Reveal>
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
