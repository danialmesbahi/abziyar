import { AzThemeProvider, useAz } from '@abziyar/ui';
import { useAzFonts } from '@abziyar/ui/fonts';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { Platform, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SessionProvider, useSession } from '@/auth/session';
import { SyncProvider } from '@/sync/sync-provider';

SplashScreen.preventAutoHideAsync();

if (Platform.OS === 'web' && typeof document !== 'undefined') {
  document.documentElement.dir = 'rtl';
  document.documentElement.lang = 'fa';
}

function Routes() {
  const s = useSession();
  const { c } = useAz();
  useEffect(() => {
    if (s.status !== 'loading') SplashScreen.hideAsync();
  }, [s.status]);
  if (s.status === 'loading') return null;
  const signedIn = s.status === 'signedIn';
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg } }}>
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
            {Platform.OS === 'web' ? <Routes /> : <SyncProvider><Routes /></SyncProvider>}
          </SessionProvider>
        </AzThemeProvider>
      </SafeAreaProvider>
    </View>
  );
}
