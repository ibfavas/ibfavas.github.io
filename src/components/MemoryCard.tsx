import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import type { MemoryCardData, PanelTarget } from '../types/nightWatch';

interface MemoryCardProps {
  card: MemoryCardData;
  onClose: () => void;
  onOpenTarget: (target: PanelTarget) => void;
}

const MINI_TABS: Record<MemoryCardData['id'], string> = {
  home: 'FILE 01 / ABOUT',
  'old-tree': 'FILE 02 / PROJECT',
  window: 'FILE 01 / ABOUT',
};

export const MemoryCard: React.FC<MemoryCardProps> = ({
  card,
  onClose,
  onOpenTarget,
}) => {
  const openerRef = useRef<HTMLElement | null>(null);
  const openBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    openerRef.current = document.activeElement as HTMLElement | null;
    openBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (openerRef.current && openerRef.current.isConnected) {
        openerRef.current.focus();
      }
    };
  }, [onClose]);

  return (
    <aside
      role="dialog"
      aria-label={card.title}
      className="fixed bottom-20 md:bottom-16 left-1/2 -translate-x-1/2 z-[280] w-[calc(100%-1.5rem)] max-w-md max-h-[calc(100dvh-9rem)] overflow-y-auto nw-panel-surface border-l-2 border-l-practical p-4 md:p-5 space-y-3"
    >
      <div className="flex items-center justify-between gap-2 border-b border-rule pb-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="nw-hud-label px-2 py-0.5 bg-paper-2 text-accent shrink-0">
            {MINI_TABS[card.id]}
          </span>
          <span className="nw-hud-label text-practical truncate">
            FIELD NOTE · {card.id === 'home' ? 'HOME' : card.id === 'old-tree' ? 'OLD TREE' : 'WINDOW'}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close memory card"
          className="nw-btn nw-btn--quiet min-h-[32px] px-2 shrink-0"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <div>
        <h2 className="text-lg font-bold text-ink font-display">{card.title}</h2>
        <p className="nw-hud-label text-muted mt-0.5">{card.placeLabel}</p>
      </div>

      <div className="space-y-2 text-sm text-ink-2 leading-relaxed">
        {card.lines.map((line, i) => (
          <p key={i}>{line}</p>
        ))}
      </div>

      <div className="flex items-center justify-between gap-2 pt-2 border-t border-rule">
        <span className="nw-hud-label text-muted">{card.actionLabel}</span>
        <button
          ref={openBtnRef}
          type="button"
          onClick={() => onOpenTarget(card.target)}
          className="nw-btn nw-btn--primary shrink-0"
        >
          OPEN FILE
        </button>
      </div>
    </aside>
  );
};
