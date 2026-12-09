import { SegmentedControl } from '@expo/ui/community/segmented-control';

/** iOS: Apple's own segmented control (SwiftUI Picker, segmented style), so it looks and moves like the system one. */
export function NativeSegmented({ labels, index, onIndex, night }: { labels: string[]; index: number; onIndex: (i: number) => void; night: boolean }) {
  return (
    <SegmentedControl
      values={labels}
      selectedIndex={index}
      onChange={(e) => onIndex(e.nativeEvent.selectedSegmentIndex)}
      appearance={night ? 'dark' : 'light'}
    />
  );
}
export const hasNativeSegmented = true;
