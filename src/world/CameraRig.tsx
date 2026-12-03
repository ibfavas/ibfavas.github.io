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
  inInterior: boolean;
  command: CameraCommand | null;
  reducedMotion: boolean;
  isUserPanningRef: React.MutableRefObject<boolean>;
}

const FOLLOW_BASE_OFFSET = new THREE.Vector3(16.0, 14.8, 18.8);
const WATCHTOWER_BASE_TARGET = new THREE.Vector3(0, 0.4, 2.0);
const WATCHTOWER_BASE_OFFSET = new THREE.Vector3(32, 37, 41);
const STREET_BASE_OFFSET = new THREE.Vector3(-7.6, 2.45, 8.8);

const INT_FOLLOW_OFFSET = new THREE.Vector3(5.6, 4.9, 6.6);
const INT_WATCHTOWER_TARGET = new THREE.Vector3(0, 1.15, 0);
const INT_WATCHTOWER_OFFSET = new THREE.Vector3(7.4, 7.9, 8.4);
const INT_STREET_OFFSET = new THREE.Vector3(-3.2, 1.45, 3.6);

function getAspectScale(width: number, height: number): number {
  const aspect = width / Math.max(1, height);
  if (aspect >= 1) return 1;
  return THREE.MathUtils.clamp(1 / Math.sqrt(aspect), 1.0, 1.48);
}

const EXT_LIMITS: Record<
  CameraAngle,
  { minDistance: number; maxDistance: number; minPolar: number; maxPolar: number }
> = {
  follow: { minDistance: 8.5, maxDistance: 78, minPolar: Math.PI * 0.15, maxPolar: Math.PI * 0.43 },
  watchtower: { minDistance: 18, maxDistance: 98, minPolar: Math.PI * 0.12, maxPolar: Math.PI * 0.39 },
  street: { minDistance: 5.0, maxDistance: 32, minPolar: Math.PI * 0.28, maxPolar: Math.PI * 0.485 },
};

const INT_LIMITS: Record<
  CameraAngle,
  { minDistance: number; maxDistance: number; minPolar: number; maxPolar: number }
> = {
  follow: { minDistance: 3.4, maxDistance: 15.5, minPolar: Math.PI * 0.16, maxPolar: Math.PI * 0.43 },
  watchtower: { minDistance: 5.0, maxDistance: 18.5, minPolar: Math.PI * 0.12, maxPolar: Math.PI * 0.39 },
  street: { minDistance: 2.4, maxDistance: 8.5, minPolar: Math.PI * 0.24, maxPolar: Math.PI * 0.47 },
};

export const CameraRig: React.FC<CameraRigProps> = ({
  characterPosRef,
  angle,
  inInterior,
  command,
  reducedMotion,
  isUserPanningRef,
}) => {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera, size } = useThree();
  const modeRef = useRef<CameraAngle>(angle);
  const interiorRef = useRef<boolean>(inInterior);
  const prevTargetRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0.08, 7.2));
  const lastSeqRef = useRef<number>(-1);
  const initializedRef = useRef(false);
  const presetTargetScratch = useRef(new THREE.Vector3());
  const presetPosScratch = useRef(new THREE.Vector3());
  const presetOffsetScratch = useRef(new THREE.Vector3());
  const deltaScratch = useRef(new THREE.Vector3());
  const resizeTimerRef = useRef<number | null>(null);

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
    interior: boolean,
    customOffset?: [number, number, number]
  ): { target: THREE.Vector3; pos: THREE.Vector3 } => {
    const scale = getAspectScale(size.width, size.height);
    const charPos = characterPosRef.current;
    const target = presetTargetScratch.current;
    const pos = presetPosScratch.current;
    const offset = presetOffsetScratch.current;

    if (interior) {
      const intScale = scale > 1.05 ? Math.min(1.42, scale * 1.12) : 1.0;
      if (targetAngle === 'watchtower') {
        target.copy(INT_WATCHTOWER_TARGET);
        pos.copy(target).addScaledVector(INT_WATCHTOWER_OFFSET, intScale);
        return { target, pos };
      }
      if (targetAngle === 'street') {
        target.set(charPos.x, charPos.y + 1.1, charPos.z);
        pos.copy(target).add(INT_STREET_OFFSET);
        return { target, pos };
      }
      target.set(charPos.x * 0.5, 1.0, charPos.z * 0.5);
      pos.copy(target).addScaledVector(INT_FOLLOW_OFFSET, intScale);
      return { target, pos };
    }

    if (targetAngle === 'watchtower') {
      target.copy(WATCHTOWER_BASE_TARGET);
      pos.copy(target).addScaledVector(WATCHTOWER_BASE_OFFSET, scale);
      return { target, pos };
    }

    if (targetAngle === 'street') {
      target.set(charPos.x, charPos.y + 1.25, charPos.z);
      pos.copy(target).addScaledVector(STREET_BASE_OFFSET, scale > 1.2 ? 1.15 : 1.0);
      return { target, pos };
    }

    target.copy(charPos);
    if (customOffset) {
      offset.set(...customOffset);
    } else {
      offset.copy(FOLLOW_BASE_OFFSET);
    }
    pos.copy(target).addScaledVector(offset, scale);
    return { target, pos };
  };

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    if (!initializedRef.current) {
      initializedRef.current = true;
      const { target, pos } = computePreset(angle, inInterior);
      controls.target.copy(target);
      camera.position.copy(pos);
      prevTargetRef.current.copy(target);
      controls.update();
      return;
    }
    if (resizeTimerRef.current !== null) window.clearTimeout(resizeTimerRef.current);
    resizeTimerRef.current = window.setTimeout(() => {
      resizeTimerRef.current = null;
      const ctrl = controlsRef.current;
      if (!ctrl || transitionRef.current.active || isUserPanningRef.current) return;
      const { target, pos } = computePreset(modeRef.current, interiorRef.current);
      ctrl.target.copy(target);
      camera.position.copy(pos);
      prevTargetRef.current.copy(target);
      ctrl.update();
    }, 120);
    return () => {
      if (resizeTimerRef.current !== null) {
        window.clearTimeout(resizeTimerRef.current);
        resizeTimerRef.current = null;
      }
    };
  }, [camera, size.width, size.height]);

  const startTransition = (
    targetAngle: CameraAngle,
    interior: boolean,
    customOffset?: [number, number, number]
  ) => {
    const controls = controlsRef.current;
    if (!controls) return;
    const { target, pos } = computePreset(targetAngle, interior, customOffset);
    modeRef.current = targetAngle;
    interiorRef.current = interior;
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

  useEffect(() => {
    if (!initializedRef.current) return;
    if (modeRef.current !== angle || interiorRef.current !== inInterior) {
      startTransition(angle, inInterior);
    }
  }, [angle, inInterior]);

  useEffect(() => {
    if (!command || command.seq === lastSeqRef.current) return;
    lastSeqRef.current = command.seq;
    const controls = controlsRef.current;
    if (!controls) return;

    if (command.type === 'set-angle') {
      startTransition(command.angle, interiorRef.current);
    } else if (command.type === 'follow-favas') {
      startTransition('follow', interiorRef.current);
    } else if (command.type === 'frame-zone') {
      if (modeRef.current === 'follow' && !interiorRef.current) {
        startTransition('follow', false, command.offset);
      }
    } else if (command.type === 'zoom-in' || command.type === 'zoom-out') {
      const limits = interiorRef.current
        ? INT_LIMITS[modeRef.current]
        : EXT_LIMITS[modeRef.current];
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
      const easeT = rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2;

      if (!interiorRef.current && modeRef.current !== 'watchtower') {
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

    const damp = reducedMotion ? 1 : 1 - Math.exp(-6.0 * delta);
    const desiredTarget = interiorRef.current
      ? scratch.current.set(
          characterPosRef.current.x * 0.5,
          modeRef.current === 'street' ? characterPosRef.current.y + 1.1 : 1.0,
          characterPosRef.current.z * 0.5
        )
      : scratch.current.copy(characterPosRef.current);

    if (!interiorRef.current && modeRef.current === 'street') {
      desiredTarget.y += 1.25;
    }

    const moveDelta = deltaScratch.current
      .copy(desiredTarget)
      .sub(prevTargetRef.current)
      .multiplyScalar(damp);
    controls.target.add(moveDelta);
    camera.position.add(moveDelta);
    prevTargetRef.current.add(moveDelta);

    const floorMinY = interiorRef.current ? 0.9 : 1.15;
    if (camera.position.y < floorMinY) {
      camera.position.y = floorMinY;
    }

    controls.update();
  });

  const limits = inInterior ? INT_LIMITS[angle] : EXT_LIMITS[angle];

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      target={[0, 0.08, 7.2]}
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
