import React, { useEffect, useState } from 'react';
import {
  X,
  ArrowUpRight,
  MessageSquare,
  Bike,
  Gamepad2,
  DoorOpen,
  LogOut,
  Cat,
  FileText,
} from 'lucide-react';
import type { SpotPopupData } from '../data/spotPopups';

export interface SpotPopupScreenAnchor {
  pinX: number;
  pinY: number;
  charX: number;
  charY: number;
  viewportW: number;
  viewportH: number;
}

interface SpotPopupCardProps {
  popup: SpotPopupData;
  screenAnchor: SpotPopupScreenAnchor | null;
  onAction: (popup: SpotPopupData) => void;
  onClose: () => void;
}

const POPUP_W = 340;
const POPUP_H_EST = 216;
const VIEW_MARGIN = 16;
const SAFE_TOP = 74;
const SAFE_BOTTOM = 84;

function computeDesktopPopupPosition(
  anchor: SpotPopupScreenAnchor
): { left: number; top: number } {
  const { pinX, pinY, charX, charY, viewportW, viewportH } = anchor;
  const maxLeft = Math.max(VIEW_MARGIN, viewportW - POPUP_W - VIEW_MARGIN);
  const maxTop = Math.max(SAFE_TOP, viewportH - POPUP_H_EST - SAFE_BOTTOM);

  const charBox = {
    left: charX - 58,
    right: charX + 58,
    top: charY - 120,
    bottom: charY + 42,
  };

  const pinBox = {
    left: pinX - 88,
    right: pinX + 88,
    top: pinY - 90,
    bottom: pinY + 28,
  };

  const candidates: Array<{ x: number; y: number }> = [
    { x: pinX + 96, y: pinY - POPUP_H_EST * 0.5 },
    { x: pinX - POPUP_W - 96, y: pinY - POPUP_H_EST * 0.5 },
    { x: pinX - POPUP_W * 0.5, y: pinY + 38 },
    { x: pinX - POPUP_W * 0.5, y: pinY - POPUP_H_EST - 96 },
    { x: charX + 92, y: charY - POPUP_H_EST * 0.6 },
    { x: charX - POPUP_W - 92, y: charY - POPUP_H_EST * 0.6 },
  ];

  const intersects = (
    a: { left: number; right: number; top: number; bottom: number },
    b: { left: number; right: number; top: number; bottom: number }
  ) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

  for (const cand of candidates) {
    const left = Math.min(maxLeft, Math.max(VIEW_MARGIN, cand.x));
    const top = Math.min(maxTop, Math.max(SAFE_TOP, cand.y));
    const rect = {
      left,
      right: left + POPUP_W,
      top,
      bottom: top + POPUP_H_EST,
    };

    if (!intersects(rect, charBox) && !intersects(rect, pinBox)) {
      return { left: Math.round(left), top: Math.round(top) };
    }
  }

  for (const cand of candidates) {
    const left = Math.min(maxLeft, Math.max(VIEW_MARGIN, cand.x));
    const top = Math.min(maxTop, Math.max(SAFE_TOP, cand.y));
    const rect = {
      left,
      right: left + POPUP_W,
      top,
      bottom: top + POPUP_H_EST,
    };
    if (!intersects(rect, charBox)) {
      return { left: Math.round(left), top: Math.round(top) };
    }
  }

  const placeRight = charX < viewportW * 0.5;
  const fallbackLeft = placeRight
    ? Math.min(maxLeft, Math.max(charBox.right + 16, VIEW_MARGIN))
    : Math.max(VIEW_MARGIN, Math.min(charBox.left - POPUP_W - 16, maxLeft));
  const fallbackTop = Math.min(maxTop, Math.max(SAFE_TOP, pinY - POPUP_H_EST * 0.5));
  return { left: Math.round(fallbackLeft), top: Math.round(fallbackTop) };
}

function ActionIcon({ label }: { label: SpotPopupData['actionLabel'] }) {
  if (label === 'TALK') return <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />;
  if (label === 'ENTER OFFICE') return <DoorOpen className="w-4 h-4 shrink-0" aria-hidden="true" />;
  if (label === 'EXIT OFFICE') return <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />;
  if (label === 'ASK INAYA') return <Cat className="w-4 h-4 shrink-0" aria-hidden="true" />;
  if (label === 'RIDE') return <Bike className="w-4 h-4 shrink-0" aria-hidden="true" />;
  if (label === 'PLAY') return <Gamepad2 className="w-4 h-4 shrink-0" aria-hidden="true" />;
  return <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />;
}

export const SpotPopupCard: React.FC<SpotPopupCardProps> = ({
  popup,
  screenAnchor,
  onAction,
  onClose,
}) => {
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [onClose]);

  const desktopCoords =
    isDesktop && screenAnchor ? computeDesktopPopupPosition(screenAnchor) : null;

  const wrapperStyle: React.CSSProperties = desktopCoords
    ? { left: `${desktopCoords.left}px`, top: `${desktopCoords.top}px`, width: `${POPUP_W}px` }
    : {};

  const positionClass = desktopCoords
    ? 'fixed z-30 pointer-events-none'
    : 'fixed bottom-[76px] md:bottom-20 left-1/2 -translate-x-1/2 z-30 w-[min(360px,calc(100vw-24px))] pointer-events-none';

  const isThreshold = popup.variant === 'threshold';
  const isDialogue = popup.variant === 'dialogue';
  const isCompanion = popup.variant === 'companion';
  const isVehicle = popup.variant === 'vehicle';

  const cardSurfaceClass = isThreshold
    ? 'nw-panel-surface rounded-[8px] border-t-[3px] border-t-amber p-4 shadow-2xl pointer-events-auto'
    : isDialogue
    ? 'nw-panel-surface rounded-[8px] p-4 shadow-2xl pointer-events-auto border-amber/35'
    : isCompanion
    ? 'nw-panel-surface rounded-[8px] p-4 shadow-2xl pointer-events-auto'
    : isVehicle
    ? 'nw-panel-surface rounded-[8px] border-l-[3px] border-l-accent p-4 shadow-2xl pointer-events-auto'
    : 'nw-panel-surface rounded-[8px] border-l-[3px] border-l-amber p-4 shadow-2xl pointer-events-auto';

  return (
    <div
      className={positionClass}
      style={wrapperStyle}
      role="dialog"
      aria-label={popup.title}
      data-spot-popup={popup.id}
      data-spot-variant={popup.variant}
    >
      <div className={cardSurfaceClass}>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            {isThreshold && (
              <span className="w-6 h-6 rounded-card bg-amber/15 border border-amber/40 text-amber flex items-center justify-center shrink-0">
                {popup.actionLabel === 'EXIT OFFICE' ? (
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <DoorOpen className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </span>
            )}
            {isDialogue && (
              <span
                aria-hidden="true"
                className="w-6 h-6 rounded-full bg-amber/20 border border-amber/50 text-amber font-display font-bold text-xs flex items-center justify-center shrink-0"
              >
                I
              </span>
            )}
            {isCompanion && (
              <span className="w-6 h-6 rounded-full bg-accent/15 border border-accent/40 text-accent flex items-center justify-center shrink-0">
                <Cat className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            )}
            {isVehicle && (
              <span className="w-6 h-6 rounded-card bg-accent/15 border border-accent/40 text-accent flex items-center justify-center shrink-0">
                <Bike className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            )}
            {popup.variant === 'file' && (
              <FileText className="w-3.5 h-3.5 text-amber shrink-0" aria-hidden="true" />
            )}
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-amber leading-5 truncate">
              {popup.fileTab}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close popup"
            data-spot-popup-close
            className="w-11 h-11 md:w-9 md:h-9 rounded-card flex items-center justify-center text-ink-3 hover:text-ink hover:bg-surface-2 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <h3 className="text-[17px] font-bold text-ink font-display leading-snug mt-1.5">
          {popup.title}
        </h3>

        {isDialogue ? (
          <div className="mt-2 space-y-1.5">
            {popup.lines[0] && (
              <p className="text-[13px] leading-relaxed text-ink bg-surface-2/60 border border-border rounded-card px-3 py-2 italic">
                {popup.lines[0]}
              </p>
            )}
            {popup.lines[1] && (
              <p className="text-xs leading-relaxed text-ink-3">{popup.lines[1]}</p>
            )}
          </div>
        ) : (
          <div className="mt-2 space-y-1.5 text-[13px] leading-relaxed text-ink-2">
            {popup.lines.slice(0, 2).map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>
        )}

        <div className="mt-3.5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onAction(popup)}
            data-spot-popup-action
            className="nw-btn nw-btn--primary min-h-[44px] md:min-h-[38px] px-4 py-2 text-xs tracking-wide"
          >
            <ActionIcon label={popup.actionLabel} />
            <span>{popup.actionLabel}</span>
          </button>
          <span className="hidden md:inline-flex items-center gap-1.5 font-mono text-[11px] text-ink-3">
            <kbd className="px-1.5 py-0.5 rounded-card bg-surface-2 border border-border text-ink-2">
              E
            </kbd>
            <span>or click pin</span>
          </span>
        </div>
      </div>
    </div>
  );
};
