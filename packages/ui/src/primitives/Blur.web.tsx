/// <reference lib="dom" />
import { useSyncExternalStore } from 'react';
import { StyleSheet } from 'react-native';
import { unstable_createElement } from 'react-native-web';
import type { BlurProps, GlassMode } from './Blur';

const preference = '(prefers-reduced-transparency: reduce), (forced-colors: active)';
function subscribe(notify: () => void) {
  const query = window.matchMedia(preference);
  query.addEventListener('change', notify);
  return () => query.removeEventListener('change', notify);
}
function supported() {
  return (
    typeof CSS !== 'undefined' &&
    (CSS.supports('backdrop-filter', 'blur(1px)') ||
      CSS.supports('-webkit-backdrop-filter', 'blur(1px)')) &&
    !window.matchMedia(preference).matches
  );
}

export function useGlassMode(): GlassMode {
  return useSyncExternalStore(subscribe, supported, () => false) ? 'blur' : 'opaque';
}

export function Blur({ radius }: BlurProps) {
  const filter = `blur(${radius}px) saturate(${radius >= 24 ? 180 : 190}%)`;
  return unstable_createElement('div', {
    style: [
      StyleSheet.absoluteFill,
      { backdropFilter: filter, WebkitBackdropFilter: filter, borderRadius: 'inherit' },
    ],
  });
}
