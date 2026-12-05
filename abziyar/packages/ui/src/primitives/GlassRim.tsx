import { StyleSheet, View } from 'react-native';

/** Fallback refraction edge for platforms with blur and without a system glass material. */
export function GlassRim({ first, last, radius }: { first: string; last: string; radius: number }) {
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, {
      borderRadius: radius,
      boxShadow: `inset 1px 1px 0 0 ${first}, inset -1px -1px 0 0 ${last}`,
    }]} />
  );
}
