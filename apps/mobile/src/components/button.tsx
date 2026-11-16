import { ActivityIndicator, Pressable, StyleSheet, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme';
import { Text } from './text';

type Props = {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'plain';
  disabled?: boolean;
  busy?: boolean;
  style?: ViewStyle;
};

/** Capsule button (design system v3.1): primary = aqua 700 with a white label; plain = text only. */
export function Button({ label, onPress, kind = 'primary', disabled, busy, style }: Props) {
  const t = useTheme();
  const off = disabled || busy;
  if (kind === 'plain') {
    return (
      <Pressable accessibilityRole="button" onPress={onPress} disabled={off} hitSlop={8} style={style}>
        <Text variant="headline" tone={off ? 'text-disabled' : 'accent-text'}>
          {label}
        </Text>
      </Pressable>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!off, busy: !!busy }}
      onPress={onPress}
      disabled={off}
      style={({ pressed }) => [
        styles.primary,
        {
          backgroundColor: disabled ? t.c('fill-disabled') : pressed ? t.c('primary-pressed') : t.c('primary'),
          transform: [{ scale: pressed ? 0.97 : 1 }],
        },
        style,
      ]}
    >
      {busy ? (
        <ActivityIndicator color={t.c('on-primary')} />
      ) : (
        <Text variant="headline" tone={disabled ? 'text-disabled' : 'on-primary'}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  primary: { height: 52, borderRadius: 999, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
});
