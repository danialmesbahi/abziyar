import { useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Animated, Modal, Platform, Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { CaretUpDownIcon, CheckIcon } from 'phosphor-react-native';
import { useAz } from '../theme/ThemeProvider';
import { useReducedMotion } from '../theme/Motion';
import { AzText } from '../primitives/AzText';

export type MenuOption<K extends string> = { key: K; label: string; disabled?: boolean };

const ITEM = 46;
const MENU_MAX = ITEM * 7;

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
      if (!reduced) Animated.spring(grow, { toValue: 1, useNativeDriver: Platform.OS !== 'web', damping: 22, stiffness: 320, mass: 0.8 }).start();
    });
  };
  const close = () => setAt(null);

  // The menu hangs from the row's value end (the left in RTL) and flips above the row when it would run off the screen.
  const menuW = at ? Math.min(280, at.w - 16) : 0;
  const menuH = Math.min(options.length * ITEM, MENU_MAX);
  const below = at ? at.y + at.h + 6 + menuH < screenH - 16 : true;
  const top = at ? (below ? at.y + at.h + 6 : Math.max(16, at.y - menuH - 6)) : 0;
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
              maxHeight: MENU_MAX,
              borderRadius: 14,
              overflow: 'hidden',
              backgroundColor: c.surface,
              boxShadow: shadow['3'] + ', 0 0 0 0.5px ' + c.controlLine,
              opacity: grow.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1] }),
              transform: [{ scale: grow.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) }],
              transformOrigin: below ? 'top left' : 'bottom left',
              ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(24px) saturate(180%)' } as object) : null),
            }}
          >
            <ScrollView bounces={false} style={{ maxHeight: MENU_MAX }}>
              {options.map((o, i) => {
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
                      height: ITEM,
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 10,
                      paddingHorizontal: 14,
                      backgroundColor: pressed || hovered ? c.fill2 : undefined,
                      borderTopWidth: i ? 0.5 : 0,
                      borderTopColor: c.border,
                    })}
                  >
                    <View style={{ width: 18, alignItems: 'center' }}>{on ? <CheckIcon size={16} color={c.text} weight="bold" /> : null}</View>
                    <AzText variant="body" numberOfLines={1} color={o.disabled ? 'textDisabled' : 'text'} style={{ flex: 1 }}>{o.label}</AzText>
                  </Pressable>
                );
              })}
            </ScrollView>
          </Animated.View>
        </Pressable>
      </Modal>
    </>
  );
}
