import { useEffect, useRef } from 'react';
import { Animated, Easing, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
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
