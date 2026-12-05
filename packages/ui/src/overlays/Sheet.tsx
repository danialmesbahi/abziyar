import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { duration, radius } from '@abziyar/tokens/typed';
import { useAz } from '../theme/ThemeProvider';
import { Glass } from '../primitives/Glass';
import { AzText } from '../primitives/AzText';
import { GlassButton } from '../actions/IconButton';
import { InsideSurface } from '../surfaces/nesting';

export interface SheetProps {
  visible: boolean;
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
  const { c } = useAz();
  const y = useRef(new Animated.Value(600)).current;
  useEffect(() => {
    if (!visible) return;
    // start below the screen each time it opens; on close the modal fades out with the panel in place
    y.setValue(600);
    Animated.timing(y, { toValue: 0, duration: duration.slow, useNativeDriver: true }).start();
  }, [visible, y]);
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      {/* number entry happens in sheets: keep the field and its button above the keyboard */}
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: c.scrim }]} onPress={onClose} accessibilityLabel="بستن" />
        <Animated.View style={{ transform: [{ translateY: y }] }}>
          <SheetPanel onClose={onClose} {...panel} />
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/** The sheet itself without the modal, for custom presentation and previews. */
export function SheetPanel({ onClose, title, subtitle, cancelLabel = 'لغو', doneLabel, onDone, doneDisabled, footnote, children }: Omit<SheetProps, 'visible'>) {
  const { c } = useAz();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ marginHorizontal: 8, marginBottom: 8 }}>
      <Glass radius={radius['2xl']} material="thick" contentStyle={{ overflow: 'hidden' }}>
        <View style={{ width: 36, height: 5, borderRadius: 3, backgroundColor: c.fill2, alignSelf: 'center', marginTop: 7 }} />
        <View style={{ minHeight: 60, flexDirection: 'row', alignItems: 'center', paddingVertical: 4, paddingHorizontal: 14, gap: 8 }}>
          <View style={{ flex: 1, flexBasis: 0, alignItems: 'flex-start' }}>
            {cancelLabel ? <GlassButton label={cancelLabel} showLabel onPress={onClose} /> : null}
          </View>
          <View style={{ flexShrink: 1, alignItems: 'center' }} accessibilityRole="header">
            <AzText variant="headline" align="center">{title}</AzText>
            {subtitle ? <AzText variant="footnote" color="text2" align="center" style={{ lineHeight: 18, marginTop: 1 }}>{subtitle}</AzText> : null}
          </View>
          <View style={{ flex: 1, flexBasis: 0, alignItems: 'flex-end' }}>
            {doneLabel ? <GlassButton label={doneLabel} showLabel strong disabled={doneDisabled} onPress={onDone} /> : null}
          </View>
        </View>
        <View style={{ gap: 16, paddingHorizontal: 16, paddingBottom: 30 + Math.max(0, insets.bottom - 34) }}>
          <InsideSurface.Provider value="sheet">{children}</InsideSurface.Provider>
          {footnote ? <AzText variant="footnote" color="text2" style={{ paddingHorizontal: 16, marginTop: -8, lineHeight: 19 }}>{footnote}</AzText> : null}
        </View>
      </Glass>
    </View>
  );
}

/** Grey note between sheet blocks, e.g. under the choice group and above the button (final UI sh-foot). */
export function SheetNote({ children }: { children: string }) {
  return <AzText variant="footnote" color="text2" style={{ paddingHorizontal: 16, marginTop: -8, lineHeight: 19 }}>{children}</AzText>;
}
