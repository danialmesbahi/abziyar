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
  return (
    <Pressable
      onPress={() => onValueChange(!value)}
      disabled={disabled}
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked: value, disabled: !!disabled }}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44, opacity: disabled ? 0.45 : 1 }}
    >
      <CheckMark on={value} />
      <AzText style={{ flexShrink: 1 }}>{label}</AzText>
    </Pressable>
  );
}

/**
 * The round mark itself, shared by the checkbox and by list rows that show a done task («امروز» lists): an empty ring
 * while open, the brand colour with a tick when done. Always the same size, so a row never shifts when it is ticked.
 */
export function CheckMark({ on }: { on: boolean }) {
  const { c } = useAz();
  const pop = usePop(on, 1.12);
  return (
    <Animated.View style={pop}>
      <View
        style={{
          width: 24,
          height: 24,
          borderRadius: 12,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: on ? c.primary : 'transparent',
          borderWidth: on ? 0 : 1.5,
          borderColor: c.borderControl,
        }}
      >
        {on && <CheckIcon size={15} weight="bold" color={c.onPrimary} />}
      </View>
    </Animated.View>
  );
}
