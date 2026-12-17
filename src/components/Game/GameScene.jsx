import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sky } from '@react-three/drei';
import { SPAWN_CONFIG } from '../../data/spawnConfig.js';
import { useCampusStore } from '../../store/useCampusStore.js';
import CampusGround from '../Scene/CampusGround.jsx';
import Roads from '../Scene/Roads.jsx';
import Buildings from '../Scene/Buildings.jsx';
import MainCanteen from '../Scene/Buildings/MainCanteen.jsx';
import RBlock from '../Scene/Buildings/RBlock.jsx';
import SateeshCanteen from '../Scene/Buildings/SateeshCanteen.jsx';
import FeeCabin from '../Scene/Buildings/FeeCabin.jsx';
import WaypointBeacon from './WaypointBeacon.jsx';
import SportsFacilities from '../Scene/SportsFacilities.jsx';
import Canteens from '../Scene/Canteens.jsx';
import Landscaping from '../Scene/Landscaping.jsx';
import StreetFurniture from '../Scene/StreetFurniture.jsx';
import CampusLife from '../NPC/CampusLife.jsx';
import PhysicsWorld from '../Physics/PhysicsWorld.jsx';
import GroundCollider from '../Physics/GroundCollider.jsx';
import CollisionObjects from '../Physics/CollisionObjects.jsx';
import CharacterController from '../Character/CharacterController.jsx';
import ThirdPersonCamera from '../Camera/ThirdPersonCamera.jsx';

function GameSceneReady() {
  const setIsLoaded = useCampusStore((s) => s.setIsLoaded);
  const notifiedRef = useRef(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!notifiedRef.current) {
        notifiedRef.current = true;
        setIsLoaded(true);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [setIsLoaded]);

  useFrame(() => {
    if (!notifiedRef.current) {
      notifiedRef.current = true;
      setIsLoaded(true);
    }
  });

  return null;
}

function detectIsMobile() {
  if (typeof window === 'undefined') return false;
  return Boolean(
    window.matchMedia?.('(pointer: coarse)')?.matches ||
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0
  );
}

/**
 * Playable third-person KL University campus scene.
 * Preserves all existing campus models and adds Rapier physics + player controller.
 */
export default function GameScene() {
  const isMobile = useMemo(() => detectIsMobile(), []);
  const playerPosRef = useRef(
    new THREE.Vector3(SPAWN_CONFIG.x, SPAWN_CONFIG.y, SPAWN_CONFIG.z)
  );
  const cameraYawRef = useRef(SPAWN_CONFIG.initialCameraYaw);

  return (
    <Canvas
      shadows
      dpr={isMobile ? [1, 1.15] : [1, 1.25]}
      camera={{
        position: [SPAWN_CONFIG.x - 7, 4.5, SPAWN_CONFIG.z],
        fov: 55,
        near: 0.2,
        far: isMobile ? 1800 : 2800,
      }}
      gl={{
        antialias: !isMobile,
        powerPreference: 'high-performance',
        stencil: false,
      }}
    >
      <color attach="background" args={['#cfe4f7']} />
      <fog attach="fog" args={['#dbeafe', isMobile ? 450 : 650, isMobile ? 1600 : 2200]} />

      <Sky
        distance={450000}
        sunPosition={[320, 420, 240]}
        inclination={0.52}
        azimuth={0.25}
        turbidity={4.5}
        rayleigh={1.1}
        mieCoefficient={0.004}
        mieDirectionalG={0.82}
      />

      <ambientLight intensity={0.44} color="#f8fafc" />
      <hemisphereLight args={['#dbeafe', '#5c6b48', 0.55]} position={[0, 300, 0]} />
      <directionalLight
        castShadow
        position={[320, 420, 240]}
        intensity={1.75}
        color="#fffbeb"
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={isMobile ? -450 : -600}
        shadow-camera-right={isMobile ? 450 : 600}
        shadow-camera-top={isMobile ? 450 : 600}
        shadow-camera-bottom={isMobile ? -450 : -600}
        shadow-camera-near={50}
        shadow-camera-far={1600}
        shadow-bias={-0.0004}
      />

      <Suspense fallback={null}>
        <PhysicsWorld>
          {/* Existing Preserved Campus Visuals */}
          <CampusGround />
          <Roads />
          <Buildings />
          <MainCanteen />
          <RBlock />
          <SateeshCanteen />
          <FeeCabin />
          <WaypointBeacon />
          <SportsFacilities />
          <Canteens />
          <Landscaping />
          <StreetFurniture />
          <CampusLife />

          {/* Invisible Optimized Physics Colliders */}
          <GroundCollider />
          <CollisionObjects />

          {/* Third-Person Player */}
          <CharacterController
            playerPosRef={playerPosRef}
            cameraYawRef={cameraYawRef}
          />
        </PhysicsWorld>
      </Suspense>

      <ThirdPersonCamera
        playerPosRef={playerPosRef}
        cameraYawRef={cameraYawRef}
      />
      <GameSceneReady />
    </Canvas>
  );
}
