import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { GENDERS } from '../../data/characterConfig.js';
import { updateCharacterPose } from '../Character/CharacterAnimations.jsx';
import { LIVE_NPC_POSITIONS } from '../../data/campusNPCs.js';

// Reusable scratch vectors (zero per-frame allocations)
const _npcWorldPos = new THREE.Vector3();

// Distance-squared thresholds for LOD & culling
const NEAR_DIST_SQ = 35 * 35;
const MID_DIST_SQ = 90 * 90;
const CULL_DIST_SQ = 170 * 170;

// Shared material cache keyed by color + roughness
const materialCache = new Map();
function getSharedMaterial(color, roughness = 0.75) {
  const key = `${color}|${roughness}`;
  let mat = materialCache.get(key);
  if (!mat) {
    mat = new THREE.MeshStandardMaterial({ color, roughness });
    materialCache.set(key, mat);
  }
  return mat;
}

// Shared geometries per gender + common parts
const genderGeoCache = new Map();
function getGenderGeometries(genderCfg) {
  let geos = genderGeoCache.get(genderCfg.id);
  if (geos) return geos;

  const p = genderCfg.proportions;
  const upperLegH = p.legLength * 0.52;
  const lowerLegH = p.legLength * 0.48;
  const upperArmH = p.armLength * 0.5;
  const lowerArmH = p.armLength * 0.5;

  geos = {
    pelvis: new THREE.BoxGeometry(p.hipWidth, 0.14, p.chestDepth * 0.85),
    upperLeg: new THREE.CapsuleGeometry(0.068, upperLegH - 0.12, 4, 8),
    lowerLeg: new THREE.CapsuleGeometry(0.056, lowerLegH - 0.1, 4, 8),
    shoe: new THREE.BoxGeometry(0.11, 0.09, 0.22),
    waist: new THREE.BoxGeometry(p.waistWidth, p.torsoHeight * 0.48, p.chestDepth * 0.85),
    chest: new THREE.BoxGeometry(p.shoulderWidth, p.torsoHeight * 0.52, p.chestDepth),
    backpack: new THREE.BoxGeometry(p.waistWidth * 0.88, p.torsoHeight * 0.66, 0.15),
    neck: new THREE.CylinderGeometry(0.052, 0.06, 0.12, 8),
    head: new THREE.SphereGeometry(p.headRadius, 12, 10),
    maleHairCap: new THREE.SphereGeometry(p.headRadius * 1.04, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58),
    maleHairTop: new THREE.BoxGeometry(0.14, 0.045, 0.1),
    femaleHairCap: new THREE.SphereGeometry(p.headRadius * 1.07, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.65),
    femalePonytail: new THREE.CapsuleGeometry(0.06, 0.22, 4, 8),
    upperArm: new THREE.CapsuleGeometry(0.048, upperArmH - 0.08, 4, 6),
    lowerArm: new THREE.CapsuleGeometry(0.04, lowerArmH - 0.08, 4, 6),
  };

  genderGeoCache.set(genderCfg.id, geos);
  return geos;
}

const SHARED_GEOS = {
  eye: new THREE.SphereGeometry(0.014, 6, 6),
  batHandle: new THREE.CylinderGeometry(0.018, 0.018, 0.24, 6),
  batBlade: new THREE.BoxGeometry(0.09, 0.56, 0.035),
  racketHandle: new THREE.CylinderGeometry(0.014, 0.014, 0.32, 6),
  racketHead: new THREE.TorusGeometry(0.12, 0.012, 6, 12),
  trayBase: new THREE.BoxGeometry(0.42, 0.03, 0.3),
  trayPlate: new THREE.CylinderGeometry(0.08, 0.06, 0.025, 8),
  trayCup: new THREE.CylinderGeometry(0.032, 0.026, 0.08, 6),
};

/**
 * Procedural articulated human student/staff/security NPC sharing the exact
 * same scale and proportions as PlayerCharacter, with shared geometries/materials
 * and distance-based LOD/culling.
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
  const accumRef = useRef(0);

  const genderCfg = useMemo(
    () => GENDERS.find((g) => g.id === gender) || GENDERS[0],
    [gender]
  );

  const geos = useMemo(() => getGenderGeometries(genderCfg), [genderCfg]);

  const mats = useMemo(() => {
    const resolvedSkin = skinTone || genderCfg.skinTone;
    const resolvedHair = hairColor || genderCfg.hairColor;
    return {
      top: getSharedMaterial(topColor, 0.75),
      bottom: getSharedMaterial(bottomColor, 0.82),
      shoe: getSharedMaterial(shoeColor, 0.65),
      skin: getSharedMaterial(resolvedSkin, 0.7),
      hair: getSharedMaterial(resolvedHair, 0.85),
      eye: getSharedMaterial('#111827', 0.3),
      backpack: getSharedMaterial('#1e293b', 0.85),
      batHandle: getSharedMaterial('#1f2937', 0.7),
      batBlade: getSharedMaterial('#d97706', 0.6),
      racketHandle: getSharedMaterial('#0f172a', 0.6),
      racketHead: getSharedMaterial('#ef4444', 0.5),
      trayBase: getSharedMaterial('#cbd5e1', 0.45),
      trayPlate: getSharedMaterial('#f8fafc', 0.5),
      trayCup: getSharedMaterial('#dc2626', 0.5),
    };
  }, [topColor, bottomColor, shoeColor, skinTone, hairColor, genderCfg]);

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

  useFrame(({ clock, camera }, delta) => {
    const grp = groupRef.current;
    if (!grp) return;

    grp.getWorldPosition(_npcWorldPos);
    const distSq = _npcWorldPos.distanceToSquared(camera.position);

    // Distance cull beyond 170m
    if (distSq > CULL_DIST_SQ) {
      if (grp.visible) grp.visible = false;
      return;
    }
    if (!grp.visible) grp.visible = true;

    const dt = Math.min(delta, 0.05);

    // Throttle distant NPC updates
    let stepDt = dt;
    if (distSq > MID_DIST_SQ) {
      accumRef.current += dt;
      if (accumRef.current < 0.16) return;
      stepDt = accumRef.current;
      accumRef.current = 0;
    } else if (distSq > NEAR_DIST_SQ) {
      accumRef.current += dt;
      if (accumRef.current < 0.05) return;
      stepDt = accumRef.current;
      accumRef.current = 0;
    } else {
      accumRef.current = 0;
    }

    const t = clock.getElapsedTime();
    let mode = 'idle';
    let phase = t;
    if (onTick) {
      const res = onTick(grp, t, stepDt);
      if (res && res.mode) mode = res.mode;
      if (res && typeof res.phase === 'number') phase = res.phase;
    }

    // Only track soft-collision positions for nearby NPCs
    if (id && distSq <= NEAR_DIST_SQ) {
      LIVE_NPC_POSITIONS.set(id, {
        x: grp.position.x,
        z: grp.position.z,
      });
    }

    // Skip skeletal limb math beyond 90m
    if (distSq > MID_DIST_SQ) return;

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
      updateCharacterPose(rig, state, stepDt);

      if (prop === 'tray' && rig.leftShoulder && rig.rightShoulder && rig.leftElbow && rig.rightElbow) {
        rig.leftShoulder.rotation.x = -0.55;
        rig.rightShoulder.rotation.x = -0.55;
        rig.leftElbow.rotation.x = -0.95;
        rig.rightElbow.rotation.x = -0.95;
      }
      return;
    }

    const blend = Math.min(1, stepDt * 10);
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
        <mesh position={[0, hipY, 0]} geometry={geos.pelvis} material={mats.bottom} />

        {/* Left Leg */}
        <group ref={leftHipRef} position={[-hipOffset, hipY - 0.04, 0]}>
          <mesh position={[0, -upperLegH / 2, 0]} geometry={geos.upperLeg} material={mats.bottom} />
          <group ref={leftKneeRef} position={[0, -upperLegH, 0]}>
            <mesh position={[0, -lowerLegH / 2, 0]} geometry={geos.lowerLeg} material={mats.bottom} />
            <mesh position={[0, -lowerLegH + 0.04, 0.045]} geometry={geos.shoe} material={mats.shoe} />
          </group>
        </group>

        {/* Right Leg */}
        <group ref={rightHipRef} position={[hipOffset, hipY - 0.04, 0]}>
          <mesh position={[0, -upperLegH / 2, 0]} geometry={geos.upperLeg} material={mats.bottom} />
          <group ref={rightKneeRef} position={[0, -upperLegH, 0]}>
            <mesh position={[0, -lowerLegH / 2, 0]} geometry={geos.lowerLeg} material={mats.bottom} />
            <mesh position={[0, -lowerLegH + 0.04, 0.045]} geometry={geos.shoe} material={mats.shoe} />
          </group>
        </group>

        {/* Upper Body / Torso */}
        <group ref={torsoRef} position={[0, hipY + 0.06, 0]}>
          <mesh position={[0, p.torsoHeight * 0.24, 0]} geometry={geos.waist} material={mats.top} />
          <mesh position={[0, p.torsoHeight * 0.68, 0]} geometry={geos.chest} material={mats.top} />

          {hasBackpack && (
            <mesh position={[0, p.torsoHeight * 0.55, -p.chestDepth * 0.72]} geometry={geos.backpack} material={mats.backpack} />
          )}

          {/* Neck & Head */}
          <mesh position={[0, p.torsoHeight + 0.05, 0]} geometry={geos.neck} material={mats.skin} />
          <group position={[0, p.torsoHeight + 0.22, 0]}>
            <mesh geometry={geos.head} material={mats.skin} />
            <mesh position={[-0.045, 0.02, p.headRadius - 0.015]} geometry={SHARED_GEOS.eye} material={mats.eye} />
            <mesh position={[0.045, 0.02, p.headRadius - 0.015]} geometry={SHARED_GEOS.eye} material={mats.eye} />

            {gender === 'male' ? (
              <group>
                <mesh position={[0, 0.05, -0.015]} geometry={geos.maleHairCap} material={mats.hair} />
                <mesh position={[0, 0.11, 0.04]} geometry={geos.maleHairTop} material={mats.hair} />
              </group>
            ) : (
              <group>
                <mesh position={[0, 0.04, -0.02]} geometry={geos.femaleHairCap} material={mats.hair} />
                <mesh position={[0, -0.04, -p.headRadius * 0.85]} rotation={[0.18, 0, 0]} geometry={geos.femalePonytail} material={mats.hair} />
              </group>
            )}
          </group>

          {/* Left Arm */}
          <group ref={leftShoulderRef} position={[-shoulderOffset, p.torsoHeight * 0.86, 0]}>
            <mesh position={[0, -upperArmH / 2, 0]} geometry={geos.upperArm} material={mats.top} />
            <group ref={leftElbowRef} position={[0, -upperArmH, 0]}>
              <mesh position={[0, -lowerArmH / 2, 0]} geometry={geos.lowerArm} material={mats.skin} />
            </group>
          </group>

          {/* Right Arm + Optional Prop */}
          <group ref={rightShoulderRef} position={[shoulderOffset, p.torsoHeight * 0.86, 0]}>
            <mesh position={[0, -upperArmH / 2, 0]} geometry={geos.upperArm} material={mats.top} />
            <group ref={rightElbowRef} position={[0, -upperArmH, 0]}>
              <mesh position={[0, -lowerArmH / 2, 0]} geometry={geos.lowerArm} material={mats.skin} />

              {prop === 'bat' && (
                <group position={[0, -lowerArmH - 0.04, 0.1]} rotation={[Math.PI / 3, 0, 0]}>
                  <mesh position={[0, 0.15, 0]} geometry={SHARED_GEOS.batHandle} material={mats.batHandle} />
                  <mesh position={[0, 0.52, 0]} geometry={SHARED_GEOS.batBlade} material={mats.batBlade} />
                </group>
              )}
              {prop === 'racket' && (
                <group position={[0, -lowerArmH - 0.04, 0.1]} rotation={[Math.PI / 3, 0, 0]}>
                  <mesh position={[0, 0.16, 0]} geometry={SHARED_GEOS.racketHandle} material={mats.racketHandle} />
                  <mesh position={[0, 0.44, 0]} geometry={SHARED_GEOS.racketHead} material={mats.racketHead} />
                </group>
              )}
              {prop === 'tray' && (
                <group position={[-shoulderOffset * 0.65, -lowerArmH - 0.02, 0.18]}>
                  <mesh geometry={SHARED_GEOS.trayBase} material={mats.trayBase} />
                  <mesh position={[-0.08, 0.03, 0]} geometry={SHARED_GEOS.trayPlate} material={mats.trayPlate} />
                  <mesh position={[0.1, 0.05, -0.04]} geometry={SHARED_GEOS.trayCup} material={mats.trayCup} />
                </group>
              )}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
