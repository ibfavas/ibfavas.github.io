import React, { useEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { disposeObjectTree } from './ProgressiveZones';
import { CATS_WORLD_POS } from './worldLayout';

export type CatId = 'appu' | 'kingini';

interface CatsEntityProps {
  characterPosRef: React.MutableRefObject<THREE.Vector3>;
  reducedMotion: boolean;
  isDawn?: boolean;
  inInterior?: boolean;
  onSelectCat: (cat: CatId) => void;
}

export const CatsEntity: React.FC<CatsEntityProps> = ({
  characterPosRef,
  reducedMotion,
  isDawn = false,
  inInterior = false,
  onSelectCat,
}) => {
  const { scene } = useGLTF('/models/cats.glb', false, false);

  const cloned = useMemo(() => {
    const copy = scene.clone(true);
    copy.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
    return copy;
  }, [scene]);

  const parts = useMemo(() => {
    return {
      appuBody: cloned.getObjectByName('appu_body') || null,
      appuHead: cloned.getObjectByName('appu_head') || null,
      appuEarL: cloned.getObjectByName('appu_ear_l') || null,
      appuEarR: cloned.getObjectByName('appu_ear_r') || null,
      kinginiBody: cloned.getObjectByName('kingini_body') || null,
      kinginiHead: cloned.getObjectByName('kingini_head') || null,
      kinginiLids: cloned.getObjectByName('kingini_eyelids') || null,
      kinginiTail: cloned.getObjectByName('kingini_tail') || null,
    };
  }, [cloned]);

  const baseAppuHeadY = useRef<number | null>(null);
  const headYawRef = useRef(0);
  const dawnBlendRef = useRef(0);

  useEffect(() => {
    if (parts.appuHead && baseAppuHeadY.current === null) {
      baseAppuHeadY.current = parts.appuHead.position.y;
    }
    return () => {
      disposeObjectTree(cloned);
    };
  }, [cloned, parts]);

  useFrame(({ clock }, rawDelta) => {
    if (inInterior) return;
    const favasPos = characterPosRef.current;
    const dxF = favasPos.x - CATS_WORLD_POS[0];
    const dzF = favasPos.z - CATS_WORLD_POS[2];
    if (dxF * dxF + dzF * dzF > 900) return;
    const delta = Math.min(rawDelta, 0.1);
    const t = clock.elapsedTime;
    const dawnTarget = isDawn ? 1 : 0;
    dawnBlendRef.current = THREE.MathUtils.lerp(
      dawnBlendRef.current,
      dawnTarget,
      reducedMotion ? 1 : Math.min(1, delta * 1.4)
    );
    const dawn = dawnBlendRef.current;

    if (reducedMotion) {
      if (parts.appuBody) parts.appuBody.scale.set(1, 1, 1);
      if (parts.appuEarL) parts.appuEarL.rotation.set(0, 0, 0);
      if (parts.appuEarR) parts.appuEarR.rotation.set(0, 0, 0);
      if (parts.appuHead && baseAppuHeadY.current !== null) {
        parts.appuHead.position.y = baseAppuHeadY.current + dawn * 0.04;
        parts.appuHead.rotation.x = -dawn * 0.35;
      }
      if (parts.kinginiBody) parts.kinginiBody.rotation.x = dawn * 0.25;
      if (parts.kinginiHead) parts.kinginiHead.rotation.set(0, 0, 0);
      if (parts.kinginiTail) parts.kinginiTail.rotation.set(0, 0, 0);
      if (parts.kinginiLids) parts.kinginiLids.scale.set(1, 0.12, 1);
      return;
    }

    if (parts.appuBody) {
      const breath = 1 + Math.sin(t * 1.35) * 0.032;
      parts.appuBody.scale.set(breath, 1 + Math.sin(t * 1.35) * 0.045, breath);
    }
    if (parts.appuEarL) {
      const cycle = t % 6.5;
      const twitch = cycle < 0.28 ? Math.sin(cycle * Math.PI * 7.1) * 0.26 : 0;
      parts.appuEarL.rotation.z = twitch;
    }
    if (parts.appuEarR) {
      const cycle = (t + 2.9) % 7.5;
      const twitch = cycle < 0.24 ? Math.sin(cycle * Math.PI * 8.3) * -0.22 : 0;
      parts.appuEarR.rotation.z = twitch;
    }
    if (parts.appuHead && baseAppuHeadY.current !== null) {
      parts.appuHead.position.y = baseAppuHeadY.current + dawn * 0.045;
      parts.appuHead.rotation.x = THREE.MathUtils.lerp(0, -0.38, dawn);
    }

    if (parts.kinginiTail) {
      parts.kinginiTail.rotation.z = Math.sin(t * 2.1) * 0.22 + Math.sin(t * 4.7) * 0.06;
    }
    if (parts.kinginiLids) {
      const blinkPhase = t % 4.6;
      const blink =
        blinkPhase > 4.28 && blinkPhase < 4.56
          ? Math.sin(((blinkPhase - 4.28) / 0.28) * Math.PI)
          : 0;
      parts.kinginiLids.scale.y = 0.08 + blink * 0.92;
    }
    if (parts.kinginiHead) {
      const favas = characterPosRef.current;
      const kx = CATS_WORLD_POS[0] + 0.24;
      const kz = CATS_WORLD_POS[2] - 0.06;
      const dx = favas.x - kx;
      const dz = favas.z - kz;
      const dist = Math.hypot(dx, dz);
      const targetYaw =
        dist < 6.5 ? THREE.MathUtils.clamp(Math.atan2(dx, dz), -0.9, 0.9) : 0;
      headYawRef.current = THREE.MathUtils.lerp(
        headYawRef.current,
        targetYaw,
        Math.min(1, delta * 3.5)
      );
      parts.kinginiHead.rotation.y = headYawRef.current;
    }
    if (parts.kinginiBody) {
      const dawnStretch = dawn * (0.22 + Math.sin(t * 1.1) * 0.04);
      parts.kinginiBody.rotation.x = dawnStretch;
    }
  });

  return (
    <group position={CATS_WORLD_POS} name="veranda-cats">
      <primitive
        object={cloned}
        onClick={(e: { stopPropagation: () => void; object: THREE.Object3D }) => {
          e.stopPropagation();
          const name = e.object.name || '';
          if (name.startsWith('appu')) {
            onSelectCat('appu');
          } else {
            onSelectCat('kingini');
          }
        }}
        onPointerOver={(e: { stopPropagation: () => void }) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      />
      <mesh
        position={[-0.20, 0.15, 0.0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectCat('appu');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <sphereGeometry args={[0.26, 8, 8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh
        position={[0.25, 0.24, 0.0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectCat('kingini');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <sphereGeometry args={[0.26, 8, 8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
};
