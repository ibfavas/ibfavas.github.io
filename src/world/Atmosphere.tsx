import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PADDY_RECTS, RAIN_SHELTER_BOXES } from './worldLayout';

interface AtmosphereProps {
  isMobile: boolean;
  reducedMotion: boolean;
  inInterior?: boolean;
  dawnProgress?: number;
}

const NIGHT_BG = new THREE.Color('#0c1e24');
const DAWN_BG = new THREE.Color('#4e6d7d');
const LIGHTNING_BG = new THREE.Color('#4e7588');
const NIGHT_FOG = new THREE.Color('#0d2026');
const DAWN_FOG = new THREE.Color('#8d7462');
const LIGHTNING_FOG = new THREE.Color('#6a95ab');
const NIGHT_HEMI = new THREE.Color('#6ea5b5');
const DAWN_HEMI = new THREE.Color('#f0cd98');
const NIGHT_DIR = new THREE.Color('#9ed0e0');
const DAWN_DIR = new THREE.Color('#ffd79c');
const POINT_LIGHT_BASE = [14, 15, 19, 14, 11];
const INTERIOR_LIGHT_BASE = [13.0, 8.0];

function isInsideShelter(x: number, y: number, z: number): boolean {
  for (const box of RAIN_SHELTER_BOXES) {
    if (
      x >= box.minX &&
      x <= box.maxX &&
      z >= box.minZ &&
      z <= box.maxZ &&
      y <= box.maxY
    ) {
      return true;
    }
  }
  return false;
}

function pickDrySafeDropXZ(seedRef: { v: number }): [number, number] {
  for (let tries = 0; tries < 8; tries++) {
    seedRef.v = (seedRef.v * 16807) % 2147483647;
    const rx = (seedRef.v - 1) / 2147483646;
    seedRef.v = (seedRef.v * 16807) % 2147483647;
    const rz = (seedRef.v - 1) / 2147483646;
    const x = (rx - 0.5) * 74;
    const z = (rz - 0.5) * 66 + 2;
    if (!isInsideShelter(x, 1.0, z)) {
      return [x, z];
    }
  }
  return [4.5, 4.5];
}

export const Atmosphere: React.FC<AtmosphereProps> = ({
  isMobile,
  reducedMotion,
  inInterior = false,
  dawnProgress = 0,
}) => {
  const rainCount = reducedMotion ? 0 : isMobile ? 280 : 670;
  const splashCount = reducedMotion ? 0 : isMobile ? 10 : 20;
  const mistCount = isMobile ? 4 : 6;
  const smokeCount = 6;
  const fireflyCount = 46;

  // Rain streaks geometry (never inside roof eave / canopy shelter boxes)
  const rainGeo = useMemo(() => {
    const count = Math.max(1, rainCount);
    const positions = new Float32Array(count * 6);
    const rng = { v: 4242 };
    for (let i = 0; i < count; i++) {
      const [x, z] = pickDrySafeDropXZ(rng);
      rng.v = (rng.v * 16807) % 2147483647;
      const y = ((rng.v - 1) / 2147483646) * 18;
      const i6 = i * 6;
      positions[i6] = x;
      positions[i6 + 1] = y;
      positions[i6 + 2] = z;
      positions[i6 + 3] = x - 0.14;
      positions[i6 + 4] = y - 0.72;
      positions[i6 + 5] = z + 0.08;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [rainCount]);

  // Rain splash rings instanced on open ground & canal water
  const { splashGeo, splashMat, splashTransforms } = useMemo(() => {
    const base = new THREE.RingGeometry(0.08, 0.135, 12);
    const count = Math.max(1, splashCount);
    const phases = new Float32Array(count);
    const transforms: Array<[number, number, number]> = [];
    const rng = { v: 6173 };
    for (let i = 0; i < count; i++) {
      const [x, z] = pickDrySafeDropXZ(rng);
      const inCanal = z > 17.1 && z < 27.1;
      const y = inCanal ? -0.04 : 0.095;
      transforms.push([x, y, z]);
      rng.v = (rng.v * 16807) % 2147483647;
      phases[i] = (rng.v - 1) / 2147483646;
    }
    base.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases, 1));
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0.26 },
      },
      vertexShader: /* glsl */ `
        attribute float aPhase;
        uniform float uTime;
        varying float vAlpha;
        void main() {
          float life = fract(uTime * 1.75 + aPhase);
          float s = 0.22 + life * 0.92;
          vAlpha = pow(sin(life * 3.1415926), 1.45);
          vec3 scaled = position * s;
          gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(scaled, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uOpacity;
        varying float vAlpha;
        void main() {
          gl_FragColor = vec4(0.56, 0.78, 0.85, vAlpha * uOpacity);
        }
      `,
    });
    return { splashGeo: base, splashMat: mat, splashTransforms: transforms };
  }, [splashCount]);

  // Canal ripple + reflection ShaderMaterial (replaces static canal slab color)
  const canalWaterMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uDawn: { value: 0 },
          uLightning: { value: 0 },
          uReduceMotion: { value: 0 },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          varying vec3 vWorld;
          void main() {
            vUv = uv;
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorld = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: /* glsl */ `
          varying vec2 vUv;
          varying vec3 vWorld;
          uniform float uTime;
          uniform float uDawn;
          uniform float uLightning;
          uniform float uReduceMotion;

          void main() {
            float t = uReduceMotion > 0.5 ? 1.5 : uTime;
            vec3 nightWater = vec3(0.042, 0.118, 0.148);
            vec3 dawnWater = vec3(0.16, 0.30, 0.36);
            vec3 base = mix(nightWater, dawnWater, uDawn);

            // Calm, subtle monsoon capillary ripples
            float wave1 = sin(vWorld.x * 0.95 + t * 1.2) * cos(vWorld.z * 1.35 - t * 0.95);
            float wave2 = sin(vWorld.x * 2.1 - t * 1.5 + vWorld.z * 1.9) * 0.45;
            float surfaceGlint = smoothstep(0.68, 0.99, 0.5 + 0.22 * wave1 + 0.15 * wave2) * 0.045;

            // Gentle amber reflections beneath houseboat lantern (-3.2) and footbridge (6.5)
            float boatDist = abs(vWorld.x + 3.2);
            float bridgeDist = abs(vWorld.x - 6.5);
            float shimmer = 0.85 + 0.15 * sin(vWorld.z * 5.0 + t * 2.8 + wave1 * 1.2);
            float boatGlow = exp(-boatDist * 0.52) * 0.24 * shimmer * (1.0 - uDawn * 0.75);
            float bridgeGlow = exp(-bridgeDist * 0.45) * 0.20 * shimmer * (1.0 - uDawn * 0.75);

            // Soft moonlight band along western reach
            float moonBand = exp(-abs(vWorld.x + 15.5) * 0.20) * (0.075 + 0.03 * wave1) * (1.0 - uDawn * 0.8);

            vec3 col = base
              + vec3(0.07, 0.13, 0.16) * (0.28 + 0.16 * wave1 + surfaceGlint)
              + vec3(0.96, 0.67, 0.29) * (boatGlow + bridgeGlow)
              + vec3(0.55, 0.72, 0.82) * moonBand
              + vec3(0.68, 0.84, 0.96) * uLightning * 0.25;

            gl_FragColor = vec4(col, 1.0);
          }
        `,
      }),
    []
  );

  // Paddy water sheen (1 instanced draw call across all 8 paddy squares)
  const { paddyGeo, paddyMat } = useMemo(() => {
    const geo = new THREE.PlaneGeometry(1, 1);
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uDawn: { value: 0 },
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
        uniform float uDawn;
        uniform float uReduceMotion;
        void main() {
          float t = uReduceMotion > 0.5 ? 0.5 : uTime;
          float ripple = 0.5 + 0.5 * sin(vUv.x * 16.0 + t * 1.4) * cos(vUv.y * 14.0 - t * 1.1);
          float edgeFade = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x)
                         * smoothstep(0.0, 0.16, vUv.y) * smoothstep(1.0, 0.84, vUv.y);
          vec3 skySheen = mix(vec3(0.28, 0.45, 0.52), vec3(0.62, 0.54, 0.40), uDawn);
          gl_FragColor = vec4(skySheen * ripple, edgeFade * (0.07 + ripple * 0.045));
        }
      `,
    });
    return { paddyGeo: geo, paddyMat: mat };
  }, []);

  // Low drifting mist layers over the paddy fields
  const { mistGeo, mistMat, mistCoords } = useMemo(() => {
    const geo = new THREE.PlaneGeometry(8.5, 6.2);
    const phases = new Float32Array(mistCount);
    const coords = PADDY_RECTS.slice(0, mistCount).map(([cx, cz], i) => {
      phases[i] = i * 1.37;
      return [cx, 0.42 + (i % 3) * 0.18, cz] as [number, number, number];
    });
    geo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases, 1));
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uDawn: { value: 0 },
        uReduceMotion: { value: 0 },
      },
      vertexShader: /* glsl */ `
        attribute float aPhase;
        uniform float uTime;
        uniform float uReduceMotion;
        varying vec2 vUv;
        varying float vSeed;
        void main() {
          vUv = uv;
          vSeed = aPhase;
          float drift = uReduceMotion > 0.5 ? 0.0 : sin(uTime * 0.22 + aPhase) * 1.35;
          vec3 pos = position + vec3(drift, 0.0, 0.0);
          gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec2 vUv;
        varying float vSeed;
        uniform float uDawn;
        void main() {
          float dist = length((vUv - 0.5) * 2.0);
          float alpha = smoothstep(1.0, 0.18, dist) * (0.13 + uDawn * 0.04);
          vec3 col = mix(vec3(0.32, 0.49, 0.55), vec3(0.84, 0.78, 0.67), uDawn);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    return { mistGeo: geo, mistMat: mat, mistCoords: coords };
  }, [mistCount]);

  // House chimney smoke wisps (6 soft low-poly icosahedrons looping upward + leeward)
  const { smokeGeo, smokeMat } = useMemo(() => {
    const geo = new THREE.IcosahedronGeometry(0.24, 0);
    const phases = new Float32Array(smokeCount);
    for (let i = 0; i < smokeCount; i++) {
      phases[i] = i / smokeCount;
    }
    geo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases, 1));
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uDawn: { value: 0 },
        uReduceMotion: { value: 0 },
      },
      vertexShader: /* glsl */ `
        attribute float aPhase;
        uniform float uTime;
        uniform float uReduceMotion;
        varying float vAlpha;
        void main() {
          float life = uReduceMotion > 0.5 ? aPhase : fract(uTime * 0.24 + aPhase);
          float sc = 0.45 + life * 1.4;
          vec3 offset = vec3(-life * 1.4, life * 2.5, life * 0.35);
          vAlpha = sin(life * 3.1415926) * 0.26;
          vec4 wp = instanceMatrix * vec4(position * sc, 1.0);
          wp.xyz += offset;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        varying float vAlpha;
        uniform float uDawn;
        void main() {
          vec3 col = mix(vec3(0.45, 0.56, 0.60), vec3(0.82, 0.78, 0.74), uDawn);
          gl_FragColor = vec4(col, vAlpha);
        }
      `,
    });
    return { smokeGeo: geo, smokeMat: mat };
  }, [smokeCount]);

  // Moon disc halo texture, drifting cloud wisp, eastern dawn horizon glow, and bird silhouettes
  const { moonTex, cloudTex, eastGlowTex, birdTex } = useMemo(() => {
    const mc = document.createElement('canvas');
    mc.width = 128;
    mc.height = 128;
    const mctx = mc.getContext('2d');
    if (mctx) {
      const grad = mctx.createRadialGradient(64, 64, 14, 64, 64, 64);
      grad.addColorStop(0, 'rgba(235, 244, 250, 0.96)');
      grad.addColorStop(0.26, 'rgba(205, 226, 238, 0.85)');
      grad.addColorStop(0.42, 'rgba(135, 178, 198, 0.26)');
      grad.addColorStop(1, 'rgba(135, 178, 198, 0.0)');
      mctx.fillStyle = grad;
      mctx.fillRect(0, 0, 128, 128);
    }
    const mt = new THREE.CanvasTexture(mc);
    mt.colorSpace = THREE.SRGBColorSpace;

    const cc = document.createElement('canvas');
    cc.width = 128;
    cc.height = 64;
    const cctx = cc.getContext('2d');
    if (cctx) {
      const g2 = cctx.createRadialGradient(64, 32, 6, 64, 32, 60);
      g2.addColorStop(0, 'rgba(24, 48, 56, 0.78)');
      g2.addColorStop(0.55, 'rgba(24, 48, 56, 0.42)');
      g2.addColorStop(1, 'rgba(24, 48, 56, 0.0)');
      cctx.fillStyle = g2;
      cctx.fillRect(0, 0, 128, 64);
    }
    const ct = new THREE.CanvasTexture(cc);
    ct.colorSpace = THREE.SRGBColorSpace;

    const ec = document.createElement('canvas');
    ec.width = 256;
    ec.height = 128;
    const ectx = ec.getContext('2d');
    if (ectx) {
      const g3 = ectx.createRadialGradient(128, 86, 8, 128, 86, 122);
      g3.addColorStop(0, 'rgba(255, 198, 124, 0.92)');
      g3.addColorStop(0.42, 'rgba(242, 134, 88, 0.45)');
      g3.addColorStop(1, 'rgba(242, 134, 88, 0.0)');
      ectx.fillStyle = g3;
      ectx.fillRect(0, 0, 256, 128);
    }
    const et = new THREE.CanvasTexture(ec);
    et.colorSpace = THREE.SRGBColorSpace;

    const bc = document.createElement('canvas');
    bc.width = 64;
    bc.height = 32;
    const bctx = bc.getContext('2d');
    if (bctx) {
      bctx.strokeStyle = 'rgba(22, 34, 44, 0.92)';
      bctx.lineWidth = 3.2;
      bctx.lineCap = 'round';
      bctx.lineJoin = 'round';
      bctx.beginPath();
      bctx.moveTo(8, 20);
      bctx.quadraticCurveTo(20, 7, 32, 17);
      bctx.quadraticCurveTo(44, 7, 56, 20);
      bctx.stroke();
    }
    const bt = new THREE.CanvasTexture(bc);
    bt.colorSpace = THREE.SRGBColorSpace;

    return { moonTex: mt, cloudTex: ct, eastGlowTex: et, birdTex: bt };
  }, []);

  // Fireflies: half over paddy fields, half converging near Watchtower (17.5, -16.0)
  const { fireflyGeo, fireflyBase, fireflyPhases } = useMemo(() => {
    const pos = new Float32Array(fireflyCount * 3);
    const colors = new Float32Array(fireflyCount * 3);
    const base = new Float32Array(fireflyCount * 3);
    const phases = new Float32Array(fireflyCount);

    let seed = 9001;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const amber = new THREE.Color('#f5b956');
    const lime = new THREE.Color('#b8f244');

    for (let i = 0; i < fireflyCount; i++) {
      const isAlertCluster = i < 20;
      const x = isAlertCluster ? 17.5 + (rand() - 0.5) * 10.5 : (rand() - 0.5) * 58;
      const y = isAlertCluster ? 1.8 + rand() * 4.5 : 0.7 + rand() * 2.4;
      const z = isAlertCluster ? -16.0 + (rand() - 0.5) * 10.5 : (rand() - 0.5) * 44;

      const i3 = i * 3;
      pos[i3] = base[i3] = x;
      pos[i3 + 1] = base[i3 + 1] = y;
      pos[i3 + 2] = base[i3 + 2] = z;
      phases[i] = rand() * Math.PI * 2;

      const col = isAlertCluster && i % 2 === 0 ? lime : amber;
      colors[i3] = col.r;
      colors[i3 + 1] = col.g;
      colors[i3 + 2] = col.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return { fireflyGeo: geo, fireflyBase: base, fireflyPhases: phases };
  }, []);

  const waterRef = useRef<THREE.Mesh>(null);
  const splashInstRef = useRef<THREE.InstancedMesh>(null);
  const paddyInstRef = useRef<THREE.InstancedMesh>(null);
  const mistInstRef = useRef<THREE.InstancedMesh>(null);
  const smokeInstRef = useRef<THREE.InstancedMesh>(null);
  const cloudRefs = useRef<Array<THREE.Sprite | null>>([]);
  const moonSpriteRef = useRef<THREE.Sprite>(null);
  const eastGlowRef = useRef<THREE.Sprite>(null);
  const birdRefs = useRef<Array<THREE.Sprite | null>>([]);
  const rainMeshRef = useRef<THREE.LineSegments>(null);
  const rainMatRef = useRef<THREE.LineBasicMaterial>(null);
  const fireflyMatRef = useRef<THREE.PointsMaterial>(null);
  const bgColorRef = useRef<THREE.Color>(null);
  const fogRef = useRef<THREE.FogExp2>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const dirRef = useRef<THREE.DirectionalLight>(null);
  const pLightsRef = useRef<Array<THREE.PointLight | null>>([]);
  const dawnSmoothRef = useRef(dawnProgress);
  const nextLightningRef = useRef(18.0);
  const lightningAgeRef = useRef(-1);
  const rngStep = useRef({ v: 7331 });

  useEffect(() => {
    const dummy = new THREE.Object3D();
    if (splashInstRef.current) {
      splashTransforms.forEach(([x, y, z], i) => {
        dummy.position.set(x, y, z);
        dummy.rotation.set(-Math.PI / 2, 0, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        splashInstRef.current!.setMatrixAt(i, dummy.matrix);
      });
      splashInstRef.current.instanceMatrix.needsUpdate = true;
    }

    if (paddyInstRef.current) {
      PADDY_RECTS.forEach(([cx, cz, w, d], i) => {
        dummy.position.set(cx, 0.072, cz);
        dummy.rotation.set(-Math.PI / 2, 0, 0);
        dummy.scale.set(w - 0.3, d - 0.3, 1);
        dummy.updateMatrix();
        paddyInstRef.current!.setMatrixAt(i, dummy.matrix);
      });
      paddyInstRef.current.instanceMatrix.needsUpdate = true;
    }

    if (mistInstRef.current) {
      mistCoords.forEach(([mx, my, mz], i) => {
        dummy.position.set(mx, my, mz);
        dummy.rotation.set(-Math.PI / 2, 0, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        mistInstRef.current!.setMatrixAt(i, dummy.matrix);
      });
      mistInstRef.current.instanceMatrix.needsUpdate = true;
    }

    if (smokeInstRef.current) {
      for (let i = 0; i < smokeCount; i++) {
        // Home sits at [-17.5, 0.11, -5.0], chimney cap in Three.js offset [-1.15, 4.15, -0.85]
        dummy.position.set(-18.65, 4.28, -5.85);
        dummy.rotation.set(0, i * 0.7, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        smokeInstRef.current.setMatrixAt(i, dummy.matrix);
      }
      smokeInstRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [splashTransforms, mistCoords, smokeCount]);

  useEffect(() => {
    return () => {
      rainGeo.dispose();
      splashGeo.dispose();
      splashMat.dispose();
      canalWaterMat.dispose();
      paddyGeo.dispose();
      paddyMat.dispose();
      mistGeo.dispose();
      mistMat.dispose();
      smokeGeo.dispose();
      smokeMat.dispose();
      moonTex.dispose();
      cloudTex.dispose();
      eastGlowTex.dispose();
      birdTex.dispose();
      fireflyGeo.dispose();
    };
  }, [
    rainGeo,
    splashGeo,
    splashMat,
    canalWaterMat,
    paddyGeo,
    paddyMat,
    mistGeo,
    mistMat,
    smokeGeo,
    smokeMat,
    moonTex,
    cloudTex,
    eastGlowTex,
    birdTex,
    fireflyGeo,
  ]);

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.08);
    const t = clock.elapsedTime;
    dawnSmoothRef.current = THREE.MathUtils.lerp(
      dawnSmoothRef.current,
      dawnProgress,
      reducedMotion ? 1 : Math.min(1, delta * 2.5)
    );
    const d = dawnSmoothRef.current;
    const rainFade = Math.max(0, 1 - THREE.MathUtils.smoothstep(d, 0.02, 0.28));
    const skyT = THREE.MathUtils.smoothstep(d, 0.12, 0.72);
    const horizonT = THREE.MathUtils.smoothstep(d, 0.15, 0.70);
    const lampFade = Math.max(0, 1 - THREE.MathUtils.smoothstep(d, 0.20, 0.76));

    // Rare subtle distant lightning (min 32s spacing; disabled in reduced-motion or Dawn)
    let lightning = 0;
    if (!reducedMotion && d < 0.25) {
      if (t >= nextLightningRef.current && lightningAgeRef.current < 0) {
        lightningAgeRef.current = 0;
        nextLightningRef.current = t + 34 + (Math.abs(Math.sin(t * 1.7)) * 12);
      }
      if (lightningAgeRef.current >= 0) {
        lightningAgeRef.current += delta;
        if (lightningAgeRef.current > 0.28) {
          lightningAgeRef.current = -1;
        } else {
          lightning = Math.sin((lightningAgeRef.current / 0.28) * Math.PI) * 0.85;
        }
      }
    } else {
      lightningAgeRef.current = -1;
    }

    if (bgColorRef.current) {
      bgColorRef.current.copy(NIGHT_BG).lerp(DAWN_BG, skyT);
      if (lightning > 0) bgColorRef.current.lerp(LIGHTNING_BG, lightning * 0.35);
    }
    if (fogRef.current) {
      fogRef.current.color.copy(NIGHT_FOG).lerp(DAWN_FOG, skyT);
      if (lightning > 0) fogRef.current.color.lerp(LIGHTNING_FOG, lightning * 0.32);
      fogRef.current.density = THREE.MathUtils.lerp(0.0135, 0.0072, skyT);
    }
    if (hemiRef.current) {
      hemiRef.current.intensity = THREE.MathUtils.lerp(1.55, 2.35, skyT) + lightning * 0.45;
      hemiRef.current.color.copy(NIGHT_HEMI).lerp(DAWN_HEMI, skyT);
    }
    if (dirRef.current) {
      dirRef.current.intensity = THREE.MathUtils.lerp(2.05, 2.65, skyT) + lightning * 0.55;
      dirRef.current.color.copy(NIGHT_DIR).lerp(DAWN_DIR, skyT);
    }
    // Slight subtle porch light warmth pulse at night for Home (-17.5, -2.5), halted under reduced-motion
    const porchFlicker = reducedMotion ? 1.0 : 1.0 + Math.sin(t * 4.9) * Math.sin(t * 7.1) * 0.04;
    const lampScale = THREE.MathUtils.lerp(0.14, 1.0, lampFade);
    pLightsRef.current.forEach((pl, idx) => {
      if (!pl) return;
      if (idx < 5) {
        pl.intensity = inInterior
          ? 0
          : POINT_LIGHT_BASE[idx] * (idx === 0 ? porchFlicker : 1) * lampScale;
      } else {
        pl.intensity = inInterior ? INTERIOR_LIGHT_BASE[idx - 5] : 0;
      }
    });
    if (rainMatRef.current) {
      rainMatRef.current.opacity = 0.35 * rainFade;
    }
    if (rainMeshRef.current && rainCount > 0) {
      rainMeshRef.current.visible = rainFade > 0.01;
      rainGeo.setDrawRange(0, Math.max(0, Math.floor(rainCount * rainFade)) * 2);
    }
    if (fireflyMatRef.current) {
      fireflyMatRef.current.opacity = Math.max(0, 0.9 * (1 - THREE.MathUtils.smoothstep(d, 0.15, 0.65)));
    }
    if (moonSpriteRef.current) {
      moonSpriteRef.current.material.opacity = 0.85 * Math.max(0, 1 - THREE.MathUtils.smoothstep(d, 0.12, 0.58));
    }
    if (eastGlowRef.current) {
      eastGlowRef.current.visible = horizonT > 0.01;
      eastGlowRef.current.material.opacity = 0.64 * horizonT;
    }

    canalWaterMat.uniforms.uTime.value = t;
    canalWaterMat.uniforms.uDawn.value = skyT;
    canalWaterMat.uniforms.uLightning.value = lightning;
    canalWaterMat.uniforms.uReduceMotion.value = reducedMotion ? 1.0 : 0.0;

    paddyMat.uniforms.uTime.value = t;
    paddyMat.uniforms.uDawn.value = skyT;
    paddyMat.uniforms.uReduceMotion.value = reducedMotion ? 1.0 : 0.0;

    mistMat.uniforms.uTime.value = t;
    mistMat.uniforms.uDawn.value = skyT;
    mistMat.uniforms.uReduceMotion.value = reducedMotion ? 1.0 : 0.0;

    smokeMat.uniforms.uTime.value = t;
    smokeMat.uniforms.uDawn.value = skyT;
    smokeMat.uniforms.uReduceMotion.value = reducedMotion ? 1.0 : 0.0;

    splashMat.uniforms.uTime.value = t;
    splashMat.uniforms.uOpacity.value = 0.26 * rainFade;

    const birdFade = THREE.MathUtils.smoothstep(d, 0.35, 0.55);
    birdRefs.current.forEach((bird, i) => {
      if (!bird) return;
      if (reducedMotion || birdFade <= 0.02) {
        bird.visible = false;
        return;
      }
      bird.visible = true;
      bird.material.opacity = 0.78 * birdFade;
      const speed = 1.85 + i * 0.35;
      bird.position.x = -26 + ((t * speed + i * 11.5) % 58);
      bird.position.y = 10.6 + (i % 3) * 1.15 + Math.sin(t * 3.8 + i * 1.7) * 0.22;
    });

    if (!reducedMotion) {
      cloudRefs.current.forEach((cloud, i) => {
        if (!cloud) return;
        const speed = 0.24 + i * 0.08;
        cloud.position.x = -26 + ((t * speed + i * 9.5) % 18);
      });
    }

    if (reducedMotion) return;

    if (rainCount > 0 && d < 0.3) {
      const attr = rainGeo.getAttribute('position') as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      const speedScale = 1 - Math.min(1, d / 0.3) * 0.55;
      const fallSpeed = 16.5 * speedScale * delta;
      const driftX = -2.8 * speedScale * delta;
      for (let i = 0; i < rainCount; i++) {
        const i6 = i * 6;
        arr[i6] += driftX;
        arr[i6 + 1] -= fallSpeed;
        arr[i6 + 3] += driftX;
        arr[i6 + 4] -= fallSpeed;
        if (arr[i6 + 1] < 0 || isInsideShelter(arr[i6], arr[i6 + 1], arr[i6 + 2])) {
          const resetY = 17.5 + (i % 5) * 0.4;
          const [resetX, resetZ] = pickDrySafeDropXZ(rngStep.current);
          arr[i6] = resetX;
          arr[i6 + 1] = resetY;
          arr[i6 + 3] = resetX - 0.14;
          arr[i6 + 4] = resetY - 0.72;
          arr[i6 + 2] = resetZ;
          arr[i6 + 5] = resetZ + 0.08;
        }
      }
      attr.needsUpdate = true;
    }

    const fAttr = fireflyGeo.getAttribute('position') as THREE.BufferAttribute;
    const fArr = fAttr.array as Float32Array;
    for (let i = 0; i < fireflyCount; i++) {
      const i3 = i * 3;
      const ph = fireflyPhases[i];
      fArr[i3] = fireflyBase[i3] + Math.sin(t * 0.85 + ph) * 0.55;
      fArr[i3 + 1] = fireflyBase[i3 + 1] + Math.sin(t * 1.4 + ph * 1.3) * 0.32;
      fArr[i3 + 2] = fireflyBase[i3 + 2] + Math.cos(t * 0.75 + ph) * 0.55;
    }
    fAttr.needsUpdate = true;

    if (waterRef.current) {
      waterRef.current.position.y = -0.1 + Math.sin(t * 1.2) * 0.015;
    }
  });

  return (
    <group name="atmosphere">
      <color ref={bgColorRef} attach="background" args={['#0c1e24']} />
      <fogExp2 ref={fogRef} attach="fog" args={['#0d2026', 0.0135]} />

      <hemisphereLight ref={hemiRef} args={['#6ea5b5', '#1d3238', 1.55]} />
      <directionalLight
        ref={dirRef}
        position={[22, 28, 18]}
        intensity={2.05}
        color="#9ed0e0"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={4}
        shadow-camera-far={90}
        shadow-camera-left={-34}
        shadow-camera-right={34}
        shadow-camera-top={32}
        shadow-camera-bottom={-32}
        shadow-bias={-0.0012}
        shadow-normalBias={0.045}
      />

      {/* Key amber practical lights at enlarged zone positions */}
      <pointLight
        ref={(el) => { pLightsRef.current[0] = el; }}
        position={[-17.5, 2.2, -2.5]}
        color="#f5ac49"
        intensity={24}
        distance={18}
        decay={2}
      />
      <pointLight
        ref={(el) => { pLightsRef.current[1] = el; }}
        position={[0, 2.5, 3.2]}
        color="#f5ac49"
        intensity={26}
        distance={18}
        decay={2}
      />
      <pointLight
        ref={(el) => { pLightsRef.current[2] = el; }}
        position={[17.5, 6.8, -16.0]}
        color="#f7b34c"
        intensity={32}
        distance={22}
        decay={2}
      />
      <pointLight
        ref={(el) => { pLightsRef.current[3] = el; }}
        position={[16.8, 2.5, 8.5]}
        color="#f5ac49"
        intensity={24}
        distance={18}
        decay={2}
      />
      <pointLight
        ref={(el) => { pLightsRef.current[4] = el; }}
        position={[-20.4, 2.0, 13.5]}
        color="#f5ac49"
        intensity={18}
        distance={15}
        decay={2}
      />
      {/* Permanently mounted Case Room interior lights to avoid runtime shader recompiles */}
      <pointLight
        ref={(el) => { pLightsRef.current[5] = el; }}
        position={[-0.65, 1.85, -1.65]}
        color="#f7b34c"
        intensity={0}
        distance={11.0}
        decay={2}
      />
      <pointLight
        ref={(el) => { pLightsRef.current[6] = el; }}
        position={[1.15, 2.35, 0.55]}
        color="#7da8b3"
        intensity={0}
        distance={11.0}
        decay={2}
      />

      {/* Moon disc with soft halo & drifting sky clouds above north-west horizon */}
      <sprite ref={moonSpriteRef} position={[-22, 10.5, -38]} scale={[3.8, 3.8, 1]} raycast={() => null}>
        <spriteMaterial map={moonTex} transparent depthWrite={false} fog={false} />
      </sprite>
      {/* Warm eastern horizon dawn glow behind the watchtower */}
      <sprite ref={eastGlowRef} position={[34, 9.2, -34]} scale={[36, 15, 1]} visible={false} raycast={() => null}>
        <spriteMaterial map={eastGlowTex} transparent opacity={0} depthWrite={false} fog={false} blending={THREE.AdditiveBlending} />
      </sprite>
      {/* Morning birds crossing the sky */}
      {[0, 1, 2, 3].map((i) => (
        <sprite
          key={`bird-${i}`}
          ref={(el) => { birdRefs.current[i] = el; }}
          position={[-20 + i * 8, 11 + (i % 3), -24 + i * 2.6]}
          scale={[0.85, 0.42, 1]}
          visible={false}
          raycast={() => null}
        >
          <spriteMaterial map={birdTex} transparent opacity={0} depthWrite={false} fog={false} />
        </sprite>
      ))}
      {[0, 1, 2].map((i) => (
        <sprite
          key={i}
          ref={(el) => { cloudRefs.current[i] = el; }}
          position={[-24 + i * 5.2, 10.3 + (i % 2) * 0.8, -36.5 + i * 0.4]}
          scale={[6.4 + i * 1.2, 2.2, 1]}
          raycast={() => null}
        >
          <spriteMaterial map={cloudTex} transparent opacity={0.72} depthWrite={false} fog={false} />
        </sprite>
      ))}

      {/* South canal animated ripple & reflection water plane */}
      <mesh
        ref={waterRef}
        position={[0, -0.1, 22.1]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={canalWaterMat}
        raycast={() => null}
      >
        <planeGeometry args={[84, 10.8]} />
      </mesh>

      {/* Instanced paddy surface sheen */}
      <instancedMesh
        ref={paddyInstRef}
        args={[paddyGeo, paddyMat, PADDY_RECTS.length]}
        frustumCulled={false}
        raycast={() => null}
      />

      {/* Low mist layers hovering gently over paddy squares */}
      <instancedMesh
        ref={mistInstRef}
        args={[mistGeo, mistMat, mistCount]}
        frustumCulled={false}
        raycast={() => null}
      />

      {/* House chimney smoke wisps */}
      <instancedMesh
        ref={smokeInstRef}
        args={[smokeGeo, smokeMat, smokeCount]}
        frustumCulled={false}
        raycast={() => null}
      />

      {/* Rain splash rings (ground + water) */}
      {splashCount > 0 && (
        <instancedMesh
          ref={splashInstRef}
          args={[splashGeo, splashMat, splashCount]}
          frustumCulled={false}
          raycast={() => null}
        />
      )}

      {/* Monsoon rain (re-seeded away from Home veranda eave & Old Tree canopy shelters) */}
      {rainCount > 0 && (
        <lineSegments ref={rainMeshRef} geometry={rainGeo} raycast={() => null}>
          <lineBasicMaterial
            ref={rainMatRef}
            color="#7daec0"
            transparent
            opacity={0.35}
            depthWrite={false}
          />
        </lineSegments>
      )}

      {/* Drifting alert fireflies */}
      <points geometry={fireflyGeo} raycast={() => null}>
        <pointsMaterial
          ref={fireflyMatRef}
          size={0.26}
          vertexColors
          transparent
          opacity={0.9}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
};
