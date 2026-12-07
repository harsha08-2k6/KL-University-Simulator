import * as THREE from 'three';

/**
 * Smoothly animates the articulated human rig for idle, walk, run, jump, and land states.
 */
export function updateCharacterPose(rig, state, delta) {
  if (!rig || !rig.root) return;

  const { speed = 0, isRunning = false, isGrounded = true, time = 0 } = state;
  const blend = Math.min(1, delta * 12);

  let targetLeftHip = 0;
  let targetRightHip = 0;
  let targetLeftKnee = 0;
  let targetRightKnee = 0;
  let targetLeftShoulder = 0;
  let targetRightShoulder = 0;
  let targetLeftElbow = -0.12;
  let targetRightElbow = -0.12;
  let targetTorsoLean = 0;
  let targetTorsoTwist = 0;
  let targetRootY = 0;

  if (!isGrounded) {
    // Jump / airborne pose
    targetLeftHip = -0.55;
    targetRightHip = 0.28;
    targetLeftKnee = 0.85;
    targetRightKnee = 0.45;
    targetLeftShoulder = -0.75;
    targetRightShoulder = -0.55;
    targetLeftElbow = -0.55;
    targetRightElbow = -0.55;
    targetTorsoLean = 0.12;
  } else if (speed > 0.4) {
    const cycleFreq = isRunning ? 11.5 : 7.2;
    const phase = time * cycleFreq;
    const stride = isRunning ? 0.82 : 0.48;
    const armSwing = isRunning ? 0.9 : 0.46;

    const s = Math.sin(phase);
    const c = Math.cos(phase);

    targetLeftHip = s * stride;
    targetRightHip = -s * stride;

    // Bend knee during forward swing/recovery
    targetLeftKnee = Math.max(0, -c) * (isRunning ? 1.05 : 0.55) + 0.08;
    targetRightKnee = Math.max(0, c) * (isRunning ? 1.05 : 0.55) + 0.08;

    targetLeftShoulder = -s * armSwing;
    targetRightShoulder = s * armSwing;
    targetLeftElbow = isRunning ? -1.15 : -0.32;
    targetRightElbow = isRunning ? -1.15 : -0.32;

    targetTorsoLean = isRunning ? 0.18 : 0.05;
    targetTorsoTwist = s * (isRunning ? 0.1 : 0.05);
    targetRootY = Math.abs(c) * (isRunning ? 0.075 : 0.035);
  } else {
    // Subtle idle breathing
    const breath = Math.sin(time * 2.1);
    targetLeftShoulder = 0.04 + breath * 0.025;
    targetRightShoulder = -0.04 - breath * 0.025;
    targetLeftElbow = -0.14;
    targetRightElbow = -0.14;
    targetRootY = breath * 0.012;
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
}
