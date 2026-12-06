import type { ReactElement } from 'react';
import { MotionModal } from './MotionModal';

export type SheetPresenterProps = {
  visible: boolean;
  height?: number;
  onClose: () => void;
  keepOpen?: boolean;
  children: ReactElement;
};

export function SheetPresenter({ visible, onClose, keepOpen, children }: SheetPresenterProps) {
  return <MotionModal visible={visible} onClose={onClose} keepOpen={keepOpen} sheet>{children}</MotionModal>;
}
