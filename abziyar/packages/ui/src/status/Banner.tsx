import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { Animated, Platform, View } from 'react-native';
import { CheckCircleIcon, InfoIcon, WarningCircleIcon, WarningIcon } from 'phosphor-react-native';
import { enterEase } from '../theme/Motion';
import { duration, radius } from '@abziyar/tokens/typed';
import { useAz } from '../theme/ThemeProvider';
import { AzText } from '../primitives/AzText';
import { ring, shadowList } from '../primitives/shadow';
import type { AzIcon } from '../primitives/icon';

export type BannerKind = 'info' | 'warn' | 'crit' | 'ok';

/**
 * Banner on the page: white card, black text, colour only in the plain glyph (no disc, no pastel).
 * `crit` adds a 2px red ring and a red title and belongs at the TOP of the screen (Dani 2026-11-12).
 */
export function Banner({
  kind = 'info',
  title,
  children,
  actions,
  icon,
}: {
  kind?: BannerKind;
  title: string;
  children?: string;
  actions?: ReactNode;
  icon?: AzIcon;
}) {
  const { c, shadow } = useAz();
  const opacity = useRef(new Animated.Value(kind === 'crit' ? 1 : 0)).current;
  useLayoutEffect(() => {
    if (kind === 'crit') {
      opacity.setValue(1);
      return;
    }
    opacity.setValue(0);
    const animation = Animated.timing(opacity, {
      toValue: 1,
      duration: duration.base,
      easing: enterEase,
      useNativeDriver: Platform.OS !== 'web',
    });
    animation.start();
    return () => animation.stop();
  }, [kind, opacity]);
  const Icon =
    icon ?? { info: InfoIcon, warn: WarningIcon, crit: WarningCircleIcon, ok: CheckCircleIcon }[kind];
  const col = { info: c.accentText, warn: c.warn, crit: c.crit, ok: c.ok }[kind];
  return (
    <Animated.View
      accessibilityRole={kind === 'crit' ? 'alert' : 'summary'}
      style={{
        opacity,
        flexDirection: 'row',
        gap: 12,
        padding: 14,
        borderRadius: radius.lg,
        backgroundColor: c.surface,
        boxShadow: shadowList(kind === 'crit' && ring(2, c.critSolid), shadow['1']),
        alignItems: 'flex-start',
      }}
    >
      {/* Board `.p-banner .ic`: the regular (outline) icon for every kind. */}
      <Icon size={24} color={col} weight="regular" />
      <View style={{ flex: 1, minWidth: 0 }}>
        <AzText
          variant="callout"
          weight={700}
          color={kind === 'crit' ? 'crit' : 'text'}
          style={{ lineHeight: 24 }}
        >
          {title}
        </AzText>
        {children ? (
          <AzText variant="subhead" style={{ marginTop: 2 }}>
            {children}
          </AzText>
        ) : null}
        {actions ? (
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>{actions}</View>
        ) : null}
      </View>
    </Animated.View>
  );
}
