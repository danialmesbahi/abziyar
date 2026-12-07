import { AzText, GlassScene, Screen, TAB_BAR_SPACE, useAz } from '@abziyar/ui';
import { InfoIcon } from 'phosphor-react-native';
import { createContext, useContext, type ReactNode } from 'react';
import { View } from 'react-native';

/** What the consultant's shell decides once: the desktop menu, the tablet rail, or the phone's tab bar. */
export const Frame = createContext<{ wide: boolean; rail: boolean; bar: ReactNode }>({ wide: false, rail: false, bar: null });
export const useFrame = () => useContext(Frame);

/** One page of the consultant: the tab bar under it on the phone unless `tabs` is false (a pushed page). */
export function Page({ children, footer, tabs = true }: { children: ReactNode; footer?: ReactNode; tabs?: boolean }) {
  const { wide, rail, bar } = useFrame();
  const phoneBar = !wide && !rail && tabs;
  return (
    <GlassScene overlay={phoneBar && bar}>
      <Screen
        maxWidth={wide ? undefined : 560}
        footer={footer}
        bottomSpace={phoneBar ? TAB_BAR_SPACE + 16 : 16}
        contentStyle={{ paddingHorizontal: wide ? 32 : 16, paddingTop: wide ? 26 : 8 }}
      >
        {children}
      </Screen>
    </GlassScene>
  );
}

/** The desktop page head: title, the grey line under it, and actions at the far end. */
export function DeskHead({ title, sub, end }: { title: string; sub?: string; end?: ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 16 }}>
      <View style={{ gap: 4, flex: 1 }}>
        <AzText variant="dTitle1" accessibilityRole="header">{title}</AzText>
        {sub ? <AzText variant="subhead" color="text2">{sub}</AzText> : null}
      </View>
      {end}
    </View>
  );
}

/** A grey line with the blue info mark (ش۱-۲ notes 2 and 3, ش۱-۴ «آخرین داده»). */
export function InfoLine({ children, desk }: { children: string; desk?: boolean }) {
  const { c } = useAz();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
      <InfoIcon size={desk ? 18 : 20} color={c.accentText} weight="fill" style={{ marginTop: 2 }} />
      <AzText variant={desk ? 'dBody' : 'subhead'} color="text2" style={{ flex: 1 }}>{children}</AzText>
    </View>
  );
}

/** The small grey caption over a group (ظرفیت، هزینه، سابقه). */
export function Caption({ children }: { children: string }) {
  return (
    <AzText variant="footnote" color="text2" weight={600} style={{ paddingHorizontal: 4, marginBottom: -8 }}>
      {children}
    </AzText>
  );
}
