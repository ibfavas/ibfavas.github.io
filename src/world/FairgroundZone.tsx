import React, { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { disposeObjectTree } from './ProgressiveZones';

interface FairgroundZoneProps {
  dawnProgress?: number;
  reducedMotion?: boolean;
  onReady?: () => void;
}

interface FestoonSpan {
  a: [number, number, number];
  b: [number, number, number];
  sag: number;
  bulbs: number;
}

const FESTOON_SPANS: FestoonSpan[] = [
  { a: [-10.5, 3.65, 30.2], b: [-1.6, 3.35, 29.4], sag: 0.72, bulbs: 8 },
  { a: [-1.6, 3.35, 29.4], b: [4.4, 3.35, 33.6], sag: 0.58, bulbs: 7 },
  { a: [4.4, 3.35, 33.6], b: [8.6, 3.35, 33.6], sag: 0.42, bulbs: 5 },
  { a: [8.6, 3.35, 33.6], b: [11.5, 3.65, 29.8], sag: 0.48, bulbs: 5 },
  { a: [11.5, 3.65, 29.8], b: [14.2, 3.35, 29.6], sag: 0.35, bulbs: 4 },
];

const BULB_PALETTE = ['#f7be56', '#ffebb4', '#eb7a4d', '#86d6bd'];
const BUNTING_PALETTE = ['#f5ac49', '#d65a42', '#75b548', '#efe4c8'];

function catenaryPoint(span: FestoonSpan, t: number): [number, number, number] {
  const x = span.a[0] + (span.b[0] - span.a[0]) * t;
  const z = span.a[2] + (span.b[2] - span.a[2]) * t;
  const baseY = span.a[1] + (span.b[1] - span.a[1]) * t;
  const y = baseY - Math.sin(t * Math.PI) * span.sag;
  return [x, y, z];
}

export const FairgroundZone: React.FC<FairgroundZoneProps> = ({
  dawnProgress = 0,
  reducedMotion = false,
  onReady,
}) => {
  const { scene } = useGLTF('/models/fairground.glb', false, false);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  const model = useMemo(() => {
    const copy = scene.clone(true);
    copy.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = mesh.name !== 'fg_fg_stone';
        mesh.receiveShadow = true;
      }
    });
    return copy;
  }, [scene]);

  // Painted FAIRGROUND timber sign board CanvasTexture
  const signTex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 144;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#0e2229';
      ctx.fillRect(0, 0, 512, 144);

      ctx.strokeStyle = '#f5ac49';
      ctx.lineWidth = 4;
      ctx.strokeRect(10, 10, 492, 124);

      ctx.strokeStyle = 'rgba(245, 172, 73, 0.38)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(18, 18, 476, 108);

      ctx.fillStyle = '#f3ead8';
      ctx.font = '700 50px "Space Grotesk", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('FAIRGROUND', 256, 62);

      ctx.fillStyle = '#f5ac49';
      ctx.font = '600 18px "JetBrains Mono", monospace';
      ctx.fillText('SOUTH BANK · QUIZ · OSINT · PHISH', 256, 104);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, []);

  // Festoon cord geometry + bulb positions
  const { cordGeo, bulbPoints } = useMemo(() => {
    const lineVerts: number[] = [];
    const pts: Array<{ pos: [number, number, number]; color: string }> = [];
    let colorIndex = 0;

    for (const span of FESTOON_SPANS) {
      const steps = 10;
      for (let s = 0; s < steps; s++) {
        const [x0, y0, z0] = catenaryPoint(span, s / steps);
        const [x1, y1, z1] = catenaryPoint(span, (s + 1) / steps);
        lineVerts.push(x0, y0, z0, x1, y1, z1);
      }
      for (let b = 1; b <= span.bulbs; b++) {
        const t = b / (span.bulbs + 1);
        pts.push({
          pos: catenaryPoint(span, t),
          color: BULB_PALETTE[colorIndex % BULB_PALETTE.length],
        });
        colorIndex += 1;
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(lineVerts, 3));
    return { cordGeo: geo, bulbPoints: pts };
  }, []);

  // Billboard radial halo shader for all festoon bulbs in 1 draw call
  const haloMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uOpacity: { value: 0.42 },
          uPulse: { value: 1.0 },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          varying vec3 vColor;
          void main() {
            vUv = uv;
            #ifdef USE_INSTANCING_COLOR
              vColor = instanceColor;
            #else
              vColor = vec3(0.96, 0.72, 0.34);
            #endif
            vec4 centerView = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
            centerView.xy += position.xy * 0.48;
            gl_Position = projectionMatrix * centerView;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uOpacity;
          uniform float uPulse;
          varying vec2 vUv;
          varying vec3 vColor;
          void main() {
            float d = length(vUv - vec2(0.5)) * 2.0;
            float glow = smoothstep(1.0, 0.05, d);
            float alpha = glow * glow * uOpacity * uPulse;
            gl_FragColor = vec4(vColor, alpha);
          }
        `,
      }),
    []
  );

  // Footbridge pennant positions along left (X=5.52) and right (X=7.48) bridge railings
  const buntingItems = useMemo(() => {
    const items: Array<{ pos: [number, number, number]; rotY: number; color: string }> = [];
    let cIdx = 0;
    for (const sideX of [5.52, 7.48]) {
      for (let i = 0; i < 11; i++) {
        const bz = 17.6 + i * 0.9;
        items.push({
          pos: [sideX, 1.07, bz],
          rotY: Math.PI * 0.5,
          color: BUNTING_PALETTE[cIdx % BUNTING_PALETTE.length],
        });
        cIdx += 1;
      }
    }
    return items;
  }, []);

  const bulbGeo = useMemo(() => new THREE.SphereGeometry(0.068, 6, 5), []);
  const bulbMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#ffffff',
        toneMapped: false,
      }),
    []
  );
  const haloGeo = useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  const buntingGeo = useMemo(() => new THREE.ConeGeometry(0.085, 0.17, 3), []);
  const buntingMat = useMemo(
    () =>
      new THREE.MeshLambertMaterial({
        color: '#ffffff',
        flatShading: true,
      }),
    []
  );

  const bulbsRef = useRef<THREE.InstancedMesh>(null);
  const halosRef = useRef<THREE.InstancedMesh>(null);
  const buntingRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();

    if (bulbsRef.current && halosRef.current) {
      bulbPoints.forEach((b, i) => {
        dummy.position.set(b.pos[0], b.pos[1], b.pos[2]);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        bulbsRef.current!.setMatrixAt(i, dummy.matrix);
        halosRef.current!.setMatrixAt(i, dummy.matrix);
        col.set(b.color);
        bulbsRef.current!.setColorAt(i, col);
        halosRef.current!.setColorAt(i, col);
      });
      bulbsRef.current.instanceMatrix.needsUpdate = true;
      halosRef.current.instanceMatrix.needsUpdate = true;
      if (bulbsRef.current.instanceColor) bulbsRef.current.instanceColor.needsUpdate = true;
      if (halosRef.current.instanceColor) halosRef.current.instanceColor.needsUpdate = true;
      bulbsRef.current.computeBoundingSphere();
      halosRef.current.computeBoundingSphere();
    }

    if (buntingRef.current) {
      buntingItems.forEach((b, i) => {
        dummy.position.set(b.pos[0], b.pos[1], b.pos[2]);
        dummy.rotation.set(Math.PI, b.rotY, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        buntingRef.current!.setMatrixAt(i, dummy.matrix);
        col.set(b.color);
        buntingRef.current!.setColorAt(i, col);
      });
      buntingRef.current.instanceMatrix.needsUpdate = true;
      if (buntingRef.current.instanceColor) buntingRef.current.instanceColor.needsUpdate = true;
      buntingRef.current.computeBoundingSphere();
    }
  }, [bulbPoints, buntingItems]);

  useEffect(() => {
    onReadyRef.current?.();
    return () => {
      disposeObjectTree(model);
      signTex.dispose();
      cordGeo.dispose();
      haloMat.dispose();
      bulbGeo.dispose();
      bulbMat.dispose();
      haloGeo.dispose();
      buntingGeo.dispose();
      buntingMat.dispose();
    };
  }, [
    model,
    signTex,
    cordGeo,
    haloMat,
    bulbGeo,
    bulbMat,
    haloGeo,
    buntingGeo,
    buntingMat,
  ]);

  useFrame(({ clock }) => {
    const nightStrength = Math.max(0.18, 1 - dawnProgress * 0.8);
    const pulse = reducedMotion ? 1.0 : 0.94 + Math.sin(clock.elapsedTime * 2.1) * 0.06;
    haloMat.uniforms.uOpacity.value = 0.42 * nightStrength;
    haloMat.uniforms.uPulse.value = pulse;
  });

  return (
    <group name="fairground-zone">
      <primitive object={model} />

      {/* FAIRGROUND painted sign board on both faces of the arch */}
      <mesh position={[6.5, 2.48, 28.93]} rotation={[0, Math.PI, 0]} raycast={() => null}>
        <planeGeometry args={[2.86, 0.76]} />
        <meshBasicMaterial map={signTex} />
      </mesh>
      <mesh position={[6.5, 2.48, 29.07]} raycast={() => null}>
        <planeGeometry args={[2.86, 0.76]} />
        <meshBasicMaterial map={signTex} />
      </mesh>

      {/* Overhead festoon string cord */}
      <lineSegments geometry={cordGeo} raycast={() => null}>
        <lineBasicMaterial color="#1e2d33" />
      </lineSegments>

      {/* Instanced festoon string bulbs + soft glows */}
      <instancedMesh
        ref={bulbsRef}
        args={[bulbGeo, bulbMat, bulbPoints.length]}
        frustumCulled={false}
        raycast={() => null}
      />
      <instancedMesh
        ref={halosRef}
        args={[haloGeo, haloMat, bulbPoints.length]}
        frustumCulled={false}
        raycast={() => null}
      />

      {/* Footbridge railing bunting pennants */}
      <instancedMesh
        ref={buntingRef}
        args={[buntingGeo, buntingMat, buntingItems.length]}
        castShadow={false}
        raycast={() => null}
      />
    </group>
  );
};
