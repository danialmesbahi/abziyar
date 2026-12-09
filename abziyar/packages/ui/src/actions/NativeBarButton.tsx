/** Only iOS has the system bar button (NativeBarButton.ios); elsewhere the drawn glass button stays. */
export function NativeBarButton(_: { label: string; symbol?: string; title?: string; strong?: boolean; disabled?: boolean; onPress?: () => void; night: boolean; accent: string }) {
  return null;
}
export const hasNativeBarButton = false;
