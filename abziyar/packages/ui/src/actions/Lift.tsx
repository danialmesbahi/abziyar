import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Platform, Pressable, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import { duration, radius as radii } from '@abziyar/tokens/typed';
import { enterEase, useReducedMotion } from '../theme/Motion';
import { useAz } from '../theme/ThemeProvider';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * A card that opens something. Pointer over it (web and desktop): it rises 4, its shadow deepens to shadow-2 and a thin edge lights up.
 * Pressed: it settles back and shrinks to 0.98. Both ease in and out with the standard curve; reduced motion keeps
 * only the deeper shadow, without movement.
 */
export function Lift({
  children,
  radius = radii.card,
  style,
  ...props
}: Omit<PressableProps, 'style' | 'children'> & { children: ReactNode; radius?: number; style?: StyleProp<ViewStyle> }) {
  const { c, shadow } = useAz();
  const reduced = useReducedMotion();
  const [over, setOver] = useState(false);
  const [down, setDown] = useState(false);
  const hover = useRef(new Animated.Value(0)).current;
  const press = useRef(new Animated.Value(0)).current;
  const on = !props.disabled;
  useEffect(() => {
    const go = (v: Animated.Value, to: number, ms: number) => {
      if (reduced) return v.setValue(to);
      Animated.timing(v, { toValue: to, duration: ms, easing: enterEase, useNativeDriver: false }).start();
    };
    go(hover, over && on && !down ? 1 : 0, duration.base);
    go(press, down && on ? 1 : 0, duration.fast);
  }, [over, down, on, reduced, hover, press]);
  return (
    <AnimatedPressable
      {...props}
      {...(Platform.OS === 'web' ? { delayPressIn: 0, delayPressOut: 0 } : {})}
      onPressIn={(e) => (setDown(true), props.onPressIn?.(e))}
      onPressOut={(e) => (setDown(false), props.onPressOut?.(e))}
      onHoverIn={(e) => (Platform.OS === 'web' && setOver(true), props.onHoverIn?.(e))}
      onHoverOut={(e) => (setOver(false), props.onHoverOut?.(e))}
      style={[
        style,
        reduced ? null : {
          transform: [
            { translateY: hover.interpolate({ inputRange: [0, 1], outputRange: [0, -4] }) },
            { scale: press.interpolate({ inputRange: [0, 1], outputRange: [1, 0.98] }) },
          ],
        },
      ]}
    >
      {/* the deeper shadow sits behind the card and fades in, since a shadow itself cannot be animated */}
      <Animated.View pointerEvents="none" style={{ position: 'absolute', inset: 0, borderRadius: radius, boxShadow: shadow['2'], opacity: hover }} />
      <View style={{ flexGrow: 1 }}>{children}</View>
      <Animated.View pointerEvents="none" style={{ position: 'absolute', inset: 0, borderRadius: radius, boxShadow: 'inset 0 0 0 1px ' + c.primaryHover, opacity: hover.interpolate({ inputRange: [0, 1], outputRange: [0, 0.55] }) }} />
    </AnimatedPressable>
  );
}
