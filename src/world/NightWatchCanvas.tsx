import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Atmosphere } from './Atmosphere';
import { CameraRig, type CameraAngle, type CameraCommand } from './CameraRig';
import { CaseRoomInterior } from './CaseRoomInterior';
import { CatsEntity, type CatId } from './CatsEntity';
import { FavasCharacter } from './FavasCharacter';
import { InayaEntity } from './InayaEntity';
import { InstancedProps } from './InstancedProps';
import { CoreTerrainAndZones, StreamedZones } from './ProgressiveZones';
import { WorldPins } from './WorldPins';
import {
  clampToWalkable,
  getGroundHeight,
  INTERIOR_FLOOR_Y,
  type InteriorPin,
  type WorldPin,
} from './worldLayout';
import type { PanelTarget } from '../types/nightWatch';

interface NightWatchCanvasProps {
  reducedMotion: boolean;
  inInterior: boolean;
  dawnProgress?: number;
  nearbyStationId: InteriorPin['id'] | null;
  sprintHeldRef: React.MutableRefObject<boolean>;
  cameraAngle: CameraAngle;
  cameraCommand: CameraCommand | null;
  onTriggerCommand: (cmd: CameraCommand) => void;
  onCycleAngle: () => void;
  onOpenPanel: (target: PanelTarget) => void;
  onOpenMemory: (id: 'home' | 'old-tree' | 'window') => void;
  onOpenCat: (cat: CatId) => void;
  onOpenInaya: () => void;
  onNearInaya: () => void;
  onEnterInterior: () => void;
  onExitInterior: () => void;
  onNearbyStationChange: (id: InteriorPin['id'] | null) => void;
}

const STREAM_ORDER: Array<'watchtower' | 'workshop' | 'houseboat' | 'old-tree'> = [
  'watchtower',
  'workshop',
  'houseboat',
  'old-tree',
];

const STREAM_LABELS: Record<'watchtower' | 'workshop' | 'houseboat' | 'old-tree', string> = {
  watchtower: 'Loading the watchtower…',
  workshop: 'Loading the workshop…',
  houseboat: 'Loading the houseboat…',
  'old-tree': 'Loading the old tree…',
};

const PerfProbe: React.FC = () => {
  const { gl } = useThree();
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
    const win = window as unknown as {
      __nwPerf?: { calls: number; triangles: number; fps: number };
    };
    win.__nwPerf = {
      calls: gl.info.render.calls,
      triangles: gl.info.render.triangles,
      fps: fpsRef.current,
    };
  });

  return null;
};

export const NightWatchCanvas: React.FC<NightWatchCanvasProps> = ({
  reducedMotion,
  inInterior,
  dawnProgress = 0,
  nearbyStationId,
  sprintHeldRef,
  cameraAngle,
  cameraCommand,
  onTriggerCommand,
  onCycleAngle,
  onOpenPanel,
  onOpenMemory,
  onOpenCat,
  onOpenInaya,
  onNearInaya,
  onEnterInterior,
  onExitInterior,
  onNearbyStationChange,
}) => {
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [coreReady, setCoreReady] = useState(false);
  const [loadedZones, setLoadedZones] = useState<Set<string>>(() => new Set());
  const [shouldLoadInterior, setShouldLoadInterior] = useState(false);
  const [interiorReady, setInteriorReady] = useState(false);
  const [activePinId, setActivePinId] = useState<string | null>(null);
  const [activeStationId, setActiveStationId] = useState<string | null>(null);

  const characterPosRef = useRef(new THREE.Vector3(0, 0.08, 5.4));
  const walkTargetRef = useRef<THREE.Vector3 | null>(null);
  const pendingPinRef = useRef<WorldPin | null>(null);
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

  // Place Favas inside/outside whenever `inInterior` flips (including HUD "Step outside")
  useEffect(() => {
    if (prevInteriorRef.current === inInterior) return;
    prevInteriorRef.current = inInterior;
    walkTargetRef.current = null;
    pendingPinRef.current = null;
    pendingStationRef.current = null;
    isUserPanningRef.current = false;

    if (inInterior) {
      setShouldLoadInterior(true);
      setActiveStationId(null);
      characterPosRef.current.set(0.45, INTERIOR_FLOOR_Y, 1.85);
    } else {
      setActivePinId(null);
      characterPosRef.current.set(0, 0.14, 4.6);
    }
  }, [inInterior]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.code === 'KeyC' && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey) {
        onCycleAngle();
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
        e.code === 'ArrowRight' ||
        e.code === 'ShiftLeft' ||
        e.code === 'ShiftRight'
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
  }, [onCycleAngle]);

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
    if (!coreReady) return 'Loading Home & Case Room…';
    if (shouldLoadInterior && !interiorReady) return 'Loading the Case Room…';
    for (const key of STREAM_ORDER) {
      if (!loadedZones.has(key)) return STREAM_LABELS[key];
    }
    return null;
  }, [coreReady, loadedZones, shouldLoadInterior, interiorReady]);

  const triggerPinAction = useCallback(
    (pin: WorldPin) => {
      setActivePinId(pin.id);
      if (pin.action.type === 'enter-interior') {
        setShouldLoadInterior(true);
        onEnterInterior();
        return;
      }
      onTriggerCommand({
        type: 'frame-zone',
        offset: pin.cameraOffset,
        seq: Date.now() + Math.random(),
      });
      if (pin.action.type === 'memory') {
        onOpenMemory(pin.action.memoryId);
      } else if (pin.action.type === 'dialogue') {
        onOpenInaya();
      } else {
        onOpenPanel(pin.action.target);
      }
    },
    [onEnterInterior, onOpenInaya, onOpenMemory, onOpenPanel, onTriggerCommand]
  );

  const handleSelectPin = useCallback(
    (pin: WorldPin) => {
      isUserPanningRef.current = false;
      if (pin.id === 'office') setShouldLoadInterior(true);
      const dist = Math.hypot(
        characterPosRef.current.x - pin.walkStop[0],
        characterPosRef.current.z - pin.walkStop[1]
      );
      if (dist <= 1.45) {
        walkTargetRef.current = null;
        pendingPinRef.current = null;
        triggerPinAction(pin);
        return;
      }
      const [cx, cz] = clampToWalkable(pin.walkStop[0], pin.walkStop[1]);
      walkTargetRef.current = new THREE.Vector3(cx, getGroundHeight(cx, cz), cz);
      pendingPinRef.current = pin;
      onTriggerCommand({
        type: 'follow-favas',
        seq: Date.now() + Math.random(),
      });
    },
    [onTriggerCommand, triggerPinAction]
  );

  const triggerStationAction = useCallback(
    (pin: InteriorPin) => {
      setActiveStationId(pin.id);
      if (pin.action.type === 'exit-interior') {
        onExitInterior();
      } else if (pin.action.type === 'memory') {
        onOpenMemory(pin.action.memoryId);
      } else {
        onOpenPanel(pin.action.target);
      }
    },
    [onExitInterior, onOpenMemory, onOpenPanel]
  );

  const handleSelectStation = useCallback(
    (pin: InteriorPin) => {
      isUserPanningRef.current = false;
      const dist = Math.hypot(
        characterPosRef.current.x - pin.walkStop[0],
        characterPosRef.current.z - pin.walkStop[1]
      );
      if (dist <= 0.75) {
        walkTargetRef.current = null;
        pendingStationRef.current = null;
        triggerStationAction(pin);
        return;
      }
      walkTargetRef.current = new THREE.Vector3(
        pin.walkStop[0],
        INTERIOR_FLOOR_Y,
        pin.walkStop[1]
      );
      pendingStationRef.current = pin;
    },
    [triggerStationAction]
  );

  const handleWalkFloor = useCallback((x: number, z: number) => {
    isUserPanningRef.current = false;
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
    pendingPinRef.current = null;
    const [cx, cz] = clampToWalkable(e.point.x, e.point.z);
    walkTargetRef.current = new THREE.Vector3(cx, getGroundHeight(cx, cz), cz);
  };

  return (
    <div
      data-interior={inInterior ? 'true' : 'false'}
      data-nearby-station={nearbyStationId ?? ''}
      className="relative h-[100dvh] w-full bg-paper overflow-hidden select-none"
    >
      <Canvas
        shadows="percentage"
        dpr={isMobile ? [1, 1.5] : [1, 2]}
        camera={{ position: [16.0, 14.8, 24.2], fov: 42, near: 0.5, far: 180 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
      >
        <PerfProbe />
        <Atmosphere
          isMobile={isMobile}
          reducedMotion={reducedMotion}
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
          <FavasCharacter
            characterPosRef={characterPosRef}
            walkTargetRef={walkTargetRef}
            pendingPinRef={pendingPinRef}
            pendingStationRef={pendingStationRef}
            keysPressedRef={keysPressedRef}
            sprintHeldRef={sprintHeldRef}
            reducedMotion={reducedMotion}
            inInterior={inInterior}
            onArrivePin={triggerPinAction}
            onArriveStation={triggerStationAction}
            onNearbyStationChange={onNearbyStationChange}
            onNearOfficeDoor={() => setShouldLoadInterior(true)}
            onUserWalkStart={() => {
              isUserPanningRef.current = false;
            }}
          />
          <WorldPins
            visible={!inInterior}
            activePinId={activePinId}
            cameraAngle={cameraAngle}
            reducedMotion={reducedMotion}
            walkTargetRef={walkTargetRef}
            onSelectPin={handleSelectPin}
          />
        </Suspense>

        {coreReady && (
          <Suspense fallback={null}>
            <CatsEntity
              characterPosRef={characterPosRef}
              reducedMotion={reducedMotion}
              isDawn={dawnProgress > 0.5}
              onSelectCat={onOpenCat}
            />
            <InayaEntity
              characterPosRef={characterPosRef}
              reducedMotion={reducedMotion}
              onSelectInaya={onOpenInaya}
              onNearInaya={onNearInaya}
            />
          </Suspense>
        )}

        {shouldLoadInterior && (
          <Suspense fallback={null}>
            <CaseRoomInterior
              visible={inInterior}
              reducedMotion={reducedMotion}
              activeStationId={activeStationId}
              nearbyStationId={nearbyStationId}
              onReady={() => setInteriorReady(true)}
              onSelectStation={handleSelectStation}
              onWalkFloor={handleWalkFloor}
            />
          </Suspense>
        )}

        <StreamedZones
          tierReady={coreReady}
          reducedMotion={reducedMotion}
          onZoneLoaded={handleZoneLoaded}
        />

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
