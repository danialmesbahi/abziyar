import { useEffect, useState, type ReactNode } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  useWindowDimensions,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlassSurface } from '../primitives/GlassScene';
import { useAz } from '../theme/ThemeProvider';

/**
 * Space under a bottom action: 16 above the keyboard while it is open, otherwise 16 above the home indicator
 * (board `.p-cta`). Phone-width web has no inset, so it reserves the 34 home-indicator band itself, as the tab bar
 * does, on a full-height screen; a short one means the keyboard has the bottom. No change on blur, so a button
 * never jumps under the finger.
 */
/**
 * Bottom safe area; phone- and tablet-width web reserves the 34 home-indicator band the board draws (`.p-home`,
 * no real inset there). Desktop widths (840 and up) have none.
 */
export function homeIndicatorBand(insetBottom: number, width: number, height: number) {
  // A short window means the keyboard has the bottom (phone under 640, tablet under 900).
  const full = height >= (width < 600 ? 640 : 900);
  return Platform.OS === 'web' && width < 840 && full ? Math.max(insetBottom, 34) : insetBottom;
}

/**
 * Top band on phone- and tablet-width web. The board draws the device status bar there (54 on the phone, the tablet's
 * on ن۱); a browser has its own bar instead, so 16 is kept, which puts a large title 24 from the top (space-24)
 * instead of tight under the browser bar. The tablet rail starts 4 under the same band.
 */
export function statusBand(insetTop: number, width: number, height: number) {
  return Platform.OS === 'web' && width < 840 && height >= 640 ? Math.max(insetTop, 16) : insetTop;
}

function useFooterBottom(insetBottom: number, width: number, height: number) {
  const [keyboard, setKeyboard] = useState(false);
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const show = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', () => setKeyboard(true));
    const hide = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => setKeyboard(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  if (Platform.OS === 'web') return 16 + homeIndicatorBand(insetBottom, width, height);
  return 16 + (keyboard ? 0 : insetBottom);
}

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
  const { width, height } = useWindowDimensions();
  const footerBottom = useFooterBottom(insets.bottom, width, height);
  const bg = grey ? undefined : `linear-gradient(180deg, ${c.bgTint} 0px, ${c.bg} ${gradientHeight}px)`;
  const pad: StyleProp<ViewStyle> = [
    // Tablet-width web keeps the board's 34 home band under the last row (phones keep theirs under the tab bar).
    // flexGrow: a short page fills the screen like .p-content (flex: 1), so a spacer can push an action to the bottom.
    { flexGrow: 1, paddingTop: 8, paddingHorizontal: 16, paddingBottom: bottomSpace + (width >= 600 ? homeIndicatorBand(insets.bottom, width, height) : insets.bottom), gap: 16 },
    maxWidth ? { width: '100%', maxWidth, alignSelf: 'center' } : null,
    contentStyle,
  ];
  return (
    <GlassSurface style={{ flex: 1, backgroundColor: c.bg, backgroundImage: bg, paddingTop: statusBand(insets.top, width, height) }}>
      {top && maxWidth && width > maxWidth ? (
        <View style={{ width: '100%', maxWidth, alignSelf: 'center' }}>{top}</View>
      ) : top}
      <KeyboardAvoidingView
        enabled={!scroll || !!footer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        {scroll ? (
          <ScrollView
            // Avoid a forced GPU layer that changes how translucent content blends with the web gradient.
            style={Platform.OS === 'web' ? { transform: 'none' } : undefined}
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
              paddingBottom: footerBottom,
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
