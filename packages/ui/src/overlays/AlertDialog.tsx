import { Modal, Pressable, View } from 'react-native';
import { radius } from '@abziyar/tokens/typed';
import { useAz } from '../theme/ThemeProvider';
import { AzText } from '../primitives/AzText';
import { ring } from '../primitives/shadow';

export interface AlertAction {
  label: string;
  onPress: () => void;
  /** `primary` solid aqua (one at most), `default` white capsule, `destructive` red label (solid red when also primary). */
  style?: 'primary' | 'default' | 'destructive' | 'destructivePrimary';
}

/**
 * Confirmation window: raised surface 300 wide, radius 28, title and message centered,
 * full-width 44 capsules stacked. Use it only for decisions that need a stop; say what will happen.
 */
export function AlertDialog({ visible, onDismiss, ...panel }: { visible: boolean; title: string; message?: string; actions: AlertAction[]; onDismiss?: () => void }) {
  const { c } = useAz();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onDismiss} statusBarTranslucent>
      <View style={{ flex: 1, backgroundColor: c.scrim, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <AlertPanel {...panel} />
      </View>
    </Modal>
  );
}

/** The alert box without the modal, for previews. */
export function AlertPanel({ title, message, actions }: { title: string; message?: string; actions: AlertAction[] }) {
  const { c, shadow } = useAz();
  return (
        <View accessibilityRole="alert" style={{ width: 300, maxWidth: '100%', backgroundColor: c.raised, borderRadius: radius.xl, paddingTop: 24, paddingHorizontal: 20, paddingBottom: 20, boxShadow: shadow['3'] }}>
          <View style={{ paddingHorizontal: 4, paddingBottom: 12, gap: 4 }}>
            <AzText variant="headline" align="center" style={{ lineHeight: 24 }}>{title}</AzText>
            {message ? <AzText variant="subhead" color="text2" align="center" style={{ lineHeight: 24 }}>{message}</AzText> : null}
          </View>
          <View style={{ gap: 8 }}>
            {actions.map((a) => {
              const st = a.style ?? 'default';
              const solid = st === 'primary' || st === 'destructivePrimary';
              const bg = st === 'primary' ? c.primary : st === 'destructivePrimary' ? c.danger : c.control;
              const fg = solid ? '#FFFFFF' : st === 'destructive' ? c.crit : c.text;
              return (
                <Pressable
                  key={a.label}
                  onPress={a.onPress}
                  accessibilityRole="button"
                  style={({ pressed }) => ({ height: 44, borderRadius: radius.pill, backgroundColor: pressed && st === 'primary' ? c.primaryPressed : pressed && !solid ? c.controlPressed : bg, boxShadow: solid ? undefined : ring(1, c.controlLine), alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, transform: pressed ? [{ scale: 0.97 }] : undefined })}
                >
                  <AzText variant="callout" weight={500} align="center" style={{ color: fg, lineHeight: 22 }}>{a.label}</AzText>
                </Pressable>
              );
            })}
          </View>
        </View>
  );
}
