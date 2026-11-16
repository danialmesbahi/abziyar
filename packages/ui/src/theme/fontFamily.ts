// Static Vazirmatn faces (from @expo-google-fonts/vazirmatn). React Native cannot pick a weight
// from one variable font reliably on Android, so each weight is its own family name.
export const FONT_FAMILY = {
  400: 'Vazirmatn_400Regular',
  500: 'Vazirmatn_500Medium',
  600: 'Vazirmatn_600SemiBold',
  700: 'Vazirmatn_700Bold',
} as const;

export type FontWeight = keyof typeof FONT_FAMILY;

export function fontFamily(weight: number): string {
  if (weight >= 700) return FONT_FAMILY[700];
  if (weight >= 600) return FONT_FAMILY[600];
  if (weight >= 500) return FONT_FAMILY[500];
  return FONT_FAMILY[400];
}
