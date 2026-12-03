import React, { useEffect, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { CameraAngle } from './CameraRig';
import { soundEngine } from '../lib/soundEngine';
import { resolvePinLabelLayout, type LabelEntry } from './labelPlacement';
import { WORLD_PINS, type WorldPin } from './worldLayout';

interface WorldPinsProps {
  visible: boolean;
  activePinId: string | null;
  cameraAngle: CameraAngle;
  reducedMotion: boolean;
  walkTargetRef: React.MutableRefObject<THREE.Vector3 | null>;
  onSelectPin: (pin: WorldPin) => void;
}

const SinglePin: React.FC<{
  pin: WorldPin;
  isActive: boolean;
  reducedMotion: boolean;
  btnMapRef: React.MutableRefObject<Map<string, HTMLButtonElement>>;
  onSelectPin: (pin: WorldPin) => void;
}> = ({ pin, isActive, reducedMotion, btnMapRef, onSelectPin }) => {
  const diamondRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const setBtnRef = (el: HTMLButtonElement | null) => {
    if (el) {
      btnMapRef.current.set(pin.id, el);
    } else {
      btnMapRef.current.delete(pin.id);
    }
  };

  useFrame(({ clock }) => {
    if (!diamondRef.current) return;
    if (reducedMotion) {
      diamondRef.current.position.y = pin.position[1] + 1.05;
    } else {
      const t = clock.elapsedTime;
      diamondRef.current.rotation.y = t * 1.1;
      diamondRef.current.position.y =
        pin.position[1] + 1.05 + Math.sin(t * 2.2 + pin.position[0]) * 0.1;
    }
  });

  const highlight = isActive || hovered;

  return (
    <group>
      {/* Ground beacon ring */}
      <mesh
        position={[pin.position[0], pin.position[1] + 0.03, pin.position[2]]}
        rotation={[-Math.PI / 2, 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectPin(pin);
        }}
      >
        <ringGeometry args={[0.38, 0.56, 20]} />
        <meshBasicMaterial
          color={highlight ? '#d4ff4d' : '#b8f244'}
          transparent
          opacity={highlight ? 0.92 : 0.52}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Floating lime diamond marker */}
      <mesh
        ref={diamondRef}
        position={[pin.position[0], pin.position[1] + 1.05, pin.position[2]]}
        onClick={(e) => {
          e.stopPropagation();
          soundEngine.playTick('open');
          onSelectPin(pin);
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
        <octahedronGeometry args={[0.28, 0]} />
        <meshStandardMaterial
          color={highlight ? '#e0ff70' : '#b8f244'}
          emissive="#a8e642"
          emissiveIntensity={highlight ? 1.8 : 1.0}
          roughness={0.35}
        />
      </mesh>

      {/* Elevated mono label above building roofs */}
      <Html
        position={[
          pin.position[0],
          pin.position[1] + pin.labelHeightOffset,
          pin.position[2],
        ]}
        center
        zIndexRange={[35, 1]}
      >
        <button
          ref={setBtnRef}
          type="button"
          data-pin-id={pin.id}
          onClick={(e) => {
            e.stopPropagation();
            onSelectPin(pin);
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

export const WorldPins: React.FC<WorldPinsProps> = ({
  visible,
  activePinId,
  cameraAngle,
  reducedMotion,
  walkTargetRef,
  onSelectPin,
}) => {
  const targetRingRef = useRef<THREE.Mesh>(null);
  const btnMapRef = useRef<Map<string, HTMLButtonElement>>(new Map());
  const cameraAngleRef = useRef<CameraAngle>(cameraAngle);
  cameraAngleRef.current = cameraAngle;
  const activePinRef = useRef<string | null>(activePinId);
  activePinRef.current = activePinId;
  const { camera, size } = useThree();
  const scratchVec = useRef(new THREE.Vector3());
  const btnSizeCacheRef = useRef<Map<string, { w: number; h: number }>>(new Map());
  const prevStyleRef = useRef<
    Map<string, { vis: string; pe: string; op: string; tr: string; z: string }>
  >(new Map());
  const entriesPoolRef = useRef<LabelEntry[]>([]);

  useEffect(() => {
    btnSizeCacheRef.current.clear();
  }, [size.width, size.height, visible]);

  useFrame(({ clock }) => {
    // Project every pin label to 2D screen coordinates without per-frame DOM reads
    const rawEntries = entriesPoolRef.current;
    rawEntries.length = 0;

    for (const pin of WORLD_PINS) {
      const btn = btnMapRef.current.get(pin.id);
      if (!btn) continue;
      scratchVec.current.set(
        pin.position[0],
        pin.position[1] + pin.labelHeightOffset,
        pin.position[2]
      );
      const dist = camera.position.distanceTo(scratchVec.current);
      scratchVec.current.project(camera);
      if (scratchVec.current.z > 1) {
        const prev = prevStyleRef.current.get(pin.id);
        if (!prev || prev.vis !== 'hidden' || prev.op !== '0') {
          btn.style.opacity = '0';
          btn.style.visibility = 'hidden';
          btn.style.pointerEvents = 'none';
          prevStyleRef.current.set(pin.id, {
            vis: 'hidden',
            pe: 'none',
            op: '0',
            tr: prev?.tr ?? '',
            z: prev?.z ?? '',
          });
        }
        continue;
      }
      let dims = btnSizeCacheRef.current.get(pin.id);
      if (!dims) {
        dims = { w: btn.offsetWidth || 120, h: btn.offsetHeight || 26 };
        btnSizeCacheRef.current.set(pin.id, dims);
      }
      const sx = (scratchVec.current.x * 0.5 + 0.5) * size.width;
      const sy = (-scratchVec.current.y * 0.5 + 0.5) * size.height;
      rawEntries.push({
        key: pin.id,
        btn,
        dist,
        sx,
        sy,
        w: dims.w,
        h: dims.h,
        isPriority: activePinRef.current === pin.id,
      });
    }

    const isOverview = cameraAngleRef.current === 'watchtower';
    const resolved = resolvePinLabelLayout(rawEntries, size.width, size.height, 6);

    for (const res of resolved) {
      const id = res.btn.dataset.pinId || '';
      const isSelected = Boolean(id && activePinRef.current === id);
      const prev = prevStyleRef.current.get(id);
      if (!res.visible) {
        if (!prev || prev.vis !== 'hidden' || prev.op !== '0') {
          res.btn.style.opacity = '0';
          res.btn.style.visibility = 'hidden';
          res.btn.style.pointerEvents = 'none';
          prevStyleRef.current.set(id, {
            vis: 'hidden',
            pe: 'none',
            op: '0',
            tr: prev?.tr ?? '',
            z: prev?.z ?? '',
          });
        }
        continue;
      }
      const tr = res.tx === 0 && res.ty === 0 ? '' : `translate(${res.tx}px, ${res.ty}px)`;
      const isNearest = res.rank === 0;
      let opacity = 1;
      if (!isNearest && !isSelected) {
        opacity = isOverview
          ? THREE.MathUtils.clamp(1 - (res.dist - 54) / 48, 0.58, 0.96)
          : THREE.MathUtils.clamp(1 - (res.dist - 36) / 34, 0.38, 1);
      }
      const op = opacity.toFixed(2);
      const z = isNearest || isSelected ? '32' : String(Math.max(1, 25 - res.rank));

      if (!prev || prev.vis !== 'visible') res.btn.style.visibility = 'visible';
      if (!prev || prev.pe !== 'auto') res.btn.style.pointerEvents = 'auto';
      if (!prev || prev.tr !== tr) res.btn.style.transform = tr;
      if (!prev || prev.op !== op) res.btn.style.opacity = op;
      if (!prev || prev.z !== z) {
        const wrapper = res.btn.parentElement;
        if (wrapper) wrapper.style.zIndex = z;
      }
      prevStyleRef.current.set(id, { vis: 'visible', pe: 'auto', op, tr, z });
    }

    // 2. Ground target pulse ring
    const ring = targetRingRef.current;
    if (!ring) return;
    if (walkTargetRef.current) {
      ring.visible = true;
      ring.position.set(
        walkTargetRef.current.x,
        walkTargetRef.current.y + 0.05,
        walkTargetRef.current.z
      );
      if (!reducedMotion) {
        const s = 0.85 + Math.sin(clock.elapsedTime * 5) * 0.15;
        ring.scale.set(s, s, 1);
      }
    } else {
      ring.visible = false;
    }
  });

  if (!visible) return null;

  return (
    <group name="world-pins">
      {WORLD_PINS.map((pin) => (
        <SinglePin
          key={pin.id}
          pin={pin}
          isActive={activePinId === pin.id}
          reducedMotion={reducedMotion}
          btnMapRef={btnMapRef}
          onSelectPin={onSelectPin}
        />
      ))}

      <mesh ref={targetRingRef} rotation={[-Math.PI / 2, 0, 0]} visible={false} raycast={() => null}>
        <ringGeometry args={[0.25, 0.4, 20]} />
        <meshBasicMaterial color="#b8f244" transparent opacity={0.85} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};
