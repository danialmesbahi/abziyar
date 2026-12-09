import { Pressable, View, Animated } from 'react-native';
import { CheckIcon } from '../icons/named';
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
 * The app's own yes/no tick (Mahdi, 2026-12-09: no browser or system checkbox anywhere, and a yes/no option is a
 * square box, not a round one). An outlined rounded square when off, the brand colour of the main buttons with the
 * app's tick when on (Mahdi: not the switch green), with the same small pop as other confirmations. The whole row is
 * the target, at least 44 high. The round CheckMark stays for a done task in a list.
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
      <BoxMark on={value} />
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

/** The square mark of the yes/no Checkbox: radius 6 at 22, the same fill and tick as CheckMark. */
export function BoxMark({ on }: { on: boolean }) {
  const { c } = useAz();
  const pop = usePop(on, 1.12);
  return (
    <Animated.View style={pop}>
      <View
        style={{
          width: 22,
          height: 22,
          borderRadius: 6,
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
