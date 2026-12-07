import { useAz } from '@abziyar/ui';
import { Line, Polygon, Polyline } from 'react-native-svg';
import { ChartCard, ticksFor } from '@/components/pond-charts';
import { faDigits } from '@abziyar/ui';

type Pt = { day: number; v: number };
type Band = { day: number; lo: number; hi: number };

/**
 * د۲-۳, د۲-۴: the measured days as a full line, the forecast dashed, the likely range shaded and today as an upright
 * dashed line. Days run right to left as in the boards: the first day at the start.
 */
export function TrendChart({ label, past, future, band, today, threshold, risk, height, from, to }: {
  label: string; past: Pt[]; future: Pt[]; band: Band[]; today: number; threshold?: number; risk?: boolean; height: number; from: number; to: number;
}) {
  const { c } = useAz();
  const vs = [...past, ...future].map((p) => p.v).concat(band.flatMap((b) => [b.lo, b.hi]), threshold != null ? [threshold] : []);
  const ticks = ticksFor(Math.min(...vs), Math.max(...vs));
  const [hi, , lo] = ticks;
  const dates = ['روز ' + faDigits(from), 'امروز، روز ' + faDigits(today), 'روز ' + faDigits(to)];
  return (
    <ChartCard label={label} ticks={ticks} dates={dates} height={height}>
      {(width) => {
        const x = (d: number) => width - 3 - ((d - from) * (width - 6)) / Math.max(1, to - from);
        const y = (v: number) => Math.min(height - 1, Math.max(1, ((hi - v) / (hi - lo)) * height));
        const line = (pts: Pt[]) => pts.map((p) => x(p.day) + ',' + y(p.v)).join(' ');
        const shade = band.map((b) => x(b.day) + ',' + y(b.hi)).concat([...band].reverse().map((b) => x(b.day) + ',' + y(b.lo))).join(' ');
        const ahead = risk ? c.crit : c.accentGraphic;
        return (
          <>
            {band.length > 1 && <Polygon points={shade} fill={c.accentGraphic} opacity={0.18} />}
            {band.length > 1 && [band.map((b) => ({ day: b.day, v: b.lo })), band.map((b) => ({ day: b.day, v: b.hi }))].map((edge, i) => (
              <Polyline key={i} points={line(edge)} fill="none" stroke={c.accentGraphic} strokeWidth={1} strokeDasharray="2 3" opacity={0.7} />
            ))}
            {threshold != null && (
              <Line x1={0} x2={width} y1={y(threshold)} y2={y(threshold)} stroke={c.text2} strokeWidth={2} strokeDasharray="0.5 5" strokeLinecap="round" />
            )}
            <Line x1={x(today)} x2={x(today)} y1={0} y2={height} stroke={c.text3} strokeWidth={1} strokeDasharray="3 3" />
            {past.length > 1 && <Polyline points={line(past)} fill="none" stroke={c.accentGraphic} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />}
            {future.length > 1 && <Polyline points={line(future)} fill="none" stroke={ahead} strokeWidth={2.5} strokeDasharray="7 5" strokeLinecap="round" strokeLinejoin="round" />}
          </>
        );
      }}
    </ChartCard>
  );
}

/** د۳-۲: the pond's biomass on its current course (dashed) and with the scenario (bold), from today to the harvest. */
export function ScenarioChart({ label, now, withIt, height, today, to }: { label: string; now: Pt[]; withIt: Pt[]; height: number; today: number; to: number }) {
  const { c } = useAz();
  const vs = [...now, ...withIt].map((p) => p.v);
  const ticks = ticksFor(Math.min(...vs), Math.max(...vs));
  const [hi, , lo] = ticks;
  return (
    <ChartCard label={label} ticks={ticks} dates={['امروز', 'روز ' + faDigits(to)]} height={height}>
      {(width) => {
        const x = (d: number) => width - 3 - ((d - today) * (width - 6)) / Math.max(1, to - today);
        const y = (v: number) => Math.min(height - 1, Math.max(1, ((hi - v) / (hi - lo)) * height));
        const line = (pts: Pt[]) => pts.map((p) => x(p.day) + ',' + y(p.v)).join(' ');
        return (
          <>
            <Polyline points={line(now)} fill="none" stroke={c.accentGraphic} strokeWidth={2} strokeDasharray="7 5" strokeLinecap="round" />
            <Polyline points={line(withIt)} fill="none" stroke={c.ok} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
          </>
        );
      }}
    </ChartCard>
  );
}
