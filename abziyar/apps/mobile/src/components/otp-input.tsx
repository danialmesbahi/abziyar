import { toAsciiDigits, toPersianDigits } from '@abziyar/domain';
import { duration, radius } from '@abziyar/tokens/typed';
import { AzText, ring, useAz, useReducedMotion, useShake } from '@abziyar/ui';
import { type ComponentRef, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, TextInput, View } from 'react-native';
import { signalFeedback } from '@/morning/feedback';
import { noBrowserOutline } from '@/theme/web';

type Props = {
  length: number;
  value: string;
  onChange: (v: string) => void;
  error?: boolean;
  disabled?: boolean;
  /** The full code is being checked: the boxes ripple left to right until the answer. */
  checking?: boolean;
};

/**
 * One hidden input behind N boxes, so SMS autofill (iOS one-time-code,
 * Android SMS retriever hint) fills all boxes at once. Boxes read left to
 * right like the number in the SMS.
 */
// The code reads left to right like the SMS. Native takes the Yoga `direction` style; the web has no such style
// (it warns) and takes the HTML `dir` attribute instead, which React Native Web passes through.
const ltr = Platform.OS === 'web' ? ({ dir: 'ltr' } as object) : {};

export function OtpInput({ length, value, onChange, error, disabled, checking }: Props) {
  const { c } = useAz();
  const reduced = useReducedMotion();
  const scales = useRef(Array.from({ length }, () => new Animated.Value(1))).current;
  const { shake, style: shaking } = useShake();
  const typed = useRef(value.length);
  // Scale styles exist only while a box moves, so resting boxes render exactly as designed.
  const [moving, setMoving] = useState(0);
  const run = (anim: Animated.CompositeAnimation) => {
    setMoving((n) => n + 1);
    anim.start(() => setMoving((n) => n - 1));
    return anim;
  };
  // Each new digit lands with a small pop in its box.
  useEffect(() => {
    const grew = value.length > typed.current;
    typed.current = value.length;
    const cell = scales[value.length - 1];
    if (!grew || reduced || !cell) return;
    cell.setValue(0.86);
    // A short timed overshoot rather than a spring: same feel, but it ends on time.
    run(
      Animated.timing(cell, {
        toValue: 1,
        duration: duration.base,
        easing: Easing.out(Easing.back(2.4)),
        useNativeDriver: false,
      }),
    );
  }, [value, reduced, scales]);
  // A wrong code shakes the row with a warning tap.
  useEffect(() => {
    if (!error) return;
    shake();
    signalFeedback('warning');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [error]);
  useEffect(() => {
    if (!checking || reduced) return;
    const wave = Animated.loop(
      Animated.stagger(
        70,
        scales.map((v) =>
          Animated.sequence([
            Animated.timing(v, { toValue: 1.07, duration: duration.fast, easing: Easing.out(Easing.quad), useNativeDriver: false }),
            Animated.timing(v, { toValue: 1, duration: duration.base, easing: Easing.inOut(Easing.quad), useNativeDriver: false }),
          ]),
        ),
      ),
    );
    run(wave);
    return () => {
      wave.stop();
      scales.forEach((v) => v.setValue(1));
    };
  }, [checking, reduced, scales]);
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const reported = useRef('');
  useEffect(() => {
    if (!value && reported.current) {
      reported.current = '';
      input.current?.clear();
    }
  }, [value]);
  const [focused, setFocused] = useState(true);
  const boxes = Array.from({ length }, (_, i) => value[i] ?? '');
  return (
    <View style={styles.wrap}>
      <Animated.View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[styles.row, { gap: 10 }, shaking]}
        {...ltr}
      >
        {boxes.map((d, i) => {
          const active = !disabled && focused && i === Math.min(value.length, length - 1);
          return (
            <Animated.View
              key={i}
              testID={'otp-cell-' + i}
              style={[
                styles.box,
                {
                  borderRadius: radius.tile,
                  backgroundColor: c.control,
                  // inset ring like every field of the design system: 2px red on a wrong code, 2px focus on the next box
                  boxShadow: error ? ring(2, c.crit) : checking ? ring(2, c.focus) : active ? ring(2, c.focus) : ring(1, c.controlLine),
                  transform: moving > 0 ? [{ scale: scales[i]! }] : Platform.OS === 'web' ? undefined : [],
                },
              ]}
            >
              <AzText variant="title2" style={{ fontSize: 28, lineHeight: 36 }}>
                {d ? toPersianDigits(d) : ''}
              </AzText>
            </Animated.View>
          );
        })}
      </Animated.View>
      <TextInput
        accessibilityLabel="کد تأیید"
        ref={input}
        {...(Platform.OS === 'web' ? { value } : { defaultValue: '' })}
        onChangeText={(s) => {
          const code = toAsciiDigits(s).replace(/\D/g, '').slice(0, length);
          reported.current = code;
          onChange(code);
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        editable={!disabled}
        autoFocus={!disabled}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        maxLength={length}
        caretHidden
        style={styles.hidden}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignSelf: 'stretch' },
  row: { flexDirection: 'row', justifyContent: 'center', ...(Platform.OS === 'web' ? null : { direction: 'ltr' as const }) },
  box: { width: 52, maxWidth: '17%', height: 62, alignItems: 'center', justifyContent: 'center' },
  hidden: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: '100%',
    height: '100%',
    color: 'transparent',
    backgroundColor: 'transparent',
    ...(noBrowserOutline as object),
  },
});
