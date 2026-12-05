import { View, type StyleProp, type ViewStyle } from 'react-native';
import { radius } from '@abziyar/tokens/typed';
import { useAz } from '../theme/ThemeProvider';
import { AzText } from '../primitives/AzText';
import { faDigits } from '../format/digits';

/** Red count, 18 high, ringed by the page colour so it reads on glass. «۹+» above 9. */
export function CountBadge({ count, neutral, style }: { count: number; neutral?: boolean; style?: StyleProp<ViewStyle> }) {
  const { c } = useAz();
  return (
    <View
      accessibilityLabel={`${count} مورد`}
      style={[{ minWidth: 18, height: 18, paddingHorizontal: 5, borderRadius: radius.pill, backgroundColor: neutral ? c.fill2 : c.critSolid, boxShadow: `0 0 0 2px ${c.bg}`, alignItems: 'center', justifyContent: 'center' }, style]}
    >
      <AzText variant="caption2" weight={600} tabular style={{ color: neutral ? c.text : c.onCritSolid, lineHeight: 18 }}>{count > 9 ? `${faDigits(9)}+` : faDigits(count)}</AzText>
    </View>
  );
}
