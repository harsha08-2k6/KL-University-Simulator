import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { GENDERS, OUTFITS } from '../../data/characterConfig.js';
import { updateCharacterPose } from './CharacterAnimations.jsx';

/**
 * Articulated 3D human character supporting Male & Female proportions,
 * selectable campus outfits, and smooth procedural skeletal animations.
 */
export default function PlayerCharacter({
  gender = 'male',
  outfitId = 'kl-casual',
  animStateRef = null,
  previewIdle = false,
}) {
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

  const genderCfg = useMemo(
    () => GENDERS.find((g) => g.id === gender) || GENDERS[0],
    [gender]
  );
  const outfit = useMemo(
    () => OUTFITS.find((o) => o.id === outfitId) || OUTFITS[0],
    [outfitId]
  );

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
    const state = animStateRef?.current
      ? { ...animStateRef.current, time: timeRef.current }
      : {
          speed: previewIdle ? 0 : 0,
          isRunning: false,
          isGrounded: true,
          time: timeRef.current,
        };

    updateCharacterPose(
      {
        root: rootRef.current,
        torso: torsoRef.current,
        leftHip: leftHipRef.current,
        rightHip: rightHipRef.current,
        leftKnee: leftKneeRef.current,
        rightKnee: rightKneeRef.current,
        leftShoulder: leftShoulderRef.current,
        rightShoulder: rightShoulderRef.current,
        leftElbow: leftElbowRef.current,
        rightElbow: rightElbowRef.current,
      },
      state,
      delta
    );
  });

  return (
    <group ref={rootRef} scale={[p.heightScale, p.heightScale, p.heightScale]}>
      {/* Pelvis / Hips */}
      <mesh position={[0, hipY, 0]} castShadow>
        <boxGeometry args={[p.hipWidth, 0.14, p.chestDepth * 0.85]} />
        <meshStandardMaterial color={outfit.bottomColor} roughness={0.8} />
      </mesh>

      {/* Left Leg */}
      <group ref={leftHipRef} position={[-hipOffset, hipY - 0.04, 0]}>
        <mesh position={[0, -upperLegH / 2, 0]} castShadow>
          <capsuleGeometry args={[0.068, upperLegH - 0.12, 6, 10]} />
          <meshStandardMaterial color={outfit.bottomColor} roughness={0.82} />
        </mesh>
        <group ref={leftKneeRef} position={[0, -upperLegH, 0]}>
          <mesh position={[0, -lowerLegH / 2, 0]} castShadow>
            <capsuleGeometry args={[0.056, lowerLegH - 0.1, 6, 10]} />
            <meshStandardMaterial color={outfit.bottomColor} roughness={0.82} />
          </mesh>
          <mesh position={[0, -lowerLegH + 0.04, 0.045]} castShadow>
            <boxGeometry args={[0.11, 0.09, 0.22]} />
            <meshStandardMaterial color={outfit.shoeColor} roughness={0.65} />
          </mesh>
        </group>
      </group>

      {/* Right Leg */}
      <group ref={rightHipRef} position={[hipOffset, hipY - 0.04, 0]}>
        <mesh position={[0, -upperLegH / 2, 0]} castShadow>
          <capsuleGeometry args={[0.068, upperLegH - 0.12, 6, 10]} />
          <meshStandardMaterial color={outfit.bottomColor} roughness={0.82} />
        </mesh>
        <group ref={rightKneeRef} position={[0, -upperLegH, 0]}>
          <mesh position={[0, -lowerLegH / 2, 0]} castShadow>
            <capsuleGeometry args={[0.056, lowerLegH - 0.1, 6, 10]} />
            <meshStandardMaterial color={outfit.bottomColor} roughness={0.82} />
          </mesh>
          <mesh position={[0, -lowerLegH + 0.04, 0.045]} castShadow>
            <boxGeometry args={[0.11, 0.09, 0.22]} />
            <meshStandardMaterial color={outfit.shoeColor} roughness={0.65} />
          </mesh>
        </group>
      </group>

      {/* Upper Body / Torso */}
      <group ref={torsoRef} position={[0, hipY + 0.06, 0]}>
        {/* Waist */}
        <mesh position={[0, p.torsoHeight * 0.24, 0]} castShadow>
          <boxGeometry args={[p.waistWidth, p.torsoHeight * 0.48, p.chestDepth * 0.85]} />
          <meshStandardMaterial color={outfit.topColor} roughness={0.76} />
        </mesh>
        {/* Chest */}
        <mesh position={[0, p.torsoHeight * 0.68, 0]} castShadow>
          <boxGeometry args={[p.shoulderWidth, p.torsoHeight * 0.52, p.chestDepth]} />
          <meshStandardMaterial color={outfit.topColor} roughness={0.75} />
        </mesh>
        {/* Collar / Accent Stripe */}
        <mesh position={[0, p.torsoHeight * 0.94, 0.01]} castShadow>
          <boxGeometry args={[p.shoulderWidth * 0.45, 0.06, p.chestDepth * 0.95]} />
          <meshStandardMaterial color={outfit.accentColor} roughness={0.65} />
        </mesh>

        {/* Campus Backpack */}
        <mesh position={[0, p.torsoHeight * 0.55, -p.chestDepth * 0.72]} castShadow>
          <boxGeometry args={[p.waistWidth * 0.88, p.torsoHeight * 0.66, 0.15]} />
          <meshStandardMaterial color="#1e293b" roughness={0.85} />
        </mesh>

        {/* Neck & Head */}
        <mesh position={[0, p.torsoHeight + 0.05, 0]} castShadow>
          <cylinderGeometry args={[0.052, 0.06, 0.12, 10]} />
          <meshStandardMaterial color={genderCfg.skinTone} roughness={0.7} />
        </mesh>
        <group position={[0, p.torsoHeight + 0.22, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[p.headRadius, 18, 16]} />
            <meshStandardMaterial color={genderCfg.skinTone} roughness={0.68} />
          </mesh>
          {/* Eyes */}
          <mesh position={[-0.045, 0.02, p.headRadius - 0.015]}>
            <sphereGeometry args={[0.014, 8, 8]} />
            <meshStandardMaterial color="#111827" roughness={0.3} />
          </mesh>
          <mesh position={[0.045, 0.02, p.headRadius - 0.015]}>
            <sphereGeometry args={[0.014, 8, 8]} />
            <meshStandardMaterial color="#111827" roughness={0.3} />
          </mesh>

          {/* Gender-Distinct Hair */}
          {gender === 'male' ? (
            <group>
              <mesh position={[0, 0.05, -0.015]} castShadow>
                <sphereGeometry args={[p.headRadius * 1.04, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
                <meshStandardMaterial color={genderCfg.hairColor} roughness={0.85} />
              </mesh>
              <mesh position={[0, 0.11, 0.04]} castShadow>
                <boxGeometry args={[0.14, 0.045, 0.1]} />
                <meshStandardMaterial color={genderCfg.hairColor} roughness={0.85} />
              </mesh>
            </group>
          ) : (
            <group>
              <mesh position={[0, 0.04, -0.02]} castShadow>
                <sphereGeometry args={[p.headRadius * 1.07, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.65]} />
                <meshStandardMaterial color={genderCfg.hairColor} roughness={0.8} />
              </mesh>
              {/* Layered back hair / ponytail */}
              <mesh position={[0, -0.04, -p.headRadius * 0.85]} rotation={[0.18, 0, 0]} castShadow>
                <capsuleGeometry args={[0.06, 0.22, 6, 10]} />
                <meshStandardMaterial color={genderCfg.hairColor} roughness={0.8} />
              </mesh>
            </group>
          )}
        </group>

        {/* Left Arm */}
        <group ref={leftShoulderRef} position={[-shoulderOffset, p.torsoHeight * 0.86, 0]}>
          <mesh position={[0, -upperArmH / 2, 0]} castShadow>
            <capsuleGeometry args={[0.048, upperArmH - 0.08, 6, 8]} />
            <meshStandardMaterial color={outfit.topColor} roughness={0.75} />
          </mesh>
          <group ref={leftElbowRef} position={[0, -upperArmH, 0]}>
            <mesh position={[0, -lowerArmH / 2, 0]} castShadow>
              <capsuleGeometry args={[0.04, lowerArmH - 0.08, 6, 8]} />
              <meshStandardMaterial color={genderCfg.skinTone} roughness={0.7} />
            </mesh>
            <mesh position={[0, -lowerArmH - 0.02, 0]} castShadow>
              <sphereGeometry args={[0.044, 8, 8]} />
              <meshStandardMaterial color={genderCfg.skinTone} roughness={0.7} />
            </mesh>
          </group>
        </group>

        {/* Right Arm */}
        <group ref={rightShoulderRef} position={[shoulderOffset, p.torsoHeight * 0.86, 0]}>
          <mesh position={[0, -upperArmH / 2, 0]} castShadow>
            <capsuleGeometry args={[0.048, upperArmH - 0.08, 6, 8]} />
            <meshStandardMaterial color={outfit.topColor} roughness={0.75} />
          </mesh>
          <group ref={rightElbowRef} position={[0, -upperArmH, 0]}>
            <mesh position={[0, -lowerArmH / 2, 0]} castShadow>
              <capsuleGeometry args={[0.04, lowerArmH - 0.08, 6, 8]} />
              <meshStandardMaterial color={genderCfg.skinTone} roughness={0.7} />
            </mesh>
            <mesh position={[0, -lowerArmH - 0.02, 0]} castShadow>
              <sphereGeometry args={[0.044, 8, 8]} />
              <meshStandardMaterial color={genderCfg.skinTone} roughness={0.7} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
