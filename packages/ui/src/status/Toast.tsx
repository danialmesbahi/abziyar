import { Pressable, View } from 'react-native';
import { radius } from '@abziyar/tokens/typed';
import { useAz } from '../theme/ThemeProvider';
import { Glass } from '../primitives/Glass';
import { AzText } from '../primitives/AzText';

/** Short confirmation on thick glass, 52 high capsule, with one undo-style action («بازگردان»). */
export function Toast({ text, action, onAction }: { text: string; action?: string; onAction?: () => void }) {
  const { c } = useAz();
  return (
    <Glass radius={radius.pill} material="thick" rim style={{ marginHorizontal: 16 }} contentStyle={{ minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 12, paddingStart: 20, paddingEnd: 8 }}>
      <View style={{ flex: 1 }} accessibilityLiveRegion="polite">
        <AzText variant="subhead">{text}</AzText>
      </View>
      {action ? (
        <Pressable onPress={onAction} accessibilityRole="button" style={{ height: 36, paddingHorizontal: 16, borderRadius: radius.pill, backgroundColor: c.glassTint, justifyContent: 'center' }}>
          <AzText variant="subhead" weight={600} color="accentText">{action}</AzText>
        </Pressable>
      ) : null}
    </Glass>
  );
}
