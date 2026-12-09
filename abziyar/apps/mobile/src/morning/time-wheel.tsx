import { AzText, faDigits, useAz } from '@abziyar/ui';
import { type ComponentRef, useLayoutEffect, useRef } from 'react';
import { Platform, Pressable, ScrollView, View } from 'react-native';

const height = 40;
function Wheel({
  label,
  limit,
  value,
  change,
}: {
  label: string;
  limit: number;
  value: number;
  change: (n: number) => void;
}) {
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const initial = useRef(value);
  const { c, shadow } = useAz();
  function select(n: number) {
    const next = Math.max(0, Math.min(limit - 1, n));
    scroll.current?.scrollTo({ y: next * height, animated: false });
    change(next);
  }
  return (
    <View
      style={{ height: 3 * height, width: 88 }}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: limit - 1, now: value, text: faDigits(value) }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => select(value + (e.nativeEvent.actionName === 'increment' ? 1 : -1))}
    >
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: height,
          height,
          left: 0,
          right: 0,
          borderRadius: 10,
          backgroundColor: c.surface,
          boxShadow: shadow['1'],
        }}
      />
      <ScrollView
        ref={scroll}
        onLayout={() => scroll.current?.scrollTo({ y: initial.current * height, animated: false })}
        snapToInterval={height}
        decelerationRate="fast"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="always"
        contentContainerStyle={{ paddingVertical: height }}
        scrollEventThrottle={16}
        onScroll={(e) =>
          change(Math.max(0, Math.min(limit - 1, Math.round(e.nativeEvent.contentOffset.y / height))))
        }
      >
        {Array.from({ length: limit }, (_, i) => (
          <Pressable
            key={i}
            accessibilityRole="button"
            accessibilityLabel={label + ' ' + faDigits(i)}
            accessibilityState={{ selected: value === i }}
            onPress={() => select(i)}
            style={{ height, alignItems: 'center', justifyContent: 'center' }}
          >
            <AzText variant={i === value ? 'title2' : 'body'} color={i === value ? 'text' : 'text3'}>
              {faDigits(String(i).padStart(2, '0'))}
            </AzText>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}
export function TimeWheel({ value, onChange }: { value: string; onChange: (s: string) => void }) {
  const { c } = useAz();
  const [h, m] = value.split(':').map(Number);
  const latest = useRef([h || 0, m || 0]);
  useLayoutEffect(() => {
    latest.current = [h || 0, m || 0];
  }, [h, m]);
  const set = (i: number, n: number) => {
    if (latest.current[i] === n) return;
    latest.current[i] = n;
    onChange(latest.current.map((x) => String(x).padStart(2, '0')).join(':'));
  };
  return (
    <View
      testID="time-wheel"
      // Hours stay left of minutes: Yoga `direction` on native, the HTML `dir` attribute on the web (no such style there).
      {...(Platform.OS === 'web' ? ({ dir: 'ltr' } as object) : {})}
      style={{
        ...(Platform.OS === 'web' ? null : { direction: 'ltr' as const }),
        borderRadius: 18,
        paddingVertical: 8,
        backgroundColor: c.fill1,
        justifyContent: 'center',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
      }}
    >
      <Wheel label="ساعت" limit={24} value={h || 0} change={(n) => set(0, n)} />
      <AzText variant="title2">:</AzText>
      <Wheel label="دقیقه" limit={60} value={m || 0} change={(n) => set(1, n)} />
    </View>
  );
}
