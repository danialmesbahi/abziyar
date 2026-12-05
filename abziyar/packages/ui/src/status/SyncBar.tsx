import { Pressable, View } from 'react-native';
import { CloudArrowUpIcon, CloudCheckIcon, CloudSlashIcon, WarningCircleIcon } from 'phosphor-react-native';
import { radius } from '@abziyar/tokens/typed';
import { useAz } from '../theme/ThemeProvider';
import { AzText } from '../primitives/AzText';
import { ring, shadowList } from '../primitives/shadow';

export type SyncState = 'sending' | 'sent' | 'offline' | 'failed';

/**
 * Where the records are, in the DS words: «در صف ارسال»، «رسید»، «بدون اینترنت؛ روی گوشی امن است»، «پذیرفته نشد».
 * Capsule 40 high; offline gets an amber ring, failed a red ring.
 */
export function SyncBar({ state, text, action, onAction }: { state: SyncState; text: string; action?: string; onAction?: () => void }) {
  const { c, shadow } = useAz();
  // Final UI frames پ-۱، ک۲ and م۲ draw cloud-check for sent and cloud-arrow-up for waiting (icon guide: «در صف ارسال»).
  const Icon = { sending: CloudArrowUpIcon, sent: CloudCheckIcon, offline: CloudSlashIcon, failed: WarningCircleIcon }[state];
  const col = { sending: c.text2, sent: c.ok, offline: c.warn, failed: c.crit }[state];
  const edge = state === 'offline' ? ring(1.5, c.warnSolid) : state === 'failed' ? ring(2, c.critSolid) : undefined;
  return (
    <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 40, paddingHorizontal: 14, borderRadius: radius.pill, backgroundColor: c.surface, boxShadow: shadowList(edge, shadow['1']) }}>
      <Icon size={18} color={col} weight={state === 'failed' ? 'fill' : 'regular'} />
      <AzText variant="footnote" weight={500} style={{ flex: 1 }}>{text}</AzText>
      {action ? (
        <Pressable onPress={onAction} accessibilityRole="button" hitSlop={10}>
          <AzText variant="footnote" weight={600} color="accentText">{action}</AzText>
        </Pressable>
      ) : null}
    </View>
  );
}
