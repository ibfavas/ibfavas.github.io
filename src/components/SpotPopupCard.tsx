import React, { useEffect, useState } from 'react';
import { X, ArrowUpRight, MessageSquare, Bike, Gamepad2 } from 'lucide-react';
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
const POPUP_H_EST = 212;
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

  const candidates: Array<{ x: number; y: number }> = [
    { x: pinX + 28, y: pinY - POPUP_H_EST * 0.55 },
    { x: pinX - POPUP_W - 28, y: pinY - POPUP_H_EST * 0.55 },
    { x: pinX - POPUP_W * 0.5, y: pinY - POPUP_H_EST - 36 },
    { x: pinX - POPUP_W * 0.5, y: pinY + 34 },
    { x: charX + 86, y: charY - POPUP_H_EST * 0.6 },
    { x: charX - POPUP_W - 86, y: charY - POPUP_H_EST * 0.6 },
  ];

  for (const cand of candidates) {
    const left = Math.min(maxLeft, Math.max(VIEW_MARGIN, cand.x));
    const top = Math.min(maxTop, Math.max(SAFE_TOP, cand.y));
    const rect = {
      left,
      right: left + POPUP_W,
      top,
      bottom: top + POPUP_H_EST,
    };
    const overlapsChar =
      rect.left < charBox.right &&
      rect.right > charBox.left &&
      rect.top < charBox.bottom &&
      rect.bottom > charBox.top;

    if (!overlapsChar) {
      return { left: Math.round(left), top: Math.round(top) };
    }
  }

  // Fallback away from the character horizontally if every direct anchor overlaps.
  const placeRight = charX < viewportW * 0.5;
  const fallbackLeft = placeRight
    ? Math.min(maxLeft, Math.max(charBox.right + 16, VIEW_MARGIN))
    : Math.max(VIEW_MARGIN, Math.min(charBox.left - POPUP_W - 16, maxLeft));
  const fallbackTop = Math.min(maxTop, Math.max(SAFE_TOP, pinY - POPUP_H_EST * 0.5));
  return { left: Math.round(fallbackLeft), top: Math.round(fallbackTop) };
}

function ActionIcon({ label }: { label: SpotPopupData['actionLabel'] }) {
  if (label === 'TALK') return <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />;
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

  return (
    <div
      className={positionClass}
      style={wrapperStyle}
      role="dialog"
      aria-label={popup.title}
      data-spot-popup={popup.id}
    >
      <div className="nw-panel-surface rounded-[14px] border-l-[3px] border-l-amber px-4 py-3.5 shadow-2xl pointer-events-auto">
        <div className="flex items-start justify-between gap-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-amber leading-5 pt-1">
            {popup.fileTab}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close popup"
            data-spot-popup-close
            className="w-11 h-11 md:w-9 md:h-9 -mr-2 -mt-1.5 rounded-lg flex items-center justify-center text-ink-3 hover:text-ink hover:bg-surface-2 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <h3 className="text-[17px] font-bold text-ink font-display leading-snug -mt-1">
          {popup.title}
        </h3>

        <div className="mt-2 space-y-1.5 text-[13px] leading-relaxed text-ink-2">
          {popup.lines.slice(0, 2).map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>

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
            <kbd className="px-1.5 py-0.5 rounded bg-surface-2 border border-border text-ink-2">
              E
            </kbd>
            <span>or click pin</span>
          </span>
        </div>
      </div>
    </div>
  );
};
