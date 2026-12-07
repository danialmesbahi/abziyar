import { AzText, AzThemeProvider, ListGroup, SegmentedControl, useAz, type SchemePreference } from '@abziyar/ui';
import { CircleHalfIcon, MoonIcon, SunIcon } from 'phosphor-react-native';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Pressable, useColorScheme, useWindowDimensions, View } from 'react-native';
import { read, write } from '@/morning/storage';

const KEY = 'appearance';
const Ctx = createContext<{ choice: SchemePreference; choose: (c: SchemePreference) => void }>({ choice: 'system', choose: () => {} });

/**
 * ن۲-۱ note 2: night follows the device setting and can also be chosen by hand in «بیشتر» (proposed, waiting for the
 * company). The choice stays on this device.
 */
export function ThemeChoiceProvider({ children }: { children: ReactNode }) {
  const [choice, setChoice] = useState<SchemePreference>('system');
  useEffect(() => {
    void read<SchemePreference>(KEY).then((c) => c && setChoice(c)).catch(() => {});
  }, []);
  const choose = (c: SchemePreference) => {
    setChoice(c);
    void write(KEY, c).catch(() => {});
  };
  return (
    <Ctx.Provider value={{ choice, choose }}>
      <AzThemeProvider scheme={choice}>{children}</AzThemeProvider>
    </Ctx.Provider>
  );
}

/**
 * «حالت نمایش» in «بیشتر»: one card with the three choices side by side, so the change is one tap and is seen at once.
 * Under «خودکار» the line says which one the device gives now.
 */
export function ThemeCard() {
  const { choice, choose } = useContext(Ctx);
  const { c } = useAz();
  const device = useColorScheme() === 'dark' ? 'شب' : 'روز';
  const desk = useWindowDimensions().width >= 840;
  const note = choice === 'system' ? 'همراه تنظیم دستگاه؛ الان ' + device : choice === 'night' ? 'زمینه تیره برای کار پیش از سپیده و شب' : 'زمینه روشن، همیشه';
  return (
    <ListGroup>
      <View style={{ padding: 16, gap: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ minWidth: 30, alignItems: 'center' }}><CircleHalfIcon size={22} color={c.accentText} /></View>
          <View style={{ flex: 1, gap: 2 }}>
            <AzText variant={desk ? 'dBody' : 'body'}>حالت نمایش</AzText>
            <AzText variant="footnote" color="text2">{note}</AzText>
          </View>
        </View>
        <SegmentedControl desk={desk} value={choice} onChange={choose}
          segments={[{ key: 'system', label: 'خودکار' }, { key: 'day', label: 'روز' }, { key: 'night', label: 'شب' }]} />
      </View>
    </ListGroup>
  );
}

/**
 * The sidebar's day/night button, at the end of the Abziyar row: one tap switches to the other theme and keeps it, as «حالت نمایش»
 * does; «خودکار» is chosen again from there.
 */
export function ThemeToggle() {
  const { choose } = useContext(Ctx);
  const { c, isNight } = useAz();
  const Icon = isNight ? SunIcon : MoonIcon;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={isNight ? 'حالت روز' : 'حالت شب'}
      {...({ title: isNight ? 'حالت روز' : 'حالت شب' } as object)}
      onPress={() => choose(isNight ? 'day' : 'night')}
      style={({ hovered, pressed }: { hovered?: boolean; pressed?: boolean }) => ({
        width: 36, height: 36, marginVertical: -4, borderRadius: 18, alignItems: 'center', justifyContent: 'center',
        backgroundColor: hovered || pressed ? c.fill2 : 'transparent',
      })}
    >
      <Icon size={20} color={c.text2} />
    </Pressable>
  );
}
