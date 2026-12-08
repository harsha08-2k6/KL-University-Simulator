import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { GENDERS } from '../../data/characterConfig.js';
import { updateCharacterPose } from '../Character/CharacterAnimations.jsx';
import { LIVE_NPC_POSITIONS } from '../../data/campusNPCs.js';

/**
 * Procedural articulated human student/staff/security NPC sharing the exact
 * same scale and proportions as PlayerCharacter.
 */
export default function StudentNPC({
  id,
  gender = 'male',
  topColor = '#2563eb',
  bottomColor = '#1e293b',
  shoeColor = '#f1f5f9',
  skinTone,
  hairColor,
  hasBackpack = false,
  prop = null, // 'bat' | 'racket' | 'tray' | null
  initialPosition = [0, 0, 0],
  initialRotation = 0,
  onTick = null,
}) {
  const groupRef = useRef();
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

  const genderCfg = useMemo(
    () => GENDERS.find((g) => g.id === gender) || GENDERS[0],
    [gender]
  );

  const resolvedSkinTone = skinTone || genderCfg.skinTone;
  const resolvedHairColor = hairColor || genderCfg.hairColor;

  const p = genderCfg.proportions;
  const hipY = p.legLength;
  const upperLegH = p.legLength * 0.52;
  const lowerLegH = p.legLength * 0.48;
  const upperArmH = p.armLength * 0.5;
  const lowerArmH = p.armLength * 0.5;
  const hipOffset = p.hipWidth * 0.34;
  const shoulderOffset = p.shoulderWidth * 0.5 + 0.05;

  useEffect(() => {
    return () => {
      if (id) LIVE_NPC_POSITIONS.delete(id);
    };
  }, [id]);

  useFrame(({ clock }, delta) => {
    if (!groupRef.current) return;

    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    let mode = 'idle';
    let phase = t;
    if (onTick) {
      const res = onTick(groupRef.current, t, dt);
      if (res && res.mode) mode = res.mode;
      if (res && typeof res.phase === 'number') phase = res.phase;
    }

    if (id) {
      LIVE_NPC_POSITIONS.set(id, {
        x: groupRef.current.position.x,
        z: groupRef.current.position.z,
      });
    }

    const rig = {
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
    };

    if (!rig.root) return;

    if (mode === 'walk' || mode === 'run' || mode === 'jump' || mode === 'idle') {
      const state = {
        speed: mode === 'run' ? 10 : mode === 'walk' ? 5 : 0,
        isRunning: mode === 'run',
        isGrounded: mode !== 'jump',
        time: phase,
      };
      updateCharacterPose(rig, state, dt);

      // Keep tray held forward when walking with a tray
      if (prop === 'tray' && rig.leftShoulder && rig.rightShoulder && rig.leftElbow && rig.rightElbow) {
        rig.leftShoulder.rotation.x = -0.55;
        rig.rightShoulder.rotation.x = -0.55;
        rig.leftElbow.rotation.x = -0.95;
        rig.rightElbow.rotation.x = -0.95;
      }
      return;
    }

    // Specialized NPC activity poses
    const blend = Math.min(1, dt * 10);
    let targetRootY = 0;
    let targetTorsoLean = 0;
    let targetTorsoTwist = 0;
    let targetLeftHip = 0;
    let targetRightHip = 0;
    let targetLeftKnee = 0;
    let targetRightKnee = 0;
    let targetLeftShoulder = 0.04;
    let targetRightShoulder = -0.04;
    let targetLeftElbow = -0.14;
    let targetRightElbow = -0.14;

    if (mode === 'sit' || mode === 'eat') {
      targetRootY = -0.34;
      targetLeftHip = -1.45;
      targetRightHip = -1.45;
      targetLeftKnee = 1.45;
      targetRightKnee = 1.45;
      if (mode === 'eat') {
        const bite = Math.max(0, Math.sin(phase * 2.2));
        targetTorsoLean = 0.08 + bite * 0.05;
        targetLeftShoulder = -0.55;
        targetLeftElbow = -0.95;
        targetRightShoulder = -0.65 - bite * 0.35;
        targetRightElbow = -1.1 - bite * 0.45;
      } else {
        targetTorsoLean = 0.05;
        targetLeftShoulder = -0.35;
        targetRightShoulder = -0.35;
        targetLeftElbow = -0.65;
        targetRightElbow = -0.65;
      }
    } else if (mode === 'talk') {
      const gesture = Math.sin(phase * 3.1);
      targetTorsoTwist = Math.sin(phase * 1.4) * 0.08;
      targetLeftShoulder = -0.35 + gesture * 0.25;
      targetRightShoulder = -0.3 - gesture * 0.25;
      targetLeftElbow = -0.85 + gesture * 0.2;
      targetRightElbow = -0.85 - gesture * 0.2;
    } else if (mode === 'phone') {
      targetTorsoLean = 0.08;
      targetRightShoulder = -0.75;
      targetRightElbow = -1.35;
      targetLeftShoulder = 0.05;
      targetLeftElbow = -0.2;
    } else if (mode === 'serve') {
      const reach = Math.sin(phase * 2.0) * 0.2;
      targetLeftShoulder = -0.45 + reach;
      targetRightShoulder = -0.45 - reach;
      targetLeftElbow = -0.8;
      targetRightElbow = -0.8;
    } else if (mode === 'swing') {
      const swing = Math.sin(phase * 6.5);
      targetTorsoTwist = swing * 0.4;
      targetTorsoLean = 0.14;
      targetRightShoulder = -1.2 + swing * 0.8;
      targetRightElbow = -0.45;
      targetLeftShoulder = -0.4;
      targetLeftElbow = -0.5;
    }

    rig.root.position.y = THREE.MathUtils.lerp(rig.root.position.y, targetRootY, blend);
    if (rig.torso) {
      rig.torso.rotation.x = THREE.MathUtils.lerp(rig.torso.rotation.x, targetTorsoLean, blend);
      rig.torso.rotation.y = THREE.MathUtils.lerp(rig.torso.rotation.y, targetTorsoTwist, blend);
    }
    if (rig.leftHip) rig.leftHip.rotation.x = THREE.MathUtils.lerp(rig.leftHip.rotation.x, targetLeftHip, blend);
    if (rig.rightHip) rig.rightHip.rotation.x = THREE.MathUtils.lerp(rig.rightHip.rotation.x, targetRightHip, blend);
    if (rig.leftKnee) rig.leftKnee.rotation.x = THREE.MathUtils.lerp(rig.leftKnee.rotation.x, targetLeftKnee, blend);
    if (rig.rightKnee) rig.rightKnee.rotation.x = THREE.MathUtils.lerp(rig.rightKnee.rotation.x, targetRightKnee, blend);
    if (rig.leftShoulder) rig.leftShoulder.rotation.x = THREE.MathUtils.lerp(rig.leftShoulder.rotation.x, targetLeftShoulder, blend);
    if (rig.rightShoulder) rig.rightShoulder.rotation.x = THREE.MathUtils.lerp(rig.rightShoulder.rotation.x, targetRightShoulder, blend);
    if (rig.leftElbow) rig.leftElbow.rotation.x = THREE.MathUtils.lerp(rig.leftElbow.rotation.x, targetLeftElbow, blend);
    if (rig.rightElbow) rig.rightElbow.rotation.x = THREE.MathUtils.lerp(rig.rightElbow.rotation.x, targetRightElbow, blend);
  });

  return (
    <group
      ref={groupRef}
      position={initialPosition}
      rotation={[0, initialRotation, 0]}
    >
      <group ref={rootRef} scale={[p.heightScale, p.heightScale, p.heightScale]}>
        {/* Pelvis / Hips */}
        <mesh position={[0, hipY, 0]}>
          <boxGeometry args={[p.hipWidth, 0.14, p.chestDepth * 0.85]} />
          <meshStandardMaterial color={bottomColor} roughness={0.8} />
        </mesh>

        {/* Left Leg */}
        <group ref={leftHipRef} position={[-hipOffset, hipY - 0.04, 0]}>
          <mesh position={[0, -upperLegH / 2, 0]}>
            <capsuleGeometry args={[0.068, upperLegH - 0.12, 6, 10]} />
            <meshStandardMaterial color={bottomColor} roughness={0.82} />
          </mesh>
          <group ref={leftKneeRef} position={[0, -upperLegH, 0]}>
            <mesh position={[0, -lowerLegH / 2, 0]}>
              <capsuleGeometry args={[0.056, lowerLegH - 0.1, 6, 10]} />
              <meshStandardMaterial color={bottomColor} roughness={0.82} />
            </mesh>
            <mesh position={[0, -lowerLegH + 0.04, 0.045]}>
              <boxGeometry args={[0.11, 0.09, 0.22]} />
              <meshStandardMaterial color={shoeColor} roughness={0.65} />
            </mesh>
          </group>
        </group>

        {/* Right Leg */}
        <group ref={rightHipRef} position={[hipOffset, hipY - 0.04, 0]}>
          <mesh position={[0, -upperLegH / 2, 0]}>
            <capsuleGeometry args={[0.068, upperLegH - 0.12, 6, 10]} />
            <meshStandardMaterial color={bottomColor} roughness={0.82} />
          </mesh>
          <group ref={rightKneeRef} position={[0, -upperLegH, 0]}>
            <mesh position={[0, -lowerLegH / 2, 0]}>
              <capsuleGeometry args={[0.056, lowerLegH - 0.1, 6, 10]} />
              <meshStandardMaterial color={bottomColor} roughness={0.82} />
            </mesh>
            <mesh position={[0, -lowerLegH + 0.04, 0.045]}>
              <boxGeometry args={[0.11, 0.09, 0.22]} />
              <meshStandardMaterial color={shoeColor} roughness={0.65} />
            </mesh>
          </group>
        </group>

        {/* Upper Body / Torso */}
        <group ref={torsoRef} position={[0, hipY + 0.06, 0]}>
          {/* Waist */}
          <mesh position={[0, p.torsoHeight * 0.24, 0]}>
            <boxGeometry args={[p.waistWidth, p.torsoHeight * 0.48, p.chestDepth * 0.85]} />
            <meshStandardMaterial color={topColor} roughness={0.76} />
          </mesh>
          {/* Chest */}
          <mesh position={[0, p.torsoHeight * 0.68, 0]}>
            <boxGeometry args={[p.shoulderWidth, p.torsoHeight * 0.52, p.chestDepth]} />
            <meshStandardMaterial color={topColor} roughness={0.75} />
          </mesh>

          {/* Optional Backpack */}
          {hasBackpack && (
            <mesh position={[0, p.torsoHeight * 0.55, -p.chestDepth * 0.72]}>
              <boxGeometry args={[p.waistWidth * 0.88, p.torsoHeight * 0.66, 0.15]} />
              <meshStandardMaterial color="#1e293b" roughness={0.85} />
            </mesh>
          )}

          {/* Neck & Head */}
          <mesh position={[0, p.torsoHeight + 0.05, 0]}>
            <cylinderGeometry args={[0.052, 0.06, 0.12, 10]} />
            <meshStandardMaterial color={resolvedSkinTone} roughness={0.7} />
          </mesh>
          <group position={[0, p.torsoHeight + 0.22, 0]}>
            <mesh>
              <sphereGeometry args={[p.headRadius, 14, 12]} />
              <meshStandardMaterial color={resolvedSkinTone} roughness={0.68} />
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
                <mesh position={[0, 0.05, -0.015]}>
                  <sphereGeometry args={[p.headRadius * 1.04, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
                  <meshStandardMaterial color={resolvedHairColor} roughness={0.85} />
                </mesh>
                <mesh position={[0, 0.11, 0.04]}>
                  <boxGeometry args={[0.14, 0.045, 0.1]} />
                  <meshStandardMaterial color={resolvedHairColor} roughness={0.85} />
                </mesh>
              </group>
            ) : (
              <group>
                <mesh position={[0, 0.04, -0.02]}>
                  <sphereGeometry args={[p.headRadius * 1.07, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.65]} />
                  <meshStandardMaterial color={resolvedHairColor} roughness={0.8} />
                </mesh>
                <mesh position={[0, -0.04, -p.headRadius * 0.85]} rotation={[0.18, 0, 0]}>
                  <capsuleGeometry args={[0.06, 0.22, 6, 10]} />
                  <meshStandardMaterial color={resolvedHairColor} roughness={0.8} />
                </mesh>
              </group>
            )}
          </group>

          {/* Left Arm */}
          <group ref={leftShoulderRef} position={[-shoulderOffset, p.torsoHeight * 0.86, 0]}>
            <mesh position={[0, -upperArmH / 2, 0]}>
              <capsuleGeometry args={[0.048, upperArmH - 0.08, 6, 8]} />
              <meshStandardMaterial color={topColor} roughness={0.75} />
            </mesh>
            <group ref={leftElbowRef} position={[0, -upperArmH, 0]}>
              <mesh position={[0, -lowerArmH / 2, 0]}>
                <capsuleGeometry args={[0.04, lowerArmH - 0.08, 6, 8]} />
                <meshStandardMaterial color={resolvedSkinTone} roughness={0.7} />
              </mesh>
              <mesh position={[0, -lowerArmH - 0.02, 0]}>
                <sphereGeometry args={[0.044, 8, 8]} />
                <meshStandardMaterial color={resolvedSkinTone} roughness={0.7} />
              </mesh>
            </group>
          </group>

          {/* Right Arm + Optional Prop */}
          <group ref={rightShoulderRef} position={[shoulderOffset, p.torsoHeight * 0.86, 0]}>
            <mesh position={[0, -upperArmH / 2, 0]}>
              <capsuleGeometry args={[0.048, upperArmH - 0.08, 6, 8]} />
              <meshStandardMaterial color={topColor} roughness={0.75} />
            </mesh>
            <group ref={rightElbowRef} position={[0, -upperArmH, 0]}>
              <mesh position={[0, -lowerArmH / 2, 0]}>
                <capsuleGeometry args={[0.04, lowerArmH - 0.08, 6, 8]} />
                <meshStandardMaterial color={resolvedSkinTone} roughness={0.7} />
              </mesh>
              <mesh position={[0, -lowerArmH - 0.02, 0]}>
                <sphereGeometry args={[0.044, 8, 8]} />
                <meshStandardMaterial color={resolvedSkinTone} roughness={0.7} />
              </mesh>

              {/* Optional Hand Props */}
              {prop === 'bat' && (
                <group position={[0, -lowerArmH - 0.04, 0.1]} rotation={[Math.PI / 3, 0, 0]}>
                  <mesh position={[0, 0.15, 0]}>
                    <cylinderGeometry args={[0.018, 0.018, 0.24, 8]} />
                    <meshStandardMaterial color="#1f2937" roughness={0.7} />
                  </mesh>
                  <mesh position={[0, 0.52, 0]}>
                    <boxGeometry args={[0.09, 0.56, 0.035]} />
                    <meshStandardMaterial color="#d97706" roughness={0.6} />
                  </mesh>
                </group>
              )}
              {prop === 'racket' && (
                <group position={[0, -lowerArmH - 0.04, 0.1]} rotation={[Math.PI / 3, 0, 0]}>
                  <mesh position={[0, 0.16, 0]}>
                    <cylinderGeometry args={[0.014, 0.014, 0.32, 8]} />
                    <meshStandardMaterial color="#0f172a" roughness={0.6} />
                  </mesh>
                  <mesh position={[0, 0.44, 0]}>
                    <torusGeometry args={[0.12, 0.012, 6, 16]} />
                    <meshStandardMaterial color="#ef4444" roughness={0.5} />
                  </mesh>
                </group>
              )}
              {prop === 'tray' && (
                <group position={[-shoulderOffset * 0.65, -lowerArmH - 0.02, 0.18]}>
                  <mesh>
                    <boxGeometry args={[0.42, 0.03, 0.3]} />
                    <meshStandardMaterial color="#cbd5e1" roughness={0.45} />
                  </mesh>
                  <mesh position={[-0.08, 0.03, 0]}>
                    <cylinderGeometry args={[0.08, 0.06, 0.025, 10]} />
                    <meshStandardMaterial color="#f8fafc" />
                  </mesh>
                  <mesh position={[0.1, 0.05, -0.04]}>
                    <cylinderGeometry args={[0.032, 0.026, 0.08, 8]} />
                    <meshStandardMaterial color="#dc2626" />
                  </mesh>
                </group>
              )}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
