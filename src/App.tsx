import React, { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ClassicView } from './components/ClassicView';
import { DialogueCard } from './components/DialogueCard';
import { HudBar } from './components/HudBar';
import { NightWatchLoader } from './components/NightWatchLoader';
import { SpotPopupCard, type SpotPopupScreenAnchor } from './components/SpotPopupCard';
import { WelcomeCard } from './components/WelcomeCard';
import {
  DOSSIER_SLUGS,
  resolveHashToTarget,
  siteMeta,
  targetToHash,
} from './data/archiveData';
import { getInayaEntryNodeId, getInayaNode } from './data/dialogueData';
import type { SpotPopupData } from './data/spotPopups';
import { writeupsBySlug } from './data/writeupsData';
import { soundEngine } from './lib/soundEngine';
import { completeBeaconSplash, registerBeaconFallbackHandler } from './lib/beaconSplash';
import {
  isClassicDeepLink,
  loadInitialClassicView,
  saveViewModePreference,
} from './lib/classicRoute';
import { useReducedMotion } from './lib/useReducedMotion';
import { isWebGLAvailable } from './lib/webglCheck';
import type { DossierSlug, MiniGameId, PanelTarget } from './types/nightWatch';
import type { CameraAngle, CameraCommand } from './world/CameraRig';

const NightWatchCanvas = React.lazy(() =>
  import('./world/NightWatchCanvas').then((m) => ({ default: m.NightWatchCanvas }))
);
const WorkPanel = React.lazy(() =>
  import('./components/WorkPanel').then((m) => ({ default: m.WorkPanel }))
);
const FairgroundGamesModal = React.lazy(() =>
  import('./components/FairgroundGamesModal').then((m) => ({ default: m.FairgroundGamesModal }))
);
const DossierModal = React.lazy(() =>
  import('./components/DossierModal').then((m) => ({ default: m.DossierModal }))
);
const HelpModal = React.lazy(() =>
  import('./components/HelpModal').then((m) => ({ default: m.HelpModal }))
);
const ClosingCard = React.lazy(() =>
  import('./components/ClosingCard').then((m) => ({ default: m.ClosingCard }))
);
const PerfOverlay = React.lazy(() =>
  import('./components/PerfOverlay').then((m) => ({ default: m.PerfOverlay }))
);

const DOSSIER_STORAGE_KEY = 'nightwatch.dossiers.v1';
const SOUND_STORAGE_KEY = 'nightwatch.sound.v1';

function loadSoundPreference(): boolean {
  try {
    return window.localStorage.getItem(SOUND_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function loadCollectedDossiers(): DossierSlug[] {
  try {
    const raw = window.localStorage.getItem(DOSSIER_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((slug): slug is DossierSlug =>
      DOSSIER_SLUGS.includes(slug as DossierSlug)
    );
  } catch {
    return [];
  }
}

const WriteupRouteRedirect: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  if (slug && writeupsBySlug.has(slug as DossierSlug)) {
    return <Navigate to={`/#${slug}`} replace />;
  }
  return <Navigate to="/#writeups" replace />;
};

class CanvasErrorBoundary extends React.Component<
  { onError: () => void; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

const NightWatchShell: React.FC<{ initialTarget?: PanelTarget | null }> = ({ initialTarget }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const [webglSupported] = useState<boolean>(() => isWebGLAvailable());
  const [classicView, setClassicView] = useState<boolean>(() =>
    loadInitialClassicView(isWebGLAvailable())
  );
  const [worldRequested, setWorldRequested] = useState<boolean>(
    () => !loadInitialClassicView(isWebGLAvailable()) && isWebGLAvailable()
  );
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => loadSoundPreference());

  const [collectedDossiers, setCollectedDossiers] = useState<DossierSlug[]>(() =>
    loadCollectedDossiers()
  );
  const [closingCardOpen, setClosingCardOpen] = useState(false);
  const prevDossierCountRef = useRef(collectedDossiers.length);

  const [panelTarget, setPanelTarget] = useState<PanelTarget | null>(() => {
    return resolveHashToTarget(window.location.hash) ?? initialTarget ?? null;
  });

  const [showWelcome, setShowWelcome] = useState<boolean>(() => {
    const hasHash = Boolean(resolveHashToTarget(window.location.hash));
    return !hasHash && !initialTarget && webglSupported && !isClassicDeepLink();
  });

  const [inInterior, setInInterior] = useState(false);
  const [cameraAngle, setCameraAngle] = useState<CameraAngle>('follow');
  const [cameraCommand, setCameraCommand] = useState<CameraCommand | null>(null);
  const [activePopup, setActivePopup] = useState<SpotPopupData | null>(null);
  const [popupAnchor, setPopupAnchor] = useState<SpotPopupScreenAnchor | null>(null);
  const [dismissedPopupId, setDismissedPopupId] = useState<string | null>(null);
  const [inayaNodeId, setInayaNodeId] = useState<string | null>(null);
  const [dossierModalOpen, setDossierModalOpen] = useState(false);
  const [activeGame, setActiveGame] = useState<MiniGameId | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [perfOverlayEnabled] = useState<boolean>(
    () =>
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('perf') === '1'
  );
  const [worldCoreReady, setWorldCoreReady] = useState(false);
  const [loadStageLine, setLoadStageLine] = useState('Lighting the lamps…');
  const initialClassicRef = useRef(classicView);
  const classicViewRef = useRef(classicView);
  classicViewRef.current = classicView;
  const readScrollYRef = useRef(0);
  const pendingReadScrollRestoreRef = useRef(false);
  const [viewWashDir, setViewWashDir] = useState<'to-read' | 'to-3d' | null>(null);
  const [isRiding, setIsRiding] = useState(false);
  const [nearCycle, setNearCycle] = useState(false);
  const [dawnProgress, setDawnProgress] = useState<number>(() =>
    collectedDossiers.length >= DOSSIER_SLUGS.length ? 1 : 0
  );
  const [dawnWhisperOpen, setDawnWhisperOpen] = useState(false);
  const dawnTimersRef = useRef<{ raf: number | null; timers: number[] }>({ raf: null, timers: [] });
  const washTimersRef = useRef<{ swap: number | null; clear: number | null }>({
    swap: null,
    clear: null,
  });

  const inayaNode = useMemo(
    () =>
      inayaNodeId
        ? getInayaNode(inayaNodeId, collectedDossiers.length, DOSSIER_SLUGS.length)
        : null,
    [inayaNodeId, collectedDossiers.length]
  );

  const inayaDawnWhisper = useMemo(
    () => getInayaNode('intro-dawn', DOSSIER_SLUGS.length, DOSSIER_SLUGS.length).line,
    []
  );

  const isDawn = collectedDossiers.length >= DOSSIER_SLUGS.length;

  const clearDawnSequence = useCallback(() => {
    if (dawnTimersRef.current.raf !== null) {
      window.cancelAnimationFrame(dawnTimersRef.current.raf);
      dawnTimersRef.current.raf = null;
    }
    dawnTimersRef.current.timers.forEach((id) => window.clearTimeout(id));
    dawnTimersRef.current.timers = [];
  }, []);

  useEffect(() => {
    soundEngine.setEnabled(soundEnabled, false);
    if (!soundEnabled) return;
    const onGesture = () => soundEngine.unlockFromGesture();
    window.addEventListener('pointerdown', onGesture, { once: true });
    window.addEventListener('keydown', onGesture, { once: true });
    return () => {
      window.removeEventListener('pointerdown', onGesture);
      window.removeEventListener('keydown', onGesture);
    };
  }, [soundEnabled]);

  useEffect(() => {
    soundEngine.setDucked(
      Boolean(
        panelTarget ||
          dossierModalOpen ||
          activeGame ||
          helpOpen ||
          closingCardOpen ||
          inayaNodeId ||
          inInterior ||
          classicView
      )
    );
  }, [
    panelTarget,
    dossierModalOpen,
    activeGame,
    helpOpen,
    closingCardOpen,
    inayaNodeId,
    inInterior,
    classicView,
  ]);

  useEffect(() => {
    soundEngine.setDawnLevel(dawnProgress);
  }, [dawnProgress]);

  useEffect(() => {
    return () => clearDawnSequence();
  }, [clearDawnSequence]);

  useEffect(() => {
    const prev = prevDossierCountRef.current;
    const next = collectedDossiers.length;
    prevDossierCountRef.current = next;
    if (next > prev) {
      soundEngine.playStampThock();
      if (prev < DOSSIER_SLUGS.length && next >= DOSSIER_SLUGS.length) {
        clearDawnSequence();
        const totalMs = reducedMotion ? 550 : 8000;
        const startTime = performance.now();

        const step = (now: number) => {
          const p = Math.min(1, (now - startTime) / totalMs);
          setDawnProgress(p);
          if (p < 1) {
            dawnTimersRef.current.raf = window.requestAnimationFrame(step);
          } else {
            dawnTimersRef.current.raf = null;
          }
        };
        dawnTimersRef.current.raf = window.requestAnimationFrame(step);

        const closeTimer = window.setTimeout(
          () => {
            setPanelTarget(null);
            setDossierModalOpen(false);
            setActivePopup(null);
            if (window.location.hash || window.location.pathname !== '/') {
              navigate('/', { replace: true });
            }
          },
          reducedMotion ? 120 : 420
        );
        dawnTimersRef.current.timers.push(closeTimer);

        if (!reducedMotion) {
          const whisperOn = window.setTimeout(() => {
            setDawnWhisperOpen(true);
            soundEngine.playDawnChirp(1);
          }, 3400);
          const chirpTwo = window.setTimeout(() => {
            soundEngine.playDawnChirp(2);
          }, 5600);
          const finishTimer = window.setTimeout(() => {
            setDawnWhisperOpen(false);
            setDawnProgress(1);
            setClosingCardOpen(true);
          }, 8000);
          dawnTimersRef.current.timers.push(whisperOn, chirpTwo, finishTimer);
        } else {
          const finishTimer = window.setTimeout(() => {
            setDawnProgress(1);
            setClosingCardOpen(true);
          }, 650);
          dawnTimersRef.current.timers.push(finishTimer);
        }
      }
    }
  }, [collectedDossiers.length, clearDawnSequence, navigate, reducedMotion]);

  const handleToggleSound = useCallback(() => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    try {
      window.localStorage.setItem(SOUND_STORAGE_KEY, String(next));
    } catch {
    }
    soundEngine.setEnabled(next, next);
  }, [soundEnabled]);

  const handleWalkAgain = useCallback(() => {
    clearDawnSequence();
    setDawnWhisperOpen(false);
    setDawnProgress(0);
    setClosingCardOpen(false);
    setPanelTarget(null);
    setActivePopup(null);
    setDismissedPopupId(null);
    setInayaNodeId(null);
    prevDossierCountRef.current = 0;
    setCollectedDossiers([]);
    try {
      window.localStorage.removeItem(DOSSIER_STORAGE_KEY);
    } catch {
    }
    if (window.location.hash || location.pathname !== '/') {
      navigate('/', { replace: true });
    }
  }, [clearDawnSequence, location.pathname, navigate]);

  const recordDossierIfNeeded = useCallback((target: PanelTarget | null) => {
    if (target?.kind === 'writeup') {
      setCollectedDossiers((prev) => {
        if (prev.includes(target.slug)) return prev;
        const next = [...prev, target.slug];
        try {
          window.localStorage.setItem(DOSSIER_STORAGE_KEY, JSON.stringify(next));
        } catch {
        }
        return next;
      });
    }
  }, []);

  useEffect(() => {
    if (panelTarget) {
      recordDossierIfNeeded(panelTarget);
    }
  }, [panelTarget, recordDossierIfNeeded]);

  useEffect(() => {
    if (panelTarget?.kind === 'writeup') {
      const entry = writeupsBySlug.get(panelTarget.slug);
      document.title = entry ? `${entry.title} | Mohammad Favas S` : siteMeta.homeTitle;
      return;
    }
    if (panelTarget?.kind === 'work-directory' && panelTarget.tab === 'projects') {
      document.title = siteMeta.projectsTitle;
      return;
    }
    if (panelTarget?.kind === 'work-directory' && panelTarget.tab === 'writeups') {
      document.title = siteMeta.writeupsTitle;
      return;
    }
    document.title = siteMeta.homeTitle;
  }, [panelTarget]);

  useEffect(() => {
    const fromHash = resolveHashToTarget(location.hash);
    if (fromHash) {
      setPanelTarget(fromHash);
      setShowWelcome(false);
      recordDossierIfNeeded(fromHash);
    } else if (location.pathname === '/projects') {
      setPanelTarget({ kind: 'work-directory', tab: 'projects' });
      setShowWelcome(false);
    } else if (location.pathname === '/writeups') {
      setPanelTarget({ kind: 'work-directory', tab: 'writeups' });
      setShowWelcome(false);
    }
  }, [location.pathname, location.hash, recordDossierIfNeeded]);

  const openPanel = useCallback(
    (target: PanelTarget) => {
      setShowWelcome(false);
      setActivePopup(null);
      setInayaNodeId(null);
      setPanelTarget(target);
      recordDossierIfNeeded(target);
      const nextHash = targetToHash(target);
      if (nextHash && window.location.hash !== nextHash) {
        navigate(`/${nextHash}`, { replace: false });
      }
    },
    [navigate, recordDossierIfNeeded]
  );

  const closePanel = useCallback(() => {
    setPanelTarget(null);
    if (window.location.hash || location.pathname !== '/') {
      navigate('/', { replace: true });
    }
  }, [location.pathname, navigate]);

  const handleOpenInaya = useCallback(
    (entryNodeId?: string) => {
      setShowWelcome(false);
      setActivePopup(null);
      setInayaNodeId(
        entryNodeId ?? getInayaEntryNodeId(collectedDossiers.length, DOSSIER_SLUGS.length)
      );
    },
    [collectedDossiers.length]
  );

  const handleOpenPopup = useCallback((popup: SpotPopupData) => {
    setShowWelcome(false);
    setActivePopup((prev) => (prev?.id === popup.id ? prev : popup));
  }, []);

  const handleClosePopup = useCallback((popupId?: string) => {
    setActivePopup((prev) => {
      const idToDismiss = popupId ?? prev?.id ?? null;
      if (idToDismiss) {
        setDismissedPopupId(idToDismiss);
      }
      return null;
    });
  }, []);

  const handleExecutePopupAction = useCallback(
    (popup: SpotPopupData) => {
      setActivePopup(null);
      if (popup.action.kind === 'enter-interior') {
        setShowWelcome(false);
        setInayaNodeId(null);
        setIsRiding(false);
        setInInterior(true);
        return;
      }
      if (popup.action.kind === 'mount-cycle') {
        setShowWelcome(false);
        setInayaNodeId(null);
        setIsRiding(true);
        return;
      }
      if (popup.action.kind === 'exit-interior') {
        setInayaNodeId(null);
        setDismissedPopupId(null);
        setInInterior(false);
        return;
      }
      if (popup.action.kind === 'inaya') {
        handleOpenInaya(popup.action.entryNodeId);
        return;
      }
      if (popup.action.kind === 'game') {
        setShowWelcome(false);
        setInayaNodeId(null);
        setActiveGame(popup.action.gameId);
        return;
      }
      if (popup.action.kind === 'panel') {
        const dossierSlug = popup.action.dossierSlug;
        if (dossierSlug) {
          setCollectedDossiers((prev) => {
            if (prev.includes(dossierSlug)) return prev;
            return [...prev, dossierSlug];
          });
        }
        openPanel(popup.action.target);
      }
    },
    [handleOpenInaya, openPanel]
  );

  const handleClearPopup = useCallback((clearDismissed = false) => {
    setActivePopup(null);
    if (clearDismissed) {
      setDismissedPopupId(null);
    }
  }, []);

  useEffect(() => {
    if (!activePopup) return;
    if (panelTarget || inayaNodeId || dossierModalOpen || activeGame || helpOpen || closingCardOpen || classicView) {
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'KeyE' && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        handleExecutePopupAction(activePopup);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activePopup,
    panelTarget,
    inayaNodeId,
    dossierModalOpen,
    activeGame,
    helpOpen,
    closingCardOpen,
    classicView,
    handleExecutePopupAction,
  ]);

  const issueCameraCommand = useCallback((cmd: CameraCommand) => {
    setCameraCommand(cmd);
  }, []);

  const cycleCameraAngle = useCallback(() => {
    setCameraAngle((prev) =>
      prev === 'follow' ? 'watchtower' : prev === 'watchtower' ? 'street' : 'follow'
    );
  }, []);

  const nextSeq = () => Date.now() + Math.random();

  const handleToggleClassicView = useCallback(() => {
    const nextClassic = !classicViewRef.current;
    saveViewModePreference(nextClassic);
    if (!nextClassic) {
      readScrollYRef.current = window.scrollY || window.pageYOffset || 0;
      setWorldRequested(true);
    } else {
      pendingReadScrollRestoreRef.current = true;
    }

    const applyViewState = () => {
      setClassicView(nextClassic);
    };

    if (reducedMotion) {
      applyViewState();
      setViewWashDir(null);
      return;
    }

    if (washTimersRef.current.swap !== null) window.clearTimeout(washTimersRef.current.swap);
    if (washTimersRef.current.clear !== null) window.clearTimeout(washTimersRef.current.clear);

    setViewWashDir(nextClassic ? 'to-read' : 'to-3d');
    washTimersRef.current.swap = window.setTimeout(() => {
      applyViewState();
      washTimersRef.current.swap = null;
    }, 175);
    washTimersRef.current.clear = window.setTimeout(() => {
      setViewWashDir(null);
      washTimersRef.current.clear = null;
    }, 450);
  }, [reducedMotion]);

  useLayoutEffect(() => {
    if (!classicView || !pendingReadScrollRestoreRef.current) return;
    pendingReadScrollRestoreRef.current = false;
    const targetY = readScrollYRef.current;
    const rootStyle = document.documentElement.style;
    const prevAnchor = rootStyle.overflowAnchor;
    // Prevent scroll anchoring from shifting scrollY while content-visibility sections settle after .nw-classic-sr.
    rootStyle.overflowAnchor = 'none';
    void document.documentElement.scrollHeight;
    window.scrollTo({ top: targetY, behavior: 'auto' });
    const rafId = window.requestAnimationFrame(() => {
      if (Math.abs((window.scrollY || window.pageYOffset || 0) - targetY) > 2) {
        window.scrollTo({ top: targetY, behavior: 'auto' });
      }
    });
    const restoreTimer = window.setTimeout(() => {
      rootStyle.overflowAnchor = prevAnchor;
    }, 350);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(restoreTimer);
      rootStyle.overflowAnchor = prevAnchor;
    };
  }, [classicView]);

  useEffect(() => {
    return () => {
      if (washTimersRef.current.swap !== null) window.clearTimeout(washTimersRef.current.swap);
      if (washTimersRef.current.clear !== null) window.clearTimeout(washTimersRef.current.clear);
    };
  }, []);

  useEffect(() => {
    registerBeaconFallbackHandler(() => {
      setClassicView(true);
      setWorldCoreReady(true);
    });
    return () => registerBeaconFallbackHandler(null);
  }, []);

  useEffect(() => {
    if (!initialClassicRef.current) return;
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        completeBeaconSplash();
      });
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, []);

  useEffect(() => {
    if (!worldCoreReady) return;
    completeBeaconSplash();
    let idleId: number | null = null;
    const timer = window.setTimeout(() => {
      const prefetch = () => {
        void import('./components/WorkPanel');
        void import('./components/FairgroundGamesModal');
      };
      if (typeof window.requestIdleCallback === 'function') {
        idleId = window.requestIdleCallback(prefetch, { timeout: 2500 });
      } else {
        prefetch();
      }
    }, 2500);
    return () => {
      window.clearTimeout(timer);
      if (idleId !== null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
    };
  }, [worldCoreReady]);

  return (
    <div
      className={
        classicView
          ? 'nw-dawn-theme min-h-[100dvh] bg-paper text-ink relative'
          : 'h-[100dvh] overflow-hidden bg-paper text-ink relative'
      }
    >
      <a
        className="visually-hidden focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[500] nw-btn nw-btn--primary"
        href="#classic-archive"
      >
        Skip to content
      </a>

      <HudBar
        classicView={classicView}
        webglSupported={webglSupported}
        reducedMotion={reducedMotion}
        onToggleClassicView={handleToggleClassicView}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        collectedCount={collectedDossiers.length}
        totalDossiers={DOSSIER_SLUGS.length}
        inInterior={inInterior}
        isDawn={isDawn}
        isRiding={isRiding}
        nearCycle={nearCycle}
        onOpenClosingCard={() => setClosingCardOpen(true)}
        onToggleCycle={() => {
          if (isRiding) {
            setIsRiding(false);
          } else if (nearCycle) {
            setActivePopup(null);
            setIsRiding(true);
          }
        }}
        cameraAngle={cameraAngle}
        onCycleCameraAngle={cycleCameraAngle}
        onOpenPanel={openPanel}
        onOpenDossierModal={() => setDossierModalOpen(true)}
        onOpenHelp={() => setHelpOpen(true)}
        onZoomIn={() => issueCameraCommand({ type: 'zoom-in', seq: nextSeq() })}
        onZoomOut={() => issueCameraCommand({ type: 'zoom-out', seq: nextSeq() })}
        onSeeWholeWorld={() => {
          setCameraAngle('watchtower');
          issueCameraCommand({ type: 'set-angle', angle: 'watchtower', seq: nextSeq() });
        }}
        onBackToFavas={() => {
          setCameraAngle('follow');
          issueCameraCommand({ type: 'follow-favas', seq: nextSeq() });
        }}
        onExitInterior={() => {
          setInInterior(false);
          setActivePopup(null);
          setDismissedPopupId(null);
        }}
      />

      {webglSupported && worldRequested && (
        <>
          <NightWatchLoader
            visible={initialClassicRef.current && !classicView && !worldCoreReady}
            stageLine={loadStageLine}
            reducedMotion={reducedMotion}
          />
          <CanvasErrorBoundary
            onError={() => {
              saveViewModePreference(true);
              setClassicView(true);
              setWorldCoreReady(true);
              completeBeaconSplash();
            }}
          >
            <Suspense fallback={null}>
              <NightWatchCanvas
              reducedMotion={reducedMotion}
              inInterior={inInterior}
              paused={classicView}
              readingPaused={Boolean(panelTarget)}
              dawnProgress={dawnProgress}
              collectedCount={collectedDossiers.length}
              totalDossiers={DOSSIER_SLUGS.length}
              isRiding={isRiding}
              cameraAngle={cameraAngle}
              cameraCommand={cameraCommand}
              activePopupId={activePopup?.id ?? null}
              dismissedPopupId={dismissedPopupId}
              uiBlocking={Boolean(
                panelTarget ||
                  showWelcome ||
                  inayaNodeId ||
                  dossierModalOpen ||
                  activeGame ||
                  helpOpen ||
                  closingCardOpen ||
                  classicView ||
                  dawnWhisperOpen ||
                  (dawnProgress > 0 && dawnProgress < 1)
              )}
              onTriggerCommand={issueCameraCommand}
              onCycleAngle={cycleCameraAngle}
              onOpenPopup={handleOpenPopup}
              onExecutePopupAction={handleExecutePopupAction}
              onClearPopup={handleClearPopup}
              onPopupAnchorChange={setPopupAnchor}
              onMountCycle={() => {
                setActivePopup(null);
                setIsRiding(true);
              }}
              onDismountCycle={() => setIsRiding(false)}
              onNearCycleChange={setNearCycle}
              onExitInterior={() => {
                setActivePopup(null);
                setDismissedPopupId(null);
                setInInterior(false);
              }}
              onCoreReady={() => setWorldCoreReady(true)}
              onLoadStage={setLoadStageLine}
            />
            </Suspense>
          </CanvasErrorBoundary>
        </>
      )}

      <ClassicView
        visible={classicView}
        webglUnavailableNotice={!webglSupported}
        onOpenPanel={openPanel}
        onReturnToWorld={webglSupported ? handleToggleClassicView : undefined}
      />

      {viewWashDir && !reducedMotion && (
        <div
          aria-hidden="true"
          data-dawn-wash="true"
          className={`fixed inset-0 z-[500] pointer-events-none ${
            viewWashDir === 'to-read' ? 'nw-dawn-wash' : 'nw-night-wash'
          }`}
        />
      )}

      {showWelcome && !classicView && (
        <WelcomeCard
          onWalkWatch={() => setShowWelcome(false)}
          onSeeWork={() => openPanel({ kind: 'work-directory', tab: 'cves' })}
          onSkip={() => setShowWelcome(false)}
        />
      )}

      {activePopup && !classicView && !panelTarget && !inayaNodeId && !dossierModalOpen && !activeGame && !helpOpen && !closingCardOpen && !dawnWhisperOpen && !(dawnProgress > 0 && dawnProgress < 1) && (
        <SpotPopupCard
          popup={activePopup}
          screenAnchor={popupAnchor}
          onAction={handleExecutePopupAction}
          onClose={() => handleClosePopup(activePopup.id)}
        />
      )}

      {dawnWhisperOpen && !classicView && !closingCardOpen && (
        <aside
          role="status"
          aria-live="polite"
          data-dawn-whisper="true"
          className="fixed top-16 md:top-[4.5rem] left-1/2 -translate-x-1/2 z-[280] w-[calc(100%-2rem)] max-w-[480px] nw-panel-surface rounded-[8px] px-4 py-3 pointer-events-none"
        >
          <p className="nw-eyebrow text-practical mb-1">Inaya · By the Old Tree</p>
          <p className="text-[13px] text-ink leading-snug">{inayaDawnWhisper}</p>
        </aside>
      )}

      {inayaNode && !classicView && (
        <DialogueCard
          node={inayaNode}
          reducedMotion={reducedMotion}
          onClose={() => setInayaNodeId(null)}
          onSelectOption={(optId) => {
            const picked = inayaNode.options.find((o) => o.id === optId);
            if (!picked) return;
            if (picked.action === 'close') {
              setInayaNodeId(null);
            } else if (picked.action === 'open-closing') {
              setInayaNodeId(null);
              setClosingCardOpen(true);
            } else if (picked.nextNodeId) {
              setInayaNodeId(picked.nextNodeId);
            }
          }}
        />
      )}

      {panelTarget && (
        <Suspense fallback={null}>
          <WorkPanel
            target={panelTarget}
            collectedDossiers={collectedDossiers}
            reducedMotion={reducedMotion}
            dawnEdition={classicView}
            onClose={closePanel}
            onSelectTarget={openPanel}
          />
        </Suspense>
      )}

      <Suspense fallback={null}>
        {dossierModalOpen && (
          <DossierModal
            open={dossierModalOpen}
            collected={collectedDossiers}
            onClose={() => setDossierModalOpen(false)}
            onSelectDossier={openPanel}
          />
        )}

        {activeGame && (
          <FairgroundGamesModal
            activeGame={activeGame}
            onSelectGame={setActiveGame}
            onClose={() => setActiveGame(null)}
          />
        )}

        {helpOpen && <HelpModal open={helpOpen} onClose={() => setHelpOpen(false)} />}

        {closingCardOpen && (
          <ClosingCard
            open={closingCardOpen}
            collected={collectedDossiers}
            onWalkAgain={handleWalkAgain}
            onOpenMorningEdition={() => {
              setClosingCardOpen(false);
              saveViewModePreference(true);
              setClassicView(true);
            }}
            onDismiss={() => setClosingCardOpen(false)}
          />
        )}
        {perfOverlayEnabled && <PerfOverlay />}
      </Suspense>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<NightWatchShell />} />
        <Route
          path="/projects"
          element={<NightWatchShell initialTarget={{ kind: 'work-directory', tab: 'projects' }} />}
        />
        <Route
          path="/writeups"
          element={<NightWatchShell initialTarget={{ kind: 'work-directory', tab: 'writeups' }} />}
        />
        <Route path="/writeups/:slug" element={<WriteupRouteRedirect />} />
        <Route path="/lab" element={<Navigate to="/" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};
