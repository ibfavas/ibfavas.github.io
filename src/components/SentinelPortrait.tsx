import { useEffect } from 'react';
import { usePlaybackVisibility } from '../lib/usePlaybackVisibility';
import { useReducedMotion } from '../lib/useReducedMotion';

export function SentinelPortrait() {
  const { ref, visible } = usePlaybackVisibility<HTMLDivElement>();
  const reduced = useReducedMotion();

  useEffect(() => {
    const figure = ref.current;
    if (!figure || !visible || reduced) return;
    let frame = 0;
    let cursorX = 0;
    let cursorY = 0;
    function update() {
      frame = 0;
      if (!figure) return;
      const rect = figure.getBoundingClientRect();
      const x = Math.tanh((cursorX - rect.left - rect.width / 2) / rect.width);
      const y = Math.tanh((cursorY - rect.top - rect.height * .418) / rect.height);
      figure.style.setProperty('--look-x', String(x));
      figure.style.setProperty('--look-y', String(y));
    }
    function track(event: PointerEvent) {
      if (event.pointerType === 'touch') return;
      cursorX = event.clientX;
      cursorY = event.clientY;
      if (!frame) frame = requestAnimationFrame(update);
    }
    function rest() {
      cancelAnimationFrame(frame);
      frame = 0;
      figure?.style.removeProperty('--look-x');
      figure?.style.removeProperty('--look-y');
    }
    window.addEventListener('pointermove', track, { passive: true });
    document.documentElement.addEventListener('pointerleave', rest);
    window.addEventListener('blur', rest);
    return () => {
      window.removeEventListener('pointermove', track);
      document.documentElement.removeEventListener('pointerleave', rest);
      window.removeEventListener('blur', rest);
      rest();
    };
  }, [ref, visible, reduced]);

  return <div className="sentinel" ref={ref} aria-hidden="true">
    <img src="/assets/ui/sentinel-portrait.webp" width="512" height="512" alt="" />
    <span className="sentinel-eyes"><i /><i /></span>
  </div>;
}
