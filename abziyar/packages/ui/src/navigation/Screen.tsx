import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { DESKTOP_MIN } from './breakpoints';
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
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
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
 * no real inset there). Desktop widths (DESKTOP_MIN and up) have none.
 */
export function homeIndicatorBand(insetBottom: number, width: number, height: number) {
  // A short window means the keyboard has the bottom (phone under 640, tablet under 900).
  const full = height >= (width < 600 ? 640 : 900);
  return Platform.OS === 'web' && width < DESKTOP_MIN && full ? Math.max(insetBottom, 34) : insetBottom;
}

/**
 * Top band on phone- and tablet-width web. The board draws the device status bar there (54 on the phone, the tablet's
 * on ن۱); a browser has its own bar instead, so 16 is kept, which puts a large title 24 from the top (space-24)
 * instead of tight under the browser bar. The tablet rail starts 4 under the same band.
 */
export function statusBand(insetTop: number, width: number, height: number) {
  // Mahdi, 2026-12-09: the tablet layout now runs up to DESKTOP_MIN; at 840-1023 the page and rail touched the top.
  return Platform.OS === 'web' && width < DESKTOP_MIN && height >= 640 ? Math.max(insetTop, 16) : insetTop;
}

/**
 * True inside a shell whose phone tab bar floats over the page (AppShell, ShellPage). Mahdi, 2026-12-09: the tab bar
 * never disappears on the phone, so every Screen keeps its content and its bottom action above it by itself.
 */
export const PhoneBarShown = createContext(false);

/** Bottom of a footer that sits above the floating tab bar: the bar's own bottom, its 62 height and a 12 gap. */
const ABOVE_BAR = 62 + 12;

function useFooterBottom(insetBottom: number, width: number, height: number, bar = false) {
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
  if (bar && !keyboard) return Math.max(21, insetBottom - 13) + ABOVE_BAR;
  if (Platform.OS === 'web') return 16 + homeIndicatorBand(insetBottom, width, height);
  return 16 + (keyboard ? 0 : insetBottom);
}

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
/** The colour `t` of the way from `a` to `b` (both #RRGGBB). */
const mix = (a: string, b: string, t: number) => {
  const [x, y] = [hex(a), hex(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i]! - v) * t).toString(16).padStart(2, '0')).join('');
};

/**
 * Where scrolling content meets a bar that stays put (the header above, the footer below, the status bar), it fades
 * out over 20 points in the page's own colour at that height instead of being cut by a hard edge (Mahdi, 9 Dec 2026).
 */
function EdgeFade({ color, edge }: { color: string; edge: 'top' | 'bottom' }) {
  const id = 'fade-' + edge + useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <View pointerEvents="none" style={{ position: 'absolute', start: 0, end: 0, height: 20, [edge]: 0 }}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={id} x1="0" y1={edge === 'top' ? '0' : '1'} x2="0" y2={edge === 'top' ? '1' : '0'}>
            <Stop offset="0" stopColor={color} stopOpacity={1} />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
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
  backdrop,
}: {
  children: ReactNode;
  top?: ReactNode;
  /** Drawn behind everything from the very top of the screen (under the status band and `top`), e.g. a glow. */
  backdrop?: ReactNode;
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
  const bar = useContext(PhoneBarShown);
  // The content always clears the floating tab bar (84 band + 16), whatever the page asked for.
  if (bar && !footer) bottomSpace = Math.max(bottomSpace, 84 + 16);
  const footerBottom = useFooterBottom(insets.bottom, width, height, bar);
  const bg = grey ? undefined : `linear-gradient(180deg, ${c.bgTint} 0px, ${c.bg} ${gradientHeight}px)`;
  // The scroll area's top on the page (under the status band and `top`), and whether content runs under either edge.
  const [scrollTop, setScrollTop] = useState(0);
  // Updated only when an edge changes, so scrolling does not re-render the page.
  const [under, setUnder] = useState({ top: false, bottom: false });
  const box = useRef({ viewport: 0, content: 0, offset: 0 });
  const measure = () => {
    const { viewport, content, offset } = box.current;
    const next = { top: offset > 0, bottom: content - offset - viewport > 1 };
    setUnder((u) => (u.top === next.top && u.bottom === next.bottom ? u : next));
  };
  const topColor = grey ? c.bg : mix(c.bgTint, c.bg, Math.min(1, Math.max(0, scrollTop / gradientHeight)));
  const pad: StyleProp<ViewStyle> = [
    // Tablet-width web keeps the board's 34 home band under the last row (phones keep theirs under the tab bar).
    // flexGrow: a short page fills the screen like .p-content (flex: 1), so a spacer can push an action to the bottom.
    { flexGrow: 1, paddingTop: 8, paddingHorizontal: 16, paddingBottom: bottomSpace + (width >= 600 ? homeIndicatorBand(insets.bottom, width, height) : insets.bottom), gap: 16 },
    maxWidth ? { width: '100%', maxWidth, alignSelf: 'center' } : null,
    contentStyle,
  ];
  return (
    <GlassSurface style={{ flex: 1, backgroundColor: c.bg, backgroundImage: bg, paddingTop: statusBand(insets.top, width, height) }}>
      {backdrop ? <View pointerEvents="none" style={{ position: 'absolute', top: 0, start: 0, end: 0, bottom: 0, overflow: 'hidden' }}>{backdrop}</View> : null}
      {top && maxWidth && width > maxWidth ? (
        <View style={{ width: '100%', maxWidth, alignSelf: 'center' }}>{top}</View>
      ) : top}
      <KeyboardAvoidingView
        enabled={!scroll || !!footer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
        onLayout={(e) => setScrollTop(e.nativeEvent.layout.y)}
      >
        {scroll ? (
          <View style={{ flex: 1 }}>
            <ScrollView
              // Avoid a forced GPU layer that changes how translucent content blends with the web gradient.
              style={Platform.OS === 'web' ? { transform: 'none' } : undefined}
              contentContainerStyle={pad}
              keyboardShouldPersistTaps="handled"
              automaticallyAdjustKeyboardInsets={!footer}
              scrollEventThrottle={32}
              onLayout={(e) => { box.current.viewport = e.nativeEvent.layout.height; measure(); }}
              onContentSizeChange={(_, h) => { box.current.content = h; measure(); }}
              onScroll={(e) => { box.current.offset = e.nativeEvent.contentOffset.y; measure(); }}
            >
              {children}
            </ScrollView>
            {under.top && <EdgeFade edge="top" color={topColor} />}
            {footer && under.bottom && <EdgeFade edge="bottom" color={c.bg} />}
          </View>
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
