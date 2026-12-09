import { BottomSheet, RNHostView } from '@expo/ui';
import { interactiveDismissDisabled } from '@expo/ui/swift-ui/modifiers';
import { Platform, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useReducedMotion } from '../theme/Motion';
import { MotionModal } from './MotionModal';
import type { SheetPresenterProps } from './SheetPresenter';

export function SheetPresenter({ visible, onClose, height, keepOpen, children }: SheetPresenterProps) {
  const size = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  // SwiftUI sheets still travel vertically with Reduce Motion alone (iOS 27).
  if (size.width < 840 && Platform.OS === 'ios' && reduced) {
    return (
      <MotionModal visible={visible} onClose={onClose} keepOpen={keepOpen} sheet>
        {children}
      </MotionModal>
    );
  }
  if (size.width >= 840) {
    return <MotionModal visible={visible} onClose={onClose} keepOpen={keepOpen} sheet>{children}</MotionModal>;
  }
  const detent = height == null ? undefined : Math.max(1, Math.min(height, size.height - insets.top - insets.bottom - 16));
  return <BottomSheet isPresented={visible} onDismiss={onClose} showDragIndicator contentPadding={0}
    containerColor={Platform.OS === 'ios' ? undefined : 'transparent'}
    // iOS: unsaved input keeps the sheet up against a swipe, as UIKit does; the xmark still closes it.
    modifiers={Platform.OS === 'ios' && keepOpen ? [interactiveDismissDisabled(true)] : undefined}
    snapPoints={Platform.OS === 'ios' && detent != null ? [{ height: detent }] : undefined}
    testID="az-native-sheet">
    <RNHostView matchContents={{ vertical: true }}>{children}</RNHostView>
  </BottomSheet>;
}
