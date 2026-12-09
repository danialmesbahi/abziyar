import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useAz } from '../theme/ThemeProvider';

/**
 * The person's avatar (Mahdi, 2026-12-09: keep the person, make it friendlier; artwork drawn with Codex,
 * icons/avatar/person/opt1.svg): a round head and soft shoulders in the brand colour on a pale aqua disc, cropped by
 * the circle. Tokens only (accent-soft, accent-text), so at night the disc turns dark and the person light. `name` is
 * accepted for the call sites and not drawn: Mahdi chose the person over initials.
 */
export function Avatar({ size = 40 }: { name?: string | null; size?: number }) {
  const { c } = useAz();
  return (
    <View accessibilityElementsHidden importantForAccessibility="no" style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 64 64">
        <Circle cx={32} cy={32} r={32} fill={c.accentSoft} />
        <Circle cx={32} cy={23.5} r={12} fill={c.accentText} />
        <Path fill={c.accentText} d="M6.4 51.2 C11.2 42.8 20.1 39.5 32 39.5 C43.9 39.5 52.8 42.8 57.6 51.2 A32 32 0 0 1 6.4 51.2 Z" />
      </Svg>
    </View>
  );
}
