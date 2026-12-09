import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import StudentNPC from './StudentNPC.jsx';
import { useGameStore } from '../../store/gameStore.js';
import { useMissionStore } from '../../store/missionStore.js';

const INTERACT_RADIUS = 3.8;

/**
 * All 14 story interactables mapped to exact npcId, npcName, and targetPosition
 * from src/data/missions.js.
 */
export const STORY_INTERACTABLES = [
  {
    npcId: 'main_gate_security',
    npcName: 'Main Gate Security Officer',
    label: 'Main Gate Security Officer',
    position: [-373.5, 0.12, -14.8],
    radius: 4.0,
    badge: 'GATE SECURITY',
    alwaysShowBadge: true,
    skipMesh: true, // Uses guard-main-gate-south in CampusLife.jsx
  },
  {
    npcId: 'fee_cabin_staff',
    npcName: 'Fee Cabin Officer',
    label: 'Fee Cabin Officer',
    position: [-265.5, 0.12, 132.0],
    meshPosition: [-265.5, 0.14, 131.7],
    rotationY: Math.PI,
    radius: 4.2,
    gender: 'male',
    topColor: '#1e3a8a',
    bottomColor: '#0f172a',
    badge: 'FEE COUNTER',
  },
  {
    npcId: 'id_card_counter',
    npcName: 'ID Card Counter Staff',
    label: 'ID Card Collection Counter',
    position: [-271.2, 0.12, 132.0],
    meshPosition: [-271.2, 0.12, 132.9],
    rotationY: Math.PI,
    gender: 'female',
    topColor: '#0f766e',
    bottomColor: '#1e293b',
    badge: 'ID CARD COUNTER',
  },
  {
    npcId: 'hod_outside_cse',
    npcName: 'HOD (Outside CSE Block)',
    label: 'HOD (Outside CSE Block)',
    position: [-246, 0.12, 162],
    rotationY: -Math.PI / 4,
    gender: 'male',
    topColor: '#1e293b',
    bottomColor: '#334155',
    badge: 'HOD',
    alwaysShowBadge: true,
  },
  {
    npcId: 'hod_office_cse',
    npcName: 'CSE HOD Office',
    label: 'CSE HOD Office',
    position: [-216, 0.12, 192],
    meshPosition: [-216, 0.12, 193.2],
    rotationY: Math.PI,
    gender: 'male',
    topColor: '#1e293b',
    bottomColor: '#0f172a',
    badge: 'HOD OFFICE',
  },
  {
    npcId: 'senior_student',
    npcName: 'Senior Student',
    label: 'Senior Student',
    prompt: 'Press E to Talk',
    position: [14, 0.12, 22],
    rotationY: Math.PI / 4,
    gender: 'male',
    topColor: '#7c3aed',
    bottomColor: '#1e293b',
    hasBackpack: true,
    badge: 'SENIOR',
  },
  {
    npcId: 'library_librarian',
    npcName: 'Central Librarian',
    label: 'Central Librarian',
    position: [-198, 0.12, 26],
    meshPosition: [-198, 0.12, 27.1],
    rotationY: Math.PI,
    gender: 'female',
    topColor: '#0e7490',
    bottomColor: '#1e293b',
    badge: 'LIBRARIAN',
  },
  {
    npcId: 'main_canteen_staff',
    npcName: 'Main Canteen Staff',
    label: 'Main Canteen Staff',
    position: [20, 0.12, 29],
    meshPosition: [20, 0.12, 30.1],
    rotationY: Math.PI,
    gender: 'male',
    topColor: '#b91c1c',
    bottomColor: '#1e293b',
    prop: 'tray',
    badge: 'CANTEEN',
  },
  {
    npcId: 'recreation_friends',
    npcName: 'Aarav Sharma (CSE)',
    label: 'Aarav Sharma (Recreation Zone)',
    position: [-110, 0.12, 28],
    rotationY: -Math.PI / 2,
    gender: 'male',
    topColor: '#2563eb',
    bottomColor: '#334155',
    hasBackpack: true,
    badge: 'FRIENDS',
  },
  {
    npcId: 'library_lawn_friends',
    npcName: 'Priya & Rohan',
    label: 'Priya & Rohan (Library Lawn)',
    position: [-195, 0.12, -55],
    rotationY: Math.PI / 3,
    gender: 'female',
    topColor: '#db2777',
    bottomColor: '#1e293b',
    hasBackpack: true,
    badge: 'FRIENDS',
  },
  {
    npcId: 'cricket_coach',
    npcName: 'Cricket Coach',
    label: 'Cricket Coach',
    position: [47.1, 0.12, -105],
    rotationY: -Math.PI / 2,
    gender: 'male',
    topColor: '#047857',
    bottomColor: '#f8fafc',
    prop: 'bat',
    badge: 'CRICKET COACH',
  },
  {
    npcId: 'basketball_coach',
    npcName: 'Basketball Captain',
    label: 'Basketball Captain',
    position: [-117.7, 0.12, -165.8],
    rotationY: Math.PI / 4,
    gender: 'male',
    topColor: '#ea580c',
    bottomColor: '#1e293b',
    badge: 'BASKETBALL',
  },
  {
    npcId: 'auditorium_oat',
    npcName: 'Cultural Fest Coordinator',
    label: 'Cultural Fest Coordinator',
    position: [-126, 0.12, 105],
    rotationY: Math.PI,
    gender: 'female',
    topColor: '#9333ea',
    bottomColor: '#0f172a',
    badge: 'AUDITORIUM / OAT',
  },
  {
    npcId: 'herbal_garden',
    npcName: 'Eco Club Guide',
    label: 'Eco Club Guide (Herbal Garden)',
    position: [350, 0.12, -70],
    rotationY: -Math.PI / 2,
    gender: 'female',
    topColor: '#15803d',
    bottomColor: '#334155',
    badge: 'HERBAL GARDEN',
  },
];

function IdCardCounterProp() {
  return (
    <group position={[-271.2, 0.12, 132.0]}>
      {/* Counter Desk */}
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.8, 1.1, 0.9]} />
        <meshStandardMaterial color="#1e3a8a" roughness={0.7} />
      </mesh>
      <mesh position={[0, 1.12, 0]} castShadow>
        <boxGeometry args={[3.0, 0.08, 1.05]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.4} />
      </mesh>
      {/* Monitor & ID Printer */}
      <mesh position={[-0.6, 1.38, 0.1]} castShadow>
        <boxGeometry args={[0.55, 0.38, 0.05]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} />
      </mesh>
      <mesh position={[0.6, 1.28, 0.05]} castShadow>
        <boxGeometry args={[0.45, 0.24, 0.36]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.5} />
      </mesh>
    </group>
  );
}

function HodOfficeProp() {
  return (
    <group position={[-216, 0.12, 192]}>
      {/* Executive Desk */}
      <mesh position={[0, 0.42, 0.2]} castShadow receiveShadow>
        <boxGeometry args={[2.6, 0.84, 1.1]} />
        <meshStandardMaterial color="#78350f" roughness={0.6} />
      </mesh>
      {/* Desk Top */}
      <mesh position={[0, 0.86, 0.2]} castShadow>
        <boxGeometry args={[2.8, 0.07, 1.25]} />
        <meshStandardMaterial color="#92400e" roughness={0.5} />
      </mesh>
      {/* Stacked Admission Documents */}
      <mesh position={[-0.65, 0.94, 0.1]} castShadow>
        <boxGeometry args={[0.35, 0.1, 0.42]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.8} />
      </mesh>
      <mesh position={[-0.62, 1.01, 0.12]} rotation={[0, 0.15, 0]} castShadow>
        <boxGeometry args={[0.32, 0.05, 0.4]} />
        <meshStandardMaterial color="#fef08a" roughness={0.8} />
      </mesh>
      {/* Office Chair */}
      <mesh position={[0, 0.5, 1.15]} castShadow>
        <boxGeometry args={[0.56, 0.09, 0.54]} />
        <meshStandardMaterial color="#1e293b" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.9, 1.4]} castShadow>
        <boxGeometry args={[0.54, 0.72, 0.09]} />
        <meshStandardMaterial color="#1e293b" roughness={0.7} />
      </mesh>
    </group>
  );
}

function LibraryBookshelfProp() {
  const bookColors = ['#dc2626', '#2563eb', '#16a34a', '#d97706', '#7c3aed', '#0284c7'];
  return (
    <group position={[-198, 0.12, 26]}>
      {/* Librarian Desk */}
      <mesh position={[0, 0.45, 0.2]} castShadow receiveShadow>
        <boxGeometry args={[2.4, 0.9, 0.85]} />
        <meshStandardMaterial color="#78350f" roughness={0.65} />
      </mesh>
      {/* Bookshelf Behind Librarian */}
      <group position={[0, 0, 2.0]}>
        <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.8, 2.3, 0.45]} />
          <meshStandardMaterial color="#451a03" roughness={0.75} />
        </mesh>
        {[0.55, 1.15, 1.75].map((shelfY, si) => (
          <group key={si} position={[0, shelfY, -0.15]}>
            {bookColors.map((c, bi) => (
              <mesh key={bi} position={[-1.0 + bi * 0.4, 0.16, 0]}>
                <boxGeometry args={[0.28, 0.32, 0.22]} />
                <meshStandardMaterial color={c} roughness={0.7} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    </group>
  );
}

function MainCanteenTableProp() {
  return (
    <group position={[20, 0.12, 29]}>
      {/* Student Table & Serving Counter */}
      <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 0.84, 1.0]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.5} />
      </mesh>
      <mesh position={[-0.45, 0.88, -0.15]} castShadow>
        <cylinderGeometry args={[0.16, 0.12, 0.06, 10]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.4} />
      </mesh>
      <mesh position={[0.45, 0.92, 0.1]} castShadow>
        <cylinderGeometry args={[0.06, 0.05, 0.16, 8]} />
        <meshStandardMaterial color="#dc2626" roughness={0.4} />
      </mesh>
    </group>
  );
}

export default function StoryNPCs() {
  const currentTask = useMissionStore((s) => s.getCurrentTask());
  const activeNpcId = currentTask?.npcId || null;
  const accumRef = useRef(0);
  const lastNearbyIdRef = useRef(null);

  useFrame((_, delta) => {
    accumRef.current += Math.min(delta, 0.1);
    if (accumRef.current < 0.12) return;
    accumRef.current = 0;

    const gameState = useGameStore.getState();
    if (gameState.phase !== 'playing') return;

    const pos = gameState.playerPosition;
    if (!pos || pos.length < 3) return;

    const px = pos[0];
    const pz = pos[2];

    let closest = null;
    let closestDist = Infinity;

    for (let i = 0; i < STORY_INTERACTABLES.length; i += 1) {
      const item = STORY_INTERACTABLES[i];
      const maxRadius = item.radius ?? INTERACT_RADIUS;
      const dx = px - item.position[0];
      const dz = pz - item.position[2];
      const dist = Math.hypot(dx, dz);
      if (dist <= maxRadius && dist < closestDist) {
        closestDist = dist;
        closest = item;
      }
    }

    const nextId = closest ? closest.npcId : null;
    if (lastNearbyIdRef.current !== nextId) {
      lastNearbyIdRef.current = nextId;
      const missionStore = useMissionStore.getState();
      if (closest) {
        missionStore.setNearbyInteractable({
          npcId: closest.npcId,
          npcName: closest.npcName,
          name: closest.npcName,
          label: closest.label,
          prompt: closest.prompt || null,
          position: closest.position,
        });
      } else {
        missionStore.setNearbyInteractable(null);
      }
    }
  });

  return (
    <group name="story-npcs">
      {/* Interactive Props */}
      <IdCardCounterProp />
      <HodOfficeProp />
      <LibraryBookshelfProp />
      <MainCanteenTableProp />

      {/* Extra Companion NPCs for Friend Groups */}
      <StudentNPC
        id="story-recreation-friend-2"
        gender="female"
        topColor="#0284c7"
        bottomColor="#1e293b"
        initialPosition={[-108.6, 0.12, 27.6]}
        initialRotation={Math.PI / 2}
        onTick={(_, t) => ({ mode: 'talk', phase: t + 1.2 })}
      />
      <StudentNPC
        id="story-lawn-friend-2"
        gender="male"
        topColor="#16a34a"
        bottomColor="#0f172a"
        initialPosition={[-193.5, 0.12, -55.4]}
        initialRotation={-Math.PI / 2}
        onTick={(_, t) => ({ mode: 'talk', phase: t + 0.7 })}
      />

      {/* All 14 Story Interactables */}
      {STORY_INTERACTABLES.map((npc) => {
        const isTarget = activeNpcId === npc.npcId;
        const showBadge = Boolean(npc.alwaysShowBadge || isTarget);
        const meshPos = npc.meshPosition || npc.position;

        return (
          <group key={npc.npcId}>
            {!npc.skipMesh && (
              <StudentNPC
                id={`story-${npc.npcId}`}
                gender={npc.gender}
                topColor={npc.topColor}
                bottomColor={npc.bottomColor}
                hasBackpack={Boolean(npc.hasBackpack)}
                prop={npc.prop || null}
                initialPosition={meshPos}
                initialRotation={npc.rotationY || 0}
                onTick={(_, t) => ({ mode: 'idle', phase: t })}
              />
            )}

            {/* Subtle Ground Ring for Active Objective */}
            {isTarget && (
              <mesh
                position={[npc.position[0], 0.15, npc.position[2]]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <ringGeometry args={[1.1, 1.35, 32]} />
                <meshBasicMaterial color="#facc15" transparent opacity={0.85} />
              </mesh>
            )}

            {/* Floating Role / HOD Badge */}
            {showBadge && (
              <Html
                position={[meshPos[0], meshPos[1] + 2.25, meshPos[2]]}
                center
                distanceFactor={18}
                style={{ pointerEvents: 'none' }}
              >
                <div
                  style={{
                    background: isTarget ? 'rgba(180, 83, 9, 0.94)' : 'rgba(15, 23, 42, 0.88)',
                    color: '#ffffff',
                    padding: '3px 8px',
                    borderRadius: '6px',
                    fontSize: '11px',
                    fontWeight: 700,
                    whiteSpace: 'nowrap',
                    border: isTarget
                      ? '1px solid #fde047'
                      : '1px solid rgba(148, 163, 184, 0.45)',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.35)',
                  }}
                >
                  {npc.badge || npc.npcName}
                </div>
              </Html>
            )}
          </group>
        );
      })}
    </group>
  );
}
