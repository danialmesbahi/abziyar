import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform, StyleSheet } from 'react-native';
import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';

export type GlassMode = 'system' | 'blur' | 'opaque';
const available = Platform.OS === 'ios' && isGlassEffectAPIAvailable() && isLiquidGlassAvailable();

export function useGlassMode(): GlassMode {
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    if (!available) return;
    let current = true;
    const listener = AccessibilityInfo.addEventListener('reduceTransparencyChanged', (value) => {
      current = false;
      setReduced(value);
    });
    AccessibilityInfo.isReduceTransparencyEnabled()
      .then((value) => {
        if (current) setReduced(value);
      })
      .catch(() => {});
    return () => {
      current = false;
      listener.remove();
    };
  }, []);
  return available && !reduced ? 'system' : 'opaque';
}

export type BlurProps = { radius: number; cornerRadius: number; night: boolean };

export function Blur({ cornerRadius, night }: BlurProps) {
  return (
    <GlassView
      testID="az-system-glass-material"
      glassEffectStyle="regular"
      colorScheme={night ? 'dark' : 'light'}
      style={[StyleSheet.absoluteFill, { borderRadius: cornerRadius }]}
    />
  );
}
