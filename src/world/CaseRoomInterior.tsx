import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Html, useGLTF } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { createCaseRoomTextures } from './caseRoomTextures';
import { soundEngine } from '../lib/soundEngine';
import { clampActiveTitlePosition, ProximityMarkerButton } from './ProximityMarker';
import { disposeObjectTree } from './ProgressiveZones';
import {
  clampToInterior,
  INTERIOR_FLOOR_Y,
  INTERIOR_PINS,
  type InteriorPin,
} from './worldLayout';

interface CaseRoomInteriorProps {
  visible: boolean;
  reducedMotion: boolean;
  activeStationId: string | null;
  nearbyStationId: string | null;
  revealedTitleId: string | null;
  onReady: () => void;
  onSelectStation: (pin: InteriorPin) => void;
  onWalkFloor: (x: number, z: number) => void;
}

const INTERIOR_PIN_MAP = new Map<string, InteriorPin>(INTERIOR_PINS.map((p) => [p.id, p]));

const SingleStationPin: React.FC<{
  pin: InteriorPin;
  isActive: boolean;
  isNearby: boolean;
  showTitle: boolean;
  hasAnyActiveTitle: boolean;
  reducedMotion: boolean;
  onTitleRef: (id: string, el: HTMLSpanElement | null) => void;
  onSelectStation: (pin: InteriorPin) => void;
}> = ({ pin, isActive, isNearby, showTitle, hasAnyActiveTitle, reducedMotion, onTitleRef, onSelectStation }) => {
  const diamondRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  useFrame(({ clock }) => {
    if (!diamondRef.current) return;
    if (reducedMotion) {
      diamondRef.current.position.y = pin.position[1] + 0.95;
      diamondRef.current.scale.setScalar(isNearby ? 1.2 : 1.0);
    } else {
      const t = clock.elapsedTime;
      diamondRef.current.rotation.y = t * (isNearby ? 1.8 : 1.1);
      diamondRef.current.position.y =
        pin.position[1] + 0.95 + Math.sin(t * 2.2 + pin.position[0]) * 0.06;
      const pulse = isNearby ? 1.18 + Math.sin(t * 5.0) * 0.14 : 1.0;
      diamondRef.current.scale.setScalar(pulse);
    }
  });

  const highlight = isActive || isNearby || showTitle || hovered;

  return (
    <group>
      {/* Ring has no pointer handler so clicks hit the diamond pin cleanly. */}
      <mesh
        position={[pin.position[0], pin.position[1] + 0.025, pin.position[2]]}
        rotation={[-Math.PI / 2, 0, 0]}
        raycast={() => null}
      >
        <ringGeometry args={[0.16, 0.25, 16]} />
        <meshBasicMaterial
          color={highlight ? '#d4ff4d' : '#b8f244'}
          transparent
          opacity={highlight ? 0.95 : 0.62}
          side={THREE.DoubleSide}
        />
      </mesh>

      <mesh
        ref={diamondRef}
        position={[pin.position[0], pin.position[1] + 0.95, pin.position[2]]}
        onClick={(e) => {
          e.stopPropagation();
          soundEngine.playTick('open');
          onSelectStation(pin);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          soundEngine.playTick('hover');
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        <octahedronGeometry args={[0.14, 0]} />
        <meshStandardMaterial
          color={highlight ? '#e0ff70' : '#b8f244'}
          emissive="#a8e642"
          emissiveIntensity={highlight ? 1.9 : 1.1}
          roughness={0.35}
        />
      </mesh>

      <Html
        position={[pin.position[0], pin.position[1] + pin.labelHeightOffset, pin.position[2]]}
        center
        zIndexRange={[35, 1]}
      >
        <ProximityMarkerButton
          id={pin.id}
          dataAttr="data-station-id"
          label={pin.label}
          sublabel={pin.sublabel}
          highlight={highlight}
          showTitle={showTitle}
          hasAnyActiveTitle={hasAnyActiveTitle}
          reducedMotion={reducedMotion}
          extraData={{ 'data-nearby': isNearby ? 'true' : 'false' }}
          onSelect={() => onSelectStation(pin)}
          onTitleRef={(el) => onTitleRef(pin.id, el)}
        />
      </Html>
    </group>
  );
};

export const CaseRoomInterior: React.FC<CaseRoomInteriorProps> = ({
  visible,
  reducedMotion,
  activeStationId,
  nearbyStationId,
  revealedTitleId,
  onReady,
  onSelectStation,
  onWalkFloor,
}) => {
  const { scene } = useGLTF('/models/office_interior.glb', false, false);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;
  const titleElMapRef = useRef<Map<string, HTMLSpanElement>>(new Map());
  const prevTitlePosRef = useRef<{ tx: number; ty: number; vis: string } | null>(null);
  const lastProjKeyRef = useRef('');
  const pointerDownRef = useRef<{ x: number; y: number } | null>(null);
  const { camera, size } = useThree();
  const scratchVec = useRef(new THREE.Vector3());

  const handleTitleRef = (id: string, el: HTMLSpanElement | null) => {
    if (el) titleElMapRef.current.set(id, el);
    else titleElMapRef.current.delete(id);
  };

  useEffect(() => {
    prevTitlePosRef.current = null;
    lastProjKeyRef.current = '';
  }, [revealedTitleId, size.width, size.height, visible]);

  const textures = useMemo(() => createCaseRoomTextures(), []);

  const cloned = useMemo(() => {
    const copy = scene.clone(true);

    const textureMap: Record<string, THREE.CanvasTexture> = {
      screen_cve_1: textures.screenCve1,
      screen_cve_2: textures.screenCve2,
      screen_sca: textures.screenSca,
      board_canvas: textures.boardCanvas,
      shelf_label: textures.shelfLabel,
      cert_canvas: textures.certCanvas,
    };

    copy.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh) return;
      const isFadingWall =
        mesh.name.startsWith('wall_') || mesh.name.startsWith('exit_door');
      mesh.castShadow = isFadingWall || mesh.name.startsWith('desk') || mesh.name.startsWith('chair');
      mesh.receiveShadow = true;

      const tex = textureMap[mesh.name];
      if (tex || isFadingWall) {
        if (Array.isArray(mesh.material)) {
          mesh.material = mesh.material.map((m) => m.clone());
        } else if (mesh.material) {
          mesh.material = mesh.material.clone();
        }
      }

      if (tex && !Array.isArray(mesh.material)) {
        const std = mesh.material as THREE.MeshStandardMaterial;
        std.map = tex;
        std.emissiveMap = mesh.name.startsWith('screen_') ? tex : null;
        if (mesh.name.startsWith('screen_')) {
          std.emissive = new THREE.Color('#ffffff');
          std.emissiveIntensity = 0.95;
        }
        std.needsUpdate = true;
      }
    });

    return copy;
  }, [scene, textures]);

  const wallGroups = useMemo(() => {
    const pick = (names: string[]) =>
      names
        .map((n) => cloned.getObjectByName(n) as THREE.Mesh | undefined)
        .filter((m): m is THREE.Mesh => Boolean(m));

    return {
      south: pick(['wall_south', 'exit_door', 'exit_door_handle', 'exit_door_light']),
      east: pick(['wall_east']),
      west: pick(['wall_west']),
      north: pick([
        'wall_north_base',
        'wall_north_top',
        'wall_north_left',
        'wall_north_right',
      ]),
    };
  }, [cloned]);

  useEffect(() => {
    onReadyRef.current();
    return () => {
      textures.dispose();
      disposeObjectTree(cloned);
    };
  }, [cloned, textures]);

  useFrame((_, rawDelta) => {
    if (!visible) return;
    const delta = Math.min(rawDelta, 0.1);
    const fadeStep = reducedMotion ? 1 : Math.min(1, delta * 9);

    const camPos = camera.position;
    const fadeGroup = (meshes: THREE.Mesh[], hide: boolean) => {
      const targetOpacity = hide ? 0.12 : 1.0;
      for (const m of meshes) {
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        for (const mat of mats) {
          mat.transparent = true;
          mat.opacity = THREE.MathUtils.lerp(mat.opacity, targetOpacity, fadeStep);
          mat.depthWrite = mat.opacity > 0.6;
        }
      }
    };

    fadeGroup(wallGroups.south, camPos.z > 1.85);
    fadeGroup(wallGroups.east, camPos.x > 2.35);
    fadeGroup(wallGroups.west, camPos.x < -2.35);
    fadeGroup(wallGroups.north, camPos.z < -2.25);

    if (!revealedTitleId) return;
    const pin = INTERIOR_PIN_MAP.get(revealedTitleId);
    const titleEl = titleElMapRef.current.get(revealedTitleId);
    if (!pin || !titleEl) return;

    const projKey = `${revealedTitleId}|${activeStationId ?? ''}|${camera.position.x.toFixed(2)},${camera.position.y.toFixed(2)},${camera.position.z.toFixed(2)}|${size.width}x${size.height}`;
    if (projKey === lastProjKeyRef.current) return;
    lastProjKeyRef.current = projKey;

    scratchVec.current.set(
      pin.position[0],
      pin.position[1] + pin.labelHeightOffset,
      pin.position[2]
    );
    prevTitlePosRef.current = clampActiveTitlePosition(
      scratchVec.current,
      titleEl,
      camera,
      size.width,
      size.height,
      prevTitlePosRef.current
    );
  });

  if (!visible) return null;

  return (
    <group name="case-room-interior">
      <primitive object={cloned} position={[0, 0.11, 0]} />

      <mesh
        position={[0, INTERIOR_FLOOR_Y + 0.01, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        onPointerDown={(e) => {
          e.stopPropagation();
          pointerDownRef.current = {
            x: e.nativeEvent.clientX,
            y: e.nativeEvent.clientY,
          };
        }}
        onClick={(e) => {
          e.stopPropagation();
          const start = pointerDownRef.current;
          if (start) {
            const drag = Math.hypot(
              e.nativeEvent.clientX - start.x,
              e.nativeEvent.clientY - start.y
            );
            if (drag > 14) return;
          }
          const [ix, iz] = clampToInterior(e.point.x, e.point.z);
          onWalkFloor(ix, iz);
        }}
      >
        <planeGeometry args={[5.9, 4.9]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {INTERIOR_PINS.map((pin) => (
        <SingleStationPin
          key={pin.id}
          pin={pin}
          isActive={activeStationId === pin.id}
          isNearby={nearbyStationId === pin.id}
          showTitle={revealedTitleId === pin.id}
          hasAnyActiveTitle={revealedTitleId !== null}
          reducedMotion={reducedMotion}
          onTitleRef={handleTitleRef}
          onSelectStation={onSelectStation}
        />
      ))}
    </group>
  );
};
