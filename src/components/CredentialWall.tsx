import { useEffect, useRef, useState } from 'react';
import { usePlaybackVisibility } from '../lib/usePlaybackVisibility';
import { useReducedMotion } from '../lib/useReducedMotion';
import { supportsAcceleratedScene } from '../lib/webglSupport';
import type { mountCredentialWall } from '../lib/credentialWall';
import type { Certification } from '../types/portfolio';

export function CredentialWall({ documents, previews, active, onSelect }: {
  documents: Certification[]; previews: string[]; active: number; onSelect: (index: number) => void;
}) {
  const { ref, visible } = usePlaybackVisibility<HTMLDivElement>();
  const reduced = useReducedMotion();
  const host = useRef<HTMLDivElement>(null);
  const rig = useRef<ReturnType<typeof mountCredentialWall> | null>(null);
  const selected = useRef(active);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    selected.current = active;
    rig.current?.select(active);
  }, [active]);

  useEffect(() => {
    const node = host.current;
    const images = Array.from(ref.current?.querySelectorAll('img') ?? []);
    if (!node || !visible || reduced || failed) return;
    let cancelled = false;
    function fallback() { setFailed(true); }
    node.addEventListener('webglcontextlost', fallback, true);
    async function mount() {
      try {
        const available = await supportsAcceleratedScene();
        if (cancelled) return;
        if (!available) {
          fallback();
          return;
        }
        const [module] = await Promise.all([import('../lib/credentialWall'), Promise.all(images.map(img => img.decode()))]);
        if (!cancelled && node) rig.current = module.mountCredentialWall(node, images, selected.current, onSelect);
      } catch {
        if (!cancelled) fallback();
      }
    }
    void mount();
    return () => {
      cancelled = true;
      node.removeEventListener('webglcontextlost', fallback, true);
      rig.current?.dispose();
      rig.current = null;
    };
  }, [visible, reduced, failed, onSelect, ref]);

  return <div ref={ref} className="credential-wall">
    <div className="wall-prints" role="group" aria-label="Certificate frames">
      {documents.map((cert, i) => <button key={cert.id} type="button" aria-pressed={active === i}
        aria-label={cert.title} onClick={() => onSelect(i)}>
        <img src={previews[i]} alt="" loading="lazy" />
      </button>)}
    </div>
    <div ref={host} className="wall-canvas" aria-hidden="true" />
  </div>;
}
