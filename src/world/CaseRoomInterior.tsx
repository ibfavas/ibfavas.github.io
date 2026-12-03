import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Html, useGLTF } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { createCaseRoomTextures } from './caseRoomTextures';
import { soundEngine } from '../lib/soundEngine';
import { resolvePinLabelLayout, type LabelEntry } from './labelPlacement';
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
  onReady: () => void;
  onSelectStation: (pin: InteriorPin) => void;
  onWalkFloor: (x: number, z: number) => void;
}

const SingleStationPin: React.FC<{
  pin: InteriorPin;
  isActive: boolean;
  isNearby: boolean;
  reducedMotion: boolean;
  btnMapRef: React.MutableRefObject<Map<string, HTMLButtonElement>>;
  onSelectStation: (pin: InteriorPin) => void;
}> = ({ pin, isActive, isNearby, reducedMotion, btnMapRef, onSelectStation }) => {
  const diamondRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const setBtnRef = (el: HTMLButtonElement | null) => {
    if (el) btnMapRef.current.set(pin.id, el);
    else btnMapRef.current.delete(pin.id);
  };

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

  const highlight = isActive || isNearby || hovered;

  return (
    <group>
      {/* Visual floor marker ring (non-interactive so hit areas stay strictly on the pin) */}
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

      {/* Shrunk clickable diamond pin */}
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
        <button
          ref={setBtnRef}
          type="button"
          data-station-id={pin.id}
          data-nearby={isNearby ? 'true' : 'false'}
          onClick={(e) => {
            e.stopPropagation();
            onSelectStation(pin);
          }}
          className={`px-2 py-1 rounded-card border font-mono text-xs leading-tight whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-focus ${
            highlight
              ? 'bg-accent text-accent-ink border-accent font-bold'
              : 'bg-paper/95 text-ink border-rule hover:border-accent'
          }`}
        >
          <span>{pin.label}</span>
          <span className={highlight ? 'ml-1.5 opacity-80' : 'ml-1.5 text-practical'}>
            {pin.sublabel}
          </span>
        </button>
      </Html>
    </group>
  );
};

export const CaseRoomInterior: React.FC<CaseRoomInteriorProps> = ({
  visible,
  reducedMotion,
  activeStationId,
  nearbyStationId,
  onReady,
  onSelectStation,
  onWalkFloor,
}) => {
  const { scene } = useGLTF('/models/office_interior.glb', false, false);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;
  const btnMapRef = useRef<Map<string, HTMLButtonElement>>(new Map());
  const btnSizeCacheRef = useRef<Map<string, { w: number; h: number }>>(new Map());
  const entriesPoolRef = useRef<LabelEntry[]>([]);
  const pointerDownRef = useRef<{ x: number; y: number } | null>(null);
  const { camera, size } = useThree();
  const scratchVec = useRef(new THREE.Vector3());

  useEffect(() => {
    btnSizeCacheRef.current.clear();
  }, [size.width, size.height, visible]);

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

    // 1. Fade walls between camera and respaced 6.2 x 5.2 room center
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

    // 2. Overlap-free, viewport-clamped station labels indoors (cached dims)
    const rawEntries = entriesPoolRef.current;
    rawEntries.length = 0;

    for (const pin of INTERIOR_PINS) {
      const btn = btnMapRef.current.get(pin.id);
      if (!btn) continue;
      scratchVec.current.set(
        pin.position[0],
        pin.position[1] + pin.labelHeightOffset,
        pin.position[2]
      );
      const dist = camPos.distanceTo(scratchVec.current);
      scratchVec.current.project(camera);
      if (scratchVec.current.z > 1) {
        btn.style.opacity = '0';
        btn.style.pointerEvents = 'none';
        continue;
      }
      let dims = btnSizeCacheRef.current.get(pin.id);
      if (!dims) {
        dims = { w: btn.offsetWidth || 120, h: btn.offsetHeight || 24 };
        btnSizeCacheRef.current.set(pin.id, dims);
      }
      rawEntries.push({
        key: pin.id,
        btn,
        dist,
        sx: (scratchVec.current.x * 0.5 + 0.5) * size.width,
        sy: (-scratchVec.current.y * 0.5 + 0.5) * size.height,
        w: dims.w,
        h: dims.h,
        isPriority: activeStationId === pin.id,
      });
    }

    const resolved = resolvePinLabelLayout(rawEntries, size.width, size.height, 8);
    resolved.forEach((res) => {
      const id = res.btn.dataset.stationId;
      if (!res.visible) {
        res.btn.style.opacity = '0';
        res.btn.style.pointerEvents = 'none';
        return;
      }
      res.btn.style.pointerEvents = 'auto';
      res.btn.style.transform =
        res.tx === 0 && res.ty === 0 ? '' : `translate(${res.tx}px, ${res.ty}px)`;
      const isSelected = Boolean(id && activeStationId === id);
      res.btn.style.opacity = res.rank === 0 || isSelected ? '1' : '0.92';
    });
  });

  if (!visible) return null;

  return (
    <group name="case-room-interior">
      <primitive object={cloned} position={[0, 0.11, 0]} />

      {/* Interior floor walk target plane */}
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
            if (drag > 8) return;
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
          reducedMotion={reducedMotion}
          btnMapRef={btnMapRef}
          onSelectStation={onSelectStation}
        />
      ))}
    </group>
  );
};
