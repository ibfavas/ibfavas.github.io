import React, { useEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { disposeObjectTree } from './ProgressiveZones';
import type { CatId } from './CatsEntity';
import {
  clampToInterior,
  clampToWalkable,
  getGroundHeight,
  INTERIOR_FLOOR_Y,
  INTERIOR_PINS,
  type InteriorPin,
  type WorldPin,
} from './worldLayout';

interface FavasCharacterProps {
  characterPosRef: React.MutableRefObject<THREE.Vector3>;
  walkTargetRef: React.MutableRefObject<THREE.Vector3 | null>;
  pendingPinRef: React.MutableRefObject<WorldPin | null>;
  pendingCatRef: React.MutableRefObject<CatId | null>;
  pendingStationRef: React.MutableRefObject<InteriorPin | null>;
  keysPressedRef: React.MutableRefObject<Set<string>>;
  sprintHeldRef: React.MutableRefObject<boolean>;
  reducedMotion: boolean;
  inInterior: boolean;
  onArrivePin: (pin: WorldPin) => void;
  onArriveCat: (catId: CatId) => void;
  onArriveStation: (pin: InteriorPin) => void;
  onWalkArrival: (x: number, z: number) => void;
  onNearbyStationChange: (stationId: InteriorPin['id'] | null) => void;
  onNearOfficeDoor: () => void;
  onUserWalkStart: () => void;
}

const WALK_SPEED_EXT = 4.85;
const WALK_SPEED_INT = 2.8;
const SPRINT_MULTIPLIER = 1.6;
const TURN_SPEED = 9.0;

export const FavasCharacter: React.FC<FavasCharacterProps> = ({
  characterPosRef,
  walkTargetRef,
  pendingPinRef,
  pendingCatRef,
  pendingStationRef,
  keysPressedRef,
  sprintHeldRef,
  reducedMotion,
  inInterior,
  onArrivePin,
  onArriveCat,
  onArriveStation,
  onWalkArrival,
  onNearbyStationChange,
  onNearOfficeDoor,
  onUserWalkStart,
}) => {
  const { scene } = useGLTF('/models/character.glb');
  const groupRef = useRef<THREE.Group>(null);
  const walkPhaseRef = useRef(0);
  const yawRef = useRef(0);
  const lastNearbyStationRef = useRef<InteriorPin['id'] | null>(null);
  const nearDoorSentRef = useRef(false);
  const stallElapsedRef = useRef(0);
  const splashMeshRef = useRef<THREE.InstancedMesh>(null);
  const lastStrideRef = useRef(-1);
  const splashCursorRef = useRef(0);
  const splashPoolRef = useRef(
    Array.from({ length: 8 }, () => ({ x: 0, y: -10, z: 0, age: 1, active: false }))
  );
  const splashDummy = useMemo(() => new THREE.Object3D(), []);
  const splashGeo = useMemo(() => new THREE.RingGeometry(0.11, 0.21, 14), []);
  const splashMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#8ec5d6',
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    []
  );

  const onArrivePinRef = useRef(onArrivePin);
  onArrivePinRef.current = onArrivePin;
  const onArriveCatRef = useRef(onArriveCat);
  onArriveCatRef.current = onArriveCat;
  const onArriveStationRef = useRef(onArriveStation);
  onArriveStationRef.current = onArriveStation;
  const onWalkArrivalRef = useRef(onWalkArrival);
  onWalkArrivalRef.current = onWalkArrival;
  const onNearbyStationRef = useRef(onNearbyStationChange);
  onNearbyStationRef.current = onNearbyStationChange;
  const onNearOfficeDoorRef = useRef(onNearOfficeDoor);
  onNearOfficeDoorRef.current = onNearOfficeDoor;

  const model = useMemo(() => {
    const copy = scene.clone(true);
    copy.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return copy;
  }, [scene]);

  const limbs = useMemo(() => {
    return {
      torso: model.getObjectByName('torso'),
      head: model.getObjectByName('head'),
      leftLeg: model.getObjectByName('left_leg'),
      rightLeg: model.getObjectByName('right_leg'),
      leftArm: model.getObjectByName('left_arm'),
      rightArm: model.getObjectByName('right_arm'),
    };
  }, [model]);

  const lanternGlowTex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
      grad.addColorStop(0, 'rgba(247, 179, 76, 0.78)');
      grad.addColorStop(0.5, 'rgba(247, 179, 76, 0.24)');
      grad.addColorStop(1, 'rgba(247, 179, 76, 0.0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 64);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  const lanternSprite = useMemo(() => {
    const mat = new THREE.SpriteMaterial({
      map: lanternGlowTex,
      transparent: true,
      opacity: inInterior ? 0.26 : 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const sprite = new THREE.Sprite(mat);
    sprite.position.set(0, -0.47, 0.27);
    sprite.scale.set(1.25, 1.25, 1);
    return sprite;
  }, [lanternGlowTex]);

  useEffect(() => {
    const rightArm = limbs.rightArm;
    if (rightArm) {
      rightArm.add(lanternSprite);
    }
    return () => {
      if (rightArm) rightArm.remove(lanternSprite);
      lanternSprite.material.dispose();
    };
  }, [limbs.rightArm, lanternSprite]);

  // Reset proximity state on exterior/interior transition and dim lantern indoors
  useEffect(() => {
    lanternSprite.material.opacity = inInterior ? 0.26 : 0.72;
    lastNearbyStationRef.current = null;
    onNearbyStationRef.current(null);
  }, [inInterior, lanternSprite]);

  useEffect(() => {
    return () => {
      lanternGlowTex.dispose();
      splashGeo.dispose();
      splashMat.dispose();
      disposeObjectTree(model);
    };
  }, [lanternGlowTex, splashGeo, splashMat, model]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.1);
    const pos = characterPosRef.current;
    const keys = keysPressedRef.current;
    const isSprinting =
      !inInterior &&
      (sprintHeldRef.current || keys.has('ShiftLeft') || keys.has('ShiftRight'));
    const speed =
      (inInterior ? WALK_SPEED_INT : WALK_SPEED_EXT) *
      (isSprinting ? SPRINT_MULTIPLIER : 1.0);

    if (!inInterior && !nearDoorSentRef.current) {
      const distDoor = Math.hypot(pos.x - 0, pos.z - 3.8);
      if (distDoor < 9.0) {
        nearDoorSentRef.current = true;
        onNearOfficeDoorRef.current();
      }
    }

    let kx = 0;
    let kz = 0;
    if (keys.has('KeyW') || keys.has('ArrowUp')) kz -= 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) kz += 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) kx -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) kx += 1;

    let moving = false;
    let moveDx = 0;
    let moveDz = 0;

    if (kx !== 0 || kz !== 0) {
      const len = Math.hypot(kx, kz);
      moveDx = (kx / len) * speed * delta;
      moveDz = (kz / len) * speed * delta;
      walkTargetRef.current = null;
      pendingPinRef.current = null;
      pendingCatRef.current = null;
      pendingStationRef.current = null;
      stallElapsedRef.current = 0;
      onUserWalkStart();
      moving = true;
    } else if (walkTargetRef.current) {
      const target = walkTargetRef.current;
      const dx = target.x - pos.x;
      const dz = target.z - pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= 0.3) {
        walkTargetRef.current = null;
        stallElapsedRef.current = 0;
        if (inInterior && pendingStationRef.current) {
          const st = pendingStationRef.current;
          pendingStationRef.current = null;
          onArriveStationRef.current(st);
        } else if (!inInterior && pendingCatRef.current) {
          const cat = pendingCatRef.current;
          pendingCatRef.current = null;
          onArriveCatRef.current(cat);
        } else if (!inInterior && pendingPinRef.current) {
          const pin = pendingPinRef.current;
          pendingPinRef.current = null;
          onArrivePinRef.current(pin);
        } else {
          onWalkArrivalRef.current(pos.x, pos.z);
        }
      } else {
        const step = Math.min(dist, speed * delta);
        moveDx = (dx / dist) * step;
        moveDz = (dz / dist) * step;
        moving = true;
      }
    }

    if (moving) {
      let [clampedX, clampedZ] = inInterior
        ? clampToInterior(pos.x + moveDx, pos.z + moveDz)
        : clampToWalkable(pos.x + moveDx, pos.z + moveDz);
      let actualDx = clampedX - pos.x;
      let actualDz = clampedZ - pos.z;

      // Tangent slide around circular building colliders during click-to-walk
      if (walkTargetRef.current && Math.hypot(actualDx, actualDz) < speed * delta * 0.28) {
        const target = walkTargetRef.current;
        const stepLen = speed * delta;
        const dirLen = Math.max(0.001, Math.hypot(moveDx, moveDz));
        const ux = moveDx / dirLen;
        const uz = moveDz / dirLen;
        const candA = inInterior
          ? clampToInterior(pos.x - uz * stepLen, pos.z + ux * stepLen)
          : clampToWalkable(pos.x - uz * stepLen, pos.z + ux * stepLen);
        const candB = inInterior
          ? clampToInterior(pos.x + uz * stepLen, pos.z - ux * stepLen)
          : clampToWalkable(pos.x + uz * stepLen, pos.z - ux * stepLen);
        const dA = Math.hypot(target.x - candA[0], target.z - candA[1]);
        const dB = Math.hypot(target.x - candB[0], target.z - candB[1]);
        const best = dA <= dB ? candA : candB;
        if (Math.hypot(best[0] - pos.x, best[1] - pos.z) > 0.004) {
          clampedX = best[0];
          clampedZ = best[1];
          actualDx = clampedX - pos.x;
          actualDz = clampedZ - pos.z;
        }
      }

      pos.x = clampedX;
      pos.z = clampedZ;

      if (walkTargetRef.current) {
        if (Math.hypot(actualDx, actualDz) < 0.002) {
          stallElapsedRef.current += delta;
        } else {
          stallElapsedRef.current = 0;
        }
        const remaining = Math.hypot(walkTargetRef.current.x - pos.x, walkTargetRef.current.z - pos.z);
        if (stallElapsedRef.current >= 0.35 || (Math.hypot(actualDx, actualDz) < 0.002 && remaining < 1.8)) {
          walkTargetRef.current = null;
          stallElapsedRef.current = 0;
          if (inInterior && pendingStationRef.current) {
            const st = pendingStationRef.current;
            pendingStationRef.current = null;
            onArriveStationRef.current(st);
          } else if (!inInterior && pendingCatRef.current) {
            const cat = pendingCatRef.current;
            pendingCatRef.current = null;
            onArriveCatRef.current(cat);
          } else if (!inInterior && pendingPinRef.current) {
            const pin = pendingPinRef.current;
            pendingPinRef.current = null;
            onArrivePinRef.current(pin);
          } else {
            onWalkArrivalRef.current(pos.x, pos.z);
          }
        }
      }

      if (Math.hypot(actualDx, actualDz) > 0.0005) {
        const targetYaw = Math.atan2(actualDx, actualDz);
        let diff = targetYaw - yawRef.current;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        yawRef.current += diff * Math.min(1, TURN_SPEED * delta);
      } else if (Math.hypot(moveDx, moveDz) > 0.0005) {
        const targetYaw = Math.atan2(moveDx, moveDz);
        let diff = targetYaw - yawRef.current;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        yawRef.current += diff * Math.min(1, TURN_SPEED * delta);
      }
    }

    // Deliberate Case Room activation: walking near a station ONLY highlights it + prompts OPEN; never auto-opens
    if (inInterior) {
      let nearestId: InteriorPin['id'] | null = null;
      let nearestDist = 1.25;
      for (const st of INTERIOR_PINS) {
        const d = Math.hypot(pos.x - st.walkStop[0], pos.z - st.walkStop[1]);
        if (d < nearestDist) {
          nearestDist = d;
          nearestId = st.id;
        }
      }
      if (nearestId !== lastNearbyStationRef.current) {
        lastNearbyStationRef.current = nearestId;
        onNearbyStationRef.current(nearestId);
      }
    }

    const groundY = inInterior ? INTERIOR_FLOOR_Y : getGroundHeight(pos.x, pos.z);
    pos.y = THREE.MathUtils.lerp(pos.y, groundY, Math.min(1, delta * 12));

    if (groupRef.current) {
      groupRef.current.position.copy(pos);
      groupRef.current.rotation.y = yawRef.current;
    }

    if (reducedMotion) {
      if (limbs.leftLeg) limbs.leftLeg.rotation.x = 0;
      if (limbs.rightLeg) limbs.rightLeg.rotation.x = 0;
      if (limbs.leftArm) limbs.leftArm.rotation.x = 0;
      if (limbs.rightArm) limbs.rightArm.rotation.x = 0;
      if (limbs.torso) {
        limbs.torso.position.y = 0.78;
        limbs.torso.rotation.x = 0;
      }
      if (limbs.head) {
        limbs.head.rotation.y = 0;
        limbs.head.rotation.x = 0;
      }
      return;
    }

    const t = state.clock.elapsedTime;
    if (moving) {
      walkPhaseRef.current += delta * (inInterior ? 7.8 : 9.5);
      if (!inInterior) {
        const stride = Math.floor(walkPhaseRef.current / Math.PI);
        if (stride !== lastStrideRef.current) {
          lastStrideRef.current = stride;
          const slot = splashPoolRef.current[splashCursorRef.current];
          splashCursorRef.current = (splashCursorRef.current + 1) % splashPoolRef.current.length;
          slot.x = pos.x + (Math.sin(yawRef.current + Math.PI * 0.5) * (stride % 2 === 0 ? 0.12 : -0.12));
          slot.y = groundY + 0.04;
          slot.z = pos.z + (Math.cos(yawRef.current + Math.PI * 0.5) * (stride % 2 === 0 ? 0.12 : -0.12));
          slot.age = 0;
          slot.active = true;
        }
      }
      const swing = Math.sin(walkPhaseRef.current) * 0.52;
      if (limbs.leftLeg) limbs.leftLeg.rotation.x = swing;
      if (limbs.rightLeg) limbs.rightLeg.rotation.x = -swing;
      if (limbs.leftArm) limbs.leftArm.rotation.x = -swing * 0.78;
      if (limbs.rightArm) limbs.rightArm.rotation.x = swing * 0.25;
      if (limbs.torso) {
        limbs.torso.position.y = 0.78 + Math.abs(Math.cos(walkPhaseRef.current)) * 0.04;
        limbs.torso.rotation.x = 0.05;
      }
      if (limbs.head) {
        limbs.head.rotation.y = THREE.MathUtils.lerp(limbs.head.rotation.y, 0, Math.min(1, delta * 6));
        limbs.head.rotation.x = -0.04;
      }
    } else {
      const relax = Math.min(1, delta * 7);
      if (limbs.leftLeg) limbs.leftLeg.rotation.x = THREE.MathUtils.lerp(limbs.leftLeg.rotation.x, 0, relax);
      if (limbs.rightLeg) limbs.rightLeg.rotation.x = THREE.MathUtils.lerp(limbs.rightLeg.rotation.x, 0, relax);
      if (limbs.leftArm) limbs.leftArm.rotation.x = THREE.MathUtils.lerp(limbs.leftArm.rotation.x, 0, relax);
      if (limbs.rightArm) {
        const lanternSway = Math.sin(t * 1.5) * 0.03;
        limbs.rightArm.rotation.x = THREE.MathUtils.lerp(limbs.rightArm.rotation.x, lanternSway, relax);
      }
      if (limbs.torso) {
        const breathe = Math.sin(t * 2.0) * 0.014;
        limbs.torso.position.y = THREE.MathUtils.lerp(limbs.torso.position.y, 0.78 + breathe, relax);
        limbs.torso.rotation.x = THREE.MathUtils.lerp(limbs.torso.rotation.x, 0, relax);
      }
      if (limbs.head) {
        const lookPhase = Math.sin(t * 0.45);
        const lookYaw = Math.abs(lookPhase) > 0.75 ? Math.sign(lookPhase) * (Math.abs(lookPhase) - 0.75) * 1.1 : 0;
        const lookPitch = Math.sin(t * 0.9) * 0.03;
        limbs.head.rotation.y = THREE.MathUtils.lerp(limbs.head.rotation.y, lookYaw, delta * 3.5);
        limbs.head.rotation.x = THREE.MathUtils.lerp(limbs.head.rotation.x, lookPitch, delta * 3.5);
      }
    }

    // Update exterior footstep splash rings pool (1 draw call)
    const splashInst = splashMeshRef.current;
    if (splashInst) {
      const pool = splashPoolRef.current;
      for (let i = 0; i < pool.length; i++) {
        const p = pool[i];
        if (!p.active || inInterior) {
          splashDummy.position.set(0, -20, 0);
          splashDummy.scale.setScalar(0.001);
        } else {
          p.age += delta;
          if (p.age >= 0.42) {
            p.active = false;
            splashDummy.position.set(0, -20, 0);
            splashDummy.scale.setScalar(0.001);
          } else {
            const prog = p.age / 0.42;
            const sc = (0.28 + prog * 1.15) * (1 - prog * 0.25);
            splashDummy.position.set(p.x, p.y, p.z);
            splashDummy.rotation.set(-Math.PI / 2, 0, 0);
            splashDummy.scale.set(sc, sc, 1);
          }
        }
        splashDummy.updateMatrix();
        splashInst.setMatrixAt(i, splashDummy.matrix);
      }
      splashInst.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <>
      <group ref={groupRef} position={[0, 0.08, 5.4]}>
        <primitive object={model} />
      </group>
      {!reducedMotion && !inInterior && (
        <instancedMesh
          ref={splashMeshRef}
          args={[splashGeo, splashMat, 8]}
          frustumCulled={false}
          raycast={() => null}
        />
      )}
    </>
  );
};
