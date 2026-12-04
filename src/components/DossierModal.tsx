import React, { useEffect } from 'react';
import { Check, FileText, X } from 'lucide-react';
import { DOSSIER_SLUGS } from '../data/archiveData';
import { writeupsBySlug } from '../data/writeupsData';
import type { DossierSlug, PanelTarget } from '../types/nightWatch';

interface DossierModalProps {
  open: boolean;
  collected: DossierSlug[];
  onClose: () => void;
  onSelectDossier: (target: PanelTarget) => void;
}

export const DossierModal: React.FC<DossierModalProps> = ({
  open,
  collected,
  onClose,
  onSelectDossier,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const collectedSet = new Set(collected);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dossier-modal-title"
      className="fixed inset-0 z-[400] flex items-center justify-center p-4 bg-paper/20"
      onClick={onClose}
    >
      <div
        className="nw-panel-surface border-t-2 border-t-practical max-w-xl w-full p-5 md:p-6 space-y-4 max-h-[85dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 border-b border-rule pb-2">
          <span className="nw-hud-label text-practical">NIGHT WATCH // DOSSIER LEDGER</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dossier ledger"
            className="nw-btn nw-btn--quiet px-2.5 min-h-[32px]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-baseline justify-between gap-3">
          <h2
            id="dossier-modal-title"
            className="text-xl font-bold text-ink font-display num"
          >
            Dossiers collected: {collected.length} of {DOSSIER_SLUGS.length}
          </h2>
          <span key={collected.length} className="nw-case-stamp nw-stamp-anim">
            {collected.length}/{DOSSIER_SLUGS.length} LOGGED
          </span>
        </div>

        <p className="text-sm text-ink-2">
          Two NLTK vulnerability disclosures and five engineering writeups. Opening a dossier logs it in your watch record.
        </p>

        <ul className="divide-y divide-rule border-y border-rule">
          {DOSSIER_SLUGS.map((slug, idx) => {
            const entry = writeupsBySlug.get(slug);
            if (!entry) return null;
            const found = collectedSet.has(slug);
            const num = String(idx + 1).padStart(2, '0');
            return (
              <li key={slug}>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectDossier({ kind: 'writeup', slug });
                  }}
                  className="w-full text-left px-3 py-3 flex items-center justify-between gap-3 hover:bg-paper-2 focus-visible:outline-2 focus-visible:outline-focus"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="nw-hud-label text-practical num pt-0.5 shrink-0">
                      {num}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink truncate">{entry.title}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <FileText className="w-3.5 h-3.5 text-muted shrink-0" aria-hidden="true" />
                        <span className="nw-hud-label text-muted">{entry.kind}</span>
                      </div>
                    </div>
                  </div>
                  <span
                    className={`nw-hud-label shrink-0 ${
                      found ? 'text-accent' : 'text-muted'
                    }`}
                  >
                    {found ? (
                      <span className="inline-flex items-center gap-1">
                        <Check className="w-3 h-3" aria-hidden="true" />
                        Found
                      </span>
                    ) : (
                      'Missing'
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};
