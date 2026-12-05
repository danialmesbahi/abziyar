import { Pressable, View } from 'react-native';
import { radius, size } from '@abziyar/tokens/typed';
import { useAz } from '../theme/ThemeProvider';
import { AzText } from '../primitives/AzText';
import { faDigits } from '../format/digits';

export interface Segment<K extends string> {
  key: K;
  label: string;
  /** Count after the label for filters: «همه ۸»، «در صف ۲». */
  count?: number;
  disabled?: boolean;
}

/**
 * iOS segmented control for filters and short choices: grey track without an outline,
 * white thumb with a soft shadow (night: one step lighter). 40 high on phones, 36 on desktop.
 */
export function SegmentedControl<K extends string>({ segments, value, onChange, desk }: { segments: Segment<K>[]; value: K; onChange: (k: K) => void; desk?: boolean }) {
  const { c, shadow } = useAz();
  const h = desk ? size.dSegmented : size.segmented;
  return (
    <View accessibilityRole="tablist" style={{ height: h, flexDirection: 'row', backgroundColor: c.segTrack, borderRadius: radius.pill, padding: 3, gap: 2 }}>
      {segments.map((s) => {
        const on = s.key === value;
        return (
          <Pressable
            key={s.key}
            disabled={s.disabled}
            onPress={() => onChange(s.key)}
            accessibilityRole="tab"
            aria-selected={on}
            accessibilityState={{ selected: on, disabled: !!s.disabled }}
            accessibilityLabel={s.count !== undefined ? `${s.label} ${s.count}` : s.label}
            style={{
              flex: 1,
              borderRadius: radius.pill,
              backgroundColor: on ? c.segThumb : 'transparent',
              boxShadow: on ? shadow.seg : undefined,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 5,
              paddingHorizontal: 8,
            }}
          >
            <AzText variant={desk ? 'dTable' : 'subhead'} weight={on ? 700 : 500} color={s.disabled ? 'textDisabled' : 'text'} numberOfLines={1}>
              {s.label}
            </AzText>
            {s.count !== undefined ? (
              <AzText variant="footnote" weight={600} color="text2" tabular>{faDigits(s.count)}</AzText>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}
