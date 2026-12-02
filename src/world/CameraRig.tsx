import React, { useEffect, useRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';

export type CameraAngle = 'follow' | 'watchtower' | 'street';

export type CameraCommand =
  | { type: 'follow-favas'; seq: number }
  | { type: 'set-angle'; angle: CameraAngle; seq: number }
  | { type: 'zoom-in'; seq: number }
  | { type: 'zoom-out'; seq: number }
  | { type: 'frame-zone'; offset: [number, number, number]; seq: number };

interface CameraRigProps {
  characterPosRef: React.MutableRefObject<THREE.Vector3>;
  angle: CameraAngle;
  command: CameraCommand | null;
  reducedMotion: boolean;
  isUserPanningRef: React.MutableRefObject<boolean>;
}

// ~1/3 farther out than Stage 2 base so character, full building, and neighbors stay framed
const FOLLOW_BASE_OFFSET = new THREE.Vector3(15.2, 14.2, 17.8);
const WATCHTOWER_BASE_TARGET = new THREE.Vector3(0, 0.4, 0.8);
const WATCHTOWER_BASE_OFFSET = new THREE.Vector3(21, 24.5, 27);
const STREET_BASE_OFFSET = new THREE.Vector3(-7.4, 2.35, 8.6);

function getAspectScale(width: number, height: number): number {
  const aspect = width / Math.max(1, height);
  if (aspect >= 1) return 1;
  // Pull back smoothly on portrait viewports so horizontal FOV frames buildings and neighbor pins
  return THREE.MathUtils.clamp(1 / Math.sqrt(aspect), 1.0, 1.48);
}

const ANGLE_LIMITS: Record<
  CameraAngle,
  { minDistance: number; maxDistance: number; minPolar: number; maxPolar: number }
> = {
  follow: {
    minDistance: 8,
    maxDistance: 58,
    minPolar: Math.PI * 0.16,
    maxPolar: Math.PI * 0.43,
  },
  watchtower: {
    minDistance: 14,
    maxDistance: 68,
    minPolar: Math.PI * 0.12,
    maxPolar: Math.PI * 0.39,
  },
  street: {
    minDistance: 4.8,
    maxDistance: 24,
    minPolar: Math.PI * 0.28,
    maxPolar: Math.PI * 0.485,
  },
};

export const CameraRig: React.FC<CameraRigProps> = ({
  characterPosRef,
  angle,
  command,
  reducedMotion,
  isUserPanningRef,
}) => {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera, size } = useThree();
  const modeRef = useRef<CameraAngle>(angle);
  const prevTargetRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0.08, 5.4));
  const lastSeqRef = useRef<number>(-1);
  const initializedRef = useRef(false);

  // Smooth 600ms transition state
  const transitionRef = useRef<{
    active: boolean;
    elapsed: number;
    duration: number;
    startPos: THREE.Vector3;
    startTarget: THREE.Vector3;
    endPos: THREE.Vector3;
    endTarget: THREE.Vector3;
  }>({
    active: false,
    elapsed: 0,
    duration: 0.6,
    startPos: new THREE.Vector3(),
    startTarget: new THREE.Vector3(),
    endPos: new THREE.Vector3(),
    endTarget: new THREE.Vector3(),
  });

  const scratch = useRef(new THREE.Vector3());

  const computePreset = (
    targetAngle: CameraAngle,
    customOffset?: [number, number, number]
  ): { target: THREE.Vector3; pos: THREE.Vector3 } => {
    const scale = getAspectScale(size.width, size.height);
    const charPos = characterPosRef.current;

    if (targetAngle === 'watchtower') {
      const target = WATCHTOWER_BASE_TARGET.clone();
      const offset = WATCHTOWER_BASE_OFFSET.clone().multiplyScalar(scale);
      return { target, pos: target.clone().add(offset) };
    }

    if (targetAngle === 'street') {
      const target = new THREE.Vector3(charPos.x, charPos.y + 1.25, charPos.z);
      const offset = STREET_BASE_OFFSET.clone().multiplyScalar(scale > 1.2 ? 1.15 : 1.0);
      return { target, pos: target.clone().add(offset) };
    }

    // Follow angle
    const target = charPos.clone();
    const base = customOffset
      ? new THREE.Vector3(...customOffset)
      : FOLLOW_BASE_OFFSET.clone();
    return { target, pos: target.clone().add(base.multiplyScalar(scale)) };
  };

  // Initial aspect-aware camera framing on mount
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    const controls = controlsRef.current;
    if (!controls) return;
    const { target, pos } = computePreset(angle);
    controls.target.copy(target);
    camera.position.copy(pos);
    prevTargetRef.current.copy(target);
    controls.update();
  }, [angle, camera, size.width, size.height]);

  const startTransition = (targetAngle: CameraAngle, customOffset?: [number, number, number]) => {
    const controls = controlsRef.current;
    if (!controls) return;
    const { target, pos } = computePreset(targetAngle, customOffset);
    modeRef.current = targetAngle;
    isUserPanningRef.current = false;

    if (reducedMotion) {
      transitionRef.current.active = false;
      controls.target.copy(target);
      camera.position.copy(pos);
      prevTargetRef.current.copy(target);
      controls.update();
      return;
    }

    const tr = transitionRef.current;
    tr.active = true;
    tr.elapsed = 0;
    tr.duration = 0.6;
    tr.startPos.copy(camera.position);
    tr.startTarget.copy(controls.target);
    tr.endPos.copy(pos);
    tr.endTarget.copy(target);
  };

  // Trigger transition when angle prop changes
  useEffect(() => {
    if (!initializedRef.current) return;
    if (modeRef.current !== angle) {
      startTransition(angle);
    }
  }, [angle]);

  // Apply imperative HUD commands
  useEffect(() => {
    if (!command || command.seq === lastSeqRef.current) return;
    lastSeqRef.current = command.seq;
    const controls = controlsRef.current;
    if (!controls) return;

    if (command.type === 'set-angle') {
      startTransition(command.angle);
    } else if (command.type === 'follow-favas') {
      startTransition('follow');
    } else if (command.type === 'frame-zone') {
      if (modeRef.current === 'follow') {
        startTransition('follow', command.offset);
      }
    } else if (command.type === 'zoom-in' || command.type === 'zoom-out') {
      const limits = ANGLE_LIMITS[modeRef.current];
      const dir = scratch.current.copy(camera.position).sub(controls.target);
      const factor = command.type === 'zoom-in' ? 0.8 : 1.25;
      const dist = THREE.MathUtils.clamp(
        dir.length() * factor,
        limits.minDistance,
        limits.maxDistance
      );
      dir.setLength(dist);
      camera.position.copy(controls.target).add(dir);
      controls.update();
    }
  }, [command, camera]);

  useFrame((_, rawDelta) => {
    const controls = controlsRef.current;
    if (!controls) return;
    const delta = Math.min(rawDelta, 0.1);
    const tr = transitionRef.current;

    if (tr.active) {
      tr.elapsed = Math.min(tr.duration, tr.elapsed + delta);
      const rawT = tr.elapsed / tr.duration;
      // Cubic ease-in-out
      const easeT = rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2;

      // Update endTarget dynamically if following Favas while walking
      if (modeRef.current !== 'watchtower') {
        const charPos = characterPosRef.current;
        const deltaTarget = scratch.current.copy(charPos).sub(tr.endTarget);
        if (modeRef.current === 'street') deltaTarget.y += 1.25;
        tr.endTarget.add(deltaTarget);
        tr.endPos.add(deltaTarget);
      }

      controls.target.lerpVectors(tr.startTarget, tr.endTarget, easeT);
      camera.position.lerpVectors(tr.startPos, tr.endPos, easeT);
      prevTargetRef.current.copy(controls.target);

      if (rawT >= 1) {
        tr.active = false;
      }
      controls.update();
      return;
    }

    if (modeRef.current === 'watchtower' || isUserPanningRef.current) {
      controls.update();
      return;
    }

    // Continuous follow in 'follow' and 'street' modes
    const damp = reducedMotion ? 1 : 1 - Math.exp(-6.0 * delta);
    const desiredTarget = scratch.current.copy(characterPosRef.current);
    if (modeRef.current === 'street') {
      desiredTarget.y += 1.25;
    }

    const moveDelta = desiredTarget.clone().sub(prevTargetRef.current).multiplyScalar(damp);
    controls.target.add(moveDelta);
    camera.position.add(moveDelta);
    prevTargetRef.current.add(moveDelta);

    // Keep camera safely above ground in street angle
    if (camera.position.y < 1.15) {
      camera.position.y = 1.15;
    }

    controls.update();
  });

  const limits = ANGLE_LIMITS[angle];

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      target={[0, 0.08, 5.4]}
      enableDamping={!reducedMotion}
      dampingFactor={0.08}
      enablePan
      screenSpacePanning={false}
      minDistance={limits.minDistance}
      maxDistance={limits.maxDistance}
      minPolarAngle={limits.minPolar}
      maxPolarAngle={limits.maxPolar}
      regress
      onStart={() => {
        transitionRef.current.active = false;
        isUserPanningRef.current = true;
      }}
    />
  );
};
