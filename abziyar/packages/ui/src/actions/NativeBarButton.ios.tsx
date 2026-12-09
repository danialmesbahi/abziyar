import { Button, Host } from '@expo/ui/swift-ui';
import { buttonBorderShape, buttonStyle, controlSize, disabled as off, font, labelStyle, tint } from '@expo/ui/swift-ui/modifiers';
import type { SFSymbol } from 'sf-symbols-typescript';

/**
 * iOS: the system bar button of iOS 26 (SwiftUI Button, `.glass` style): a Liquid Glass circle for an SF Symbol
 * (back is `chevron.forward`, toward where you came from in RTL) or a glass capsule for a word. It lenses and
 * bounces under the finger like the buttons in Apple's own navigation bars.
 */
export function NativeBarButton({ label, symbol, title, strong, disabled, onPress, night, accent }: {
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
export const hasNativeBarButton = true;
