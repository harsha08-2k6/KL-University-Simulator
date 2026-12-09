import React, { useMemo } from 'react';
import {
  PERIMETER_WALL_CORNERS,
  PERIMETER_WALL_SEGMENTS,
} from '../../data/perimeterWall.js';

const WALL_HEIGHT = 2.8;
const WALL_THICK = 0.45;
const PILLAR_SPACING = 12;

/**
 * Realistic continuous university compound wall around the KL University campus
 * with embedded foundation, plastered wall body, terracotta coping cap,
 * regular intermediate pillars, and stronger corner pillars.
 */
export default function PerimeterWall() {
  const intermediatePillars = useMemo(() => {
    const list = [];
    for (const seg of PERIMETER_WALL_SEGMENTS) {
      const count = Math.floor(seg.length / PILLAR_SPACING);
      if (count < 2) continue;
      for (let k = 1; k < count; k += 1) {
        const t = k / count;
        const px = seg.start[0] + (seg.end[0] - seg.start[0]) * t;
        const pz = seg.start[1] + (seg.end[1] - seg.start[1]) * t;
        list.push({
          key: `${seg.id}-p-${k}`,
          pos: [px, 0, pz],
          angleY: seg.angleY,
        });
      }
    }
    return list;
  }, []);

  return (
    <group name="campus-perimeter-wall">
      {/* Wall Segments */}
      {PERIMETER_WALL_SEGMENTS.map((seg) => (
        <group
          key={seg.id}
          position={seg.center}
          rotation={[0, seg.angleY, 0]}
        >
          {/* Embedded Concrete Foundation Plinth */}
          <mesh position={[0, 0.14, 0]} receiveShadow>
            <boxGeometry args={[seg.length, 0.48, WALL_THICK + 0.18]} />
            <meshStandardMaterial color="#78716c" roughness={0.92} />
          </mesh>

          {/* Main Plastered Compound Wall Body */}
          <mesh position={[0, WALL_HEIGHT / 2 + 0.12, 0]} castShadow receiveShadow>
            <boxGeometry args={[seg.length, WALL_HEIGHT - 0.2, WALL_THICK]} />
            <meshStandardMaterial color="#e8dfd1" roughness={0.85} />
          </mesh>

          {/* Terracotta Coping Cap */}
          <mesh position={[0, WALL_HEIGHT + 0.08, 0]} castShadow>
            <boxGeometry args={[seg.length + 0.1, 0.16, WALL_THICK + 0.14]} />
            <meshStandardMaterial color="#7a1820" roughness={0.65} />
          </mesh>
        </group>
      ))}

      {/* Regular Intermediate Pillars every ~12m */}
      {intermediatePillars.map((p) => (
        <group key={p.key} position={p.pos} rotation={[0, p.angleY, 0]}>
          <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.65, 3.05, 0.65]} />
            <meshStandardMaterial color="#d6ccb8" roughness={0.82} />
          </mesh>
          <mesh position={[0, 3.1, 0]} castShadow>
            <boxGeometry args={[0.78, 0.16, 0.78]} />
            <meshStandardMaterial color="#7a1820" roughness={0.65} />
          </mesh>
        </group>
      ))}

      {/* Stronger Corner Pillars at Every Vertex */}
      {PERIMETER_WALL_CORNERS.map((pos, idx) => (
        <group key={`corner-${idx}`} position={pos}>
          <mesh position={[0, 0.2, 0]} receiveShadow>
            <boxGeometry args={[1.05, 0.5, 1.05]} />
            <meshStandardMaterial color="#64748b" roughness={0.9} />
          </mesh>
          <mesh position={[0, 1.62, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.85, 3.25, 0.85]} />
            <meshStandardMaterial color="#d6ccb8" roughness={0.8} />
          </mesh>
          <mesh position={[0, 3.32, 0]} castShadow>
            <boxGeometry args={[1.0, 0.2, 1.0]} />
            <meshStandardMaterial color="#7a1820" roughness={0.6} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
