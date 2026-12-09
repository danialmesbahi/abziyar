import { Host, Stepper } from '@expo/ui/swift-ui';
import { labelsHidden } from '@expo/ui/swift-ui/modifiers';

/** iOS: Apple's own − | + stepper (SwiftUI Stepper, the UIStepper capsule); the value sits beside it as text. */
export function NativeStepper({ value, onChange, min, max, step, label, night }: {
  value: number; onChange: (v: number) => void; min: number; max: number; step: number; label: string; night: boolean;
}) {
  return (
    <Host matchContents colorScheme={night ? 'dark' : 'light'} layoutDirection="rightToLeft">
      <Stepper label={label} value={value} step={step} min={min} max={Number.isFinite(max) ? max : undefined}
        onValueChange={onChange} modifiers={[labelsHidden()]} />
    </Host>
  );
}
export const hasNativeStepper = true;
