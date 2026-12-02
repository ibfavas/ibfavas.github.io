import React, { useEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { disposeObjectTree } from './ProgressiveZones';
import {
  clampToInterior,
  clampToWalkable,
  getGroundHeight,
  INTERIOR_FLOOR_Y,
  INTERIOR_PINS,
  WORLD_PINS,
  type InteriorPin,
  type WorldPin,
} from './worldLayout';

interface FavasCharacterProps {
  characterPosRef: React.MutableRefObject<THREE.Vector3>;
  walkTargetRef: React.MutableRefObject<THREE.Vector3 | null>;
  pendingPinRef: React.MutableRefObject<WorldPin | null>;
  pendingStationRef: React.MutableRefObject<InteriorPin | null>;
  keysPressedRef: React.MutableRefObject<Set<string>>;
  reducedMotion: boolean;
  inInterior: boolean;
  onArrivePin: (pin: WorldPin) => void;
  onArriveStation: (pin: InteriorPin) => void;
  onNearOfficeDoor: () => void;
  onUserWalkStart: () => void;
}

const WALK_SPEED_EXT = 4.2;
const WALK_SPEED_INT = 2.6;
const TURN_SPEED = 9.0;

export const FavasCharacter: React.FC<FavasCharacterProps> = ({
  characterPosRef,
  walkTargetRef,
  pendingPinRef,
  pendingStationRef,
  keysPressedRef,
  reducedMotion,
  inInterior,
  onArrivePin,
  onArriveStation,
  onNearOfficeDoor,
  onUserWalkStart,
}) => {
  const { scene } = useGLTF('/models/character.glb');
  const groupRef = useRef<THREE.Group>(null);
  const walkPhaseRef = useRef(0);
  const yawRef = useRef(0);
  const lastTriggeredPinIdRef = useRef<string | null>(null);
  const lastTriggeredStationIdRef = useRef<string | null>(null);
  const nearDoorSentRef = useRef(false);

  const onArrivePinRef = useRef(onArrivePin);
  onArrivePinRef.current = onArrivePin;
  const onArriveStationRef = useRef(onArriveStation);
  onArriveStationRef.current = onArriveStation;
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

  // Reset proximity guard on exterior/interior transition and dim lantern indoors
  useEffect(() => {
    lanternSprite.material.opacity = inInterior ? 0.26 : 0.72;
    lastTriggeredPinIdRef.current = inInterior ? null : 'office';
    lastTriggeredStationIdRef.current = inInterior ? 'station-door' : null;
  }, [inInterior, lanternSprite]);

  useEffect(() => {
    return () => {
      lanternGlowTex.dispose();
      disposeObjectTree(model);
    };
  }, [lanternGlowTex, model]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.1);
    const pos = characterPosRef.current;
    const speed = inInterior ? WALK_SPEED_INT : WALK_SPEED_EXT;

    if (!inInterior && !nearDoorSentRef.current) {
      const distDoor = Math.hypot(pos.x - 0, pos.z - 3.6);
      if (distDoor < 6.5) {
        nearDoorSentRef.current = true;
        onNearOfficeDoorRef.current();
      }
    }

    const keys = keysPressedRef.current;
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
      pendingStationRef.current = null;
      onUserWalkStart();
      moving = true;
    } else if (walkTargetRef.current) {
      const target = walkTargetRef.current;
      const dx = target.x - pos.x;
      const dz = target.z - pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= 0.15) {
        walkTargetRef.current = null;
        if (inInterior && pendingStationRef.current) {
          const st = pendingStationRef.current;
          pendingStationRef.current = null;
          lastTriggeredStationIdRef.current = st.id;
          onArriveStationRef.current(st);
        } else if (!inInterior && pendingPinRef.current) {
          const pin = pendingPinRef.current;
          pendingPinRef.current = null;
          lastTriggeredPinIdRef.current = pin.id;
          onArrivePinRef.current(pin);
        }
      } else {
        const step = Math.min(dist, speed * delta);
        moveDx = (dx / dist) * step;
        moveDz = (dz / dist) * step;
        moving = true;
      }
    }

    if (moving) {
      const [clampedX, clampedZ] = inInterior
        ? clampToInterior(pos.x + moveDx, pos.z + moveDz)
        : clampToWalkable(pos.x + moveDx, pos.z + moveDz);
      const actualDx = clampedX - pos.x;
      const actualDz = clampedZ - pos.z;
      pos.x = clampedX;
      pos.z = clampedZ;

      if (
        walkTargetRef.current &&
        Math.hypot(actualDx, actualDz) < 0.002 &&
        Math.hypot(walkTargetRef.current.x - pos.x, walkTargetRef.current.z - pos.z) < 1.6
      ) {
        walkTargetRef.current = null;
        if (inInterior && pendingStationRef.current) {
          const st = pendingStationRef.current;
          pendingStationRef.current = null;
          lastTriggeredStationIdRef.current = st.id;
          onArriveStationRef.current(st);
        } else if (!inInterior && pendingPinRef.current) {
          const pin = pendingPinRef.current;
          pendingPinRef.current = null;
          lastTriggeredPinIdRef.current = pin.id;
          onArrivePinRef.current(pin);
        }
      }

      if (Math.hypot(moveDx, moveDz) > 0.0005) {
        const targetYaw = Math.atan2(moveDx, moveDz);
        let diff = targetYaw - yawRef.current;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        yawRef.current += diff * Math.min(1, TURN_SPEED * delta);
      }

      if (inInterior && !pendingStationRef.current) {
        let insideAny: string | null = null;
        for (const st of INTERIOR_PINS) {
          const d = Math.hypot(pos.x - st.walkStop[0], pos.z - st.walkStop[1]);
          if (d < 0.55) {
            insideAny = st.id;
            if (lastTriggeredStationIdRef.current !== st.id) {
              lastTriggeredStationIdRef.current = st.id;
              walkTargetRef.current = null;
              onArriveStationRef.current(st);
            }
            break;
          }
        }
        if (!insideAny) lastTriggeredStationIdRef.current = null;
      } else if (!inInterior && !pendingPinRef.current) {
        let insideAnyPin: string | null = null;
        for (const pin of WORLD_PINS) {
          const dPin = Math.hypot(pos.x - pin.position[0], pos.z - pin.position[2]);
          if (dPin < 1.15) {
            insideAnyPin = pin.id;
            if (lastTriggeredPinIdRef.current !== pin.id) {
              lastTriggeredPinIdRef.current = pin.id;
              walkTargetRef.current = null;
              onArrivePinRef.current(pin);
            }
            break;
          }
        }
        if (!insideAnyPin) {
          lastTriggeredPinIdRef.current = null;
        }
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
  });

  return (
    <group ref={groupRef} position={[0, 0.08, 5.4]}>
      <primitive object={model} />
    </group>
  );
};
