import React from 'react';
import { CuboidCollider, RigidBody } from '@react-three/rapier';

/**
 * Invisible ground plane collider covering the entire KL University campus and surroundings.
 */
export default function GroundCollider() {
  return (
    <RigidBody type="fixed" friction={1.0} restitution={0}>
      <CuboidCollider args={[750, 0.5, 480]} position={[0, -0.5, 0]} />
    </RigidBody>
  );
}
