import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { duration } from '@abziyar/tokens/typed';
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
  const progress = useRef(new Animated.Value(0)).current;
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
  const lastVisiblePanel = useRef<ReactNode>(null);
  useLayoutEffect(() => {
    if (visible) lastVisiblePanel.current = children;
  }, [visible, children]);

  useLayoutEffect(() => {
    if (!web || (!visible && lastVisiblePanel.current == null)) return;
    if (visible) setPresented(true);
    const animation = Animated.timing(progress, {
      toValue: visible ? 1 : 0,
      duration: sheet && !reduced ? duration.slow : duration.base,
      easing: visible ? enterEase : exitEase,
      useNativeDriver: false,
    });
    animation.start(({ finished }) => {
      if (finished && !visible) {
        lastVisiblePanel.current = null;
        setPresented(false);
      }
    });
    return () => animation.stop();
  }, [progress, reduced, sheet, visible, web]);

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
        style={{
          flex: 1,
          justifyContent: bottom ? 'flex-end' : 'center',
          alignItems: bottom ? 'stretch' : 'center',
          padding: sheet ? 0 : 24,
        }}
      >
        <Animated.View
          style={[StyleSheet.absoluteFill, { backgroundColor: c.scrim, opacity: web ? progress : 1 }]}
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
          pointerEvents={visible ? 'auto' : 'none'}
          style={{
            maxHeight: '100%',
            flexShrink: 1,
            ...(bottom ? {} : { width: '100%', maxWidth: maxWidth ?? (sheet ? 576 : wide ? 440 : 300) }),
            opacity: web && !slide ? progress : 1,
            transform:
              web && slide
                ? [
                    {
                      translateY: progress.interpolate({ inputRange: [0, 1], outputRange: ['100%', '0%'] }),
                    },
                  ]
                : [{ scale: nudge }],
          }}
        >
          {visible ? children : lastVisiblePanel.current}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
