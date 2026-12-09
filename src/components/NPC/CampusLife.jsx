import React, { useMemo } from 'react';
import {
  CAMPUS_CHATTING_GROUPS,
  CAMPUS_SITTING_STUDENTS,
  CAMPUS_WALKERS,
} from '../../data/campusNPCs.js';
import StudentNPC from './StudentNPC.jsx';
import SportsActivities from './SportsActivities.jsx';
import CanteenActivities from './CanteenActivities.jsx';
import StoryNPCs from './StoryNPCs.jsx';

function RoadPedestrian({ walker }) {
  const pathInfo = useMemo(() => {
    const pts = walker.path;
    const segs = [];
    let totalLen = 0;
    for (let i = 0; i < pts.length - 1; i += 1) {
      const dx = pts[i + 1][0] - pts[i][0];
      const dz = pts[i + 1][1] - pts[i][1];
      const len = Math.hypot(dx, dz) || 1;
      segs.push({
        x1: pts[i][0],
        z1: pts[i][1],
        x2: pts[i + 1][0],
        z2: pts[i + 1][1],
        len,
        startDist: totalLen,
      });
      totalLen += len;
    }
    return { segs, totalLen: totalLen || 1 };
  }, [walker.path]);

  const firstPt = walker.path[0] || [0, 0];

  return (
    <StudentNPC
      id={walker.id}
      gender={walker.gender}
      topColor={walker.topColor}
      bottomColor={walker.bottomColor}
      skinTone={walker.skinTone}
      hairColor={walker.hairColor}
      hasBackpack={walker.hasBackpack}
      initialPosition={[firstPt[0], 0.12, firstPt[1]]}
      onTick={(grp, t) => {
        const cycle = (walker.initialT + (t * walker.speed) / pathInfo.totalLen) % 2;
        const pingPong = cycle <= 1 ? cycle : 2 - cycle;
        const forward = cycle <= 1;
        const targetDist = pingPong * pathInfo.totalLen;

        let seg = pathInfo.segs[pathInfo.segs.length - 1];
        for (let i = 0; i < pathInfo.segs.length; i += 1) {
          if (targetDist <= pathInfo.segs[i].startDist + pathInfo.segs[i].len) {
            seg = pathInfo.segs[i];
            break;
          }
        }

        const localT = Math.max(0, Math.min(1, (targetDist - seg.startDist) / seg.len));
        const px = seg.x1 + (seg.x2 - seg.x1) * localT;
        const pz = seg.z1 + (seg.z2 - seg.z1) * localT;
        grp.position.set(px, 0.12, pz);

        const dirX = forward ? seg.x2 - seg.x1 : seg.x1 - seg.x2;
        const dirZ = forward ? seg.z2 - seg.z1 : seg.z1 - seg.z2;
        grp.rotation.y = Math.atan2(dirX, dirZ);

        return { mode: 'walk', phase: t + walker.initialT * 10 };
      }}
    />
  );
}

function detectIsMobile() {
  if (typeof window === 'undefined') return false;
  return Boolean(
    window.matchMedia?.('(pointer: coarse)')?.matches ||
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0
  );
}

export default function CampusLife() {
  const isMobile = useMemo(() => detectIsMobile(), []);
  const walkers = useMemo(
    () => (isMobile ? CAMPUS_WALKERS.filter((_, i) => i % 2 === 0) : CAMPUS_WALKERS),
    [isMobile]
  );
  const chattingGroups = useMemo(
    () =>
      isMobile
        ? CAMPUS_CHATTING_GROUPS.filter((_, i) => i % 2 === 0)
        : CAMPUS_CHATTING_GROUPS,
    [isMobile]
  );
  const sittingStudents = useMemo(
    () =>
      isMobile
        ? CAMPUS_SITTING_STUDENTS.filter((_, i) => i % 2 === 0)
        : CAMPUS_SITTING_STUDENTS,
    [isMobile]
  );

  return (
    <group name="campus-life-npcs">
      {/* Interactive 10-Day Story NPCs & Props */}
      <StoryNPCs />

      {/* Active Sports Players on Every Court */}
      <SportsActivities />

      {/* Realistic Student Activities Inside & Around Canteens */}
      <CanteenActivities />

      {/* Students & Friend Pairs Walking on Campus Roads & Side Paths */}
      {walkers.map((w) => (
        <RoadPedestrian key={w.id} walker={w} />
      ))}

      {/* Standing & Chatting Student Groups */}
      {chattingGroups.map((g) => (
        <StudentNPC
          key={g.id}
          id={g.id}
          gender={g.gender}
          topColor={g.topColor}
          bottomColor={g.bottomColor}
          skinTone={g.skinTone}
          hairColor={g.hairColor}
          hasBackpack={g.hasBackpack}
          initialPosition={g.position}
          initialRotation={g.rotationY}
          onTick={(_, t) => ({ mode: 'talk', phase: t + g.phase })}
        />
      ))}

      {/* Sitting Students */}
      {sittingStudents.map((s) => (
        <StudentNPC
          key={s.id}
          id={s.id}
          gender={s.gender}
          topColor={s.topColor}
          bottomColor={s.bottomColor}
          skinTone={s.skinTone}
          hairColor={s.hairColor}
          hasBackpack={s.hasBackpack}
          initialPosition={s.position}
          initialRotation={s.rotationY}
          onTick={(_, t) => ({ mode: 'sit', phase: t + s.phase })}
        />
      ))}

      {/* Security Officers at KL University Main Gate (outside approach & north pillar) & Boys Hostel Gate (CLOSED) */}
      <StudentNPC
        id="guard-main-gate-south"
        gender="male"
        topColor="#0369a1"
        bottomColor="#0f172a"
        shoeColor="#111827"
        initialPosition={[-373.5, 0.12, -14.8]}
        initialRotation={-Math.PI / 2}
        onTick={(_, t) => ({ mode: 'idle', phase: t })}
      />
      <StudentNPC
        id="guard-main-gate-north"
        gender="male"
        topColor="#0369a1"
        bottomColor="#0f172a"
        shoeColor="#111827"
        initialPosition={[-368.2, 0.12, -30.6]}
        initialRotation={-Math.PI / 2}
        onTick={(_, t) => ({ mode: 'idle', phase: t + 1.8 })}
      />
      <StudentNPC
        id="guard-boys-hostel"
        gender="male"
        topColor="#0369a1"
        bottomColor="#0f172a"
        shoeColor="#111827"
        initialPosition={[-424.2, 0.12, -166.2]}
        initialRotation={-Math.PI / 2}
        onTick={(_, t) => ({ mode: 'idle', phase: t + 0.9 })}
      />
    </group>
  );
}
