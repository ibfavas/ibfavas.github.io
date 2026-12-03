import React, { useEffect, useMemo, useRef } from 'react';
import { Html, useGLTF } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { soundEngine } from '../lib/soundEngine';
import { disposeObjectTree } from './ProgressiveZones';
import { clampActiveTitlePosition, ProximityMarkerButton } from './ProximityMarker';
import { getGroundHeight, isNearPaddyMud } from './worldLayout';

interface CycleEntityProps {
  cyclePosRef: React.MutableRefObject<THREE.Vector3>;
  cycleYawRef: React.MutableRefObject<number>;
  cycleSteerRef: React.MutableRefObject<number>;
  cycleSpeedRef: React.MutableRefObject<number>;
  characterPosRef: React.MutableRefObject<THREE.Vector3>;
  isRiding: boolean;
  isActivePopup: boolean;
  showTitle: boolean;
  hasAnyActiveTitle: boolean;
  inInterior: boolean;
  paused: boolean;
  reducedMotion: boolean;
  onSelectCycle: () => void;
}

export const CycleEntity: React.FC<CycleEntityProps> = ({
  cyclePosRef,
  cycleYawRef,
  cycleSteerRef,
  cycleSpeedRef,
  characterPosRef,
  isRiding,
  isActivePopup,
  showTitle,
  hasAnyActiveTitle,
  inInterior,
  paused,
  reducedMotion,
  onSelectCycle,
}) => {
  const { scene } = useGLTF('/models/cycle.glb', false, false);
  const groupRef = useRef<THREE.Group>(null);
  const titleElRef = useRef<HTMLSpanElement | null>(null);
  const prevTitlePosRef = useRef<{ tx: number; ty: number; vis: string } | null>(null);
  const lastProjKeyRef = useRef('');
  const scratchTitleVecRef = useRef(new THREE.Vector3());
  const { camera, size } = useThree();
  const wheelAngleRef = useRef(0);
  const crankAngleRef = useRef(0);
  const leanRef = useRef(0);
  const splashMeshRef = useRef<THREE.InstancedMesh>(null);
  const splashAccumRef = useRef(0);
  const splashCursorRef = useRef(0);
  const splashPoolRef = useRef(
    Array.from({ length: 10 }, () => ({ x: 0, y: -10, z: 0, age: 1, active: false }))
  );
  const splashDummy = useMemo(() => new THREE.Object3D(), []);
  const splashGeo = useMemo(() => new THREE.RingGeometry(0.08, 0.16, 12), []);
  const splashMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#8ec5d6',
        transparent: true,
        opacity: 0.20,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    []
  );

  const headlampGlowTex = useMemo(() => {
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

  const { model, parts } = useMemo(() => {
    const copy = scene.clone(true);
    let wheelFront: THREE.Object3D | null = null;
    let wheelRear: THREE.Object3D | null = null;
    let pedalCrank: THREE.Object3D | null = null;
    let handlebarStem: THREE.Object3D | null = null;

    copy.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
      if (child.name.startsWith('wheel_front')) wheelFront = child;
      else if (child.name.startsWith('wheel_rear')) wheelRear = child;
      else if (child.name.startsWith('pedal_crank')) pedalCrank = child;
      else if (child.name.startsWith('handlebar_stem')) handlebarStem = child;
    });

    return {
      model: copy,
      parts: {
        wheelFront: wheelFront as THREE.Object3D | null,
        wheelRear: wheelRear as THREE.Object3D | null,
        pedalCrank: pedalCrank as THREE.Object3D | null,
        handlebarStem: handlebarStem as THREE.Object3D | null,
      },
    };
  }, [scene]);

  useEffect(() => {
    return () => {
      headlampGlowTex.dispose();
      splashGeo.dispose();
      splashMat.dispose();
      disposeObjectTree(model);
    };
  }, [headlampGlowTex, model, splashGeo, splashMat]);

  useFrame((_, rawDelta) => {
    if (inInterior || paused) return;
    const delta = Math.min(rawDelta, 0.1);
    const group = groupRef.current;
    if (!group) return;

    if (isRiding) {
      const charPos = characterPosRef.current;
      cyclePosRef.current.copy(charPos);
      const speed = cycleSpeedRef.current;
      const wheelStep = (speed * delta) / 0.33;
      wheelAngleRef.current += wheelStep;
      crankAngleRef.current += speed * delta * (reducedMotion ? 0.9 : 2.1);

      if (parts.wheelFront) parts.wheelFront.rotation.x = wheelAngleRef.current;
      if (parts.wheelRear) parts.wheelRear.rotation.x = wheelAngleRef.current;
      if (parts.pedalCrank) parts.pedalCrank.rotation.x = crankAngleRef.current;
      if (parts.handlebarStem) {
        const targetSteer = THREE.MathUtils.clamp(cycleSteerRef.current * 1.8, -0.38, 0.38);
        parts.handlebarStem.rotation.y = THREE.MathUtils.lerp(
          parts.handlebarStem.rotation.y,
          targetSteer,
          Math.min(1, delta * 10)
        );
      }

      const targetLean = reducedMotion
        ? 0
        : THREE.MathUtils.clamp(-cycleSteerRef.current * 0.24, -0.14, 0.14);
      leanRef.current = THREE.MathUtils.lerp(leanRef.current, targetLean, Math.min(1, delta * 8));

      group.position.copy(cyclePosRef.current);
      group.rotation.set(0, cycleYawRef.current, leanRef.current);

      if (!reducedMotion && speed > 1.2) {
        splashAccumRef.current += speed * delta;
        if (splashAccumRef.current >= 0.72) {
          splashAccumRef.current = 0;
          const idx = splashCursorRef.current % splashPoolRef.current.length;
          splashCursorRef.current += 1;
          const rx = charPos.x - Math.sin(cycleYawRef.current) * 0.55;
          const rz = charPos.z - Math.cos(cycleYawRef.current) * 0.55;
          splashPoolRef.current[idx] = {
            x: rx,
            y: getGroundHeight(rx, rz) + 0.025,
            z: rz,
            age: 0,
            active: true,
          };
        }
      }
    } else {
      const p = cyclePosRef.current;
      p.y = getGroundHeight(p.x, p.z);
      group.position.copy(p);
      leanRef.current = THREE.MathUtils.lerp(leanRef.current, 0.06, Math.min(1, delta * 8));
      group.rotation.set(0, cycleYawRef.current, leanRef.current);
      if (parts.handlebarStem) {
        parts.handlebarStem.rotation.y = THREE.MathUtils.lerp(
          parts.handlebarStem.rotation.y,
          0.18,
          Math.min(1, delta * 8)
        );
      }
      if (showTitle && !paused && titleElRef.current) {
        const projKey = `${camera.position.x.toFixed(2)},${camera.position.y.toFixed(2)},${camera.position.z.toFixed(2)}|${size.width}x${size.height}`;
        if (projKey !== lastProjKeyRef.current) {
          lastProjKeyRef.current = projKey;
          scratchTitleVecRef.current.set(p.x, p.y + 1.55, p.z);
          prevTitlePosRef.current = clampActiveTitlePosition(
            scratchTitleVecRef.current,
            titleElRef.current,
            camera,
            size.width,
            size.height,
            prevTitlePosRef.current
          );
        }
      }
    }

    const splashMesh = splashMeshRef.current;
    if (splashMesh) {
      const inMud = isRiding && isNearPaddyMud(characterPosRef.current.x, characterPosRef.current.z);
      splashMat.color.set(inMud ? '#7e6b4f' : '#8ec5d6');
      for (let i = 0; i < splashPoolRef.current.length; i++) {
        const sp = splashPoolRef.current[i];
        if (!sp.active || reducedMotion) {
          splashDummy.position.set(0, -15, 0);
          splashDummy.scale.set(0.001, 0.001, 0.001);
          splashDummy.updateMatrix();
          splashMesh.setMatrixAt(i, splashDummy.matrix);
          continue;
        }
        sp.age += delta * 2.1;
        if (sp.age >= 1) {
          sp.active = false;
          splashDummy.position.set(0, -15, 0);
          splashDummy.scale.set(0.001, 0.001, 0.001);
        } else {
          const s = 0.65 + sp.age * 1.1;
          splashDummy.position.set(sp.x, sp.y, sp.z);
          splashDummy.rotation.set(-Math.PI / 2, 0, 0);
          splashDummy.scale.set(s, s * (1 - sp.age * 0.25), 1);
        }
        splashDummy.updateMatrix();
        splashMesh.setMatrixAt(i, splashDummy.matrix);
      }
      splashMesh.instanceMatrix.needsUpdate = true;
    }
  });

  if (inInterior) return null;

  return (
    <>
      <group
        ref={groupRef}
        name="kerala-roadster-cycle"
        onClick={(e) => {
          if (isRiding) return;
          e.stopPropagation();
          soundEngine.playTick('open');
          onSelectCycle();
        }}
        onPointerOver={(e) => {
          if (isRiding) return;
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        <primitive object={model} />

        <sprite
          position={[0, 0.90, 0.49]}
          scale={isRiding ? [1.25, 1.25, 1] : [0.42, 0.42, 1]}
          raycast={() => null}
        >
          <spriteMaterial
            map={headlampGlowTex}
            transparent
            opacity={isRiding ? 0.85 : 0.35}
            depthWrite={false}
          />
        </sprite>

        {isRiding && (
          <mesh
            position={[0, 0.54, 1.45]}
            rotation={[-Math.PI * 0.43, 0, 0]}
            raycast={() => null}
          >
            <coneGeometry args={[0.85, 1.9, 12, 1, true]} />
            <meshBasicMaterial
              color="#f7b34c"
              transparent
              opacity={0.07}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}

        {!isRiding && !paused && (
          <>
            <mesh
              position={[0, 0.03, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
              onClick={(e) => {
                e.stopPropagation();
                onSelectCycle();
              }}
            >
              <ringGeometry args={[0.42, 0.58, 20]} />
              <meshBasicMaterial
                color={isActivePopup ? '#d4ff4d' : '#b8f244'}
                transparent
                opacity={isActivePopup ? 0.9 : 0.48}
                side={THREE.DoubleSide}
              />
            </mesh>
            <Html position={[0, 1.55, 0]} center zIndexRange={[32, 1]}>
              <ProximityMarkerButton
                id="cycle"
                dataAttr="data-pin-id"
                label="Cycle"
                sublabel="Roadster"
                highlight={isActivePopup || showTitle}
                showTitle={showTitle}
                hasAnyActiveTitle={hasAnyActiveTitle}
                reducedMotion={reducedMotion}
                onSelect={onSelectCycle}
                onTitleRef={(el) => {
                  titleElRef.current = el;
                  if (!el) {
                    prevTitlePosRef.current = null;
                    lastProjKeyRef.current = '';
                  }
                }}
              />
            </Html>
          </>
        )}
      </group>

      <instancedMesh
        ref={splashMeshRef}
        args={[splashGeo, splashMat, 10]}
        frustumCulled={false}
        raycast={() => null}
      />
    </>
  );
};
