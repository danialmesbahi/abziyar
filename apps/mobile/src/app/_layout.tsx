import { duration, easing } from '@abziyar/tokens/typed';
import { AzThemeProvider, useAz, useReducedMotion } from '@abziyar/ui';
import { useAzFonts } from '@abziyar/ui/fonts';
import { Stack, useIsFocused } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useLayoutEffect, useState, type ReactNode } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SessionProvider, useSession } from '@/auth/session';
import { SyncProvider } from '@/sync/sync-provider';

SplashScreen.preventAutoHideAsync();

if (Platform.OS === 'web' && typeof document !== 'undefined') {
  document.documentElement.dir = 'rtl';
  document.documentElement.lang = 'fa';
}

function WebRoute({ children }: { children: ReactNode }) {
  const focused = useIsFocused();
  const reduced = useReducedMotion();
  const [progress] = useState(() => new Animated.Value(0));
  useLayoutEffect(() => {
    if (!focused) return;
    progress.setValue(0);
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: duration.slow,
      easing: Easing.bezier(...easing.standard),
      useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [progress, focused]);
  return (
    <View style={{ flex: 1, overflow: 'hidden' }}>
      <Animated.View
        style={{
          flex: 1,
          opacity: progress,
          transform: reduced
            ? undefined
            : [
                {
                  translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [-16, 0] }),
                },
              ],
        }}
      >
        {children}
      </Animated.View>
    </View>
  );
}

const webLayout = ({ children }: { children: ReactNode }) => <WebRoute>{children}</WebRoute>;

function Routes() {
  const s = useSession();
  const { c } = useAz();
  const reduced = useReducedMotion();
  useEffect(() => {
    if (s.status !== 'loading') SplashScreen.hideAsync();
  }, [s.status]);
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
