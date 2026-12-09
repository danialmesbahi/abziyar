import { MotionModal } from './MotionModal';
import { PressFeedback } from '../actions/PressFeedback';
import { useEffect, useRef } from 'react';
import { Alert, Platform, useWindowDimensions, View } from 'react-native';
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
export function AlertDialog({
  visible,
  onDismiss,
  ...panel
}: {
  visible: boolean;
  title: string;
  message?: string;
  actions: AlertAction[];
  onDismiss?: () => void;
}) {
  // iPhone and iPad: Apple's own alert (UIAlertController), as the system shows it (Mahdi: the real Apple kit
  // wherever there is one). Web keeps the drawn window below.
  if (Platform.OS === 'ios') return <SystemAlert visible={visible} onDismiss={onDismiss} {...panel} />;
  return (
    <MotionModal visible={visible} onClose={onDismiss}>
      <AlertPanel {...panel} />
    </MotionModal>
  );
}

function SystemAlert({ visible, onDismiss, title, message, actions }: { visible: boolean; title: string; message?: string; actions: AlertAction[]; onDismiss?: () => void }) {
  // The latest actions and dismiss, read when a button is pressed (the alert outlives the render that opened it).
  const latest = useRef({ actions, onDismiss });
  latest.current = { actions, onDismiss };
  useEffect(() => {
    if (!visible) return;
    // One plain button that is not the decision is the way out: iOS gives it the «cancel» place and weight.
    const plain = actions.filter((a) => (a.style ?? 'default') === 'default');
    Alert.alert(
      title,
      message,
      actions.map((a, i) => ({
        text: a.label,
        style: a.style === 'destructive' || a.style === 'destructivePrimary' ? 'destructive' : plain.length === 1 && plain[0] === a ? 'cancel' : 'default',
        isPreferred: a.style === 'primary',
        onPress: () => latest.current.actions[i]?.onPress(),
      })),
      { cancelable: true, onDismiss: () => latest.current.onDismiss?.() },
    );
    // Opened once each time it becomes visible.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);
  return null;
}

/** The alert box without the modal, for previews. */
export function AlertPanel({
  title,
  message,
  actions,
}: {
  title: string;
  message?: string;
  actions: AlertAction[];
}) {
  const { c, shadow } = useAz();
  const wide = useWindowDimensions().width >= 840;
  // Desktop follows board `.d-modal`: title and buttons at the start (right), the decision first, 36 buttons.
  const ordered = wide ? [...actions].sort((a, b) => +((a.style ?? 'default') === 'default') - +((b.style ?? 'default') === 'default')) : actions;
  return (
    <View
      accessibilityRole="alert"
      style={{
        width: wide ? 440 : 300,
        maxWidth: '100%',
        backgroundColor: wide ? c.surface : c.raised,
        borderRadius: radius.xl,
        paddingTop: wide ? 0 : 24,
        paddingHorizontal: wide ? 0 : 20,
        paddingBottom: wide ? 0 : 20,
        boxShadow: shadow['3'],
        overflow: 'hidden',
      }}
    >
      {wide ? (
        <>
          <AzText variant="headline" style={{ fontSize: 19, lineHeight: 28, paddingTop: 22, paddingHorizontal: 24, paddingBottom: 8 }}>
            {title}
          </AzText>
          {message ? (
            <AzText variant="subhead" color="text2" style={{ lineHeight: 25.5, paddingTop: 8, paddingHorizontal: 24, paddingBottom: 16 }}>
              {message}
            </AzText>
          ) : null}
        </>
      ) : (
        <View style={{ paddingHorizontal: 4, paddingBottom: 12, gap: 4 }}>
          <AzText variant="headline" align="center" style={{ lineHeight: 24 }}>
            {title}
          </AzText>
          {message ? (
            <AzText variant="subhead" color="text2" align="center" style={{ lineHeight: 24 }}>
              {message}
            </AzText>
          ) : null}
        </View>
      )}
      <View
        style={
          wide
            ? { gap: 8, flexDirection: 'row', flexWrap: 'wrap', paddingTop: 14, paddingHorizontal: 24, paddingBottom: 20 }
            : { gap: 8 }
        }
      >
        {ordered.map((a) => {
          const st = a.style ?? 'default';
          const solid = st === 'primary' || st === 'destructivePrimary';
          const bg = st === 'primary' ? c.primary : st === 'destructivePrimary' ? c.danger : c.control;
          const fg = solid ? c.onPrimary : st === 'destructive' ? c.crit : c.text;
          return (
            <PressFeedback
              key={a.label}
              onPress={a.onPress}
              accessibilityRole="button"
              accessibilityLabel={a.label}
              style={({ pressed }) => ({
                height: wide ? 36 : 44,
                borderRadius: radius.pill,
                backgroundColor:
                  pressed && st === 'primary'
                    ? c.primaryPressed
                    : pressed && !solid
                      ? c.controlPressed
                      : bg,
                boxShadow: solid ? undefined : ring(1, c.controlLine),
                alignItems: 'center',
                justifyContent: 'center',
                paddingHorizontal: wide ? 16 : 12,
              })}
            >
              <AzText
                variant="callout"
                weight={500}
                align="center"
                style={{ color: fg, lineHeight: wide ? 20 : 22, fontSize: wide ? 14 : 16 }}
              >
                {a.label}
              </AzText>
            </PressFeedback>
          );
        })}
      </View>
    </View>
  );
}
