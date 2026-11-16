// Separate entry (`@abziyar/ui/fonts`) so the component library itself never imports expo-font.
import { useFonts } from 'expo-font';
import {
  Vazirmatn_400Regular,
  Vazirmatn_500Medium,
  Vazirmatn_600SemiBold,
  Vazirmatn_700Bold,
} from '@expo-google-fonts/vazirmatn';

/** Loads the four Vazirmatn weights the design system uses. Returns true once they are ready. */
export function useAzFonts(): boolean {
  const [loaded] = useFonts({ Vazirmatn_400Regular, Vazirmatn_500Medium, Vazirmatn_600SemiBold, Vazirmatn_700Bold });
  return loaded;
}
