import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface HelpModalProps {
  open: boolean;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ open, onClose }) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-modal-title"
      className="fixed inset-0 z-[400] flex items-center justify-center p-4 bg-paper/20"
      onClick={onClose}
    >
      <div
        className="nw-panel-surface max-w-md w-full p-5 md:p-6 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-rule pb-3">
          <div>
            <h2 id="help-modal-title" className="text-xl font-bold text-ink font-display">
              How to walk the watch
            </h2>
            <p className="nw-hud-label text-practical mt-1">Navigation &amp; controls</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close help"
            className="nw-btn nw-btn--quiet px-2.5"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <dl className="space-y-3 text-sm">
          <div className="flex justify-between gap-4 border-b border-rule pb-2">
            <dt className="nw-hud-label text-ink shrink-0">Walk &amp; cycle</dt>
            <dd className="text-ink-2 text-right">
              Click ground, tap, or WASD / Arrows · Ride the roadster cycle at 2.2x speed (E or RIDE / Park with R)
            </dd>
          </div>
          <div className="flex justify-between gap-4 border-b border-rule pb-2">
            <dt className="nw-hud-label text-ink shrink-0">Open spot</dt>
            <dd className="text-ink-2 text-right">
              Approach or click pin, then press E or click the popup button
            </dd>
          </div>
          <div className="flex justify-between gap-4 border-b border-rule pb-2">
            <dt className="nw-hud-label text-ink shrink-0">Camera</dt>
            <dd className="text-ink-2 text-right">
              Drag to orbit, scroll or pinch to zoom, C to cycle angle
            </dd>
          </div>
          <div className="flex justify-between gap-4 border-b border-rule pb-2">
            <dt className="nw-hud-label text-ink shrink-0">Inaya</dt>
            <dd className="text-ink-2 text-right">
              Bench under the Old Tree for a zone &amp; CVE guide
            </dd>
          </div>
          <div className="flex justify-between gap-4 border-b border-rule pb-2">
            <dt className="nw-hud-label text-ink shrink-0">Dawn goal (7/7)</dt>
            <dd className="text-ink-2 text-right">
              Collect both CVEs and five writeups to clear the monsoon
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="nw-hud-label text-ink shrink-0">Sound &amp; list</dt>
            <dd className="text-ink-2 text-right">
              Mute/unmute theme or switch Classic view top-right · Esc closes
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
};
