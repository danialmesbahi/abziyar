import { useEffect, useRef } from 'react';
import { Animated, Pressable } from 'react-native';
import { duration, size } from '@abziyar/tokens/typed';
import { useAz } from '../theme/ThemeProvider';

/** iOS switch 51 × 31, green when on, white 27 thumb. The whole row should also toggle it. */
export function Switch({ value, onValueChange, disabled, label }: { value: boolean; onValueChange: (v: boolean) => void; disabled?: boolean; label: string }) {
  const { c, shadow } = useAz();
  const x = useRef(new Animated.Value(value ? 1 : 0)).current;
  useEffect(() => {
    Animated.timing(x, { toValue: value ? 1 : 0, duration: duration.base, useNativeDriver: false }).start();
  }, [value, x]);
  const travel = size.switch - 27 - 4;
  // logical `start`: off = thumb at the start edge (right in RTL, like iOS), on = the end edge
  return (
    <Pressable
      onPress={() => onValueChange(!value)}
      disabled={disabled}
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value, disabled: !!disabled }}
      hitSlop={8}
      style={{ width: size.switch, height: 31, borderRadius: 16, backgroundColor: value ? c.switchOn : c.fill2, opacity: disabled ? 0.45 : 1, justifyContent: 'center', paddingHorizontal: 2 }}
    >
      <Animated.View
        style={{
          width: 27,
          height: 27,
          borderRadius: 14,
          backgroundColor: '#FFFFFF',
          boxShadow: shadow.thumb,
          position: 'absolute',
          start: x.interpolate({ inputRange: [0, 1], outputRange: [2, 2 + travel] }),
        }}
      />
    </Pressable>
  );
}
