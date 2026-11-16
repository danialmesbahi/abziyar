import type { ReactNode } from 'react';
import { ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAz } from '../theme/ThemeProvider';

/**
 * Phone screen background: bg-tint at the top fading to bg by 300, so the glass bars have something to refract.
 * `scroll` wraps the content in a ScrollView with the final UI padding (8 16 16) and a gap of 16.
 */
export function Screen({ children, top, scroll = true, grey, bottomSpace = 16, contentStyle }: { children: ReactNode; top?: ReactNode; scroll?: boolean; grey?: boolean; bottomSpace?: number; contentStyle?: StyleProp<ViewStyle> }) {
  const { c } = useAz();
  const insets = useSafeAreaInsets();
  const bg = grey ? undefined : `linear-gradient(180deg, ${c.bgTint} 0px, ${c.bg} 300px)`;
  const pad: StyleProp<ViewStyle> = [{ paddingTop: 8, paddingHorizontal: 16, paddingBottom: bottomSpace + insets.bottom, gap: 16 }, contentStyle];
  return (
    <View style={{ flex: 1, backgroundColor: c.bg, backgroundImage: bg, paddingTop: insets.top }}>
      {top}
      {scroll ? (
        <ScrollView contentContainerStyle={pad} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets>
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, pad]}>{children}</View>
      )}
    </View>
  );
}
