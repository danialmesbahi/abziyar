import { BlurView } from 'expo-blur';
import { Platform, StyleSheet } from 'react-native';
import { useBackdropTarget } from './GlassScene.android';
import type { BlurProps, GlassMode } from './Blur';

export function useGlassMode(): GlassMode {
  const target = useBackdropTarget();
  return Number(Platform.Version) >= 31 && target ? 'blur' : 'opaque';
}

export function Blur({ radius, cornerRadius }: BlurProps) {
  const target = useBackdropTarget();
  if (!target) return null;
  return (
    <BlurView
      testID="az-render-effect-material"
      blurTarget={target}
      blurMethod="dimezisBlurViewSdk31Plus"
      intensity={radius}
      blurReductionFactor={1}
      style={[StyleSheet.absoluteFill, { borderRadius: cornerRadius }]}
    />
  );
}
