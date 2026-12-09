import { useEffect, useRef } from 'react';
import { Animated, Platform, Pressable, Switch as NativeSwitch } from 'react-native';
import { duration, size } from '@abziyar/tokens/typed';
import { enterEase, useReducedMotion } from '../theme/Motion';
import { useAz } from '../theme/ThemeProvider';

type SwitchProps = {
  value: boolean;
  onValueChange: (v: boolean) => void;
  disabled?: boolean;
  label: string;
};

export function Switch(props: SwitchProps) {
  const { c } = useAz();
  if (Platform.OS === 'web') return <WebSwitch {...props} />;
  return (
    <NativeSwitch
      accessibilityLabel={props.label}
      value={props.value}
      onValueChange={props.onValueChange}
      disabled={props.disabled}
      trackColor={{ false: c.fill2, true: c.switchOn }}
      ios_backgroundColor={c.fill2}
      thumbColor={Platform.OS === 'android' ? '#FFFFFF' : undefined}
      hitSlop={9}
    />
  );
}

const AnimatedSwitchTrack = Animated.createAnimatedComponent(Pressable);

function WebSwitch({ value, onValueChange, disabled, label }: SwitchProps) {
  const { c, shadow } = useAz();
  const reduced = useReducedMotion();
  const x = useRef(new Animated.Value(value ? 1 : 0)).current;
  useEffect(() => {
    if (reduced) {
      x.setValue(value ? 1 : 0);
      return;
    }
    const anim = Animated.timing(x, {
      toValue: value ? 1 : 0,
      duration: duration.fast,
      easing: enterEase,
      useNativeDriver: false,
    });
    anim.start();
    return () => anim.stop();
  }, [value, x, reduced]);
  const travel = size.switch - 27 - 4;
  // Physical `left`, not `start`: off = thumb on the left and on = thumb on the right, in RTL too (the way people here read a switch).
  return (
    <AnimatedSwitchTrack
      onPress={() => onValueChange(!value)}
      disabled={disabled}
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value, disabled: !!disabled }}
      hitSlop={8}
      style={{
        width: size.switch,
        height: 31,
        borderRadius: 16,
        backgroundColor: x.interpolate({ inputRange: [0, 1], outputRange: [c.fill2, c.switchOn] }),
        opacity: disabled ? 0.45 : 1,
        justifyContent: 'center',
        paddingHorizontal: 2,
      }}
    >
      <Animated.View
        style={{
          width: 27,
          height: 27,
          borderRadius: 14,
          backgroundColor: '#FFFFFF',
          boxShadow: shadow.thumb,
          position: 'absolute',
          left: x.interpolate({ inputRange: [0, 1], outputRange: [2, 2 + travel] }),
        }}
      />
    </AnimatedSwitchTrack>
  );
}
