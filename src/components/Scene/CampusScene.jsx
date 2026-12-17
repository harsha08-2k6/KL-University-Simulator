import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sky } from '@react-three/drei';
import { useCampusStore } from '../../store/useCampusStore.js';
import { useGameStore } from '../../store/gameStore.js';
import CampusGround from './CampusGround.jsx';
import Roads from './Roads.jsx';
import Buildings from './Buildings.jsx';
import MainCanteen from './Buildings/MainCanteen.jsx';
import RBlock from './Buildings/RBlock.jsx';
import SateeshCanteen from './Buildings/SateeshCanteen.jsx';
import FeeCabin from './Buildings/FeeCabin.jsx';
import SportsFacilities from './SportsFacilities.jsx';
import Canteens from './Canteens.jsx';
import Landscaping from './Landscaping.jsx';
import StreetFurniture from './StreetFurniture.jsx';
import CampusLife from '../NPC/CampusLife.jsx';
import CameraController from '../Camera/CameraController.jsx';
import CampusNavOverlay3D from './CampusNavOverlay3D.jsx';

function SceneReady() {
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

export default function CampusScene() {
  const isMobile = useMemo(() => detectIsMobile(), []);
  const appMode = useGameStore((s) => s.appMode);

  return (
    <Canvas
      shadows
      dpr={isMobile ? [1, 1.15] : [1, 1.25]}
      camera={{ position: [0, 380, 420], fov: 45, near: 1, far: 3000 }}
      gl={{
        antialias: !isMobile,
        powerPreference: 'high-performance',
        stencil: false,
      }}
    >
      <color attach="background" args={['#cfe4f7']} />
      <fog attach="fog" args={['#dbeafe', 750, 2300]} />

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

      <ambientLight intensity={0.42} color="#f8fafc" />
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
        <CampusGround />
        <Roads />
        <Buildings />
        <MainCanteen />
        <RBlock />
        <SateeshCanteen />
        <FeeCabin />
        <SportsFacilities />
        <Canteens />
        <Landscaping />
        <StreetFurniture />
        {appMode !== 'navigation' && <CampusLife />}
        {appMode === 'navigation' && <CampusNavOverlay3D />}
      </Suspense>

      <CameraController />
      <SceneReady />
    </Canvas>
  );
}
