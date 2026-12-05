import { duration } from '@abziyar/tokens/typed';
import { useLayoutEffect, useRef } from 'react';
import { Animated, Platform, StyleSheet } from 'react-native';
import { exitEase } from '../theme/Motion';
import { useAz } from '../theme/ThemeProvider';

/** Place behind a saved row's contents. Each completed local save starts one colour wash. */
export function SaveFeedback({ revision }: { revision: number }) {
  const { c } = useAz();
  const opacity = useRef(new Animated.Value(0)).current;
  const seen = useRef(revision);
  useLayoutEffect(() => {
    if (revision === seen.current) return;
    seen.current = revision;
    if (!revision) {
      opacity.setValue(0);
      return;
    }
    opacity.setValue(1);
    const animation = Animated.timing(opacity, {
      toValue: 0, duration: duration.base, easing: exitEase, useNativeDriver: Platform.OS !== 'web',
    });
    animation.start();
    return () => animation.stop();
  }, [revision, opacity]);
  return <Animated.View testID="az-saved-row-feedback" pointerEvents="none" accessibilityElementsHidden
    importantForAccessibility="no-hide-descendants" style={[StyleSheet.absoluteFill, { backgroundColor: c.okBg, opacity }]} />;
}
