import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import PlayerCharacter from './PlayerCharacter.jsx';

/**
 * Interactive 3D character preview stage for the Character Creation screen.
 */
export default function CharacterPreview({
  gender,
  outfitId,
  accessory = 'none',
  autoRotate = true,
}) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [0, 1.35, 3.05], fov: 38, near: 0.1, far: 50 }}
      gl={{ antialias: true }}
    >
      <color attach="background" args={['#0b1220']} />
      <ambientLight intensity={0.65} />
      <hemisphereLight args={['#e0f2fe', '#1e293b', 0.6]} />
      <directionalLight
        castShadow
        position={[3, 5, 4]}
        intensity={1.6}
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-3, 3, -3]} intensity={0.45} color="#38bdf8" />

      {/* Pedestal */}
      <group position={[0, -0.02, 0]}>
        <mesh position={[0, -0.06, 0]} receiveShadow>
          <cylinderGeometry args={[1.05, 1.15, 0.12, 36]} />
          <meshStandardMaterial color="#1e293b" roughness={0.6} metalness={0.3} />
        </mesh>
        <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.92, 1.0, 36]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>
      </group>

      <PlayerCharacter
        gender={gender}
        outfitId={outfitId}
        accessory={accessory}
        previewIdle
      />

      <OrbitControls
        enablePan={false}
        enableZoom={false}
        autoRotate={autoRotate}
        autoRotateSpeed={2.2}
        target={[0, 0.95, 0]}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={Math.PI / 2}
      />
    </Canvas>
  );
}
