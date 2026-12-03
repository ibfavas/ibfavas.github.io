import React, { useEffect, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { soundEngine } from '../lib/soundEngine';
import { clampActiveTitlePosition, ProximityMarkerButton } from './ProximityMarker';
import { WORLD_PINS, type WorldPin } from './worldLayout';

interface WorldPinsProps {
  visible: boolean;
  activePinId: string | null;
  revealedTitleId: string | null;
  reducedMotion: boolean;
  walkTargetRef: React.MutableRefObject<THREE.Vector3 | null>;
  onSelectPin: (pin: WorldPin) => void;
}

const SinglePin: React.FC<{
  pin: WorldPin;
  isActive: boolean;
  showTitle: boolean;
  hasAnyActiveTitle: boolean;
  reducedMotion: boolean;
  onTitleRef: (id: string, el: HTMLSpanElement | null) => void;
  onSelectPin: (pin: WorldPin) => void;
}> = ({ pin, isActive, showTitle, hasAnyActiveTitle, reducedMotion, onTitleRef, onSelectPin }) => {
  const diamondRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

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

  const highlight = isActive || showTitle || hovered;

  return (
    <group>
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

      <Html
        position={[
          pin.position[0],
          pin.position[1] + pin.labelHeightOffset,
          pin.position[2],
        ]}
        center
        zIndexRange={[35, 1]}
      >
        <ProximityMarkerButton
          id={pin.id}
          dataAttr="data-pin-id"
          label={pin.label}
          sublabel={pin.sublabel}
          highlight={highlight}
          showTitle={showTitle}
          hasAnyActiveTitle={hasAnyActiveTitle}
          reducedMotion={reducedMotion}
          onSelect={() => onSelectPin(pin)}
          onTitleRef={(el) => onTitleRef(pin.id, el)}
        />
      </Html>
    </group>
  );
};

const WORLD_PIN_MAP = new Map<string, WorldPin>(WORLD_PINS.map((p) => [p.id, p]));

export const WorldPins: React.FC<WorldPinsProps> = ({
  visible,
  activePinId,
  revealedTitleId,
  reducedMotion,
  walkTargetRef,
  onSelectPin,
}) => {
  const targetRingRef = useRef<THREE.Mesh>(null);
  const titleElMapRef = useRef<Map<string, HTMLSpanElement>>(new Map());
  const prevTitlePosRef = useRef<{ tx: number; ty: number; vis: string } | null>(null);
  const lastProjKeyRef = useRef('');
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

  useFrame(({ clock }) => {
    const ring = targetRingRef.current;
    if (ring) {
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
    }

    if (!revealedTitleId) return;
    const pin = WORLD_PIN_MAP.get(revealedTitleId);
    const titleEl = titleElMapRef.current.get(revealedTitleId);
    if (!pin || !titleEl) return;

    const projKey = `${revealedTitleId}|${activePinId ?? ''}|${camera.position.x.toFixed(2)},${camera.position.y.toFixed(2)},${camera.position.z.toFixed(2)}|${camera.quaternion.x.toFixed(3)},${camera.quaternion.y.toFixed(3)}|${size.width}x${size.height}`;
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
    <group name="world-pins">
      {WORLD_PINS.map((pin) => (
        <SinglePin
          key={pin.id}
          pin={pin}
          isActive={activePinId === pin.id}
          showTitle={revealedTitleId === pin.id}
          hasAnyActiveTitle={revealedTitleId !== null}
          reducedMotion={reducedMotion}
          onTitleRef={handleTitleRef}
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
