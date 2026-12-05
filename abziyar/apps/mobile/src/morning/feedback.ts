import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

type Feedback = 'pondSaved' | 'roundSubmitted' | 'warning' | 'critical';

export function signalFeedback(event: Feedback) {
  if (Platform.OS !== 'ios' && Platform.OS !== 'android') return;
  const pulse =
    event === 'pondSaved'
      ? Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
      : Haptics.notificationAsync(
          {
            roundSubmitted: Haptics.NotificationFeedbackType.Success,
            warning: Haptics.NotificationFeedbackType.Warning,
            critical: Haptics.NotificationFeedbackType.Error,
          }[event],
        );
  // Unavailable hardware must never interrupt a measurement.
  void pulse.catch(() => {});
}
