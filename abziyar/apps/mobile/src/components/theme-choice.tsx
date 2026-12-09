import { AzText, AzThemeProvider, CheckIcon, clear, enterEase, ListGroup, ListRow, PressFeedback, Switch, useAz, useReducedMotion, useShell, type SchemePreference } from '@abziyar/ui';
import { colors, duration } from '@abziyar/tokens/typed';
import { CircleHalfIcon, MoonIcon, SunIcon } from '@abziyar/ui';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, useColorScheme, View } from 'react-native';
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
type Form = 'phone' | 'tablet' | 'desk';
/**
 * A small picture of the app in one theme, shaped like the screen it is shown on (Mahdi, 2026-12-09: «برای هر اندازه
 * دستگاه طبق خودش»): on a phone a tall page with the large title, cards and the floating tab bar; on a tablet the page
 * beside the icon rail; on a desktop the sidebar with its rows beside the page.
 */
function Mini({ p, form }: { p: Pal; form: Form }) {
  const line = (w: `${number}%` | number, color: string, h = 4) => <View style={{ height: h, width: w, borderRadius: h / 2, backgroundColor: color }} />;
  const card = (children: ReactNode, grow = false) => (
    <View style={{ backgroundColor: p.surface, borderRadius: 5, padding: 5, gap: 4, borderWidth: 1, borderColor: p.border, flexGrow: grow ? 1 : 0 }}>{children}</View>
  );
  const page = (
    <View style={{ flex: 1, padding: form === 'phone' ? 7 : 8, gap: 5 }}>
      {line(form === 'phone' ? '55%' : '42%', p.text, form === 'phone' ? 6 : 5)}
      {card(<>{line('70%', p.text2)}{line('38%', p.primary)}</>)}
      {card(<>{line('55%', p.text2)}{form === 'phone' ? line('80%', p.text2) : null}</>)}
      {form === 'desk' ? card(<>{line('62%', p.text2)}{line('48%', p.text2)}</>) : null}
    </View>
  );
  if (form === 'phone')
    // Mahdi, 2026-12-09, after iOS «Display & Brightness»: the phone's screen only (no bezel or island over the
    // content): the status line, the large title, a grouped list and the floating tab bar.
    return (
      <View style={{ flex: 1, backgroundColor: p.bg }}>
        <View style={{ height: 13, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 7 }}>
          {line(9, p.text, 3)}
          <View style={{ width: 9, height: 4, borderRadius: 1.5, borderWidth: 1, borderColor: p.text }} />
        </View>
        <View style={{ paddingHorizontal: 6, paddingTop: 4, gap: 5 }}>
          {line('55%', p.text, 6)}
          <View style={{ backgroundColor: p.surface, borderRadius: 5, borderWidth: 1, borderColor: p.border, paddingHorizontal: 5 }}>
            {[['70%', p.text2], ['50%', p.primary], ['62%', p.text2]].map(([w, color], i) => (
              <View key={i} style={{ height: 11, justifyContent: 'center', borderTopWidth: i ? 1 : 0, borderColor: p.border }}>{line(w as `${number}%`, color as string, 3)}</View>
            ))}
          </View>
        </View>
        <View style={{ position: 'absolute', left: 8, right: 8, bottom: 6, height: 11, borderRadius: 6, backgroundColor: p.surface, borderWidth: 1, borderColor: p.border,
          flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around' }}>
          {[p.primary, p.text2, p.text2].map((color, i) => <View key={i} style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: color }} />)}
        </View>
      </View>
    );
  return (
    <View style={{ flex: 1, flexDirection: 'row', backgroundColor: p.bg }}>
      {form === 'tablet' ? (
        <View style={{ width: 16, margin: 4, borderRadius: 6, backgroundColor: p.surface, borderWidth: 1, borderColor: p.border, alignItems: 'center', paddingTop: 6, gap: 5 }}>
          {[p.primary, p.text2, p.text2, p.text2].map((color, i) => <View key={i} style={{ width: 5, height: 5, borderRadius: 2.5, backgroundColor: color }} />)}
        </View>
      ) : (
        <View style={{ width: '30%', margin: 4, borderRadius: 6, backgroundColor: p.surface, borderWidth: 1, borderColor: p.border, padding: 5, gap: 5 }}>
          {line('60%', p.text, 4)}
          <View style={{ backgroundColor: p.primary, opacity: 0.25, height: 6, borderRadius: 3 }} />
          {line('70%', p.text2, 3)}
          {line('55%', p.text2, 3)}
          {line('65%', p.text2, 3)}
        </View>
      )}
      {page}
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
function Tile({ k, label, Icon, on, form, choose }: { k: SchemePreference; label: string; Icon: typeof SunIcon; on: boolean; form: Form; choose: () => void }) {
  const desk = form === 'desk';
  const { c } = useAz();
  const [over, setOver] = useState(false);
  const ring = useTween(on ? 1 : 0, duration.base);
  const lift = useTween(over && !on ? 1 : 0, duration.fast);
  const mark = useTween(on ? 1 : 0, duration.slow, pop);
  return (
    <PressFeedback scale={0.95} accessibilityRole="radio" aria-checked={on} accessibilityLabel={label} onPress={choose}
      onHoverIn={() => setOver(true)} onHoverOut={() => setOver(false)}
      style={{ width: desk ? 150 : 140,  gap: 8, alignItems: 'center', backgroundColor: 'transparent' }}>
      <Animated.View style={{ alignSelf: 'stretch', aspectRatio: form === 'phone' ? 0.56 : form === 'tablet' ? 1.3 : 1.5, borderRadius: form === 'phone' ? 24 : 14, padding: 4,
        transform: [{ translateY: lift.interpolate({ inputRange: [0, 1], outputRange: [0, -2] }) }] }}>
        {/* the hover ring under the chosen ring, so both fade without a jump */}
        <View pointerEvents="none" style={{ position: 'absolute', inset: 0, borderRadius: form === 'phone' ? 24 : 14, borderWidth: 2, borderColor: over && !on ? c.borderControl : 'transparent', opacity: 0.5 }} />
        <Animated.View pointerEvents="none" style={{ position: 'absolute', inset: 0, borderRadius: form === 'phone' ? 24 : 14, borderWidth: 2, borderColor: c.primary, opacity: ring,
          transform: [{ scale: ring.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) }] }} />
        <View style={form === 'phone' ? { flex: 1, borderRadius: 18, overflow: 'hidden', borderWidth: 3, borderColor: '#1F2937', backgroundColor: '#1F2937' }
          : { flex: 1, borderRadius: 10, overflow: 'hidden', borderWidth: 1, borderColor: c.border }}>
          {k === 'system' ? (
            <>
              <Mini p={colors.day} form={form} />
              <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: '50%', overflow: 'hidden' }}>
                {/* pinned to the left edge: in right-to-left a wide child would otherwise overflow from the right */}
                <View style={{ position: 'absolute', left: 0, top: 0, width: '200%', height: '100%' }}><Mini p={colors.night} form={form} /></View>
              </View>
            </>
          ) : <Mini p={colors[k]} form={form} />}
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
  const deviceNight = useColorScheme() === 'dark';
  const device = deviceNight ? 'شب' : 'روز';
  const { wide: desk, rail } = useShell();
  const form: Form = desk ? 'desk' : rail ? 'tablet' : 'phone';
  if (form === 'phone') return <PhoneThemeCard choice={choice} choose={choose} deviceNight={deviceNight} />;
  const note = choice === 'system' ? 'همراه تنظیم دستگاه، الان ' + device : choice === 'night' ? 'زمینه تیره، برای کار پیش از سپیده و شب' : 'زمینه روشن، همیشه';
  return (
    <ListGroup>
      <View style={{ padding: 16, gap: 14 }}>
        <View style={{ gap: 2 }}>
          <AzText variant={desk ? 'dBody' : 'body'} weight={600}>حالت نمایش</AzText>
          <AzText variant="footnote" color="text2">{note}</AzText>
        </View>
        <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 12 }}>
          {OPTIONS.map(({ key, label, Icon }) => <Tile key={key} k={key} label={label} Icon={Icon} on={key === choice} form={form} choose={() => choose(key)} />)}
        </View>
      </View>
    </ListGroup>
  );
}

/**
 * «حالت نمایش» on a phone, in the shape of iOS Settings › Display & Brightness (Mahdi, 2026-12-09: «خفن ترین برنامه
 * های دنیا»): «روز» and «شب» as two small screens, each with its name and a round mark under it, and «خودکار» as a
 * switch row below. With «خودکار» on, the mark follows the phone; picking a screen by hand turns «خودکار» off.
 */
function PhoneThemeCard({ choice, choose, deviceNight }: { choice: SchemePreference; choose: (c: SchemePreference) => void; deviceNight: boolean }) {
  const { c } = useAz();
  const auto = choice === 'system';
  const shown: 'day' | 'night' = auto ? (deviceNight ? 'night' : 'day') : choice === 'night' ? 'night' : 'day';
  return (
    <ListGroup>
      <View style={{ paddingTop: 14, paddingBottom: 12, gap: 12 }}>
        <AzText variant="footnote" color="text2" style={{ paddingHorizontal: 16 }}>حالت نمایش</AzText>
        <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', justifyContent: 'center', gap: 48 }}>
          {(['day', 'night'] as const).map((k) => {
            const on = shown === k;
            const label = k === 'day' ? 'روز' : 'شب';
            return (
              <PressFeedback key={k} scale={0.95} accessibilityRole="radio" aria-checked={on} accessibilityLabel={label} onPress={() => choose(k)}
                style={{ alignItems: 'center', gap: 8, backgroundColor: 'transparent' }}>
                <View style={{ width: 64, aspectRatio: 0.5, borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: c.border }}>
                  <Mini p={colors[k]} form="phone" />
                </View>
                <AzText variant="subhead" weight={on ? 600 : 400}>{label}</AzText>
                <View style={{ width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center',
                  backgroundColor: on ? c.primary : 'transparent', borderWidth: on ? 0 : 1.5, borderColor: c.borderControl }}>
                  {on ? <CheckIcon size={13} color={c.onPrimary} weight="bold" /> : null}
                </View>
              </PressFeedback>
            );
          })}
        </View>
      </View>
      <ListRow title="خودکار" subtitle={auto ? 'همراه تنظیم گوشی، الان ' + (deviceNight ? 'شب' : 'روز') : 'همیشه ' + (choice === 'night' ? 'شب' : 'روز')}
        end={<Switch label="خودکار" value={auto} onValueChange={(v) => choose(v ? 'system' : deviceNight ? 'night' : 'day')} />} />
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
      {/* the icon shows the theme you are in (Mahdi, 2026-12-09): the sun by day, the moon at night */}
      <Animated.View style={layer(t.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }), '-90deg')}>
        <SunIcon size={20} color={c.text2} />
      </Animated.View>
      <Animated.View style={layer(t, '90deg')}>
        <MoonIcon size={20} color={c.text2} />
      </Animated.View>
    </PressFeedback>
  );
}
