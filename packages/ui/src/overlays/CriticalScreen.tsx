import type { ReactNode } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WarningCircleIcon } from 'phosphor-react-native';
import { colors, radius, size } from '@abziyar/tokens/typed';
import { AzText } from '../primitives/AzText';

const RED = colors.day.critSolid; // the full-screen alert is the same solid red in both themes
const WHITE = '#FFFFFF';

export interface CriticalScreenProps {
  /** «اکسیژن استخر ۳ بحرانی است» */
  title: string;
  /** Hero number and unit, e.g. «۲٫۸» «میلی‌گرم در لیتر». */
  value?: string;
  unit?: string;
  /** «ساعت ۶:۱۵، زیر آستانه ۴٫۰ مزرعه.» */
  detail?: string;
  /** Numbered steps to take now. */
  steps?: string[];
  primary: { label: string; onPress: () => void };
  secondary?: { label: string; onPress: () => void };
  children?: ReactNode;
}

/** Full-screen critical alert above everything: solid red, white text, white primary button. */
export function CriticalScreen({ title, value, unit, detail, steps, primary, secondary, children }: CriticalScreenProps) {
  const insets = useSafeAreaInsets();
  return (
    <View accessibilityViewIsModal accessibilityRole="alert" style={{ flex: 1, backgroundColor: RED, paddingTop: insets.top }}>
      <ScrollView contentContainerStyle={{ paddingTop: 24, paddingHorizontal: 20, paddingBottom: 16, gap: 16, flexGrow: 1 }}>
        <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' }}>
          <WarningCircleIcon size={32} color={WHITE} weight="bold" />
        </View>
        <AzText variant="dTitle1" style={{ color: WHITE, lineHeight: 40 }} accessibilityRole="header">{title}</AzText>
        {value ? (
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
            <AzText variant="numHero" tabular style={{ color: WHITE, fontSize: 48, lineHeight: 56 }}>{value}</AzText>
            {unit ? <AzText variant="body" style={{ color: 'rgba(255,255,255,0.92)' }}>{unit}</AzText> : null}
          </View>
        ) : null}
        {detail ? <AzText variant="body" style={{ color: 'rgba(255,255,255,0.92)', lineHeight: 28 }}>{detail}</AzText> : null}
        {steps?.length ? (
          <View style={{ backgroundColor: 'rgba(11,18,32,0.18)', borderRadius: radius.card, padding: 16, gap: 6 }}>
            {steps.map((s, i) => (
              <AzText key={i} variant="subhead" style={{ color: WHITE }}>{`${'۱۲۳۴۵۶۷۸۹'[i] ?? i + 1}. ${s}`}</AzText>
            ))}
          </View>
        ) : null}
        {children}
        <View style={{ flex: 1 }} />
        <View style={{ gap: 8, paddingBottom: insets.bottom }}>
          <Pressable onPress={primary.onPress} accessibilityRole="button" style={({ pressed }) => ({ height: size.buttonLg, borderRadius: radius.pill, backgroundColor: WHITE, alignItems: 'center', justifyContent: 'center', transform: pressed ? [{ scale: 0.97 }] : undefined })}>
            <AzText variant="headline" weight={600} style={{ color: RED }}>{primary.label}</AzText>
          </Pressable>
          {secondary ? (
            <Pressable onPress={secondary.onPress} accessibilityRole="button" style={({ pressed }) => ({ height: size.buttonLg, borderRadius: radius.pill, boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,0.85)', alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.7 : 1 })}>
              <AzText variant="headline" weight={500} style={{ color: WHITE }}>{secondary.label}</AzText>
            </Pressable>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}
