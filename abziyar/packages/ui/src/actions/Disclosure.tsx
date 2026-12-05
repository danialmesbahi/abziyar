import { duration } from '@abziyar/tokens/typed';
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Animated } from 'react-native';
import { enterEase, exitEase } from '../theme/Motion';

export function Disclosure({ open, children }: { open: boolean; children: ReactNode }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const [present, setPresent] = useState(false);
  useLayoutEffect(() => {
    if (open) setPresent(true);
    const animation = Animated.timing(opacity, {
      toValue: open ? 1 : 0, duration: duration.base,
      easing: open ? enterEase : exitEase, useNativeDriver: true,
    });
    animation.start(({ finished }) => { if (finished && !open) setPresent(false); });
    return () => animation.stop();
  }, [open, opacity]);
  if (!open && !present) return null;
  return <Animated.View testID="az-row-actions" style={{ opacity }} pointerEvents={open ? 'auto' : 'none'}
    importantForAccessibility={open ? 'auto' : 'no-hide-descendants'} accessibilityElementsHidden={!open}>
    {children}
  </Animated.View>;
}
