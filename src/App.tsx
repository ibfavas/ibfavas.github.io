import React, { Suspense, useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ClassicView } from './components/ClassicView';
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
import { writeupsBySlug } from './data/writeupsData';
import { useReducedMotion } from './lib/useReducedMotion';
import { isWebGLAvailable } from './lib/webglCheck';
import type { DossierSlug, PanelTarget } from './types/nightWatch';
import type { CameraAngle, CameraCommand } from './world/CameraRig';
import { CaseRoomStationModal } from './world/CaseRoomStationModal';

const NightWatchCanvas = React.lazy(() =>
  import('./world/NightWatchCanvas').then((m) => ({ default: m.NightWatchCanvas }))
);

const DOSSIER_STORAGE_KEY = 'nightwatch.dossiers.v1';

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
  const [soundEnabled, setSoundEnabled] = useState(false);

  const [collectedDossiers, setCollectedDossiers] = useState<DossierSlug[]>(() =>
    loadCollectedDossiers()
  );

  const [panelTarget, setPanelTarget] = useState<PanelTarget | null>(() => {
    return resolveHashToTarget(window.location.hash) ?? initialTarget ?? null;
  });

  const [showWelcome, setShowWelcome] = useState<boolean>(() => {
    const hasHash = Boolean(resolveHashToTarget(window.location.hash));
    return !hasHash && !initialTarget && webglSupported;
  });

  const [cameraAngle, setCameraAngle] = useState<CameraAngle>('follow');
  const [cameraCommand, setCameraCommand] = useState<CameraCommand | null>(null);
  const [caseRoomBoardOpen, setCaseRoomBoardOpen] = useState(false);
  const [activeMemoryId, setActiveMemoryId] = useState<'home' | 'old-tree' | 'window' | null>(
    null
  );
  const [dossierModalOpen, setDossierModalOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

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
      setCaseRoomBoardOpen(false);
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
    setCaseRoomBoardOpen(false);
    setActiveMemoryId(id);
  }, []);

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
          ? 'min-h-[100dvh] bg-paper text-ink relative'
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
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        collectedCount={collectedDossiers.length}
        totalDossiers={DOSSIER_SLUGS.length}
        inInterior={false}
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
        onExitInterior={() => setCaseRoomBoardOpen(false)}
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
            cameraAngle={cameraAngle}
            cameraCommand={cameraCommand}
            onTriggerCommand={issueCameraCommand}
            onCycleAngle={cycleCameraAngle}
            onOpenPanel={openPanel}
            onOpenMemory={handleOpenMemory}
            onOpenCaseRoomBoard={() => {
              setShowWelcome(false);
              setActiveMemoryId(null);
              setCaseRoomBoardOpen(true);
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

      <CaseRoomStationModal
        open={caseRoomBoardOpen && !classicView}
        onClose={() => setCaseRoomBoardOpen(false)}
        onOpenPanel={openPanel}
        onOpenMemory={handleOpenMemory}
        onOpenDossierModal={() => setDossierModalOpen(true)}
      />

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

      <WorkPanel
        target={panelTarget}
        collectedDossiers={collectedDossiers}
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
