import React, { useEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import {
  FENCE_INSTANCES,
  GRASS_INSTANCES,
  LAMP_INSTANCES,
  PALM_INSTANCES,
  type PropTransform,
} from './worldLayout';

interface InstancedPartProps {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  transforms: PropTransform[];
  castShadow?: boolean;
  receiveShadow?: boolean;
}

const InstancedPart: React.FC<InstancedPartProps> = ({
  geometry,
  material,
  transforms,
  castShadow = true,
  receiveShadow = true,
}) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const inst = meshRef.current;
    if (!inst) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < transforms.length; i++) {
      const [x, y, z, rotY, sc] = transforms[i];
      dummy.position.set(x, y, z);
      dummy.rotation.set(0, rotY, 0);
      dummy.scale.setScalar(sc);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
  }, [transforms]);

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, transforms.length]}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
      raycast={() => null}
    />
  );
};

export const InstancedProps: React.FC<{ dawnProgress?: number }> = ({
  dawnProgress = 0,
}) => {
  const { nodes } = useGLTF('/models/props.glb');

  const parts = useMemo(() => {
    const getMesh = (name: string) => nodes[name] as THREE.Mesh | undefined;
    return {
      palmTrunk: getMesh('palm_trunk'),
      palmFronds: getMesh('palm_fronds'),
      grassTuft: getMesh('grass_tuft'),
      lampBody: getMesh('lamp_post_body'),
      lampCap: getMesh('lamp_post_cap'),
      lampBulb: getMesh('lamp_post_bulb'),
      fencePost: getMesh('fence_post'),
    };
  }, [nodes]);

  // Pre-build one soft radial sprite texture for warm amber lamp halos (no real PointLight cost)
  const glowTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
      grad.addColorStop(0, 'rgba(245, 172, 73, 0.72)');
      grad.addColorStop(0.45, 'rgba(245, 172, 73, 0.22)');
      grad.addColorStop(1, 'rgba(245, 172, 73, 0.0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 64);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      glowTexture.dispose();
    };
  }, [glowTexture]);

  return (
    <group name="instanced-props">
      {parts.palmTrunk && (
        <InstancedPart
          geometry={parts.palmTrunk.geometry}
          material={parts.palmTrunk.material as THREE.Material}
          transforms={PALM_INSTANCES}
        />
      )}
      {parts.palmFronds && (
        <InstancedPart
          geometry={parts.palmFronds.geometry}
          material={parts.palmFronds.material as THREE.Material}
          transforms={PALM_INSTANCES}
        />
      )}
      {parts.grassTuft && (
        <InstancedPart
          geometry={parts.grassTuft.geometry}
          material={parts.grassTuft.material as THREE.Material}
          transforms={GRASS_INSTANCES}
          castShadow={false}
        />
      )}
      {parts.lampBody && (
        <InstancedPart
          geometry={parts.lampBody.geometry}
          material={parts.lampBody.material as THREE.Material}
          transforms={LAMP_INSTANCES}
        />
      )}
      {parts.lampCap && (
        <InstancedPart
          geometry={parts.lampCap.geometry}
          material={parts.lampCap.material as THREE.Material}
          transforms={LAMP_INSTANCES}
        />
      )}
      {parts.lampBulb && (
        <InstancedPart
          geometry={parts.lampBulb.geometry}
          material={parts.lampBulb.material as THREE.Material}
          transforms={LAMP_INSTANCES}
          castShadow={false}
        />
      )}
      {parts.fencePost && (
        <InstancedPart
          geometry={parts.fencePost.geometry}
          material={parts.fencePost.material as THREE.Material}
          transforms={FENCE_INSTANCES}
        />
      )}

      {LAMP_INSTANCES.map(([x, y, z], idx) => (
        <sprite key={idx} position={[x, y + 1.18, z]} scale={[2.2, 2.2, 1]} raycast={() => null}>
          <spriteMaterial
            map={glowTexture}
            transparent
            opacity={0.78 * (1 - dawnProgress * 0.78)}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      ))}
    </group>
  );
};
