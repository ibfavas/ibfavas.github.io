import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Camera,
  ChevronDown,
  Compass,
  FileText,
  HelpCircle,
  List,
  Minus,
  Plus,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { profile, siteMeta } from '../data/archiveData';
import type { PanelTarget } from '../types/nightWatch';
import type { CameraAngle } from '../world/CameraRig';
import type { InteriorPin } from '../world/worldLayout';

interface HudBarProps {
  classicView: boolean;
  webglSupported: boolean;
  onToggleClassicView: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  collectedCount: number;
  totalDossiers: number;
  inInterior: boolean;
  isDawn?: boolean;
  nearbyStation?: InteriorPin | null;
  onOpenNearbyStation?: () => void;
  onOpenClosingCard?: () => void;
  onSprintHoldChange?: (active: boolean) => void;
  cameraAngle: CameraAngle;
  onCycleCameraAngle: () => void;
  onOpenPanel: (target: PanelTarget) => void;
  onOpenDossierModal: () => void;
  onOpenHelp: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onSeeWholeWorld: () => void;
  onBackToFavas: () => void;
  onExitInterior: () => void;
}

export const HudBar: React.FC<HudBarProps> = ({
  classicView,
  webglSupported,
  onToggleClassicView,
  soundEnabled,
  onToggleSound,
  collectedCount,
  totalDossiers,
  inInterior,
  isDawn = false,
  nearbyStation,
  onOpenNearbyStation,
  onOpenClosingCard,
  onSprintHoldChange,
  cameraAngle,
  onCycleCameraAngle,
  onOpenPanel,
  onOpenDossierModal,
  onOpenHelp,
  onZoomIn,
  onZoomOut,
  onSeeWholeWorld,
  onBackToFavas,
  onExitInterior,
}) => {
  const [workMenuOpen, setWorkMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!workMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setWorkMenuOpen(false);
    };
    const onPointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setWorkMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onPointerDown);
    };
  }, [workMenuOpen]);

  const openFromMenu = (target: PanelTarget) => {
    setWorkMenuOpen(false);
    onOpenPanel(target);
  };

  return (
    <>
      <header
        className={`${
          classicView ? 'nw-dawn-hud nw-no-print sticky top-0' : 'nw-hud-bar fixed top-0 inset-x-0'
        } z-[300] pointer-events-none px-3 py-3 md:px-6 md:py-4`}
      >
        <div className="mx-auto max-w-[1440px] flex flex-wrap items-center justify-between gap-2">
          <div className="pointer-events-auto flex items-center gap-2">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                if (inInterior) onExitInterior();
                onBackToFavas();
              }}
              className={`${
                classicView
                  ? 'border border-rule bg-paper-2 rounded-card'
                  : 'nw-hud-glass'
              } px-3 py-2 flex items-center gap-2.5 text-ink hover:border-accent focus-visible:outline-2 focus-visible:outline-focus`}
              aria-label="Mohammad Favas S, return to world center"
            >
              <span className="font-display font-bold text-base tracking-tight text-ink">
                {profile.name}
              </span>
              <span className="hidden sm:inline nw-hud-label text-practical">
                {classicView
                  ? 'Classic view'
                  : inInterior
                  ? 'Case Room'
                  : isDawn
                  ? 'Dawn Watch'
                  : 'The Night Watch'}
              </span>
            </a>
            {!classicView && inInterior && (
              <button
                type="button"
                onClick={onExitInterior}
                className="nw-btn nw-btn--practical"
              >
                Step outside
              </button>
            )}
          </div>

          <nav aria-label="Primary portfolio shortcuts" className="pointer-events-auto flex flex-wrap items-center gap-1.5 md:gap-2">
            <button
              type="button"
              onClick={() => onOpenPanel({ kind: 'about' })}
              className="nw-btn"
            >
              <User className="w-3.5 h-3.5 text-practical" aria-hidden="true" />
              <span>About</span>
            </button>

            <div className="relative" ref={menuRef}>
              <button
                type="button"
                aria-expanded={workMenuOpen}
                aria-haspopup="menu"
                onClick={() => setWorkMenuOpen((prev) => !prev)}
                className="nw-btn"
              >
                <span>Work</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-accent transition-transform ${workMenuOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>
              {workMenuOpen && (
                <div
                  role="menu"
                  aria-label="Work categories"
                  className={`absolute right-0 mt-2 w-52 ${
                    classicView ? 'bg-paper border border-rule rounded-card' : 'nw-panel-surface'
                  } p-1.5 z-[350]`}
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => openFromMenu({ kind: 'work-directory', tab: 'cves' })}
                    className="w-full text-left px-3 py-2.5 nw-hud-label text-ink hover:bg-paper-3 hover:text-accent flex items-center justify-between"
                  >
                    <span>CVEs</span>
                    <span className="text-practical">2</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => openFromMenu({ kind: 'work-directory', tab: 'projects' })}
                    className="w-full text-left px-3 py-2.5 nw-hud-label text-ink hover:bg-paper-3 hover:text-accent flex items-center justify-between"
                  >
                    <span>Projects</span>
                    <span className="text-practical">6</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => openFromMenu({ kind: 'work-directory', tab: 'writeups' })}
                    className="w-full text-left px-3 py-2.5 nw-hud-label text-ink hover:bg-paper-3 hover:text-accent flex items-center justify-between"
                  >
                    <span>Writeups</span>
                    <span className="text-practical">7</span>
                  </button>
                  <div className="my-1 border-t border-rule" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => openFromMenu({ kind: 'credentials' })}
                    className="w-full text-left px-3 py-2.5 nw-hud-label text-ink-2 hover:bg-paper-3 hover:text-accent whitespace-nowrap"
                  >
                    Credentials
                  </button>
                </div>
              )}
            </div>

            <a
              href={siteMeta.resumePath}
              target="_blank"
              rel="noopener noreferrer"
              className="nw-btn nw-btn--practical"
            >
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Résumé</span>
            </a>

            {webglSupported && (
              <button
                type="button"
                onClick={onToggleClassicView}
                aria-pressed={classicView}
                className="nw-btn"
              >
                {classicView ? (
                  <Compass className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                ) : (
                  <List className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">{classicView ? 'World view' : 'Classic view'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onToggleSound}
              aria-pressed={soundEnabled}
              aria-label={soundEnabled ? 'Mute ambient rain' : 'Unmute ambient rain'}
              className="nw-btn px-2.5"
              title={soundEnabled ? 'Sound on' : 'Sound muted'}
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-accent" aria-hidden="true" />
              ) : (
                <VolumeX className="w-4 h-4 text-muted" aria-hidden="true" />
              )}
            </button>
          </nav>
        </div>
      </header>

      {!classicView && (
        <div className="nw-hud-bar nw-no-print fixed bottom-0 inset-x-0 z-[250] pointer-events-none px-3 py-3 md:px-6 md:py-4">
          {inInterior && nearbyStation && onOpenNearbyStation && (
            <div className="mx-auto max-w-[1440px] flex justify-center mb-2">
              <button
                type="button"
                onClick={onOpenNearbyStation}
                className="pointer-events-auto nw-btn nw-btn--primary"
              >
                <span>{nearbyStation.label}</span>
                <span className="font-mono text-xs ml-1.5 opacity-90">[E] OPEN</span>
              </button>
            </div>
          )}
          <div className="mx-auto max-w-[1440px] flex items-end justify-between gap-2">
            <div className="pointer-events-auto flex items-center gap-1.5">
              <button
                key={collectedCount}
                type="button"
                onClick={onOpenDossierModal}
                className={`nw-btn ${collectedCount > 0 ? 'nw-counter-tick' : ''}`}
                aria-label={`Dossiers collected: ${collectedCount} of ${totalDossiers}`}
              >
                <BookOpen className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                <span className="num">
                  Dossiers {collectedCount}/{totalDossiers}
                </span>
              </button>
              {isDawn && onOpenClosingCard && (
                <button
                  type="button"
                  onClick={onOpenClosingCard}
                  className="nw-btn nw-btn--practical"
                >
                  <span className="font-mono text-xs">Watch complete</span>
                </button>
              )}
              {!inInterior && onSprintHoldChange && (
                <button
                  type="button"
                  onPointerDown={() => onSprintHoldChange(true)}
                  onPointerUp={() => onSprintHoldChange(false)}
                  onPointerLeave={() => onSprintHoldChange(false)}
                  onPointerCancel={() => onSprintHoldChange(false)}
                  className="nw-btn"
                  title="Hold to sprint (or hold Shift)"
                  aria-label="Hold to sprint"
                >
                  <span className="font-mono text-xs text-practical">Sprint</span>
                </button>
              )}
            </div>

            <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={onCycleCameraAngle}
                className="nw-btn"
                title="Cycle camera angle (C)"
                aria-label={`Camera angle: ${cameraAngle}. Click or press C to cycle`}
              >
                <Camera className="w-3.5 h-3.5 text-practical" aria-hidden="true" />
                <span>
                  {cameraAngle === 'follow'
                    ? 'Follow'
                    : cameraAngle === 'watchtower'
                    ? 'Watchtower'
                    : 'Street'}
                </span>
              </button>
              <button
                type="button"
                onClick={onSeeWholeWorld}
                className="nw-btn hidden md:inline-flex"
              >
                See the whole world
              </button>
              <button
                type="button"
                onClick={onBackToFavas}
                className="nw-btn"
              >
                Back to Favas
              </button>
              <div className="flex items-center">
                <button
                  type="button"
                  onClick={onZoomOut}
                  aria-label="Zoom out"
                  className="nw-btn rounded-r-none border-r-0 px-2.5"
                >
                  <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onZoomIn}
                  aria-label="Zoom in"
                  className="nw-btn rounded-l-none px-2.5"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
              <button
                type="button"
                onClick={onOpenHelp}
                aria-label="Controls and help"
                className="nw-btn px-2.5"
              >
                <HelpCircle className="w-4 h-4 text-practical" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
