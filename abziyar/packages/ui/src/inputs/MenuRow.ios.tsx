import { Host, Picker, Text } from '@expo/ui/swift-ui';
import { pickerStyle, tag, tint } from '@expo/ui/swift-ui/modifiers';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useAz } from '../theme/ThemeProvider';
import { radius, size } from '@abziyar/tokens/typed';
import { AzText } from '../primitives/AzText';
import { ring } from '../primitives/shadow';
import { FieldFrame } from './Field';
import type { MenuOption } from './MenuPopup';

export type { MenuOption } from './MenuPopup';

/**
 * iOS: the row's value is UIKit's own pop-up button (SwiftUI Picker, menu style), so a tap opens the system menu
 * over the row with a tick on the chosen item, exactly as in Apple's Settings. Same props as MenuRow.tsx.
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
  const { c, isNight } = useAz();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 46, paddingVertical: 4, paddingHorizontal: 16 }}>
      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <AzText variant="row">{title}</AzText>
            {titleEnd}
          </View>
      <Host matchContents colorScheme={isNight ? 'dark' : 'light'} layoutDirection="rightToLeft">
        <Picker
          label={title}
          selection={value ?? ''}
          onSelectionChange={(k: string) => { if (k) onChange(k as K); }}
          modifiers={[pickerStyle('menu'), tint(c.accentText)]}
        >
          {value == null ? <Text modifiers={[tag('')]}>{placeholder}</Text> : null}
          {options.filter((o) => !o.disabled).map((o) => <Text key={o.key} modifiers={[tag(o.key)]}>{o.label}</Text>)}
        </Picker>
      </Host>
    </View>
  );
}

/**
 * iOS form dropdown: the same field box as the web (label above, a box like a text field), with UIKit's own pop-up
 * button inside it, so a tap anywhere on the value opens the system menu. Same props as MenuField in MenuRow.tsx.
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
  const { c, isNight } = useAz();
  return (
    <FieldFrame desk={desk} label={label} labelNote={labelNote} helper={helper}>
      <View style={{ height: desk ? size.dField : size.field, borderRadius: desk ? radius.dField : radius.md, backgroundColor: c.control, boxShadow: ring(1, c.controlLine), paddingHorizontal: 6, flexDirection: 'row', alignItems: 'center' }}>
        <Host matchContents colorScheme={isNight ? 'dark' : 'light'} layoutDirection="rightToLeft">
          <Picker
            label={label}
            selection={value ?? ''}
            onSelectionChange={(k: string) => { if (k) onChange(k as K); }}
            modifiers={[pickerStyle('menu'), tint(c.text)]}
          >
            {value == null ? <Text modifiers={[tag('')]}>{placeholder}</Text> : null}
            {options.filter((o) => !o.disabled).map((o) => <Text key={o.key} modifiers={[tag(o.key)]}>{o.label}</Text>)}
          </Picker>
        </Host>
      </View>
    </FieldFrame>
  );
}
