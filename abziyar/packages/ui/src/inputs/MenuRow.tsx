import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { CaretDownIcon, CaretUpDownIcon } from '../icons/named';
import { radius, size } from '@abziyar/tokens/typed';
import { useAz } from '../theme/ThemeProvider';
import { AzText } from '../primitives/AzText';
import { ring } from '../primitives/shadow';
import { FieldFrame } from './Field';
import { MenuPopup, useMenuAnchor, type MenuOption } from './MenuPopup';

export type { MenuOption } from './MenuPopup';

/**
 * A list row that picks one value from a pop-up menu, as in Apple's own settings lists (Mahdi, 2026-12-09): the row
 * shows its title and the chosen value with the up and down chevrons; a tap opens the menu over the row, a tap on an
 * item chooses it and closes the menu, a tap outside closes it. iOS draws the system menu instead (MenuRow.ios.tsx).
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
  const { c } = useAz();
  const m = useMenuAnchor();
  const chosen = options.find((o) => o.key === value);
  return (
    <>
      <Pressable
        ref={m.ref}
        accessibilityRole="button"
        accessibilityLabel={title + '، ' + (chosen?.label ?? placeholder)}
        aria-expanded={!!m.at}
        aria-haspopup="menu"
        onPress={m.open}
        style={({ pressed }) => ({ backgroundColor: pressed || m.at ? c.fill2 : undefined })}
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
      <MenuPopup cover at={m.at} grow={m.grow} value={value} options={options} onPick={onChange} onClose={m.close} />
    </>
  );
}

/**
 * A form dropdown (Mahdi, 2026-12-09: «معلوم باشه که دراپ باکس هستن»): the field's own label above a box shaped like
 * a text field, the chosen value and a down caret inside; a tap opens the menu just under the box. Each one stands
 * on its own with space around it, like the other fields of the form. iOS opens the system menu (MenuRow.ios.tsx).
 */
export function MenuField<K extends string>({ label, labelNote, helper, desk, value, options, onChange, placeholder = 'انتخاب کنید' }: {
  label: string;
  labelNote?: string;
  helper?: string;
  desk?: boolean;
  value: K | null;
  options: MenuOption<K>[];
  onChange: (key: K) => void;
  placeholder?: string;
}) {
  const { c } = useAz();
  const m = useMenuAnchor();
  const chosen = options.find((o) => o.key === value);
  const open = !!m.at;
  return (
    <FieldFrame desk={desk} label={label} labelNote={labelNote} helper={helper}>
      <Pressable
        ref={m.ref}
        accessibilityRole="button"
        accessibilityLabel={label + '، ' + (chosen?.label ?? placeholder)}
        aria-expanded={open}
        aria-haspopup="menu"
        onPress={m.open}
        style={({ pressed }) => ({
          height: desk ? size.dField : size.field,
          borderRadius: desk ? radius.dField : radius.md,
          backgroundColor: pressed ? c.fill2 : c.control,
          boxShadow: open ? ring(2, c.focus) : ring(1, c.controlLine),
          paddingHorizontal: desk ? 12 : 14,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
        })}
      >
        <AzText variant={desk ? 'dBody' : 'body'} color={chosen ? 'text' : 'text3'} numberOfLines={1} style={{ flex: 1 }}>{chosen?.label ?? placeholder}</AzText>
        <CaretDownIcon size={desk ? 14 : 18} color={c.text2} weight="bold" style={{ transform: [{ rotate: open ? '180deg' : '0deg' }] }} />
      </Pressable>
      <MenuPopup at={m.at} grow={m.grow} value={value} options={options} onPick={onChange} onClose={m.close} />
    </FieldFrame>
  );
}
