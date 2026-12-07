import React from 'react';
import { Physics } from '@react-three/rapier';
import { useGameStore } from '../../store/gameStore.js';

/**
 * Rapier physics simulation wrapper for the KL University campus.
 */
export default function PhysicsWorld({ children }) {
  const phase = useGameStore((s) => s.phase);

  return (
    <Physics gravity={[0, -22, 0]} paused={phase === 'paused'}>
      {children}
    </Physics>
  );
}
