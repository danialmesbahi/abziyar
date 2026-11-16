import { toAsciiDigits, toPersianDigits } from '@abziyar/domain';
import { type ComponentRef, useRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useTheme } from '@/theme';
import { noBrowserOutline } from '@/theme/web';
import { Text } from './text';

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
  const t = useTheme();
  const ref = useRef<ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(true);
  const boxes = Array.from({ length }, (_, i) => value[i] ?? '');
  return (
    <Pressable onPress={() => ref.current?.focus()} accessibilityLabel="کد پیامکی" style={styles.wrap}>
      <View style={[styles.row, { gap: t.space(2) }]}>
        {boxes.map((d, i) => {
          const active = focused && i === Math.min(value.length, length - 1);
          return (
            <View
              key={i}
              style={[
                styles.box,
                {
                  borderRadius: t.radius('tile'),
                  backgroundColor: t.c('surface'),
                  borderColor: error ? t.c('crit') : active ? t.c('focus') : t.c('control-line'),
                  borderWidth: error || active ? 2 : 1,
                },
              ]}
            >
              <Text variant="num-entry">{d ? toPersianDigits(d) : ''}</Text>
            </View>
          );
        })}
      </View>
      <TextInput
        ref={ref}
        value={value}
        onChangeText={(s) => onChange(toAsciiDigits(s).replace(/\D/g, '').slice(0, length))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        editable={!disabled}
        autoFocus
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        maxLength={length}
        caretHidden
        style={styles.hidden}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { alignSelf: 'stretch' },
  row: { flexDirection: 'row', direction: 'ltr', justifyContent: 'center' },
  box: { width: 56, height: 64, alignItems: 'center', justifyContent: 'center' },
  hidden: { position: 'absolute', opacity: 0, width: 1, height: 1, ...(noBrowserOutline as object) },
});
