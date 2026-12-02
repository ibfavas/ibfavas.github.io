import React, { useEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { disposeObjectTree } from './ProgressiveZones';
import { INAYA_WORLD_POS } from './worldLayout';

interface InayaEntityProps {
  characterPosRef: React.MutableRefObject<THREE.Vector3>;
  reducedMotion: boolean;
  onSelectInaya: () => void;
  onNearInaya?: () => void;
}

export const InayaEntity: React.FC<InayaEntityProps> = ({
  characterPosRef,
  reducedMotion,
  onSelectInaya,
  onNearInaya,
}) => {
  const { scene } = useGLTF('/models/inaya.glb');
  const onNearRef = useRef(onNearInaya);
  onNearRef.current = onNearInaya;
  const wasNearRef = useRef(false);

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
      head: cloned.getObjectByName('inaya_head') || null,
      page: cloned.getObjectByName('inaya_page') || null,
    };
  }, [cloned]);

  const headPitchRef = useRef(0.28);
  const headYawRef = useRef(0);

  const lanternGlowTex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
      grad.addColorStop(0, 'rgba(247, 179, 76, 0.85)');
      grad.addColorStop(0.5, 'rgba(247, 179, 76, 0.25)');
      grad.addColorStop(1, 'rgba(247, 179, 76, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 64);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      lanternGlowTex.dispose();
      disposeObjectTree(cloned);
    };
  }, [cloned, lanternGlowTex]);

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.1);
    const favas = characterPosRef.current;
    const dx = favas.x - INAYA_WORLD_POS[0];
    const dz = favas.z - INAYA_WORLD_POS[2];
    const dist = Math.hypot(dx, dz);

    const nearNow = dist < 2.35;
    if (nearNow && !wasNearRef.current) {
      wasNearRef.current = true;
      onNearRef.current?.();
    } else if (dist > 3.2) {
      wasNearRef.current = false;
    }

    if (reducedMotion) {
      if (parts.head) parts.head.rotation.set(dist < 4.5 ? 0.05 : 0.28, 0, 0);
      if (parts.page) parts.page.rotation.z = 0;
      return;
    }

    // Look up from her book when Favas approaches
    const looking = dist < 4.5;
    const targetPitch = looking ? 0.04 : 0.30;
    const targetYaw = looking
      ? THREE.MathUtils.clamp(Math.atan2(dx, dz) - 0.52, -0.7, 0.7)
      : 0;
    headPitchRef.current = THREE.MathUtils.lerp(
      headPitchRef.current,
      targetPitch,
      Math.min(1, delta * 3.5)
    );
    headYawRef.current = THREE.MathUtils.lerp(
      headYawRef.current,
      targetYaw,
      Math.min(1, delta * 3.5)
    );
    if (parts.head) {
      parts.head.rotation.x = headPitchRef.current;
      parts.head.rotation.y = headYawRef.current;
    }

    // Gentle periodic page turn across book spine when reading
    if (parts.page) {
      const cycle = clock.elapsedTime % 5.8;
      if (!looking && cycle < 1.3) {
        const p = cycle / 1.3;
        parts.page.rotation.z = Math.sin(p * Math.PI) * 2.2;
      } else {
        parts.page.rotation.z = THREE.MathUtils.lerp(
          parts.page.rotation.z,
          0,
          Math.min(1, delta * 6)
        );
      }
    }
  });

  return (
    <group position={INAYA_WORLD_POS} rotation={[0, 0.52, 0]} name="inaya-reader">
      <primitive
        object={cloned}
        onClick={(e: { stopPropagation: () => void }) => {
          e.stopPropagation();
          onSelectInaya();
        }}
        onPointerOver={(e: { stopPropagation: () => void }) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      />
      <sprite position={[0.50, 0.62, 0.06]} scale={[1.6, 1.6, 1]} raycast={() => null}>
        <spriteMaterial
          map={lanternGlowTex}
          transparent
          opacity={0.78}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>
    </group>
  );
};
