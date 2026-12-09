import { Pressable, View, Animated } from 'react-native';
import { CheckIcon } from 'phosphor-react-native';
import { AzText } from '../primitives/AzText';
import { usePop } from '../primitives/Reveal';
import { useAz } from '../theme/ThemeProvider';

type CheckboxProps = {
  value: boolean;
  onValueChange: (v: boolean) => void;
  label: string;
  disabled?: boolean;
};

/**
 * The app's own tick (Mahdi, 2026-12-09: no browser or system checkbox anywhere). A round mark in the
 * capsule language of the buttons: an outlined ring when off, the brand colour of the main buttons with a tick when on (Mahdi: not the switch green),
 * with the same small pop as other confirmations. The whole row is the target, at least 44 high.
 */
export function Checkbox({ value, onValueChange, label, disabled }: CheckboxProps) {
  const { c } = useAz();
  const pop = usePop(value, 1.12);
  return (
    <Pressable
      onPress={() => onValueChange(!value)}
      disabled={disabled}
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked: value, disabled: !!disabled }}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44, opacity: disabled ? 0.45 : 1 }}
    >
      <Animated.View style={pop}>
        <View
          style={{
            width: 24,
            height: 24,
            borderRadius: 12,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: value ? c.primary : 'transparent',
            borderWidth: value ? 0 : 1.5,
            borderColor: c.borderControl,
          }}
        >
          {value && <CheckIcon size={15} weight="bold" color={c.onPrimary} />}
        </View>
      </Animated.View>
      <AzText style={{ flexShrink: 1 }}>{label}</AzText>
    </Pressable>
  );
}
