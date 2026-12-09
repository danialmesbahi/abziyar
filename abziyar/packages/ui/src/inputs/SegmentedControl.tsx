import { useEffect, useRef, useState } from 'react';
import { Animated, Platform, Pressable, View } from 'react-native';
import { duration } from '@abziyar/tokens/typed';
import { enterEase, useReducedMotion } from '../theme/Motion';
import { radius, size } from '@abziyar/tokens/typed';
import { useAz } from '../theme/ThemeProvider';
import { AzText } from '../primitives/AzText';
import { faDigits } from '../format/digits';
import { hasNativeSegmented, NativeSegmented } from './NativeSegmented';
import { useShell } from '../navigation/AppShell';
import { ring } from '../primitives/shadow';

export interface Segment<K extends string> {
  key: K;
  label: string;
  /** Count after the label for filters: «همه ۸»، «در صف ۲». */
  count?: number;
  disabled?: boolean;
}

/**
 * iOS segmented control for filters and short choices: grey track without an outline,
 * white thumb with a soft shadow (night: one step lighter). 40 high on phones, 36 on desktop.
 */
export function SegmentedControl<K extends string>(props: { segments: Segment<K>[]; value: K; onChange: (k: K) => void; desk?: boolean }) {
  const { isNight } = useAz();
  const { segments, value, onChange } = props;
  // iPhone: Apple's own control (Mahdi: the real Apple kit wherever there is one). A segment that is switched off
  // has no native form, so those few stay drawn.
  if (hasNativeSegmented && !segments.some((s) => s.disabled))
    return (
      <NativeSegmented
        labels={segments.map((s) => (s.count == null ? s.label : s.label + ' ' + faDigits(s.count)))}
        index={Math.max(0, segments.findIndex((s) => s.key === value))}
        onIndex={(i) => segments[i] && onChange(segments[i]!.key)}
        night={isNight}
      />
    );
  return <DrawnSegmented {...props} />;
}

function DrawnSegmented<K extends string>({ segments, value, onChange, desk: asked }: { segments: Segment<K>[]; value: K; onChange: (k: K) => void; desk?: boolean }) {
  const { c, shadow } = useAz();
  // Mahdi, 2026-12-09: on the laptop the control is as wide as its choices, not a bar across the whole page,
  // and the chosen one stands out with a hairline, so every filter on desktop looks the same without a page deciding it.
  const desk = useShell().wide || !!asked;
  const h = desk ? size.dSegmented : size.segmented;
  const reduced = useReducedMotion();
  // One white thumb slides under the chosen segment (physical x from layout, so it is right in RTL too).
  const [frames, setFrames] = useState<Record<string, { x: number; width: number }>>({});
  const x = useRef(new Animated.Value(0)).current;
  const width = useRef(new Animated.Value(0)).current;
  const placed = useRef(false);
  // iOS and Android read `left` as the start edge in RTL, while layout x is physical, so there the thumb is
  // placed from the track's other edge. RTL is read from the layout itself (first segment on the right). Web keeps x.
  const [track, setTrack] = useState(0);
  const first = segments[0] && frames[segments[0].key];
  const last = segments.length > 1 ? frames[segments[segments.length - 1]!.key] : undefined;
  const swap = Platform.OS !== 'web' && !!first && !!last && first.x > last.x;
  const frame = frames[value];
  const target = frame && (!swap || track) ? { x: swap ? track - frame.x - frame.width : frame.x, width: frame.width } : undefined;
  useEffect(() => {
    if (!target) return;
    if (!placed.current || reduced) {
      placed.current = true;
      x.setValue(target.x);
      width.setValue(target.width);
      return;
    }
    const anim = Animated.parallel([
      Animated.timing(x, { toValue: target.x, duration: duration.base, easing: enterEase, useNativeDriver: false }),
      Animated.timing(width, { toValue: target.width, duration: duration.base, easing: enterEase, useNativeDriver: false }),
    ]);
    anim.start();
    return () => anim.stop();
  }, [target?.x, target?.width, reduced, x, width]);
  return (
    <View accessibilityRole="tablist" onLayout={(e) => setTrack(e.nativeEvent.layout.width)} style={{ height: h, flexDirection: 'row', backgroundColor: c.segTrack, borderRadius: radius.pill, padding: 3, gap: 2, alignSelf: desk ? 'flex-start' : 'stretch' }}>
      {target ? (
        <Animated.View
          pointerEvents="none"
          style={{ position: 'absolute', top: 3, bottom: 3, left: x, width, borderRadius: radius.pill, backgroundColor: c.segThumb, boxShadow: ring(1, c.controlLine) + ', ' + shadow.seg }}
        />
      ) : null}
      {segments.map((s) => {
        const on = s.key === value;
        return (
          <Pressable
            key={s.key}
            disabled={s.disabled}
            onPress={() => onChange(s.key)}
            accessibilityRole="tab"
            aria-selected={on}
            accessibilityState={{ selected: on, disabled: !!s.disabled }}
            accessibilityLabel={s.count !== undefined ? `${s.label} ${s.count}` : s.label}
            onLayout={({ nativeEvent: { layout } }) => {
              const key = s.key;
              setFrames((f) => (f[key]?.x === layout.x && f[key]?.width === layout.width ? f : { ...f, [key]: { x: layout.x, width: layout.width } }));
            }}
            style={{
              flex: desk ? undefined : 1,
              minWidth: desk ? 88 : undefined,
              borderRadius: radius.pill,
              // Until the layout is known the chosen segment paints its own thumb, so the first frame is never empty.
              backgroundColor: on && !target ? c.segThumb : 'transparent',
              boxShadow: on && !target ? shadow.seg : undefined,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 5,
              paddingHorizontal: desk ? 18 : 8,
            }}
          >
            <AzText variant={desk ? 'dTable' : 'subhead'} weight={on ? 700 : 500} color={s.disabled ? 'textDisabled' : on ? 'text' : 'text2'} numberOfLines={1}>
              {s.label}
            </AzText>
            {s.count !== undefined ? (
              <AzText variant="footnote" weight={600} color="text2" tabular>{faDigits(s.count)}</AzText>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}
