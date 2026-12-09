import { duration, easing } from '@abziyar/tokens/typed';
import { useLayoutEffect, useRef, type ReactNode } from 'react';

type Props = {
  children: ReactNode; screen?: string; focused?: boolean; enterInitially?: boolean;
  /** Peer screens (tab bar or sidebar destinations): switching between two of them is a quick dissolve, not a push. */
  peers?: readonly string[];
};

/** The element stays mounted between workspace screens so field drafts and focus are preserved. */
export function RouteTransition({ children, screen = '', focused = true, enterInitially = true }: Props) {
  const panel = useRef<HTMLDivElement>(null);
  const shown = useRef(false);
  useLayoutEffect(() => {
    const node = panel.current;
    if (!node || !focused) {
      shown.current = false;
      return;
    }
    // Moving between pages inside the app is instant (Mahdi 2026-12-09): a page that fades or slides in after a
    // tap, or fades in again on the way back, reads as lag. Only a route or form page coming into view eases in;
    // a page that needs data shows its own loading state instead.
    const first = !shown.current;
    shown.current = true;
    if (!first || !enterInitially) return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const curve = 'cubic-bezier(' + easing.standard.join(',') + ')';
    const animation = node.animate(media.matches
      ? [{ opacity: 0 }, { opacity: 1 }]
      : [{ opacity: 0, transform: 'translateX(-16px)' }, { opacity: 1, transform: 'translateX(0)' }], {
      duration: media.matches ? duration.base : duration.slow, easing: curve,
    });
    // Immediately drop directional movement if the system preference changes during the transition.
    function preferenceChanged() { animation.cancel(); }
    media.addEventListener('change', preferenceChanged);
    return () => {
      media.removeEventListener('change', preferenceChanged);
      animation.cancel();
    };
  }, [screen, focused, enterInitially]);
  return <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, minWidth: 0, overflow: 'clip' }}>
    <div ref={panel} data-abziyar-route={screen} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, minWidth: 0 }}>
      {children}
    </div>
  </div>;
}
