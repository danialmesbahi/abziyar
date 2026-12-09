import { useLayoutEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Modal, Pressable, View, useWindowDimensions } from 'react-native';
import { CaretDownIcon } from '../icons/named';
import { radius, size } from '@abziyar/tokens/typed';
import { AzText } from '../primitives/AzText';
import { Reveal } from '../primitives/Reveal';
import { InsideSurface } from '../surfaces/nesting';
import { useAz } from '../theme/ThemeProvider';
import { FieldFrame } from './Field';

/**
 * The desktop select box (board `.d-field` with a caret): label over a 36 box. Its list (`menu`, usually a ChoiceList)
 * floats under the box in its own top layer, so opening it never changes the window's height, and nothing drawn after
 * the box (a dialog's buttons, the next field, the dialog's edge) can cover or clip part of a row: every row answers
 * the pointer across its whole width (Mahdi, 2026-12-09). A click outside the list closes it; so does Escape.
 * The list is one surface: its rows sit flat inside it and are clipped by its corners, so a row's highlight and the
 * box's rounded corners always meet (Mahdi, 2026-12-09).
 */
export function SelectBox({ label, value, onPress, menu, flex }: { label: string; value: string; onPress: () => void; menu?: ReactNode; flex?: boolean }) {
  const { c, shadow } = useAz();
  const open = !!menu;
  const box = useRef<ComponentRef<typeof View>>(null);
  const [at, setAt] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const screen = useWindowDimensions();
  useLayoutEffect(() => {
    if (!open) return setAt(null);
    box.current?.measureInWindow((x, y, w, h) => setAt({ x, y, w, h }));
  }, [open, screen.width, screen.height]);
  // Under the box when the list fits there, otherwise above it.
  const room = at ? screen.height - (at.y + at.h + 6) - 12 : 0;
  const above = !!at && room < 160 && at.y - 18 > room;
  const maxH = at ? Math.min(280, Math.max(120, above ? at.y - 18 : room)) : 280;
  return (
    // react-native-web gives every View z-index 0, so a row holding an open box must lift itself too (see `lift`).
    <View style={{ zIndex: open ? 20 : 0, flex: flex ? 1 : undefined }}>
      <FieldFrame desk label={label}>
        <Pressable
          ref={box}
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
      <Modal visible={open && !!at} transparent animationType="none" onRequestClose={onPress}>
        <Pressable accessibilityLabel="بستن فهرست" style={{ flex: 1 }} onPress={onPress}>
          {at && (
            <Reveal offset={above ? 6 : -6} time={160}
              style={{ position: 'absolute', left: at.x, width: at.w, ...(above ? { bottom: screen.height - at.y + 6 } : { top: at.y + at.h + 6 }) }}>
              <View onStartShouldSetResponder={() => true}
                style={{ borderRadius: radius.tile, backgroundColor: c.surface, boxShadow: shadow['3'] + ', 0 0 0 0.5px ' + c.controlLine, maxHeight: maxH, overflow: 'hidden' }}>
                <View style={{ maxHeight: maxH, overflow: 'auto' as never }}>
                  <InsideSurface.Provider value="card">{menu}</InsideSurface.Provider>
                </View>
              </View>
            </Reveal>
          )}
        </Pressable>
      </Modal>
    </View>
  );
}

/** The z-index for a row that holds an open select box, so its list floats over the rows after it. */
export const lift = (open: boolean) => (open ? 20 : 0);
