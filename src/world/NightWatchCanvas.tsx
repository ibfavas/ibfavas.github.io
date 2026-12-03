import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Atmosphere } from './Atmosphere';
import { CameraRig, type CameraAngle, type CameraCommand } from './CameraRig';
import { CatsEntity, type CatId } from './CatsEntity';

const CaseRoomInterior = React.lazy(() =>
  import('./CaseRoomInterior').then((m) => ({ default: m.CaseRoomInterior }))
);
import { CycleEntity } from './CycleEntity';
import { FairgroundZone } from './FairgroundZone';
import { FavasCharacter } from './FavasCharacter';
import { InayaEntity } from './InayaEntity';
import { InstancedProps } from './InstancedProps';
import { CoreTerrainAndZones, StreamedZones } from './ProgressiveZones';
import { WorldPins } from './WorldPins';
import {
  CATS_WORLD_POS,
  clampToWalkable,
  CYCLE_DEFAULT_POS,
  CYCLE_OFFICE_PARK_POS,
  getGroundHeight,
  INAYA_WORLD_POS,
  INTERIOR_FLOOR_Y,
  INTERIOR_PINS,
  isNearPaddyMud,
  WORLD_PINS,
  type InteriorPin,
  type WorldPin,
} from './worldLayout';
import {
  evaluateSpotProximity,
  EXT_ENTER_RADIUS_SQ,
  EXT_EXIT_RADIUS_SQ,
  getExteriorSpotNodes,
  getInteriorSpotNodes,
  INT_ENTER_RADIUS_SQ,
  INT_EXIT_RADIUS_SQ,
  PIN_CLICK_TIMEOUT_MS,
  type SpotNode,
} from './proximityController';
import {
  buildCatPopup,
  buildCyclePopup,
  buildStationPopup,
  buildWorldPinPopup,
  type SpotPopupData,
} from '../data/spotPopups';
import type { SpotPopupScreenAnchor } from '../components/SpotPopupCard';

interface NightWatchCanvasProps {
  reducedMotion: boolean;
  inInterior: boolean;
  paused?: boolean;
  dawnProgress?: number;
  collectedCount: number;
  totalDossiers: number;
  isRiding: boolean;
  cameraAngle: CameraAngle;
  cameraCommand: CameraCommand | null;
  activePopupId: string | null;
  dismissedPopupId: string | null;
  uiBlocking: boolean;
  onTriggerCommand: (cmd: CameraCommand) => void;
  onCycleAngle: () => void;
  onOpenPopup: (popup: SpotPopupData) => void;
  onExecutePopupAction: (popup: SpotPopupData) => void;
  onClearPopup: (clearDismissed?: boolean) => void;
  onPopupAnchorChange: (anchor: SpotPopupScreenAnchor | null) => void;
  onMountCycle: () => void;
  onDismountCycle: () => void;
  onNearCycleChange: (near: boolean) => void;
  onExitInterior: () => void;
  onCoreReady?: () => void;
  onLoadStage?: (line: string) => void;
}

const ShaderWarmup: React.FC<{ allExteriorReady: boolean; onCoreReady?: () => void }> = ({
  allExteriorReady,
  onCoreReady,
}) => {
  const { gl, scene, camera } = useThree();
  const warmedRef = useRef(false);

  useEffect(() => {
    if (!allExteriorReady || warmedRef.current) return;
    warmedRef.current = true;
    try {
      gl.compile(scene, camera);
      gl.render(scene, camera);
    } catch {
      // Ignore WebGL shader warmup failures on constrained drivers.
    }
    const raf1 = window.requestAnimationFrame(() => {
      const raf2 = window.requestAnimationFrame(() => {
        onCoreReady?.();
      });
      return () => window.cancelAnimationFrame(raf2);
    });
    return () => window.cancelAnimationFrame(raf1);
  }, [allExteriorReady, camera, gl, onCoreReady, scene]);

  return null;
};

const PerfProbe: React.FC<{
  characterPosRef: React.MutableRefObject<THREE.Vector3>;
  cycleSpeedRef: React.MutableRefObject<number>;
  isRiding: boolean;
  inInterior: boolean;
  dawnProgress: number;
}> = ({ characterPosRef, cycleSpeedRef, isRiding, inInterior, dawnProgress }) => {
  const { gl, camera } = useThree();
  const framesRef = useRef(0);
  const elapsedRef = useRef(0);
  const fpsRef = useRef(60);

  useFrame((_, rawDelta) => {
    framesRef.current += 1;
    elapsedRef.current += rawDelta;
    if (elapsedRef.current >= 0.5) {
      fpsRef.current = Math.round(framesRef.current / elapsedRef.current);
      framesRef.current = 0;
      elapsedRef.current = 0;
    }
    gl.toneMappingExposure = 0.96 + THREE.MathUtils.smoothstep(dawnProgress, 0.12, 0.72) * 0.09;
    const pos = characterPosRef.current;
    const win = window as unknown as {
      __nwPerf?: {
        calls: number;
        triangles: number;
        textures: number;
        geometries: number;
        fps: number;
        x: number;
        y: number;
        z: number;
        camX: number;
        camY: number;
        camZ: number;
        inInterior: boolean;
        isRiding: boolean;
        speed: number;
        inMud: boolean;
        dawnProgress: number;
      };
    };
    win.__nwPerf = {
      calls: gl.info.render.calls,
      triangles: gl.info.render.triangles,
      textures: gl.info.memory.textures,
      geometries: gl.info.memory.geometries,
      fps: fpsRef.current,
      x: Number(pos.x.toFixed(3)),
      y: Number(pos.y.toFixed(3)),
      z: Number(pos.z.toFixed(3)),
      camX: Number(camera.position.x.toFixed(3)),
      camY: Number(camera.position.y.toFixed(3)),
      camZ: Number(camera.position.z.toFixed(3)),
      inInterior,
      isRiding,
      speed: Number(cycleSpeedRef.current.toFixed(2)),
      inMud: isRiding && !inInterior && isNearPaddyMud(pos.x, pos.z),
      dawnProgress: Number(dawnProgress.toFixed(3)),
    };
  });

  return null;
};

interface PendingGoal {
  id: string;
  startedAt: number;
  fire: () => void;
}

interface SpotAnchorSyncProps {
  characterPosRef: React.MutableRefObject<THREE.Vector3>;
  cyclePosRef: React.MutableRefObject<THREE.Vector3>;
  walkTargetRef: React.MutableRefObject<THREE.Vector3 | null>;
  pendingGoalRef: React.MutableRefObject<PendingGoal | null>;
  timeoutHoldRef: React.MutableRefObject<{ id: string; x: number; z: number } | null>;
  pendingPinRef: React.MutableRefObject<WorldPin | null>;
  pendingCatRef: React.MutableRefObject<CatId | null>;
  pendingCycleRef: React.MutableRefObject<boolean>;
  pendingStationRef: React.MutableRefObject<InteriorPin | null>;
  exteriorSpots: SpotNode[];
  interiorSpots: SpotNode[];
  activePopupId: string | null;
  dismissedPopupId: string | null;
  activePopupWorldPos: [number, number, number] | null;
  inInterior: boolean;
  isRiding: boolean;
  uiBlocking: boolean;
  collectedCount: number;
  totalDossiers: number;
  onOpenPopup: (popup: SpotPopupData) => void;
  onClearPopup: (clearDismissed?: boolean) => void;
  onPopupAnchorChange: (anchor: SpotPopupScreenAnchor | null) => void;
  onNearCycleChange: (near: boolean) => void;
}

const SpotAnchorSync: React.FC<SpotAnchorSyncProps> = ({
  characterPosRef,
  cyclePosRef,
  walkTargetRef,
  pendingGoalRef,
  timeoutHoldRef,
  pendingPinRef,
  pendingCatRef,
  pendingCycleRef,
  pendingStationRef,
  exteriorSpots,
  interiorSpots,
  activePopupId,
  dismissedPopupId,
  activePopupWorldPos,
  inInterior,
  isRiding,
  uiBlocking,
  collectedCount,
  totalDossiers,
  onOpenPopup,
  onClearPopup,
  onPopupAnchorChange,
  onNearCycleChange,
}) => {
  const { camera, size } = useThree();
  const pinVecRef = useRef(new THREE.Vector3());
  const charVecRef = useRef(new THREE.Vector3());
  const lastRef = useRef<{ pinX: number; pinY: number; charX: number; charY: number } | null>(null);
  const lastNearCycleRef = useRef(false);

  const stateRef = useRef({
    activePopupId,
    dismissedPopupId,
    inInterior,
    isRiding,
    uiBlocking,
    collectedCount,
    totalDossiers,
    onOpenPopup,
    onClearPopup,
    onNearCycleChange,
  });
  stateRef.current = {
    activePopupId,
    dismissedPopupId,
    inInterior,
    isRiding,
    uiBlocking,
    collectedCount,
    totalDossiers,
    onOpenPopup,
    onClearPopup,
    onNearCycleChange,
  };

  useEffect(() => {
    if (!activePopupWorldPos) {
      lastRef.current = null;
      onPopupAnchorChange(null);
    }
  }, [activePopupWorldPos, onPopupAnchorChange]);

  useFrame(() => {
    const st = stateRef.current;
    const pos = characterPosRef.current;

    // Report proximity to parked cycle for contextual HUD button
    const cPos = cyclePosRef.current;
    const nearCycleNow =
      !st.inInterior &&
      !st.isRiding &&
      (pos.x - cPos.x) * (pos.x - cPos.x) + (pos.z - cPos.z) * (pos.z - cPos.z) <= EXT_EXIT_RADIUS_SQ;
    if (nearCycleNow !== lastNearCycleRef.current) {
      lastNearCycleRef.current = nearCycleNow;
      st.onNearCycleChange(nearCycleNow);
    }

    // 6-second fallback timeout for long or blocked pin-click walks
    if (pendingGoalRef.current && performance.now() - pendingGoalRef.current.startedAt >= PIN_CLICK_TIMEOUT_MS) {
      const goal = pendingGoalRef.current;
      pendingGoalRef.current = null;
      pendingPinRef.current = null;
      pendingCatRef.current = null;
      pendingCycleRef.current = false;
      pendingStationRef.current = null;
      walkTargetRef.current = null;
      timeoutHoldRef.current = { id: goal.id, x: pos.x, z: pos.z };
      goal.fire();
      return;
    }

    if (timeoutHoldRef.current) {
      const hold = timeoutHoldRef.current;
      if (
        (st.activePopupId && st.activePopupId !== hold.id) ||
        Math.hypot(pos.x - hold.x, pos.z - hold.z) > 1.2
      ) {
        timeoutHoldRef.current = null;
      }
    }

    if (!st.uiBlocking) {
      let spots = st.inInterior ? interiorSpots : exteriorSpots;
      if (!st.inInterior && !st.isRiding) {
        spots = [
          ...exteriorSpots,
          {
            id: 'cycle',
            ax: cPos.x,
            az: cPos.z,
            wx: cPos.x,
            wz: cPos.z,
            buildPopup: () => buildCyclePopup([cPos.x, cPos.y, cPos.z]),
          },
        ];
      }

      const enterRSq = st.inInterior ? INT_ENTER_RADIUS_SQ : EXT_ENTER_RADIUS_SQ;
      const exitRSq = st.inInterior ? INT_EXIT_RADIUS_SQ : EXT_EXIT_RADIUS_SQ;

      const evalResult = evaluateSpotProximity({
        px: pos.x,
        pz: pos.z,
        spots,
        activePopupId: st.activePopupId,
        dismissedPopupId: st.dismissedPopupId,
        enterRSq,
        exitRSq,
      });

      if (evalResult.type === 'open') {
        if (pendingGoalRef.current && pendingPinRef.current?.id === evalResult.spot.id) {
          pendingGoalRef.current = null;
          pendingPinRef.current = null;
        }
        timeoutHoldRef.current = null;
        st.onOpenPopup(evalResult.spot.buildPopup(st.collectedCount, st.totalDossiers));
      } else if (evalResult.type === 'dismiss') {
        if (!timeoutHoldRef.current || st.activePopupId !== timeoutHoldRef.current.id) {
          st.onClearPopup(evalResult.clearDismissed);
        }
      } else if (evalResult.type === 'clear-dismissed') {
        st.onClearPopup(true);
      }
    }

    if (!activePopupWorldPos) return;
    pinVecRef.current
      .set(activePopupWorldPos[0], activePopupWorldPos[1] + 1.15, activePopupWorldPos[2])
      .project(camera);
    charVecRef.current.copy(pos).add(new THREE.Vector3(0, 1.0, 0)).project(camera);

    const pinX = (pinVecRef.current.x * 0.5 + 0.5) * size.width;
    const pinY = (-pinVecRef.current.y * 0.5 + 0.5) * size.height;
    const charX = (charVecRef.current.x * 0.5 + 0.5) * size.width;
    const charY = (-charVecRef.current.y * 0.5 + 0.5) * size.height;

    const prev = lastRef.current;
    if (
      !prev ||
      Math.abs(prev.pinX - pinX) >= 2 ||
      Math.abs(prev.pinY - pinY) >= 2 ||
      Math.abs(prev.charX - charX) >= 2 ||
      Math.abs(prev.charY - charY) >= 2
    ) {
      lastRef.current = { pinX, pinY, charX, charY };
      onPopupAnchorChange({
        pinX,
        pinY,
        charX,
        charY,
        viewportW: size.width,
        viewportH: size.height,
      });
    }
  });

  return null;
};

export const NightWatchCanvas: React.FC<NightWatchCanvasProps> = ({
  reducedMotion,
  inInterior,
  paused = false,
  dawnProgress = 0,
  collectedCount,
  totalDossiers,
  isRiding,
  cameraAngle,
  cameraCommand,
  activePopupId,
  dismissedPopupId,
  uiBlocking,
  onTriggerCommand,
  onCycleAngle,
  onOpenPopup,
  onExecutePopupAction,
  onClearPopup,
  onPopupAnchorChange,
  onMountCycle,
  onDismountCycle,
  onNearCycleChange,
  onCoreReady,
  onLoadStage,
}) => {
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [coreReady, setCoreReady] = useState(false);
  const [mountTier, setMountTier] = useState(0);
  const [fairgroundReady, setFairgroundReady] = useState(false);
  const [warmedReady, setWarmedReady] = useState(false);
  const [loadedZones, setLoadedZones] = useState<Set<string>>(() => new Set());
  const [shouldLoadInterior, setShouldLoadInterior] = useState(false);
  const [interiorReady, setInteriorReady] = useState(false);
  const [activePinId, setActivePinId] = useState<string | null>(null);
  const [activeStationId, setActiveStationId] = useState<string | null>(null);
  const [nearbyStationId, setNearbyStationId] = useState<InteriorPin['id'] | null>(null);

  const onLoadStageRef = useRef(onLoadStage);
  onLoadStageRef.current = onLoadStage;

  // Stagger exterior zones behind loader so GLB parsing never stalls one frame
  useEffect(() => {
    if (!coreReady) return;
    onLoadStageRef.current?.('Raising the watchtower…');
    const t1 = window.setTimeout(() => setMountTier(1), 16);
    const t2 = window.setTimeout(() => {
      onLoadStageRef.current?.('Waking the cats…');
      setMountTier(2);
    }, 64);
    const ceiling = window.setTimeout(() => setWarmedReady(true), 4500);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(ceiling);
    };
  }, [coreReady]);

  const allExteriorReady =
    warmedReady || (coreReady && mountTier >= 2 && loadedZones.size >= 4 && fairgroundReady);

  // Idle-prefetch CaseRoomInterior after Home is interactive and first-5s window clears
  useEffect(() => {
    if (!allExteriorReady || shouldLoadInterior) return;
    let idleId: number | null = null;
    const timer = window.setTimeout(() => {
      const ric = (window as unknown as {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      }).requestIdleCallback;
      if (ric) {
        idleId = ric(() => setShouldLoadInterior(true), { timeout: 1000 });
      } else {
        setShouldLoadInterior(true);
      }
    }, 6800);
    return () => {
      window.clearTimeout(timer);
      const cic = (window as unknown as { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback;
      if (idleId !== null && cic) cic(idleId);
    };
  }, [allExteriorReady, shouldLoadInterior]);

  const exteriorSpots = useMemo(() => getExteriorSpotNodes(), []);
  const interiorSpots = useMemo(() => getInteriorSpotNodes(), []);

  const characterPosRef = useRef(new THREE.Vector3(0, 0.08, 5.4));
  const cyclePosRef = useRef(new THREE.Vector3(...CYCLE_DEFAULT_POS));
  const cycleYawRef = useRef(0.65);
  const cycleSteerRef = useRef(0);
  const cycleSpeedRef = useRef(0);
  const walkTargetRef = useRef<THREE.Vector3 | null>(null);
  const pendingGoalRef = useRef<PendingGoal | null>(null);
  const timeoutHoldRef = useRef<{ id: string; x: number; z: number } | null>(null);
  const pendingPinRef = useRef<WorldPin | null>(null);
  const pendingCatRef = useRef<CatId | null>(null);
  const pendingCycleRef = useRef<boolean>(false);
  const pendingStationRef = useRef<InteriorPin | null>(null);
  const keysPressedRef = useRef<Set<string>>(new Set());
  const isUserPanningRef = useRef(false);
  const pointerDownPosRef = useRef<{ x: number; y: number } | null>(null);
  const prevInteriorRef = useRef(inInterior);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Reset transient walk/popup targets when transitioning exterior <-> interior
  useEffect(() => {
    if (prevInteriorRef.current === inInterior) return;
    prevInteriorRef.current = inInterior;
    walkTargetRef.current = null;
    pendingGoalRef.current = null;
    pendingPinRef.current = null;
    pendingCatRef.current = null;
    pendingCycleRef.current = false;
    pendingStationRef.current = null;
    isUserPanningRef.current = false;
    onClearPopup(true);

    if (inInterior) {
      setShouldLoadInterior(true);
      setActiveStationId(null);
      if (isRiding) {
        cyclePosRef.current.set(...CYCLE_OFFICE_PARK_POS);
        cycleYawRef.current = -0.35;
        cycleSpeedRef.current = 0;
        onDismountCycle();
      }
      characterPosRef.current.set(0.45, INTERIOR_FLOOR_Y, 1.85);
    } else {
      setActivePinId(null);
      characterPosRef.current.set(0, 0.14, 4.6);
    }
  }, [inInterior, isRiding, onClearPopup, onDismountCycle]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'KeyC' && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey) {
        onCycleAngle();
        return;
      }
      if (e.code === 'KeyR' && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey && isRiding && !uiBlocking) {
        onDismountCycle();
        return;
      }
      if (
        e.code === 'KeyE' &&
        !e.repeat &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        isRiding &&
        !activePopupId &&
        !uiBlocking
      ) {
        onDismountCycle();
        return;
      }
      if (
        e.code === 'KeyW' ||
        e.code === 'KeyA' ||
        e.code === 'KeyS' ||
        e.code === 'KeyD' ||
        e.code === 'ArrowUp' ||
        e.code === 'ArrowDown' ||
        e.code === 'ArrowLeft' ||
        e.code === 'ArrowRight'
      ) {
        keysPressedRef.current.add(e.code);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysPressedRef.current.delete(e.code);
    };
    const onBlur = () => keysPressedRef.current.clear();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [activePopupId, isRiding, onCycleAngle, onDismountCycle, uiBlocking]);

  const handleZoneLoaded = useCallback(
    (zoneKey: 'watchtower' | 'workshop' | 'houseboat' | 'old-tree') => {
      setLoadedZones((prev) => {
        if (prev.has(zoneKey)) return prev;
        const next = new Set(prev);
        next.add(zoneKey);
        return next;
      });
    },
    []
  );

  const loadingLine = useMemo(() => {
    if (inInterior && shouldLoadInterior && !interiorReady) {
      return 'Loading the Case Room…';
    }
    return null;
  }, [inInterior, shouldLoadInterior, interiorReady]);

  const openPinPopup = useCallback(
    (pin: WorldPin) => {
      pendingGoalRef.current = null;
      setActivePinId(pin.id);
      if (pin.id === 'office') setShouldLoadInterior(true);
      onTriggerCommand({
        type: 'frame-zone',
        offset: pin.cameraOffset,
        seq: Date.now() + Math.random(),
      });
      onOpenPopup(buildWorldPinPopup(pin, collectedCount, totalDossiers));
    },
    [collectedCount, onOpenPopup, onTriggerCommand, totalDossiers]
  );

  const handleSelectPin = useCallback(
    (pin: WorldPin) => {
      isUserPanningRef.current = false;
      pendingCatRef.current = null;
      pendingGoalRef.current = null;
      if (pin.id === 'office') setShouldLoadInterior(true);

      const popup = buildWorldPinPopup(pin, collectedCount, totalDossiers);
      if (activePopupId === popup.id) {
        onExecutePopupAction(popup);
        return;
      }

      if (dismissedPopupId === popup.id) {
        onClearPopup(true);
      }

      const dist = Math.hypot(
        characterPosRef.current.x - pin.walkStop[0],
        characterPosRef.current.z - pin.walkStop[1]
      );
      if (dist <= 2.2) {
        walkTargetRef.current = null;
        pendingPinRef.current = null;
        openPinPopup(pin);
        return;
      }

      const [cx, cz] = clampToWalkable(pin.walkStop[0], pin.walkStop[1]);
      walkTargetRef.current = new THREE.Vector3(cx, getGroundHeight(cx, cz), cz);
      pendingPinRef.current = pin;
      pendingGoalRef.current = {
        id: popup.id,
        startedAt: performance.now(),
        fire: () => openPinPopup(pin),
      };
      onTriggerCommand({
        type: 'follow-favas',
        seq: Date.now() + Math.random(),
      });
    },
    [
      activePopupId,
      collectedCount,
      dismissedPopupId,
      onClearPopup,
      onExecutePopupAction,
      onTriggerCommand,
      openPinPopup,
      totalDossiers,
    ]
  );

  const openCatPopup = useCallback(
    (catId: CatId) => {
      pendingGoalRef.current = null;
      const catPos: [number, number, number] = [
        CATS_WORLD_POS[0] + (catId === 'appu' ? -0.2 : 0.25),
        CATS_WORLD_POS[1],
        CATS_WORLD_POS[2],
      ];
      onOpenPopup(buildCatPopup(catId, catPos));
    },
    [onOpenPopup]
  );

  const handleSelectCat = useCallback(
    (catId: CatId) => {
      isUserPanningRef.current = false;
      pendingPinRef.current = null;
      pendingGoalRef.current = null;
      const catPos: [number, number, number] = [
        CATS_WORLD_POS[0] + (catId === 'appu' ? -0.2 : 0.25),
        CATS_WORLD_POS[1],
        CATS_WORLD_POS[2],
      ];
      const popup = buildCatPopup(catId, catPos);
      if (activePopupId === popup.id) {
        onExecutePopupAction(popup);
        return;
      }
      if (dismissedPopupId === popup.id) {
        onClearPopup(true);
      }

      const stopX = -17.65;
      const stopZ = -3.15;
      const dist = Math.hypot(characterPosRef.current.x - stopX, characterPosRef.current.z - stopZ);
      if (dist <= 2.2) {
        walkTargetRef.current = null;
        pendingCatRef.current = null;
        openCatPopup(catId);
        return;
      }

      const [cx, cz] = clampToWalkable(stopX, stopZ);
      walkTargetRef.current = new THREE.Vector3(cx, getGroundHeight(cx, cz), cz);
      pendingCatRef.current = catId;
      pendingGoalRef.current = {
        id: popup.id,
        startedAt: performance.now(),
        fire: () => openCatPopup(catId),
      };
      onTriggerCommand({
        type: 'follow-favas',
        seq: Date.now() + Math.random(),
      });
    },
    [
      activePopupId,
      dismissedPopupId,
      onClearPopup,
      onExecutePopupAction,
      onTriggerCommand,
      openCatPopup,
    ]
  );

  const openStationPopup = useCallback(
    (pin: InteriorPin) => {
      pendingGoalRef.current = null;
      setActiveStationId(pin.id);
      onOpenPopup(buildStationPopup(pin));
    },
    [onOpenPopup]
  );

  const handleSelectStation = useCallback(
    (pin: InteriorPin) => {
      isUserPanningRef.current = false;
      pendingGoalRef.current = null;
      const popup = buildStationPopup(pin);
      if (activePopupId === popup.id) {
        onExecutePopupAction(popup);
        return;
      }
      if (dismissedPopupId === popup.id) {
        onClearPopup(true);
      }

      const dist = Math.hypot(
        characterPosRef.current.x - pin.walkStop[0],
        characterPosRef.current.z - pin.walkStop[1]
      );
      if (dist <= 1.35) {
        walkTargetRef.current = null;
        pendingStationRef.current = null;
        openStationPopup(pin);
        return;
      }

      walkTargetRef.current = new THREE.Vector3(
        pin.walkStop[0],
        INTERIOR_FLOOR_Y,
        pin.walkStop[1]
      );
      pendingStationRef.current = pin;
      pendingGoalRef.current = {
        id: popup.id,
        startedAt: performance.now(),
        fire: () => openStationPopup(pin),
      };
    },
    [activePopupId, dismissedPopupId, onClearPopup, onExecutePopupAction, openStationPopup]
  );

  const openCyclePopup = useCallback(() => {
    pendingGoalRef.current = null;
    const p = cyclePosRef.current;
    onOpenPopup(buildCyclePopup([p.x, p.y, p.z]));
  }, [onOpenPopup]);

  const handleSelectCycle = useCallback(() => {
    if (isRiding || inInterior) return;
    isUserPanningRef.current = false;
    pendingPinRef.current = null;
    pendingCatRef.current = null;
    pendingGoalRef.current = null;

    const p = cyclePosRef.current;
    const popup = buildCyclePopup([p.x, p.y, p.z]);
    if (activePopupId === popup.id) {
      onMountCycle();
      return;
    }
    if (dismissedPopupId === popup.id) {
      onClearPopup(true);
    }

    const dist = Math.hypot(characterPosRef.current.x - p.x, characterPosRef.current.z - p.z);
    if (dist <= 2.2) {
      walkTargetRef.current = null;
      pendingCycleRef.current = false;
      openCyclePopup();
      return;
    }

    const [cx, cz] = clampToWalkable(p.x, p.z);
    walkTargetRef.current = new THREE.Vector3(cx, getGroundHeight(cx, cz), cz);
    pendingCycleRef.current = true;
    pendingGoalRef.current = {
      id: popup.id,
      startedAt: performance.now(),
      fire: () => openCyclePopup(),
    };
    onTriggerCommand({
      type: 'follow-favas',
      seq: Date.now() + Math.random(),
    });
  }, [
    activePopupId,
    dismissedPopupId,
    inInterior,
    isRiding,
    onClearPopup,
    onMountCycle,
    onTriggerCommand,
    openCyclePopup,
  ]);

  const handleWalkArrival = useCallback(
    (px: number, pz: number) => {
      if (uiBlocking) return;
      let spots = inInterior ? interiorSpots : exteriorSpots;
      if (!inInterior && !isRiding) {
        const cPos = cyclePosRef.current;
        spots = [
          ...exteriorSpots,
          {
            id: 'cycle',
            ax: cPos.x,
            az: cPos.z,
            wx: cPos.x,
            wz: cPos.z,
            buildPopup: () => buildCyclePopup([cPos.x, cPos.y, cPos.z]),
          },
        ];
      }
      const enterRSq = inInterior ? INT_ENTER_RADIUS_SQ : EXT_ENTER_RADIUS_SQ;
      const exitRSq = inInterior ? INT_EXIT_RADIUS_SQ : EXT_EXIT_RADIUS_SQ;
      const res = evaluateSpotProximity({
        px,
        pz,
        spots,
        activePopupId,
        dismissedPopupId,
        enterRSq,
        exitRSq,
      });
      if (res.type === 'open') {
        onOpenPopup(res.spot.buildPopup(collectedCount, totalDossiers));
      }
    },
    [
      activePopupId,
      collectedCount,
      dismissedPopupId,
      exteriorSpots,
      inInterior,
      interiorSpots,
      isRiding,
      onOpenPopup,
      totalDossiers,
      uiBlocking,
    ]
  );

  const inayaPin = useMemo(
    () => WORLD_PINS.find((p) => p.id === 'inaya') ?? null,
    []
  );

  const activePopupWorldPos = useMemo<[number, number, number] | null>(() => {
    if (!activePopupId) return null;
    if (activePopupId === 'cycle') {
      const p = cyclePosRef.current;
      return [p.x, p.y, p.z];
    }
    if (activePopupId === 'cat-appu') {
      return [CATS_WORLD_POS[0] - 0.2, CATS_WORLD_POS[1], CATS_WORLD_POS[2]];
    }
    if (activePopupId === 'cat-kingini') {
      return [CATS_WORLD_POS[0] + 0.25, CATS_WORLD_POS[1], CATS_WORLD_POS[2]];
    }
    if (activePopupId === 'inaya') {
      return INAYA_WORLD_POS;
    }
    const worldMatch = WORLD_PINS.find((p) => p.id === activePopupId);
    if (worldMatch) return worldMatch.position;
    const stationMatch = INTERIOR_PINS.find((p) => p.id === activePopupId);
    if (stationMatch) return stationMatch.position;
    return null;
  }, [activePopupId]);

  const handleWalkFloor = useCallback((x: number, z: number) => {
    isUserPanningRef.current = false;
    pendingGoalRef.current = null;
    pendingStationRef.current = null;
    walkTargetRef.current = new THREE.Vector3(x, INTERIOR_FLOOR_Y, z);
  }, []);

  const handleWalkPlanePointerDown = (e: { nativeEvent: PointerEvent }) => {
    pointerDownPosRef.current = { x: e.nativeEvent.clientX, y: e.nativeEvent.clientY };
  };

  const handleWalkPlaneClick = (e: { point: THREE.Vector3; nativeEvent: MouseEvent }) => {
    if (inInterior) return;
    const start = pointerDownPosRef.current;
    if (start) {
      const dragDist = Math.hypot(
        e.nativeEvent.clientX - start.x,
        e.nativeEvent.clientY - start.y
      );
      if (dragDist > 8) return;
    }
    isUserPanningRef.current = false;
    pendingGoalRef.current = null;
    pendingPinRef.current = null;
    pendingCatRef.current = null;
    const [cx, cz] = clampToWalkable(e.point.x, e.point.z);
    walkTargetRef.current = new THREE.Vector3(cx, getGroundHeight(cx, cz), cz);
  };

  return (
    <div
      data-interior={inInterior ? 'true' : 'false'}
      data-paused={paused ? 'true' : 'false'}
      aria-hidden={paused}
      className={`fixed inset-0 h-[100dvh] w-full bg-paper overflow-hidden select-none nw-view-crossfade ${
        paused ? 'opacity-0 invisible pointer-events-none' : 'opacity-100 visible pointer-events-auto'
      }`}
    >
      <Canvas
        frameloop={paused ? 'never' : 'always'}
        shadows="soft"
        dpr={isMobile ? [1, 1.5] : [1, 1.75]}
        camera={{ position: [16.0, 14.8, 24.2], fov: 42, near: 0.5, far: 180 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 0.96,
        }}
      >
        <ShaderWarmup allExteriorReady={allExteriorReady} onCoreReady={onCoreReady} />
        <PerfProbe
          characterPosRef={characterPosRef}
          cycleSpeedRef={cycleSpeedRef}
          isRiding={isRiding}
          inInterior={inInterior}
          dawnProgress={dawnProgress}
        />
        <Atmosphere
          isMobile={isMobile}
          reducedMotion={reducedMotion}
          inInterior={inInterior}
          dawnProgress={dawnProgress}
        />

        {/* Exterior invisible ground raycast plane covering enlarged 1.6x terrain + bridge */}
        {!inInterior && (
          <mesh
            position={[0, 0.06, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            onPointerDown={handleWalkPlanePointerDown}
            onClick={handleWalkPlaneClick}
          >
            <planeGeometry args={[84, 76]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        )}

        <Suspense fallback={null}>
          <CoreTerrainAndZones
            inInterior={inInterior}
            reducedMotion={reducedMotion}
            onReady={() => setCoreReady(true)}
          />
          <InstancedProps dawnProgress={dawnProgress} reducedMotion={reducedMotion} />
          <CycleEntity
            cyclePosRef={cyclePosRef}
            cycleYawRef={cycleYawRef}
            cycleSteerRef={cycleSteerRef}
            cycleSpeedRef={cycleSpeedRef}
            characterPosRef={characterPosRef}
            isRiding={isRiding}
            isActivePopup={activePopupId === 'cycle'}
            inInterior={inInterior}
            paused={paused}
            reducedMotion={reducedMotion}
            onSelectCycle={handleSelectCycle}
          />
          <FavasCharacter
            characterPosRef={characterPosRef}
            walkTargetRef={walkTargetRef}
            pendingPinRef={pendingPinRef}
            pendingCatRef={pendingCatRef}
            pendingCycleRef={pendingCycleRef}
            pendingStationRef={pendingStationRef}
            keysPressedRef={keysPressedRef}
            isRiding={isRiding}
            cycleYawRef={cycleYawRef}
            cycleSteerRef={cycleSteerRef}
            cycleSpeedRef={cycleSpeedRef}
            reducedMotion={reducedMotion}
            inInterior={inInterior}
            onArrivePin={openPinPopup}
            onArriveCat={openCatPopup}
            onArriveCycle={openCyclePopup}
            onArriveStation={openStationPopup}
            onWalkArrival={handleWalkArrival}
            onNearbyStationChange={setNearbyStationId}
            onNearOfficeDoor={() => setShouldLoadInterior(true)}
            onUserWalkStart={() => {
              pendingGoalRef.current = null;
              isUserPanningRef.current = false;
            }}
          />
          <WorldPins
            visible={!inInterior && !paused}
            activePinId={activePopupId ?? activePinId}
            cameraAngle={cameraAngle}
            reducedMotion={reducedMotion}
            walkTargetRef={walkTargetRef}
            onSelectPin={handleSelectPin}
          />
        </Suspense>

        <SpotAnchorSync
          characterPosRef={characterPosRef}
          cyclePosRef={cyclePosRef}
          walkTargetRef={walkTargetRef}
          pendingGoalRef={pendingGoalRef}
          timeoutHoldRef={timeoutHoldRef}
          pendingPinRef={pendingPinRef}
          pendingCatRef={pendingCatRef}
          pendingCycleRef={pendingCycleRef}
          pendingStationRef={pendingStationRef}
          exteriorSpots={exteriorSpots}
          interiorSpots={interiorSpots}
          activePopupId={activePopupId}
          dismissedPopupId={dismissedPopupId}
          activePopupWorldPos={activePopupWorldPos}
          inInterior={inInterior}
          isRiding={isRiding}
          uiBlocking={uiBlocking}
          collectedCount={collectedCount}
          totalDossiers={totalDossiers}
          onOpenPopup={onOpenPopup}
          onClearPopup={onClearPopup}
          onPopupAnchorChange={onPopupAnchorChange}
          onNearCycleChange={onNearCycleChange}
        />

        {mountTier >= 1 && (
          <Suspense fallback={null}>
            <CatsEntity
              characterPosRef={characterPosRef}
              reducedMotion={reducedMotion}
              isDawn={dawnProgress > 0.5}
              onSelectCat={handleSelectCat}
            />
            <InayaEntity
              characterPosRef={characterPosRef}
              reducedMotion={reducedMotion}
              isDawn={dawnProgress > 0.5}
              onSelectInaya={() => {
                if (inayaPin) handleSelectPin(inayaPin);
              }}
            />
          </Suspense>
        )}

        {shouldLoadInterior && (
          <Suspense fallback={null}>
            <CaseRoomInterior
              visible={inInterior && !paused}
              reducedMotion={reducedMotion}
              activeStationId={activePopupId ?? activeStationId}
              nearbyStationId={nearbyStationId}
              onReady={() => setInteriorReady(true)}
              onSelectStation={handleSelectStation}
              onWalkFloor={handleWalkFloor}
            />
          </Suspense>
        )}

        <StreamedZones
          tierReady={coreReady}
          mountTier={mountTier}
          reducedMotion={reducedMotion}
          dawnProgress={dawnProgress}
          onZoneLoaded={handleZoneLoaded}
        />

        {mountTier >= 2 && (
          <Suspense fallback={null}>
            <FairgroundZone
              dawnProgress={dawnProgress}
              reducedMotion={reducedMotion}
              onReady={() => setFairgroundReady(true)}
            />
          </Suspense>
        )}

        <CameraRig
          characterPosRef={characterPosRef}
          angle={cameraAngle}
          inInterior={inInterior}
          command={cameraCommand}
          reducedMotion={reducedMotion}
          isUserPanningRef={isUserPanningRef}
        />
      </Canvas>

      {!inInterior && dawnProgress < 0.7 && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[15] nw-world-vignette"
        />
      )}

      {loadingLine && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-16 left-4 md:left-6 z-[240] nw-panel-surface px-3 py-2"
        >
          <span className="nw-hud-label text-practical">{loadingLine}</span>
        </div>
      )}
    </div>
  );
};
