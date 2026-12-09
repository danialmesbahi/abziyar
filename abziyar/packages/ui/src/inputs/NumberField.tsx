import { useState, type ReactNode, type Ref } from 'react';
import { TextInput, View } from 'react-native';
import { WarningCircleIcon } from 'phosphor-react-native';
import { radius, size } from '@abziyar/tokens/typed';
import { useAz } from '../theme/ThemeProvider';
import { AzText, textStyle } from '../primitives/AzText';
import { ring } from '../primitives/shadow';
import { Button } from '../actions/Button';
import { cleanNumberInput, DECIMAL, latinDigits, parseNumber } from '../format/digits';
import { useFullCap } from './cap';
import { FieldBox, FieldFrame, INPUT_RESET, useFieldFocus, type FieldFrameProps } from './Field';

export interface NumberFieldProps extends Omit<FieldFrameProps, 'children' | 'warning' | 'after'> {
  /** The text as shown (Persian digits, «٫»). Keep it in state and pass it back. */
  value: string;
  /** Called with the cleaned display text and the parsed number (NaN while empty). */
  onChangeValue: (text: string, value: number) => void;
  /** Full unit name, as forms write it: «میلی‌گرم در لیتر». */
  unit?: string;
  /** Fraction digits allowed (oxygen 1, feed 1, mortality 0). Default 1. */
  decimals?: number;
  /** Let integer-only forms show and reject a pasted fraction instead of silently rounding it. */
  validateInteger?: boolean;
  /**
   * Pond-side daily numbers of the farm expert (oxygen, temperature, feed, mortality, water exchange, sampling)
   * use the big field: 56 high, 24 bold digits (Dani 2026-11-09). Everything else stays 48 / 17. Default true.
   */
  big?: boolean;
  /**
   * The «درست است؟» question for an unusual value: the value is kept, the person confirms or fixes it.
   * Nothing is accepted or cleared silently.
   */
  ask?: {
    question: string;
    onConfirm: () => void;
    onFix: () => void;
    confirmLabel?: string;
    fixLabel?: string;
  };
  /** Show the whole part in thousands groups while typing («۱۸۰٬۰۰۰»): counts, weights in kilograms, prices. */
  grouped?: boolean;
  /** Locked after «ثبت» (only the owner may correct it, with a reason, within the time limit). */
  locked?: boolean;
  autoFocus?: boolean;
  selectTextOnFocus?: boolean;
  inputRef?: Ref<import('react').ComponentRef<typeof TextInput>>;
  onFocus?: () => void;
  onBlur?: () => void;
  compact?: boolean;
  onSubmitEditing?: () => void;
  returnKeyType?: 'done' | 'next';
  unitInLabel?: boolean;
  trailing?: ReactNode;
  /** Grey text in the empty field, e.g. «اختیاری» (ک۹-۲). */
  placeholder?: string;
}

/**
 * Number entry built to prevent mistakes at entry (records cannot be edited by the expert later):
 * Persian digits as you type, one decimal separator, capped fraction, previous value under the field,
 * a «درست است؟» check for unusual values and a red message for impossible ones.
 */
export function NumberField({
  label,
  labelNote,
  helper,
  error,
  value,
  onChangeValue,
  unit,
  placeholder,
  decimals = 1,
  validateInteger,
  big = true,
  ask,
  locked,
  autoFocus,
  selectTextOnFocus,
  inputRef,
  onFocus,
  onBlur,
  compact,
  grouped,
  onSubmitEditing,
  returnKeyType,
  trailing,
  unitInLabel,
  desk,
}: NumberFieldProps) {
  const { c } = useAz();
  const box = useFieldFocus(inputRef);
  const [focus, setFocus] = useState(false);
  // The allowed fraction digits are typed: one more key is refused instead of showing and then dropping it.
  const places = validateInteger ? Math.max(decimals, 2) : decimals;
  const cap = useFullCap(value, places > 0 && value.includes(DECIMAL) && latinDigits(value.split(DECIMAL)[1] ?? '').replace(/\D/g, '').length >= places);
  const edge = error
    ? ring(2, c.crit)
    : focus
      ? ring(2, c.focus)
      : locked
        ? undefined
        : ring(1, c.controlLine);
  return (
    <FieldFrame
      desk={desk}
      label={compact ? undefined : label}
      labelNote={unitInLabel ? unit : labelNote}
      helper={helper}
      error={error}
      after={
        ask ? (
          <View
            style={{
              backgroundColor: c.surface,
              boxShadow: ring(2, c.warnSolid),
              borderRadius: radius.md,
              paddingVertical: 12,
              paddingHorizontal: 16,
              gap: 10,
            }}
            accessibilityLiveRegion="polite"
          >
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
              <WarningCircleIcon size={18} color={c.warn} style={{ marginTop: 2 }} />
              <AzText variant="subhead" weight={500} style={{ flex: 1 }}>
                {ask.question}
              </AzText>
            </View>
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
              <Button label={ask.confirmLabel ?? 'درست است'} size="sm" onPress={ask.onConfirm} />
              <Button label={ask.fixLabel ?? 'اصلاح'} kind="secondary" size="sm" onPress={ask.onFix} />
            </View>
          </View>
        ) : null
      }
    >
      <FieldBox focus={box.focus} disabled={locked}
        style={{
          // Desktop (desk): the 36 d-field with its radius, like TextField desk.
          height: compact || desk ? size.dField : big ? size.fieldNumber : size.field,
          borderRadius: desk ? radius.dField : radius.md,
          backgroundColor: locked ? c.fill1 : c.control,
          boxShadow: edge,
          paddingHorizontal: desk ? 12 : 14,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <TextInput
          ref={box.ref}
          value={value}
          placeholder={placeholder}
          placeholderTextColor={c.text3}
          onChangeText={(t) => {
            const clean = cleanNumberInput(t, places, grouped);
            onChangeValue(clean, parseNumber(clean));
          }}
          editable={!locked}
          maxLength={cap.maxLength}
          onSelectionChange={cap.onSelectionChange}
          keyboardType={decimals > 0 ? 'decimal-pad' : 'number-pad'}
          inputMode={decimals > 0 ? 'decimal' : 'numeric'}
          autoFocus={autoFocus}
          selectTextOnFocus={selectTextOnFocus}
          onSubmitEditing={onSubmitEditing}
          returnKeyType={returnKeyType}
          accessibilityLabel={label ? `${label}${unit ? `، ${unit}` : ''}` : unit}
          selectionColor={c.focus}
          onFocus={() => {
            setFocus(true);
            onFocus?.();
          }}
          onBlur={() => {
            setFocus(false);
            onBlur?.();
          }}
          style={[
            desk ? textStyle('dBody') : big ? textStyle('numEntry') : textStyle('body'),
            INPUT_RESET,
            {
              color: c.text,
              padding: 0,
              minWidth: 24,
              flex: unitInLabel || compact ? 1 : undefined,
              maxWidth: unitInLabel || compact ? undefined : '70%',
              textAlign: 'right',
            },
          ]}
        />
        {unit && !compact && !unitInLabel ? (
          <AzText variant="subhead" color="text2" numberOfLines={1} style={{ flexShrink: 1 }}>
            {unit}
          </AzText>
        ) : null}
        {!compact && !unitInLabel && <View style={{ flex: 1 }} />}
        {trailing}
      </FieldBox>
    </FieldFrame>
  );
}
