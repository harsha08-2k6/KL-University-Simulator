import React, { useMemo } from 'react';
import * as THREE from 'three';
import { ROADS, PARKING_AREAS } from '../../data/roads.js';

function buildRoadSegments(points) {
  const segments = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [x1, z1] = points[i];
    const [x2, z2] = points[i + 1];
    const dx = x2 - x1;
    const dz = z2 - z1;
    const length = Math.hypot(dx, dz);
    if (length < 0.01) continue;
    const angle = Math.atan2(dx, dz);
    segments.push({
      cx: (x1 + x2) / 2,
      cz: (z1 + z2) / 2,
      length,
      angle,
      x1,
      z1,
      x2,
      z2,
    });
  }
  return segments;
}

function buildDashedMarkings(segments, dashLen = 4.5, gapLen = 4.5) {
  const dashes = [];
  const step = dashLen + gapLen;
  for (const seg of segments) {
    const ux = (seg.x2 - seg.x1) / seg.length;
    const uz = (seg.z2 - seg.z1) / seg.length;
    for (let d = dashLen / 2 + 1; d < seg.length - dashLen / 2 - 1; d += step) {
      dashes.push({
        x: seg.x1 + ux * d,
        z: seg.z1 + uz * d,
        angle: seg.angle,
        length: dashLen,
      });
    }
  }
  return dashes;
}

function BusModel({ position, rotation = 0 }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* Main yellow bus body */}
      <mesh position={[0, 1.75, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.5, 2.3, 8.8]} />
        <meshStandardMaterial color="#eab308" roughness={0.42} metalness={0.18} />
      </mesh>
      {/* White roof cap */}
      <mesh position={[0, 2.95, 0]} castShadow>
        <boxGeometry args={[2.3, 0.2, 8.4]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.5} />
      </mesh>
      {/* Dark tinted side & front windows */}
      <mesh position={[0, 2.05, 0.2]}>
        <boxGeometry args={[2.56, 0.85, 7.6]} />
        <meshStandardMaterial color="#1e293b" roughness={0.2} metalness={0.5} />
      </mesh>
      <mesh position={[0, 2.0, 4.42]}>
        <boxGeometry args={[2.2, 1.0, 0.08]} />
        <meshStandardMaterial color="#0f172a" roughness={0.18} metalness={0.6} />
      </mesh>
      {/* Wheels */}
      {[
        [-1.15, 0.45, 2.7],
        [1.15, 0.45, 2.7],
        [-1.15, 0.45, -2.7],
        [1.15, 0.45, -2.7],
      ].map((pos, idx) => (
        <mesh key={idx} position={pos} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.45, 0.45, 0.32, 12]} />
          <meshStandardMaterial color="#18181b" roughness={0.85} />
        </mesh>
      ))}
    </group>
  );
}

function CarModel({ position, rotation = 0, color = '#cbd5e1' }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, 0.65, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.8, 0.75, 4.1]} />
        <meshStandardMaterial color={color} roughness={0.38} metalness={0.35} />
      </mesh>
      <mesh position={[0, 1.18, -0.2]} castShadow>
        <boxGeometry args={[1.55, 0.55, 2.1]} />
        <meshStandardMaterial color="#334155" roughness={0.22} metalness={0.5} />
      </mesh>
    </group>
  );
}

export default function Roads({
  roads = ROADS,
  parkingAreas = PARKING_AREAS,
  onSelectRoad = null,
}) {
  const roadData = useMemo(() => {
    return roads.map((road) => {
      const segments = buildRoadSegments(road.points);
      const isWalkway = road.type === 'walkway';
      const curbMargin = road.type === 'highway' ? 2.8 : road.type === 'main' ? 2.4 : isWalkway ? 0.8 : 1.6;
      const curbWidth = road.width + curbMargin;
      const dashes = road.hasMarkings ? buildDashedMarkings(segments) : [];

      const asphaltColor =
        road.type === 'highway'
          ? '#2f343b'
          : road.type === 'main'
            ? '#383e47'
            : isWalkway
              ? '#b4a998'
              : '#444a54';

      const curbColor = isWalkway ? '#9a9082' : '#c0c4ca';

      return {
        ...road,
        segments,
        curbWidth,
        dashes,
        asphaltColor,
        curbColor,
      };
    });
  }, [roads]);

  const busPositions = useMemo(() => {
    const buses = [];
    // Two neat rows of buses inside ne-bus-yard (width 96, depth 44)
    const cols = [-36, -24, -12, 0, 12, 24, 36];
    for (const x of cols) {
      buses.push({ pos: [x, 0.14, -11], rot: 0 });
      if (x !== 0 && x !== 36) {
        buses.push({ pos: [x, 0.14, 11], rot: Math.PI });
      }
    }
    return buses;
  }, []);

  const carColors = ['#e2e8f0', '#64748b', '#94a3b8', '#3b82f6', '#ef4444', '#f8fafc'];

  return (
    <group name="campus-roads">
      {roadData.map((road) => (
        <group
          key={road.id}
          onClick={
            onSelectRoad
              ? (e) => {
                  e.stopPropagation();
                  onSelectRoad(road);
                }
              : undefined
          }
        >
          {/* Curbs / sidewalks */}
          {road.segments.map((seg, idx) => (
            <mesh
              key={`curb-${idx}`}
              position={[seg.cx, 0.06, seg.cz]}
              rotation={[0, seg.angle, 0]}
              receiveShadow
            >
              <boxGeometry args={[road.curbWidth, 0.12, seg.length]} />
              <meshStandardMaterial color={road.curbColor} roughness={0.88} />
            </mesh>
          ))}
          {road.points.map(([px, pz], idx) => (
            <mesh key={`curb-cap-${idx}`} position={[px, 0.06, pz]} receiveShadow>
              <cylinderGeometry args={[road.curbWidth / 2, road.curbWidth / 2, 0.12, 16]} />
              <meshStandardMaterial color={road.curbColor} roughness={0.88} />
            </mesh>
          ))}

          {/* Asphalt / walkway surface */}
          {road.segments.map((seg, idx) => (
            <mesh
              key={`surf-${idx}`}
              position={[seg.cx, 0.12, seg.cz]}
              rotation={[0, seg.angle, 0]}
              receiveShadow
            >
              <boxGeometry args={[road.width, 0.12, seg.length]} />
              <meshStandardMaterial color={road.asphaltColor} roughness={0.85} metalness={0.04} />
            </mesh>
          ))}
          {road.points.map(([px, pz], idx) => (
            <mesh key={`surf-cap-${idx}`} position={[px, 0.12, pz]} receiveShadow>
              <cylinderGeometry args={[road.width / 2, road.width / 2, 0.12, 16]} />
              <meshStandardMaterial color={road.asphaltColor} roughness={0.85} metalness={0.04} />
            </mesh>
          ))}

          {/* Dashed center lane markings */}
          {road.dashes.map((dash, idx) => (
            <mesh
              key={`dash-${idx}`}
              position={[dash.x, 0.19, dash.z]}
              rotation={[-Math.PI / 2, 0, dash.angle]}
            >
              <planeGeometry args={[0.38, dash.length]} />
              <meshStandardMaterial color="#f1f5f9" roughness={0.6} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Parking Areas */}
      {PARKING_AREAS.map((area) => {
        const isBusYard = area.type === 'bus';
        const stallCount = Math.floor((area.width - 8) / (isBusYard ? 6 : 4.5));
        const stallSpacing = (area.width - 8) / Math.max(1, stallCount);

        return (
          <group
            key={area.id}
            position={[area.center[0], 0, area.center[1]]}
            rotation={[0, area.rotation || 0, 0]}
          >
            {/* Concrete curb border */}
            <mesh position={[0, 0.06, 0]} receiveShadow>
              <boxGeometry args={[area.width + 2, 0.12, area.depth + 2]} />
              <meshStandardMaterial color="#b8bcc2" roughness={0.88} />
            </mesh>
            {/* Asphalt lot */}
            <mesh position={[0, 0.11, 0]} receiveShadow>
              <boxGeometry args={[area.width, 0.1, area.depth]} />
              <meshStandardMaterial color="#3b414a" roughness={0.85} />
            </mesh>

            {/* Parking stall lines */}
            {Array.from({ length: stallCount + 1 }).map((_, idx) => {
              const lx = -(area.width - 8) / 2 + idx * stallSpacing;
              return (
                <React.Fragment key={idx}>
                  <mesh position={[lx, 0.17, -area.depth / 2 + 5.5]} rotation={[-Math.PI / 2, 0, 0]}>
                    <planeGeometry args={[0.2, 8]} />
                    <meshStandardMaterial color="#e2e8f0" roughness={0.6} />
                  </mesh>
                  <mesh position={[lx, 0.17, area.depth / 2 - 5.5]} rotation={[-Math.PI / 2, 0, 0]}>
                    <planeGeometry args={[0.2, 8]} />
                    <meshStandardMaterial color="#e2e8f0" roughness={0.6} />
                  </mesh>
                </React.Fragment>
              );
            })}

            {/* Yellow buses in NE Bus Yard */}
            {isBusYard &&
              busPositions.map((b, idx) => (
                <BusModel key={idx} position={b.pos} rotation={b.rot} />
              ))}

            {/* Sample parked cars in car lots */}
            {!isBusYard &&
              [-1, 0, 1, 2].map((slot, idx) => (
                <CarModel
                  key={idx}
                  position={[slot * 5.2 - 3, 0.16, -area.depth / 2 + 4.5]}
                  rotation={0}
                  color={carColors[idx % carColors.length]}
                />
              ))}
          </group>
        );
      })}
    </group>
  );
}
