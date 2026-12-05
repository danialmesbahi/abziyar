import { useEffect, useRef } from 'react';
import { Animated, Easing, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useReducedMotion } from '@abziyar/ui';

/** One slow back-and-forth drift (sine in and out), forever. Reduce Motion keeps it still. */
function useDrift(period: number, reduced: boolean) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduced) return;
    const ease = Easing.inOut(Easing.sin);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(t, { toValue: 1, duration: period, easing: ease, useNativeDriver: false }),
        Animated.timing(t, { toValue: 0, duration: period, easing: ease, useNativeDriver: false }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [t, period, reduced]);
  return t;
}

type Blob = { color: string; size: number; x: number; y: number; dx: number; dy: number; period: number; strength: number };

/**
 * Brand light behind the sign-in: soft aqua pools that drift like light on water.
 * Radial gradients in SVG (no blur filter), so it looks the same on web, iOS and Android.
 */
export function Aurora({ blobs, style }: { blobs: Blob[]; style?: StyleProp<ViewStyle> }) {
  const reduced = useReducedMotion();
  return (
    <View pointerEvents="none" style={[{ position: 'absolute', overflow: 'hidden' }, style]}>
      {blobs.map((b, i) => (
        <Pool key={i} blob={b} id={'aurora' + i} reduced={reduced} />
      ))}
    </View>
  );
}

function Pool({ blob: b, id, reduced }: { blob: Blob; id: string; reduced: boolean }) {
  const t = useDrift(b.period, reduced);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: b.x - b.size / 2,
        top: b.y - b.size / 2,
        width: b.size,
        height: b.size,
        transform: [
          { translateX: t.interpolate({ inputRange: [0, 1], outputRange: [0, b.dx] }) },
          { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, b.dy] }) },
          { scale: t.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] }) },
        ],
      }}
    >
      <Svg width={b.size} height={b.size}>
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={b.color} stopOpacity={b.strength} />
            <Stop offset="0.55" stopColor={b.color} stopOpacity={b.strength * 0.35} />
            <Stop offset="1" stopColor={b.color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width={b.size} height={b.size} fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  );
}

/** Two layers of gentle waves that roll sideways at the foot of the brand panel. */
export function Waves({ width, color, height = 120, opacity = 1 }: { width: number; color: string; height?: number; opacity?: number }) {
  const reduced = useReducedMotion();
  const slow = useDrift(7000, reduced);
  const fast = useDrift(5200, reduced);
  const h = height;
  // A wave 2 screens wide, so a sideways drift of half a period never shows an edge.
  const wave = (amp: number, len: number, base: number) => {
    const w = width * 2 + len;
    let d = `M0 ${base}`;
    for (let x = 0; x <= w; x += len) d += ` q ${len / 4} ${-amp} ${len / 2} 0 t ${len / 2} 0`;
    return d + ` L ${w} ${h} L 0 ${h} Z`;
  };
  const layer = (t: Animated.Value, amp: number, len: number, base: number, opacity: number, id: string) => (
    <Animated.View
      style={{
        position: 'absolute',
        bottom: 0,
        left: -len,
        transform: [{ translateX: t.interpolate({ inputRange: [0, 1], outputRange: [0, len] }) }],
      }}
    >
      <Svg width={width * 2 + len} height={h}>
        {/* Deeper water is denser: the fill gains strength toward the bottom. */}
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={color} stopOpacity={opacity} />
            <Stop offset="1" stopColor={color} stopOpacity={Math.min(1, opacity * (h > 200 ? 2.4 : 1))} />
          </LinearGradient>
        </Defs>
        <Path d={wave(amp, len, base)} fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  );
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: h, overflow: 'hidden' }}>
      {layer(slow, 14, 260, 22, 0.12 * opacity, 'waveBack')}
      {layer(fast, 10, 180, 42, 0.16 * opacity, 'waveFront')}
      {h > 200 && <Bubbles width={width} height={h} reduced={reduced} />}
    </View>
  );
}

/** A few bubbles rising from the pond floor to the surface and fading there, each on its own clock. */
function Bubbles({ width, height, reduced }: { width: number; height: number; reduced: boolean }) {
  if (reduced) return null;
  const spots = [
    { x: 0.12, r: 4, period: 7600, delay: 0 },
    { x: 0.27, r: 7, period: 9800, delay: 2100 },
    { x: 0.44, r: 3, period: 6900, delay: 4300 },
    { x: 0.61, r: 5, period: 8800, delay: 1200 },
    { x: 0.78, r: 8, period: 10400, delay: 3500 },
    { x: 0.9, r: 4, period: 7300, delay: 5600 },
  ];
  return (
    <>
      {spots.map((b) => (
        <Bubble key={b.x} left={b.x * width} r={b.r} rise={height - 60} period={b.period} delay={b.delay} />
      ))}
    </>
  );
}

function Bubble({ left, r, rise, period, delay }: { left: number; r: number; rise: number; period: number; delay: number }) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(t, { toValue: 1, duration: period, easing: Easing.in(Easing.quad), useNativeDriver: false }),
        Animated.timing(t, { toValue: 0, duration: 0, useNativeDriver: false }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [t, period, delay]);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        bottom: 0,
        left,
        width: r * 2,
        height: r * 2,
        borderRadius: r,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.7)',
        backgroundColor: 'rgba(255, 255, 255, 0.18)',
        opacity: t.interpolate({ inputRange: [0, 0.1, 0.85, 1], outputRange: [0, 0.9, 0.7, 0] }),
        transform: [
          { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, -rise] }) },
          { translateX: t.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, 4, 0, -4, 0] }) },
        ],
      }}
    />
  );
}
