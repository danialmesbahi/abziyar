import { View } from 'react-native';
import { CheckCircleIcon, InfoIcon, WarningIcon, WarningOctagonIcon } from 'phosphor-react-native';
import { useAz } from '../theme/ThemeProvider';
import { AzText } from '../primitives/AzText';

export type NoteKind = 'warn' | 'crit' | 'info' | 'ok';

/** One plain warning line inside a card (iwarn): filled glyph 20 + 14 text. Use it instead of small hint text. */
export function InlineWarning({ kind = 'warn', children }: { kind?: NoteKind; children: string }) {
  const { c } = useAz();
  const Icon = { warn: WarningIcon, crit: WarningOctagonIcon, info: InfoIcon, ok: CheckCircleIcon }[kind];
  const col = { warn: c.warn, crit: c.crit, info: c.accentText, ok: c.ok }[kind];
  return (
    <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start', paddingVertical: 2, paddingHorizontal: 4 }} accessibilityRole={kind === 'crit' ? 'alert' : undefined}>
      <Icon size={20} color={col} weight="fill" />
      <AzText variant="dTable" color={kind === 'info' ? 'text2' : 'text'} style={{ flex: 1, lineHeight: 20 }}>{children}</AzText>
    </View>
  );
}
