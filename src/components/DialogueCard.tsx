import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import type { DialogueNode } from '../data/dialogueData';

interface DialogueCardProps {
  node: DialogueNode;
  reducedMotion: boolean;
  onSelectOption: (optionId: string) => void;
  onClose: () => void;
}

export const DialogueCard: React.FC<DialogueCardProps> = ({
  node,
  reducedMotion,
  onSelectOption,
  onClose,
}) => {
  const [visibleChars, setVisibleChars] = useState<number>(() =>
    reducedMotion ? node.line.length : 0
  );
  const firstBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (reducedMotion) {
      setVisibleChars(node.line.length);
      return;
    }
    setVisibleChars(0);
    const timer = window.setInterval(() => {
      setVisibleChars((prev) => {
        if (prev >= node.line.length) {
          window.clearInterval(timer);
          return prev;
        }
        return prev + 2;
      });
    }, 18);
    return () => window.clearInterval(timer);
  }, [node.id, node.line, reducedMotion]);

  useEffect(() => {
    firstBtnRef.current?.focus();
  }, [node.id]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const displayedText =
    visibleChars >= node.line.length ? node.line : node.line.slice(0, visibleChars);

  return (
    <aside
      role="dialog"
      aria-label={`${node.speaker} dialogue`}
      className="fixed bottom-20 md:bottom-16 left-1/2 -translate-x-1/2 z-[285] w-[calc(100%-1.5rem)] max-w-lg max-h-[calc(100dvh-9rem)] overflow-y-auto nw-panel-surface rounded-[8px] border-l-2 border-l-accent p-4 md:p-5 space-y-3"
    >
      <div className="flex items-center justify-between gap-2 border-b border-rule pb-2">
        <div className="flex items-center gap-2">
          <span className="nw-hud-label text-accent font-bold">{node.speaker}</span>
          <span className="nw-hud-label text-muted">{node.topicLabel}</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialogue"
          className="nw-btn nw-btn--quiet min-h-[36px] px-2.5"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <p
        aria-live="polite"
        className="text-sm text-ink leading-relaxed min-h-[3.25rem]"
      >
        {displayedText}
      </p>

      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-rule">
        {node.options.map((opt, idx) => (
          <button
            key={opt.id}
            ref={idx === 0 ? firstBtnRef : undefined}
            type="button"
            onClick={() => {
              if (visibleChars < node.line.length && !reducedMotion) {
                setVisibleChars(node.line.length);
              }
              onSelectOption(opt.id);
            }}
            className={
              opt.action === 'open-closing'
                ? 'nw-btn nw-btn--primary text-left'
                : 'nw-btn text-left'
            }
          >
            {opt.label}
          </button>
        ))}
      </div>
    </aside>
  );
};
