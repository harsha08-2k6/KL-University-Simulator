import React, { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { SPORTS_FACILITIES } from '../../data/facilities.js';
import { useCampusStore } from '../../store/useCampusStore.js';

function CricketGround({ facility }) {
  const { width, depth, hasStands } = facility;
  const rx = width / 2;
  const rz = depth / 2;

  const boundaryGeo = useMemo(() => {
    const pts = [];
    const segs = 72;
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * (rx - 4), 0.12, Math.sin(a) * (rz - 4)));
    }
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, [rx, rz]);

  const standTiers = useMemo(() => {
    // 4 stepped spectator tiers along the western arc (-X side)
    const tiers = [];
    const arcAngles = [-0.65, -0.4, -0.15, 0.1, 0.35, 0.6];
    for (let t = 0; t < 4; t++) {
      const tierOffset = rx + 5 + t * 3.4;
      const tierHeight = 1.4 + t * 1.4;
      for (const a of arcAngles) {
        const x = -Math.cos(a) * tierOffset;
        const z = Math.sin(a) * (rz * 0.72);
        tiers.push({
          pos: [x, tierHeight / 2, z],
          rotY: -a,
          h: tierHeight,
          color: t % 2 === 0 ? '#d97706' : '#1e3a8a',
        });
      }
    }
    return tiers;
  }, [rx, rz]);

  return (
    <group>
      {/* Outer gravel/apron */}
      <mesh position={[0, 0.03, 0]} scale={[rx + 4, 1, rz + 4]} receiveShadow>
        <cylinderGeometry args={[1, 1, 0.06, 48]} />
        <meshStandardMaterial color="#8f8675" roughness={0.92} />
      </mesh>

      {/* Lush green oval turf */}
      <mesh position={[0, 0.08, 0]} scale={[rx, 1, rz]} receiveShadow>
        <cylinderGeometry args={[1, 1, 0.08, 48]} />
        <meshStandardMaterial color="#2f7d32" roughness={0.88} />
      </mesh>

      {/* Inner 30-yard mowing ring */}
      <mesh position={[0, 0.1, 0]} scale={[rx * 0.56, 1, rz * 0.56]} receiveShadow>
        <cylinderGeometry args={[1, 1, 0.06, 40]} />
        <meshStandardMaterial color="#388e3c" roughness={0.86} />
      </mesh>

      {/* White boundary line */}
      <line geometry={boundaryGeo}>
        <lineBasicMaterial color="#f8fafc" />
      </line>

      {/* Central brown/tan pitch */}
      <mesh position={[0, 0.13, 0]} receiveShadow>
        <boxGeometry args={[3.6, 0.04, 22]} />
        <meshStandardMaterial color="#c8a97e" roughness={0.9} />
      </mesh>
      {/* Pitch creases */}
      {[-9, 9].map((cz, i) => (
        <mesh key={i} position={[0, 0.16, cz]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[3.4, 0.18]} />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>
      ))}

      {/* Tiered west-side spectator stands */}
      {hasStands && (
        <group>
          {standTiers.map((tier, idx) => (
            <group key={idx} position={tier.pos} rotation={[0, tier.rotY, 0]}>
              <mesh castShadow receiveShadow>
                <boxGeometry args={[3.2, tier.h, 19]} />
                <meshStandardMaterial color="#cbd5e1" roughness={0.85} />
              </mesh>
              <mesh position={[0.2, tier.h / 2 + 0.12, 0]} castShadow>
                <boxGeometry args={[2.4, 0.24, 18.2]} />
                <meshStandardMaterial color={tier.color} roughness={0.7} />
              </mesh>
            </group>
          ))}
          {/* Pavilion canopy over central west stand */}
          <mesh position={[-rx - 12, 9.2, 0]} rotation={[0, 0, -0.12]} castShadow>
            <boxGeometry args={[14, 0.35, 58]} />
            <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.3} />
          </mesh>
        </group>
      )}
    </group>
  );
}

function BasketballCourt({ width, depth }) {
  const halfW = width / 2;
  const halfD = depth / 2;
  return (
    <group>
      {/* Concrete border */}
      <mesh position={[0, 0.05, 0]} receiveShadow>
        <boxGeometry args={[width + 2, 0.1, depth + 2]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.88} />
      </mesh>
      {/* Terracotta court surface */}
      <mesh position={[0, 0.11, 0]} receiveShadow>
        <boxGeometry args={[width, 0.08, depth]} />
        <meshStandardMaterial color="#b85335" roughness={0.78} />
      </mesh>
      {/* Blue keys at both ends */}
      {[-halfW + 3.2, halfW - 3.2].map((kx, i) => (
        <mesh key={i} position={[kx, 0.16, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[5.8, 4.9]} />
          <meshStandardMaterial color="#1e40af" roughness={0.75} />
        </mesh>
      ))}
      {/* White court lines */}
      <mesh position={[0, 0.17, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.18, depth - 0.6]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
      <mesh position={[0, 0.17, -halfD + 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width - 0.4, 0.18]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
      <mesh position={[0, 0.17, halfD - 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width - 0.4, 0.18]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
      <mesh position={[0, 0.17, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.8, 2.0, 28]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
      {/* Basketball hoops at both ends */}
      {[-1, 1].map((dir, i) => (
        <group key={i} position={[dir * (halfW - 0.8), 0.15, 0]}>
          <mesh position={[dir * 0.4, 1.7, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.14, 3.4, 8]} />
            <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.4} />
          </mesh>
          <mesh position={[-dir * 0.3, 3.1, 0]} castShadow>
            <boxGeometry args={[0.12, 1.1, 1.8]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.3} />
          </mesh>
          <mesh position={[-dir * 0.75, 2.85, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.28, 0.04, 8, 16]} />
            <meshStandardMaterial color="#ea580c" roughness={0.4} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function NetCourt({ width, depth, outerColor, innerColor, netHeight = 1.1 }) {
  const halfW = width / 2;
  const halfD = depth / 2;
  return (
    <group>
      <mesh position={[0, 0.05, 0]} receiveShadow>
        <boxGeometry args={[width + 2, 0.1, depth + 2]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.1, 0]} receiveShadow>
        <boxGeometry args={[width, 0.08, depth]} />
        <meshStandardMaterial color={outerColor} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.15, 0]} receiveShadow>
        <boxGeometry args={[width - 3.5, 0.04, depth - 3]} />
        <meshStandardMaterial color={innerColor} roughness={0.78} />
      </mesh>
      {/* Perimeter white lines */}
      <mesh position={[0, 0.18, -halfD + 1.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width - 3.5, 0.15]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
      <mesh position={[0, 0.18, halfD - 1.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width - 3.5, 0.15]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
      <mesh position={[-halfW + 1.8, 0.18, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.15, depth - 3]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
      <mesh position={[halfW - 1.8, 0.18, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.15, depth - 3]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
      {/* Net & posts */}
      {[-halfD + 1.3, halfD - 1.3].map((pz, i) => (
        <mesh key={i} position={[0, netHeight / 2 + 0.15, pz]} castShadow>
          <cylinderGeometry args={[0.08, 0.08, netHeight + 0.2, 8]} />
          <meshStandardMaterial color="#1e293b" metalness={0.5} />
        </mesh>
      ))}
      <mesh position={[0, netHeight * 0.65 + 0.15, 0]} castShadow>
        <boxGeometry args={[0.06, netHeight * 0.65, depth - 2.6]} />
        <meshStandardMaterial color="#e2e8f0" transparent opacity={0.72} roughness={0.6} />
      </mesh>
    </group>
  );
}

function SwimmingPool({ width, depth }) {
  return (
    <group>
      {/* Stone/tile deck border */}
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <boxGeometry args={[width + 5, 0.16, depth + 5]} />
        <meshStandardMaterial color="#dcd8cf" roughness={0.82} />
      </mesh>
      {/* Blue tiled pool basin */}
      <mesh position={[0, 0.14, 0]} receiveShadow>
        <boxGeometry args={[width, 0.1, depth]} />
        <meshStandardMaterial color="#0369a1" roughness={0.4} />
      </mesh>
      {/* Translucent reflective water surface */}
      <mesh position={[0, 0.22, 0]} receiveShadow>
        <boxGeometry args={[width - 0.6, 0.06, depth - 0.6]} />
        <meshStandardMaterial
          color="#38bdf8"
          roughness={0.12}
          metalness={0.55}
          transparent
          opacity={0.82}
        />
      </mesh>
      {/* Lane dividers */}
      {[-6, -2, 2, 6].map((lz, i) => (
        <mesh key={i} position={[0, 0.26, lz]}>
          <boxGeometry args={[width - 1.2, 0.08, 0.16]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#facc15' : '#f8fafc'} roughness={0.5} />
        </mesh>
      ))}
      {/* Starting blocks */}
      {[-6, -2, 2, 6].map((lz, i) => (
        <mesh key={`blk-${i}`} position={[-width / 2 - 0.6, 0.4, lz]} castShadow>
          <boxGeometry args={[0.7, 0.55, 0.7]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

export default function SportsFacilities({
  facilities = SPORTS_FACILITIES,
  onSelectFacility = null,
}) {
  const setSelectedLocation = useCampusStore((s) => s.setSelectedLocation);
  const flyTo = useCampusStore((s) => s.flyTo);
  const [hoveredId, setHoveredId] = useState(null);

  const handleClick = (e, facility) => {
    e.stopPropagation();
    if (onSelectFacility) {
      onSelectFacility(facility);
      return;
    }
    const [x, z] = facility.position;
    setSelectedLocation({ ...facility, category: 'sports' });
    flyTo([x + 65, 55, z + 80], [x, 0, z]);
  };

  return (
    <group name="sports-facilities">
      {facilities.map((facility) => {
        const [x, z] = facility.position;
        const isHovered = hoveredId === facility.id;

        return (
          <group
            key={facility.id}
            position={[x, 0, z]}
            rotation={[0, facility.rotation || 0, 0]}
            onClick={(e) => handleClick(e, facility)}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredId(facility.id);
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              setHoveredId(null);
              document.body.style.cursor = 'auto';
            }}
          >
            {facility.type === 'cricket' && <CricketGround facility={facility} />}
            {facility.type === 'basketball' && (
              <BasketballCourt width={facility.width} depth={facility.depth} />
            )}
            {facility.type === 'tennis' && (
              <NetCourt
                width={facility.width}
                depth={facility.depth}
                outerColor="#2d6a4f"
                innerColor="#1d5b79"
                netHeight={1.05}
              />
            )}
            {facility.type === 'volleyball' && (
              <NetCourt
                width={facility.width}
                depth={facility.depth}
                outerColor="#c86d44"
                innerColor="#d97745"
                netHeight={2.1}
              />
            )}
            {facility.type === 'badminton' && (
              <NetCourt
                width={facility.width}
                depth={facility.depth}
                outerColor="#1b7a50"
                innerColor="#228b5b"
                netHeight={1.5}
              />
            )}
            {facility.type === 'pool' && (
              <SwimmingPool width={facility.width} depth={facility.depth} />
            )}

            {isHovered && (
              <mesh position={[0, 0.35, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry
                  args={[
                    Math.max(facility.width, facility.depth) * 0.52,
                    Math.max(facility.width, facility.depth) * 0.55,
                    36,
                  ]}
                />
                <meshBasicMaterial color="#fbbf24" transparent opacity={0.7} />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}
