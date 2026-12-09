import { useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Animated, Modal, Platform, Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { CheckIcon } from '../icons/named';
import { useAz } from '../theme/ThemeProvider';
import { useReducedMotion } from '../theme/Motion';
import { AzText } from '../primitives/AzText';

export type MenuOption<K extends string> = { key: K; label: string; disabled?: boolean };

const ITEM = 44;
const PAD = 8;
const RADIUS = 26;
const MENU_W = 250;
const MENU_MAX = ITEM * 8 + PAD * 2;

type Box = { x: number; y: number; w: number; h: number };

/** Opens the menu from a measured control; shared by MenuRow and MenuField. */
export function useMenuAnchor() {
  const reduced = useReducedMotion();
  const ref = useRef<ComponentRef<typeof View>>(null);
  const [at, setAt] = useState<Box | null>(null);
  const grow = useRef(new Animated.Value(0)).current;
  const open = () => {
    ref.current?.measureInWindow((x, y, w, h) => {
      setAt({ x, y, w, h });
      grow.setValue(reduced ? 1 : 0);
      if (!reduced) Animated.spring(grow, { toValue: 1, useNativeDriver: Platform.OS !== 'web', damping: 20, stiffness: 380, mass: 0.7 }).start();
    });
  };
  return { ref, at, grow, open, close: () => setAt(null) };
}

/**
 * UIKit's menu (iOS 26): 44 rows of 17 text, 8 inner padding, 26 corners, no separators, a rounded press highlight,
 * the checkmark in its own leading column, the solid floating surface (`raised`) with a soft lift. `cover` grows it
 * out of a list row over the row; otherwise it opens just under the control (a dropdown field), as wide as the field.
 * It flips upward when there is no room below.
 */
export function MenuPopup<K extends string>({ at, grow, cover, value, options, onPick, onClose }: {
  at: Box | null; grow: Animated.Value; cover?: boolean; value: K | null; options: MenuOption<K>[]; onPick: (k: K) => void; onClose: () => void;
}) {
  const { c, shadow } = useAz();
  const { width: screenW, height: screenH } = useWindowDimensions();
  const menuW = at ? Math.min(cover ? MENU_W : Math.max(MENU_W, at.w), screenW - 16) : 0;
  const menuH = Math.min(options.length * ITEM + PAD * 2, MENU_MAX);
  const start = at ? (cover ? at.y + 4 : at.y + at.h + 6) : 0;
  const below = start + menuH < screenH - 16;
  const top = at ? (below ? start : Math.max(16, (cover ? at.y + at.h - 4 : at.y - 6) - menuH)) : 0;
  // A row menu hangs from the value end (the left in RTL); a field menu lines up with the field.
  const left = at ? Math.max(8, Math.min(cover ? at.x + 8 : at.x + at.w - menuW, screenW - menuW - 8)) : 0;
  return (
    <Modal visible={!!at} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <Pressable accessibilityLabel="بستن فهرست" style={{ flex: 1 }} onPress={onClose}>
        <Animated.View
          accessibilityRole="menu"
          onStartShouldSetResponder={() => true}
          style={{
            position: 'absolute',
            top,
            left,
            width: menuW,
            opacity: grow.interpolate({ inputRange: [0, 0.35, 1], outputRange: [0, 1, 1] }),
            transform: [{ scale: grow.interpolate({ inputRange: [0, 1], outputRange: [cover ? 0.5 : 0.9, 1] }) }],
            transformOrigin: below ? (cover ? 'top left' : 'top center') : cover ? 'bottom left' : 'bottom center',
          }}
        >
          <View style={{ borderRadius: RADIUS, overflow: 'hidden', backgroundColor: c.raised, boxShadow: shadow['3'] + ', 0 0 0 0.5px ' + c.controlLine }}>
            <ScrollView bounces={false} style={{ maxHeight: MENU_MAX }} contentContainerStyle={{ padding: PAD }}>
              {options.map((o) => {
                const on = o.key === value;
                return (
                  <Pressable
                    key={o.key}
                    accessibilityRole="menuitem"
                    accessibilityState={{ selected: on, disabled: o.disabled }}
                    disabled={o.disabled}
                    onPress={() => {
                      onPick(o.key);
                      onClose();
                    }}
                    style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => ({
                      minHeight: ITEM,
                      flexDirection: 'row',
                      alignItems: 'center',
                      paddingStart: 10,
                      paddingEnd: 16,
                      borderRadius: RADIUS - PAD,
                      backgroundColor: pressed || hovered ? c.fill2 : undefined,
                    })}
                  >
                    <View style={{ width: 28, alignItems: 'flex-start', paddingStart: 2 }}>
                      {on ? <CheckIcon size={17} color={c.text} weight="bold" /> : null}
                    </View>
                    <AzText variant="body" numberOfLines={2} color={o.disabled ? 'textDisabled' : 'text'} style={{ flex: 1 }}>{o.label}</AzText>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </Animated.View>
      </Pressable>
    </Modal>
  );
}

/**
 * Any trigger that opens the shared menu under itself, e.g. a filter chip with a caret (Mahdi, 2026-12-09: every
 * dropdown in the app opens the same menu). `children` draws the trigger and gets the function that opens the menu.
 */
export function MenuAnchor<K extends string>({ value, options, onChange, children }: {
  value: K | null;
  options: MenuOption<K>[];
  onChange: (key: K) => void;
  children: (open: () => void, expanded: boolean) => ReactNode;
}) {
  const m = useMenuAnchor();
  return (
    <>
      <View ref={m.ref} collapsable={false} style={{ alignSelf: 'flex-start' }}>{children(m.open, !!m.at)}</View>
      <MenuPopup at={m.at} grow={m.grow} value={value} options={options} onPick={onChange} onClose={m.close} />
    </>
  );
}
