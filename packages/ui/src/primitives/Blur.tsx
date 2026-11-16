import { Platform, StyleSheet } from 'react-native';
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';

/**
 * True on iOS 26+, where the system draws real Liquid Glass (UIGlassEffect via expo-glass-effect).
 * Glass then leaves out its own clear fill, rim and lift shadow, because the system material has them.
 */
export const SYSTEM_GLASS = Platform.OS === 'ios' && isLiquidGlassAvailable();

/** True where something behind the glass is blurred; elsewhere Glass uses its thicker fill so text stays readable. */
export const HAS_BLUR = SYSTEM_GLASS;

/**
 * Native backdrop of the glass layer. iOS 26: the system Liquid Glass. Older iOS and Android draw nothing
 * (no reliable cheap blur there), and Glass falls back to the solid glass-thick fill.
 */
export function Blur({ night }: { radius: number; night: boolean }) {
  if (!SYSTEM_GLASS) return null;
  return <GlassView glassEffectStyle="regular" colorScheme={night ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />;
}
