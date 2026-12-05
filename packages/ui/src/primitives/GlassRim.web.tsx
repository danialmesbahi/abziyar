import { createElement } from 'react';

/** The one-pixel refraction edge of the web glass control in the final artboards. */
export function GlassRim({ first, last }: { first: string; last: string; radius: number }) {
  const mask = 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)';
  return createElement('div', {
    'aria-hidden': true,
    style: {
      position: 'absolute',
      inset: 0,
      padding: 1,
      borderRadius: 'inherit',
      pointerEvents: 'none',
      background: `linear-gradient(135deg,${first} 0%,transparent 34%,transparent 66%,${last} 100%)`,
      WebkitMask: mask,
      mask,
      WebkitMaskComposite: 'xor',
      maskComposite: 'exclude',
    },
  });
}
