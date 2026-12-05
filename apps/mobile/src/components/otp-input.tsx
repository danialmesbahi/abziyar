import { toAsciiDigits, toPersianDigits } from '@abziyar/domain';
import { radius } from '@abziyar/tokens/typed';
import { AzText, ring, useAz } from '@abziyar/ui';
import { type ComponentRef, useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, TextInput, View } from 'react-native';
import { noBrowserOutline } from '@/theme/web';

type Props = {
  length: number;
  value: string;
  onChange: (v: string) => void;
  error?: boolean;
  disabled?: boolean;
};

/**
 * One hidden input behind N boxes, so SMS autofill (iOS one-time-code,
 * Android SMS retriever hint) fills all boxes at once. Boxes read left to
 * right like the number in the SMS.
 */
export function OtpInput({ length, value, onChange, error, disabled }: Props) {
  const { c } = useAz();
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
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[styles.row, { gap: 10 }]}
      >
        {boxes.map((d, i) => {
          const active = !disabled && focused && i === Math.min(value.length, length - 1);
          return (
            <View
              key={i}
              testID={'otp-cell-' + i}
              style={[
                styles.box,
                {
                  borderRadius: radius.tile,
                  backgroundColor: c.control,
                  // inset ring like every field of the design system: 2px red on a wrong code, 2px focus on the next box
                  boxShadow: error ? ring(2, c.crit) : active ? ring(2, c.focus) : ring(1, c.controlLine),
                },
              ]}
            >
              <AzText variant="title2" style={{ fontSize: 28, lineHeight: 36 }}>
                {d ? toPersianDigits(d) : ''}
              </AzText>
            </View>
          );
        })}
      </View>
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
  row: { flexDirection: 'row', direction: 'ltr', justifyContent: 'center' },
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
