import { Host, Picker, Text } from '@expo/ui/swift-ui';
import { pickerStyle, tag, tint } from '@expo/ui/swift-ui/modifiers';
import { View } from 'react-native';
import { useAz } from '../theme/ThemeProvider';
import { AzText } from '../primitives/AzText';
import type { MenuOption } from './MenuRow';

export type { MenuOption } from './MenuRow';

/**
 * iOS: the row's value is UIKit's own pop-up button (SwiftUI Picker, menu style), so a tap opens the system menu
 * over the row with a tick on the chosen item, exactly as in Apple's Settings. Same props as MenuRow.tsx.
 */
export function MenuRow<K extends string>({ title, value, options, onChange, placeholder = 'انتخاب کنید' }: {
  title: string;
  value: K | null;
  options: MenuOption<K>[];
  onChange: (key: K) => void;
  placeholder?: string;
}) {
  const { c, isNight } = useAz();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 46, paddingVertical: 4, paddingHorizontal: 16 }}>
      <AzText variant="row" style={{ flex: 1 }}>{title}</AzText>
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
