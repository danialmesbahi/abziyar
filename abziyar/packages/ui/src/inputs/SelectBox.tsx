import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { CaretDownIcon } from 'phosphor-react-native';
import { radius, size } from '@abziyar/tokens/typed';
import { AzText } from '../primitives/AzText';
import { Reveal } from '../primitives/Reveal';
import { InsideSurface } from '../surfaces/nesting';
import { useAz } from '../theme/ThemeProvider';
import { FieldFrame } from './Field';

/**
 * The desktop select box (board `.d-field` with a caret): label over a 36 box. Its list (`menu`, usually a ChoiceList)
 * floats under the box over the rest of the window, so opening it never changes the window's height.
 * The list is one surface: its rows sit flat inside it and are clipped by its corners, so a row's highlight and the
 * box's rounded corners always meet (Mahdi, 2026-12-09).
 */
export function SelectBox({ label, value, onPress, menu, flex }: { label: string; value: string; onPress: () => void; menu?: ReactNode; flex?: boolean }) {
  const { c, shadow } = useAz();
  const open = !!menu;
  return (
    // react-native-web gives every View z-index 0, so a row holding an open box must lift itself too (see `lift`).
    <View style={{ zIndex: open ? 20 : 0, flex: flex ? 1 : undefined }}>
      <FieldFrame desk label={label}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label + '، ' + value}
          aria-expanded={open}
          onPress={onPress}
          style={{ height: size.dField, borderRadius: radius.dField, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: c.surface, boxShadow: `inset 0 0 0 1px ${open ? c.focus : c.controlLine}` }}
        >
          <AzText variant="dBody" numberOfLines={1} style={{ flex: 1 }}>{value}</AzText>
          <CaretDownIcon size={14} color={c.text3} style={{ transform: [{ rotate: open ? '180deg' : '0deg' }] }} />
        </Pressable>
      </FieldFrame>
      {open && (
        <Reveal offset={-6} time={160} style={{ position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 6, zIndex: 20 }}>
          <View style={{ borderRadius: radius.tile, backgroundColor: c.surface, boxShadow: shadow['3'], maxHeight: 280, overflow: 'hidden' }}>
            <View style={{ maxHeight: 280, overflow: 'auto' as never }}>
              <InsideSurface.Provider value="card">{menu}</InsideSurface.Provider>
            </View>
          </View>
        </Reveal>
      )}
    </View>
  );
}

/** The z-index for a row that holds an open select box, so its list floats over the rows after it. */
export const lift = (open: boolean) => (open ? 20 : 0);
