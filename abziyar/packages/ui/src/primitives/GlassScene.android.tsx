import { BlurTargetView } from 'expo-blur';
import { createContext, useContext, useRef, type ComponentRef, type RefObject } from 'react';
import { Platform, StyleSheet, View, type ViewProps } from 'react-native';
import type { GlassSceneProps } from './GlassScene';

const Target = createContext<RefObject<ComponentRef<typeof View> | null> | null>(null);
export const useBackdropTarget = () => useContext(Target);
const canBlur = Number(Platform.Version) >= 31;

export function GlassScene({ children, overlay }: GlassSceneProps) {
  const ref = useRef<ComponentRef<typeof View>>(null);
  if (!canBlur || !overlay)
    return (
      <View style={{ flex: 1 }}>
        {children}
        {overlay}
      </View>
    );
  return (
    <View style={{ flex: 1 }}>
      <BlurTargetView ref={ref} style={{ flex: 1 }}>
        {children}
      </BlurTargetView>
      <Target.Provider value={ref}>{overlay}</Target.Provider>
    </View>
  );
}

/** Header controls sample the gradient underneath them without sampling themselves. */
export function GlassSurface({ children, style, ...props }: ViewProps) {
  const ref = useRef<ComponentRef<typeof View>>(null);
  if (!canBlur)
    return (
      <View {...props} style={style}>
        {children}
      </View>
    );
  const { backgroundColor, backgroundImage } = StyleSheet.flatten(style) ?? {};
  return (
    <View {...props} style={style}>
      <BlurTargetView
        ref={ref}
        pointerEvents="none"
        importantForAccessibility="no-hide-descendants"
        style={StyleSheet.absoluteFill}
      >
        <View style={[StyleSheet.absoluteFill, { backgroundColor, backgroundImage }]} />
      </BlurTargetView>
      <Target.Provider value={ref}>{children}</Target.Provider>
    </View>
  );
}
