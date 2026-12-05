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
  children: ReactNode;
};

/** The OS presents phone sheets. Web keeps the portal and its focus trap alive until the exit finishes. */
export function MotionModal({ visible, onClose, sheet = false, maxWidth, children }: Props) {
  const { c } = useAz();
  const reduced = useReducedMotion();
  const wide = useWindowDimensions().width >= 840;
  const bottom = sheet && !wide;
  const web = Platform.OS === 'web';
  const slide = bottom && !reduced;
  const progress = useRef(new Animated.Value(0)).current;
  const [presented, setPresented] = useState(false);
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
      onRequestClose={onClose}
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
          {sheet && (
            <Pressable disabled={!visible} accessibilityLabel="بستن" onPress={onClose} style={StyleSheet.absoluteFill} />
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
                : undefined,
          }}
        >
          {visible ? children : lastVisiblePanel.current}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
