import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useAz } from '../theme/ThemeProvider';
import { AzText } from '../primitives/AzText';

/**
 * The person's avatar (Mahdi, 2026-12-09; artwork drawn with Codex: icons/avatar/*.svg). A brand-blue disc with two
 * pond waves across the bottom and the first letter of the name in white, or a white person when there is no name.
 * Colours are tokens only: primary, primary-hover, accent, on-primary. Same in day and night.
 */
export function Avatar({ name, size = 40 }: { name?: string | null; size?: number }) {
  const { c } = useAz();
  // first letter of the name, ignoring bidi marks and digits (a phone number shown as the name gets the person)
  const letter = name?.replace(/[‌-‏⁦-⁩\s]/g, '').match(/^\p{L}/u)?.[0];
  return (
    <View accessibilityElementsHidden importantForAccessibility="no" style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 64 64">
        <Circle cx={32} cy={32} r={32} fill={c.primary} />
        <Path fill={c.primaryHover} d="M1.28 40.96 C13 36.8 20 38.4 31 42.2 S51 45.8 62.72 40.96 A32 32 0 0 1 1.28 40.96 Z" />
        <Path fill={c.accent} d="M6.4 51.2 C16 54.4 24 52.2 33.6 49 S49.6 47 57.6 51.2 A32 32 0 0 1 6.4 51.2 Z" />
        {letter ? null : (
          <>
            <Circle cx={32} cy={15.4} r={6.6} fill={c.onPrimary} />
            <Path fill={c.onPrimary} d="M22.2 35 Q19.4 35 19.4 32.2 C19.4 27 25.4 24 32 24 S44.6 27 44.6 32.2 Q44.6 35 41.8 35 Z" />
          </>
        )}
      </Svg>
      {letter ? (
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: size * 0.66, alignItems: 'center', justifyContent: 'center' }}>
          <AzText weight={700} style={{ color: c.onPrimary, fontSize: size * 0.42, lineHeight: size * 0.6 }}>{letter}</AzText>
        </View>
      ) : null}
    </View>
  );
}
