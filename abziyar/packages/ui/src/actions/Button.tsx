import { ActivityIndicator, Platform, View, useWindowDimensions, type StyleProp, type ViewStyle } from 'react-native';
import { DESKTOP_MIN } from '../navigation/breakpoints';
import { radius, size } from '@abziyar/tokens/typed';
import { useAz } from '../theme/ThemeProvider';
import { AzText, type TypeVariant } from '../primitives/AzText';
import { ring } from '../primitives/shadow';
import { PressFeedback } from './PressFeedback';
import { useReducedMotion } from '../theme/Motion';
import { CircleNotchIcon } from 'phosphor-react-native';
import type { AzIcon } from '../primitives/icon';

export type ButtonKind = 'primary' | 'secondary' | 'plain' | 'danger' | 'destructive';
export type ButtonSize = 'lg' | 'md' | 'sm' | 'desk' | 'deskSm';

export interface ButtonProps {
  /** A plain verb that says what happens: «ثبت دور»، «ذخیره و استخر بعدی». Never «تأیید» when the action is known. */
  label: string;
  onPress?: () => void;
  /**
   * `primary` aqua 700 with a white label (one per screen); `secondary` white with a hairline;
   * `plain` text only; `danger` solid red for an irreversible action; `destructive` secondary with a red label.
   */
  kind?: ButtonKind;
  /** `lg` 50 full-width bottom action, `md` 44, `sm` 34 inside rows and cards; `desk` 36 and `deskSm` 28 on desktop. */
  size?: ButtonSize;
  icon?: AzIcon;
  disabled?: boolean;
  /** Shows a spinner and blocks presses, e.g. «در حال ثبت». */
  loading?: boolean;
  /** Stretches to the parent's width (default for `lg`). */
  full?: boolean;
  /** Red label on a `plain` button (`.btn.plain.danger`), e.g. «خروج از حساب». */
  danger?: boolean;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
}

const SIZES: Record<ButtonSize, { h: number; pad: number; text: TypeVariant; icon: number }> = {
  lg: { h: size.buttonLg, pad: 24, text: 'headline', icon: 20 },
  md: { h: size.buttonMd, pad: 24, text: 'callout', icon: 18 },
  sm: { h: size.buttonSm, pad: 16, text: 'dTable', icon: 18 },
  desk: { h: size.dButton, pad: 16, text: 'dTable', icon: 16 },
  deskSm: { h: size.dButtonSm, pad: 12, text: 'dFootnote', icon: 14 },
};

/** Capsule button, flat iOS 26 style: no gradient or shadow, label weight 500, pressed = darker and 0.97 scale. */
export function Button({
  label,
  onPress,
  kind = 'primary',
  size: asked = 'md',
  icon: Icon,
  disabled,
  loading,
  full,
  danger,
  accessibilityHint,
  style,
}: ButtonProps) {
  const { c } = useAz();
  const reduced = useReducedMotion();
  // Mahdi, 2026-12-09: one button for every screen. In the desktop layout a phone size becomes the desktop size and
  // the button sizes to its label instead of spreading across a card or page, so no page has to pick sizes by width.
  const desktop = useWindowDimensions().width >= DESKTOP_MIN;
  const sz: ButtonSize = desktop ? (asked === 'lg' || asked === 'md' ? 'desk' : asked === 'sm' ? 'deskSm' : asked) : asked;
  const s = SIZES[sz];
  const off = disabled || loading;
  const fg = off
    ? c.textDisabled
    : kind === 'primary' || kind === 'danger'
      ? c.onPrimary
      : kind === 'plain'
        ? danger
          ? c.crit
          : c.accentText
        : kind === 'destructive'
          ? c.crit
          : c.text;
  return (
    <PressFeedback
      onPress={onPress}
      disabled={off}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      hitSlop={s.h < 44 ? { top: (48 - s.h) / 2, bottom: (48 - s.h) / 2 } : undefined}
      style={({ pressed }) => {
        const bg =
          off && kind !== 'plain'
            ? c.fillDisabled
            : kind === 'primary'
              ? pressed
                ? c.primaryPressed
                : c.primary
              : kind === 'danger'
                ? c.danger
                : kind === 'plain'
                  ? 'transparent'
                  : pressed
                    ? c.controlPressed
                    : c.control;
        return [
          {
            height: s.h,
            paddingHorizontal: kind === 'plain' ? 12 : s.pad,
            borderRadius: radius.pill,
            backgroundColor: bg,
            boxShadow:
              (kind === 'secondary' || kind === 'destructive') && !off ? ring(1, c.controlLine) : undefined,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            // `full` is a form's own submit (sign-in, a sheet's save): it keeps the form's width on desktop too.
            alignSelf: full || (!desktop && sz === 'lg') ? 'stretch' : 'flex-start',
            opacity: pressed && kind === 'plain' ? 0.6 : 1,
            filter: pressed && kind === 'danger' ? 'brightness(0.9)' : undefined,
          },
          style,
        ];
      }}
    >
      {loading ? (
        reduced ? (
          <CircleNotchIcon size={s.icon} color={c.textDisabled} />
        ) : (
          <ActivityIndicator size="small" color={c.textDisabled} />
        )
      ) : Icon ? (
        <Icon size={s.icon} color={fg} />
      ) : null}
      <View>
        <AzText variant={s.text} weight={500} style={[{ color: fg }, Platform.OS === 'web' && sz === 'md' && { lineHeight: 25 }]} numberOfLines={1}>
          {label}
        </AzText>
      </View>
    </PressFeedback>
  );
}
