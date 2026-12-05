import { duration, easing } from '@abziyar/tokens/typed';
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';

export function Disclosure({ open, children }: { open: boolean; children: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);
  const [present, setPresent] = useState(false);
  useLayoutEffect(() => {
    const el = panel.current;
    if (!el) return;
    if (open) setPresent(true);
    const from = Number(getComputedStyle(el).opacity);
    const to = open ? 1 : 0;
    const curve = open ? easing.standard : easing.exit;
    el.style.opacity = String(to);
    const animation = el.animate([{ opacity: from }, { opacity: to }], {
      duration: duration.base, easing: 'cubic-bezier(' + curve.join(',') + ')',
    });
    animation.onfinish = () => { if (!open) setPresent(false); };
    return () => {
      animation.onfinish = null;
      el.style.opacity = getComputedStyle(el).opacity;
      animation.cancel();
    };
  }, [open]);
  if (!open && !present) return null;
  return <div ref={panel} inert={!open} aria-hidden={!open} data-testid="az-row-actions" style={{ opacity: 0 }}>
    {children}
  </div>;
}
