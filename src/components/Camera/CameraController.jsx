import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { useCampusStore } from '../../store/useCampusStore.js';

export const CAMERA_PRESETS = {
  overview: {
    position: [0, 380, 420],
    target: [0, 0, 0],
  },
  top: {
    position: [0, 620, 10],
    target: [0, 0, 0],
  },
  isometric: {
    position: [320, 260, 320],
    target: [0, 0, 0],
  },
  ground: {
    position: [-360, 12, 20],
    target: [120, 10, -5], // Looking east down KL Univ Main Rd
  },
};

const MIN_DISTANCE = 25;
const MAX_DISTANCE = 950;
const LERP_SPEED = 4.5;

export default function CameraController() {
  const controlsRef = useRef(null);
  const { camera } = useThree();

  const cameraMode = useCampusStore((state) => state.cameraMode);
  const cameraTarget = useCampusStore((state) => state.cameraTarget);
  const zoomAction = useCampusStore((state) => state.zoomAction);

  const isAnimatingRef = useRef(false);
  const desiredPosRef = useRef(new THREE.Vector3(...CAMERA_PRESETS.overview.position));
  const desiredTargetRef = useRef(new THREE.Vector3(...CAMERA_PRESETS.overview.target));

  const lastTargetTimestampRef = useRef(null);
  const lastModeRef = useRef(cameraMode);
  const lastZoomTimestampRef = useRef(null);

  // Trigger animation when cameraTarget changes (flyTo / resetCamera / preset click)
  useEffect(() => {
    if (!cameraTarget || cameraTarget.timestamp === lastTargetTimestampRef.current) return;
    lastTargetTimestampRef.current = cameraTarget.timestamp;

    if (Array.isArray(cameraTarget.position)) {
      desiredPosRef.current.set(...cameraTarget.position);
    }
    if (Array.isArray(cameraTarget.target)) {
      desiredTargetRef.current.set(...cameraTarget.target);
    }
    isAnimatingRef.current = true;
  }, [cameraTarget]);

  // Trigger animation when cameraMode changes independently
  useEffect(() => {
    if (cameraMode === lastModeRef.current) return;
    lastModeRef.current = cameraMode;

    const preset = CAMERA_PRESETS[cameraMode];
    if (preset) {
      desiredPosRef.current.set(...preset.position);
      desiredTargetRef.current.set(...preset.target);
      isAnimatingRef.current = true;
    }
  }, [cameraMode]);

  // Handle Zoom In / Zoom Out actions
  useEffect(() => {
    if (!zoomAction || zoomAction.timestamp === lastZoomTimestampRef.current) return;
    lastZoomTimestampRef.current = zoomAction.timestamp;

    const controls = controlsRef.current;
    const currentTarget = controls ? controls.target.clone() : desiredTargetRef.current.clone();
    const offset = camera.position.clone().sub(currentTarget);
    const currentDist = offset.length();

    if (currentDist < 0.001) return;

    const factor = zoomAction.type === 'in' ? 0.76 : 1.32;
    const nextDist = THREE.MathUtils.clamp(currentDist * factor, MIN_DISTANCE, MAX_DISTANCE);

    offset.normalize().multiplyScalar(nextDist);
    desiredPosRef.current.copy(currentTarget).add(offset);
    desiredTargetRef.current.copy(currentTarget);
    isAnimatingRef.current = true;
  }, [zoomAction, camera]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (isAnimatingRef.current) {
      const alpha = 1 - Math.exp(-LERP_SPEED * Math.min(delta, 0.1));
      camera.position.lerp(desiredPosRef.current, alpha);
      controls.target.lerp(desiredTargetRef.current, alpha);

      const posDist = camera.position.distanceTo(desiredPosRef.current);
      const targetDist = controls.target.distanceTo(desiredTargetRef.current);

      if (posDist < 0.35 && targetDist < 0.35) {
        camera.position.copy(desiredPosRef.current);
        controls.target.copy(desiredTargetRef.current);
        isAnimatingRef.current = false;
      }
    }

    controls.update();
  });

  const handleUserInteractionStart = () => {
    isAnimatingRef.current = false;
  };

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.06}
      maxPolarAngle={Math.PI / 2.1}
      minDistance={MIN_DISTANCE}
      maxDistance={MAX_DISTANCE}
      onStart={handleUserInteractionStart}
    />
  );
}
