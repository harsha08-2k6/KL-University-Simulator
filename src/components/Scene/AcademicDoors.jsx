import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { ACADEMIC_DOORS } from '../../data/doors.js';
import { useDoorStore } from '../../store/doorStore.js';
import { useGameStore } from '../../store/gameStore.js';

const DOOR_INTERACT_RADIUS = 3.5;

function AnimatedDoor({ door }) {
  const isOpen = useDoorStore((s) => Boolean(s.openDoors[door.id]));
  const leftLeafRef = useRef();
  const rightLeafRef = useRef();
  const progressRef = useRef(0);

  const leafW = door.width / 2 - 0.04;
  const leafH = door.height - 0.14;
  const halfW = door.width / 2;

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const target = isOpen ? 1 : 0;
    const blend = 1 - Math.exp(-6.5 * dt);
    progressRef.current = THREE.MathUtils.lerp(progressRef.current, target, blend);
    const t = progressRef.current;

    if (door.animationType === 'slide') {
      const slideOffset = t * (leafW * 0.92);
      if (leftLeafRef.current) {
        leftLeafRef.current.position.x = -halfW + 0.04 - slideOffset;
      }
      if (rightLeafRef.current) {
        rightLeafRef.current.position.x = halfW - 0.04 + slideOffset;
      }
    } else {
      const angle = t * (door.openAngle || Math.PI * 0.48);
      if (leftLeafRef.current) {
        leftLeafRef.current.rotation.y = -angle;
      }
      if (rightLeafRef.current) {
        rightLeafRef.current.rotation.y = angle;
      }
    }
  });

  return (
    <group
      name={door.id}
      position={door.position}
      rotation={[0, door.rotationY, 0]}
    >
      {/* Left & Right Jambs */}
      <mesh position={[-halfW - 0.08, door.height / 2, 0]} castShadow>
        <boxGeometry args={[0.16, door.height, 0.28]} />
        <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[halfW + 0.08, door.height / 2, 0]} castShadow>
        <boxGeometry args={[0.16, door.height, 0.28]} />
        <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.4} />
      </mesh>

      {/* Top Transom / Accent Header */}
      <mesh position={[0, door.height + 0.12, 0]} castShadow>
        <boxGeometry args={[door.width + 0.32, 0.24, 0.32]} />
        <meshStandardMaterial color={door.accentColor} roughness={0.5} metalness={0.2} />
      </mesh>

      {/* Left Door Leaf (pivots/slides from -halfW) */}
      <group ref={leftLeafRef} position={[-halfW + 0.04, 0, 0]}>
        <mesh position={[leafW / 2, leafH / 2 + 0.05, 0]} castShadow>
          <boxGeometry args={[leafW, leafH, 0.08]} />
          <meshStandardMaterial
            color="#38bdf8"
            transparent
            opacity={0.42}
            metalness={0.6}
            roughness={0.15}
          />
        </mesh>
        {/* Frame Border & Handle */}
        <mesh position={[leafW / 2, 0.1, 0]}>
          <boxGeometry args={[leafW, 0.14, 0.1]} />
          <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[leafW - 0.14, 1.05, 0]}>
          <boxGeometry args={[0.05, 0.42, 0.16]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.8} roughness={0.25} />
        </mesh>
      </group>

      {/* Right Door Leaf (pivots/slides from +halfW) */}
      <group ref={rightLeafRef} position={[halfW - 0.04, 0, 0]}>
        <mesh position={[-leafW / 2, leafH / 2 + 0.05, 0]} castShadow>
          <boxGeometry args={[leafW, leafH, 0.08]} />
          <meshStandardMaterial
            color="#38bdf8"
            transparent
            opacity={0.42}
            metalness={0.6}
            roughness={0.15}
          />
        </mesh>
        {/* Frame Border & Handle */}
        <mesh position={[-leafW / 2, 0.1, 0]}>
          <boxGeometry args={[leafW, 0.14, 0.1]} />
          <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[-leafW + 0.14, 1.05, 0]}>
          <boxGeometry args={[0.05, 0.42, 0.16]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.8} roughness={0.25} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Renders interactive entrance doors on all academic buildings and tracks
 * 3.5m proximity to update useDoorStore.nearbyDoor.
 */
export default function AcademicDoors() {
  useFrame(() => {
    const gameState = useGameStore.getState();
    if (gameState.phase !== 'playing') return;

    const pos = gameState.playerPosition;
    if (!pos || pos.length < 3) return;

    const px = pos[0];
    const pz = pos[2];

    let closest = null;
    let closestDist = DOOR_INTERACT_RADIUS;

    for (let i = 0; i < ACADEMIC_DOORS.length; i += 1) {
      const door = ACADEMIC_DOORS[i];
      const dx = px - door.position[0];
      const dz = pz - door.position[2];
      const dist = Math.hypot(dx, dz);
      if (dist <= closestDist) {
        closestDist = dist;
        closest = door;
      }
    }

    const doorStore = useDoorStore.getState();
    if (closest) {
      doorStore.setNearbyDoor({
        id: closest.id,
        label: closest.label,
        isOpen: Boolean(doorStore.openDoors[closest.id]),
        position: closest.position,
      });
    } else if (doorStore.nearbyDoor !== null) {
      doorStore.setNearbyDoor(null);
    }
  });

  return (
    <group name="academic-entrance-doors">
      {ACADEMIC_DOORS.map((door) => (
        <AnimatedDoor key={door.id} door={door} />
      ))}
    </group>
  );
}
