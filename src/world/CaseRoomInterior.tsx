import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Html, useGLTF } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { createCaseRoomTextures } from './caseRoomTextures';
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
  onReady: () => void;
  onSelectStation: (pin: InteriorPin) => void;
  onWalkFloor: (x: number, z: number) => void;
}

const SingleStationPin: React.FC<{
  pin: InteriorPin;
  isActive: boolean;
  reducedMotion: boolean;
  btnMapRef: React.MutableRefObject<Map<string, HTMLButtonElement>>;
  onSelectStation: (pin: InteriorPin) => void;
}> = ({ pin, isActive, reducedMotion, btnMapRef, onSelectStation }) => {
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
    } else {
      const t = clock.elapsedTime;
      diamondRef.current.rotation.y = t * 1.1;
      diamondRef.current.position.y =
        pin.position[1] + 0.95 + Math.sin(t * 2.2 + pin.position[0]) * 0.06;
    }
  });

  const highlight = isActive || hovered;

  return (
    <group>
      <mesh
        position={[pin.position[0], pin.position[1] + 0.025, pin.position[2]]}
        rotation={[-Math.PI / 2, 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectStation(pin);
        }}
      >
        <ringGeometry args={[0.2, 0.3, 18]} />
        <meshBasicMaterial
          color={highlight ? '#d4ff4d' : '#b8f244'}
          transparent
          opacity={highlight ? 0.95 : 0.65}
          side={THREE.DoubleSide}
        />
      </mesh>

      <mesh
        ref={diamondRef}
        position={[pin.position[0], pin.position[1] + 0.95, pin.position[2]]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectStation(pin);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        <octahedronGeometry args={[0.16, 0]} />
        <meshStandardMaterial
          color={highlight ? '#e0ff70' : '#b8f244'}
          emissive="#a8e642"
          emissiveIntensity={highlight ? 1.8 : 1.1}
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
  onReady,
  onSelectStation,
  onWalkFloor,
}) => {
  const { scene } = useGLTF('/models/office_interior.glb');
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;
  const btnMapRef = useRef<Map<string, HTMLButtonElement>>(new Map());
  const pointerDownRef = useRef<{ x: number; y: number } | null>(null);
  const { camera, size } = useThree();
  const scratchVec = useRef(new THREE.Vector3());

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
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      // Clone materials so per-wall opacity fading never mutates cached GLTF materials
      if (Array.isArray(mesh.material)) {
        mesh.material = mesh.material.map((m) => m.clone());
      } else if (mesh.material) {
        mesh.material = mesh.material.clone();
      }

      const tex = textureMap[mesh.name];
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

    // 1. Fade walls between camera and room center so view is never blocked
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

    fadeGroup(wallGroups.south, camPos.z > 1.35);
    fadeGroup(wallGroups.east, camPos.x > 1.65);
    fadeGroup(wallGroups.west, camPos.x < -1.65);
    fadeGroup(wallGroups.north, camPos.z < -1.65);

    // 2. Overlap-free station labels indoors
    const entries: Array<{
      pin: InteriorPin;
      btn: HTMLButtonElement;
      dist: number;
      sx: number;
      sy: number;
      w: number;
      h: number;
    }> = [];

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
        continue;
      }
      entries.push({
        pin,
        btn,
        dist,
        sx: (scratchVec.current.x * 0.5 + 0.5) * size.width,
        sy: (-scratchVec.current.y * 0.5 + 0.5) * size.height,
        w: btn.offsetWidth || 120,
        h: btn.offsetHeight || 26,
      });
    }

    entries.sort((a, b) => a.dist - b.dist || a.pin.id.localeCompare(b.pin.id));
    const placed: Array<{ left: number; right: number; top: number; bottom: number }> = [];

    entries.forEach((item, rank) => {
      const isNearest = rank === 0;
      const isSelected = activeStationId === item.pin.id;
      const pad = 6;
      let offsetY = 0;

      for (let step = 0; step < 5; step++) {
        const cy = item.sy + offsetY;
        const rect = {
          left: item.sx - item.w * 0.5 - pad,
          right: item.sx + item.w * 0.5 + pad,
          top: cy - item.h * 0.5 - pad,
          bottom: cy + item.h * 0.5 + pad,
        };
        const overlaps = placed.some(
          (p) =>
            rect.left < p.right &&
            rect.right > p.left &&
            rect.top < p.bottom &&
            rect.bottom > p.top
        );
        if (!overlaps) {
          placed.push(rect);
          break;
        }
        offsetY -= item.h + 10;
        if (step === 4) placed.push(rect);
      }

      item.btn.style.transform = offsetY === 0 ? '' : `translateY(${offsetY}px)`;
      item.btn.style.opacity = isNearest || isSelected ? '1' : '0.9';
    });
  });

  if (!visible) return null;

  return (
    <group name="case-room-interior">
      <primitive object={cloned} position={[0, 0.11, 0]} />

      {/* Warm desk lamp practical + soft interior fill */}
      <pointLight
        position={[0.12, 1.75, -0.95]}
        color="#f7b34c"
        intensity={10.5}
        distance={8.5}
        decay={2}
      />
      <pointLight
        position={[0.9, 2.25, 0.45]}
        color="#7da8b3"
        intensity={6.0}
        distance={8.5}
        decay={2}
      />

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
        <planeGeometry args={[4.4, 3.8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {INTERIOR_PINS.map((pin) => (
        <SingleStationPin
          key={pin.id}
          pin={pin}
          isActive={activeStationId === pin.id}
          reducedMotion={reducedMotion}
          btnMapRef={btnMapRef}
          onSelectStation={onSelectStation}
        />
      ))}
    </group>
  );
};
