import { StyleSheet } from 'react-native';
import { unstable_createElement } from 'react-native-web';

/** Web never has the system material: Glass draws its own fill, rim and shadow over a CSS blur. */
export const SYSTEM_GLASS = false;
export const HAS_BLUR = true;

/** Web backdrop blur (CSS backdrop-filter), same values as the final UI: blur 14 saturate 190%, thick 30 / 180%. */
export function Blur({ radius }: { radius: number; night: boolean }) {
  const f = `blur(${radius}px) saturate(${radius >= 24 ? 180 : 190}%)`;
  return unstable_createElement('div', {
    style: [StyleSheet.absoluteFill, { backdropFilter: f, WebkitBackdropFilter: f, borderRadius: 'inherit' }],
  });
}
