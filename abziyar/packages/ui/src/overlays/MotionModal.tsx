import { cloneElement, isValidElement, useEffect, useLayoutEffect, useRef, useState, type ReactElement, type ReactNode } from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { duration, easing } from '@abziyar/tokens/typed';
import { enterEase, exitEase, useReducedMotion } from '../theme/Motion';
import { useAz } from '../theme/ThemeProvider';

type Props = {
  visible: boolean;
  onClose?: () => void;
  sheet?: boolean;
  maxWidth?: number;
  /**
   * Unsaved input inside: a click outside or Escape gives the panel a small nudge instead of throwing the input
   * away. The panel's own cancel still closes it.
   */
  keepOpen?: boolean;
  children: ReactNode;
};

/** The OS presents phone sheets. Web keeps the portal and its focus trap alive until the exit finishes. */
export function MotionModal({ visible, onClose, sheet = false, maxWidth, keepOpen = false, children }: Props) {
  const { c } = useAz();
  const reduced = useReducedMotion();
  const wide = useWindowDimensions().width >= 840;
  const bottom = sheet && !wide;
  const web = Platform.OS === 'web';
  const slide = bottom && !reduced;
  const [presented, setPresented] = useState(false);
  const nudge = useRef(new Animated.Value(1)).current;
  // Every window with a way to close also closes from outside, like a web dialog; one holding input stays.
  const outside = () => {
    if (!onClose) return;
    if (!keepOpen) return onClose();
    if (reduced) return;
    Animated.sequence([
      Animated.timing(nudge, { toValue: 1.015, duration: duration.fast, easing: enterEase, useNativeDriver: false }),
      Animated.timing(nudge, { toValue: 1, duration: duration.base, easing: exitEase, useNativeDriver: false }),
    ]).start();
  };
  // Mahdi, 2026-12-09: a window never jumps when its content changes (a unit switch, a line that appears). While it is
  // open a centred window keeps the top edge it opened at and never shrinks, so new content only grows it downwards.
  const [frame, setFrame] = useState<{ top: number; height: number } | null>(null);
  const [area, setArea] = useState(0);
  useEffect(() => {
    if (!visible) setFrame(null);
  }, [visible]);
  const measure = (h: number) => {
    if (bottom || !area) return;
    setFrame((f) => (f ? (h > f.height ? { top: f.top, height: h } : f) : { top: Math.max(sheet ? 0 : 24, (area - h) / 2), height: h }));
  };
  const lastVisiblePanel = useRef<ReactNode>(null);
  useLayoutEffect(() => {
    if (visible) lastVisiblePanel.current = children;
  }, [visible, children]);

  // Web: the browser's compositor plays the slide and the fade (Web Animations on `translate` and `opacity`), so a
  // heavy panel never makes them stutter in Chrome (Mahdi 2026-12-09: «تلفات» and «عکس» came up with a lag). The
  // panel's own `transform` stays free for the nudge.
  const scrimNode = useRef<HTMLElement | null>(null);
  const panelNode = useRef<HTMLElement | null>(null);
  const played = useRef<boolean | null>(null);
  const play = (open: boolean) => {
    const scrim = scrimNode.current, panel = panelNode.current;
    if (!scrim || !panel || played.current === open) return;
    played.current = open;
    const timing: KeyframeAnimationOptions = {
      duration: sheet && !reduced ? duration.slow : duration.base,
      easing: 'cubic-bezier(' + (open ? easing.standard : easing.exit).join(',') + ')',
      fill: 'both',
    };
    const from = open ? 0 : 1;
    const moves = slide
      ? [{ translate: '0 ' + (open ? '100%' : '0') }, { translate: '0 ' + (open ? '0' : '100%') }]
      : [{ opacity: from }, { opacity: 1 - from }];
    for (const node of [scrim, panel]) node.getAnimations().forEach((a) => a.cancel());
    scrim.animate([{ opacity: from }, { opacity: 1 - from }], timing);
    const motion = panel.animate(moves, timing);
    if (!open)
      motion.onfinish = () => {
        lastVisiblePanel.current = null;
        played.current = null;
        setPresented(false);
      };
  };
  // Most forms close by being removed (`{open && <Form />}`), which would drop the sheet at once instead of sliding it
  // down (Mahdi 2026-12-09: «انصراف» did not take the sheet down). A still copy of the open window plays the exit.
  const exit = useRef(() => {});
  exit.current = () => {
    const scrim = scrimNode.current, panel = panelNode.current;
    if (!web || !visible || !scrim || !panel || played.current === false) return;
    let root: HTMLElement = scrim;
    while (root.parentElement && root.parentElement !== document.body) root = root.parentElement;
    if (!root.parentElement) return;
    const path = (node: HTMLElement) => {
      const steps: number[] = [];
      for (let n = node; n !== root; n = n.parentElement!) steps.unshift([...n.parentElement!.children].indexOf(n));
      return steps;
    };
    const at = (base: Element, steps: number[]) => steps.reduce<Element | undefined>((n, i) => n?.children[i], base) as HTMLElement | undefined;
    const scrimPath = path(scrim), panelPath = path(panel);
    const copy = root.cloneNode(true) as HTMLElement;
    copy.style.pointerEvents = 'none';
    copy.setAttribute('aria-hidden', 'true');
    copy.setAttribute('inert', '');
    copy.querySelectorAll('[data-testid],[id]').forEach((n) => { n.removeAttribute('data-testid'); n.removeAttribute('id'); });
    document.body.appendChild(copy);
    const timing: KeyframeAnimationOptions = {
      duration: sheet && !reduced ? duration.slow : duration.base,
      easing: 'cubic-bezier(' + easing.exit.join(',') + ')',
      fill: 'both',
    };
    at(copy, scrimPath)?.animate([{ opacity: 1 }, { opacity: 0 }], timing);
    const motion = at(copy, panelPath)?.animate(slide ? [{ translate: '0 0' }, { translate: '0 100%' }] : [{ opacity: 1 }, { opacity: 0 }], timing);
    if (motion) motion.onfinish = () => copy.remove();
    else copy.remove();
  };
  useLayoutEffect(() => () => exit.current(), []);
  const scrimRef = (node: unknown) => {
    scrimNode.current = (node as HTMLElement | null) ?? null;
    if (web && visible) play(true);
  };
  const panelRef = (node: unknown) => {
    panelNode.current = (node as HTMLElement | null) ?? null;
    if (web && visible) play(true);
  };
  useLayoutEffect(() => {
    if (!web) return;
    if (visible) {
      setPresented(true);
      play(true);
    } else if (lastVisiblePanel.current != null) play(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, web]);

  return (
    <Modal
      visible={visible || (web && presented)}
      transparent
      animationType={web ? 'none' : slide ? 'slide' : 'fade'}
      onRequestClose={outside}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        testID="az-modal-presentation"
        pointerEvents="auto"
        accessibilityElementsHidden={!visible}
        importantForAccessibility={visible ? 'auto' : 'no-hide-descendants'}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        onLayout={(e) => setArea(e.nativeEvent.layout.height)}
        style={{
          flex: 1,
          justifyContent: bottom ? 'flex-end' : frame ? 'flex-start' : 'center',
          alignItems: bottom ? 'stretch' : 'center',
          padding: sheet ? 0 : 24,
        }}
      >
        <Animated.View
          ref={web ? scrimRef : undefined}
          style={[StyleSheet.absoluteFill, { backgroundColor: c.scrim }]}
        >
          {onClose && (
            <Pressable
              disabled={!visible}
              accessibilityLabel="بستن"
              onPress={outside}
              style={[StyleSheet.absoluteFill, Platform.OS === 'web' && ({ cursor: 'default' } as object)]}
            />
          )}
        </Animated.View>
        <Animated.View
          ref={web ? panelRef : undefined}
          pointerEvents={visible ? 'auto' : 'none'}
          onLayout={(e) => measure(e.nativeEvent.layout.height)}
          style={{
            maxHeight: '100%',
            ...(frame ? { marginTop: frame.top - (sheet ? 0 : 24) } : {}),
            flexShrink: 1,
            ...(bottom ? {} : { width: '100%', maxWidth: maxWidth ?? (sheet ? 576 : wide ? 440 : 300) }),
            transform: [{ scale: nudge }],
          }}
        >
          {keepHeight(visible ? children : lastVisiblePanel.current, frame ? Math.min(frame.height, area - frame.top - (sheet ? 0 : 24)) : 0)}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/** The window's own panel (its one child) keeps the tallest height it had since it opened. */
function keepHeight(panel: ReactNode, minHeight: number) {
  if (!minHeight || !isValidElement(panel)) return panel;
  const el = panel as ReactElement<{ style?: unknown }>;
  return cloneElement(el, { style: [el.props.style, { minHeight }] });
}
