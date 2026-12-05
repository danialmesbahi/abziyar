# @abziyar/ui

React Native components for Abziyar, built from the design system v3.1 tokens (`@abziyar/tokens/typed`)
and matched against the final UI v19 boards. iOS 26 / Apple HIG, right to left, day and night.

## Use

```tsx
import { AzThemeProvider, Screen, LargeTitle, Card, Button, NumberField } from '@abziyar/ui';
import { useAzFonts } from '@abziyar/ui/fonts';

const fontsReady = useAzFonts(); // Vazirmatn 400/500/600/700
<AzThemeProvider scheme="system">…</AzThemeProvider>
```

The app keeps RTL on (`I18nManager.forceRTL` natively, `dir="rtl"` on web), wraps the tree in
`SafeAreaProvider`, and loads fonts before the first screen.

## Rules the components enforce

- Liquid Glass only on the navigation and control layer (TopBar buttons, TabBar, sheets, toast).
  On iOS 26 it is the system material (`expo-glass-effect`); elsewhere a solid glass-thick fill, on web a CSS blur.
  Content is always solid.
- Fields: 48 high with 17 text; only the expert's pond-side numbers use `NumberField` (56 high, 24 bold).
  Number entry keeps one «٫», caps the fraction, shows Persian digits and asks «درست است؟» for unusual values.
- iOS ticks instead of radio circles (`ChoiceList`, `ListRow checked`), leading tick for done tasks (`done`).
- Plain glyph icons (Phosphor), no coloured discs. No pastel fills. A card inside a card turns flat grey.
- Primary button aqua 700 `#027493` with a white label.

## Visual check

`pnpm --filter @abziyar/ui gallery` serves six final-UI screens rebuilt with these components
(react-native-web). `pnpm --filter @abziyar/ui shots [outDir]` screenshots each in day and night
(Playwright; uses a global install if the package has none).

`pnpm --filter @abziyar/ui test` covers the number formatting and shadow helpers.
