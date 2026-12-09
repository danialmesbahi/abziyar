import { useState } from 'react';
import type { TextInputSelectionChangeEvent } from 'react-native';

/**
 * A field whose text is already complete (11 digits of a mobile number, the allowed fraction digits of a reading) must
 * not take one more character. Dropping it in onChangeText is too late on a phone: the native field draws the extra
 * digit first and only then gets the text back, so it flickers in and out. While the field is full and the caret sits
 * at its end, maxLength is the text's own length and the keyboard refuses the key. With the caret inside the text or a
 * selection, typing still works (a digit replaces the selection, the whole part of «۵٫۲» can become «۱۵٫۲»).
 */
export function useFullCap(value: string, full: boolean, maxLength?: number) {
  const [atEnd, setAtEnd] = useState(true);
  // Bidi marks around a code («⁦IR…⁩») follow the caret's end position; they are not text the person typed.
  const end = value.replace(/[⁦-⁩‎‏]+$/, '').length;
  const cap = full && atEnd ? value.length : undefined;
  return {
    maxLength: cap == null ? maxLength : maxLength == null ? cap : Math.min(cap, maxLength),
    onSelectionChange: (e: TextInputSelectionChangeEvent) => {
      const { start, end: to } = e.nativeEvent.selection;
      setAtEnd(start === to && to >= end);
    },
  };
}
