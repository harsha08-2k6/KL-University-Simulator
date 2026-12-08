import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { SPORTS_ACTIVITIES } from '../../data/campusNPCs.js';
import StudentNPC from './StudentNPC.jsx';

function AnimatedBall({ color, radius, onAnimate }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (ref.current && onAnimate) {
      onAnimate(ref.current, clock.getElapsedTime());
    }
  });
  return (
    <mesh ref={ref} castShadow>
      <sphereGeometry args={[radius, 10, 10]} />
      <meshStandardMaterial color={color} roughness={0.5} />
    </mesh>
  );
}

function CricketActivity({ activity }) {
  const [cx, cz] = activity.center;
  return (
    <group>
      {activity.players.map((p) => (
        <StudentNPC
          key={p.id}
          id={p.id}
          gender={p.gender}
          topColor={p.topColor}
          bottomColor={p.bottomColor}
          skinTone={p.skinTone}
          hairColor={p.hairColor}
          prop={p.prop || null}
          initialPosition={[cx + p.offset[0], 0, cz + p.offset[1]]}
          initialRotation={p.rot || 0}
          onTick={(grp, t) => {
            if (p.role === 'bowler') {
              const cycle = (t * 0.45) % 1;
              grp.position.z = cz + 18 - cycle * 10;
              grp.rotation.y = Math.PI;
              return { mode: cycle < 0.75 ? 'run' : 'swing', phase: t };
            }
            if (p.role === 'batter') {
              return { mode: Math.sin(t * 1.4) > 0.6 ? 'swing' : 'idle', phase: t };
            }
            if (p.role === 'runner') {
              const runZ = Math.sin(t * 0.9) * 6;
              grp.position.z = cz + runZ;
              grp.rotation.y = Math.cos(t * 0.9) > 0 ? 0 : Math.PI;
              return { mode: 'run', phase: t };
            }
            // Fielder subtle alert stance
            grp.position.x = cx + p.offset[0] + Math.sin(t * 0.8 + p.offset[1]) * 1.2;
            return { mode: 'idle', phase: t };
          }}
        />
      ))}
      <AnimatedBall
        color="#b91c1c"
        radius={0.22}
        onAnimate={(ball, t) => {
          const cycle = (t * 0.45) % 1;
          const z = 8 - cycle * 18;
          const y = 0.25 + Math.abs(Math.sin(cycle * Math.PI * 2)) * 1.3;
          ball.position.set(cx, y, cz + z);
        }}
      />
    </group>
  );
}

function BasketballActivity({ activity }) {
  const [cx, cz] = activity.center;
  return (
    <group>
      {activity.players.map((p) => (
        <StudentNPC
          key={p.id}
          id={p.id}
          gender={p.gender}
          topColor={p.topColor}
          bottomColor={p.bottomColor}
          skinTone={p.skinTone}
          hairColor={p.hairColor}
          initialPosition={[cx + p.offset[0], 0, cz + p.offset[1]]}
          onTick={(grp, t) => {
            const dx = Math.cos(t * 1.1 + p.phase) * p.amp[0];
            const dz = Math.sin(t * 1.4 + p.phase) * p.amp[1];
            const vx = -Math.sin(t * 1.1 + p.phase) * p.amp[0];
            const vz = Math.cos(t * 1.4 + p.phase) * p.amp[1];
            grp.position.set(cx + p.offset[0] + dx, 0, cz + p.offset[1] + dz);
            grp.rotation.y = Math.atan2(vx, vz);
            return { mode: 'run', phase: t + p.phase };
          }}
        />
      ))}
      <AnimatedBall
        color="#ea580c"
        radius={0.28}
        onAnimate={(ball, t) => {
          const x = Math.sin(t * 1.2) * (activity.width * 0.34);
          const z = Math.cos(t * 1.7) * 3.5;
          const y = 0.3 + Math.abs(Math.sin(t * 4.2)) * 2.2;
          ball.position.set(cx + x, y, cz + z);
        }}
      />
    </group>
  );
}

function NetCourtActivity({ activity, ballColor, ballRadius, maxArc }) {
  const [cx, cz] = activity.center;
  return (
    <group>
      {activity.players.map((p) => (
        <StudentNPC
          key={p.id}
          id={p.id}
          gender={p.gender}
          topColor={p.topColor}
          bottomColor={p.bottomColor}
          skinTone={p.skinTone}
          hairColor={p.hairColor}
          prop={p.prop || null}
          initialPosition={[cx + p.offset[0], 0, cz + p.offset[1]]}
          initialRotation={p.side < 0 ? Math.PI / 2 : -Math.PI / 2}
          onTick={(grp, t) => {
            const moveZ = Math.sin(t * 1.6 + p.phase) * 2.2;
            const moveX = Math.cos(t * 1.2 + p.phase) * 1.4;
            grp.position.set(cx + p.offset[0] + moveX, 0, cz + p.offset[1] + moveZ);
            grp.rotation.y = p.side < 0 ? Math.PI / 2 : -Math.PI / 2;
            if (activity.type === 'volleyball' && Math.sin(t * 2.4 + p.phase) > 0.82) {
              return { mode: 'jump', phase: t + p.phase };
            }
            if (p.prop === 'racket' && Math.sin(t * 2.2 + p.phase) > 0.5) {
              return { mode: 'swing', phase: t + p.phase };
            }
            return { mode: 'walk', phase: t + p.phase };
          }}
        />
      ))}
      <AnimatedBall
        color={ballColor}
        radius={ballRadius}
        onAnimate={(ball, t) => {
          const halfSpan = activity.width * 0.36;
          const s = Math.sin(t * 2.1);
          const x = s * halfSpan;
          const y = 1.6 + Math.cos(t * 2.1) * 0.2 + (1 - s * s) * maxArc;
          const z = Math.sin(t * 1.1) * 2.2;
          ball.position.set(cx + x, y, cz + z);
        }}
      />
    </group>
  );
}

function PoolActivity({ activity }) {
  const [cx, cz] = activity.center;
  return (
    <group>
      {activity.players.map((p) => (
        <StudentNPC
          key={p.id}
          id={p.id}
          gender={p.gender}
          topColor={p.topColor}
          bottomColor={p.bottomColor}
          skinTone={p.skinTone}
          hairColor={p.hairColor}
          initialPosition={[cx + p.offset[0], 0, cz + p.offset[1]]}
          onTick={(grp, t) => {
            if (p.role === 'lifeguard') {
              return { mode: 'idle', phase: t };
            }
            const x = Math.sin(t * 0.55 + p.phase) * (activity.width * 0.36);
            grp.position.set(cx + x, -0.85, cz + p.offset[1]);
            grp.rotation.y = Math.cos(t * 0.55 + p.phase) > 0 ? Math.PI / 2 : -Math.PI / 2;
            return { mode: 'walk', phase: t };
          }}
        />
      ))}
    </group>
  );
}

export default function SportsActivities() {
  return (
    <group name="campus-sports-activities">
      {SPORTS_ACTIVITIES.map((act) => {
        if (act.type === 'cricket') return <CricketActivity key={act.id} activity={act} />;
        if (act.type === 'basketball') return <BasketballActivity key={act.id} activity={act} />;
        if (act.type === 'volleyball') {
          return (
            <NetCourtActivity
              key={act.id}
              activity={act}
              ballColor="#f8fafc"
              ballRadius={0.24}
              maxArc={2.6}
            />
          );
        }
        if (act.type === 'badminton') {
          return (
            <NetCourtActivity
              key={act.id}
              activity={act}
              ballColor="#ffffff"
              ballRadius={0.14}
              maxArc={2.2}
            />
          );
        }
        if (act.type === 'tennis') {
          return (
            <NetCourtActivity
              key={act.id}
              activity={act}
              ballColor="#bef264"
              ballRadius={0.16}
              maxArc={1.8}
            />
          );
        }
        if (act.type === 'pool') return <PoolActivity key={act.id} activity={act} />;
        return null;
      })}
    </group>
  );
}
