import { Host, ProgressView } from '@expo/ui/swift-ui';
import { progressViewStyle, tint } from '@expo/ui/swift-ui/modifiers';

/** iOS: Apple's own linear progress bar (SwiftUI ProgressView, the UIProgressView track), filling from the right. */
export function NativeProgressBar({ value, color, night }: { value: number; color: string; night: boolean }) {
  return (
    <Host matchContents={{ vertical: true }} style={{ width: '100%' }} colorScheme={night ? 'dark' : 'light'} layoutDirection="rightToLeft">
      <ProgressView value={value} modifiers={[progressViewStyle('linear'), tint(color)]} />
    </Host>
  );
}
export const hasNativeProgressBar = true;
