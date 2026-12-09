import React, { useMemo, useState } from 'react';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import { BUILDINGS } from '../../data/buildings.js';
import { useCampusStore } from '../../store/useCampusStore.js';
import MainGateAnimated from '../Gate/MainGateAnimated.jsx';
import AcademicDoors from './AcademicDoors.jsx';
import PerimeterWall from './PerimeterWall.jsx';

/**
 * Computes wing rectangles in local building coordinates for each supported shape.
 * Each wing: { x, z, width, depth, rotY }
 */
function getBuildingWings(building) {
  const { width, depth, shape } = building;

  if (shape === 'u-shape') {
    const wt = Math.max(10, Math.min(18, Math.min(width, depth) * 0.28));
    const sideDepth = Math.max(8, depth - wt);
    return {
      wings: [
        // Back (North) wing
        { x: 0, z: -(depth - wt) / 2, width, depth: wt, rotY: 0 },
        // West wing
        { x: -(width - wt) / 2, z: wt / 2, width: wt, depth: sideDepth, rotY: 0 },
        // East wing
        { x: (width - wt) / 2, z: wt / 2, width: wt, depth: sideDepth, rotY: 0 },
      ],
      courtyard: {
        x: 0,
        z: wt / 2,
        width: Math.max(6, width - wt * 2),
        depth: sideDepth,
      },
    };
  }

  if (shape === 'courtyard') {
    const wt = Math.max(10, Math.min(17, Math.min(width, depth) * 0.25));
    const sideDepth = Math.max(8, depth - wt * 2);
    return {
      wings: [
        // North wing
        { x: 0, z: -(depth - wt) / 2, width, depth: wt, rotY: 0 },
        // South wing
        { x: 0, z: (depth - wt) / 2, width, depth: wt, rotY: 0 },
        // West wing
        { x: -(width - wt) / 2, z: 0, width: wt, depth: sideDepth, rotY: 0 },
        // East wing
        { x: (width - wt) / 2, z: 0, width: wt, depth: sideDepth, rotY: 0 },
      ],
      courtyard: {
        x: 0,
        z: 0,
        width: Math.max(6, width - wt * 2),
        depth: sideDepth,
      },
    };
  }

  if (shape === 'angled-wings') {
    const wingLen = width * 0.56;
    const wingDepth = Math.max(12, depth * 0.34);
    return {
      wings: [
        { x: -width * 0.21, z: -depth * 0.14, width: wingLen, depth: wingDepth, rotY: 0.28 },
        { x: width * 0.21, z: depth * 0.14, width: wingLen, depth: wingDepth, rotY: -0.28 },
        // Central connecting atrium
        { x: 0, z: 0, width: width * 0.24, depth: depth * 0.42, rotY: 0 },
      ],
      courtyard: null,
    };
  }

  // Default: 'rect'
  return {
    wings: [{ x: 0, z: 0, width, depth, rotY: 0 }],
    courtyard: null,
  };
}

/**
 * Generates rooftop solar panel row positions for a wing.
 */
function getSolarPanelRows(width, depth) {
  const marginX = 2.4;
  const marginZ = 2.4;
  const usableW = width - marginX * 2;
  const usableD = depth - marginZ * 2;
  if (usableW < 6 || usableD < 5) return [];

  const rows = [];
  const rowStepZ = 3.4;
  const numRows = Math.max(1, Math.floor(usableD / rowStepZ));
  const startZ = -((numRows - 1) * rowStepZ) / 2;

  for (let i = 0; i < numRows; i++) {
    rows.push({
      z: startZ + i * rowStepZ,
      panelWidth: usableW,
      panelDepth: 1.9,
    });
  }
  return rows;
}

/**
 * Renders a single architectural wing with plinth, floor ledges, window strips,
 * vertical pilasters, rooftop parapet, HVAC units, and optional solar panels.
 */
function BuildingWing({
  wing,
  floors,
  floorHeight,
  color,
  accentColor,
  roofColor,
  hasSolarPanels,
  isHovered,
  isSelected,
}) {
  const { x, z, width, depth, rotY } = wing;
  const totalHeight = floors * floorHeight;
  const plinthHeight = 0.45;
  const parapetHeight = 0.7;
  const parapetThick = 0.45;

  const floorIndices = useMemo(() => Array.from({ length: floors }, (_, i) => i), [floors]);
  const solarRows = useMemo(
    () => (hasSolarPanels ? getSolarPanelRows(width, depth) : []),
    [hasSolarPanels, width, depth]
  );

  // Vertical pilaster positions along the X facades
  const pilasterXs = useMemo(() => {
    const count = Math.max(2, Math.floor(width / 10));
    const arr = [];
    for (let i = 0; i <= count; i++) {
      arr.push(-width / 2 + 0.6 + ((width - 1.2) * i) / count);
    }
    return arr;
  }, [width]);

  const emissiveColor = isSelected ? '#ffd166' : isHovered ? '#ffffff' : '#000000';
  const emissiveIntensity = isSelected ? 0.16 : isHovered ? 0.08 : 0;

  return (
    <group position={[x, 0, z]} rotation={[0, rotY, 0]}>
      {/* Ground Plinth / Foundation */}
      <mesh position={[0, plinthHeight / 2, 0]} receiveShadow castShadow>
        <boxGeometry args={[width + 0.9, plinthHeight, depth + 0.9]} />
        <meshStandardMaterial color="#6e6a64" roughness={0.9} metalness={0.05} />
      </mesh>

      {/* Main Structural Core */}
      <mesh position={[0, plinthHeight + totalHeight / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, totalHeight, depth]} />
        <meshStandardMaterial
          color={color}
          roughness={0.75}
          metalness={0.05}
          emissive={emissiveColor}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>

      {/* Multi-story Floor Ledges & Recessed/Glazed Window Strips */}
      {floorIndices.map((f) => {
        const floorBaseY = plinthHeight + f * floorHeight;
        const ledgeY = floorBaseY + floorHeight;
        const winHeight = floorHeight * 0.52;
        const winY = floorBaseY + floorHeight * 0.54;

        return (
          <group key={f}>
            {/* Projecting Floor Slab / Cornice Ledge */}
            <mesh position={[0, ledgeY, 0]} castShadow receiveShadow>
              <boxGeometry args={[width + 0.45, 0.26, depth + 0.45]} />
              <meshStandardMaterial
                color={f === floors - 1 ? accentColor : '#d6cfc4'}
                roughness={0.65}
                metalness={0.1}
              />
            </mesh>

            {/* Front & Back Window Strips (Z facades) */}
            <mesh position={[0, winY, depth / 2 + 0.04]}>
              <boxGeometry args={[Math.max(2, width - 1.6), winHeight, 0.08]} />
              <meshStandardMaterial
                color="#1c3b57"
                roughness={0.18}
                metalness={0.7}
                emissive="#12263a"
                emissiveIntensity={0.2}
              />
            </mesh>
            <mesh position={[0, winY, -depth / 2 - 0.04]}>
              <boxGeometry args={[Math.max(2, width - 1.6), winHeight, 0.08]} />
              <meshStandardMaterial
                color="#1c3b57"
                roughness={0.18}
                metalness={0.7}
                emissive="#12263a"
                emissiveIntensity={0.2}
              />
            </mesh>

            {/* Left & Right Window Strips (X facades) */}
            <mesh position={[width / 2 + 0.04, winY, 0]}>
              <boxGeometry args={[0.08, winHeight, Math.max(2, depth - 1.6)]} />
              <meshStandardMaterial
                color="#1c3b57"
                roughness={0.18}
                metalness={0.7}
                emissive="#12263a"
                emissiveIntensity={0.2}
              />
            </mesh>
            <mesh position={[-width / 2 - 0.04, winY, 0]}>
              <boxGeometry args={[0.08, winHeight, Math.max(2, depth - 1.6)]} />
              <meshStandardMaterial
                color="#1c3b57"
                roughness={0.18}
                metalness={0.7}
                emissive="#12263a"
                emissiveIntensity={0.2}
              />
            </mesh>
          </group>
        );
      })}

      {/* Vertical Architectural Pilasters / Mullions on Front & Back */}
      {pilasterXs.map((px, idx) => (
        <React.Fragment key={idx}>
          <mesh position={[px, plinthHeight + totalHeight / 2, depth / 2 + 0.08]} castShadow>
            <boxGeometry args={[0.45, totalHeight, 0.18]} />
            <meshStandardMaterial color={accentColor} roughness={0.6} />
          </mesh>
          <mesh position={[px, plinthHeight + totalHeight / 2, -depth / 2 - 0.08]} castShadow>
            <boxGeometry args={[0.45, totalHeight, 0.18]} />
            <meshStandardMaterial color={accentColor} roughness={0.6} />
          </mesh>
        </React.Fragment>
      ))}

      {/* Roof Membrane Slab */}
      <mesh position={[0, plinthHeight + totalHeight + 0.12, 0]} receiveShadow>
        <boxGeometry args={[width - parapetThick * 2, 0.16, depth - parapetThick * 2]} />
        <meshStandardMaterial color={roofColor} roughness={0.9} />
      </mesh>

      {/* Rooftop Parapet Walls (4 sides) */}
      <group position={[0, plinthHeight + totalHeight + parapetHeight / 2, 0]}>
        <mesh position={[0, 0, depth / 2 - parapetThick / 2]} castShadow receiveShadow>
          <boxGeometry args={[width + 0.3, parapetHeight, parapetThick]} />
          <meshStandardMaterial color={color} roughness={0.75} />
        </mesh>
        <mesh position={[0, 0, -depth / 2 + parapetThick / 2]} castShadow receiveShadow>
          <boxGeometry args={[width + 0.3, parapetHeight, parapetThick]} />
          <meshStandardMaterial color={color} roughness={0.75} />
        </mesh>
        <mesh position={[width / 2 - parapetThick / 2, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[parapetThick, parapetHeight, depth - parapetThick * 2]} />
          <meshStandardMaterial color={color} roughness={0.75} />
        </mesh>
        <mesh position={[-width / 2 + parapetThick / 2, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[parapetThick, parapetHeight, depth - parapetThick * 2]} />
          <meshStandardMaterial color={color} roughness={0.75} />
        </mesh>
      </group>

      {/* Rooftop HVAC / Mechanical Units */}
      {width >= 16 && depth >= 10 && (
        <group position={[0, plinthHeight + totalHeight + 0.2, 0]}>
          <mesh position={[-width * 0.25, 0.65, -depth * 0.22]} castShadow>
            <boxGeometry args={[2.8, 1.3, 2.0]} />
            <meshStandardMaterial color="#8f9aa3" roughness={0.5} metalness={0.4} />
          </mesh>
          <mesh position={[-width * 0.25 + 2.4, 0.5, -depth * 0.22]} castShadow>
            <boxGeometry args={[1.6, 1.0, 1.6]} />
            <meshStandardMaterial color="#7b858e" roughness={0.5} metalness={0.4} />
          </mesh>
          {width >= 40 && (
            <mesh position={[width * 0.26, 0.65, depth * 0.2]} castShadow>
              <boxGeometry args={[2.8, 1.3, 2.0]} />
              <meshStandardMaterial color="#8f9aa3" roughness={0.5} metalness={0.4} />
            </mesh>
          )}
        </group>
      )}

      {/* Tilted Dark-Blue Solar Panel Arrays */}
      {hasSolarPanels &&
        solarRows.map((row, idx) => (
          <group
            key={idx}
            position={[0, plinthHeight + totalHeight + 0.65, row.z]}
            rotation={[0.34, 0, 0]}
          >
            {/* Silver mounting frame */}
            <mesh position={[0, -0.05, 0]}>
              <boxGeometry args={[row.panelWidth, 0.08, row.panelDepth]} />
              <meshStandardMaterial color="#c0c7ce" metalness={0.6} roughness={0.35} />
            </mesh>
            {/* Photovoltaic dark-blue glass */}
            <mesh position={[0, 0.02, 0]} castShadow>
              <boxGeometry args={[row.panelWidth - 0.3, 0.06, row.panelDepth - 0.2]} />
              <meshStandardMaterial
                color="#0e2c54"
                metalness={0.78}
                roughness={0.22}
                emissive="#091a33"
                emissiveIntensity={0.25}
              />
            </mesh>
          </group>
        ))}
    </group>
  );
}

/**
 * Ground-floor entrance portico / canopy with columns and glass doorway.
 */
function EntrancePortico({ building, accentColor }) {
  const { width, depth, shape } = building;
  // Buildings north of Main Rd face south (+Z); buildings south of Main Rd face north (-Z)
  const faceSign = building.position[1] < 0 ? 1 : -1;

  // Position portico on the primary facade
  let porticoZ = faceSign * (depth / 2 + 1.8);
  if (shape === 'u-shape' && faceSign > 0) {
    // U-shape opens south (+Z), so put portico on the inner back wing or west/east front
    porticoZ = -(depth / 2) + Math.min(18, depth * 0.28) + 1.8;
  }

  const porticoW = Math.min(12, width * 0.28);
  const porticoD = 3.8;
  const porticoH = 3.6;

  return (
    <group position={[0, 0, porticoZ]}>
      {/* Entrance Steps / Pad */}
      <mesh position={[0, 0.2, 0]} receiveShadow>
        <boxGeometry args={[porticoW + 1.6, 0.4, porticoD + 1.0]} />
        <meshStandardMaterial color="#9c9488" roughness={0.85} />
      </mesh>
      {/* Canopy Roof */}
      <mesh position={[0, porticoH, 0]} castShadow receiveShadow>
        <boxGeometry args={[porticoW, 0.42, porticoD]} />
        <meshStandardMaterial color={accentColor} roughness={0.5} metalness={0.2} />
      </mesh>
      {/* Support Columns */}
      {[-porticoW / 2 + 0.7, porticoW / 2 - 0.7].map((cx, i) => (
        <mesh
          key={i}
          position={[cx, porticoH / 2, faceSign * (porticoD / 2 - 0.5)]}
          castShadow
        >
          <cylinderGeometry args={[0.26, 0.3, porticoH, 12]} />
          <meshStandardMaterial color="#e0d8cc" roughness={0.6} />
        </mesh>
      ))}
      {/* Glazed Double Entrance Doors */}
      <mesh position={[0, porticoH / 2, -faceSign * (porticoD / 2 - 0.15)]}>
        <boxGeometry args={[porticoW * 0.55, porticoH - 0.5, 0.2]} />
        <meshStandardMaterial color="#142f47" metalness={0.8} roughness={0.15} />
      </mesh>
    </group>
  );
}

function CampusBuilding({ building }) {
  const [hovered, setHovered] = useState(false);
  const selectedLocation = useCampusStore((s) => s.selectedLocation);
  const setSelectedLocation = useCampusStore((s) => s.setSelectedLocation);
  const flyTo = useCampusStore((s) => s.flyTo);

  const isSelected = selectedLocation?.id === building.id;
  const { wings, courtyard } = useMemo(() => getBuildingWings(building), [building]);

  const handleClick = (e) => {
    e.stopPropagation();
    setSelectedLocation(building);
    const [bx, bz] = building.position;
    const h = building.floors * building.floorHeight;
    flyTo([bx + 65, h + 48, bz + 82], [bx, h * 0.35, bz]);
  };

  const totalHeight = building.floors * building.floorHeight;

  return (
    <group
      position={[building.position[0], 0, building.position[1]]}
      rotation={[0, building.rotation || 0, 0]}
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
      {/* Selection Highlight Base Ring */}
      {isSelected && (
        <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry
            args={[
              Math.max(building.width, building.depth) * 0.58,
              Math.max(building.width, building.depth) * 0.64,
              48,
            ]}
          />
          <meshBasicMaterial color="#fbbf24" transparent opacity={0.85} />
        </mesh>
      )}

      {/* Render All Architectural Wings */}
      {wings.map((wing, idx) => (
        <BuildingWing
          key={idx}
          wing={wing}
          floors={building.floors}
          floorHeight={building.floorHeight}
          color={building.color}
          accentColor={building.accentColor}
          roofColor={building.roofColor}
          hasSolarPanels={building.hasSolarPanels}
          isHovered={hovered}
          isSelected={isSelected}
        />
      ))}

      {/* Paved Courtyard Floor & Center Planter for Courtyard / U-Shape */}
      {courtyard && (
        <group position={[courtyard.x, 0, courtyard.z]}>
          <mesh position={[0, 0.06, 0]} receiveShadow>
            <boxGeometry args={[courtyard.width, 0.12, courtyard.depth]} />
            <meshStandardMaterial color="#cfc6b6" roughness={0.9} />
          </mesh>
          {courtyard.width > 12 && courtyard.depth > 12 && (
            <mesh position={[0, 0.16, 0]} receiveShadow>
              <boxGeometry args={[courtyard.width * 0.42, 0.18, courtyard.depth * 0.42]} />
              <meshStandardMaterial color="#4a7c44" roughness={0.95} />
            </mesh>
          )}
        </group>
      )}

      {/* Ground-Floor Entrance Portico */}
      <EntrancePortico building={building} accentColor={building.accentColor} />

      {/* Subtle Hover Tooltip */}
      {hovered && (
        <Html
          position={[0, totalHeight + 5.5, 0]}
          center
          distanceFactor={240}
          style={{ pointerEvents: 'none' }}
        >
          <div className="building-hover-pill" style={{
            background: 'rgba(15, 23, 42, 0.88)',
            color: '#f8fafc',
            padding: '5px 11px',
            borderRadius: '8px',
            fontSize: '12px',
            fontWeight: 600,
            whiteSpace: 'nowrap',
            border: '1px solid rgba(255,255,255,0.18)',
            boxShadow: '0 4px 14px rgba(0,0,0,0.35)',
          }}>
            {building.name}
          </div>
        </Html>
      )}
    </group>
  );
}

export function Buildings({ buildings = BUILDINGS, onSelectBuilding = null }) {
  return (
    <group name="campus-buildings">
      <MainGateAnimated />
      <AcademicDoors />
      <PerimeterWall />
      {buildings
        .filter((b) => !b.skipGenericRender)
        .map((building) => (
          <group
            key={building.id}
            onClick={
              onSelectBuilding
                ? (e) => {
                    e.stopPropagation();
                    onSelectBuilding(building);
                  }
                : undefined
            }
          >
            <CampusBuilding building={building} />
          </group>
        ))}
    </group>
  );
}

export default Buildings;
