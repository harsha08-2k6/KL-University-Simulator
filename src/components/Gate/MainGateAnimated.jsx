import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useGameStore } from '../../store/gameStore.js';

const ARCH_POS = [-370, 0, -23];
const HINGE_OFFSET_Z = 7.05; // Inner face of North (-31.2 + 1.15) and South (-14.8 - 1.15) pillars
const LEAF_WIDTH = 7.0;
const LEAF_HEIGHT = 2.65;
const OPEN_ANGLE = Math.PI * 0.47; // ~85 deg inward swing (+X into campus)
const AUTO_CLOSE_DELAY = 2.5; // Seconds after player clears gate zone

// Gate zone bounds (world coordinates)
const ZONE_MIN_X = -382;
const ZONE_MAX_X = -358;
const ZONE_MIN_Z = -32;
const ZONE_MAX_Z = -14;

const PICKET_OFFSETS = [0.7, 1.4, 2.1, 2.8, 3.5, 4.2, 4.9, 5.6, 6.3];

function GateLeaf({ dirSign }) {
  // dirSign: +1 for North hinge (extends +Z toward center), -1 for South hinge (extends -Z toward center)
  const midZ = dirSign * (LEAF_WIDTH / 2);
  const tipZ = dirSign * (LEAF_WIDTH - 0.55);

  return (
    <group>
      {/* Bottom & Top Horizontal Rails */}
      <mesh position={[0, 0.28, midZ]} castShadow receiveShadow>
        <boxGeometry args={[0.14, 0.14, LEAF_WIDTH]} />
        <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.35} />
      </mesh>
      <mesh position={[0, LEAF_HEIGHT - 0.18, midZ]} castShadow receiveShadow>
        <boxGeometry args={[0.14, 0.14, LEAF_WIDTH]} />
        <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.35} />
      </mesh>

      {/* Gold Top Crest Bar */}
      <mesh position={[0, LEAF_HEIGHT - 0.04, midZ]} castShadow>
        <boxGeometry args={[0.16, 0.1, LEAF_WIDTH]} />
        <meshStandardMaterial color="#d4af37" metalness={0.55} roughness={0.35} />
      </mesh>

      {/* Hinge-side & Center-side Vertical Stiles */}
      <mesh position={[0, LEAF_HEIGHT / 2, dirSign * 0.08]} castShadow>
        <boxGeometry args={[0.16, LEAF_HEIGHT, 0.16]} />
        <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, LEAF_HEIGHT / 2, dirSign * (LEAF_WIDTH - 0.08)]} castShadow>
        <boxGeometry args={[0.16, LEAF_HEIGHT, 0.16]} />
        <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.3} />
      </mesh>

      {/* Lower Solid Kickplate */}
      <mesh position={[0, 0.56, midZ]} castShadow receiveShadow>
        <boxGeometry args={[0.1, 0.45, LEAF_WIDTH - 0.2]} />
        <meshStandardMaterial color="#1e293b" metalness={0.55} roughness={0.45} />
      </mesh>

      {/* Vertical Steel Pickets */}
      {PICKET_OFFSETS.map((offset) => (
        <mesh key={offset} position={[0, LEAF_HEIGHT / 2 + 0.1, dirSign * offset]} castShadow>
          <boxGeometry args={[0.07, LEAF_HEIGHT - 0.65, 0.07]} />
          <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.3} />
        </mesh>
      ))}

      {/* Crimson & Gold KL Crest Plate near center meeting edge */}
      <mesh position={[0, 1.45, tipZ]} castShadow>
        <boxGeometry args={[0.16, 0.55, 0.72]} />
        <meshStandardMaterial color="#7a1820" roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.45, tipZ]}>
        <boxGeometry args={[0.18, 0.36, 0.52]} />
        <meshStandardMaterial color="#d4af37" metalness={0.55} roughness={0.35} />
      </mesh>
    </group>
  );
}

/**
 * Animated hinged double-leaf Main Gate at [-370, 0, -23].
 * Starts closed, swings open smoothly when useGameStore.mainGateOpen is true,
 * stays open while the player is in the gate zone, and auto-closes ~2.5s after
 * the player passes clear.
 */
export default function MainGateAnimated() {
  const northHingeRef = useRef();
  const southHingeRef = useRef();
  const currentAngleRef = useRef(0);
  const clearTimerRef = useRef(0);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const store = useGameStore.getState();
    const isOpen = Boolean(store.mainGateOpen);

    if (isOpen) {
      const pos = store.playerPosition || [-370, 0, -23];
      const px = pos[0];
      const pz = pos[2];
      const inGateZone =
        px >= ZONE_MIN_X &&
        px <= ZONE_MAX_X &&
        pz >= ZONE_MIN_Z &&
        pz <= ZONE_MAX_Z;

      if (inGateZone) {
        clearTimerRef.current = 0;
      } else {
        clearTimerRef.current += dt;
        if (clearTimerRef.current >= AUTO_CLOSE_DELAY) {
          clearTimerRef.current = 0;
          store.setMainGateOpen?.(false);
        }
      }
    } else {
      clearTimerRef.current = 0;
    }

    const targetAngle = isOpen ? OPEN_ANGLE : 0;
    const blend = 1 - Math.exp(-5.0 * dt);
    currentAngleRef.current = THREE.MathUtils.lerp(
      currentAngleRef.current,
      targetAngle,
      blend
    );

    if (northHingeRef.current) {
      northHingeRef.current.rotation.y = currentAngleRef.current;
    }
    if (southHingeRef.current) {
      southHingeRef.current.rotation.y = -currentAngleRef.current;
    }
  });

  return (
    <group position={ARCH_POS} name="kl-main-gate-animated">
      {/* North Hinge (-Z) */}
      <group ref={northHingeRef} position={[0, 0, -HINGE_OFFSET_Z]}>
        <GateLeaf dirSign={1} />
      </group>

      {/* South Hinge (+Z) */}
      <group ref={southHingeRef} position={[0, 0, HINGE_OFFSET_Z]}>
        <GateLeaf dirSign={-1} />
      </group>
    </group>
  );
}
