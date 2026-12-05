import type { ReactNode } from 'react';
import { View, type ViewProps } from 'react-native';

export type GlassSceneProps = { children: ReactNode; overlay?: ReactNode };

/** A floating control sits outside the content it samples on Android. */
export function GlassScene({ children, overlay }: GlassSceneProps) {
  return (
    <View style={{ flex: 1 }}>
      {children}
      {overlay}
    </View>
  );
}

export function GlassSurface(props: ViewProps) {
  return <View {...props} />;
}
