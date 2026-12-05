import type { ReactElement } from 'react';
import { MotionModal } from './MotionModal';

export type SheetPresenterProps = {
  visible: boolean;
  height?: number;
  onClose: () => void;
  children: ReactElement;
};

export function SheetPresenter({ visible, onClose, children }: SheetPresenterProps) {
  return <MotionModal visible={visible} onClose={onClose} sheet>{children}</MotionModal>;
}
