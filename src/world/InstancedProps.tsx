import React, { useEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  FENCE_INSTANCES,
  GRASS_INSTANCES,
  HIBISCUS_INSTANCES,
  LAMP_INSTANCES,
  PALM_INSTANCES,
  REED_INSTANCES,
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

// Window/lantern wet ground sheen streak anchors (lamps + Home/Office glowing facades)
const WET_STREAK_POSITIONS: Array<[number, number, number, number]> = [
  ...LAMP_INSTANCES.map(([x, y, z]): [number, number, number, number] => [x, y + 0.015, z + 0.35, 1.0]),
  [-18.75, 0.08, -2.5, 1.15],
  [-16.25, 0.08, -2.5, 1.15],
  [-1.35, 0.08, 3.3, 1.2],
  [1.35, 0.08, 3.3, 1.2],
];

export const InstancedProps: React.FC<{
  dawnProgress?: number;
  reducedMotion?: boolean;
}> = ({ dawnProgress = 0, reducedMotion = false }) => {
  const { nodes } = useGLTF('/models/props.glb');
  const coneMeshRef = useRef<THREE.InstancedMesh>(null);
  const streakMeshRef = useRef<THREE.InstancedMesh>(null);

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
      canalReed: getMesh('canal_reed'),
      hibiscusBush: getMesh('hibiscus_bush'),
      hibiscusBlooms: getMesh('hibiscus_blooms'),
    };
  }, [nodes]);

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

  const coneGeo = useMemo(() => new THREE.ConeGeometry(0.95, 1.25, 14, 1, true), []);
  const coneMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uOpacity: { value: 0.16 },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          varying vec2 vUv;
          uniform float uOpacity;
          void main() {
            float verticalFade = smoothstep(0.0, 0.72, vUv.y) * smoothstep(1.0, 0.78, vUv.y);
            vec3 amber = vec3(0.96, 0.67, 0.29);
            gl_FragColor = vec4(amber, verticalFade * uOpacity);
          }
        `,
      }),
    []
  );

  const streakGeo = useMemo(() => new THREE.PlaneGeometry(1.15, 2.35), []);
  const streakMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: 0.24 },
          uReduceMotion: { value: 0 },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          varying vec2 vUv;
          uniform float uTime;
          uniform float uOpacity;
          uniform float uReduceMotion;
          void main() {
            float dx = abs(vUv.x - 0.5) * 2.0;
            float dy = abs(vUv.y - 0.5) * 2.0;
            float radial = smoothstep(1.0, 0.0, dx) * smoothstep(1.0, 0.1, dy);
            float ripple = uReduceMotion > 0.5
              ? 0.92
              : 0.78 + 0.22 * sin(vUv.y * 26.0 - uTime * 3.8 + sin(vUv.x * 14.0));
            vec3 col = vec3(0.96, 0.67, 0.29) * radial * ripple;
            gl_FragColor = vec4(col, radial * ripple * uOpacity);
          }
        `,
      }),
    []
  );

  useEffect(() => {
    const coneInst = coneMeshRef.current;
    const dummy = new THREE.Object3D();
    if (coneInst) {
      LAMP_INSTANCES.forEach(([x, y, z], idx) => {
        dummy.position.set(x, y + 0.58, z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        coneInst.setMatrixAt(idx, dummy.matrix);
      });
      coneInst.instanceMatrix.needsUpdate = true;
      coneInst.computeBoundingSphere();
    }

    const streakInst = streakMeshRef.current;
    if (streakInst) {
      WET_STREAK_POSITIONS.forEach(([x, y, z, s], idx) => {
        dummy.position.set(x, y, z);
        dummy.rotation.set(-Math.PI / 2, 0, 0);
        dummy.scale.set(s, s, 1);
        dummy.updateMatrix();
        streakInst.setMatrixAt(idx, dummy.matrix);
      });
      streakInst.instanceMatrix.needsUpdate = true;
      streakInst.computeBoundingSphere();
    }
  }, []);

  useFrame(({ clock }) => {
    const duskScale = Math.max(0, 1 - dawnProgress * 0.85);
    coneMat.uniforms.uOpacity.value = 0.085 * duskScale;
    streakMat.uniforms.uOpacity.value = 0.13 * duskScale;
    streakMat.uniforms.uReduceMotion.value = reducedMotion ? 1.0 : 0.0;
    if (!reducedMotion) {
      streakMat.uniforms.uTime.value = clock.elapsedTime;
    }
  });

  useEffect(() => {
    return () => {
      glowTexture.dispose();
      coneGeo.dispose();
      coneMat.dispose();
      streakGeo.dispose();
      streakMat.dispose();
    };
  }, [glowTexture, coneGeo, coneMat, streakGeo, streakMat]);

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
      {parts.canalReed && (
        <InstancedPart
          geometry={parts.canalReed.geometry}
          material={parts.canalReed.material as THREE.Material}
          transforms={REED_INSTANCES}
          castShadow={false}
        />
      )}
      {parts.hibiscusBush && (
        <InstancedPart
          geometry={parts.hibiscusBush.geometry}
          material={parts.hibiscusBush.material as THREE.Material}
          transforms={HIBISCUS_INSTANCES}
        />
      )}
      {parts.hibiscusBlooms && (
        <InstancedPart
          geometry={parts.hibiscusBlooms.geometry}
          material={parts.hibiscusBlooms.material as THREE.Material}
          transforms={HIBISCUS_INSTANCES}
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

      {/* Soft additive downward lamp light cones (1 instanced draw call) */}
      <instancedMesh
        ref={coneMeshRef}
        args={[coneGeo, coneMat, LAMP_INSTANCES.length]}
        frustumCulled={false}
        raycast={() => null}
      />

      {/* Wet-ground shimmering reflection streaks under lamps & front windows */}
      <instancedMesh
        ref={streakMeshRef}
        args={[streakGeo, streakMat, WET_STREAK_POSITIONS.length]}
        frustumCulled={false}
        raycast={() => null}
      />

      {LAMP_INSTANCES.map(([x, y, z], idx) => (
        <sprite key={idx} position={[x, y + 1.18, z]} scale={[1.7, 1.7, 1]} raycast={() => null}>
          <spriteMaterial
            map={glowTexture}
            transparent
            opacity={0.42 * (1 - dawnProgress * 0.78)}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      ))}
    </group>
  );
};
