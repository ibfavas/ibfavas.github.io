import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../lib/useReducedMotion';

const content = 'a, button, summary, label, input, textarea, select, [contenteditable], [role="button"], [role="link"], h1, h2, h3, h4, p, li, pre, img';

export function ClickRipple() {
  const anchor = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [burst, setBurst] = useState<{ x: number; y: number; ink: boolean; id: number } | null>(null);

  useEffect(() => {
    const home = anchor.current?.parentElement;
    if (!home) return;
    if (reduced) {
      setBurst(null);
      return;
    }

    let id = 0;
    function cast(event: MouseEvent) {
      const target = event.target;
      if (event.defaultPrevented || event.detail === 0 || event.button !== 0 ||
          event.ctrlKey || event.metaKey || event.altKey || event.shiftKey ||
          !(target instanceof Element) || target.closest(content) ||
          window.getSelection()?.type === 'Range') return;
      setBurst({ x: event.clientX, y: event.clientY, ink: Boolean(target.closest('.casebook')), id: ++id });
    }
    home.addEventListener('click', cast);
    return () => home.removeEventListener('click', cast);
  }, [reduced]);

  return <div ref={anchor} className="click-effects" aria-hidden="true">
    {burst && !reduced && (
      <div key={burst.id} className="click-ripple" data-ink={burst.ink}
        style={{ left: burst.x, top: burst.y }}
        onAnimationEnd={event => {
          if (event.animationName === 'click-ripple-life') setBurst(null);
        }} />
    )}
  </div>;
}
