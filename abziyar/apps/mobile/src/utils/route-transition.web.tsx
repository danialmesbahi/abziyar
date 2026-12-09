import { duration, easing } from '@abziyar/tokens/typed';
import { useLayoutEffect, useRef, type ReactNode } from 'react';

type Props = {
  children: ReactNode; screen?: string; focused?: boolean; enterInitially?: boolean;
  /** Peer screens (tab bar or sidebar destinations): switching between two of them is a quick dissolve, not a push. */
  peers?: readonly string[];
};

/** The element stays mounted between workspace screens so field drafts and focus are preserved. */
export function RouteTransition({ children, screen = '', focused = true, enterInitially = true, peers }: Props) {
  const panel = useRef<HTMLDivElement>(null);
  const previous = useRef<string | null>(null);
  const visited = useRef<string[]>([]);
  useLayoutEffect(() => {
    const node = panel.current;
    if (!node || !focused) {
      previous.current = null;
      return;
    }
    const from = previous.current;
    const enter = from !== null || enterInitially;
    previous.current = screen;
    // Going back (to the page before, or from a pushed page to a tab) shows the page at once: it was already
    // on screen a moment ago, so fading it in again reads as a jump (Mahdi 2026-12-09).
    const trail = visited.current;
    const back = from !== null && (trail.at(-2) === screen || (!!peers && peers.includes(screen) && !peers.includes(from)));
    if (back) {
      const i = trail.lastIndexOf(screen);
      visited.current = i >= 0 ? trail.slice(0, i + 1) : [screen];
      return;
    }
    visited.current = [...trail.slice(-8), screen];
    if (!enter) return;
    // A tab switch never blanks the page: the new tab is already on screen and only firms up (60% to full) in 120 ms.
    // Pages pushed on top (a round, a form) keep the sideways entrance.
    const peerSwitch = !!peers && from !== null && peers.includes(from) && peers.includes(screen);
    if (peerSwitch) {
      const dissolve = node.animate([{ opacity: 0.6 }, { opacity: 1 }], {
        duration: duration.fast, easing: 'cubic-bezier(' + easing.standard.join(',') + ')',
      });
      return () => dissolve.cancel();
    }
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
  }, [screen, focused, enterInitially, peers]);
  return <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, minWidth: 0, overflow: 'clip' }}>
    <div ref={panel} data-abziyar-route={screen} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0, minWidth: 0 }}>
      {children}
    </div>
  </div>;
}
