import { AzText, Button, MagnifyingGlassIcon, Screen, useAz } from '@abziyar/ui';
import { router } from 'expo-router';
import { View } from 'react-native';
import { Logo } from '@/components/logo';

/**
 * «صفحه پیدا نشد» (404): an address that names no page, or a page outside the person's role. The mark, one plain
 * sentence and one way back, in the size and contrast of the rest of the app.
 */
export function NotFoundScreen({ onHome }: { onHome?: () => void }) {
  const { c } = useAz();
  return (
    <Screen scroll={false} maxWidth={480}>
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12, paddingBottom: 48 }}>
        <Logo size={56} />
        <View style={{ marginTop: 20, width: 88, height: 88, borderRadius: 44, backgroundColor: c.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
          <MagnifyingGlassIcon size={44} color={c.accentText} />
        </View>
        <AzText variant="caption" color="text3" weight={600} align="center" style={{ marginTop: 8 }}>
          خطای ۴۰۴
        </AzText>
        <AzText variant="title2" align="center" accessibilityRole="header">
          این صفحه پیدا نشد
        </AzText>
        <AzText variant="body" color="text2" align="center" prose style={{ maxWidth: 340 }}>
          نشانی این صفحه درست نیست یا دیگر وجود ندارد. از صفحهٔ اصلی دوباره شروع کنید.
        </AzText>
        <View style={{ marginTop: 16, alignSelf: 'stretch', maxWidth: 360, width: '100%', marginHorizontal: 'auto' }}>
          <Button full label="رفتن به صفحهٔ اصلی" onPress={onHome ?? (() => router.replace('/'))} />
        </View>
      </View>
    </Screen>
  );
}
