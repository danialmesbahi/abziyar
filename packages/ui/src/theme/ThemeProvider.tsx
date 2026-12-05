import { MotionPreference } from './Motion';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { colors, shadows, type Palette, type ThemeName } from '@abziyar/tokens/typed';

export type SchemePreference = ThemeName | 'system';

export interface AzTheme {
  /** Resolved theme: «روز» (day) or «شب» (night). */
  scheme: ThemeName;
  isNight: boolean;
  /** Colour tokens for the resolved theme. */
  c: Palette;
  /** Box-shadow strings for the resolved theme (React Native `boxShadow` style). */
  shadow: { readonly [K in keyof (typeof shadows)['day']]: string };
}

const make = (scheme: ThemeName): AzTheme => ({ scheme, isNight: scheme === 'night', c: colors[scheme], shadow: shadows[scheme] });
const THEMES: Record<ThemeName, AzTheme> = { day: make('day'), night: make('night') };

const Ctx = createContext<AzTheme>(THEMES.day);

/**
 * Gives every Abziyar component its theme. `scheme="system"` follows the phone setting
 * («ظاهر: خودکار»); the app stores the person's choice and passes it here.
 */
export function AzThemeProvider({ scheme = 'system', children }: { scheme?: SchemePreference; children: ReactNode }) {
  const system = useColorScheme();
  const resolved: ThemeName = scheme === 'system' ? (system === 'dark' ? 'night' : 'day') : scheme;
  const value = useMemo(() => THEMES[resolved], [resolved]);
  return <Ctx.Provider value={value}><MotionPreference>{children}</MotionPreference></Ctx.Provider>;
}

/** The current Abziyar theme: colours (`c`), shadows and the resolved scheme. */
export function useAz(): AzTheme {
  return useContext(Ctx);
}

/** Forces a theme for a subtree, e.g. the solid red critical screen or a night preview. */
export function AzScheme({ scheme, children }: { scheme: ThemeName; children: ReactNode }) {
  return <Ctx.Provider value={THEMES[scheme]}>{children}</Ctx.Provider>;
}
