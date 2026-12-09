import Svg, { Path } from 'react-native-svg';
import { useAz } from '../theme/ThemeProvider';

// «خط آب» (Mahdi, 2026-12-09, drawn with Codex: icons/status/opt3-*.svg): a pond silhouette with a wave on top.
const POND = 'M2.5 9c0-1 .5-1.7 1.4-2.2C7.5 4.5 11 4.2 15 6c3.2 1.5 5.5 1.7 8.2.3 1.1-.6 2.3.1 2.3 1.4V15c0 5.5-3.8 9-9 9h-5c-5.2 0-9-3.5-9-9Z';
const TICK = 'm5.6 6.4 3.7 3.7a1.5 1.5 0 0 0 2.1 0l6.5-6.5a1.5 1.5 0 0 0-2.1-2.1L12.9 16l-2.7-2.7a1.5 1.5 0 0 0-2.1 2.1Z';
const PLUS = 'm10 1.5v2.5H10a1.5 1.5 0 0 0 0 3h2.5v2.5a1.5 1.5 0 0 0 3 0V16H18a1.5 1.5 0 0 0 0-3h-2.5v-2.5a1.5 1.5 0 0 0-3 0Z';

/**
 * Status of a task row in the day's lists. Open is the pond in the brand colour with a «+» cut out (today's entry is
 * still waiting for you); done is the same pond in ok-solid with a tick. Same silhouette and size in both states, so
 * a row never moves, and neither looks like a checkbox to tap.
 */
export function TaskMark({ done, size = 24 }: { done: boolean; size?: number }) {
  const { c } = useAz();
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28">
      <Path d={POND + (done ? TICK : PLUS)} fill={done ? c.okSolid : c.primary} fillRule="evenodd" clipRule="evenodd" />
    </Svg>
  );
}
