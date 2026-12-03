import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  Bike,
  BookOpen,
  BookText,
  Camera,
  ChevronDown,
  Compass,
  FileText,
  FolderKanban,
  HelpCircle,
  List,
  LogOut,
  Menu,
  Minus,
  Plus,
  ShieldAlert,
  User,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { profile, siteMeta } from '../data/archiveData';
import type { PanelTarget } from '../types/nightWatch';
import type { CameraAngle } from '../world/CameraRig';

interface HudBarProps {
  classicView: boolean;
  webglSupported: boolean;
  reducedMotion?: boolean;
  onToggleClassicView: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  collectedCount: number;
  totalDossiers: number;
  inInterior: boolean;
  isDawn?: boolean;
  isRiding?: boolean;
  nearCycle?: boolean;
  onOpenClosingCard?: () => void;
  onToggleCycle?: () => void;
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

const SunMoonToggleIcon: React.FC<{ isMorning: boolean; reducedMotion: boolean }> = ({
  isMorning,
  reducedMotion,
}) => {
  const maskId = 'nw-sun-moon-mask';
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={reducedMotion ? '' : 'nw-sun-moon-svg'}
      style={{
        transform: isMorning ? 'rotate(-18deg)' : 'rotate(0deg)',
      }}
    >
      <defs>
        <mask id={maskId}>
          <rect x="0" y="0" width="24" height="24" fill="white" />
          <circle
            cx={isMorning ? 15.5 : 26}
            cy={isMorning ? 8.5 : 4}
            r="6"
            fill="black"
          />
        </mask>
      </defs>
      <circle
        cx="12"
        cy="12"
        r={isMorning ? 7 : 4.5}
        fill={isMorning ? 'currentColor' : 'none'}
        mask={`url(#${maskId})`}
      />
      <g
        style={{
          opacity: isMorning ? 0 : 1,
          transformOrigin: '12px 12px',
          transform: isMorning ? 'scale(0.35)' : 'scale(1)',
        }}
      >
        <line x1="12" y1="2.2" x2="12" y2="4.4" />
        <line x1="12" y1="19.6" x2="12" y2="21.8" />
        <line x1="4.9" y1="4.9" x2="6.5" y2="6.5" />
        <line x1="17.5" y1="17.5" x2="19.1" y2="19.1" />
        <line x1="2.2" y1="12" x2="4.4" y2="12" />
        <line x1="19.6" y1="12" x2="21.8" y2="12" />
        <line x1="4.9" y1="19.1" x2="6.5" y2="17.5" />
        <line x1="17.5" y1="6.5" x2="19.1" y2="4.9" />
      </g>
    </svg>
  );
};

export const HudBar: React.FC<HudBarProps> = ({
  classicView,
  webglSupported,
  reducedMotion = false,
  onToggleClassicView,
  soundEnabled,
  onToggleSound,
  collectedCount,
  totalDossiers,
  inInterior,
  isDawn = false,
  isRiding = false,
  nearCycle = false,
  onOpenClosingCard,
  onToggleCycle,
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
  const [phoneMenuOpen, setPhoneMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const phoneMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!workMenuOpen && !phoneMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setWorkMenuOpen(false);
        setPhoneMenuOpen(false);
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (workMenuOpen && menuRef.current && !menuRef.current.contains(target)) {
        setWorkMenuOpen(false);
      }
      if (phoneMenuOpen && phoneMenuRef.current && !phoneMenuRef.current.contains(target)) {
        setPhoneMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onPointerDown);
    };
  }, [workMenuOpen, phoneMenuOpen]);

  const openFromMenu = (target: PanelTarget) => {
    setWorkMenuOpen(false);
    setPhoneMenuOpen(false);
    onOpenPanel(target);
  };

  const zoneBadge = classicView
    ? 'Dawn'
    : inInterior
    ? 'Room'
    : isDawn
    ? 'Dawn'
    : 'Night';

  const desktopZoneBadge = classicView
    ? 'Classic view'
    : inInterior
    ? 'Case Room'
    : isDawn
    ? 'Dawn Watch'
    : 'The Night Watch';

  return (
    <>
      <header
        className={`${
          classicView ? 'nw-dawn-hud nw-no-print sticky top-0' : 'nw-hud-bar fixed top-0 inset-x-0'
        } z-[300] pointer-events-none nw-safe-top py-2.5 md:py-4`}
      >
        <div className="mx-auto max-w-[1440px] flex items-center justify-between gap-2">
          <div className="pointer-events-auto flex items-center gap-2 min-w-0">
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
              } min-h-[40px] px-3 py-1.5 flex items-center gap-2 text-ink hover:border-accent focus-visible:outline-2 focus-visible:outline-focus min-w-0`}
              aria-label="Mohammad Favas S, return to world center"
            >
              <span className="font-display font-bold text-sm md:text-base tracking-tight text-ink truncate">
                {profile.name}
              </span>
              <span className="md:hidden font-mono text-[11px] text-practical shrink-0">
                {zoneBadge}
              </span>
              <span className="hidden md:inline nw-hud-label text-practical shrink-0">
                {desktopZoneBadge}
              </span>
            </a>
            {!classicView && inInterior && (
              <button
                type="button"
                onClick={onExitInterior}
                className="nw-btn nw-btn--practical hidden md:inline-flex"
              >
                Step outside
              </button>
            )}
          </div>

          <div className="pointer-events-auto md:hidden flex items-center gap-2 relative shrink-0" ref={phoneMenuRef}>
            {webglSupported && (
              <button
                type="button"
                data-sun-moon-toggle
                data-view-mode={classicView ? 'morning' : 'world'}
                onClick={onToggleClassicView}
                aria-pressed={classicView}
                aria-label={classicView ? 'Switch to night world' : 'Switch to morning edition'}
                className={`nw-btn w-11 h-11 p-0 flex items-center justify-center ${
                  classicView ? 'text-practical' : 'text-amber'
                }`}
              >
                <SunMoonToggleIcon isMorning={classicView} reducedMotion={reducedMotion} />
              </button>
            )}
            <button
              type="button"
              onClick={() => setPhoneMenuOpen((prev) => !prev)}
              aria-expanded={phoneMenuOpen}
              aria-controls="phone-nav-sheet"
              className="nw-btn px-3 min-h-[44px]"
            >
              {phoneMenuOpen ? (
                <X className="w-4 h-4 text-accent" aria-hidden="true" />
              ) : (
                <Menu className="w-4 h-4 text-practical" aria-hidden="true" />
              )}
              <span>{phoneMenuOpen ? 'Close' : 'Menu'}</span>
            </button>

            {phoneMenuOpen && (
              <nav
                id="phone-nav-sheet"
                aria-label="Mobile portfolio menu"
                className={`fixed top-[4.25rem] left-3 right-3 z-[350] ${
                  classicView ? 'bg-paper border border-rule rounded-card' : 'nw-panel-surface rounded-card'
                } max-h-[calc(100dvh-5.5rem)] overflow-y-auto divide-y divide-rule`}
              >
                <button
                  type="button"
                  onClick={() => openFromMenu({ kind: 'about' })}
                  className="w-full min-h-[48px] px-4 py-3 text-left nw-hud-label text-ink flex items-center justify-between hover:bg-paper-3/60"
                >
                  <span className="flex items-center gap-3">
                    <User className="w-4 h-4 text-practical shrink-0" aria-hidden="true" />
                    <span>About</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => openFromMenu({ kind: 'work-directory', tab: 'cves' })}
                  className="w-full min-h-[48px] px-4 py-3 text-left nw-hud-label text-ink flex items-center justify-between hover:bg-paper-3/60"
                >
                  <span className="flex items-center gap-3">
                    <ShieldAlert className="w-4 h-4 text-amber shrink-0" aria-hidden="true" />
                    <span>CVEs</span>
                  </span>
                  <span className="text-practical font-mono">2</span>
                </button>
                <button
                  type="button"
                  onClick={() => openFromMenu({ kind: 'work-directory', tab: 'projects' })}
                  className="w-full min-h-[48px] px-4 py-3 text-left nw-hud-label text-ink flex items-center justify-between hover:bg-paper-3/60"
                >
                  <span className="flex items-center gap-3">
                    <FolderKanban className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
                    <span>Projects</span>
                  </span>
                  <span className="text-practical font-mono">6</span>
                </button>
                <button
                  type="button"
                  onClick={() => openFromMenu({ kind: 'work-directory', tab: 'writeups' })}
                  className="w-full min-h-[48px] px-4 py-3 text-left nw-hud-label text-ink flex items-center justify-between hover:bg-paper-3/60"
                >
                  <span className="flex items-center gap-3">
                    <BookText className="w-4 h-4 text-practical shrink-0" aria-hidden="true" />
                    <span>Writeups</span>
                  </span>
                  <span className="text-practical font-mono">7</span>
                </button>
                <button
                  type="button"
                  onClick={() => openFromMenu({ kind: 'credentials' })}
                  className="w-full min-h-[48px] px-4 py-3 text-left nw-hud-label text-ink flex items-center justify-between hover:bg-paper-3/60"
                >
                  <span className="flex items-center gap-3">
                    <Award className="w-4 h-4 text-practical shrink-0" aria-hidden="true" />
                    <span>Credentials</span>
                  </span>
                </button>
                <a
                  href={siteMeta.resumePath}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setPhoneMenuOpen(false)}
                  className="w-full min-h-[48px] px-4 py-3 text-left nw-hud-label text-practical flex items-center justify-between hover:bg-paper-3/60"
                >
                  <span className="flex items-center gap-3">
                    <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Résumé (PDF)</span>
                  </span>
                </a>
                {webglSupported && (
                  <button
                    type="button"
                    onClick={() => {
                      setPhoneMenuOpen(false);
                      onToggleClassicView();
                    }}
                    className="w-full min-h-[48px] px-4 py-3 text-left nw-hud-label text-ink flex items-center justify-between hover:bg-paper-3/60"
                  >
                    <span className="flex items-center gap-3">
                      {classicView ? (
                        <Compass className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
                      ) : (
                        <List className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
                      )}
                      <span>{classicView ? 'World view' : 'Classic view'}</span>
                    </span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onToggleSound();
                    setPhoneMenuOpen(false);
                  }}
                  className="w-full min-h-[48px] px-4 py-3 text-left nw-hud-label text-ink flex items-center justify-between hover:bg-paper-3/60"
                >
                  <span className="flex items-center gap-3">
                    {soundEnabled ? (
                      <Volume2 className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
                    ) : (
                      <VolumeX className="w-4 h-4 text-muted shrink-0" aria-hidden="true" />
                    )}
                    <span>{soundEnabled ? 'Sound: On' : 'Sound: Muted'}</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPhoneMenuOpen(false);
                    onOpenHelp();
                  }}
                  className="w-full min-h-[48px] px-4 py-3 text-left nw-hud-label text-ink flex items-center justify-between hover:bg-paper-3/60"
                >
                  <span className="flex items-center gap-3">
                    <HelpCircle className="w-4 h-4 text-practical shrink-0" aria-hidden="true" />
                    <span>Help &amp; Controls</span>
                  </span>
                </button>
                {!classicView && inInterior && (
                  <button
                    type="button"
                    onClick={() => {
                      setPhoneMenuOpen(false);
                      onExitInterior();
                    }}
                    className="w-full min-h-[48px] px-4 py-3 text-left nw-hud-label text-practical flex items-center justify-between hover:bg-paper-3/60"
                  >
                    <span className="flex items-center gap-3">
                      <LogOut className="w-4 h-4 text-practical shrink-0" aria-hidden="true" />
                      <span>Step outside</span>
                    </span>
                  </button>
                )}
              </nav>
            )}
          </div>

          <nav
            aria-label="Primary portfolio shortcuts"
            className="pointer-events-auto hidden md:flex flex-wrap items-center gap-2"
          >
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
                <span>{classicView ? 'World view' : 'Classic view'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onToggleSound}
              aria-pressed={soundEnabled}
              aria-label={soundEnabled ? 'Mute Night Watch theme' : 'Play Night Watch theme'}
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
        <div className="nw-hud-bar nw-no-print fixed bottom-0 inset-x-0 z-[310] pointer-events-none nw-safe-bottom py-2.5 md:py-4">
          {inInterior && (
            <nav
              aria-label="Case Room stations"
              className="md:hidden pointer-events-auto mx-auto max-w-[1440px] mb-2 flex items-center gap-1.5 overflow-x-auto touch-pan-x nw-no-scrollbar"
            >
              <button
                type="button"
                onClick={() => onOpenPanel({ kind: 'work-directory', tab: 'cves' })}
                className="nw-btn shrink-0 px-3 min-h-[40px] text-xs"
              >
                Desk · CVEs
              </button>
              <button
                type="button"
                onClick={() => onOpenPanel({ kind: 'work-directory', tab: 'projects' })}
                className="nw-btn shrink-0 px-3 min-h-[40px] text-xs"
              >
                Map · Projects
              </button>
              <button
                type="button"
                onClick={() => onOpenPanel({ kind: 'work-directory', tab: 'writeups' })}
                className="nw-btn shrink-0 px-3 min-h-[40px] text-xs"
              >
                Shelf · Writeups
              </button>
              <button
                type="button"
                onClick={() => onOpenPanel({ kind: 'credentials' })}
                className="nw-btn shrink-0 px-3 min-h-[40px] text-xs"
              >
                Credentials
              </button>
            </nav>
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
                <BookOpen className="w-3.5 h-3.5 text-accent shrink-0" aria-hidden="true" />
                <span className="num">
                  <span className="hidden sm:inline">Dossiers </span>
                  {collectedCount}/{totalDossiers}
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
              {inInterior && (
                <button
                  type="button"
                  onClick={onExitInterior}
                  className="nw-btn nw-btn--practical md:hidden"
                >
                  Outside
                </button>
              )}
            </div>

            <div className="pointer-events-auto flex items-center justify-end gap-1.5">
              {!inInterior && (isRiding || nearCycle) && onToggleCycle && (
                <button
                  type="button"
                  data-cycle-hud-toggle
                  onClick={onToggleCycle}
                  aria-pressed={isRiding}
                  aria-label={isRiding ? 'Park cycle' : 'Ride cycle'}
                  className={isRiding ? 'nw-btn nw-btn--practical' : 'nw-btn'}
                  title={isRiding ? 'Park cycle (R)' : 'Ride roadster cycle'}
                >
                  <Bike className="w-3.5 h-3.5 text-accent shrink-0" aria-hidden="true" />
                  <span>{isRiding ? 'Park' : 'Ride'}</span>
                </button>
              )}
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
                className="nw-btn hidden md:inline-flex"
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
                className="nw-btn px-2.5 hidden md:inline-flex"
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
