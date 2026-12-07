import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Polyline, Rect } from 'react-native-svg';
import { AzText, faDigits, useAz } from '@abziyar/ui';

/**
 * Final UI `.p-chart`: a 20 radius card with a 13 grey label, a 30 wide y axis at the start, the plot on 25 high grid
 * lines and four dates under it. The oldest day sits at the start (right) and today at the end, as in the boards.
 */
export function ChartCard({
  label,
  ticks,
  dates,
  height,
  children,
}: {
  label: string;
  ticks: number[];
  dates: string[];
  height: number;
  children: (width: number) => React.ReactNode;
}) {
  const { c, shadow } = useAz();
  const [width, setWidth] = useState(0);
  const grid = Array.from({ length: Math.floor((height + 1) / 25) }, (_, i) => 24 + i * 25).filter((y) => y < height);
  return (
    <View style={{ backgroundColor: c.surface, borderRadius: 20, paddingVertical: 12, paddingHorizontal: 14, boxShadow: shadow['1'] }}>
      <AzText variant="footnote" weight={500} color="text2" style={{ marginBottom: 6 }}>
        {label}
      </AzText>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        <View style={{ width: 30, height, justifyContent: 'space-between' }}>
          {ticks.map((t) => (
            <AzText key={t} variant="caption2" weight={400} color="text2" style={{ lineHeight: 14, textAlign: 'left' }}>
              {faDigits(t)}
            </AzText>
          ))}
        </View>
        <View
          style={{ flex: 1, height, borderRadius: 6, overflow: 'hidden' }}
          onLayout={(e) => setWidth(Math.round(e.nativeEvent.layout.width))}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          {width > 0 && (
            <Svg width={width} height={height}>
              {grid.map((y) => (
                <Rect key={y} x={0} y={y} width={width} height={1} fill={c.chartGrid} />
              ))}
              {children(width)}
            </Svg>
          )}
        </View>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4, paddingStart: 36 }}>
        {dates.map((d, i) => (
          <AzText key={i} variant="caption2" weight={400} color="text2">
            {d}
          </AzText>
        ))}
      </View>
    </View>
  );
}

const NICE = [0.5, 1, 2, 2.5, 3, 4, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000];
/** Three ticks top to bottom, the bottom one at or under the smallest value and the top at or over the largest. */
export function ticksFor(min: number, max: number): [number, number, number] {
  for (const step of NICE) {
    const lo = Math.max(0, Math.floor(min / step) * step);
    if (lo + 2 * step >= max) return [lo + 2 * step, lo + step, lo];
  }
  const step = Math.ceil(max / 2);
  return [2 * step, step, 0];
}

/** «۳۰ مهر»…«امروز»: the first day, two evenly spaced days and the last, which reads «امروز» when it is today. */
function axisDates(days: string[], today: string) {
  if (!days.length) return [];
  const pick = days.length < 4 ? days : [0, 1, 2, 3].map((k) => days[Math.round((k * (days.length - 1)) / 3)]!);
  return pick.map((d) =>
    d === today ? 'امروز' : new Intl.DateTimeFormat('fa-IR', { month: 'long', day: 'numeric', timeZone: 'UTC' }).format(new Date(d)),
  );
}

type Day = { day: string; morning: number | null; evening: number | null; feedKg: number };

/** Runs of consecutive measured days, so a day without a reading breaks the line instead of being drawn as zero. */
function runs(values: (number | null)[]) {
  const out: { i: number; v: number }[][] = [];
  values.forEach((v, i) => {
    if (v == null) return;
    const last = out.at(-1);
    if (last && last.at(-1)!.i === i - 1) last.push({ i, v });
    else out.push([{ i, v }]);
  });
  return out;
}

/** Morning oxygen (bold, with dots), on desktop also evening (thin), and the threshold dotted (boards م۳-۱, م۳-۲). */
export function OxygenChart({ days, today, threshold, evening, height, label }: { days: Day[]; today: string; threshold: number | null; evening?: boolean; height: number; label: string }) {
  const { c } = useAz();
  const values = days.flatMap((d) => [d.morning, evening ? d.evening : null]).filter((v): v is number => v != null);
  const ticks = ticksFor(Math.min(2, threshold ?? 2, ...values), Math.max(6, threshold ?? 0, ...values));
  const [hi, , lo] = ticks;
  const inset = 3;
  return (
    <ChartCard label={label} ticks={ticks} dates={axisDates(days.map((d) => d.day), today)} height={height}>
      {(width) => {
        const x = (i: number) => (days.length < 2 ? width / 2 : width - inset - (i * (width - 2 * inset)) / (days.length - 1));
        const y = (v: number) => ((hi - v) / (hi - lo)) * height;
        const line = (pts: { i: number; v: number }[]) => pts.map((p) => x(p.i) + ',' + y(p.v)).join(' ');
        const morning = runs(days.map((d) => d.morning));
        return (
          <>
            {evening &&
              runs(days.map((d) => d.evening)).map((r, k) => (
                <Polyline key={'e' + k} points={line(r)} fill="none" stroke={c.text2} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
              ))}
            {morning.map((r, k) => (
              <Polyline key={'m' + k} points={line(r)} fill="none" stroke={c.accentGraphic} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
            ))}
            {threshold != null && (
              <Line x1={0} x2={width} y1={y(threshold)} y2={y(threshold)} stroke={c.text2} strokeWidth={2.5} strokeDasharray="0.5 5" strokeLinecap="round" />
            )}
            {days.length <= 31 &&
              morning.flat().map((p) => <Circle key={p.i} cx={x(p.i)} cy={y(p.v)} r={2.6} fill={c.surface} stroke={c.accentGraphic} strokeWidth={2} />)}
          </>
        );
      }}
    </ChartCard>
  );
}

/** Daily feed as bars, oldest at the start (boards م۳-۱, م۳-۲). */
export function FeedChart({ days, today, height, label }: { days: Day[]; today: string; height: number; label: string }) {
  const { c } = useAz();
  // As in the boards: three steps of a round size, the lowest one at the bottom edge («۳۰ / ۲۰ / ۱۰»).
  const top = Math.max(1, ...days.map((d) => d.feedKg));
  const step = NICE.find((s) => 3 * s >= top) ?? Math.ceil(top / 3);
  const ticks = [3 * step, 2 * step, step];
  const [hi, , lo] = ticks as [number, number, number];
  return (
    <ChartCard label={label} ticks={ticks} dates={axisDates(days.map((d) => d.day), today)} height={height}>
      {(width) => {
        const slot = width / Math.max(days.length, 1);
        const bar = Math.max(2, (slot * 30) / 46);
        return days.map((d, i) => {
          const h = d.feedKg > 0 ? Math.max(2, (Math.max(0, d.feedKg - lo) / (hi - lo)) * height) : 0;
          return <Rect key={d.day} x={width - (i + 1) * slot + (slot - bar) / 2} y={height - h} width={bar} height={h} fill={c.primary} opacity={0.55} />;
        });
      }}
    </ChartCard>
  );
}

/**
 * One measured series over a cycle's days (ع۴-۱, ع۴-۳): weight from stocking to harvest, or survival from 100.
 * Day 1 at the start, the last day at the end; axis labels are cycle days.
 */
export function CycleChart({ points, days, height, label, dark, ticks: fixed }: {
  points: { day: number; v: number }[]; days: number; height: number; label: string; dark?: boolean; ticks?: [number, number, number];
}) {
  const { c } = useAz();
  const vs = points.map((p) => p.v);
  const ticks = fixed ?? ticksFor(Math.min(...vs, 0), Math.max(...vs, 1));
  const [hi, , lo] = ticks;
  const last = Math.max(days, 2);
  const marks = [1, Math.round(last / 3), Math.round((2 * last) / 3), last].map((d) => 'روز ' + faDigits(d));
  const stroke = dark ? c.text : c.accentGraphic;
  return (
    <ChartCard label={label} ticks={ticks} dates={marks} height={height}>
      {(width) => {
        const x = (d: number) => width - 3 - ((d - 1) * (width - 6)) / (last - 1);
        const y = (v: number) => Math.min(height - 2, Math.max(2, ((hi - v) / (hi - lo)) * height));
        return (
          <>
            <Polyline points={points.map((p) => x(p.day) + ',' + y(p.v)).join(' ')} fill="none" stroke={stroke} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
            {points.length <= 31 && points.map((p) => <Circle key={p.day} cx={x(p.day)} cy={y(p.v)} r={2.6} fill={c.surface} stroke={stroke} strokeWidth={2} />)}
          </>
        );
      }}
    </ChartCard>
  );
}
