import { useReducedMotion } from '@abziyar/ui';
import type { ReactNode } from 'react';
import { Modal, Platform } from 'react-native';
import { RouteTransition } from './route-transition';

export function FormPageModal({ visible, screen, onClose, children }: {
  visible: boolean; screen: string; onClose: () => void; children: ReactNode;
}) {
  const reduced = useReducedMotion();
  return <Modal visible={visible} animationType={Platform.OS === 'web' ? 'none' : reduced ? 'fade' : 'slide'} onRequestClose={onClose}>
    <RouteTransition focused={visible} screen={screen}>{children}</RouteTransition>
  </Modal>;
}
