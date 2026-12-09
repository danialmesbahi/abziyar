import { Button, Host } from '@expo/ui/swift-ui';
import { buttonBorderShape, buttonStyle, controlSize, disabled as off, font, labelStyle, tint } from '@expo/ui/swift-ui/modifiers';
import type { SFSymbol } from 'sf-symbols-typescript';

/** iOS 26 sheet toolbar button (SwiftUI `.glass`): the xmark circle to close, or a prominent capsule to confirm. */
export function SheetBarButton({ label, symbol, title, strong, disabled, onPress, night, accent }: {
  label: string; symbol?: string; title?: string; strong?: boolean; disabled?: boolean; onPress?: () => void; night: boolean; accent: string;
}) {
  return (
    <Host matchContents colorScheme={night ? 'dark' : 'light'} layoutDirection="rightToLeft">
      <Button
        label={title ?? label}
        systemImage={title ? undefined : (symbol as SFSymbol)}
        onPress={onPress}
        modifiers={[
          buttonStyle(strong ? 'glassProminent' : 'glass'),
          buttonBorderShape(title ? 'capsule' : 'circle'),
          controlSize('large'),
          labelStyle(title ? 'titleOnly' : 'iconOnly'),
          ...(title ? [font({ family: 'Vazirmatn_500Medium', size: 17 })] : []),
          ...(strong ? [tint(accent)] : []),
          off(!!disabled),
        ]}
      />
    </Host>
  );
}
export const hasSheetBarButton = true;
