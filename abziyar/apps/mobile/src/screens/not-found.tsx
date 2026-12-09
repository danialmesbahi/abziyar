import { AzText, CaretLeftIcon, Screen, ShellPage, TAB_BAR_SPACE, useAz, useShell } from '@abziyar/ui';
import { router } from 'expo-router';
import { forgetEntry } from '@/navigation/url';
import { createContext, type ReactNode, useContext } from 'react';
import { Image, Pressable, View, useWindowDimensions } from 'react-native';

const art = require('../../assets/images/not-found.png');

/**
 * «صفحه‌ای که دنبالش بودید پیدا نشد» (404), drawn in the middle of an ordinary page: the menu, the header and the tab bar
 * stay where they are. A short title, one link home, and the shrimp by its empty pond (made with Codex). No logo.
 */
export function NotFoundContent({ onHome }: { onHome: () => void }) {
  const { c } = useAz();
  const { wide } = useShell();
  const { width } = useWindowDimensions();
  // A fixed box: the picture keeps its shape and sits right under the link, as in the reference.
  const size = wide ? 520 : Math.min(width - 32, 380);
  return (
    <View style={{ alignItems: 'center', gap: 12, paddingTop: wide ? 40 : 24, paddingBottom: 24 }}>
      <AzText variant="title2" align="center" accessibilityRole="header">
        صفحه‌ای که دنبالش بودید پیدا نشد!
      </AzText>
      <Pressable accessibilityRole="link" onPress={onHome} hitSlop={12}>
        {({ pressed }) => (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 6, opacity: pressed ? 0.6 : 1 }}>
            <AzText variant="headline" color="accentText">صفحهٔ اصلی</AzText>
            <CaretLeftIcon size={16} color={c.accentText} />
          </View>
        )}
      </Pressable>
      <Image source={art} accessibilityIgnoresInvertColors resizeMode="contain"
        accessibilityLabel="میگوی کوچکی با ذره‌بین کنار استخر خالی"
        style={{ width: size, height: size / (1522 / 1024), marginTop: wide ? 16 : 8 }} />
    </View>
  );
}

/** Inside a role's shell. `bar` when the shell does not float the tab bar over its pages itself (`scene={false}`). */
export function NotFoundPage({ onHome, bar }: { onHome: () => void; bar?: ReactNode }) {
  const { wide } = useShell();
  const content = <NotFoundContent onHome={onHome} />;
  if (bar) return <ShellPage bar={bar}>{content}</ShellPage>;
  return <Screen maxWidth={wide ? undefined : 560} bottomSpace={wide ? 20 : TAB_BAR_SPACE + 16}>{content}</Screen>;
}

/** Outside the app (no one signed in, or no shell yet): the same content on a plain page. */
export function NotFoundScreen({ onHome }: { onHome?: () => void }) {
  return (
    <Screen maxWidth={640}>
      <NotFoundContent onHome={onHome ?? (() => (forgetEntry(), router.replace('/')))} />
    </Screen>
  );
}

/** Set by the screen that read the address: the way home when the address names no page of this role, else null. */
export const PageMissing = createContext<(() => void) | null>(null);
export const usePageMissing = () => useContext(PageMissing);
