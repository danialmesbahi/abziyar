import { isValidElement, useRef, type ComponentProps, type ReactNode } from 'react';
import { View, type ViewProps } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Tabs } from 'react-native-screens';
import { useAz } from '../theme/ThemeProvider';
import { TabBar } from '../navigation/TabBar';

export type GlassSceneProps = { children: ReactNode; overlay?: ReactNode };

/**
 * On iOS the phone tab bar is the system UITabBar (iOS 26 Liquid Glass), not our drawn copy: the overlay's
 * TabBar props (items, value, onChange) drive it and the page sits in the selected tab. Any other overlay
 * floats over the page as on the other platforms.
 */
export function GlassScene({ children, overlay }: GlassSceneProps) {
  if (isValidElement(overlay) && overlay.type === TabBar) {
    const props = overlay.props as ComponentProps<typeof TabBar<string>>;
    if (!props.rail) return <NativeTabs {...props}>{children}</NativeTabs>;
  }
  return (
    <View style={{ flex: 1 }}>
      {children}
      {overlay}
    </View>
  );
}

function NativeTabs({ items, value, onChange, children }: ComponentProps<typeof TabBar<string>> & { children: ReactNode }) {
  const { c, isNight } = useAz();
  // Provenance of the last selection the native side reported; native rejects requests built on an older one.
  const provenance = useRef(0);
  return (
    <Tabs.Host
      navStateRequest={{ selectedScreenKey: value, baseProvenance: provenance.current }}
      direction="rtl"
      colorScheme={isNight ? 'dark' : 'light'}
      nativeContainerStyle={{ backgroundColor: c.bg }}
      ios={{ tabBarTintColor: c.accentText, tabBarControllerMode: 'tabBar', tabBarMinimizeBehavior: 'never' }}
      onTabSelected={({ nativeEvent: e }) => {
        provenance.current = e.provenance;
        if (e.selectedScreenKey !== value) onChange(e.selectedScreenKey);
      }}
    >
      {items.map((item) => (
        <Tabs.Screen
          key={item.key}
          screenKey={item.key}
          title={item.label}
          badgeValue={item.badge ? String(item.badge) : undefined}
          preventNativeSelection={item.disabled}
          tabBarItemAccessibilityLabel={item.badge ? `${item.label}، ${item.badge} هشدار` : item.label}
          style={{ backgroundColor: c.bg }}
          ios={{
            icon: { type: 'sfSymbol', name: item.sf ?? 'circle' },
            selectedIcon: { type: 'sfSymbol', name: item.sfSelected ?? item.sf ?? 'circle.fill' },
            // No item appearance: UIKit's own label font, size and icon-to-label spacing (HIG tab bars).
            // Our Screen already leaves room for the bar (TAB_BAR_SPACE); do not let UIKit add its own inset too.
            overrideScrollViewContentInsetAdjustmentBehavior: false,
          }}
        >
          {item.key === value ? <SafeAreaProvider>{children}</SafeAreaProvider> : null}
        </Tabs.Screen>
      ))}
    </Tabs.Host>
  );
}

export function GlassSurface(props: ViewProps) {
  return <View {...props} />;
}
