import { PressFeedback } from './PressFeedback';
import { Platform, View } from 'react-native';
import { Button } from './Button';
import Svg, { Path } from 'react-native-svg';
import { radius, size } from '@abziyar/tokens/typed';
import { useAz } from '../theme/ThemeProvider';
import { Glass } from '../primitives/Glass';
import { AzText } from '../primitives/AzText';
import type { AzIcon } from '../primitives/icon';
import { CountBadge } from '../status/CountBadge';
import { NativeBarButton, hasNativeBarButton } from './NativeBarButton';

export interface GlassButtonProps {
  /** Spoken name, required because the button may show only an icon. */
  label: string;
  onPress?: () => void;
  icon?: AzIcon;
  /** Shows the label as text (a capsule) instead of an icon-only circle. */
  showLabel?: boolean;
  /** Solid primary capsule in the bar, e.g. «ثبت». */
  strong?: boolean;
  disabled?: boolean;
  /** Red count on the corner, e.g. unread alerts. */
  badge?: number;
  /** SF Symbol for the system glass button on iOS; an icon-only button without one keeps the drawn glass. */
  sf?: string;
}

/** 44 glass circle (or capsule) for the top bar of phone screens: back, more, add, alerts. */
export function GlassButton({
  label,
  onPress,
  icon: Icon,
  showLabel,
  strong,
  disabled,
  badge,
  sf,
}: GlassButtonProps) {
  const { c, isNight } = useAz();
  // iOS: Apple's own bar button (glass circle or capsule) wherever it can show the same thing.
  if (hasNativeBarButton && !badge && (showLabel || sf))
    return <NativeBarButton label={label} symbol={sf} title={showLabel ? label : undefined} strong={strong} disabled={disabled}
      onPress={onPress} night={isNight} accent={c.primary} />;
  // Web (Mahdi, 2026-12-09): a labelled bar button is the app's ordinary button there; the glass capsule is for the phone app only.
  if (Platform.OS === 'web' && showLabel && !badge)
    return <Button label={label} kind={strong ? 'primary' : 'secondary'} size="sm" icon={Icon} disabled={disabled} onPress={onPress} />;
  const fg = disabled ? c.textDisabled : strong ? c.onPrimary : c.text;
  const inner = (
    <View
      style={{
        height: size.glassButton,
        minWidth: size.glassButton,
        paddingHorizontal: showLabel ? 14 : 0,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 6,
      }}
    >
      {Icon ? <Icon size={22} color={fg} /> : null}
      {showLabel ? (
        <AzText variant="headline" weight={strong ? 600 : 500} style={{ color: fg }}>
          {label}
        </AzText>
      ) : null}
    </View>
  );
  return (
    <PressFeedback
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={4}
      scale={0.94}
    >
      {strong ? (
        <View style={{ borderRadius: radius.pill, backgroundColor: c.primary }}>{inner}</View>
      ) : (
        <Glass radius={radius.pill}>{inner}</Glass>
      )}
      {badge ? <CountBadge count={badge} style={{ position: 'absolute', top: -2, end: -2 }} /> : null}
    </PressFeedback>
  );
}

/** Back: a 44 glass circle with the chevron only (iOS 26). In RTL the chevron points right, toward where you came from. */
export function BackButton({ onPress, label = 'برگشت' }: { onPress?: () => void; label?: string }) {
  // A row wrapper keeps the 44 circle its own size in a column (it would otherwise stretch to a full-width bar).
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <GlassButton label={label} onPress={onPress} icon={BackChevron} sf="chevron.backward" />
    </View>
  );
}

// The board's chevron is 24 (`.hf-back svg`), larger than the 22 icons of the other glass buttons.
function BackChevron({ color }: { size?: number; color?: string }) {
  return <Svg width={24} height={24} viewBox="0 0 24 24">
    <Path d="M9.2 4.6 16.6 12l-7.4 7.4" fill="none" stroke={color}
      strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>;
}
