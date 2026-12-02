import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { CatCaptionCard } from './components/CatCaptionCard';
import { ClassicView } from './components/ClassicView';
import { ClosingCard } from './components/ClosingCard';
import { DialogueCard } from './components/DialogueCard';
import { DossierModal } from './components/DossierModal';
import { HelpModal } from './components/HelpModal';
import { HudBar } from './components/HudBar';
import { MemoryCard } from './components/MemoryCard';
import { WelcomeCard } from './components/WelcomeCard';
import { WorkPanel } from './components/WorkPanel';
import {
  DOSSIER_SLUGS,
  memoryCards,
  resolveHashToTarget,
  siteMeta,
  targetToHash,
} from './data/archiveData';
import { getInayaEntryNodeId, getInayaNode } from './data/dialogueData';
import { writeupsBySlug } from './data/writeupsData';
import { soundEngine } from './lib/soundEngine';
import { useReducedMotion } from './lib/useReducedMotion';
import { isWebGLAvailable } from './lib/webglCheck';
import type { DossierSlug, PanelTarget } from './types/nightWatch';
import type { CameraAngle, CameraCommand } from './world/CameraRig';
import type { CatId } from './world/CatsEntity';
import { INTERIOR_PINS, type InteriorPin } from './world/worldLayout';

const NightWatchCanvas = React.lazy(() =>
  import('./world/NightWatchCanvas').then((m) => ({ default: m.NightWatchCanvas }))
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

const NightWatchShell: React.FC<{ initialTarget?: PanelTarget | null }> = ({ initialTarget }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const [webglSupported] = useState<boolean>(() => isWebGLAvailable());
  const [classicView, setClassicView] = useState<boolean>(() => !isWebGLAvailable());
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
    return !hasHash && !initialTarget && webglSupported;
  });

  const [inInterior, setInInterior] = useState(false);
  const [nearbyStationId, setNearbyStationId] = useState<InteriorPin['id'] | null>(null);
  const [cameraAngle, setCameraAngle] = useState<CameraAngle>('follow');
  const [cameraCommand, setCameraCommand] = useState<CameraCommand | null>(null);
  const [activeMemoryId, setActiveMemoryId] = useState<'home' | 'old-tree' | 'window' | null>(
    null
  );
  const [activeCat, setActiveCat] = useState<CatId | null>(null);
  const [inayaNodeId, setInayaNodeId] = useState<string | null>(null);
  const [dossierModalOpen, setDossierModalOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const sprintHeldRef = useRef(false);

  const nearbyStation = useMemo(
    () => (nearbyStationId ? INTERIOR_PINS.find((p) => p.id === nearbyStationId) ?? null : null),
    [nearbyStationId]
  );

  const inayaNode = useMemo(
    () =>
      inayaNodeId
        ? getInayaNode(inayaNodeId, collectedDossiers.length, DOSSIER_SLUGS.length)
        : null,
    [inayaNodeId, collectedDossiers.length]
  );

  const isDawn = collectedDossiers.length >= DOSSIER_SLUGS.length;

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
      Boolean(panelTarget || dossierModalOpen || helpOpen || closingCardOpen || inayaNodeId)
    );
  }, [panelTarget, dossierModalOpen, helpOpen, closingCardOpen, inayaNodeId]);

  useEffect(() => {
    soundEngine.setDawnLevel(isDawn ? 1 : 0);
  }, [isDawn]);

  useEffect(() => {
    const prev = prevDossierCountRef.current;
    const next = collectedDossiers.length;
    prevDossierCountRef.current = next;
    if (next > prev) {
      soundEngine.playStampThock();
      if (prev < DOSSIER_SLUGS.length && next >= DOSSIER_SLUGS.length) {
        const timer = window.setTimeout(
          () => {
            setPanelTarget(null);
            setDossierModalOpen(false);
            if (window.location.hash || location.pathname !== '/') {
              navigate('/', { replace: true });
            }
            setClosingCardOpen(true);
          },
          reducedMotion ? 140 : 950
        );
        return () => window.clearTimeout(timer);
      }
    }
  }, [collectedDossiers.length, location.pathname, navigate, reducedMotion]);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SOUND_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage restrictions cleanly.
      }
      soundEngine.setEnabled(next, next);
      return next;
    });
  }, []);

  const handleWalkAgain = useCallback(() => {
    setClosingCardOpen(false);
    setPanelTarget(null);
    setActiveMemoryId(null);
    setActiveCat(null);
    setInayaNodeId(null);
    prevDossierCountRef.current = 0;
    setCollectedDossiers([]);
    try {
      window.localStorage.removeItem(DOSSIER_STORAGE_KEY);
    } catch {
      // Ignore storage errors cleanly.
    }
    if (window.location.hash || location.pathname !== '/') {
      navigate('/', { replace: true });
    }
  }, [location.pathname, navigate]);

  const recordDossierIfNeeded = useCallback((target: PanelTarget | null) => {
    if (target?.kind === 'writeup') {
      setCollectedDossiers((prev) => {
        if (prev.includes(target.slug)) return prev;
        const next = [...prev, target.slug];
        try {
          window.localStorage.setItem(DOSSIER_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage quota errors in private mode.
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
      setActiveMemoryId(null);
      setActiveCat(null);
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

  const handleOpenMemory = useCallback((id: 'home' | 'old-tree' | 'window') => {
    setShowWelcome(false);
    setActiveCat(null);
    setInayaNodeId(null);
    setActiveMemoryId(id);
  }, []);

  const handleOpenCat = useCallback((cat: CatId) => {
    setShowWelcome(false);
    setActiveMemoryId(null);
    setInayaNodeId(null);
    setActiveCat(cat);
  }, []);

  const handleOpenInaya = useCallback(() => {
    setShowWelcome(false);
    setActiveMemoryId(null);
    setActiveCat(null);
    setInayaNodeId(getInayaEntryNodeId(collectedDossiers.length, DOSSIER_SLUGS.length));
  }, [collectedDossiers.length]);

  const activateStation = useCallback(
    (station: InteriorPin) => {
      if (station.action.type === 'exit-interior') {
        setInInterior(false);
        setActiveMemoryId(null);
        setNearbyStationId(null);
      } else if (station.action.type === 'memory') {
        handleOpenMemory(station.action.memoryId);
      } else {
        openPanel(station.action.target);
      }
    },
    [handleOpenMemory, openPanel]
  );

  useEffect(() => {
    if (!inInterior || !nearbyStation) return;
    if (panelTarget || activeMemoryId || activeCat || inayaNodeId || dossierModalOpen || helpOpen) {
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'KeyE' && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        activateStation(nearbyStation);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    inInterior,
    nearbyStation,
    panelTarget,
    activeMemoryId,
    activeCat,
    inayaNodeId,
    dossierModalOpen,
    helpOpen,
    activateStation,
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
        onToggleClassicView={() => setClassicView((prev) => !prev)}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        collectedCount={collectedDossiers.length}
        totalDossiers={DOSSIER_SLUGS.length}
        inInterior={inInterior}
        isDawn={isDawn}
        nearbyStation={nearbyStation}
        onOpenNearbyStation={
          nearbyStation ? () => activateStation(nearbyStation) : undefined
        }
        onOpenClosingCard={() => setClosingCardOpen(true)}
        onSprintHoldChange={(active) => {
          sprintHeldRef.current = active;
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
          setActiveMemoryId(null);
        }}
      />

      {!classicView && (
        <Suspense
          fallback={
            <div className="h-[100dvh] w-full bg-paper flex items-center justify-center">
              <p className="nw-hud-label text-practical" role="status">
                Loading Home &amp; Case Room…
              </p>
            </div>
          }
        >
          <NightWatchCanvas
            reducedMotion={reducedMotion}
            inInterior={inInterior}
            dawnProgress={isDawn ? 1 : 0}
            nearbyStationId={nearbyStationId}
            sprintHeldRef={sprintHeldRef}
            cameraAngle={cameraAngle}
            cameraCommand={cameraCommand}
            onTriggerCommand={issueCameraCommand}
            onCycleAngle={cycleCameraAngle}
            onOpenPanel={openPanel}
            onOpenMemory={handleOpenMemory}
            onOpenCat={handleOpenCat}
            onOpenInaya={handleOpenInaya}
            onNearInaya={() => {
              if (!panelTarget && !showWelcome && !activeMemoryId && !activeCat && !inayaNodeId) {
                handleOpenInaya();
              }
            }}
            onNearbyStationChange={setNearbyStationId}
            onEnterInterior={() => {
              setShowWelcome(false);
              setActiveMemoryId(null);
              setActiveCat(null);
              setInayaNodeId(null);
              setInInterior(true);
            }}
            onExitInterior={() => {
              setActiveMemoryId(null);
              setNearbyStationId(null);
              setInInterior(false);
            }}
          />
        </Suspense>
      )}

      <ClassicView
        visible={classicView}
        webglUnavailableNotice={!webglSupported}
        onOpenPanel={openPanel}
        onReturnToWorld={webglSupported ? () => setClassicView(false) : undefined}
      />

      {showWelcome && !classicView && (
        <WelcomeCard
          onWalkWatch={() => setShowWelcome(false)}
          onSeeWork={() => openPanel({ kind: 'work-directory', tab: 'cves' })}
          onSkip={() => setShowWelcome(false)}
        />
      )}

      {activeMemoryId && !classicView && (
        <MemoryCard
          card={memoryCards[activeMemoryId]}
          onClose={() => setActiveMemoryId(null)}
          onOpenTarget={(target) => {
            setActiveMemoryId(null);
            openPanel(target);
          }}
        />
      )}

      {activeCat && !classicView && (
        <CatCaptionCard catId={activeCat} onClose={() => setActiveCat(null)} />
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

      <WorkPanel
        target={panelTarget}
        collectedDossiers={collectedDossiers}
        reducedMotion={reducedMotion}
        dawnEdition={classicView}
        onClose={closePanel}
        onSelectTarget={openPanel}
      />

      <DossierModal
        open={dossierModalOpen}
        collected={collectedDossiers}
        onClose={() => setDossierModalOpen(false)}
        onSelectDossier={openPanel}
      />

      <HelpModal open={helpOpen} onClose={() => setHelpOpen(false)} />

      <ClosingCard
        open={closingCardOpen}
        collected={collectedDossiers}
        onWalkAgain={handleWalkAgain}
        onOpenMorningEdition={() => {
          setClosingCardOpen(false);
          setClassicView(true);
        }}
        onDismiss={() => setClosingCardOpen(false)}
      />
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
