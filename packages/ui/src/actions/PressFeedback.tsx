import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { duration } from '@abziyar/tokens/typed';
import { enterEase, useReducedMotion } from '../theme/Motion';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** Shared press feedback. The hit target remains a single accessible control. */
export function PressFeedback({
  scale = 0.97,
  style,
  children,
  ...props
}: Omit<PressableProps, 'style' | 'children'> & {
  scale?: number;
  children: ReactNode;
  style?: StyleProp<ViewStyle> | ((state: { pressed: boolean }) => StyleProp<ViewStyle>);
}) {
  const reduced = useReducedMotion();
  const [down, setDown] = useState(false);
  const value = useRef(new Animated.Value(0)).current;
  const pressed = down && !props.disabled;
  useEffect(() => {
    const toValue = pressed ? 1 : 0;
    if (reduced) {
      value.setValue(toValue);
      return;
    }
    const anim = Animated.timing(value, {
      toValue,
      duration: duration.fast,
      easing: enterEase,
      useNativeDriver: false,
    });
    anim.start();
    return () => anim.stop();
  }, [value, pressed, reduced]);
  const resolve = (isPressed: boolean) =>
    StyleSheet.flatten(typeof style === 'function' ? style({ pressed: isPressed }) : style);
  const idle = resolve(false)?.backgroundColor;
  const active = resolve(true)?.backgroundColor;
  return (
    <AnimatedPressable
      {...props}
      {...(Platform.OS === 'web' ? { delayPressIn: 0, delayPressOut: 0 } : {})}
      onPressIn={(event) => {
        setDown(true);
        props.onPressIn?.(event);
      }}
      onPressOut={(event) => {
        setDown(false);
        props.onPressOut?.(event);
      }}
      style={[
        resolve(pressed),
        {
          transform: [
            { scale: reduced ? 1 : value.interpolate({ inputRange: [0, 1], outputRange: [1, scale] }) },
          ],
          ...(typeof idle === 'string' &&
            typeof active === 'string' &&
            idle !== active && {
              backgroundColor: value.interpolate({ inputRange: [0, 1], outputRange: [idle, active] }),
            }),
        },
      ]}
    >
      {children}
    </AnimatedPressable>
  );
}
