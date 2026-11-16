import { colors, radius, spacing, type ThemeId, type TextStyle as TypeToken, type as typeTokens } from '@abziyar/tokens';
import { createContext, type ReactNode, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';

/** Android cannot synthesise weights from one family, so each weight is its own font file. */
export const fontFiles = {
  400: 'Vazirmatn_400Regular',
  500: 'Vazirmatn_500Medium',
  600: 'Vazirmatn_600SemiBold',
  700: 'Vazirmatn_700Bold',
} as const;

export type Theme = {
  id: ThemeId;
  c: (name: string) => string;
  space: (n: 1 | 2 | 3 | 4 | 5 | 6 | 8 | 10 | 12 | 16) => number;
  radius: (name: string) => number;
  text: (name: string) => { fontFamily: string; fontSize: number; lineHeight: number };
};

function make(id: ThemeId): Theme {
  const palette = colors[id];
  return {
    id,
    c: (name) => {
      const v = palette[name];
      if (!v) throw new Error(`unknown colour token ${name}`);
      return v;
    },
    space: (n) => spacing[`space-${n}`] ?? 0,
    radius: (name) => radius[`radius-${name}`] ?? 0,
    text: (name) => {
      const t: TypeToken | undefined = typeTokens[name];
      if (!t) throw new Error(`unknown text style ${name}`);
      const w = (t.fontWeight >= 700 ? 700 : t.fontWeight >= 600 ? 600 : t.fontWeight >= 500 ? 500 : 400) as keyof typeof fontFiles;
      return { fontFamily: fontFiles[w], fontSize: t.fontSize, lineHeight: t.lineHeight };
    },
  };
}

const themes = { day: make('day'), night: make('night') };
const ThemeContext = createContext<Theme>(themes.day);

/** «روز» and «شب» follow the phone's light/dark setting. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const scheme = useColorScheme();
  const theme = useMemo(() => (scheme === 'dark' ? themes.night : themes.day), [scheme]);
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
