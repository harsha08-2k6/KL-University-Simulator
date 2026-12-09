import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useMissionStore } from '../../store/missionStore.js';

export default function WaypointBeacon() {
  const currentDay = useMissionStore((s) => s.currentDay);
  const currentTaskIndex = useMissionStore((s) => s.currentTaskIndex);
  const isCompleted = useMissionStore((s) => s.isCompleted);
  const getCurrentTask = useMissionStore((s) => s.getCurrentTask);

  const ringRef = useRef(null);
  const diamondRef = useRef(null);
  const beamRef = useRef(null);

  const currentTask = !isCompleted ? getCurrentTask() : null;
  const target = currentTask?.targetPosition;

  useFrame(({ clock }) => {
    if (!target) return;
    const t = clock.getElapsedTime();

    if (ringRef.current) {
      const s = 1 + Math.sin(t * 3.2) * 0.16;
      ringRef.current.scale.set(s, s, 1);
    }
    if (diamondRef.current) {
      diamondRef.current.rotation.y = t * 1.8;
      diamondRef.current.position.y = 3.2 + Math.sin(t * 2.5) * 0.35;
    }
    if (beamRef.current?.material) {
      beamRef.current.material.opacity = 0.22 + Math.sin(t * 2.8) * 0.08;
    }
  });

  // Depend on currentDay & currentTaskIndex so beacon updates immediately
  if (isCompleted || !target || currentDay < 1 || currentTaskIndex < 0) {
    return null;
  }

  const [tx, ty, tz] = target;

  return (
    <group position={[tx, ty ?? 0.12, tz]}>
      {/* Ground pulsing ring */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
        <ringGeometry args={[1.3, 1.75, 36]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.85} side={2} />
      </mesh>

      {/* Inner glow disc */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
        <circleGeometry args={[1.25, 32]} />
        <meshBasicMaterial color="#0ea5e9" transparent opacity={0.2} side={2} />
      </mesh>

      {/* Vertical skyward light beam */}
      <mesh ref={beamRef} position={[0, 14, 0]}>
        <cylinderGeometry args={[0.35, 0.65, 28, 16, 1, true]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.25} side={2} depthWrite={false} />
      </mesh>

      {/* Floating rotating diamond */}
      <mesh ref={diamondRef} position={[0, 3.2, 0]}>
        <octahedronGeometry args={[0.55, 0]} />
        <meshStandardMaterial
          color="#38bdf8"
          emissive="#0284c7"
          emissiveIntensity={1.4}
          roughness={0.2}
          metalness={0.3}
        />
      </mesh>
    </group>
  );
}
