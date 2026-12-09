import { NativeProgressBar, hasNativeProgressBar } from './NativeProgressBar';
import { useEffect, useRef, useState } from 'react';
import { Animated, Platform, View, type DimensionValue } from 'react-native';
import { radius } from '@abziyar/tokens/typed';
import { enterEase, useReducedMotion } from '../theme/Motion';
import { useAz } from '../theme/ThemeProvider';
import { AzText } from '../primitives/AzText';

/** Progress of a round: labels above a 6 bar («۴ از ۷ استخر»). */
export function Progress({ value, label, end }: { value: number; label?: string; end?: string }) {
  const { c, isNight } = useAz();
  const now = Math.round(Math.max(0, Math.min(1, value)) * 100);
  const pct = `${now}%` as DimensionValue;
  return (
    <View style={{ gap: 8 }} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now }}>
      {label || end ? (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <AzText variant="footnote" color="text2">
            {label ?? ''}
          </AzText>
          <AzText variant="footnote" color="text2">
            {end ?? ''}
          </AzText>
        </View>
      ) : null}
      {hasNativeProgressBar ? (
        <NativeProgressBar value={now / 100} color={c.primary} night={isNight} />
      ) : (
        <View style={{ height: 6, borderRadius: 3, backgroundColor: c.fill2, overflow: 'hidden' }}>
          <View style={{ width: pct, height: '100%', borderRadius: 3, backgroundColor: c.primary }} />
        </View>
      )}
    </View>
  );
}

/** Loading placeholder: grey block that breathes. Use the shape of the content it stands for. */
export function Skeleton({
  width = '100%',
  height = 16,
  r = radius.md,
}: {
  width?: DimensionValue;
  height?: number;
  r?: number;
}) {
  const { c } = useAz();
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const delay = setTimeout(() => setVisible(true), 300);
    return () => clearTimeout(delay);
  }, []);
  const o = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!visible || reduced) {
      o.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(o, {
          toValue: 0.55,
          duration: 800,
          easing: enterEase,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(o, {
          toValue: 1,
          duration: 800,
          easing: enterEase,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [o, reduced, visible]);
  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width, height, borderRadius: r, backgroundColor: c.fill1, opacity: visible ? o : 0 }}
    />
  );
}
