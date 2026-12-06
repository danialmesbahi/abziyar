import { AzThemeProvider, useAz, useReducedMotion } from '@abziyar/ui';
import { useAzFonts } from '@abziyar/ui/fonts';
import { Stack, useIsFocused } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, type ReactNode } from 'react';
import { Platform, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SessionProvider, useSession } from '@/auth/session';
import { RouteTransition } from '@/utils/route-transition';
import { SyncProvider } from '@/sync/sync-provider';

SplashScreen.preventAutoHideAsync();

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
  // Square focus targets get the rounded inset ring of focus.css.
  document.addEventListener('focusin', (e) => {
    const el = e.target;
    if (el instanceof HTMLElement && !el.matches('input, textarea') && getComputedStyle(el).borderTopLeftRadius === '0px')
      el.setAttribute('data-focus-round', '');
  }, true);
}
function Routes() {
  const s = useSession();
  const { c } = useAz();
  const reduced = useReducedMotion();
  useEffect(() => {
    if (s.status !== 'loading') SplashScreen.hideAsync();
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
        {/* «روز» and «شب» follow the phone setting until the settings screen stores a choice */}
        <AzThemeProvider scheme="system">
          <SessionProvider>
            {Platform.OS === 'web' ? (
              <Routes />
            ) : (
              <SyncProvider>
                <Routes />
              </SyncProvider>
            )}
          </SessionProvider>
        </AzThemeProvider>
      </SafeAreaProvider>
    </View>
  );
}
