import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import type { CatId } from '../world/CatsEntity';

interface CatCaptionCardProps {
  catId: CatId;
  onClose: () => void;
}

const CAT_CAPTIONS: Record<CatId, { name: string; line: string }> = {
  appu: {
    name: 'Appu',
    line: 'Appu is asleep. The rain does not reach here.',
  },
  kingini: {
    name: 'Kingini',
    line: 'Kingini watches the canal.',
  },
};

export const CatCaptionCard: React.FC<CatCaptionCardProps> = ({ catId, onClose }) => {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const entry = CAT_CAPTIONS[catId];

  return (
    <aside
      role="dialog"
      aria-label={`${entry.name} caption`}
      className="fixed bottom-20 md:bottom-16 left-1/2 -translate-x-1/2 z-[280] w-[calc(100%-1.5rem)] max-w-sm max-h-[calc(100dvh-9rem)] overflow-y-auto nw-panel-surface border-l-2 border-l-practical p-3.5 md:p-4 flex items-center justify-between gap-3"
    >
      <div>
        <span className="nw-hud-label text-practical block">{entry.name}</span>
        <p className="text-sm text-ink mt-1">{entry.line}</p>
      </div>
      <button
        ref={closeBtnRef}
        type="button"
        onClick={onClose}
        aria-label="Close caption"
        className="nw-btn nw-btn--quiet min-h-[32px] px-2 shrink-0"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    </aside>
  );
};
