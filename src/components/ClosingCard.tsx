import React, { useEffect, useRef } from 'react';
import { Check, ExternalLink, FileText, Mail, RotateCcw, X } from 'lucide-react';
import { DOSSIER_SLUGS, profile, siteMeta } from '../data/archiveData';
import { writeupsBySlug } from '../data/writeupsData';
import type { DossierSlug } from '../types/nightWatch';

interface ClosingCardProps {
  open: boolean;
  collected: DossierSlug[];
  onWalkAgain: () => void;
  onOpenMorningEdition?: () => void;
  onDismiss: () => void;
}

export const ClosingCard: React.FC<ClosingCardProps> = ({
  open,
  collected,
  onWalkAgain,
  onOpenMorningEdition,
  onDismiss,
}) => {
  const walkAgainRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    walkAgainRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onDismiss();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onDismiss]);

  if (!open) return null;

  const collectedSet = new Set(collected);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="closing-card-title"
      className="fixed inset-0 z-[410] flex items-center justify-center p-4 bg-paper/20"
      onClick={onDismiss}
    >
      <div
        className="nw-panel-surface rounded-[8px] border-t-2 border-t-practical max-w-lg w-full p-5 md:p-6 space-y-4 max-h-[88dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 border-b border-rule pb-2">
          <span className="nw-hud-label text-practical">DAWN LOG // THE NIGHT WATCH</span>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="CLOSE FILE"
            className="nw-btn nw-btn--quiet px-2.5 min-h-[36px]"
          >
            <span className="font-mono text-xs">CLOSE FILE</span>
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="closing-card-title" className="text-2xl font-bold text-ink font-display">
              {profile.name}
            </h2>
            <p className="nw-hud-label text-muted mt-0.5">{profile.location}</p>
          </div>
          <span className="nw-case-stamp nw-case-stamp--accent nw-stamp-anim shrink-0">
            WATCH COMPLETE
          </span>
        </div>

        <p className="text-sm text-ink-2 leading-relaxed">{profile.contactIntro}</p>

        <ul className="divide-y divide-rule border-y border-rule" aria-label="Collected dossiers">
          {DOSSIER_SLUGS.map((slug, idx) => {
            const entry = writeupsBySlug.get(slug);
            if (!entry) return null;
            const logged = collectedSet.has(slug);
            const num = String(idx + 1).padStart(2, '0');
            return (
              <li key={slug} className="py-2 flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="font-mono text-practical num shrink-0">{num}</span>
                  <span className="text-ink truncate">{entry.title}</span>
                </div>
                <span className="inline-flex items-center gap-1 font-mono text-accent shrink-0">
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  {logged ? 'LOGGED' : 'READ'}
                </span>
              </li>
            );
          })}
        </ul>

        <div className="flex flex-wrap gap-2 pt-1">
          <a
            href={siteMeta.resumePath}
            target="_blank"
            rel="noopener noreferrer"
            className="nw-btn nw-btn--practical"
          >
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Download résumé (PDF)</span>
          </a>
          <a href={`mailto:${profile.contact.email}`} className="nw-btn">
            <Mail className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{profile.contact.email}</span>
          </a>
          <a
            href={profile.contact.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="nw-btn"
          >
            <span>LinkedIn</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-rule">
          {onOpenMorningEdition && (
            <button
              type="button"
              onClick={onOpenMorningEdition}
              className="nw-btn nw-btn--practical"
            >
              <span>READ THE MORNING EDITION</span>
            </button>
          )}
          <button
            ref={walkAgainRef}
            type="button"
            onClick={onWalkAgain}
            className="nw-btn nw-btn--primary ml-auto"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>WALK AGAIN</span>
          </button>
        </div>
      </div>
    </div>
  );
};
