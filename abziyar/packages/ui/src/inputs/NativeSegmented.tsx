/** Web and Android draw the segmented control themselves (SegmentedControl.tsx); only iOS has a native one. */
export function NativeSegmented(_: { labels: string[]; index: number; onIndex: (i: number) => void; night: boolean }) {
  return null;
}
export const hasNativeSegmented = false;
