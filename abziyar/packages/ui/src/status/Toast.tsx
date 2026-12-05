import { useEffect, useRef, useState } from 'react';
import { Animated, Platform, Pressable, View } from 'react-native';
import { enterEase, exitEase } from '../theme/Motion';
import { duration, radius } from '@abziyar/tokens/typed';
import { useAz } from '../theme/ThemeProvider';
import { Glass } from '../primitives/Glass';
import { AzText } from '../primitives/AzText';

/** Short confirmation on thick glass, 52 high capsule, with one undo-style action («بازگردان»). */
export function Toast({
  text,
  action,
  onAction,
}: {
  text: string;
  action?: string;
  onAction?: () => void;
}) {
  const { c } = useAz();
  const [shown, setShown] = useState(true);
  const opacity = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    setShown(true);
    opacity.setValue(0);
    const native = Platform.OS !== 'web';
    const enter = Animated.timing(opacity, {
      toValue: 1,
      duration: duration.base,
      easing: enterEase,
      useNativeDriver: native,
    });
    const exit = Animated.timing(opacity, {
      toValue: 0,
      duration: duration.base,
      easing: exitEase,
      useNativeDriver: native,
    });
    enter.start();
    const timer = setTimeout(
      () =>
        exit.start(({ finished }) => {
          if (finished) setShown(false);
        }),
      action ? 6000 : 4000,
    );
    return () => {
      clearTimeout(timer);
      enter.stop();
      exit.stop();
    };
  }, [text, action, opacity]);
  if (!shown) return null;
  return (
    <Animated.View style={{ opacity }}>
      <Glass
        radius={radius.pill}
        material="toast"
        rim
        style={{ marginHorizontal: 16 }}
        contentStyle={{
          minHeight: 52,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          paddingStart: 20,
          paddingEnd: 8,
        }}
      >
        <View style={{ flex: 1 }} accessibilityLiveRegion="polite">
          <AzText variant="subhead">{text}</AzText>
        </View>
        {action ? (
          <Pressable
            onPress={() => {
              setShown(false);
              onAction?.();
            }}
            accessibilityRole="button"
            style={{
              height: 36,
              paddingHorizontal: 16,
              borderRadius: radius.pill,
              backgroundColor: c.glassTint,
              justifyContent: 'center',
            }}
          >
            <AzText variant="subhead" weight={600} color="accentText">
              {action}
            </AzText>
          </Pressable>
        ) : null}
      </Glass>
    </Animated.View>
  );
}
