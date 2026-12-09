import { NativeStepper, hasNativeStepper } from './NativeStepper';
import { Pressable, View } from 'react-native';
import { MinusIcon, PlusIcon } from '../icons/named';
import { radius, size } from '@abziyar/tokens/typed';
import { useAz } from '../theme/ThemeProvider';
import { AzText } from '../primitives/AzText';
import { faDigits } from '../format/digits';

/** − value + for small whole counts (meals per day). Buttons disable at min and max. */
export function Stepper({ value, onChange, min = 0, max = Infinity, step = 1, label, format }: { value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; label: string; format?: (v: number) => string }) {
  const { c, isNight } = useAz();
  if (hasNativeStepper)
    return (
      <View accessibilityLabel={label} style={{ flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 12 }}>
        <AzText variant="headline" tabular style={{ minWidth: 40, textAlign: 'center' }}>{format ? format(value) : faDigits(value)}</AzText>
        <NativeStepper value={value} onChange={onChange} min={min} max={max} step={step} label={label} night={isNight} />
      </View>
    );
  const btn = (dirn: -1 | 1) => {
    const next = value + dirn * step;
    const off = dirn < 0 ? next < min : next > max;
    const Icon = dirn < 0 ? MinusIcon : PlusIcon;
    return (
      <Pressable
        onPress={() => onChange(next)}
        disabled={off}
        accessibilityRole="button"
        accessibilityLabel={`${dirn < 0 ? 'کم کردن' : 'زیاد کردن'} ${label}`}
        style={({ pressed }) => ({ width: 48, height: '100%', alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
      >
        <Icon size={20} color={off ? c.textDisabled : c.text} weight="bold" />
      </Pressable>
    );
  };
  const sep = <View style={{ width: 1, height: 20, backgroundColor: c.borderControl, opacity: 0.5 }} />;
  return (
    <View accessibilityRole="adjustable" accessibilityLabel={label} accessibilityValue={{ now: value, min, max: Number.isFinite(max) ? max : undefined }} style={{ flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', height: size.buttonMd, borderRadius: radius.pill, backgroundColor: c.fill1, paddingHorizontal: 4 }}>
      {btn(-1)}
      {sep}
      <AzText variant="headline" tabular style={{ minWidth: 56, textAlign: 'center' }}>{format ? format(value) : faDigits(value)}</AzText>
      {sep}
      {btn(1)}
    </View>
  );
}
