import {
  useFonts,
  Vazirmatn_400Regular,
  Vazirmatn_500Medium,
  Vazirmatn_600SemiBold,
  Vazirmatn_700Bold,
} from '@expo-google-fonts/vazirmatn';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { Platform, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SessionProvider, useSession } from '@/auth/session';
import { ThemeProvider, useTheme } from '@/theme';

SplashScreen.preventAutoHideAsync();

if (Platform.OS === 'web' && typeof document !== 'undefined') {
  document.documentElement.dir = 'rtl';
  document.documentElement.lang = 'fa';
}

function Routes() {
  const s = useSession();
  const t = useTheme();
  useEffect(() => {
    if (s.status !== 'loading') SplashScreen.hideAsync();
  }, [s.status]);
  if (s.status === 'loading') return null;
  const signedIn = s.status === 'signedIn';
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: t.c('bg') } }}>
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
  const [fontsLoaded] = useFonts({ Vazirmatn_400Regular, Vazirmatn_500Medium, Vazirmatn_600SemiBold, Vazirmatn_700Bold });
  if (!fontsLoaded) return null;
  return (
    // dir is read by react-native-web (not in the native types); native RTL comes from forcesRTL.
    <View style={{ flex: 1 }} {...({ dir: 'rtl' } as object)}>
      <SafeAreaProvider>
        <ThemeProvider>
          <SessionProvider>
            <Routes />
          </SessionProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </View>
  );
}
