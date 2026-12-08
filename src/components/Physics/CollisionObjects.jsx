import React, { useMemo } from 'react';
import { CuboidCollider, CylinderCollider, RigidBody } from '@react-three/rapier';
import { BUILDINGS } from '../../data/buildings.js';
import { SPORTS_FACILITIES } from '../../data/facilities.js';
import { MAIN_CANTEEN_CONFIG } from '../Scene/Buildings/MainCanteen.jsx';
import { getCampusTrees } from '../Scene/Landscaping.jsx';

/**
 * Invisible optimized Rapier collision bodies for all existing buildings,
 * KL Main Canteen, R Block (preserving walk-through lobbies), Main Gate pillars,
 * sports facilities, and campus trees.
 */
export default function CollisionObjects() {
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
  const canteenPos = canteen
    ? [canteen.position[0], (canteen.floors * canteen.floorHeight) / 2, canteen.position[1]]
    : [MAIN_CANTEEN_CONFIG.position[0], 4.4, MAIN_CANTEEN_CONFIG.position[2]];
  const canteenRotY = canteen
    ? (canteen.rotation || 0) + Math.PI / 2
    : (MAIN_CANTEEN_CONFIG.rotation[1] || 0) + Math.PI / 2;
  const canteenHalf = canteen
    ? [canteen.width / 2, (canteen.floors * canteen.floorHeight) / 2, canteen.depth / 2]
    : [15, 4.4, 8.5];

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

      {/* KL Main Canteen */}
      <RigidBody
        type="fixed"
        position={canteenPos}
        rotation={[0, canteenRotY, 0]}
      >
        <CuboidCollider args={canteenHalf} />
      </RigidBody>

      {/* KL University Main Entrance Archway Pillars & Guard Booth (central archway remains OPEN!) */}
      <RigidBody type="fixed" position={[-370, 5, -31.2]}>
        <CuboidCollider args={[1.6, 5, 1.6]} />
      </RigidBody>
      <RigidBody type="fixed" position={[-370, 5, -14.8]}>
        <CuboidCollider args={[1.6, 5, 1.6]} />
      </RigidBody>
      <RigidBody type="fixed" position={[-366.8, 1.6, -13.0]}>
        <CuboidCollider args={[1.7, 1.6, 1.4]} />
      </RigidBody>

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
