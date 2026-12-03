import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function disposeObjectTree(root: THREE.Object3D) {
  root.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const mat of mats) {
        for (const value of Object.values(mat)) {
          if (value && (value as THREE.Texture).isTexture) {
            (value as THREE.Texture).dispose();
          }
        }
        mat.dispose();
      }
    }
  });
}

function usePreparedGLB(
  url: string,
  onReady?: () => void,
  cloneMaterials = false,
  castShadow = true
) {
  const { scene } = useGLTF(url, false, false);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  const cloned = useMemo(() => {
    const copy = scene.clone(true);
    copy.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = castShadow;
        mesh.receiveShadow = true;
        if (cloneMaterials) {
          if (Array.isArray(mesh.material)) {
            mesh.material = mesh.material.map((m) => m.clone());
          } else if (mesh.material) {
            mesh.material = mesh.material.clone();
          }
        }
      }
    });
    return copy;
  }, [scene, cloneMaterials, castShadow]);

  useEffect(() => {
    onReadyRef.current?.();
    return () => {
      disposeObjectTree(cloned);
    };
  }, [cloned]);

  return cloned;
}

export const CoreTerrainAndZones: React.FC<{
  inInterior: boolean;
  reducedMotion: boolean;
  onReady?: () => void;
}> = ({ inInterior, reducedMotion, onReady }) => {
  const terrain = usePreparedGLB('/models/terrain.glb', undefined, false, false);
  const home = usePreparedGLB('/models/home.glb', undefined, true);
  const office = usePreparedGLB('/models/office.glb', onReady, true);
  const officeRef = useRef<THREE.Group>(null);
  const opacityRef = useRef(1);
  const lastAppliedOpacityRef = useRef(1);

  const flickerMats = useMemo(() => {
    const out: THREE.MeshStandardMaterial[] = [];
    for (const name of ['window_front_r', 'window_side_e', 'porch_lantern']) {
      const obj = home.getObjectByName(name) as THREE.Mesh | undefined;
      const mat = obj?.material as THREE.MeshStandardMaterial | undefined;
      if (mat && 'emissiveIntensity' in mat) {
        out.push(mat);
      }
    }
    return out;
  }, [home]);

  useFrame(({ clock }, rawDelta) => {
    const target = inInterior ? 0 : 1;
    const step = reducedMotion ? 1 : Math.min(1, Math.min(rawDelta, 0.1) * 5.5);
    opacityRef.current = THREE.MathUtils.lerp(opacityRef.current, target, step);

    if (
      officeRef.current &&
      Math.abs(opacityRef.current - lastAppliedOpacityRef.current) > 0.004
    ) {
      const nextOp = Math.abs(opacityRef.current - target) <= 0.004 ? target : opacityRef.current;
      opacityRef.current = nextOp;
      lastAppliedOpacityRef.current = nextOp;
      officeRef.current.visible = nextOp > 0.02;
      officeRef.current.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (!mesh.isMesh || !mesh.material) return;
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const mat of mats) {
          mat.transparent = nextOp < 0.99;
          mat.opacity = nextOp;
          mat.depthWrite = nextOp > 0.9;
        }
      });
    }

    // Subtle filament flicker in two cabin windows + porch lantern (halted under reduced-motion)
    const t = clock.elapsedTime;
    flickerMats.forEach((mat, i) => {
      mat.emissiveIntensity = reducedMotion
        ? 2.6
        : 2.6 + Math.sin(t * 4.7 + i * 1.9) * Math.sin(t * 7.3 + i) * 0.24;
    });
  });

  return (
    <group name="core-zones">
      <primitive object={terrain} position={[0, 0, 0]} />
      <group ref={officeRef} position={[0, 0.11, 0]}>
        <primitive object={office} />
      </group>
      <primitive object={home} position={[-17.5, 0.11, -5.0]} />
    </group>
  );
};

const WatchtowerZone: React.FC<{
  reducedMotion: boolean;
  dawnProgress?: number;
  onReady: () => void;
}> = ({
  reducedMotion,
  dawnProgress = 0,
  onReady,
}) => {
  const watchtower = usePreparedGLB('/models/watchtower.glb', onReady);
  const beaconRef = useRef<THREE.Group>(null);
  const beaconMesh = useMemo(() => watchtower.getObjectByName('beacon_head'), [watchtower]);

  const beamMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uColor: { value: new THREE.Color('#f5ac49') },
          uOpacity: { value: 0.11 },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          varying vec3 vWorldNormal;
          varying vec3 vViewDir;
          void main() {
            vUv = uv;
            vec4 worldPos = modelMatrix * vec4(position, 1.0);
            vWorldNormal = normalize(mat3(modelMatrix) * normal);
            vViewDir = normalize(cameraPosition - worldPos.xyz);
            gl_Position = projectionMatrix * viewMatrix * worldPos;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor;
          uniform float uOpacity;
          varying vec2 vUv;
          varying vec3 vWorldNormal;
          varying vec3 vViewDir;
          void main() {
            float fresnel = pow(abs(dot(normalize(vWorldNormal), normalize(vViewDir))), 2.2);
            float farFade = smoothstep(0.02, 0.62, vUv.y);
            float nearFade = smoothstep(1.0, 0.88, vUv.y);
            float alpha = fresnel * farFade * nearFade * uOpacity;
            gl_FragColor = vec4(uColor, alpha);
          }
        `,
      }),
    []
  );

  useEffect(() => () => beamMat.dispose(), [beamMat]);

  useFrame((_, delta) => {
    const dawnFade = Math.max(0, 1 - THREE.MathUtils.smoothstep(dawnProgress, 0.35, 0.78));
    beamMat.uniforms.uOpacity.value = 0.11 * dawnFade;
    if (beaconRef.current) {
      beaconRef.current.visible = dawnFade > 0.01;
    }
    if (reducedMotion) return;
    if (beaconRef.current) {
      beaconRef.current.rotation.y += delta * 0.34;
    }
    if (beaconMesh) {
      beaconMesh.rotation.y += delta * 0.34;
    }
  });

  return (
    <group position={[17.5, 1.3, -16.0]}>
      <primitive object={watchtower} />
      <group ref={beaconRef} position={[0, 5.2, 0]}>
        <mesh
          position={[0, -0.3, 6.2]}
          rotation={[Math.PI * 0.52, 0, 0]}
          material={beamMat}
          raycast={() => null}
        >
          <coneGeometry args={[2.9, 13.5, 24, 1, true]} />
        </mesh>
      </group>
    </group>
  );
};

const WorkshopZone: React.FC<{ onReady: () => void }> = ({ onReady }) => {
  const workshop = usePreparedGLB('/models/workshop.glb', onReady);
  return <primitive object={workshop} position={[16.8, 0.11, 8.0]} />;
};

const HouseboatZone: React.FC<{ reducedMotion: boolean; onReady: () => void }> = ({
  reducedMotion,
  onReady,
}) => {
  const houseboat = usePreparedGLB('/models/houseboat.glb', onReady);
  const boatRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (reducedMotion || !boatRef.current) return;
    const t = clock.elapsedTime;
    boatRef.current.position.y = -0.06 + Math.sin(t * 1.1) * 0.04;
    boatRef.current.rotation.z = Math.sin(t * 0.85) * 0.018;
  });

  return (
    <group ref={boatRef} position={[-3.2, -0.06, 21.2]}>
      <primitive object={houseboat} />
    </group>
  );
};

const OldTreeZone: React.FC<{ onReady: () => void }> = ({ onReady }) => {
  const oldTree = usePreparedGLB('/models/old_tree.glb', onReady);
  return <primitive object={oldTree} position={[-23.0, 0.28, 12.0]} />;
};

interface StreamedZonesProps {
  tierReady: boolean;
  mountTier?: number;
  reducedMotion: boolean;
  dawnProgress?: number;
  onZoneLoaded: (zoneKey: 'watchtower' | 'workshop' | 'houseboat' | 'old-tree') => void;
}

export const StreamedZones: React.FC<StreamedZonesProps> = ({
  tierReady,
  mountTier = 2,
  reducedMotion,
  dawnProgress = 0,
  onZoneLoaded,
}) => {
  if (!tierReady || mountTier < 1) return null;

  return (
    <group name="streamed-zones">
      <Suspense fallback={null}>
        <WatchtowerZone
          reducedMotion={reducedMotion}
          dawnProgress={dawnProgress}
          onReady={() => onZoneLoaded('watchtower')}
        />
      </Suspense>
      <Suspense fallback={null}>
        <WorkshopZone onReady={() => onZoneLoaded('workshop')} />
      </Suspense>
      {mountTier >= 2 && (
        <>
          <Suspense fallback={null}>
            <HouseboatZone
              reducedMotion={reducedMotion}
              onReady={() => onZoneLoaded('houseboat')}
            />
          </Suspense>
          <Suspense fallback={null}>
            <OldTreeZone onReady={() => onZoneLoaded('old-tree')} />
          </Suspense>
        </>
      )}
    </group>
  );
};

// Preload core playable slice immediately so hero terrain and buildings parse first
useGLTF.preload('/models/terrain.glb', false, false);
useGLTF.preload('/models/office.glb', false, false);
useGLTF.preload('/models/home.glb', false, false);
useGLTF.preload('/models/character.glb', false, false);
useGLTF.preload('/models/props.glb', false, false);
