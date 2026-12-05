import { duration, easing } from '@abziyar/tokens/typed';
import { useLayoutEffect, useRef, type ReactNode } from 'react';

type Props = { children: ReactNode; screen?: string; focused?: boolean; enterInitially?: boolean };

/** The element stays mounted between workspace screens so field drafts and focus are preserved. */
export function RouteTransition({ children, screen = '', focused = true, enterInitially = true }: Props) {
  const panel = useRef<HTMLDivElement>(null);
  const previous = useRef<string | null>(null);
  useLayoutEffect(() => {
    const node = panel.current;
    if (!node || !focused) {
      previous.current = null;
      return;
    }
    const enter = previous.current !== null || enterInitially;
    previous.current = screen;
    if (!enter) return;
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
