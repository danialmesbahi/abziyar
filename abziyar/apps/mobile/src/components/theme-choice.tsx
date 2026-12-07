import { AzText, AzThemeProvider, clear, enterEase, ListGroup, PressFeedback, useAz, useReducedMotion, type SchemePreference } from '@abziyar/ui';
import { colors, duration } from '@abziyar/tokens/typed';
import { CircleHalfIcon, MoonIcon, SunIcon } from 'phosphor-react-native';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, useColorScheme, useWindowDimensions, View } from 'react-native';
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
    void read<SchemePreference>(KEY)
      .then((c) => {
        if (!c) return;
        setChoice(c);
        try {
          if (typeof localStorage !== 'undefined') localStorage.setItem('az-appearance', c);
        } catch {}
      })
      .catch(() => {});
  }, []);
  const choose = (c: SchemePreference) => {
    setChoice(c);
    void write(KEY, c).catch(() => {});
    // The loading screen in public/index.html reads this before any script runs, to open in the chosen colours.
    try {
      if (typeof localStorage !== 'undefined') localStorage.setItem('az-appearance', c);
    } catch {}
  };
  return (
    <Ctx.Provider value={{ choice, choose }}>
      <AzThemeProvider scheme={choice}>{children}</AzThemeProvider>
    </Ctx.Provider>
  );
}

type Pal = Record<'bg' | 'surface' | 'border' | 'text' | 'text2' | 'primary', string>;
/** A small picture of a page in one theme: title, two cards and an accent line. */
function Mini({ p }: { p: Pal }) {
  const line = (w: `${number}%`, color: string, h = 4) => <View style={{ height: h, width: w, borderRadius: h / 2, backgroundColor: color }} />;
  return (
    <View style={{ flex: 1, backgroundColor: p.bg, padding: 8, gap: 5 }}>
      {line('42%', p.text, 5)}
      <View style={{ backgroundColor: p.surface, borderRadius: 5, padding: 5, gap: 4, borderWidth: 1, borderColor: p.border }}>
        {line('70%', p.text2)}
        {line('38%', p.primary)}
      </View>
      <View style={{ backgroundColor: p.surface, borderRadius: 5, padding: 5, gap: 4, borderWidth: 1, borderColor: p.border }}>
        {line('55%', p.text2)}
      </View>
    </View>
  );
}

const OPTIONS: { key: SchemePreference; label: string; Icon: typeof SunIcon }[] = [
  { key: 'system', label: 'خودکار', Icon: CircleHalfIcon },
  { key: 'day', label: 'روز', Icon: SunIcon },
  { key: 'night', label: 'شب', Icon: MoonIcon },
];

/** Runs `value` to `to` with the standard curve, or jumps there when motion is reduced. */
function useTween(to: number, ms: number, ease = enterEase) {
  const reduced = useReducedMotion();
  const v = useRef(new Animated.Value(to)).current;
  useEffect(() => {
    if (reduced) return v.setValue(to);
    const a = Animated.timing(v, { toValue: to, duration: ms, easing: ease, useNativeDriver: false });
    a.start();
    return () => a.stop();
  }, [to, ms, ease, reduced, v]);
  return v;
}

const pop = Easing.bezier(0.34, 1.56, 0.64, 1);

/**
 * One choice: hovering rings it lightly and lifts it a little; pressing shrinks it; choosing draws the primary ring in
 * and pops the icon.
 */
function Tile({ k, label, Icon, on, desk, choose }: { k: SchemePreference; label: string; Icon: typeof SunIcon; on: boolean; desk: boolean; choose: () => void }) {
  const { c } = useAz();
  const [over, setOver] = useState(false);
  const ring = useTween(on ? 1 : 0, duration.base);
  const lift = useTween(over && !on ? 1 : 0, duration.fast);
  const mark = useTween(on ? 1 : 0, duration.slow, pop);
  return (
    <PressFeedback scale={0.95} accessibilityRole="radio" aria-checked={on} accessibilityLabel={label} onPress={choose}
      onHoverIn={() => setOver(true)} onHoverOut={() => setOver(false)}
      style={{ width: desk ? 120 : undefined, flex: desk ? undefined : 1, gap: 8, alignItems: 'center', backgroundColor: 'transparent' }}>
      <Animated.View style={{ alignSelf: 'stretch', aspectRatio: 1.35, borderRadius: 14, padding: 4,
        transform: [{ translateY: lift.interpolate({ inputRange: [0, 1], outputRange: [0, -2] }) }] }}>
        {/* the hover ring under the chosen ring, so both fade without a jump */}
        <View pointerEvents="none" style={{ position: 'absolute', inset: 0, borderRadius: 14, borderWidth: 2, borderColor: over && !on ? c.borderControl : 'transparent', opacity: 0.5 }} />
        <Animated.View pointerEvents="none" style={{ position: 'absolute', inset: 0, borderRadius: 14, borderWidth: 2, borderColor: c.primary, opacity: ring,
          transform: [{ scale: ring.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) }] }} />
        <View style={{ flex: 1, borderRadius: 10, overflow: 'hidden', borderWidth: 1, borderColor: c.border }}>
          {k === 'system' ? (
            <>
              <Mini p={colors.day} />
              <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: '50%', overflow: 'hidden' }}>
                <View style={{ width: '200%', height: '100%' }}><Mini p={colors.night} /></View>
              </View>
            </>
          ) : <Mini p={colors[k]} />}
        </View>
      </Animated.View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Animated.View style={{ transform: [{ scale: mark.interpolate({ inputRange: [0, 1], outputRange: [1, 1.15] }) }, { rotate: mark.interpolate({ inputRange: [0, 1], outputRange: ['0deg', k === 'night' ? '-20deg' : k === 'day' ? '45deg' : '180deg'] }) }] }}>
          <Icon size={16} weight={on ? 'fill' : 'regular'} color={on ? c.accentText : c.text2} />
        </Animated.View>
        <AzText variant="footnote" weight={on ? 700 : 400} color={on ? 'accentText' : 'text2'}>{label}</AzText>
      </View>
    </PressFeedback>
  );
}

/**
 * «حالت نمایش» in «بیشتر»: three small pictures of the app, «خودکار» half day and half night, so the choice is seen
 * before it is made. The chosen one has the primary ring and a filled mark; under «خودکار» the line says what the
 * device gives now.
 */
export function ThemeCard() {
  const { choice, choose } = useContext(Ctx);
  const device = useColorScheme() === 'dark' ? 'شب' : 'روز';
  const desk = useWindowDimensions().width >= 840;
  const note = choice === 'system' ? 'همراه تنظیم دستگاه، الان ' + device : choice === 'night' ? 'زمینه تیره، برای کار پیش از سپیده و شب' : 'زمینه روشن، همیشه';
  return (
    <ListGroup>
      <View style={{ padding: 16, gap: 14 }}>
        <View style={{ gap: 2 }}>
          <AzText variant={desk ? 'dBody' : 'body'} weight={600}>حالت نمایش</AzText>
          <AzText variant="footnote" color="text2">{note}</AzText>
        </View>
        <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 12 }}>
          {OPTIONS.map(({ key, label, Icon }) => <Tile key={key} k={key} label={label} Icon={Icon} on={key === choice} desk={desk} choose={() => choose(key)} />)}
        </View>
      </View>
    </ListGroup>
  );
}

/**
 * The sidebar's day/night button, at the end of the Abziyar row: one tap switches to the other theme and keeps it, as
 * «حالت نمایش» does; «خودکار» is chosen again from there. The sun turns away and shrinks as the moon turns in, and the
 * other way back.
 */
export function ThemeToggle() {
  const { choose } = useContext(Ctx);
  const { c, isNight } = useAz();
  const t = useTween(isNight ? 1 : 0, duration.slow);
  const label = isNight ? 'حالت روز' : 'حالت شب';
  const layer = (show: Animated.AnimatedInterpolation<number>, from: string) => ({
    position: 'absolute' as const,
    opacity: show,
    transform: [{ rotate: show.interpolate({ inputRange: [0, 1], outputRange: [from, '0deg'] }) }, { scale: show.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }],
  });
  return (
    <PressFeedback
      scale={0.88}
      accessibilityRole="button"
      accessibilityLabel={label}
      {...({ title: label } as object)}
      onPress={() => choose(isNight ? 'day' : 'night')}
      style={({ pressed }) => ({
        width: 36, height: 36, marginVertical: -4, borderRadius: 18, alignItems: 'center', justifyContent: 'center',
        backgroundColor: pressed ? c.fill2 : clear(c.fill2),
      })}
    >
      {/* by day the moon shows (tap for night); at night the sun */}
      <Animated.View style={layer(t.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }), '-90deg')}>
        <MoonIcon size={20} color={c.text2} />
      </Animated.View>
      <Animated.View style={layer(t, '90deg')}>
        <SunIcon size={20} color={c.text2} />
      </Animated.View>
    </PressFeedback>
  );
}
