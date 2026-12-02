import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface AtmosphereProps {
  isMobile: boolean;
  reducedMotion: boolean;
}

export const Atmosphere: React.FC<AtmosphereProps> = ({ isMobile, reducedMotion }) => {
  const rainCount = reducedMotion ? 0 : isMobile ? 340 : 820;
  const fireflyCount = 46;

  // Rain streaks geometry (2 vertices per streak = 1 LineSegments draw call)
  const rainGeo = useMemo(() => {
    const count = Math.max(1, rainCount);
    const positions = new Float32Array(count * 6);
    let seed = 4242;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < count; i++) {
      const x = (rand() - 0.5) * 46;
      const y = rand() * 18;
      const z = (rand() - 0.5) * 42;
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

  // Fireflies: half over paddy fields, half converging near Watchtower (11, -10) as "alerts"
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
      const x = isAlertCluster ? 11 + (rand() - 0.5) * 8.5 : (rand() - 0.5) * 36;
      const y = isAlertCluster ? 1.8 + rand() * 4.5 : 0.7 + rand() * 2.4;
      const z = isAlertCluster ? -10 + (rand() - 0.5) * 8.5 : (rand() - 0.5) * 28;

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

  useEffect(() => {
    return () => {
      rainGeo.dispose();
      fireflyGeo.dispose();
    };
  }, [rainGeo, fireflyGeo]);

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.08);
    if (reducedMotion) return;

    if (rainCount > 0) {
      const attr = rainGeo.getAttribute('position') as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      const fallSpeed = 16.5 * delta;
      const driftX = -2.8 * delta;
      for (let i = 0; i < rainCount; i++) {
        const i6 = i * 6;
        arr[i6] += driftX;
        arr[i6 + 1] -= fallSpeed;
        arr[i6 + 3] += driftX;
        arr[i6 + 4] -= fallSpeed;
        if (arr[i6 + 1] < 0) {
          const resetY = 17.5 + (i % 5) * 0.4;
          const resetX = ((i * 73) % 46) - 23;
          arr[i6] = resetX;
          arr[i6 + 1] = resetY;
          arr[i6 + 3] = resetX - 0.14;
          arr[i6 + 4] = resetY - 0.72;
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
      <color attach="background" args={['#0c1e24']} />
      <fogExp2 attach="fog" args={['#0d2026', 0.022]} />

      {/* Moonlight + teal fill so character and silhouettes stay readable */}
      <hemisphereLight args={['#6ea5b5', '#1d3238', 1.35]} />
      <directionalLight
        position={[16, 24, 14]}
        intensity={1.75}
        color="#9ed0e0"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={4}
        shadow-camera-far={65}
        shadow-camera-left={-25}
        shadow-camera-right={25}
        shadow-camera-top={24}
        shadow-camera-bottom={-24}
        shadow-bias={-0.0005}
      />

      {/* Four key amber practical lights */}
      <pointLight position={[-11, 2.2, -0.8]} color="#f5ac49" intensity={18} distance={13} decay={2} />
      <pointLight position={[0, 2.5, 3.2]} color="#f5ac49" intensity={22} distance={15} decay={2} />
      <pointLight position={[11, 6.8, -10]} color="#f7b34c" intensity={26} distance={16} decay={2} />
      <pointLight position={[10.5, 2.5, 5.5]} color="#f5ac49" intensity={18} distance={13} decay={2} />

      {/* South canal water plane */}
      <mesh
        ref={waterRef}
        position={[0, -0.1, 14.6]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        raycast={() => null}
      >
        <planeGeometry args={[52, 7.6]} />
        <meshStandardMaterial color="#102c34" roughness={0.18} metalness={0.22} />
      </mesh>

      {/* Monsoon rain */}
      {rainCount > 0 && (
        <lineSegments geometry={rainGeo} raycast={() => null}>
          <lineBasicMaterial color="#7daec0" transparent opacity={0.35} depthWrite={false} />
        </lineSegments>
      )}

      {/* Drifting alert fireflies */}
      <points geometry={fireflyGeo} raycast={() => null}>
        <pointsMaterial
          size={0.18}
          vertexColors
          transparent
          opacity={0.92}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
};
