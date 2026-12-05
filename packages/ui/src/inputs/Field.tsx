import type { ReactNode } from 'react';
import { Platform, View, type TextStyle } from 'react-native';
import { WarningCircleIcon, WarningIcon } from 'phosphor-react-native';
import { useAz } from '../theme/ThemeProvider';
import { AzText } from '../primitives/AzText';

export interface FieldFrameProps {
  label?: string;
  desk?: boolean;
  /** Small grey text after the label: «اختیاری»، «ساعت ۶:۱۵». */
  labelNote?: string;
  /** Grey line under the field, e.g. the previous value «دیروز ۶:۱۰: ۵٫۲». Several items sit on one line. */
  helper?: ReactNode | ReactNode[];
  /** Red message: the value cannot be saved. */
  error?: string;
  /** Amber message: the value is unusual but allowed. */
  warning?: string;
  children: ReactNode;
  /** Extra block after the helper line, e.g. the «درست است؟» box of NumberField. */
  after?: ReactNode;
}

/** Label, control, then helper / warning / error, with the final UI spacing (8). */
export function FieldFrame({ desk, label, labelNote, helper, error, warning, children, after }: FieldFrameProps) {
  const { c } = useAz();
  const helpers = helper === undefined ? [] : Array.isArray(helper) ? helper : [helper];
  return (
    <View style={{ gap: desk ? 6 : 8 }}>
      {label ? (
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
          <AzText variant={desk ? "dTable" : "subhead"} weight={600} style={{ lineHeight: desk ? 24 : 23 }}>{label}</AzText>
          {labelNote ? <AzText variant="footnote" color="text3">{labelNote}</AzText> : null}
        </View>
      ) : null}
      {children}
      {error ? (
        <View style={{ flexDirection: 'row', gap: 6, alignItems: 'flex-start' }} accessibilityLiveRegion="polite">
          <WarningCircleIcon size={16} color={c.crit} weight="bold" style={{ marginTop: 2 }} />
          <AzText variant="footnote" weight={600} color="crit" style={{ flex: 1 }}>{error}</AzText>
        </View>
      ) : warning ? (
        <View style={{ flexDirection: 'row', gap: 6, alignItems: 'flex-start' }}>
          <WarningIcon size={16} color={c.warn} weight="bold" style={{ marginTop: 2 }} />
          <AzText variant="footnote" weight={600} color="warn" style={{ flex: 1 }}>{warning}</AzText>
        </View>
      ) : null}
      {helpers.length ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 16 }}>
          {helpers.map((h, i) => (typeof h === 'string' ? <AzText key={i} variant="footnote" color="text2" style={desk ? { lineHeight: 24 } : undefined}>{h}</AzText> : <View key={i}>{h}</View>))}
        </View>
      ) : null}
      {after}
    </View>
  );
}

/** Shared TextInput reset: the field frame draws the focus ring (no browser outline on web), digits tabular like the final UI. */
export const INPUT_RESET: TextStyle = {
  fontVariant: ['tabular-nums'],
  // the browser focus ring (outline-style auto ignores width); RN's type only lists solid/dotted/dashed
  ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as unknown as TextStyle) : null),
};
