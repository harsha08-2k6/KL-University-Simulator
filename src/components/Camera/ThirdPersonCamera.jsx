import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { SPAWN_CONFIG } from '../../data/spawnConfig.js';
import { MOVEMENT_CONFIG } from '../../data/characterConfig.js';
import { BUILDINGS } from '../../data/buildings.js';
import { useGameStore } from '../../store/gameStore.js';

/**
 * Checks if a camera position falls inside any building's 3D bounding box
 * and returns a clamped distance factor to prevent clipping.
 */
function clampCameraAgainstBuildings(targetPos, desiredPos) {
  const dir = new THREE.Vector3().subVectors(desiredPos, targetPos);
  const fullDist = dir.length();
  if (fullDist < 0.01) return desiredPos;
  dir.normalize();

  // Sample along the camera ray from target toward desired camera position
  const steps = 8;
  for (let i = 1; i <= steps; i += 1) {
    const t = (i / steps) * fullDist;
    const sx = targetPos.x + dir.x * t;
    const sy = targetPos.y + dir.y * t;
    const sz = targetPos.z + dir.z * t;

    for (const b of BUILDINGS) {
      const [bx, bz] = b.position;
      const totalH = b.floors * b.floorHeight;
      if (sy > totalH + 0.5) continue;

      const hw = b.width / 2 + 0.6;
      const hd = b.depth / 2 + 0.6;
      if (Math.abs(sx - bx) < hw && Math.abs(sz - bz) < hd) {
        const safeDist = Math.max(1.8, ((i - 1) / steps) * fullDist);
        return new THREE.Vector3(
          targetPos.x + dir.x * safeDist,
          Math.max(0.8, targetPos.y + dir.y * safeDist),
          targetPos.z + dir.z * safeDist
        );
      }
    }
  }

  return desiredPos;
}

/**
 * GTA-style third-person follow camera with mouse orbit, wheel zoom, and collision clamping.
 */
export default function ThirdPersonCamera({ playerPosRef, cameraYawRef }) {
  const { camera, gl } = useThree();
  const phase = useGameStore((s) => s.phase);
  const restartToken = useGameStore((s) => s.restartToken);

  const pitchRef = useRef(SPAWN_CONFIG.initialCameraPitch);
  const distanceRef = useRef(SPAWN_CONFIG.initialCameraDistance);
  const isDraggingRef = useRef(false);
  const smoothTargetRef = useRef(
    new THREE.Vector3(SPAWN_CONFIG.x, SPAWN_CONFIG.y + 1.5, SPAWN_CONFIG.z)
  );
  const smoothCamPosRef = useRef(new THREE.Vector3());

  // Reset camera angle on game start / restart
  useEffect(() => {
    cameraYawRef.current = SPAWN_CONFIG.initialCameraYaw;
    pitchRef.current = SPAWN_CONFIG.initialCameraPitch;
    distanceRef.current = SPAWN_CONFIG.initialCameraDistance;
    smoothTargetRef.current.set(
      SPAWN_CONFIG.x,
      SPAWN_CONFIG.y + 1.5,
      SPAWN_CONFIG.z
    );
  }, [restartToken, cameraYawRef]);

  useEffect(() => {
    const dom = gl.domElement;

    const onPointerDown = (e) => {
      if (useGameStore.getState().phase !== 'playing') return;
      if (e.button === 0 || e.button === 2) {
        isDraggingRef.current = true;
      }
    };

    const onPointerUp = () => {
      isDraggingRef.current = false;
    };

    const onPointerMove = (e) => {
      if (useGameStore.getState().phase !== 'playing') return;
      if (!isDraggingRef.current && document.pointerLockElement !== dom) return;

      cameraYawRef.current -= e.movementX * MOVEMENT_CONFIG.cameraSensitivity;
      pitchRef.current = THREE.MathUtils.clamp(
        pitchRef.current + e.movementY * MOVEMENT_CONFIG.cameraSensitivity,
        -0.18,
        1.15
      );
    };

    const onWheel = (e) => {
      if (useGameStore.getState().phase !== 'playing') return;
      distanceRef.current = THREE.MathUtils.clamp(
        distanceRef.current + e.deltaY * 0.008,
        MOVEMENT_CONFIG.minCameraDistance,
        MOVEMENT_CONFIG.maxCameraDistance
      );
    };

    const onContextMenu = (e) => e.preventDefault();

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('wheel', onWheel, { passive: true });
    dom.addEventListener('contextmenu', onContextMenu);

    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('wheel', onWheel);
      dom.removeEventListener('contextmenu', onContextMenu);
    };
  }, [gl, cameraYawRef]);

  const targetGoalRef = useRef(new THREE.Vector3());
  const desiredCamPosRef = useRef(new THREE.Vector3());

  useFrame((_, delta) => {
    if (phase === 'character-creation') return;

    const px = playerPosRef.current.x;
    const py = playerPosRef.current.y;
    const pz = playerPosRef.current.z;

    const targetGoal = targetGoalRef.current.set(px, py + 1.45, pz);
    smoothTargetRef.current.lerp(targetGoal, Math.min(1, delta * 14));

    const yaw = cameraYawRef.current;
    const pitch = pitchRef.current;
    const dist = distanceRef.current;

    const horizDist = Math.cos(pitch) * dist;
    const desiredCamPos = desiredCamPosRef.current.set(
      smoothTargetRef.current.x + Math.sin(yaw) * horizDist,
      Math.max(0.7, smoothTargetRef.current.y + Math.sin(pitch) * dist),
      smoothTargetRef.current.z + Math.cos(yaw) * horizDist
    );

    const safeCamPos = clampCameraAgainstBuildings(
      smoothTargetRef.current,
      desiredCamPos
    );

    if (smoothCamPosRef.current.lengthSq() === 0) {
      smoothCamPosRef.current.copy(safeCamPos);
    } else {
      smoothCamPosRef.current.lerp(safeCamPos, Math.min(1, delta * 16));
    }

    camera.position.copy(smoothCamPosRef.current);
    camera.lookAt(smoothTargetRef.current);
  });

  return null;
}
