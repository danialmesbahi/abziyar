import { type ComponentRef, forwardRef, useState } from 'react';
import { StyleSheet, TextInput, type TextInputProps, View } from 'react-native';
import { noBrowserOutline } from '@/theme/web';
import { useTheme } from '@/theme';
import { Text } from './text';

type Props = TextInputProps & { label: string; error?: string | null; ltr?: boolean };

/** Labelled field: radius-md, control-line border, 2 px focus ring (design system v3.1). */
export const TextField = forwardRef<ComponentRef<typeof TextInput>, Props>(function TextField({ label, error, ltr, style, ...rest }, ref) {
  const t = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: t.space(2) }}>
      <Text variant="subhead" tone="text-2">
        {label}
      </Text>
      <TextInput
        ref={ref}
        {...rest}
        onFocus={(e) => {
          setFocused(true);
          rest.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          rest.onBlur?.(e);
        }}
        placeholderTextColor={t.c('text-3')}
        style={[
          styles.input,
          t.text('body'),
          {
            color: t.c('text'),
            backgroundColor: t.c('surface'),
            borderRadius: t.radius('md'),
            borderColor: error ? t.c('crit') : focused ? t.c('focus') : t.c('control-line'),
            borderWidth: focused || error ? 2 : 1,
            paddingHorizontal: focused || error ? t.space(4) - 1 : t.space(4),
            textAlign: ltr ? 'left' : 'right',
            writingDirection: ltr ? 'ltr' : 'rtl',
          },
          noBrowserOutline,
          style,
        ]}
      />
      {error ? (
        <Text variant="footnote" tone="crit" accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({ input: { height: 52 } });
