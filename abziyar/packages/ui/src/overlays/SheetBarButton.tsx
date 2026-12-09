/** Only iOS draws the system sheet toolbar buttons; elsewhere the sheet keeps its drawn header buttons. */
export function SheetBarButton(_: {
  label: string; symbol?: string; title?: string; strong?: boolean; disabled?: boolean; onPress?: () => void; night: boolean; accent: string;
}) {
  return null;
}
export const hasSheetBarButton = false;
