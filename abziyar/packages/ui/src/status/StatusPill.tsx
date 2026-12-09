import { View } from 'react-native';
import { CheckCircleIcon, WarningCircleIcon, WarningIcon } from 'phosphor-react-native';
import { radius, size } from '@abziyar/tokens/typed';
import { useAz } from '../theme/ThemeProvider';
import { AzText } from '../primitives/AzText';
import { ring } from '../primitives/shadow';
import type { AzIcon } from '../primitives/icon';

export type PillTone = 'ok' | 'warn' | 'crit' | 'neutral' | 'dark' | 'brand';

/**
 * Status label, 22 high, 12 semibold. «عادی» white with a hairline and a green tick, «بررسی» solid amber,
 * «بحرانی» solid red. Colour always comes with a word and an icon, never alone. No pastel fills.
 */
export function StatusPill({ tone, label, icon }: { tone: PillTone; label: string; icon?: AzIcon | null }) {
  const { c } = useAz();
  const def: Record<PillTone, AzIcon | null> = { ok: CheckCircleIcon, warn: WarningIcon, crit: WarningCircleIcon, neutral: null, dark: null, brand: null };
  const Icon = icon === undefined ? def[tone] : icon;
  const bg = { ok: c.surface, warn: c.warnSolid, crit: c.critSolid, neutral: c.surface, dark: c.text, brand: c.accentSoft }[tone];
  const fg = { ok: c.text, warn: c.onWarnSolid, crit: c.onCritSolid, neutral: c.text2, dark: c.bg, brand: c.accentText }[tone];
  const ic = tone === 'ok' ? c.ok : fg;
  return (
    <View
      accessibilityRole="text"
      style={{ height: size.status, paddingHorizontal: 9, borderRadius: radius.pill, backgroundColor: bg, boxShadow: tone === 'ok' || tone === 'neutral' ? ring(1, c.controlLine) : undefined, flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start' }}
    >
      {Icon ? <Icon size={13} color={ic} weight="bold" /> : null}
      <AzText variant="caption" weight={600} style={{ color: fg, lineHeight: 22 }} numberOfLines={1}>{label}</AzText>
    </View>
  );
}
