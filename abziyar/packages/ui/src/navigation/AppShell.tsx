import type { ComponentProps, ReactNode } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { GlassScene } from '../primitives/GlassScene';
import { useAz } from '../theme/ThemeProvider';
import { DESKTOP_MIN, RAIL_MIN } from './breakpoints';
import { PhoneBarShown, Screen } from './Screen';
import { TAB_BAR_SPACE } from './TabBar';

/**
 * The layout every role decides the same way (Mahdi, 2026-12-09: build it once, use it everywhere):
 * `wide` = the desktop with its sidebar, `rail` = a tablet with the tab bar as a rail, else a phone with the tab bar below.
 */
export function useShell() {
  const width = useWindowDimensions().width;
  const wide = width >= DESKTOP_MIN;
  return { width, wide, rail: !wide && width >= RAIL_MIN };
}

/**
 * The one frame around every role's pages: the page gradient, the desktop sidebar (`sidebar`, shown only on desktop),
 * the tablet rail or the phone tab bar (`bar`, a TabBar built with `rail` from useShell). With `scene` false the pages
 * draw their own GlassScene (ShellPage), for roles whose pushed pages hide the tab bar one by one.
 */
export function AppShell({ sidebar, bar, scene = true, children }: { sidebar?: ReactNode; bar?: ReactNode; scene?: boolean; children: ReactNode }) {
  const { c } = useAz();
  const { wide, rail } = useShell();
  return (
    <View
      style={{
        flex: 1,
        flexDirection: 'row',
        backgroundColor: c.bg,
        // The sidebar's and the rail's glass float on the page's own gradient (ن۱-۱), the same for every role.
        backgroundImage: wide || rail ? `linear-gradient(180deg, ${c.bgTint} 0px, ${c.bg} ${wide ? 260 : 300}px)` : undefined,
      }}
    >
      {wide ? sidebar : rail ? bar : null}
      <PhoneBarShown.Provider value={!wide && !rail && !!bar}>
        {scene ? <GlassScene overlay={!wide && !rail && bar}>{children}</GlassScene> : children}
      </PhoneBarShown.Provider>
    </View>
  );
}

/**
 * One page inside the shell: the phone tab bar floats over it (unless `bar` is left out, as on a pushed page), the
 * phone and tablet keep the 560 column, the desktop gets the full width with its 32 side margins.
 */
export function ShellPage({ bar, children, ...screen }: { bar?: ReactNode } & ComponentProps<typeof Screen>) {
  const { wide, rail } = useShell();
  const phoneBar = !wide && !rail && !!bar;
  return (
    <PhoneBarShown.Provider value={phoneBar}>
    <GlassScene overlay={phoneBar && bar}>
      <Screen
        maxWidth={wide ? undefined : 560}
        bottomSpace={phoneBar ? TAB_BAR_SPACE + 16 : 16}
        contentStyle={{ paddingHorizontal: wide ? 32 : 16, paddingTop: wide ? 26 : 8 }}
        {...screen}
      >
        {children}
      </Screen>
    </GlassScene>
    </PhoneBarShown.Provider>
  );
}
