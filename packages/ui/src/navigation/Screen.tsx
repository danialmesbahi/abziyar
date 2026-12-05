import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlassSurface } from '../primitives/GlassScene';
import { useAz } from '../theme/ThemeProvider';

/**
 * Phone screen background: bg-tint at the top fading to bg by 300, so the glass bars have something to refract.
 * `scroll` wraps the content in a ScrollView with the final UI padding (8 16 16) and a gap of 16.
 * Without `scroll` the content fills the screen and moves up with the keyboard on iOS (a bottom button stays visible).
 * `maxWidth` centres the content column on wide screens (desktop and web), e.g. 480 for sign-in.
 */
export function Screen({
  children,
  top,
  footer,
  scroll = true,
  grey,
  gradientHeight = 300,
  bottomSpace = 16,
  maxWidth,
  contentStyle,
}: {
  children: ReactNode;
  top?: ReactNode;
  footer?: ReactNode;
  scroll?: boolean;
  grey?: boolean;
  gradientHeight?: number;
  bottomSpace?: number;
  maxWidth?: number;
  contentStyle?: StyleProp<ViewStyle>;
}) {
  const { c } = useAz();
  const insets = useSafeAreaInsets();
  const bg = grey ? undefined : `linear-gradient(180deg, ${c.bgTint} 0px, ${c.bg} ${gradientHeight}px)`;
  const pad: StyleProp<ViewStyle> = [
    { paddingTop: 8, paddingHorizontal: 16, paddingBottom: bottomSpace + insets.bottom, gap: 16 },
    maxWidth ? { width: '100%', maxWidth, alignSelf: 'center' } : null,
    contentStyle,
  ];
  return (
    <GlassSurface style={{ flex: 1, backgroundColor: c.bg, backgroundImage: bg, paddingTop: insets.top }}>
      {top}
      <KeyboardAvoidingView
        enabled={!scroll || !!footer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        {scroll ? (
          <ScrollView
            contentContainerStyle={pad}
            keyboardShouldPersistTaps="handled"
            automaticallyAdjustKeyboardInsets={!footer}
          >
            {children}
          </ScrollView>
        ) : (
          <View style={[{ flex: 1 }, pad]}>{children}</View>
        )}
        {footer && (
          <View
            style={{
              width: '100%',
              maxWidth,
              alignSelf: 'center',
              paddingHorizontal: 16,
              paddingTop: 8,
              paddingBottom: Math.max(12, insets.bottom),
              backgroundColor: c.bg,
            }}
          >
            {footer}
          </View>
        )}
      </KeyboardAvoidingView>
    </GlassSurface>
  );
}
