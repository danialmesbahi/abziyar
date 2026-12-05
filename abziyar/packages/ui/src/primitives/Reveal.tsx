import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, Platform, type StyleProp, type ViewStyle } from 'react-native';
import { duration } from '@abziyar/tokens/typed';
import { enterEase, useReducedMotion } from '../theme/Motion';

/**
 * Entrance for a screen's parts: fades in and rises `offset` points, `delay` ms after mount,
 * so a page builds in order (logo, title, field, action). With Reduce Motion it is a plain fade.
 * The settled state is exactly the static layout.
 */
export function Reveal({
  children,
  delay = 0,
  offset = 12,
  scale = 1,
  time = duration.slow + 120,
  style,
}: {
  children: ReactNode;
  delay?: number;
  offset?: number;
  /** Starting scale, e.g. 0.86 for a mark that settles into place. */
  scale?: number;
  /** Length in ms; a second-step reveal (code after number) uses the shorter `duration.base`. */
  time?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const reduced = useReducedMotion();
  const t = useRef(new Animated.Value(0)).current;
  // Once settled the motion styles are dropped, so the page renders exactly as the static design.
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const anim = Animated.timing(t, {
      toValue: 1,
      delay: reduced ? 0 : delay,
      duration: reduced ? duration.base : time,
      easing: enterEase,
      useNativeDriver: false,
    });
    anim.start(({ finished }) => finished && setSettled(true));
    return () => anim.stop();
  }, [t, delay, reduced, time]);
  const move = reduced
    ? []
    : [
        { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [offset, 0] }) },
        ...(scale !== 1 ? [{ scale: t.interpolate({ inputRange: [0, 1], outputRange: [scale, 1] }) }] : []),
      ];
  // Native Animated sends a dropped `transform` as null, which iOS rejects (processTransform forEach of null),
  // so there the settled view keeps an empty transform instead of none.
  const rest = Platform.OS === 'web' ? null : { transform: [] };
  return <Animated.View style={[style, settled ? rest : { opacity: t, transform: move }]}>{children}</Animated.View>;
}

/** A short horizontal shake (wrong code, refused number). Call the returned `shake()`; Reduce Motion skips it. */
export function useShake() {
  const reduced = useReducedMotion();
  const x = useRef(new Animated.Value(0)).current;
  const [moving, setMoving] = useState(false);
  const shake = () => {
    if (reduced) return;
    x.setValue(0);
    setMoving(true);
    Animated.sequence(
      [10, -8, 6, -4, 2, 0].map((toValue) =>
        Animated.timing(x, { toValue, duration: 50, easing: Easing.linear, useNativeDriver: false }),
      ),
    ).start(() => setMoving(false));
  };
  return { shake, style: moving ? { transform: [{ translateX: x }] } : undefined };
}

/** A one-off pop (1 → `peak` → 1) whenever `trigger` changes to a truthy value. */
export function usePop(trigger: unknown, peak = 1.04) {
  const reduced = useReducedMotion();
  const s = useRef(new Animated.Value(1)).current;
  const first = useRef(true);
  const [moving, setMoving] = useState(false);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (reduced || !trigger) return;
    const anim = Animated.sequence([
      Animated.timing(s, { toValue: peak, duration: duration.fast, easing: enterEase, useNativeDriver: false }),
      Animated.timing(s, { toValue: 1, duration: duration.base, easing: enterEase, useNativeDriver: false }),
    ]);
    setMoving(true);
    anim.start(() => setMoving(false));
    return () => anim.stop();
  }, [trigger, reduced, s, peak]);
  return moving ? { transform: [{ scale: s }] } : undefined;
}
