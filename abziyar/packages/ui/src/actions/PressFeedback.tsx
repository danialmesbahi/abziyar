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
const HOVER = 0.45;

/** The same colour fully transparent, so a background can fade in from nothing without a grey midpoint. */
export function clear(color: string) {
  const hex = /^#([0-9a-f]{6})$/i.exec(color)?.[1];
  if (hex) return `rgba(${parseInt(hex.slice(0, 2), 16)}, ${parseInt(hex.slice(2, 4), 16)}, ${parseInt(hex.slice(4, 6), 16)}, 0)`;
  const rgb = /^rgba?\(([^,]+),([^,]+),([^,)]+)/.exec(color);
  return rgb ? `rgba(${rgb[1]},${rgb[2]},${rgb[3]}, 0)` : color;
}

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
  // Web pointer hover (desktop): the control leans 45% of the way to its pressed colour, without shrinking.
  const [over, setOver] = useState(false);
  const value = useRef(new Animated.Value(0)).current;
  const pressed = down && !props.disabled;
  useEffect(() => {
    const toValue = pressed ? 1 : over && !props.disabled ? HOVER : 0;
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
  }, [value, pressed, over, props.disabled, reduced]);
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
      onHoverIn={(event) => {
        if (Platform.OS === 'web') setOver(true);
        props.onHoverIn?.(event);
      }}
      onHoverOut={(event) => {
        setOver(false);
        props.onHoverOut?.(event);
      }}
      style={[
        resolve(pressed),
        {
          transform: [
            { scale: reduced ? 1 : value.interpolate({ inputRange: [0, HOVER, 1], outputRange: [1, 1, scale] }) },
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
