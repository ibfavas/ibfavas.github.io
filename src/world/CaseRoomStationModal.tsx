import React, { useEffect } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { caseRoomStations } from '../data/archiveData';
import type { CaseRoomStationId, PanelTarget } from '../types/nightWatch';

interface CaseRoomStationModalProps {
  open: boolean;
  onClose: () => void;
  onOpenPanel: (target: PanelTarget) => void;
  onOpenMemory: (memoryId: 'window') => void;
  onOpenDossierModal: () => void;
}

export const CaseRoomStationModal: React.FC<CaseRoomStationModalProps> = ({
  open,
  onClose,
  onOpenPanel,
  onOpenMemory,
  onOpenDossierModal,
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

  const handleStation = (id: CaseRoomStationId) => {
    const station = caseRoomStations.find((s) => s.id === id);
    if (!station) return;
    onClose();
    if (station.opensDossierModal) {
      onOpenDossierModal();
    } else if (station.memoryId) {
      onOpenMemory(station.memoryId);
    } else if (station.target) {
      onOpenPanel(station.target);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="caseroom-board-title"
      className="fixed inset-0 z-[380] flex items-center justify-center p-4 bg-paper/85"
      onClick={onClose}
    >
      <div
        className="nw-panel-surface max-w-3xl w-full p-5 md:p-7 space-y-5 max-h-[88dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-rule pb-3">
          <div>
            <h2 id="caseroom-board-title" className="text-xl md:text-2xl font-bold text-ink font-display">
              The Case Room: Station Board
            </h2>
            <p className="nw-hud-label text-practical mt-1">
              Office interior · Stage 3 3D room pending
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Case Room station board"
            className="nw-btn nw-btn--quiet px-2.5"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <p className="text-sm text-ink-2">
          Choose a station inside the Case Room to inspect its CVE dossier, Wazuh SCA hardening notes, credentials, project pegboard, or contact links.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {caseRoomStations.map((station) => (
            <button
              key={station.id}
              type="button"
              onClick={() => handleStation(station.id)}
              className="text-left border border-rule rounded-card bg-paper-2 hover:border-accent hover:bg-paper-3 p-4 space-y-2 transition-colors focus-visible:outline-2 focus-visible:outline-focus"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-bold text-ink font-display">{station.label}</h3>
                <ArrowRight className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
              </div>
              <p className="text-xs text-ink-2 leading-relaxed">{station.shortRole}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
