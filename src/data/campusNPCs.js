import { SPORTS_FACILITIES } from './facilities.js';
import { ROADS } from './roads.js';

function seededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const CASUAL_TOPS = ['#e11d48', '#2563eb', '#0f766e', '#7c3aed', '#ea580c', '#334155', '#f8fafc', '#0284c7'];
const CASUAL_BOTTOMS = ['#1e293b', '#0f172a', '#334155', '#3f3f46', '#1e3a5f'];
const SKIN_TONES = ['#d6a581', '#deb08e', '#c68e66', '#e4bc9c'];
const HAIR_COLORS = ['#1f1a17', '#2b211b', '#141414'];

function pickAppearance(rand, forcedTop = null, forcedBottom = null) {
  const gender = rand() > 0.45 ? 'male' : 'female';
  return {
    gender,
    topColor: forcedTop || CASUAL_TOPS[Math.floor(rand() * CASUAL_TOPS.length)],
    bottomColor: forcedBottom || CASUAL_BOTTOMS[Math.floor(rand() * CASUAL_BOTTOMS.length)],
    skinTone: SKIN_TONES[Math.floor(rand() * SKIN_TONES.length)],
    hairColor: HAIR_COLORS[Math.floor(rand() * HAIR_COLORS.length)],
    hasBackpack: !forcedTop && rand() > 0.25,
  };
}

/**
 * Generates active sports players and equipment for every court in SPORTS_FACILITIES.
 */
function buildSportsActivities() {
  const rand = seededRandom(90125);
  const activities = [];

  for (const fac of SPORTS_FACILITIES) {
    const [cx, cz] = fac.position;

    if (fac.type === 'cricket') {
      const players = [
        // 2 Batters (Team A - White/Blue)
        { id: `${fac.id}-bat-1`, role: 'batter', offset: [0, -9.5], rot: Math.PI, prop: 'bat', ...pickAppearance(rand, '#f8fafc', '#f1f5f9') },
        { id: `${fac.id}-bat-2`, role: 'runner', offset: [2.2, 9.5], rot: 0, prop: 'bat', ...pickAppearance(rand, '#f8fafc', '#f1f5f9') },
        // Bowler & Wicketkeeper (Team B - Maroon/Navy)
        { id: `${fac.id}-bowl`, role: 'bowler', offset: [-1.5, 16], rot: Math.PI, ...pickAppearance(rand, '#991b1b', '#1e293b') },
        { id: `${fac.id}-wk`, role: 'fielder', offset: [0, -14.5], rot: 0, ...pickAppearance(rand, '#991b1b', '#1e293b') },
      ];
      // 7 Fielders distributed inside the oval turf
      const fielderAngles = [0.4, 1.2, 2.1, 2.9, 3.7, 4.6, 5.5];
      fielderAngles.forEach((ang, idx) => {
        players.push({
          id: `${fac.id}-fld-${idx}`,
          role: 'fielder',
          offset: [Math.cos(ang) * 32, Math.sin(ang) * 44],
          rot: ang + Math.PI,
          ...pickAppearance(rand, '#991b1b', '#1e293b'),
        });
      });

      activities.push({
        id: fac.id,
        type: 'cricket',
        center: [cx, cz],
        width: fac.width,
        depth: fac.depth,
        players,
      });
    } else if (fac.type === 'basketball') {
      const players = [
        { id: `${fac.id}-p1`, team: 'A', offset: [-6, -2], amp: [3.5, 2.5], phase: 0.2, ...pickAppearance(rand, '#dc2626', '#111827') },
        { id: `${fac.id}-p2`, team: 'A', offset: [5, 3], amp: [4.0, 2.2], phase: 1.5, ...pickAppearance(rand, '#dc2626', '#111827') },
        { id: `${fac.id}-p3`, team: 'A', offset: [0, -4], amp: [3.2, 2.8], phase: 2.8, ...pickAppearance(rand, '#dc2626', '#111827') },
        { id: `${fac.id}-p4`, team: 'B', offset: [-4, 3], amp: [3.8, 2.5], phase: 0.9, ...pickAppearance(rand, '#2563eb', '#1e293b') },
        { id: `${fac.id}-p5`, team: 'B', offset: [7, -2], amp: [3.2, 2.6], phase: 2.1, ...pickAppearance(rand, '#2563eb', '#1e293b') },
        { id: `${fac.id}-p6`, team: 'B', offset: [2, 1], amp: [4.2, 2.0], phase: 3.6, ...pickAppearance(rand, '#2563eb', '#1e293b') },
      ];
      activities.push({
        id: fac.id,
        type: 'basketball',
        center: [cx, cz],
        width: fac.width,
        depth: fac.depth,
        players,
      });
    } else if (fac.type === 'volleyball') {
      const players = [
        { id: `${fac.id}-v1`, side: -1, offset: [-5.2, -2.5], phase: 0.0, ...pickAppearance(rand, '#eab308', '#1e293b') },
        { id: `${fac.id}-v2`, side: -1, offset: [-4.5, 2.5], phase: 1.7, ...pickAppearance(rand, '#eab308', '#1e293b') },
        { id: `${fac.id}-v3`, side: 1, offset: [5.2, -2.2], phase: 0.8, ...pickAppearance(rand, '#0d9488', '#111827') },
        { id: `${fac.id}-v4`, side: 1, offset: [4.5, 2.4], phase: 2.5, ...pickAppearance(rand, '#0d9488', '#111827') },
      ];
      activities.push({
        id: fac.id,
        type: 'volleyball',
        center: [cx, cz],
        width: fac.width,
        depth: fac.depth,
        players,
      });
    } else if (fac.type === 'badminton') {
      const players = [
        { id: `${fac.id}-b1`, side: -1, offset: [-4.8, -1.2], phase: 0.3, prop: 'racket', ...pickAppearance(rand, '#f8fafc', '#1e293b') },
        { id: `${fac.id}-b2`, side: 1, offset: [4.8, 1.2], phase: 1.9, prop: 'racket', ...pickAppearance(rand, '#38bdf8', '#0f172a') },
      ];
      activities.push({
        id: fac.id,
        type: 'badminton',
        center: [cx, cz],
        width: fac.width,
        depth: fac.depth,
        players,
      });
    } else if (fac.type === 'tennis') {
      const players = [
        { id: `${fac.id}-t1`, side: -1, offset: [-12.5, 0], phase: 0.4, prop: 'racket', ...pickAppearance(rand, '#f8fafc', '#f8fafc') },
        { id: `${fac.id}-t2`, side: 1, offset: [12.5, 0], phase: 2.0, prop: 'racket', ...pickAppearance(rand, '#16a34a', '#1e293b') },
      ];
      activities.push({
        id: fac.id,
        type: 'tennis',
        center: [cx, cz],
        width: fac.width,
        depth: fac.depth,
        players,
      });
    } else if (fac.type === 'pool') {
      const players = [
        { id: `${fac.id}-s1`, role: 'swimmer', offset: [0, -5], phase: 0.2, ...pickAppearance(rand, '#0284c7', '#0f172a') },
        { id: `${fac.id}-s2`, role: 'swimmer', offset: [0, 3], phase: 2.4, ...pickAppearance(rand, '#dc2626', '#0f172a') },
        { id: `${fac.id}-lg`, role: 'lifeguard', offset: [0, -fac.depth / 2 - 1.6], phase: 0, ...pickAppearance(rand, '#ef4444', '#facc15') },
      ];
      activities.push({
        id: fac.id,
        type: 'pool',
        center: [cx, cz],
        width: fac.width,
        depth: fac.depth,
        players,
      });
    }
  }

  return activities;
}

/**
 * Offsets a polyline laterally by `latOffset` meters.
 */
function offsetPolyline(points, latOffset) {
  return points.map(([x, z], idx) => {
    const prev = points[Math.max(0, idx - 1)];
    const next = points[Math.min(points.length - 1, idx + 1)];
    const dx = next[0] - prev[0];
    const dz = next[1] - prev[1];
    const len = Math.hypot(dx, dz) || 1;
    const nx = -dz / len;
    const nz = dx / len;
    return [x + nx * latOffset, z + nz * latOffset];
  });
}

/**
 * Generates pedestrians directly on campus roads AND along road edges/side paths,
 * including solo walkers, 2-3 friend groups, chatting clusters, and seated students.
 */
function buildCampusStudents() {
  const rand = seededRandom(77319);
  const walkers = [];
  const staticGroups = [];
  const sittingStudents = [];

  const campusRoadIds = [
    'kl-univ-main-rd',
    'northern-perimeter-rd',
    'west-spine-rd',
    'courts-library-ns-rd',
    'central-ns-avenue',
    'main-block-south-cross',
    'se-diagonal-road',
    'se-south-corridor',
    'se-far-east-ns',
    'courts-walkway',
  ];

  for (const roadId of campusRoadIds) {
    const road = ROADS.find((r) => r.id === roadId);
    if (!road || road.points.length < 2) continue;

    // Keep northern-perimeter-rd walkers strictly east of the closed Boys Hostel Gate (x = -422)
    const activePoints =
      roadId === 'northern-perimeter-rd'
        ? road.points.map(([px, pz], idx) => (idx === 0 && px < -412 ? [-412, pz] : [px, pz]))
        : road.points;

    const isWalkway = road.type === 'walkway';
    const edgeOffset = road.width / 2 + 0.95;
    const onRoadOffset = road.width * 0.26;

    // 1. Students walking along road edges / side paths (both sides)
    [-1, 1].forEach((side, sideIdx) => {
      const path = offsetPolyline(activePoints, edgeOffset * side);
      const countOnEdge = road.type === 'main' ? 3 : 2;
      for (let k = 0; k < countOnEdge; k += 1) {
        const speed = 1.45 + rand() * 0.55;
        const initialT = (k + 0.25 + rand() * 0.4) / countOnEdge;
        const isGroup = rand() > 0.55;

        walkers.push({
          id: `edge-${roadId}-${sideIdx}-${k}-a`,
          path,
          speed,
          initialT,
          ...pickAppearance(rand),
        });

        if (isGroup) {
          const friendPath = offsetPolyline(activePoints, (edgeOffset + 0.85) * side);
          walkers.push({
            id: `edge-${roadId}-${sideIdx}-${k}-b`,
            path: friendPath,
            speed,
            initialT: Math.min(0.96, initialT + 0.012),
            ...pickAppearance(rand),
          });
        }
      }
    });

    // 2. Students walking directly on internal campus roads & walkways
    if (road.type !== 'highway') {
      const roadLanes = isWalkway ? [0] : [-onRoadOffset, onRoadOffset];
      roadLanes.forEach((laneOffset, li) => {
        const lanePath = offsetPolyline(activePoints, laneOffset);
        const countOnRoad = road.type === 'main' ? 3 : 2;
        for (let k = 0; k < countOnRoad; k += 1) {
          const speed = 1.5 + rand() * 0.65;
          const initialT = (k + 0.15 + rand() * 0.55) / countOnRoad;
          const groupSize = rand() > 0.65 ? 2 : 1;

          walkers.push({
            id: `road-${roadId}-${li}-${k}-a`,
            path: lanePath,
            speed,
            initialT,
            ...pickAppearance(rand),
          });

          if (groupSize === 2) {
            const sidePath = offsetPolyline(activePoints, laneOffset + 0.85);
            walkers.push({
              id: `road-${roadId}-${li}-${k}-b`,
              path: sidePath,
              speed,
              initialT: Math.min(0.96, initialT + 0.01),
              ...pickAppearance(rand),
            });
          }
        }
      });
    }
  }

  // Chatting & hanging-out student groups at key pedestrian hubs (clear of doors & roads)
  const hubs = [
    { name: 'KL Main Canteen', cx: 14, cz: 50, count: 4 },
    { name: 'Sateesh Canteen', cx: -223, cz: -157, count: 3 },
    { name: 'Open Air Theatre', cx: -126, cz: 105, count: 4 },
    { name: 'Central Library Lawn', cx: -198, cz: -6, count: 3 },
    { name: 'R Block Entrance', cx: -41, cz: 112, count: 3 },
  ];

  hubs.forEach((hub, hi) => {
    for (let i = 0; i < hub.count; i += 1) {
      const ang = (i / hub.count) * Math.PI * 2 + 0.4;
      const rad = 1.35 + (i % 2) * 0.45;
      staticGroups.push({
        id: `chat-${hi}-${i}`,
        position: [hub.cx + Math.cos(ang) * rad, 0, hub.cz + Math.sin(ang) * rad],
        rotationY: ang + Math.PI,
        phase: rand() * 6.28,
        ...pickAppearance(rand),
      });
    }
  });

  // Sitting students on Sateesh Canteen & KL Main Canteen planters/benches
  const seatSpots = [
    { pos: [-222.6, 0.35, -167.3], rot: -Math.PI / 2 },
    { pos: [-222.6, 0.35, -156.6], rot: -Math.PI / 2 },
    { pos: [-222.6, 0.35, -146.3], rot: -Math.PI / 2 },
    { pos: [12, 0.25, 48], rot: 0 },
    { pos: [26, 0.25, 48], rot: Math.PI },
  ];
  seatSpots.forEach((s, idx) => {
    sittingStudents.push({
      id: `sit-${idx}`,
      position: s.pos,
      rotationY: s.rot,
      phase: rand() * 6.28,
      ...pickAppearance(rand),
    });
  });

  return { walkers, staticGroups, sittingStudents };
}

export const SPORTS_ACTIVITIES = buildSportsActivities();
const studentData = buildCampusStudents();
export const CAMPUS_WALKERS = studentData.walkers;
export const CAMPUS_CHATTING_GROUPS = studentData.staticGroups;
export const CAMPUS_SITTING_STUDENTS = studentData.sittingStudents;

/**
 * Mutable registry of active NPC world positions for lightweight player-NPC collision avoidance.
 */
export const LIVE_NPC_POSITIONS = new Map();
