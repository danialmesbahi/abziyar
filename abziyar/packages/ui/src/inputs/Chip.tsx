import { PressFeedback } from '../actions/PressFeedback';
import { radius, size } from '@abziyar/tokens/typed';
import { useAz } from '../theme/ThemeProvider';
import { AzText } from '../primitives/AzText';
import { ring } from '../primitives/shadow';
import type { AzIcon } from '../primitives/icon';

/** Filter / choice chip, 36 high (touch area 48). Selected = solid primary with a white label. */
export function Chip({ label, selected, onPress, icon: Icon, disabled, accessibilityLabel }: { label: string; selected?: boolean; onPress?: () => void; icon?: AzIcon; disabled?: boolean; accessibilityLabel?: string }) {
  const { c } = useAz();
  const fg = disabled ? c.textDisabled : selected ? c.onPrimary : c.text;
  return (
    <PressFeedback
      scale={0.96}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected: !!selected, disabled: !!disabled }}
      // A chip toggles: the browser only announces that for a button through aria-pressed.
      aria-pressed={!!selected}
      hitSlop={{ top: 6, bottom: 6, left: 2, right: 2 }}
      style={({ pressed }) => ({
        height: size.chip,
        paddingHorizontal: 14,
        borderRadius: radius.pill,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        alignSelf: 'flex-start',
        backgroundColor: disabled ? 'transparent' : selected ? (pressed ? c.primaryPressed : c.primary) : pressed ? c.controlPressed : c.control,
        boxShadow: selected ? undefined : ring(1, disabled ? c.border : c.controlLine),
      })}
    >
      {Icon ? <Icon size={16} color={selected ? c.onPrimary : disabled ? c.textDisabled : c.accentText} /> : null}
      <AzText variant="subhead" weight={selected ? 600 : 500} style={{ color: fg }} numberOfLines={1}>{label}</AzText>
    </PressFeedback>
  );
}
