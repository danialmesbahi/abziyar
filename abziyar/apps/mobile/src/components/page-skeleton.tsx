import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import { AzText, useAz, useReducedMotion } from '@abziyar/ui';

/**
 * Placeholder for a page whose data is on the way. Nothing for the first 250 ms (a fast load never flashes),
 * then grey blocks in the shape of the page with a slow breathing pulse, so the real page lands in the same places.
 * `slow` shows after `slowAfter` ms below the blocks, for the escape actions of a load that hangs.
 */
export function PageSkeleton({
  title,
  wide,
  label,
  slow,
  slowAfter = 6000,
}: {
  title?: string;
  wide?: boolean;
  label: string;
  slow?: React.ReactNode;
  slowAfter?: number;
}) {
  const { c } = useAz();
  const reduced = useReducedMotion();
  const [stage, setStage] = useState<'wait' | 'blocks' | 'slow'>('wait');
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const show = setTimeout(() => setStage('blocks'), 250);
    const late = setTimeout(() => setStage('slow'), slowAfter);
    return () => {
      clearTimeout(show);
      clearTimeout(late);
    };
  }, [slowAfter]);
  useEffect(() => {
    if (reduced || stage === 'wait') return;
    const ease = Easing.inOut(Easing.sin);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 800, easing: ease, useNativeDriver: false }),
        Animated.timing(pulse, { toValue: 0, duration: 800, easing: ease, useNativeDriver: false }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse, reduced, stage]);
  if (stage === 'wait') return <View accessibilityLabel={label} accessibilityLiveRegion="polite" />;
  const opacity = reduced ? 0.8 : pulse.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] });
  const block = (height: number, width: number | `${number}%` = '100%', radius = 18) => (
    <Animated.View style={{ height, width, borderRadius: radius, backgroundColor: c.fill1, opacity }} />
  );
  return (
    <View style={{ gap: 16 }} accessibilityLabel={label} accessibilityLiveRegion="polite">
      {title ? (
        <View style={{ gap: 6 }}>
          <AzText variant={wide ? 'dTitle1' : 'largeTitle'} accessibilityRole="header">
            {title}
          </AzText>
          {block(14, 180, 7)}
        </View>
      ) : null}
      {block(40, '100%', 20)}
      {block(wide ? 150 : 172, '100%', 22)}
      <View style={{ gap: 8 }}>
        {block(12, 110, 6)}
        <View style={{ borderRadius: 18, overflow: 'hidden', gap: 1 }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <Animated.View key={i} style={{ height: 46, backgroundColor: c.fill1, opacity }} />
          ))}
        </View>
      </View>
      {stage === 'slow' ? slow : null}
    </View>
  );
}
