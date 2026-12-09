import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { GENDERS, OUTFITS } from '../../data/characterConfig.js';
import { updateCharacterPose } from './CharacterAnimations.jsx';
import { useInventoryStore } from '../../store/inventoryStore.js';

/**
 * Articulated 3D human character supporting Male & Female proportions,
 * selectable campus outfits, and smooth procedural skeletal animations.
 */
export default function PlayerCharacter({
  gender = 'male',
  outfitId = 'kl-casual',
  accessory = 'none',
  animStateRef = null,
  previewIdle = false,
}) {
  const idCardEquipped = useInventoryStore((s) => s.idCardEquipped);
  const hasUniversityId = useInventoryStore(
    (s) => Array.isArray(s.items) && s.items.some((item) => item.id === 'university_id')
  );
  const showIdCard = Boolean(idCardEquipped && hasUniversityId);
  const rootRef = useRef();
  const torsoRef = useRef();
  const leftHipRef = useRef();
  const rightHipRef = useRef();
  const leftKneeRef = useRef();
  const rightKneeRef = useRef();
  const leftShoulderRef = useRef();
  const rightShoulderRef = useRef();
  const leftElbowRef = useRef();
  const rightElbowRef = useRef();
  const timeRef = useRef(0);
  const rigRef = useRef({
    root: null,
    torso: null,
    leftHip: null,
    rightHip: null,
    leftKnee: null,
    rightKnee: null,
    leftShoulder: null,
    rightShoulder: null,
    leftElbow: null,
    rightElbow: null,
  });
  const poseStateRef = useRef({
    speed: 0,
    isRunning: false,
    isGrounded: true,
    time: 0,
  });

  const genderCfg = useMemo(
    () => GENDERS.find((g) => g.id === gender) || GENDERS[0],
    [gender]
  );
  const outfit = useMemo(
    () => OUTFITS.find((o) => o.id === outfitId) || OUTFITS[0],
    [outfitId]
  );

  // Share materials across body segments to minimize material/shader overhead
  const materials = useMemo(
    () => ({
      bottom: new THREE.MeshStandardMaterial({ color: outfit.bottomColor, roughness: 0.82 }),
      shoe: new THREE.MeshStandardMaterial({ color: outfit.shoeColor, roughness: 0.65 }),
      top: new THREE.MeshStandardMaterial({ color: outfit.topColor, roughness: 0.75 }),
      accent: new THREE.MeshStandardMaterial({ color: outfit.accentColor, roughness: 0.65 }),
      backpack: new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.85 }),
      skin: new THREE.MeshStandardMaterial({ color: genderCfg.skinTone, roughness: 0.7 }),
      hair: new THREE.MeshStandardMaterial({ color: genderCfg.hairColor, roughness: 0.82 }),
      eye: new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.3 }),
      lanyard: new THREE.MeshStandardMaterial({ color: '#8b1e24', roughness: 0.6 }),
      idCard: new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 }),
      idClip: new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.3, metalness: 0.6 }),
      glassesFrame: new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.35, metalness: 0.45 }),
      glassesLens: new THREE.MeshStandardMaterial({
        color: '#0f172a',
        roughness: 0.1,
        metalness: 0.6,
        transparent: true,
        opacity: 0.42,
      }),
      capCrown: new THREE.MeshStandardMaterial({ color: '#8b1e24', roughness: 0.72 }),
      capVisor: new THREE.MeshStandardMaterial({ color: '#5c1015', roughness: 0.65 }),
      watchStrap: new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.75 }),
      watchDial: new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.25, metalness: 0.7 }),
    }),
    [outfit, genderCfg]
  );

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  const p = genderCfg.proportions;
  const hipY = p.legLength;
  const upperLegH = p.legLength * 0.52;
  const lowerLegH = p.legLength * 0.48;
  const upperArmH = p.armLength * 0.5;
  const lowerArmH = p.armLength * 0.5;
  const hipOffset = p.hipWidth * 0.34;
  const shoulderOffset = p.shoulderWidth * 0.5 + 0.05;

  useFrame((_, delta) => {
    timeRef.current += delta;
    const poseState = poseStateRef.current;
    const anim = animStateRef?.current;
    if (anim) {
      poseState.speed = anim.speed;
      poseState.isRunning = anim.isRunning;
      poseState.isGrounded = anim.isGrounded;
    } else {
      poseState.speed = 0;
      poseState.isRunning = false;
      poseState.isGrounded = true;
    }
    poseState.time = timeRef.current;

    const rig = rigRef.current;
    rig.root = rootRef.current;
    rig.torso = torsoRef.current;
    rig.leftHip = leftHipRef.current;
    rig.rightHip = rightHipRef.current;
    rig.leftKnee = leftKneeRef.current;
    rig.rightKnee = rightKneeRef.current;
    rig.leftShoulder = leftShoulderRef.current;
    rig.rightShoulder = rightShoulderRef.current;
    rig.leftElbow = leftElbowRef.current;
    rig.rightElbow = rightElbowRef.current;

    updateCharacterPose(rig, poseState, delta);
  });

  return (
    <group ref={rootRef} scale={[p.heightScale, p.heightScale, p.heightScale]}>
      {/* Pelvis / Hips */}
      <mesh position={[0, hipY, 0]} material={materials.bottom} castShadow>
        <boxGeometry args={[p.hipWidth, 0.14, p.chestDepth * 0.85]} />
      </mesh>

      {/* Left Leg */}
      <group ref={leftHipRef} position={[-hipOffset, hipY - 0.04, 0]}>
        <mesh position={[0, -upperLegH / 2, 0]} material={materials.bottom} castShadow>
          <capsuleGeometry args={[0.068, upperLegH - 0.12, 6, 10]} />
        </mesh>
        <group ref={leftKneeRef} position={[0, -upperLegH, 0]}>
          <mesh position={[0, -lowerLegH / 2, 0]} material={materials.bottom} castShadow>
            <capsuleGeometry args={[0.056, lowerLegH - 0.1, 6, 10]} />
          </mesh>
          <mesh position={[0, -lowerLegH + 0.04, 0.045]} material={materials.shoe} castShadow>
            <boxGeometry args={[0.11, 0.09, 0.22]} />
          </mesh>
        </group>
      </group>

      {/* Right Leg */}
      <group ref={rightHipRef} position={[hipOffset, hipY - 0.04, 0]}>
        <mesh position={[0, -upperLegH / 2, 0]} material={materials.bottom} castShadow>
          <capsuleGeometry args={[0.068, upperLegH - 0.12, 6, 10]} />
        </mesh>
        <group ref={rightKneeRef} position={[0, -upperLegH, 0]}>
          <mesh position={[0, -lowerLegH / 2, 0]} material={materials.bottom} castShadow>
            <capsuleGeometry args={[0.056, lowerLegH - 0.1, 6, 10]} />
          </mesh>
          <mesh position={[0, -lowerLegH + 0.04, 0.045]} material={materials.shoe} castShadow>
            <boxGeometry args={[0.11, 0.09, 0.22]} />
          </mesh>
        </group>
      </group>

      {/* Upper Body / Torso */}
      <group ref={torsoRef} position={[0, hipY + 0.06, 0]}>
        {/* Waist */}
        <mesh position={[0, p.torsoHeight * 0.24, 0]} material={materials.top} castShadow>
          <boxGeometry args={[p.waistWidth, p.torsoHeight * 0.48, p.chestDepth * 0.85]} />
        </mesh>
        {/* Chest */}
        <mesh position={[0, p.torsoHeight * 0.68, 0]} material={materials.top} castShadow>
          <boxGeometry args={[p.shoulderWidth, p.torsoHeight * 0.52, p.chestDepth]} />
        </mesh>
        {/* Collar / Accent Stripe */}
        <mesh position={[0, p.torsoHeight * 0.94, 0.01]} material={materials.accent} castShadow>
          <boxGeometry args={[p.shoulderWidth * 0.45, 0.06, p.chestDepth * 0.95]} />
        </mesh>

        {/* Visible 3D KL University Lanyard & ID Card Badge when equipped */}
        {showIdCard && (
          <group position={[0, 0, p.chestDepth * 0.5 + 0.008]}>
            {/* Left & Right Lanyard Straps from neck/collar to chest clip */}
            <mesh
              position={[-0.042, p.torsoHeight * 0.85, -0.004]}
              rotation={[0, 0, -0.28]}
              material={materials.lanyard}
              castShadow
            >
              <boxGeometry args={[0.018, 0.17, 0.008]} />
            </mesh>
            <mesh
              position={[0.042, p.torsoHeight * 0.85, -0.004]}
              rotation={[0, 0, 0.28]}
              material={materials.lanyard}
              castShadow
            >
              <boxGeometry args={[0.018, 0.17, 0.008]} />
            </mesh>
            {/* Metallic Clip */}
            <mesh position={[0, p.torsoHeight * 0.75, 0.002]} material={materials.idClip}>
              <boxGeometry args={[0.022, 0.022, 0.012]} />
            </mesh>
            {/* ID Card Body */}
            <mesh position={[0, p.torsoHeight * 0.675, 0.005]} material={materials.idCard} castShadow>
              <boxGeometry args={[0.075, 0.105, 0.008]} />
            </mesh>
            {/* KL Maroon Header Strip on ID Card */}
            <mesh position={[0, p.torsoHeight * 0.715, 0.01]} material={materials.lanyard}>
              <boxGeometry args={[0.072, 0.022, 0.003]} />
            </mesh>
            {/* Student Photo Accent on ID Card */}
            <mesh position={[-0.015, p.torsoHeight * 0.67, 0.01]} material={materials.top}>
              <boxGeometry args={[0.024, 0.03, 0.003]} />
            </mesh>
          </group>
        )}

        {/* Campus Backpack */}
        <mesh position={[0, p.torsoHeight * 0.55, -p.chestDepth * 0.72]} material={materials.backpack} castShadow>
          <boxGeometry args={[p.waistWidth * 0.88, p.torsoHeight * 0.66, 0.15]} />
        </mesh>

        {/* Neck & Head */}
        <mesh position={[0, p.torsoHeight + 0.05, 0]} material={materials.skin} castShadow>
          <cylinderGeometry args={[0.052, 0.06, 0.12, 10]} />
        </mesh>
        <group position={[0, p.torsoHeight + 0.22, 0]}>
          <mesh material={materials.skin} castShadow>
            <sphereGeometry args={[p.headRadius, 18, 16]} />
          </mesh>
          {/* Eyes */}
          <mesh position={[-0.045, 0.02, p.headRadius - 0.015]} material={materials.eye}>
            <sphereGeometry args={[0.014, 8, 8]} />
          </mesh>
          <mesh position={[0.045, 0.02, p.headRadius - 0.015]} material={materials.eye}>
            <sphereGeometry args={[0.014, 8, 8]} />
          </mesh>

          {/* Gender-Distinct Hair */}
          {gender === 'male' ? (
            <group>
              <mesh position={[0, 0.05, -0.015]} material={materials.hair} castShadow>
                <sphereGeometry args={[p.headRadius * 1.04, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
              </mesh>
              <mesh position={[0, 0.11, 0.04]} material={materials.hair} castShadow>
                <boxGeometry args={[0.14, 0.045, 0.1]} />
              </mesh>
            </group>
          ) : (
            <group>
              <mesh position={[0, 0.04, -0.02]} material={materials.hair} castShadow>
                <sphereGeometry args={[p.headRadius * 1.07, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.65]} />
              </mesh>
              {/* Layered back hair / ponytail */}
              <mesh position={[0, -0.04, -p.headRadius * 0.85]} rotation={[0.18, 0, 0]} material={materials.hair} castShadow>
                <capsuleGeometry args={[0.06, 0.22, 6, 10]} />
              </mesh>
            </group>
          )}

          {/* Accessory: Glasses */}
          {accessory === 'glasses' && (
            <group position={[0, 0.02, p.headRadius + 0.004]}>
              {/* Left & Right Frames */}
              <mesh position={[-0.043, 0, 0]} material={materials.glassesFrame}>
                <boxGeometry args={[0.056, 0.036, 0.008]} />
              </mesh>
              <mesh position={[0.043, 0, 0]} material={materials.glassesFrame}>
                <boxGeometry args={[0.056, 0.036, 0.008]} />
              </mesh>
              {/* Lenses */}
              <mesh position={[-0.043, 0, 0.003]} material={materials.glassesLens}>
                <boxGeometry args={[0.046, 0.026, 0.004]} />
              </mesh>
              <mesh position={[0.043, 0, 0.003]} material={materials.glassesLens}>
                <boxGeometry args={[0.046, 0.026, 0.004]} />
              </mesh>
              {/* Bridge */}
              <mesh position={[0, 0.004, 0]} material={materials.glassesFrame}>
                <boxGeometry args={[0.03, 0.008, 0.008]} />
              </mesh>
              {/* Temple Arms */}
              <mesh position={[-0.072, 0.003, -0.065]} material={materials.glassesFrame}>
                <boxGeometry args={[0.007, 0.008, 0.13]} />
              </mesh>
              <mesh position={[0.072, 0.003, -0.065]} material={materials.glassesFrame}>
                <boxGeometry args={[0.007, 0.008, 0.13]} />
              </mesh>
            </group>
          )}

          {/* Accessory: Cap */}
          {accessory === 'cap' && (
            <group position={[0, 0.045, 0]}>
              {/* Cap Dome */}
              <mesh material={materials.capCrown} castShadow>
                <sphereGeometry args={[p.headRadius * 1.1, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
              </mesh>
              {/* Top Button */}
              <mesh position={[0, p.headRadius * 1.1, 0]} material={materials.capVisor}>
                <sphereGeometry args={[0.015, 8, 8]} />
              </mesh>
              {/* Front Visor */}
              <mesh
                position={[0, 0.012, p.headRadius * 0.92]}
                rotation={[0.14, 0, 0]}
                material={materials.capVisor}
                castShadow
              >
                <boxGeometry args={[0.18, 0.02, 0.13]} />
              </mesh>
            </group>
          )}
        </group>

        {/* Left Arm */}
        <group ref={leftShoulderRef} position={[-shoulderOffset, p.torsoHeight * 0.86, 0]}>
          <mesh position={[0, -upperArmH / 2, 0]} material={materials.top} castShadow>
            <capsuleGeometry args={[0.048, upperArmH - 0.08, 6, 8]} />
          </mesh>
          <group ref={leftElbowRef} position={[0, -upperArmH, 0]}>
            <mesh position={[0, -lowerArmH / 2, 0]} material={materials.skin} castShadow>
              <capsuleGeometry args={[0.04, lowerArmH - 0.08, 6, 8]} />
            </mesh>
            <mesh position={[0, -lowerArmH - 0.02, 0]} material={materials.skin} castShadow>
              <sphereGeometry args={[0.044, 8, 8]} />
            </mesh>
            {/* Accessory: Watch on left wrist */}
            {accessory === 'watch' && (
              <group position={[0, -lowerArmH + 0.055, 0]}>
                <mesh material={materials.watchStrap}>
                  <cylinderGeometry args={[0.045, 0.045, 0.032, 12]} />
                </mesh>
                <mesh position={[-0.038, 0, 0.01]} material={materials.watchDial}>
                  <boxGeometry args={[0.016, 0.036, 0.028]} />
                </mesh>
              </group>
            )}
          </group>
        </group>

        {/* Right Arm */}
        <group ref={rightShoulderRef} position={[shoulderOffset, p.torsoHeight * 0.86, 0]}>
          <mesh position={[0, -upperArmH / 2, 0]} material={materials.top} castShadow>
            <capsuleGeometry args={[0.048, upperArmH - 0.08, 6, 8]} />
          </mesh>
          <group ref={rightElbowRef} position={[0, -upperArmH, 0]}>
            <mesh position={[0, -lowerArmH / 2, 0]} material={materials.skin} castShadow>
              <capsuleGeometry args={[0.04, lowerArmH - 0.08, 6, 8]} />
            </mesh>
            <mesh position={[0, -lowerArmH - 0.02, 0]} material={materials.skin} castShadow>
              <sphereGeometry args={[0.044, 8, 8]} />
            </mesh>
            {/* Accessory: Watch on left wrist */}
            {accessory === 'watch' && (
              <group position={[0, -lowerArmH + 0.055, 0]}>
                <mesh material={materials.watchStrap}>
                  <cylinderGeometry args={[0.045, 0.045, 0.032, 12]} />
                </mesh>
                <mesh position={[-0.038, 0, 0.01]} material={materials.watchDial}>
                  <boxGeometry args={[0.016, 0.036, 0.028]} />
                </mesh>
              </group>
            )}
          </group>
        </group>
      </group>
    </group>
  );
}
