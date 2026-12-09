import { Children, createContext, Fragment, isValidElement, useContext, useState, type ReactNode } from 'react';
import { Animated, Pressable, View } from 'react-native';
import { clear, PressFeedback } from '../actions/PressFeedback';
import { CaretLeftIcon, CheckIcon } from '../icons/named';
import { radius } from '@abziyar/tokens/typed';
import { useAz } from '../theme/ThemeProvider';
import { usePop } from '../primitives/Reveal';
import { AzText } from '../primitives/AzText';
import type { AzIcon } from '../primitives/icon';
import { useInsideSurface } from './nesting';
import { TaskMark } from '../icons/TaskMark';

/** Grey heading above a group: 13 semibold, with an optional link at the end («همه»). Like final UI .p-sect it sits 8 above its group inside a 16 gap. */
export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingHorizontal: 16, marginBottom: -8 }}>
      <AzText variant="footnote" weight={600} color="text3" accessibilityRole="header">{title}</AzText>
      {action ? (
        <Pressable onPress={onAction} accessibilityRole="button" hitSlop={12}>
          <AzText variant="footnote" weight={500} color="accentText">{action}</AzText>
        </Pressable>
      ) : null}
    </View>
  );
}

/** Grey note under a group. */
export function GroupFooter({ children }: { children: string }) {
  return <AzText variant="footnote" color="text2" style={{ paddingHorizontal: 16, marginTop: -4 }}>{children}</AzText>;
}

/**
 * iOS inset grouped list: white, radius 22, rows separated by a hairline from 16 at the start.
 * Inside a card or sheet it drops its own surface.
 */
/**
 * The row of a group under the pointer or finger. iOS hides the separators on both sides of a highlighted row, so its
 * fill never shows a stub past the divider's inset (Mahdi, 2026-12-09: «اینجاشو ببین اضافیه»).
 */
const GroupHot = createContext<{ index: number; set: (i: number | null) => void } | null>(null);

export function ListGroup({ children }: { children: ReactNode }) {
  const { c, shadow, isNight } = useAz();
  const [hot, setHot] = useState<number | null>(null);
  const inside = useInsideSurface();
  const rows = Children.toArray(children).filter(isValidElement);
  return (
    <View
      style={{
        // Mahdi, 2026-12-09: in a sheet the group stands out from the sheet the iOS way (white on the grouped grey by
        // day, one step lighter at night), so its rows, dividers and hover fill have a visible edge.
        backgroundColor: inside === 'card' ? 'transparent' : inside === 'sheet' && isNight ? c.tile : c.surface,
        borderRadius: inside === 'card' ? 0 : radius.card,
        overflow: 'hidden',
        boxShadow: inside === 'none' ? shadow['1'] : undefined,
      }}
    >
      {rows.map((r, i) => (
        <Fragment key={r.key ?? i}>
          {i > 0 ? <View style={{ height: 1, marginBottom: -1, zIndex: 1, pointerEvents: 'none', backgroundColor: hot === i || hot === i - 1 ? 'transparent' : c.border, marginStart: 16 }} /> : null}
          <GroupHot.Provider value={{ index: i, set: setHot }}>{r}</GroupHot.Provider>
        </Fragment>
      ))}
    </View>
  );
}

export interface ListRowProps {
  title: string;
  /** Second line, 13 grey. Keep it short; numbers belong in tiles, not in cluttered sub lines. */
  subtitle?: string;
  /** Value at the end, 15 grey: «کارشناس مزرعه». */
  value?: string;
  /** Leading glyph, accent-text, no disc behind it. */
  icon?: AzIcon;
  /** Any leading element instead of an icon (sync status, multi-select circle, avatar). */
  lead?: ReactNode;
  /** Element after the title, e.g. a StatusPill. */
  titleEnd?: ReactNode;
  /** Element at the very end before the chevron (a Switch). */
  end?: ReactNode;
  onPress?: () => void;
  /** Shows the chevron of a navigating row (default when onPress is set and there is no check/end). */
  chevron?: boolean;
  /** Single choice: iOS trailing checkmark instead of radio circles. */
  checked?: boolean;
  /** Task row (final UI «امروز» lists): the «خط آب» mark, a pond with «+» while open and a green pond with a tick when done. */
  done?: boolean;
  /** Pale selected background (only for selected rows and table cells; never pastel elsewhere). */
  selected?: boolean;
  strong?: boolean;
  destructive?: boolean;
  disabled?: boolean;
  accessibilityHint?: string;
}

export function ListRow({ title, subtitle, value, icon: Icon, lead, titleEnd, end, onPress, chevron, checked, done, selected, strong, destructive, disabled, accessibilityHint }: ListRowProps) {
  const { c } = useAz();
  const showChevron = chevron ?? (!!onPress && checked === undefined && !end);
  const group = useContext(GroupHot);
  const [over, setOver] = useState(false);
  const hotOn = () => group?.set(group.index);
  const hotOff = () => group?.set(null);
  const body = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 46, paddingVertical: 10, paddingHorizontal: 16, backgroundColor: !onPress && selected ? c.accentSoft : undefined }}>
      {/* Rows of a task list always keep the mark's place, so ticking one never moves its text (Mahdi, 2026-12-09). */}
      {done !== undefined ? <View style={{ minWidth: 30, alignItems: 'center' }}><DoneMark done={done} /></View> : null}
      {lead ?? (Icon ? <View style={{ minWidth: 30, alignItems: 'center' }}><Icon size={22} color={disabled ? c.textDisabled : c.accentText} /></View> : null)}
      <View style={{ flex: 1, minWidth: 0, gap: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <AzText variant="row" weight={strong ? 600 : 400} color={disabled ? 'textDisabled' : destructive ? 'crit' : 'text'}>{title}</AzText>
          {titleEnd}
        </View>
        {subtitle ? <AzText variant="footnote" color={disabled ? 'textDisabled' : 'text2'}>{subtitle}</AzText> : null}
      </View>
      {/* A long value wraps onto a second line inside its half of the row instead of ending in «…» (Mahdi 2026-12-09). */}
      {value ? <AzText variant="subhead" color={disabled ? 'textDisabled' : 'text2'} style={{ flexShrink: 1, maxWidth: '50%' }}>{value}</AzText> : null}
      {end}
      {checked !== undefined ? <View style={{ width: 22, alignItems: 'center' }}>{checked ? <CheckIcon size={22} color={c.accentText} weight="bold" /> : null}</View> : null}
      {showChevron ? <CaretLeftIcon size={16} color={c.text3} weight="regular" /> : null}
    </View>
  );
  if (!onPress) return body;
  // The row's grey highlight fades in on press (and on hover with a pointer) instead of blinking.
  return (
    <PressFeedback
      scale={1}
      style={({ pressed }) => ({ backgroundColor: pressed ? c.fill2 : selected ? c.accentSoft : clear(c.fill2) })}
      onPress={onPress}
      onPressIn={hotOn}
      onPressOut={() => (over ? hotOn() : hotOff())}
      onHoverIn={() => { setOver(true); hotOn(); }}
      onHoverOut={() => { setOver(false); hotOff(); }}
      disabled={disabled}
      accessibilityRole={checked !== undefined ? 'radio' : 'button'}
      accessibilityState={{ checked: checked === undefined ? undefined : checked, disabled: !!disabled, selected: !!selected }}
      accessibilityHint={accessibilityHint}
    >
      {body}
    </PressFeedback>
  );
}

/** iOS multi-select circle (Reminders / Mail edit): hairline ring, filled primary with a white tick when on. */
export function SelectCircle({ on }: { on: boolean }) {
  const { c } = useAz();
  return (
    <View style={{ width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? c.primary : 'transparent', boxShadow: on ? undefined : `inset 0 0 0 1.5px ${c.controlLine}` }}>
      {on ? <CheckIcon size={15} color={c.onPrimary} weight="bold" /> : null}
    </View>
  );
}

/** Single-choice list with trailing checkmarks. */
export function ChoiceList<K extends string>({ options, value, onChange }: { options: { key: K; label: string; subtitle?: string; disabled?: boolean }[]; value: K | null; onChange: (k: K) => void }) {
  return (
    <ListGroup>
      {options.map((o) => (
        <ListRow key={o.key} title={o.label} subtitle={o.subtitle} disabled={o.disabled} checked={o.key === value} onPress={() => onChange(o.key)} />
      ))}
    </ListGroup>
  );
}

/** Multiple choice with leading circles. */
export function MultiChoiceList<K extends string>({ options, value, onChange }: { options: { key: K; label: string; subtitle?: string; disabled?: boolean }[]; value: K[]; onChange: (v: K[]) => void }) {
  return (
    <ListGroup>
      {options.map((o) => {
        const on = value.includes(o.key);
        return (
          <ListRow
            key={o.key}
            title={o.label}
            subtitle={o.subtitle}
            disabled={o.disabled}
            lead={<SelectCircle on={on} />}
            chevron={false}
            onPress={() => onChange(on ? value.filter((k) => k !== o.key) : [...value, o.key])}
          />
        );
      })}
    </ListGroup>
  );
}

/**
 * Status of a task row, never a control (Mahdi, 2026-12-09: an empty ring looked like something to tap, and the blue
 * tick with a grey dot looked plain). The «خط آب» mark: a pond with «+» while open, the same pond green with a tick
 * when done (TaskMark). Both sit in the same 24 box, so ticking a row never moves its text.
 */
function DoneMark({ done }: { done: boolean }) {
  const pop = usePop(done, 1.12);
  return (
    <View accessibilityElementsHidden importantForAccessibility="no" style={{ width: 24, height: 24, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={done ? pop : undefined}>
        <TaskMark done={done} />
      </Animated.View>
    </View>
  );
}
