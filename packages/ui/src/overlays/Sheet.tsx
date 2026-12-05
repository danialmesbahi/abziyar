import type { ReactNode } from 'react';
import { ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { radius } from '@abziyar/tokens/typed';
import { MotionModal } from './MotionModal';
import { useAz } from '../theme/ThemeProvider';
import { Glass } from '../primitives/Glass';
import { AzText } from '../primitives/AzText';
import { PressFeedback } from '../actions/PressFeedback';
import { InsideSurface } from '../surfaces/nesting';

export interface SheetProps {
  visible: boolean;
  /** Reference board height, capped at the space available above the keyboard. */
  height?: number;
  onClose: () => void;
  title: string;
  /** Second line under the title, e.g. «استخر ۵، دور صبح». */
  subtitle?: string;
  /** Glass capsule at the start of the header (final UI hf-gbtn). Default «لغو». Pass null to hide. */
  cancelLabel?: string | null;
  /** Optional strong capsule at the end of the header («تمام»). Prefer a full-width primary button in the body. */
  doneLabel?: string;
  onDone?: () => void;
  doneDisabled?: boolean;
  /** Grey footnote under the body. */
  footnote?: string;
  children: ReactNode;
}

/**
 * Floating bottom sheet on thick Liquid Glass: 8 from the screen edges, radius 40 (concentric with the phone),
 * grab handle, centered title with an optional second line. Content inside keeps solid surfaces.
 */
export function Sheet({ visible, onClose, ...panel }: SheetProps) {
  return (
    <MotionModal visible={visible} onClose={onClose} sheet>
      <SheetPanel onClose={onClose} {...panel} />
    </MotionModal>
  );
}

/** The sheet itself without the modal, for custom presentation and previews. */
export function SheetPanel({
  onClose,
  height,
  title,
  subtitle,
  cancelLabel = 'لغو',
  doneLabel,
  onDone,
  doneDisabled,
  footnote,
  children,
}: Omit<SheetProps, 'visible'>) {
  const { c } = useAz();
  const insets = useSafeAreaInsets();
  const available = Math.max(0, useWindowDimensions().height - insets.top - 16);
  return (
    <View style={{ marginHorizontal: 8, marginBottom: 8, flexShrink: 1, maxHeight: available }}>
      <Glass
        radius={radius['2xl']}
        material="thick"
        style={{ flexShrink: 1, height, maxHeight: '100%' }}
        contentStyle={{ flexShrink: 1, height: height == null ? undefined : '100%', overflow: 'hidden' }}
      >
        <View
          style={{
            width: 36,
            height: 5,
            borderRadius: 3,
            backgroundColor: c.fill2,
            alignSelf: 'center',
            marginTop: 7,
          }}
        />
        <View
          style={{
            minHeight: 60,
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 4,
            paddingHorizontal: 14,
            gap: 8,
          }}
        >
          <View style={{ flex: 1, flexBasis: 0, alignItems: 'flex-start' }}>
            {cancelLabel ? <SheetAction label={cancelLabel} onPress={onClose} /> : null}
          </View>
          <View style={{ flexShrink: 1, alignItems: 'center' }} accessibilityRole="header">
            <AzText variant="headline" align="center">
              {title}
            </AzText>
            {subtitle ? (
              <AzText
                variant="footnote"
                color="text2"
                align="center"
                style={{ lineHeight: 18, marginTop: 1 }}
              >
                {subtitle}
              </AzText>
            ) : null}
          </View>
          <View style={{ flex: 1, flexBasis: 0, alignItems: 'flex-end' }}>
            {doneLabel ? (
              <SheetAction label={doneLabel} strong disabled={doneDisabled} onPress={onDone} />
            ) : null}
          </View>
        </View>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          style={{ flexGrow: height == null ? 0 : 1, flexShrink: 1 }}
          contentContainerStyle={{
            gap: 16,
            paddingHorizontal: 16,
            paddingBottom: 30 + Math.max(0, insets.bottom - 34),
          }}
        >
          <InsideSurface.Provider value="sheet">{children}</InsideSurface.Provider>
          {footnote ? (
            <AzText
              variant="footnote"
              color="text2"
              style={{ paddingHorizontal: 16, marginTop: -8, lineHeight: 19 }}
            >
              {footnote}
            </AzText>
          ) : null}
        </ScrollView>
      </Glass>
    </View>
  );
}

/** Grey note between sheet blocks, e.g. under the choice group and above the button (final UI sh-foot). */
export function SheetNote({ children }: { children: string }) {
  return (
    <AzText
      variant="footnote"
      color="text2"
      style={{ paddingHorizontal: 16, marginTop: -8, lineHeight: 19 }}
    >
      {children}
    </AzText>
  );
}

function SheetAction({
  label,
  strong,
  disabled,
  onPress,
}: {
  label: string;
  strong?: boolean;
  disabled?: boolean;
  onPress?: () => void;
}) {
  const { c } = useAz();
  return (
    <PressFeedback
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={{
        height: 44,
        minWidth: 44,
        paddingHorizontal: 14,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: radius.pill,
        backgroundColor: strong ? c.primary : c.glassTint,
      }}
    >
      <AzText
        variant="headline"
        weight={strong ? 600 : 500}
        style={{ color: disabled ? c.textDisabled : strong ? c.onPrimary : c.text }}
      >
        {label}
      </AzText>
    </PressFeedback>
  );
}
