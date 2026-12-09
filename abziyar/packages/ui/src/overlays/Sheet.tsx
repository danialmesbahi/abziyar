import { useRef, type ReactNode } from 'react';
import { Platform, ScrollView, useWindowDimensions, View, type GestureResponderEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { radius } from '@abziyar/tokens/typed';
import { SheetPresenter } from './SheetPresenter';
import { useReducedMotion } from '../theme/Motion';
import { useAz } from '../theme/ThemeProvider';
import { Glass } from '../primitives/Glass';
import { AzText } from '../primitives/AzText';
import { PressFeedback } from '../actions/PressFeedback';
import { InsideSurface } from '../surfaces/nesting';
import { hasSheetBarButton, SheetBarButton } from './SheetBarButton';

export interface SheetProps {
  visible: boolean;
  /** Reference board height, capped at the space available above the keyboard. */
  height?: number;
  onClose: () => void;
  title: string;
  /** Second line under the title, e.g. «استخر ۵، دور صبح». */
  subtitle?: string;
  /** Glass capsule at the start of the header (final UI hf-gbtn). Default «لغو». Pass null to hide. */
  cancelLabel?: string | null;
  /** Optional strong capsule at the end of the header («تمام»). Prefer a full-width primary button in the body. */
  doneLabel?: string;
  onDone?: () => void;
  doneDisabled?: boolean;
  /** Grey footnote under the body. */
  footnote?: string;
  /** Unsaved input: a tap outside nudges the sheet instead of closing it (MotionModal). */
  keepOpen?: boolean;
  children: ReactNode;
}

/**
 * Floating bottom sheet on thick Liquid Glass: 8 from the screen edges, radius 40 (concentric with the phone),
 * grab handle, centered title with an optional second line. Content inside keeps solid surfaces.
 */
export function Sheet({ visible, onClose, keepOpen, ...panel }: SheetProps) {
  return (
    <SheetPresenter visible={visible} onClose={onClose} keepOpen={keepOpen} height={panel.height}>
      <SheetPanel onClose={onClose} {...panel} />
    </SheetPresenter>
  );
}

/** The sheet itself without the modal, for custom presentation and previews. */
export function SheetPanel({
  onClose,
  height,
  title,
  subtitle,
  cancelLabel = 'لغو',
  doneLabel,
  onDone,
  doneDisabled,
  footnote,
  children,
}: Omit<SheetProps, 'visible'>) {
  const { c, isNight } = useAz();
  const insets = useSafeAreaInsets();
  const size = useWindowDimensions();
  const reduced = useReducedMotion();
  const fadingSheet = Platform.OS === 'ios' && size.width < 840 && reduced;
  const nativeHandle = Platform.OS !== 'web' && size.width < 840 && !fadingSheet;
  // iPhone: Apple's own sheet (UISheetPresentationController) draws the Liquid Glass, the grabber and the
  // corners, so the panel is only the content, with the system glass xmark and confirm buttons of iOS 26.
  const system = Platform.OS === 'ios' && nativeHandle && hasSheetBarButton;
  // Mahdi, 2026-12-09: the grab line belongs only on a bottom sheet that can be swiped down. A centered dialog
  // (840 and wider) has none; the web's phone sheet gets the swipe so its line is true.
  const centered = size.width >= 840;
  const swipe = fadingSheet || (Platform.OS === 'web' && !centered);
  const touchOrigin = useRef<{ x: number; y: number } | null>(null);
  const dragHeader = swipe ? {
    onStartShouldSetResponder: () => true,
    onResponderTerminationRequest: () => false,
    onResponderGrant: ({ nativeEvent }: GestureResponderEvent) => {
      touchOrigin.current = { x: nativeEvent.pageX, y: nativeEvent.pageY };
    },
    onResponderMove: ({ nativeEvent }: GestureResponderEvent) => {
      const start = touchOrigin.current;
      if (!start) return;
      const down = nativeEvent.pageY - start.y;
      if (down >= 44 && down > Math.abs(nativeEvent.pageX - start.x)) {
        touchOrigin.current = null;
        onClose();
      }
    },
    onResponderRelease: () => { touchOrigin.current = null; },
    onResponderTerminate: () => { touchOrigin.current = null; },
  } : undefined;
  const available = Math.max(0, size.height - insets.top - 16);
  return (
    <View onAccessibilityEscape={onClose} style={system ? { flexShrink: 1, maxHeight: available } : { marginHorizontal: 8, marginBottom: 8, flexShrink: 1, maxHeight: available }}>
      <Frame system={system} height={height}>
        {system || centered ? null : <View
          {...dragHeader}
          style={{
            width: 36,
            height: 5,
            borderRadius: 3,
            backgroundColor: nativeHandle ? 'transparent' : c.fill2,
            alignSelf: 'center',
            marginTop: 7,
          }}
        />}
        <View
          style={{
            minHeight: 60,
            marginTop: system || centered ? 12 : 0,
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 4,
            paddingHorizontal: 14,
            gap: 8,
          }}
        >
          <View style={{ flex: 1, flexBasis: 0, alignItems: 'flex-start' }}>
            {cancelLabel ? (system ? (
              <SheetBarButton label={cancelLabel} symbol="xmark" onPress={onClose} night={isNight} accent={c.primary} />
            ) : <SheetAction label={cancelLabel} onPress={onClose} />) : null}
          </View>
          <View {...dragHeader} testID={swipe ? 'az-sheet-dismiss-drag' : undefined}
            style={{ flexShrink: 1, alignItems: 'center', minHeight: swipe ? 44 : undefined, justifyContent: 'center' }} accessibilityRole="header">
            <AzText variant="headline" align="center">
              {title}
            </AzText>
            {subtitle ? (
              <AzText
                variant="footnote"
                color="text2"
                align="center"
                style={{ lineHeight: 18, marginTop: 1 }}
              >
                {subtitle}
              </AzText>
            ) : null}
          </View>
          <View style={{ flex: 1, flexBasis: 0, alignItems: 'flex-end' }}>
            {doneLabel ? (system ? (
              <SheetBarButton label={doneLabel} title={doneLabel} strong disabled={doneDisabled} onPress={onDone} night={isNight} accent={c.primary} />
            ) : <SheetAction label={doneLabel} strong disabled={doneDisabled} onPress={onDone} />) : null}
          </View>
        </View>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          style={{ flexGrow: height == null ? 0 : 1, flexShrink: 1 }}
          contentContainerStyle={{
            // A fixed-height sheet lets a `flexGrow` spacer pin its action to the bottom (board `.sh-body > .grow`).
            flexGrow: height == null ? 0 : 1,
            gap: 16,
            paddingHorizontal: 16,
            paddingBottom: 30 + Math.max(0, insets.bottom - 34),
          }}
        >
          <InsideSurface.Provider value="sheet">{children}</InsideSurface.Provider>
          {footnote ? (
            <AzText
              variant="footnote"
              color="text2"
              // Board `.sh-body > .t-foot`: full body width, the body's 16 gap, 20 line height.
              style={{ lineHeight: 20 }}
            >
              {footnote}
            </AzText>
          ) : null}
        </ScrollView>
      </Frame>
    </View>
  );
}

function Frame({ system, height, children }: { system: boolean; height?: number; children: ReactNode }) {
  const { c, shadow, isNight } = useAz();
  // Mahdi, 2026-12-09 (Apple style): an iOS form sheet is the grouped background, its lists sit on it as white groups
  // by day; at night the sheet is the card colour and its groups one step lighter (ListGroup).
  const fill = isNight ? c.surface : c.bg;
  if (system) return <View style={{ flexShrink: 1, height, maxHeight: '100%' }}>{children}</View>;
  // Web: the fill is solid, so the live-page bend under it is never seen, yet Chrome redrew it on every frame of the
  // slide and the sheet came up with a lag (Mahdi 2026-12-09). The same edge, corners and lift, drawn plainly.
  if (Platform.OS === 'web')
    return (
      <View style={{ flexShrink: 1, height, maxHeight: '100%', borderRadius: radius['2xl'], backgroundColor: fill, boxShadow: shadow['3'] }}>
        <View style={{ flexShrink: 1, height: height == null ? undefined : '100%', overflow: 'hidden', borderRadius: radius['2xl'] }}>{children}</View>
      </View>
    );
  // A sheet holds a form: the page behind must not read through it (Mahdi, 2026-12-09). The glass keeps its edge,
  // rim and lift, but the fill is the solid content surface.
  return (
    <Glass
      radius={radius['2xl']}
      material="thick"
      fill={fill}
      style={{ flexShrink: 1, height, maxHeight: '100%' }}
      contentStyle={{ flexShrink: 1, height: height == null ? undefined : '100%', overflow: 'hidden' }}
    >
      {children}
    </Glass>
  );
}

/** Grey note between sheet blocks, e.g. under the choice group and above the button (final UI sh-foot). */
export function SheetNote({ children }: { children: string }) {
  return (
    <AzText
      variant="footnote"
      color="text2"
      // Board `.sh-foot`: inset 16, pulled up 8 under the group, 13 before the action.
      style={{ paddingHorizontal: 16, marginTop: -8, marginBottom: 13, lineHeight: 19 }}
    >
      {children}
    </AzText>
  );
}

function SheetAction({
  label,
  strong,
  disabled,
  onPress,
}: {
  label: string;
  strong?: boolean;
  disabled?: boolean;
  onPress?: () => void;
}) {
  const { c } = useAz();
<<<<<<< /private/tmp/claude-501/s/492932631628/scratchpad/m.w
  // Web (Mahdi, 2026-12-09): the sheet's «انصراف»/«ثبت» are the app's ordinary buttons there; the glass capsule is for the phone app only.
  if (Platform.OS === 'web')
    // Wrapped, so the bar's own column places it at its edge (the Button's own alignSelf put «ثبت» against the title).
    return <View><Button label={label} kind={strong ? 'primary' : 'secondary'} size="sm" disabled={disabled} onPress={onPress} /></View>;
=======
>>>>>>> /private/tmp/claude-501/s/492932631628/scratchpad/m.o
  const text = (
    <AzText
      variant="headline"
      weight={strong ? 600 : 500}
      style={{ color: disabled ? c.textDisabled : strong ? c.onPrimary : c.text }}
    >
      {label}
    </AzText>
  );
  const box = { height: 44, minWidth: 44, paddingHorizontal: 14, justifyContent: 'center', alignItems: 'center' } as const;
  // Board `.sh-head .hf-gbtn`: cancel is the same white glass capsule as the top-bar buttons; confirm is solid primary.
  return (
    <PressFeedback accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={onPress}>
      {strong ? (
        <View style={[box, { borderRadius: radius.pill, backgroundColor: c.primary }]}>{text}</View>
      ) : (
        <Glass radius={radius.pill}>
          <View style={box}>{text}</View>
        </Glass>
      )}
    </PressFeedback>
  );
}
