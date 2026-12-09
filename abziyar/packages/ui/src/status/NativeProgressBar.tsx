/** Only iOS has the system progress bar (NativeProgressBar.ios); elsewhere the drawn 6 bar stays. */
export function NativeProgressBar(_: { value: number; color: string; night: boolean }) {
  return null;
}
export const hasNativeProgressBar = false;
