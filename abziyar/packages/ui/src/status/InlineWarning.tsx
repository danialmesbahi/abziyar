import { View } from 'react-native';
import { radius } from '@abziyar/tokens/typed';
import { Button } from '../actions/Button';
import { CheckCircleIcon, InfoIcon, WarningIcon, WarningOctagonIcon } from '../icons/named';
import { useAz } from '../theme/ThemeProvider';
import { AzText } from '../primitives/AzText';

export type NoteKind = 'warn' | 'crit' | 'info' | 'ok';

/**
 * One plain warning line inside a card (iwarn): filled glyph 20 + 14 text. Use it instead of small hint text.
 * With `retry` it is a compact banner instead (Mahdi, 2026-12-09: a warning line with a loose «دوباره» under it pushed
 * the whole page down): one row on the warning's pale fill, the glyph, the text and a small «دوباره» button at the end.
 */
export function InlineWarning({ kind = 'warn', children, retry, retryLabel = 'دوباره' }: {
  kind?: NoteKind;
  children: string;
  /** Loading failed: a small button in the same row tries again. */
  retry?: () => void;
  retryLabel?: string;
}) {
  const { c } = useAz();
  const Icon = { warn: WarningIcon, crit: WarningOctagonIcon, info: InfoIcon, ok: CheckCircleIcon }[kind];
  const col = { warn: c.warn, crit: c.crit, info: c.accentText, ok: c.ok }[kind];
  if (retry)
    return (
      <View
        accessibilityRole={kind === 'crit' || kind === 'warn' ? 'alert' : undefined}
        style={{
          flexDirection: 'row',
          gap: 10,
          alignItems: 'center',
          minHeight: 48,
          paddingVertical: 6,
          paddingStart: 12,
          paddingEnd: 2,
          borderRadius: radius.card,
          // Mahdi, 2026-12-09: the pale warning fill (brown at night) did not suit the app; the banner is a card like
          // every other, and only the glyph carries the warning colour.
          backgroundColor: c.surface,
        }}
      >
        <Icon size={20} color={col} weight="fill" />
        <AzText variant="dTable" color="text" style={{ flex: 1, lineHeight: 20 }}>{children}</AzText>
        {/* Wrapped: the Button's own alignSelf would pin it to the top of the row. */}
        {/* Mahdi, 2026-12-09: a framed capsule looked clumsy here; like iOS it is a plain brand-blue text button. */}
        <View><Button kind="plain" label={retryLabel} onPress={retry} /></View>
      </View>
    );
  return (
    <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start', paddingVertical: 2, paddingHorizontal: 4 }} accessibilityRole={kind === 'crit' ? 'alert' : undefined}>
      <Icon size={20} color={col} weight="fill" />
      <AzText variant="dTable" color={kind === 'info' ? 'text2' : 'text'} style={{ flex: 1, lineHeight: 20 }}>{children}</AzText>
    </View>
  );
}
