import React, { useMemo } from 'react';
import { CuboidCollider, CylinderCollider, RigidBody } from '@react-three/rapier';
import { BUILDINGS } from '../../data/buildings.js';
import { SPORTS_FACILITIES } from '../../data/facilities.js';
import { MAIN_CANTEEN_CONFIG } from '../Scene/Buildings/MainCanteen.jsx';
import { getCampusTrees } from '../Scene/Landscaping.jsx';
import { useGameStore } from '../../store/gameStore.js';
import { ACADEMIC_DOORS } from '../../data/doors.js';
import { useDoorStore } from '../../store/doorStore.js';
import { PERIMETER_WALL_SEGMENTS } from '../../data/perimeterWall.js';

/**
 * Invisible optimized Rapier collision bodies for all existing buildings,
 * KL Main Canteen, R Block (preserving walk-through lobbies), Main Gate pillars,
 * sports facilities, and campus trees.
 */
export default function CollisionObjects() {
  const mainGateOpen = useGameStore((s) => Boolean(s.mainGateOpen));
  const openDoors = useDoorStore((s) => s.openDoors);
  const trees = useMemo(() => getCampusTrees(), []);

  const buildingColliders = useMemo(() => {
    const list = [];

    for (const b of BUILDINGS) {
      if (b.id === 'kl-main-canteen') continue; // Dedicated rotated collider below
      if (b.id === 'custom-building-1796645728565') {
        // Sateesh Canteen: counter & rear structure collider (leaves front apron walkable)
        list.push({
          key: b.id,
          pos: [b.position[0] + 4.5, 2.0, b.position[1]],
          half: [5.2, 2.0, b.depth / 2 - 0.3],
          rot: b.rotation || 0,
        });
        continue;
      }
      const totalH = b.floors * b.floorHeight;
      const [bx, bz] = b.position;
      const rot = b.rotation || 0;

      // U-shape academic blocks (FED Block, E Block, Civil & Mechanical Block):
      // 3 U-shape wing colliders transformed by `rot`, with a 5m doorway opening at the entrance wing.
      if (
        b.id === 'klu-fed-block' ||
        b.id === 'central-east-solar-annex' ||
        b.id === 'civil-mechanical-block'
      ) {
        const wt = Math.max(10, Math.min(18, Math.min(b.width, b.depth) * 0.28));
        const sideDepth = Math.max(8, b.depth - wt);
        const cosR = Math.cos(rot);
        const sinR = Math.sin(rot);
        const doorGap = 5.0;
        const backSegW = (b.width - doorGap) / 2;
        const backZ = -(b.depth - wt) / 2;
        const localWings = [
          { key: `${b.id}-back-l`, lx: -(doorGap / 2 + backSegW / 2), lz: backZ, w: backSegW, d: wt },
          { key: `${b.id}-back-r`, lx: doorGap / 2 + backSegW / 2, lz: backZ, w: backSegW, d: wt },
          { key: `${b.id}-left`, lx: -(b.width - wt) / 2, lz: wt / 2, w: wt, d: sideDepth },
          { key: `${b.id}-right`, lx: (b.width - wt) / 2, lz: wt / 2, w: wt, d: sideDepth },
        ];
        localWings.forEach((lw) => {
          const wx = bx + lw.lx * cosR + lw.lz * sinR;
          const wz = bz - lw.lx * sinR + lw.lz * cosR;
          list.push({
            key: lw.key,
            pos: [wx, totalH / 2, wz],
            half: [lw.w / 2, totalH / 2, lw.d / 2],
            rot,
          });
        });
        continue;
      }

      // CSE Main Block: split into 4 perimeter wing colliders with a wide North entrance
      // opening so the player can walk into the CSE courtyard [-216, 192] to reach the HOD office.
      if (b.id === 'cse-main-block') {
        const wt = Math.max(10, Math.min(17, Math.min(b.width, b.depth) * 0.25)); // 13.5m
        const sideDepth = Math.max(8, b.depth - wt * 2); // 27m
        const northGap = 26; // Leaves X: [-229, -203] open for courtyard entry & Senior Student
        const northSegW = (b.width - northGap) / 2; // 32m each side

        // North-West & North-East wing segments
        [-1, 1].forEach((side, si) => {
          const segX = side * (northGap / 2 + northSegW / 2);
          list.push({
            key: `cse-n-${si}`,
            pos: [bx + segX, totalH / 2, bz - (b.depth - wt) / 2],
            half: [northSegW / 2, totalH / 2, wt / 2],
            rot,
          });
        });

        // South, West, and East wings
        list.push(
          {
            key: 'cse-s',
            pos: [bx, totalH / 2, bz + (b.depth - wt) / 2],
            half: [b.width / 2, totalH / 2, wt / 2],
            rot,
          },
          {
            key: 'cse-w',
            pos: [bx - (b.width - wt) / 2, totalH / 2, bz],
            half: [wt / 2, totalH / 2, sideDepth / 2],
            rot,
          },
          {
            key: 'cse-e',
            pos: [bx + (b.width - wt) / 2, totalH / 2, bz],
            half: [wt / 2, totalH / 2, sideDepth / 2],
            rot,
          }
        );
        continue;
      }

      // Central Library: split into 4 perimeter wing colliders with a North entrance
      // opening so the player can walk into the courtyard [-198, 26] to meet the Librarian.
      if (b.id === 'klu-central-library') {
        const wt = 12;
        const sideDepth = Math.max(8, b.depth - wt * 2);
        const northGap = 16;
        const northSegW = (b.width - northGap) / 2;

        [-1, 1].forEach((side, si) => {
          const segX = side * (northGap / 2 + northSegW / 2);
          list.push({
            key: `lib-n-${si}`,
            pos: [bx + segX, totalH / 2, bz - (b.depth - wt) / 2],
            half: [northSegW / 2, totalH / 2, wt / 2],
            rot,
          });
        });

        list.push(
          {
            key: 'lib-s',
            pos: [bx, totalH / 2, bz + (b.depth - wt) / 2],
            half: [b.width / 2, totalH / 2, wt / 2],
            rot,
          },
          {
            key: 'lib-w',
            pos: [bx - (b.width - wt) / 2, totalH / 2, bz],
            half: [wt / 2, totalH / 2, sideDepth / 2],
            rot,
          },
          {
            key: 'lib-e',
            pos: [bx + (b.width - wt) / 2, totalH / 2, bz],
            half: [wt / 2, totalH / 2, sideDepth / 2],
            rot,
          }
        );
        continue;
      }

      // R Block: split ground-floor wings so the 4 central lobbies are walkable!
      if (b.id === 'ece-block') {
        const wingThick = 13.5;
        const innerD = b.depth - wingThick * 2;
        const nsLobbyGap = Math.min(17, b.width * 0.24);
        const nsSegW = (b.width - nsLobbyGap) / 2 - 0.3;
        const ewLobbyGap = Math.min(17, b.depth * 0.24);
        const ewSegD = Math.max(4, (innerD - ewLobbyGap) / 2);

        [-1, 1].forEach((side, si) => {
          const nsSegX = side * (nsLobbyGap / 2 + nsSegW / 2);
          const ewSegZ = side * (ewLobbyGap / 2 + ewSegD / 2);

          list.push(
            {
              key: `rblock-n-${si}`,
              pos: [bx + nsSegX, totalH / 2, bz - (b.depth - wingThick) / 2],
              half: [nsSegW / 2, totalH / 2, wingThick / 2],
              rot,
            },
            {
              key: `rblock-s-${si}`,
              pos: [bx + nsSegX, totalH / 2, bz + (b.depth - wingThick) / 2],
              half: [nsSegW / 2, totalH / 2, wingThick / 2],
              rot,
            },
            {
              key: `rblock-w-${si}`,
              pos: [bx - (b.width - wingThick) / 2, totalH / 2, bz + ewSegZ],
              half: [wingThick / 2, totalH / 2, ewSegD / 2],
              rot,
            },
            {
              key: `rblock-e-${si}`,
              pos: [bx + (b.width - wingThick) / 2, totalH / 2, bz + ewSegZ],
              half: [wingThick / 2, totalH / 2, ewSegD / 2],
              rot,
            }
          );
        });
        continue;
      }

      // Rectangular academic blocks with entrance doors: 4 perimeter walls (2m thick)
      // with a 5m doorway opening at the entrance so players can roam freely inside!
      const hasAcademicDoor = ACADEMIC_DOORS.some((d) => d.buildingId === b.id);
      if (hasAcademicDoor) {
        const faceSign = bz < 0 ? 1 : -1;
        const cosR = Math.cos(rot);
        const sinR = Math.sin(rot);
        const doorGap = 5.0;
        const wallT = 2.0;
        const sideDepth = Math.max(4, b.depth - wallT * 2);
        const frontSegW = (b.width - doorGap) / 2;
        const frontZ = faceSign * (b.depth / 2 - wallT / 2);
        const backZ = -faceSign * (b.depth / 2 - wallT / 2);

        const parts = [
          { key: `${b.id}-back`, lx: 0, lz: backZ, w: b.width, d: wallT },
          { key: `${b.id}-front-l`, lx: -(doorGap / 2 + frontSegW / 2), lz: frontZ, w: frontSegW, d: wallT },
          { key: `${b.id}-front-r`, lx: doorGap / 2 + frontSegW / 2, lz: frontZ, w: frontSegW, d: wallT },
          { key: `${b.id}-side-l`, lx: -(b.width / 2 - wallT / 2), lz: 0, w: wallT, d: sideDepth },
          { key: `${b.id}-side-r`, lx: b.width / 2 - wallT / 2, lz: 0, w: wallT, d: sideDepth },
        ];
        parts.forEach((p) => {
          const wx = bx + p.lx * cosR + p.lz * sinR;
          const wz = bz - p.lx * sinR + p.lz * cosR;
          list.push({
            key: p.key,
            pos: [wx, totalH / 2, wz],
            half: [p.w / 2, totalH / 2, p.d / 2],
            rot,
          });
        });
        continue;
      }

      // Standard buildings: single bounding cuboid per building for fast physics
      list.push({
        key: b.id,
        pos: [bx, totalH / 2, bz],
        half: [b.width / 2, totalH / 2, b.depth / 2],
        rot,
      });
    }

    return list;
  }, []);

  const pool = useMemo(
    () => SPORTS_FACILITIES.find((f) => f.type === 'pool'),
    []
  );
  const cricket = useMemo(
    () => SPORTS_FACILITIES.find((f) => f.type === 'cricket'),
    []
  );

  const canteen = useMemo(
    () => BUILDINGS.find((b) => b.id === 'kl-main-canteen') || null,
    []
  );
  // KL Main Canteen: keep only the rear west service wall solid so the open dining plaza,
  // seating, Senior Student [14, 22], and Canteen Staff [20, 29] are completely walkable!
  const canteenRotY = canteen
    ? canteen.rotation || 0
    : MAIN_CANTEEN_CONFIG.rotation[1] || 0;
  const canteenRearOffset = 7.2;
  const canteenPos = canteen
    ? [
        canteen.position[0] - Math.sin(canteenRotY) * canteenRearOffset,
        4.4,
        canteen.position[1] - Math.cos(canteenRotY) * canteenRearOffset,
      ]
    : [MAIN_CANTEEN_CONFIG.position[0] - 7.0, 4.4, MAIN_CANTEEN_CONFIG.position[2]];
  const canteenHalf = canteen
    ? [canteen.width / 2, 4.4, 1.2]
    : [15, 4.4, 1.2];

  return (
    <group name="campus-physics-colliders">
      {/* Buildings */}
      {buildingColliders.map((c) => (
        <RigidBody
          key={c.key}
          type="fixed"
          position={c.pos}
          rotation={[0, c.rot, 0]}
        >
          <CuboidCollider args={c.half} />
        </RigidBody>
      ))}

      {/* Admission Fee Payment Cabin at [-265.5, 132.0] (back-left corner of FED Block courtyard) */}
      <RigidBody type="fixed" position={[-265.5, 1.8, 132.0]} rotation={[0, 0, 0]}>
        <CuboidCollider args={[3.1, 1.8, 2.3]} />
      </RigidBody>

      {/* KL Main Canteen */}
      <RigidBody
        type="fixed"
        position={canteenPos}
        rotation={[0, canteenRotY, 0]}
      >
        <CuboidCollider args={canteenHalf} />
      </RigidBody>

      {/* KL University Main Entrance Archway Pillars & Guard Booth */}
      <RigidBody type="fixed" position={[-370, 5, -31.2]}>
        <CuboidCollider args={[1.6, 5, 1.6]} />
      </RigidBody>
      <RigidBody type="fixed" position={[-370, 5, -14.8]}>
        <CuboidCollider args={[1.6, 5, 1.6]} />
      </RigidBody>
      <RigidBody type="fixed" position={[-366.8, 1.6, -13.0]}>
        <CuboidCollider args={[1.7, 1.6, 1.4]} />
      </RigidBody>

      {/* Dynamic Main Gate Barrier: solid when mainGateOpen === false, removed when open */}
      {!mainGateOpen && (
        <RigidBody type="fixed" position={[-370, 2, -23]}>
          <CuboidCollider args={[0.45, 2, 7.1]} />
        </RigidBody>
      )}

      {/* Continuous Campus Perimeter Wall Colliders (4.5m tall, zero corner gaps) */}
      {PERIMETER_WALL_SEGMENTS.map((seg) => (
        <RigidBody
          key={`col-${seg.id}`}
          type="fixed"
          position={[seg.center[0], 2.25, seg.center[2]]}
          rotation={[0, seg.angleY, 0]}
        >
          <CuboidCollider args={[seg.length / 2 + 0.3, 2.25, 0.35]} />
        </RigidBody>
      ))}

      {/* Dynamic Academic Entrance Door Colliders (solid when closed, removed when open) */}
      {ACADEMIC_DOORS.map((door) =>
        openDoors[door.id] ? null : (
          <RigidBody
            key={`col-${door.id}`}
            type="fixed"
            position={[door.position[0], door.height / 2, door.position[2]]}
            rotation={[0, door.rotationY, 0]}
          >
            <CuboidCollider args={[door.width / 2, door.height / 2, 0.25]} />
          </RigidBody>
        )
      )}

      {/* Boys Hostel Gate at [-422, -172]: ALWAYS CLOSED solid barrier */}
      <RigidBody type="fixed" position={[-422, 2.5, -172]}>
        <CuboidCollider args={[1.1, 2.5, 6.5]} />
      </RigidBody>
      <RigidBody type="fixed" position={[-419.6, 1.4, -164.4]}>
        <CuboidCollider args={[1.5, 1.4, 1.3]} />
      </RigidBody>

      {/* Cricket Ground West Spectator Stands */}
      {cricket && (
        <RigidBody
          type="fixed"
          position={[cricket.position[0] - cricket.width / 2 - 8, 3.5, cricket.position[1]]}
        >
          <CuboidCollider args={[6, 3.5, cricket.depth * 0.35]} />
        </RigidBody>
      )}

      {/* Swimming Pool */}
      {pool && (
        <RigidBody type="fixed" position={[pool.position[0], 0.8, pool.position[1]]}>
          <CuboidCollider args={[pool.width / 2, 0.8, pool.depth / 2]} />
        </RigidBody>
      )}

      {/* Campus Tree Trunks */}
      <RigidBody type="fixed">
        {trees.map((t, idx) => (
          <CylinderCollider
            key={`tree-col-${idx}`}
            args={[2.2 * t.scale, 0.45 * t.scale]}
            position={[t.x, 2.2 * t.scale, t.z]}
          />
        ))}
      </RigidBody>
    </group>
  );
}
