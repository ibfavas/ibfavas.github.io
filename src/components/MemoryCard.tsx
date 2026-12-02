import React from 'react';
import { X } from 'lucide-react';
import type { MemoryCardData, PanelTarget } from '../types/nightWatch';

interface MemoryCardProps {
  card: MemoryCardData;
  onClose: () => void;
  onOpenTarget: (target: PanelTarget) => void;
}

export const MemoryCard: React.FC<MemoryCardProps> = ({
  card,
  onClose,
  onOpenTarget,
}) => {
  return (
    <aside
      aria-label={card.title}
      className="fixed bottom-16 left-1/2 -translate-x-1/2 z-[280] w-[calc(100%-1.5rem)] max-w-md nw-panel-surface border-l-2 border-l-practical p-4 md:p-5 space-y-3"
    >
      <div className="flex items-center justify-between gap-2 border-b border-rule pb-2">
        <span className="nw-hud-label text-practical">
          FIELD NOTE // {card.id === 'home' ? 'HOME' : card.id === 'old-tree' ? 'OLD TREE' : 'WINDOW'}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close memory card"
          className="nw-btn nw-btn--quiet min-h-[32px] px-2"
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

      <div className="flex items-center justify-end gap-2 pt-2 border-t border-rule">
        <button
          type="button"
          onClick={() => onOpenTarget(card.target)}
          className="nw-btn nw-btn--primary"
        >
          {card.actionLabel}
        </button>
      </div>
    </aside>
  );
};
