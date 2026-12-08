import React, { useMemo } from 'react';
import { BUILDINGS } from '../../data/buildings.js';
import { MAIN_CANTEEN_CONFIG } from '../Scene/Buildings/MainCanteen.jsx';
import StudentNPC from './StudentNPC.jsx';

/**
 * Small food tray, plate, cup, and water bottle props for dining tables.
 */
function TableFoodProps({ position }) {
  return (
    <group position={position}>
      {/* Tray */}
      <mesh position={[0, 0.015, 0]}>
        <boxGeometry args={[0.36, 0.025, 0.25]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.45} />
      </mesh>
      {/* Plate */}
      <mesh position={[-0.06, 0.035, 0]}>
        <cylinderGeometry args={[0.08, 0.06, 0.025, 10]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
      {/* Cup */}
      <mesh position={[0.09, 0.05, -0.04]}>
        <cylinderGeometry args={[0.03, 0.025, 0.08, 8]} />
        <meshStandardMaterial color="#dc2626" />
      </mesh>
      {/* Water bottle */}
      <mesh position={[0.1, 0.08, 0.06]}>
        <cylinderGeometry args={[0.026, 0.026, 0.14, 8]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.8} />
      </mesh>
    </group>
  );
}

/**
 * Sateesh Canteen student life: staff behind counters, food stall queues,
 * tray-carrying walkers, and friends eating at foreground seating.
 * All coordinates are strictly local to Sateesh Canteen's 20m x 30m footprint.
 */
function SateeshCanteenLife() {
  const building = useMemo(
    () => BUILDINGS.find((b) => b.id === 'custom-building-1796645728565'),
    []
  );
  if (!building) return null;

  const [bx, bz] = building.position;

  const staff = [
    { id: 'sat-staff-1', pos: [5.4, 0.16, -8.5], top: '#eab308', gender: 'male' },
    { id: 'sat-staff-2', pos: [5.4, 0.16, 0.0], top: '#eab308', gender: 'female' },
    { id: 'sat-staff-3', pos: [5.4, 0.16, 8.5], top: '#eab308', gender: 'male' },
  ];

  // Two neat queues facing East (+X, -Math.PI/2? Wait: rotY = +PI/2 faces +X!)
  const queues = [
    { id: 'sat-q1-1', pos: [1.1, 0.16, -7.2], mode: 'talk', top: '#2563eb', gender: 'male' },
    { id: 'sat-q1-2', pos: [-0.3, 0.16, -7.2], mode: 'phone', top: '#e11d48', gender: 'female' },
    { id: 'sat-q1-3', pos: [-1.7, 0.16, -7.2], mode: 'idle', top: '#0f766e', gender: 'male' },
    { id: 'sat-q2-1', pos: [1.1, 0.16, 3.2], mode: 'talk', top: '#7c3aed', gender: 'female' },
    { id: 'sat-q2-2', pos: [-0.3, 0.16, 3.2], mode: 'idle', top: '#ea580c', gender: 'male' },
    { id: 'sat-q2-3', pos: [-1.7, 0.16, 3.2], mode: 'phone', top: '#0284c7', gender: 'female' },
  ];

  const eaters = [
    { id: 'sat-eat-1', pos: [-7.6, 0.35, -12.1], rot: 0, top: '#2563eb', gender: 'male' },
    { id: 'sat-eat-2', pos: [-7.6, 0.35, -8.9], rot: Math.PI, top: '#e11d48', gender: 'female' },
    { id: 'sat-eat-3', pos: [-7.6, 0.35, 1.8], rot: 0, top: '#0f766e', gender: 'male' },
    { id: 'sat-eat-4', pos: [-7.6, 0.35, 12.1], rot: Math.PI, top: '#7c3aed', gender: 'female' },
  ];

  return (
    <group position={[bx, 0, bz]} rotation={[0, building.rotation || 0, 0]}>
      {/* Staff behind counters facing West (-X) */}
      {staff.map((s, idx) => (
        <StudentNPC
          key={s.id}
          id={s.id}
          gender={s.gender}
          topColor={s.top}
          bottomColor="#1e293b"
          initialPosition={s.pos}
          initialRotation={-Math.PI / 2}
          onTick={(_, t) => ({ mode: 'serve', phase: t + idx * 1.4 })}
        />
      ))}

      {/* Food Stall Queues facing East (+X) */}
      {queues.map((q, idx) => (
        <StudentNPC
          key={q.id}
          id={q.id}
          gender={q.gender}
          topColor={q.top}
          bottomColor="#1e293b"
          hasBackpack
          initialPosition={q.pos}
          initialRotation={Math.PI / 2}
          onTick={(_, t) => ({ mode: q.mode, phase: t + idx * 0.9 })}
        />
      ))}

      {/* Friends eating at foreground seating */}
      {eaters.map((e, idx) => (
        <StudentNPC
          key={e.id}
          id={e.id}
          gender={e.gender}
          topColor={e.top}
          bottomColor="#334155"
          initialPosition={e.pos}
          initialRotation={e.rot}
          onTick={(_, t) => ({ mode: 'eat', phase: t + idx * 1.1 })}
        />
      ))}

      {/* Student carrying tray along front apron */}
      <StudentNPC
        id="sat-tray-walker-1"
        gender="male"
        topColor="#0284c7"
        bottomColor="#0f172a"
        prop="tray"
        initialPosition={[-4.2, 0.16, -11]}
        onTick={(grp, t) => {
          const z = Math.sin(t * 0.22) * 11;
          grp.position.set(-4.2, 0.16, z);
          grp.rotation.y = Math.cos(t * 0.22) > 0 ? 0 : Math.PI;
          return { mode: 'walk', phase: t };
        }}
      />
    </group>
  );
}

/**
 * KL Main Canteen student life: staff at service counter, queue,
 * students carrying trays, and friends eating at 3 of the 4 outdoor tables.
 */
function KLMainCanteenLife() {
  const building = useMemo(
    () => BUILDINGS.find((b) => b.id === 'kl-main-canteen') || null,
    []
  );

  const pos = building
    ? [building.position[0], 0, building.position[1]]
    : MAIN_CANTEEN_CONFIG.position;
  const rotY = building
    ? building.rotation || 0
    : MAIN_CANTEEN_CONFIG.rotation[1] || 0;
  const scale = building
    ? [
        building.width / 30,
        (building.floors * building.floorHeight) / 8.8,
        building.depth / 17,
      ]
    : MAIN_CANTEEN_CONFIG.scale;

  // Match MainCanteen's internal +PI/2 rotation
  // Outdoor tables in MainCanteen.jsx are at: [-11, 13.8], [-4.5, 14.2], [8.5, 14.0], [13.0, 13.6]
  // Occupy 3 tables and leave the 4th ([13.0, 13.6]) available!
  const tableGroups = [
    {
      tx: -11,
      tz: 13.8,
      diners: [
        { id: 'klc-eat-1', ox: 0, oz: 0.9, rot: Math.PI, gender: 'male', top: '#2563eb' },
        { id: 'klc-eat-2', ox: 0, oz: -0.9, rot: 0, gender: 'female', top: '#e11d48' },
      ],
    },
    {
      tx: -4.5,
      tz: 14.2,
      diners: [
        { id: 'klc-eat-3', ox: 0, oz: 0.9, rot: Math.PI, gender: 'female', top: '#0f766e' },
        { id: 'klc-eat-4', ox: 0, oz: -0.9, rot: 0, gender: 'male', top: '#ea580c' },
      ],
    },
    {
      tx: 8.5,
      tz: 14.0,
      diners: [
        { id: 'klc-eat-5', ox: 0, oz: 0.9, rot: Math.PI, gender: 'male', top: '#7c3aed' },
        { id: 'klc-eat-6', ox: 0, oz: -0.9, rot: 0, gender: 'female', top: '#0284c7' },
      ],
    },
  ];

  // Queue in front of service counter (service counter is at x=1.8, z=6.35)
  const queue = [
    { id: 'klc-q1', pos: [1.5, 0.16, 7.6], mode: 'talk', top: '#dc2626', gender: 'male' },
    { id: 'klc-q2', pos: [1.5, 0.16, 9.0], mode: 'phone', top: '#2563eb', gender: 'female' },
    { id: 'klc-q3', pos: [1.5, 0.16, 10.4], mode: 'idle', top: '#0f766e', gender: 'male' },
  ];

  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <group rotation={[0, Math.PI / 2, 0]} scale={[scale[0], 1, scale[2]]}>
        {/* Staff behind service counter */}
        <StudentNPC
          id="klc-staff-1"
          gender="male"
          topColor="#f8fafc"
          bottomColor="#1e293b"
          initialPosition={[0.5, 0.16, 5.2]}
          initialRotation={0}
          onTick={(_, t) => ({ mode: 'serve', phase: t })}
        />
        <StudentNPC
          id="klc-staff-2"
          gender="female"
          topColor="#f8fafc"
          bottomColor="#1e293b"
          initialPosition={[3.5, 0.16, 5.2]}
          initialRotation={0}
          onTick={(_, t) => ({ mode: 'serve', phase: t + 1.5 })}
        />

        {/* Queue facing service counter (-Z -> rotation Math.PI) */}
        {queue.map((q, idx) => (
          <StudentNPC
            key={q.id}
            id={q.id}
            gender={q.gender}
            topColor={q.top}
            bottomColor="#1e293b"
            hasBackpack
            initialPosition={q.pos}
            initialRotation={Math.PI}
            onTick={(_, t) => ({ mode: q.mode, phase: t + idx * 0.8 })}
          />
        ))}

        {/* Occupied Dining Tables with Friends & Food Props */}
        {tableGroups.map((tg, ti) => (
          <group key={`tg-${ti}`}>
            <TableFoodProps position={[tg.tx - 0.35, 0.93, tg.tz]} />
            <TableFoodProps position={[tg.tx + 0.35, 0.93, tg.tz]} />
            {tg.diners.map((d, di) => (
              <StudentNPC
                key={d.id}
                id={d.id}
                gender={d.gender}
                topColor={d.top}
                bottomColor="#1e293b"
                initialPosition={[tg.tx + d.ox, 0.16, tg.tz + d.oz]}
                initialRotation={d.rot}
                onTick={(_, t) => ({ mode: 'eat', phase: t + di * 1.2 + ti })}
              />
            ))}
          </group>
        ))}

        {/* Student entering/exiting along entrance pathway carrying food tray */}
        <StudentNPC
          id="klc-tray-walker"
          gender="female"
          topColor="#e11d48"
          bottomColor="#1e293b"
          prop="tray"
          initialPosition={[-1.5, 0.16, 12]}
          onTick={(grp, t) => {
            const z = 13.5 + Math.sin(t * 0.35) * 6.5;
            grp.position.set(-1.5, 0.16, z);
            grp.rotation.y = Math.cos(t * 0.35) > 0 ? 0 : Math.PI;
            return { mode: 'walk', phase: t };
          }}
        />
      </group>
    </group>
  );
}

export default function CanteenActivities() {
  return (
    <group name="campus-canteen-activities">
      <SateeshCanteenLife />
      <KLMainCanteenLife />
    </group>
  );
}
