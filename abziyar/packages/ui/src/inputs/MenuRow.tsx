import { useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Animated, Modal, Platform, Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { CaretUpDownIcon, CheckIcon } from 'phosphor-react-native';
import { useAz } from '../theme/ThemeProvider';
import { useReducedMotion } from '../theme/Motion';
import { AzText } from '../primitives/AzText';

export type MenuOption<K extends string> = { key: K; label: string; disabled?: boolean };

const ITEM = 44;
const PAD = 8;
const RADIUS = 26;
const MENU_W = 250;
const MENU_MAX = ITEM * 8 + PAD * 2;

/**
 * A list row that picks one value from a pop-up menu, as in Apple's own settings lists (Mahdi, 2026-12-09): the row
 * shows its title and the chosen value with the up and down chevrons; a tap opens a small glass menu over the row,
 * a tap on an item chooses it and closes the menu, a tap outside closes it. Nothing opens inside the page below.
 * iOS draws the system menu instead (MenuRow.ios.tsx).
 */
export function MenuRow<K extends string>({ title, titleEnd, value, options, onChange, placeholder = 'انتخاب کنید' }: {
  title: string;
  /** Element after the title, e.g. a StatusPill. */
  titleEnd?: ReactNode;
  value: K | null;
  options: MenuOption<K>[];
  onChange: (key: K) => void;
  placeholder?: string;
}) {
  const { c, shadow } = useAz();
  const reduced = useReducedMotion();
  const { width: screenW, height: screenH } = useWindowDimensions();
  const row = useRef<ComponentRef<typeof View>>(null);
  const [at, setAt] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const grow = useRef(new Animated.Value(0)).current;
  const chosen = options.find((o) => o.key === value);

  const open = () => {
    row.current?.measureInWindow((x, y, w, h) => {
      setAt({ x, y, w, h });
      grow.setValue(reduced ? 1 : 0);
      if (!reduced) Animated.spring(grow, { toValue: 1, useNativeDriver: Platform.OS !== 'web', damping: 20, stiffness: 380, mass: 0.7 }).start();
    });
  };
  const close = () => setAt(null);

  // UIKit's menu (iOS 26): 250 wide, 44 rows of 17 text, 8 inner padding, no separators, a rounded press highlight,
  // the checkmark in its own leading column. It grows out of the row's value end (the left in RTL), over the row, and
  // flips upward when there is no room below.
  const menuW = at ? Math.min(MENU_W, screenW - 16) : 0;
  const menuH = Math.min(options.length * ITEM + PAD * 2, MENU_MAX);
  const below = at ? at.y + 4 + menuH < screenH - 16 : true;
  const top = at ? (below ? at.y + 4 : Math.max(16, at.y + at.h - 4 - menuH)) : 0;
  const left = at ? Math.max(8, Math.min(at.x + 8, screenW - menuW - 8)) : 0;

  return (
    <>
      <Pressable
        ref={row}
        accessibilityRole="button"
        accessibilityLabel={title + '، ' + (chosen?.label ?? placeholder)}
        aria-expanded={!!at}
        aria-haspopup="menu"
        onPress={open}
        style={({ pressed }) => ({ backgroundColor: pressed || at ? c.fill2 : undefined })}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 46, paddingVertical: 10, paddingHorizontal: 16 }}>
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <AzText variant="row">{title}</AzText>
            {titleEnd}
          </View>
          <AzText variant="subhead" color={chosen ? 'accentText' : 'text2'} numberOfLines={1} style={{ flexShrink: 1, maxWidth: '60%' }}>{chosen?.label ?? placeholder}</AzText>
          <CaretUpDownIcon size={15} color={chosen ? c.accentText : c.text3} weight="bold" />
        </View>
      </Pressable>
      <Modal visible={!!at} transparent animationType="none" onRequestClose={close} statusBarTranslucent>
        <Pressable accessibilityLabel="بستن فهرست" style={{ flex: 1 }} onPress={close}>
          <Animated.View
            accessibilityRole="menu"
            onStartShouldSetResponder={() => true}
            style={{
              position: 'absolute',
              top,
              left,
              width: menuW,
              opacity: grow.interpolate({ inputRange: [0, 0.35, 1], outputRange: [0, 1, 1] }),
              transform: [{ scale: grow.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }],
              transformOrigin: below ? 'top left' : 'bottom left',
            }}
          >
            {/* The floating-menu surface (`raised`), solid so nothing below shows through, with UIKit's soft lift and hairline rim. */}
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
                        onChange(o.key);
                        close();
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
    </>
  );
}
