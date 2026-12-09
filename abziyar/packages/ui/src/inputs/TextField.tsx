import { useState } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';
import { radius, size } from '@abziyar/tokens/typed';
import { useAz } from '../theme/ThemeProvider';
import { AzText, textStyle } from '../primitives/AzText';
import { ring } from '../primitives/shadow';
import { useFullCap } from './cap';
import { FieldBox, FieldFrame, INPUT_RESET, useFieldFocus, type FieldFrameProps } from './Field';

export interface TextFieldProps
  extends Omit<TextInputProps, 'style' | 'editable'>,
    Omit<FieldFrameProps, 'children'> {
  ref?: import('react').Ref<import('react').ComponentRef<typeof TextInput>>;
  disabled?: boolean;
  /** Read-only: shown, never edited (e.g. the farm name for an expert). */
  readOnly?: boolean;
  /** Keep the active form surface for the confirmed mobile number above the OTP. */
  confirmedNumber?: boolean;
  /** Localized display over an uncontrolled native telephone input, preserving IME edits. */
  displayValue?: string;
  /** Left-to-right content inside an RTL form: phone numbers, codes. */
  ltr?: boolean;
  /** Desktop size: 36 high, 15 text. */
  desk?: boolean;
  /** Unit after the text, e.g. «تومان». */
  unit?: string;
  /**
   * The text is complete (a mobile number's 11 digits, a 24-digit IBAN): another key at the end is refused by the
   * keyboard instead of drawn and then dropped by onChangeText.
   */
  full?: boolean;
  /** Height of a multi-line box when a board sets one (ک۴-۳: 96); 112 otherwise. */
  multilineHeight?: number;
}

/** Text field: 48 on phones (17 text, radius 14), 36 on desktop; white control fill, 1px edge, 2px focus ring. */
export function TextField({
  label,
  labelNote,
  helper,
  error,
  warning,
  disabled,
  readOnly,
  confirmedNumber,
  displayValue,
  ltr,
  desk,
  unit,
  multiline,
  multilineHeight = 112,
  full = false,
  onFocus,
  onBlur,
  ref: outerRef,
  ...input
}: TextFieldProps) {
  const { c } = useAz();
  const box = useFieldFocus(outerRef);
  const [focus, setFocus] = useState(false);
  const cap = useFullCap(String(input.value ?? ''), full, input.maxLength);
  const edge = error
    ? ring(2, c.crit)
    : warning
      ? ring(2, c.warnDot)
      : focus
        ? ring(2, c.focus)
        : disabled || (readOnly && !confirmedNumber)
          ? undefined
          : ring(1, c.controlLine);
  const h = desk ? size.dField : size.field;
  return (
    <FieldFrame desk={desk} label={label} labelNote={labelNote} helper={helper} error={error} warning={warning}>
      <FieldBox focus={box.focus} disabled={disabled || readOnly}
        style={{
          minHeight: multiline ? multilineHeight : h,
          borderRadius: desk ? radius.dField : radius.md,
          backgroundColor: disabled || (readOnly && !confirmedNumber) ? c.fill1 : c.control,
          boxShadow: edge,
          paddingHorizontal: desk ? 12 : 14,
          paddingVertical: multiline ? 12 : 0,
          flexDirection: 'row',
          alignItems: multiline ? 'flex-start' : 'center',
          gap: 8,
          direction: ltr ? 'ltr' : undefined,
        }}
      >
        <TextInput
          {...input}
          maxLength={cap.maxLength}
          onSelectionChange={(e) => {
            cap.onSelectionChange(e);
            input.onSelectionChange?.(e);
          }}
          ref={box.ref}
          multiline={multiline}
          editable={!disabled && !readOnly}
          accessibilityLabel={input.accessibilityLabel ?? label}
          placeholderTextColor={c.text3}
          selectionColor={c.focus}
          onFocus={(e) => {
            setFocus(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocus(false);
            onBlur?.(e);
          }}
          style={[
            textStyle(desk ? 'dBody' : 'body'),
            INPUT_RESET,
            {
              flex: 1,
              color: displayValue ? 'transparent' : disabled ? c.textDisabled : c.text,
              paddingVertical: 0,
              textAlign: ltr && !confirmedNumber ? 'left' : 'right',
              writingDirection: ltr ? 'ltr' : 'rtl',
              minHeight: multiline ? multilineHeight - 24 : undefined,
              textAlignVertical: multiline ? 'top' : 'center',
            },
          ]}
        />
        {displayValue ? (
          <View
            pointerEvents="none"
            accessible={false}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={{
              position: 'absolute',
              left: desk ? 12 : 14,
              right: desk ? 12 : 14,
              top: 0,
              bottom: 0,
              justifyContent: 'center',
            }}
          >
            <AzText variant={desk ? 'dBody' : 'body'} align="left" style={{ writingDirection: 'ltr' }}>
              {displayValue}
            </AzText>
          </View>
        ) : null}
        {unit ? (
          <AzText variant="subhead" color={disabled ? 'textDisabled' : 'text2'}>
            {unit}
          </AzText>
        ) : null}
      </FieldBox>
    </FieldFrame>
  );
}
