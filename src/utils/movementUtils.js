import { BUILDINGS } from '../data/buildings.js';
import { SPORTS_FACILITIES } from '../data/facilities.js';
import { MAIN_CANTEEN_CONFIG } from '../components/Scene/Buildings/MainCanteen.jsx';
import { SPAWN_CONFIG } from '../data/spawnConfig.js';

/**
 * Normalizes WASD / joystick input and rotates it by cameraYaw so
 * pressing W always moves forward in the direction the camera is facing.
 */
export function computeCameraRelativeDirection(moveX, moveZ, cameraYaw) {
  const len = Math.hypot(moveX, moveZ);
  if (len < 0.001) return { x: 0, z: 0, magnitude: 0 };

  // Normalize diagonal input so diagonal speed never exceeds straight speed
  const nx = moveX / len;
  const nz = moveZ / len;

  // Camera sits at offset (sin(yaw), cos(yaw)) from target, so camera forward is (-sin(yaw), -cos(yaw))
  // and camera right is (cos(yaw), -sin(yaw)).
  const forwardX = -Math.sin(cameraYaw);
  const forwardZ = -Math.cos(cameraYaw);
  const rightX = Math.cos(cameraYaw);
  const rightZ = -Math.sin(cameraYaw);

  // Note: moveZ = +1 means W (forward), moveZ = -1 means S (backward)
  const dirX = forwardX * nz + rightX * nx;
  const dirZ = forwardZ * nz + rightZ * nx;
  const outLen = Math.hypot(dirX, dirZ) || 1;

  return {
    x: dirX / outLen,
    z: dirZ / outLen,
    magnitude: Math.min(1, len),
  };
}

/**
 * Shortest-path angular interpolation between two Y-rotations in radians.
 */
export function lerpAngle(current, target, factor) {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * Math.min(1, factor);
}

/**
 * Determines the player's current campus location name based on proximity.
 */
export function detectCurrentLocation(px, pz) {
  const [gx, , gz] = SPAWN_CONFIG.gatePosition;
  if (Math.hypot(px - gx, pz - gz) < 22) {
    return 'KL University Main Gate';
  }

  const [cx, , cz] = MAIN_CANTEEN_CONFIG.position;
  if (Math.hypot(px - cx, pz - cz) < 28) {
    return 'KL Main Canteen';
  }

  let closestName = 'KL University Campus';
  let closestDist = Infinity;

  for (const b of BUILDINGS) {
    const [bx, bz] = b.position;
    const radius = Math.max(b.width, b.depth) * 0.5 + 18;
    const dist = Math.hypot(px - bx, pz - bz);
    if (dist < radius && dist < closestDist) {
      closestDist = dist;
      closestName = b.name;
    }
  }

  for (const s of SPORTS_FACILITIES) {
    const [sx, sz] = s.position;
    const radius = Math.max(s.width, s.depth) * 0.5 + 14;
    const dist = Math.hypot(px - sx, pz - sz);
    if (dist < radius && dist < closestDist) {
      closestDist = dist;
      closestName = s.name;
    }
  }

  return closestName;
}
