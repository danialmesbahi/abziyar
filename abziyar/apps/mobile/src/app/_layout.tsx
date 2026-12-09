import { useAz, useReducedMotion } from '@abziyar/ui';
import { ThemeChoiceProvider } from '@/components/theme-choice';
import './global.css';
import { useAzFonts } from '@abziyar/ui/fonts';
import { Stack, useIsFocused, usePathname } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, type ReactNode } from 'react';
import { Platform, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SessionProvider, useSession } from '@/auth/session';
import { installErrorReporting, setErrorRoute } from '@/utils/error-report';
import { RouteTransition } from '@/utils/route-transition';
import '@/navigation/url'; // keeps the address the app was opened with, for after «ورود»
import { SyncProvider } from '@/sync/sync-provider';

SplashScreen.preventAutoHideAsync();
installErrorReporting();

if (Platform.OS === 'web' && typeof document !== 'undefined') {
  document.documentElement.dir = 'rtl';
  document.documentElement.lang = 'fa';
}

function WebRoute({ children }: { children: ReactNode }) {
  const focused = useIsFocused();
  return <RouteTransition focused={focused}>{children}</RouteTransition>;
}

const webLayout = ({ children }: { children: ReactNode }) => <WebRoute>{children}</WebRoute>;

// Web: keyboard rings only after Tab or arrow keys, cleared by the next pointer press (theme/focus.css).
if (Platform.OS === 'web' && typeof document !== 'undefined') {
  require('../theme/focus.css');
  const root = document.documentElement;
  const nav = new Set(['Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown']);
  document.addEventListener('keydown', (e) => nav.has(e.key) && root.setAttribute('data-keyboard-nav', ''), true);
  document.addEventListener('pointerdown', () => root.removeAttribute('data-keyboard-nav'), true);
  // Square focus targets get the rounded inset ring of focus.css. A corner that sits in the corner of the card clipping
  // it (the first or last row of a list) takes the card's own radius, so the ring runs parallel to the card's curve.
  const corners = ['TopLeft', 'TopRight', 'BottomRight', 'BottomLeft'] as const;
  document.addEventListener('focusin', (e) => {
    const el = e.target;
    if (!(el instanceof HTMLElement) || el.matches('input, textarea') || getComputedStyle(el).borderTopLeftRadius !== '0px') return;
    el.setAttribute('data-focus-round', '');
    let card = el.parentElement;
    for (let i = 0; card && i < 6; i++, card = card.parentElement) {
      const cs = getComputedStyle(card);
      if (cs.overflow !== 'visible' && corners.some((k) => parseFloat(cs[`border${k}Radius`]) > 0)) break;
    }
    if (!card) return el.style.removeProperty('--az-focus-radius');
    const a = el.getBoundingClientRect();
    const b = card.getBoundingClientRect();
    const cs = getComputedStyle(card);
    const near = (x: number, y: number) => Math.abs(x - y) < 1.5;
    const touches = { TopLeft: near(a.top, b.top) && near(a.left, b.left), TopRight: near(a.top, b.top) && near(a.right, b.right), BottomRight: near(a.bottom, b.bottom) && near(a.right, b.right), BottomLeft: near(a.bottom, b.bottom) && near(a.left, b.left) };
    el.style.setProperty('--az-focus-radius', corners.map((k) => (touches[k] ? Math.max(12, parseFloat(cs[`border${k}Radius`]) || 0) : 12) + 'px').join(' '));
  }, true);
}
function Routes() {
  const s = useSession();
  const { c } = useAz();
  const reduced = useReducedMotion();
  const pathname = usePathname();
  useEffect(() => setErrorRoute(pathname), [pathname]);
  useEffect(() => {
    if (s.status === 'loading') return;
    SplashScreen.hideAsync();
    // Web: fade out the loading screen of public/index.html now that the fonts and the session are ready.
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const boot = document.getElementById('az-boot');
      if (!boot) return;
      requestAnimationFrame(() => boot.classList.add('az-done'));
      setTimeout(() => boot.remove(), 400);
    }
  }, [s.status]);
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    document.documentElement.style.setProperty('--az-focus', c.accent);
  }, [c.accent]);
  if (s.status === 'loading') return null;
  const signedIn = s.status === 'signedIn';
  return (
    <Stack
      screenLayout={Platform.OS === 'web' ? webLayout : undefined}
      screenOptions={{
        headerShown: false,
        animation: reduced ? 'fade' : 'default',
        contentStyle: { backgroundColor: c.bg },
      }}
    >
      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="index" />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="sign-in" />
        <Stack.Screen name="verify" />
      </Stack.Protected>
      {/* Each page's own address; it sends a signed-out visitor to «ورود» itself and shows «صفحه پیدا نشد». */}
      <Stack.Screen name="[...path]" />
    </Stack>
  );
}

export default function RootLayout() {
  const fontsLoaded = useAzFonts();
  if (!fontsLoaded) return null;
  return (
    // dir is read by react-native-web (not in the native types); native RTL comes from forcesRTL.
    <View style={{ flex: 1 }} {...({ dir: 'rtl' } as object)}>
      <SafeAreaProvider>
        {/* «روز» and «شب» follow the device setting until «حالت شب» in «بیشتر» stores a choice */}
        <ThemeChoiceProvider>
          <SessionProvider>
            {Platform.OS === 'web' ? (
              <Routes />
            ) : (
              <SyncProvider>
                <Routes />
              </SyncProvider>
            )}
          </SessionProvider>
        </ThemeChoiceProvider>
      </SafeAreaProvider>
    </View>
  );
}
