import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RAIN_SHELTER_BOXES } from './worldLayout';

interface AtmosphereProps {
  isMobile: boolean;
  reducedMotion: boolean;
  dawnProgress?: number;
}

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
  dawnProgress = 0,
}) => {
  const rainCount = reducedMotion ? 0 : isMobile ? 340 : 820;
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
  const rainMatRef = useRef<THREE.LineBasicMaterial>(null);
  const fireflyMatRef = useRef<THREE.PointsMaterial>(null);
  const bgColorRef = useRef<THREE.Color>(null);
  const fogRef = useRef<THREE.FogExp2>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const dirRef = useRef<THREE.DirectionalLight>(null);
  const pLightsRef = useRef<Array<THREE.PointLight | null>>([]);
  const dawnSmoothRef = useRef(dawnProgress);
  const rngStep = useRef({ v: 7331 });

  useEffect(() => {
    return () => {
      rainGeo.dispose();
      fireflyGeo.dispose();
    };
  }, [rainGeo, fireflyGeo]);

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.08);
    dawnSmoothRef.current = THREE.MathUtils.lerp(
      dawnSmoothRef.current,
      dawnProgress,
      reducedMotion ? 1 : Math.min(1, delta * 0.45)
    );
    const d = dawnSmoothRef.current;

    if (bgColorRef.current) {
      bgColorRef.current.set('#0c1e24').lerp(new THREE.Color('#4a5c66'), d);
    }
    if (fogRef.current) {
      fogRef.current.color.set('#0d2026').lerp(new THREE.Color('#7a6b5c'), d);
      fogRef.current.density = THREE.MathUtils.lerp(0.0135, 0.008, d);
    }
    if (hemiRef.current) {
      hemiRef.current.intensity = THREE.MathUtils.lerp(1.55, 2.15, d);
      hemiRef.current.color.set('#6ea5b5').lerp(new THREE.Color('#ecc48c'), d);
    }
    if (dirRef.current) {
      dirRef.current.intensity = THREE.MathUtils.lerp(2.05, 2.45, d);
      dirRef.current.color.set('#9ed0e0').lerp(new THREE.Color('#ffd39b'), d);
    }
    const baseIntensities = [24, 26, 32, 24, 18];
    pLightsRef.current.forEach((pl, idx) => {
      if (pl) pl.intensity = baseIntensities[idx] * THREE.MathUtils.lerp(1.0, 0.22, d);
    });
    if (rainMatRef.current) {
      rainMatRef.current.opacity = Math.max(0, 0.35 * (1 - d * 1.15));
    }
    if (fireflyMatRef.current) {
      fireflyMatRef.current.opacity = Math.max(0, 0.9 * (1 - d * 1.1));
    }

    if (reducedMotion) return;

    if (rainCount > 0 && d < 0.95) {
      const attr = rainGeo.getAttribute('position') as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      const speedScale = 1 - d * 0.6;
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
    const t = clock.elapsedTime;
    for (let i = 0; i < fireflyCount; i++) {
      const i3 = i * 3;
      const ph = fireflyPhases[i];
      fArr[i3] = fireflyBase[i3] + Math.sin(t * 0.85 + ph) * 0.55;
      fArr[i3 + 1] = fireflyBase[i3 + 1] + Math.sin(t * 1.4 + ph * 1.3) * 0.32;
      fArr[i3 + 2] = fireflyBase[i3 + 2] + Math.cos(t * 0.75 + ph) * 0.55;
    }
    fAttr.needsUpdate = true;

    if (waterRef.current) {
      waterRef.current.position.y = -0.1 + Math.sin(t * 1.2) * 0.02;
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
        shadow-camera-left={-38}
        shadow-camera-right={38}
        shadow-camera-top={36}
        shadow-camera-bottom={-36}
        shadow-bias={-0.0005}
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

      {/* South canal water plane */}
      <mesh
        ref={waterRef}
        position={[0, -0.1, 22.1]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        raycast={() => null}
      >
        <planeGeometry args={[84, 10.8]} />
        <meshStandardMaterial color="#102c34" roughness={0.18} metalness={0.22} />
      </mesh>

      {/* Monsoon rain (re-seeded away from Home veranda eave & Old Tree canopy shelters) */}
      {rainCount > 0 && (
        <lineSegments geometry={rainGeo} raycast={() => null}>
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
