/** Only iOS has the system stepper (NativeStepper.ios); elsewhere the drawn one stays. */
export function NativeStepper(_: { value: number; onChange: (v: number) => void; min: number; max: number; step: number; label: string; night: boolean }) {
  return null;
}
export const hasNativeStepper = false;
