/**
 * Design-system tokens for code. src/tokens.json is copied unchanged from the
 * design system (abziyar-design-system/project/tokens.json, v3.1, synced to
 * final UI v19); update it by copying the new file, never by hand.
 */
import raw from './tokens.json';

export type ThemeId = 'day' | 'night';
export const DESIGN_SYSTEM_VERSION = String(raw.version);

type Themed = { name: string; value: { day: string; night: string } };
type Plain = { name: string; value: string };

const themed = (list: Themed[]) => ({
  day: Object.fromEntries(list.map((t) => [t.name, t.value.day])) as Record<string, string>,
  night: Object.fromEntries(list.map((t) => [t.name, t.value.night])) as Record<string, string>,
});
const px = (list: Plain[]) =>
  Object.fromEntries(list.map((t) => [t.name, Number.parseFloat(t.value)])) as Record<string, number>;

const colorMaps = themed(raw.color.tokens);
const shadowMaps = themed(raw.shadow.tokens);

/** Every colour token by theme, e.g. colors.day['primary'] === '#027493'. */
export const colors: Record<ThemeId, Record<string, string>> = colorMaps;
/** CSS box-shadow strings by theme (web); native maps them in the UI package. */
export const shadows: Record<ThemeId, Record<string, string>> = shadowMaps;
/** Spacing in px: spacing['space-4'] === 16. */
export const spacing: Record<string, number> = px(raw.spacing.tokens);
/** Corner radii in px: radius['radius-card'] === 22. */
export const radius: Record<string, number> = px(raw.radius.tokens);
/** Sizes in px: size['size-touch-target'] === 48. */
export const size: Record<string, number> = px(raw.size.tokens);
/** Durations in ms. */
export const duration: Record<string, number> = px(raw.duration.tokens);

export type TextStyle = { fontSize: number; lineHeight: number; fontWeight: number };
/** Text styles by name across groups (Touch, Desktop, Numbers): type['headline']. */
export const type: Record<string, TextStyle> = Object.fromEntries(
  raw.type.groups.flatMap((g) =>
    g.styles.map((s) => [
      s.name,
      { fontSize: Number.parseFloat(s.fontSize), lineHeight: Number.parseFloat(s.lineHeight), fontWeight: s.fontWeight },
    ]),
  ),
);
export const fontFamily = 'Vazirmatn';

/** A colour that must exist; throws at startup instead of rendering a missing colour. */
export function color(theme: ThemeId, name: string): string {
  const v = colors[theme][name];
  if (!v) throw new Error(`unknown colour token ${name}`);
  return v;
}
