import type { ReactNode } from 'react';
import { ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WarningIcon } from 'phosphor-react-native';
import { colors, radius, size } from '@abziyar/tokens/typed';
import { AzText } from '../primitives/AzText';

import { useAz } from '../theme/ThemeProvider';
import { MotionModal } from './MotionModal';
import { homeIndicatorBand } from '../navigation/Screen';
import { PressFeedback } from '../actions/PressFeedback';
import { Button } from '../actions/Button';

const RED = colors.day.critSolid; // the full-screen alert is the same solid red in both themes
const WHITE = '#FFFFFF';

export interface CriticalScreenProps {
  /** «اکسیژن استخر ۳ بحرانی است» */
  title: string;
  dialog?: boolean;
  /** Hero number and unit, e.g. «۲٫۸» «میلی‌گرم در لیتر». */
  value?: string;
  unit?: string;
  /** «ساعت ۶:۱۵، زیر آستانه ۴٫۰ مزرعه.» */
  detail?: string;
  /** Numbered steps to take now. */
  steps?: string[];
  status?: string;
  primary: { label: string; onPress: () => void };
  secondary?: { label: string; onPress: () => void };
  children?: ReactNode;
}

/** Full-screen critical alert above everything: solid red, white text, white primary button. */
const SOFT_WHITE = 'rgba(255,255,255,0.92)';
const stepText = { color: SOFT_WHITE, fontSize: 17, lineHeight: 28 } as const;

export function CriticalScreen({
  title,
  value,
  unit,
  detail,
  steps,
  status,
  primary,
  secondary,
  children,
  dialog,
}: CriticalScreenProps) {
  const insets = useSafeAreaInsets();
  const win = useWindowDimensions();
  const { c, shadow } = useAz();
  const reading = [[value, unit].filter(Boolean).join(' '), detail].filter(Boolean).join(' | ');
  if (dialog)
    return (
      <MotionModal visible maxWidth={560}>
        <ScrollView
          testID="critical-desktop-dialog"
          accessibilityRole="alert"
          style={{
            width: 560,
            maxWidth: '100%',
            borderRadius: 24,
            backgroundColor: c.raised,
            borderWidth: 2,
            borderColor: c.critSolid,
            boxShadow: shadow['3'],
          }}
          contentContainerStyle={{ gap: 16, padding: 24 }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: 22,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: c.critSolid,
              }}
            >
              <WarningIcon color={WHITE} size={26} weight="bold" />
            </View>
            <AzText variant="dTitle2" accessibilityRole="header" style={{ flex: 1 }}>
              {title}
            </AzText>
          </View>
          <AzText variant="subhead" color="text2">
            {reading}
          </AzText>
          {steps && (
            <View style={{ backgroundColor: c.fill1, borderRadius: 16, padding: 16, gap: 8 }}>
              <AzText variant="headline">کار فوری طبق دستورالعمل مزرعه</AzText>
              {steps.length === 0 && <AzText variant="subhead" color="text2">دستورالعمل این مزرعه هنوز ثبت نشده است.</AzText>}
              {steps.map((step, i) => (
                <AzText key={i} variant="subhead">
                  {(i + 1).toLocaleString('fa-IR') + '. ' + step}
                </AzText>
              ))}
            </View>
          )}
          {status && (
            <AzText variant="footnote" color="text2">
              {status}
            </AzText>
          )}
          {children}
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            <Button size="desk" kind="danger" {...primary} />
            {secondary && <Button size="desk" kind="secondary" {...secondary} />}
          </View>
        </ScrollView>
      </MotionModal>
    );
  return (
    <View
      accessibilityViewIsModal
      accessibilityRole="alert"
      style={{ flex: 1, backgroundColor: RED, paddingTop: insets.top }}
    >
      <ScrollView
        contentContainerStyle={{
          paddingTop: 24,
          paddingHorizontal: 20,
          paddingBottom: 16,
          gap: 16,
          flexGrow: 1,
        }}
      >
        <View style={{ gap: 10 }}>
          <View
            style={{
              width: 56,
              height: 56,
              borderRadius: 28,
              backgroundColor: 'rgba(255,255,255,0.18)',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <WarningIcon size={32} color={WHITE} />
          </View>
          <AzText
            variant="title2"
            style={{ color: WHITE, fontSize: 28, lineHeight: 40 }}
            accessibilityRole="header"
          >
            {title}
          </AzText>
          {!!reading && (
            <AzText variant="body" style={{ color: WHITE, fontSize: 17, lineHeight: 28 }}>
              {reading}
            </AzText>
          )}
        </View>
        {steps ? (
          <View
            style={{
              backgroundColor: 'rgba(11,18,32,0.18)',
              borderRadius: radius.card,
              padding: 16,
              gap: 10,
            }}
          >
            <AzText variant="headline" style={{ color: WHITE, lineHeight: 26 }}>
              کار فوری طبق دستورالعمل مزرعه
            </AzText>
            {/* Board ک۲-۴ `.p-card.soft .t-sub`: one block of 17/28 lines, white at 92%. */}
            <View>
              {steps.length === 0 && <AzText variant="body" style={stepText}>دستورالعمل این مزرعه هنوز ثبت نشده است.</AzText>}
              {steps.map((s, i) => (
                <AzText key={i} variant="body" style={stepText}>{`${'۱۲۳۴۵۶۷۸۹'[i] ?? i + 1}. ${s}`}</AzText>
              ))}
            </View>
          </View>
        ) : null}
        {status && (
          <AzText variant="footnote" style={{ color: SOFT_WHITE, lineHeight: 20 }}>
            {status}
          </AzText>
        )}
        {children}
        <View style={{ flex: 1 }} />
        <View style={{ gap: 6, paddingTop: 8, paddingBottom: homeIndicatorBand(insets.bottom, win.width, win.height) }}>
          <PressFeedback
            onPress={primary.onPress}
            accessibilityRole="button"
            style={({ pressed }) => ({
              height: size.buttonLg,
              borderRadius: radius.pill,
              backgroundColor: WHITE,
              alignItems: 'center',
              justifyContent: 'center',
              transform: [{ scale: pressed ? 0.97 : 1 }],
            })}
          >
            <AzText variant="headline" weight={500} style={{ color: RED }}>
              {primary.label}
            </AzText>
          </PressFeedback>
          {secondary ? (
            <PressFeedback
              onPress={secondary.onPress}
              accessibilityRole="button"
              // Board ک۲-۴ `.btn.plain.full`: the regular 44 capsule, 16 medium, under the large primary.
              style={({ pressed }) => ({
                height: size.buttonMd,
                borderRadius: radius.pill,
                boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,0.85)',
                alignItems: 'center',
                justifyContent: 'center',
                opacity: pressed ? 0.7 : 1,
              })}
            >
              <AzText variant="headline" weight={500} style={{ color: WHITE, fontSize: 16 }}>
                {secondary.label}
              </AzText>
            </PressFeedback>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}
