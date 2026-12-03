import React, { useEffect, useState } from 'react';
import * as THREE from 'three';

interface ProximityMarkerButtonProps {
  id: string;
  dataAttr: 'data-pin-id' | 'data-station-id';
  label: string;
  sublabel: string;
  highlight: boolean;
  showTitle: boolean;
  hasAnyActiveTitle?: boolean;
  reducedMotion: boolean;
  extraData?: Record<string, string>;
  onSelect: () => void;
  onTitleRef?: (el: HTMLSpanElement | null) => void;
  onButtonRef?: (el: HTMLButtonElement | null) => void;
}

export const ProximityMarkerButton: React.FC<ProximityMarkerButtonProps> = ({
  id,
  dataAttr,
  label,
  sublabel,
  highlight,
  showTitle,
  hasAnyActiveTitle = false,
  reducedMotion,
  extraData,
  onSelect,
  onTitleRef,
  onButtonRef,
}) => {
  const [rendered, setRendered] = useState(showTitle);
  const [openState, setOpenState] = useState(showTitle);

  useEffect(() => {
    if (showTitle) {
      setRendered(true);
      if (reducedMotion) {
        setOpenState(true);
        return;
      }
      const raf = window.requestAnimationFrame(() => setOpenState(true));
      return () => window.cancelAnimationFrame(raf);
    }

    setOpenState(false);
    // Handoff A -> B unmounts A immediately so strictly 1 title exists at any moment.
    if (reducedMotion || hasAnyActiveTitle) {
      setRendered(false);
      return;
    }
    const timer = window.setTimeout(() => setRendered(false), 190);
    return () => window.clearTimeout(timer);
  }, [showTitle, reducedMotion, hasAnyActiveTitle]);

  const dataProps: Record<string, string> = {
    [dataAttr]: id,
    'data-title-visible': showTitle ? 'true' : 'false',
    ...extraData,
  };

  return (
    <button
      ref={onButtonRef}
      type="button"
      {...dataProps}
      aria-label={`${label}, ${sublabel}`}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      className={`nw-prox-marker relative flex items-center justify-center w-8 h-8 rounded-full focus-visible:outline-2 focus-visible:outline-focus ${
        highlight ? 'is-highlighted' : ''
      }`}
    >
      <span className="nw-prox-dot" aria-hidden="true" />
      {rendered && (
        <span
          ref={onTitleRef}
          data-prox-title={id}
          data-open={openState ? 'true' : 'false'}
          className={`nw-prox-title ${
            reducedMotion ? 'nw-prox-title--instant' : ''
          } ${
            highlight
              ? 'bg-accent text-accent-ink border-accent font-bold'
              : 'bg-paper/95 text-ink border-rule'
          }`}
        >
          {label}
        </span>
      )}
    </button>
  );
};

// Keep an active proximity title clear of top/bottom HUD and any open SpotPopupCard.
export function clampActiveTitlePosition(
  worldPos: THREE.Vector3,
  titleEl: HTMLSpanElement,
  camera: THREE.Camera,
  viewportWidth: number,
  viewportHeight: number,
  prev: { tx: number; ty: number; vis: string } | null
): { tx: number; ty: number; vis: string } {
  worldPos.project(camera);
  if (worldPos.z > 1) {
    if (!prev || prev.vis !== 'hidden') {
      titleEl.style.visibility = 'hidden';
    }
    return { tx: prev?.tx ?? 0, ty: prev?.ty ?? 0, vis: 'hidden' };
  }

  const sx = (worldPos.x * 0.5 + 0.5) * viewportWidth;
  const sy = (-worldPos.y * 0.5 + 0.5) * viewportHeight;

  const w = titleEl.offsetWidth || 120;
  const h = titleEl.offsetHeight || 26;
  const halfW = w * 0.5;
  const padX = 12;
  const safeTop = Math.min(80, Math.max(58, Math.round(viewportHeight * 0.1)));
  let safeBottom = viewportHeight - Math.min(86, Math.max(66, Math.round(viewportHeight * 0.11)));

  const popupEl = document.querySelector('[data-spot-popup]') as HTMLElement | null;
  let popupRect: DOMRect | null = null;
  if (popupEl) {
    popupRect = popupEl.getBoundingClientRect();
    if (viewportWidth < 768 && popupRect.top < safeBottom) {
      safeBottom = Math.max(safeTop + h + 16, popupRect.top - 10);
    }
  }

  const naturalTop = sy - 34 - h;
  const targetCx = Math.min(viewportWidth - halfW - padX, Math.max(halfW + padX, sx));
  let targetTop = Math.min(safeBottom - h, Math.max(safeTop, naturalTop));

  if (popupRect && viewportWidth >= 768) {
    const tLeft = targetCx - halfW;
    const tRight = targetCx + halfW;
    if (
      tLeft < popupRect.right + 8 &&
      tRight > popupRect.left - 8 &&
      targetTop < popupRect.bottom + 8 &&
      targetTop + h > popupRect.top - 8
    ) {
      const abovePopup = popupRect.top - h - 10;
      if (abovePopup >= safeTop) {
        targetTop = abovePopup;
      }
    }
  }

  const tx = Math.round(targetCx - sx);
  const ty = Math.round(targetTop - naturalTop);

  if (!prev || prev.vis !== 'visible') {
    titleEl.style.visibility = 'visible';
  }
  if (!prev || prev.tx !== tx || prev.ty !== ty) {
    titleEl.style.setProperty('--nw-title-tx', `${tx}px`);
    titleEl.style.setProperty('--nw-title-ty', `${ty}px`);
  }

  return { tx, ty, vis: 'visible' };
}
