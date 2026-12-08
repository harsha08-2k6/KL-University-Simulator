import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { CapsuleCollider, RigidBody } from '@react-three/rapier';
import { SPAWN_CONFIG } from '../../data/spawnConfig.js';
import { MOVEMENT_CONFIG } from '../../data/characterConfig.js';
import { LIVE_NPC_POSITIONS } from '../../data/campusNPCs.js';
import { useGameStore } from '../../store/gameStore.js';
import { useGameControls } from '../../hooks/useGameControls.js';
import {
  computeCameraRelativeDirection,
  detectCurrentLocation,
  lerpAngle,
} from '../../utils/movementUtils.js';
import PlayerCharacter from './PlayerCharacter.jsx';

/**
 * Third-person physics-driven character controller.
 * Handles WASD camera-relative movement, Shift sprint, Space jump,
 * ground detection, and smooth rotation/animation state.
 */
export default function CharacterController({ playerPosRef, cameraYawRef }) {
  const bodyRef = useRef();
  const visualGroupRef = useRef();
  const animStateRef = useRef({
    speed: 0,
    isRunning: false,
    isGrounded: true,
  });
  const velocityRef = useRef({ x: 0, z: 0 });
  const linvelTargetRef = useRef({ x: 0, y: 0, z: 0 });
  const lastHudStateRef = useRef({ x: NaN, y: NaN, z: NaN, speed: -1, isRunning: false, isGrounded: true });
  const charRotYRef = useRef(SPAWN_CONFIG.rotationY);
  const hudTimerRef = useRef(0);

  const keysRef = useGameControls();
  const character = useGameStore((s) => s.character);
  const phase = useGameStore((s) => s.phase);
  const restartToken = useGameStore((s) => s.restartToken);

  // Reset player position and orientation to the KL University Main Gate on start/restart
  useEffect(() => {
    if (!bodyRef.current) return;
    bodyRef.current.setTranslation(
      { x: SPAWN_CONFIG.x, y: SPAWN_CONFIG.y, z: SPAWN_CONFIG.z },
      true
    );
    bodyRef.current.setLinvel({ x: 0, y: 0, z: 0 }, true);
    velocityRef.current = { x: 0, z: 0 };
    charRotYRef.current = SPAWN_CONFIG.rotationY;
    playerPosRef.current.set(SPAWN_CONFIG.x, SPAWN_CONFIG.y, SPAWN_CONFIG.z);
    if (visualGroupRef.current) {
      visualGroupRef.current.rotation.y = SPAWN_CONFIG.rotationY;
    }
  }, [restartToken, playerPosRef]);

  useFrame((_, delta) => {
    if (!bodyRef.current || phase !== 'playing') return;

    const dt = Math.min(delta, 0.05);
    const keys = keysRef.current;
    const mobile = useGameStore.getState().mobileInput;

    const rawX = (keys.right ? 1 : 0) - (keys.left ? 1 : 0) + mobile.moveX;
    const rawZ = (keys.forward ? 1 : 0) - (keys.backward ? 1 : 0) + mobile.moveY;
    const wantsRun = keys.run || mobile.run;
    const wantsJump = keys.jump || mobile.jump;

    const dir = computeCameraRelativeDirection(
      rawX,
      rawZ,
      cameraYawRef.current
    );

    const targetSpeed =
      dir.magnitude > 0.05
        ? wantsRun
          ? MOVEMENT_CONFIG.runSpeed
          : MOVEMENT_CONFIG.walkSpeed
        : 0;

    const targetVx = dir.x * targetSpeed;
    const targetVz = dir.z * targetSpeed;
    const accel =
      targetSpeed > 0
        ? MOVEMENT_CONFIG.acceleration
        : MOVEMENT_CONFIG.deceleration;

    velocityRef.current.x = THREE.MathUtils.lerp(
      velocityRef.current.x,
      targetVx,
      Math.min(1, dt * accel)
    );
    velocityRef.current.z = THREE.MathUtils.lerp(
      velocityRef.current.z,
      targetVz,
      Math.min(1, dt * accel)
    );

    const currentLinvel = bodyRef.current.linvel();
    const pos = bodyRef.current.translation();

    // Soft collision avoidance against nearby background students
    let pushX = 0;
    let pushZ = 0;
    const avoidRadiusSq = 0.9 * 0.9;
    for (const npc of LIVE_NPC_POSITIONS.values()) {
      const dx = pos.x - npc.x;
      const dz = pos.z - npc.z;
      const dSq = dx * dx + dz * dz;
      if (dSq > 0.0001 && dSq < avoidRadiusSq) {
        const d = Math.sqrt(dSq);
        const strength = ((0.9 - d) / 0.9) * 8.0;
        pushX += (dx / d) * strength;
        pushZ += (dz / d) * strength;
      }
    }

    // Grounded check: near ground plane (y <= 0.35) with low vertical velocity
    const isGrounded = pos.y < 0.38 && Math.abs(currentLinvel.y) < 0.45;
    let nextVy = currentLinvel.y;

    if (wantsJump && isGrounded) {
      nextVy = MOVEMENT_CONFIG.jumpSpeed;
    }

    const linvelTarget = linvelTargetRef.current;
    linvelTarget.x = velocityRef.current.x + pushX;
    linvelTarget.y = nextVy;
    linvelTarget.z = velocityRef.current.z + pushZ;
    bodyRef.current.setLinvel(linvelTarget, true);

    // Update shared position ref for ThirdPersonCamera
    playerPosRef.current.set(pos.x, pos.y, pos.z);

    // Smoothly turn character toward movement direction
    const horizSpeed = Math.hypot(velocityRef.current.x, velocityRef.current.z);
    if (horizSpeed > 0.35) {
      const targetAngle = Math.atan2(
        velocityRef.current.x,
        velocityRef.current.z
      );
      charRotYRef.current = lerpAngle(
        charRotYRef.current,
        targetAngle,
        dt * MOVEMENT_CONFIG.turnSpeed
      );
    }

    if (visualGroupRef.current) {
      visualGroupRef.current.rotation.y = charRotYRef.current;
    }

    animStateRef.current.speed = horizSpeed;
    animStateRef.current.isRunning = wantsRun && horizSpeed > MOVEMENT_CONFIG.walkSpeed + 1.2;
    animStateRef.current.isGrounded = isGrounded;

    // Throttled HUD & Minimap state update (~10 Hz, skipped when idle/unchanged)
    hudTimerRef.current += dt;
    if (hudTimerRef.current >= 0.1) {
      hudTimerRef.current = 0;
      const last = lastHudStateRef.current;
      const moved =
        Math.abs(pos.x - last.x) > 0.01 ||
        Math.abs(pos.y - last.y) > 0.01 ||
        Math.abs(pos.z - last.z) > 0.01;
      const stateChanged =
        Math.abs(horizSpeed - last.speed) > 0.05 ||
        animStateRef.current.isRunning !== last.isRunning ||
        isGrounded !== last.isGrounded;

      if (moved || stateChanged) {
        last.x = pos.x;
        last.y = pos.y;
        last.z = pos.z;
        last.speed = horizSpeed;
        last.isRunning = animStateRef.current.isRunning;
        last.isGrounded = isGrounded;

        useGameStore.getState().updatePlayerState({
          position: [pos.x, pos.y, pos.z],
          rotationY: charRotYRef.current,
          speed: horizSpeed,
          isRunning: animStateRef.current.isRunning,
          isGrounded,
          currentLocation: detectCurrentLocation(pos.x, pos.z),
        });
      }
    }
  });

  return (
    <RigidBody
      ref={bodyRef}
      colliders={false}
      mass={1}
      type="dynamic"
      position={[SPAWN_CONFIG.x, SPAWN_CONFIG.y, SPAWN_CONFIG.z]}
      enabledRotations={[false, false, false]}
      linearDamping={0.4}
    >
      <CapsuleCollider args={[0.52, 0.34]} position={[0, 0.86, 0]} />
      <group ref={visualGroupRef} rotation={[0, SPAWN_CONFIG.rotationY, 0]}>
        <PlayerCharacter
          gender={character.gender}
          outfitId={character.outfitId}
          animStateRef={animStateRef}
        />
      </group>
    </RigidBody>
  );
}
