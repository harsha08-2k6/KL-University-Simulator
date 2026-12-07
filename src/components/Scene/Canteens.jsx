import React, { useMemo, useState } from 'react';
import { PLAZAS } from '../../data/facilities.js';
import { useCampusStore } from '../../store/useCampusStore.js';

/**
 * Shaded timber/steel pergola canopy structure with slatted rafters and shade panels.
 */
function ShadedPergola({ width, depth, position = [0, 0, 0], canopyColor = '#d9cbb8' }) {
  const height = 3.4;
  const colsX = width > 20 ? 3 : 2;
  const colsZ = 2;

  const postPositions = useMemo(() => {
    const pts = [];
    for (let ix = 0; ix < colsX; ix++) {
      const px = -width / 2 + (width * ix) / (colsX - 1);
      for (let iz = 0; iz < colsZ; iz++) {
        const pz = -depth / 2 + (depth * iz) / (colsZ - 1);
        pts.push([px, pz]);
      }
    }
    return pts;
  }, [width, depth, colsX, colsZ]);

  const rafterCount = Math.max(4, Math.floor(width / 2.2));
  const rafters = useMemo(() => {
    const arr = [];
    for (let i = 0; i < rafterCount; i++) {
      arr.push(-width / 2 + (width * i) / (rafterCount - 1));
    }
    return arr;
  }, [width, rafterCount]);

  return (
    <group position={position}>
      {/* Support Posts */}
      {postPositions.map(([px, pz], idx) => (
        <mesh key={idx} position={[px, height / 2, pz]} castShadow receiveShadow>
          <boxGeometry args={[0.28, height, 0.28]} />
          <meshStandardMaterial color="#4a3b32" roughness={0.75} />
        </mesh>
      ))}

      {/* Longitudinal Perimeter Beams */}
      {[-depth / 2, depth / 2].map((pz, idx) => (
        <mesh key={idx} position={[0, height, pz]} castShadow>
          <boxGeometry args={[width + 0.6, 0.26, 0.26]} />
          <meshStandardMaterial color="#5c4738" roughness={0.7} />
        </mesh>
      ))}

      {/* Slatted Pergola Rafters */}
      {rafters.map((rx, idx) => (
        <mesh key={idx} position={[rx, height + 0.18, 0]} castShadow>
          <boxGeometry args={[0.16, 0.18, depth + 0.8]} />
          <meshStandardMaterial color="#6e5340" roughness={0.75} />
        </mesh>
      ))}

      {/* Fabric Shade Canopy Panels */}
      <mesh position={[0, height + 0.29, 0]} castShadow receiveShadow>
        <boxGeometry args={[width - 0.4, 0.06, depth - 0.4]} />
        <meshStandardMaterial color={canopyColor} roughness={0.85} />
      </mesh>
    </group>
  );
}

/**
 * Outdoor cafe/picnic table with optional sun umbrella and 4 surrounding seats.
 */
function OutdoorTableSet({ position, hasUmbrella = true, umbrellaColor = '#b5483a' }) {
  return (
    <group position={position}>
      {/* Table Pedestal */}
      <mesh position={[0, 0.4, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.22, 0.8, 8]} />
        <meshStandardMaterial color="#374151" roughness={0.6} metalness={0.4} />
      </mesh>
      {/* Tabletop */}
      <mesh position={[0, 0.82, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.05, 1.05, 0.08, 16]} />
        <meshStandardMaterial color="#efe8dc" roughness={0.5} />
      </mesh>

      {/* 4 Seats around table */}
      {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((angle, idx) => {
        const sx = Math.cos(angle) * 1.45;
        const sz = Math.sin(angle) * 1.45;
        return (
          <group key={idx} position={[sx, 0, sz]}>
            <mesh position={[0, 0.24, 0]} castShadow>
              <cylinderGeometry args={[0.08, 0.08, 0.48, 6]} />
              <meshStandardMaterial color="#374151" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.48, 0]} castShadow>
              <cylinderGeometry args={[0.32, 0.32, 0.07, 12]} />
              <meshStandardMaterial color="#8d5b4c" roughness={0.7} />
            </mesh>
          </group>
        );
      })}

      {/* Cafe Umbrella */}
      {hasUmbrella && (
        <group position={[0, 0.82, 0]}>
          <mesh position={[0, 1.1, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.05, 2.2, 8]} />
            <meshStandardMaterial color="#d1d5db" metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh position={[0, 2.15, 0]} castShadow>
            <coneGeometry args={[1.65, 0.55, 8]} />
            <meshStandardMaterial color={umbrellaColor} roughness={0.8} />
          </mesh>
        </group>
      )}
    </group>
  );
}

/**
 * Open-air canteen kiosk counter for student food court plazas.
 */
function CanteenKiosk({ position, width = 10, depth = 4.2 }) {
  return (
    <group position={position}>
      {/* Kiosk Base & Back Wall */}
      <mesh position={[0, 1.6, -depth / 2 + 0.3]} castShadow receiveShadow>
        <boxGeometry args={[width, 3.2, 0.5]} />
        <meshStandardMaterial color="#f2ebe1" roughness={0.8} />
      </mesh>
      {/* Serving Counter */}
      <mesh position={[0, 0.55, depth / 2 - 0.5]} castShadow receiveShadow>
        <boxGeometry args={[width, 1.1, 1.0]} />
        <meshStandardMaterial color="#9c4138" roughness={0.7} />
      </mesh>
      {/* Countertop */}
      <mesh position={[0, 1.13, depth / 2 - 0.5]} receiveShadow>
        <boxGeometry args={[width + 0.2, 0.08, 1.15]} />
        <meshStandardMaterial color="#e5e7eb" roughness={0.4} />
      </mesh>
      {/* Side Walls */}
      {[-width / 2 + 0.25, width / 2 - 0.25].map((sx, idx) => (
        <mesh key={idx} position={[sx, 1.6, 0]} castShadow>
          <boxGeometry args={[0.45, 3.2, depth]} />
          <meshStandardMaterial color="#e6ddd0" roughness={0.8} />
        </mesh>
      ))}
      {/* Overhanging Roof & Awning */}
      <mesh position={[0, 3.35, 0.3]} castShadow receiveShadow>
        <boxGeometry args={[width + 1.4, 0.28, depth + 1.8]} />
        <meshStandardMaterial color="#7f2d27" roughness={0.65} />
      </mesh>
    </group>
  );
}

function PlazaArea({ plaza }) {
  const [hovered, setHovered] = useState(false);
  const setSelectedLocation = useCampusStore((s) => s.setSelectedLocation);
  const flyTo = useCampusStore((s) => s.flyTo);

  const { width, depth, position, rotation = 0, id } = plaza;
  const isCanteen = id.includes('canteen');

  // Compute outdoor table grid positions
  const tablePositions = useMemo(() => {
    const cols = Math.max(2, Math.floor((width - 8) / 7));
    const rows = Math.max(1, Math.floor((depth - 8) / 7));
    const pts = [];
    const startX = -((cols - 1) * 6.5) / 2;
    const startZ = (isCanteen ? 2.0 : 0) - ((rows - 1) * 6.5) / 2;
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        pts.push([startX + c * 6.5, startZ + r * 6.5]);
      }
    }
    return pts;
  }, [width, depth, isCanteen]);

  const handleClick = (e) => {
    e.stopPropagation();
    setSelectedLocation({
      ...plaza,
      category: 'facility',
      description: isCanteen
        ? 'Campus student canteen and shaded outdoor dining plaza.'
        : 'Paved student gathering plaza with shaded pergolas and seating.',
    });
    flyTo([position[0] + 40, 35, position[1] + 48], [position[0], 0, position[1]]);
  };

  return (
    <group
      position={[position[0], 0, position[1]]}
      rotation={[0, rotation, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
      onClick={handleClick}
    >
      {/* Outer Sandstone Curb */}
      <mesh position={[0, 0.07, 0]} receiveShadow>
        <boxGeometry args={[width, 0.14, depth]} />
        <meshStandardMaterial
          color="#b8ad9c"
          roughness={0.9}
          emissive={hovered ? '#ffffff' : '#000000'}
          emissiveIntensity={hovered ? 0.06 : 0}
        />
      </mesh>

      {/* Main Paved Stone Surface */}
      <mesh position={[0, 0.15, 0]} receiveShadow>
        <boxGeometry args={[width - 1.2, 0.06, depth - 1.2]} />
        <meshStandardMaterial color="#d9d0c1" roughness={0.85} />
      </mesh>

      {/* Decorative Inner Tile Border */}
      <mesh position={[0, 0.18, 0]} receiveShadow>
        <boxGeometry args={[width * 0.65, 0.04, depth * 0.65]} />
        <meshStandardMaterial color="#c9bba8" roughness={0.85} />
      </mesh>

      {/* Canteen Kiosk for Canteen Plaza */}
      {isCanteen && (
        <CanteenKiosk
          position={[0, 0.18, -depth / 2 + 3.4]}
          width={Math.min(14, width * 0.4)}
          depth={4.2}
        />
      )}

      {/* Shaded Pergola Canopy */}
      <ShadedPergola
        width={Math.min(width * 0.55, 22)}
        depth={Math.min(depth * 0.42, 11)}
        position={[0, 0.18, isCanteen ? 2.5 : -depth * 0.14]}
        canopyColor={isCanteen ? '#c96f53' : '#e5dccb'}
      />

      {/* Outdoor Tables & Seating */}
      {tablePositions.map(([tx, tz], idx) => (
        <OutdoorTableSet
          key={idx}
          position={[tx, 0.18, tz]}
          hasUmbrella={idx % 2 === 0}
          umbrellaColor={isCanteen ? '#b5483a' : '#2d6a4f'}
        />
      ))}
    </group>
  );
}

export function Canteens() {
  return (
    <group name="campus-canteens-plazas">
      {PLAZAS.map((plaza) => (
        <PlazaArea key={plaza.id} plaza={plaza} />
      ))}
    </group>
  );
}

export default Canteens;
