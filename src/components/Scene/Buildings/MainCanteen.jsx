import React, { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import { BUILDINGS } from '../../../data/buildings.js';
import { useCampusStore } from '../../../store/useCampusStore.js';

/**
 * Configurable placement for KL Main Canteen based on the authoritative
 * black-circled satellite location:
 * - West: Old Library (east edge at x = -5)
 * - East: Internal N-S road (se-ring-road at x = 68)
 * - North: KLU Gundimeda Rd (south curb at z ~ 16)
 * - South: K L Auditorium / South Academic Corridor (z = 112)
 */
export const MAIN_CANTEEN_CONFIG = {
  id: 'kl-main-canteen',
  name: 'KL Main Canteen',
  shortName: 'Main Canteen',
  category: 'facility',
  position: [20, 0, 29],
  rotation: [0, Math.PI / 2 - 0.25, 0],
  scale: [1, 1, 1],
  floors: 1,
  description:
    'KL Main Canteen (Sai Sahithya) — located east of Old Library, north of K L Auditorium, and west of the internal campus road.',
};

/**
 * Creates a crisp CanvasTexture for the red "KL MAIN CANTEEN" lettering
 * on the white/light-grey upper facade.
 */
let cachedCanteenSignTex = null;
function createCanteenSignTexture() {
  if (cachedCanteenSignTex) return cachedCanteenSignTex;
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#eef1f4';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle vertical panel seam
  ctx.strokeStyle = '#d3d9e0';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(475, 0);
  ctx.lineTo(475, canvas.height);
  ctx.stroke();

  // Bold red lettering matching the reference photo
  ctx.fillStyle = '#b91c1c';
  ctx.font = '900 78px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('KL MAIN CANTEEN', canvas.width / 2, canvas.height / 2 + 4);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  cachedCanteenSignTex = texture;
  return texture;
}

/**
 * Creates a perforated lattice ventilation grille texture for the upper wall vents.
 */
let cachedVentGrilleTex = null;
function createVentGrilleTexture() {
  if (cachedVentGrilleTex) return cachedVentGrilleTex;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#dde3ea';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#334155';
  const cols = 20;
  const rows = 5;
  const cellW = canvas.width / cols;
  const cellH = canvas.height / rows;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      ctx.fillRect(c * cellW + 2, r * cellH + 2, cellW - 4, cellH - 4);
    }
  }

  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, canvas.width - 3, canvas.height - 3);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  cachedVentGrilleTex = texture;
  return texture;
}

/**
 * Builds an extruded gable-profile body so the low-profile sloping roof
 * and upper wall panels form an authentic single gable silhouette.
 */
function createGableWallGeometry(width, baseY, eaveY, peakY, depth) {
  const halfW = width / 2;
  const peakX = width * 0.08; // Slight asymmetry matching the photo's roof ridge

  const shape = new THREE.Shape();
  shape.moveTo(-halfW, baseY);
  shape.lineTo(halfW, baseY);
  shape.lineTo(halfW, eaveY - 0.6);
  shape.lineTo(peakX, peakY);
  shape.lineTo(-halfW, eaveY);
  shape.closePath();

  const extrudeSettings = {
    depth,
    bevelEnabled: false,
    steps: 1,
  };

  const geo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  // Center along Z
  geo.translate(0, 0, -depth / 2);
  geo.computeVertexNormals();
  return geo;
}

export default function MainCanteen({
  building: buildingProp = null,
  onSelect = null,
  position: positionProp = null,
  rotation: rotationProp = null,
  scale: scaleProp = null,
}) {
  const [hovered, setHovered] = useState(false);
  const selectedLocation = useCampusStore((s) => s.selectedLocation);
  const setSelectedLocation = useCampusStore((s) => s.setSelectedLocation);
  const flyTo = useCampusStore((s) => s.flyTo);

  const savedBuilding = useMemo(
    () => BUILDINGS.find((b) => b.id === 'kl-main-canteen') || null,
    []
  );
  const activeBuilding = buildingProp || savedBuilding;

  const position = positionProp || (
    activeBuilding
      ? [activeBuilding.position[0], 0, activeBuilding.position[1]]
      : MAIN_CANTEEN_CONFIG.position
  );
  const rotation = rotationProp || (
    activeBuilding
      ? [0, activeBuilding.rotation || 0, 0]
      : MAIN_CANTEEN_CONFIG.rotation
  );
  const scale = scaleProp || (
    activeBuilding
      ? [
          activeBuilding.width / 30,
          (activeBuilding.floors * activeBuilding.floorHeight) / 8.8,
          activeBuilding.depth / 17,
        ]
      : MAIN_CANTEEN_CONFIG.scale
  );

  const isSelected = selectedLocation?.id === MAIN_CANTEEN_CONFIG.id;

  // Building dimensions (in meters, local space: front facade faces +X)
  // Note: Inside the group we rotate the local model by +PI/2 around Y so
  // local +Z front facade faces East (+X) toward the internal road & plaza.
  const width = 30;
  const depth = 17;
  const groundH = 3.2;
  const eaveY = 6.9;
  const peakY = 8.8;
  const peakX = width * 0.08;

  const signTexture = useMemo(() => createCanteenSignTexture(), []);
  const ventTexture = useMemo(() => createVentGrilleTexture(), []);
  const upperGableGeo = useMemo(
    () => createGableWallGeometry(width, groundH, eaveY, peakY, depth),
    [width, groundH, eaveY, peakY, depth]
  );

  // Roof slopes (left slope & right slope)
  const roofMeta = useMemo(() => {
    const leftRun = peakX - -width / 2;
    const leftRise = peakY - eaveY;
    const leftLen = Math.hypot(leftRun, leftRise) + 1.1;
    const leftAngle = Math.atan2(leftRise, leftRun);

    const rightEaveY = eaveY - 0.6;
    const rightRun = width / 2 - peakX;
    const rightRise = peakY - rightEaveY;
    const rightLen = Math.hypot(rightRun, rightRise) + 1.1;
    const rightAngle = -Math.atan2(rightRise, rightRun);

    return {
      left: {
        x: (-width / 2 + peakX) / 2 - 0.2,
        y: (eaveY + peakY) / 2 + 0.12,
        len: leftLen,
        angle: leftAngle,
      },
      right: {
        x: (width / 2 + peakX) / 2 + 0.2,
        y: (rightEaveY + peakY) / 2 + 0.12,
        len: rightLen,
        angle: rightAngle,
      },
    };
  }, [width, eaveY, peakY, peakX]);

  // 5 vertical structural wall pilasters on the front (+Z) and back (-Z) facades
  const pilasterXs = [-14.7, -8.8, -2.9, 3.0, 8.9, 14.7];

  // Ventilation openings along the upper front facade
  const ventSpecs = [
    { x: -11.75, y: 6.1, w: 3.6, h: 0.9 },
    { x: -5.85, y: 6.35, w: 4.3, h: 0.85 },
    { x: 0.05, y: 6.6, w: 4.1, h: 0.75 },
    { x: 5.95, y: 6.25, w: 3.9, h: 0.72 },
    { x: 11.8, y: 5.75, w: 3.2, h: 0.68 },
  ];

  // Red entrance support columns across the ground-floor shaded veranda
  const columnPositions = [-13.8, -10.0, -5.8, -0.5, 4.8, 9.8, 14.0];

  // Outdoor seating sets on the landscaped lawn & pathway apron
  const outdoorTables = [
    { x: -11, z: 13.8 },
    { x: -4.5, z: 14.2 },
    { x: 8.5, z: 14.0 },
    { x: 13.0, z: 13.6 },
  ];

  // Surrounding trees & shrubs (preserving campus vegetation)
  const localTrees = [
    { x: -17.5, z: 11.5, s: 1.15 },
    { x: 17.5, z: 10.0, s: 1.25 },
    { x: 17.8, z: -8.0, s: 1.1 },
    { x: -17.5, z: -9.5, s: 1.0 },
    { x: 4.0, z: -12.5, s: 1.2 },
  ];

  const handleSelect = (e) => {
    e.stopPropagation();
    if (onSelect && activeBuilding) {
      onSelect(activeBuilding);
      return;
    }
    const [wx, , wz] = position;
    setSelectedLocation({
      ...MAIN_CANTEEN_CONFIG,
      position: [wx, wz],
    });
    flyTo([wx + 55, 38, wz + 55], [wx, 2, wz]);
  };

  return (
    <group
      name={MAIN_CANTEEN_CONFIG.name}
      position={position}
      rotation={rotation}
      scale={scale}
    >
      {/* Rotate local model +PI/2 so the front facade (+Z) faces East (+X) toward the internal road & apron */}
      <group
        rotation={[0, Math.PI / 2, 0]}
        onClick={handleSelect}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        {/* Ground Concrete Foundation & Front Entrance Apron */}
        <mesh position={[0, 0.08, 2.6]} receiveShadow>
          <boxGeometry args={[width + 4.5, 0.16, depth + 7.2]} />
          <meshStandardMaterial color="#cbbfae" roughness={0.92} />
        </mesh>

        {/* Entrance Pathway extending East toward the internal road */}
        <mesh position={[0, 0.06, 15.5]} receiveShadow>
          <boxGeometry args={[9.5, 0.12, 14]} />
          <meshStandardMaterial color="#d2c7b8" roughness={0.9} />
        </mesh>

        {/* Landscaped Lawn Strips flanking the entrance pathway */}
        <mesh position={[-10.5, 0.07, 13.8]} receiveShadow>
          <boxGeometry args={[10.5, 0.14, 7.2]} />
          <meshStandardMaterial color="#4f833e" roughness={0.95} />
        </mesh>
        <mesh position={[10.5, 0.07, 13.8]} receiveShadow>
          <boxGeometry args={[10.5, 0.14, 7.2]} />
          <meshStandardMaterial color="#4f833e" roughness={0.95} />
        </mesh>

        {/* Ground Floor Recessed Core (shaded interior & service counters) */}
        <mesh position={[0, groundH / 2 + 0.15, -1.1]} castShadow receiveShadow>
          <boxGeometry args={[width - 0.6, groundH, depth - 2.4]} />
          <meshStandardMaterial color="#2c3138" roughness={0.85} />
        </mesh>

        {/* Warm interior entrance glow */}
        <mesh position={[-11.9, 1.5, depth / 2 - 2.3]}>
          <planeGeometry args={[3.4, 2.5]} />
          <meshStandardMaterial
            color="#1e293b"
            emissive="#f59e0b"
            emissiveIntensity={0.28}
          />
        </mesh>

        {/* Service Counter Wall & Window Band */}
        <mesh position={[1.8, 1.15, depth / 2 - 2.15]} castShadow receiveShadow>
          <boxGeometry args={[17.5, 1.9, 0.4]} />
          <meshStandardMaterial color="#64748b" roughness={0.8} />
        </mesh>

        {/* Red Entrance Support Columns (matching the photo's red pillars) */}
        {columnPositions.map((cx, idx) => (
          <group key={cx} position={[cx, 0.15, depth / 2 - 0.55]}>
            {/* Lower red column section */}
            <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
              <boxGeometry args={[idx < 3 ? 0.85 : 0.65, 2.1, 0.65]} />
              <meshStandardMaterial color="#b91c1c" roughness={0.72} />
            </mesh>
            {/* Upper white/grey column cap */}
            <mesh position={[0, 2.58, 0]} castShadow receiveShadow>
              <boxGeometry args={[idx < 3 ? 0.85 : 0.65, 0.96, 0.65]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.78} />
            </mesh>
          </group>
        ))}

        {/* Horizontal Shaded Overhang / Eave Ledge above Ground Floor */}
        <mesh position={[0, groundH + 0.14, 0.55]} castShadow receiveShadow>
          <boxGeometry args={[width + 0.8, 0.28, depth + 1.5]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.75} />
        </mesh>

        {/* Upper Gable Wall Body (White / Light-Grey Exterior) */}
        <mesh geometry={upperGableGeo} castShadow receiveShadow>
          <meshStandardMaterial
            color={hovered || isSelected ? '#ffffff' : '#eef1f4'}
            roughness={0.78}
            emissive={hovered || isSelected ? '#38bdf8' : '#000000'}
            emissiveIntensity={hovered || isSelected ? 0.12 : 0}
          />
        </mesh>

        {/* Vertical Structural Wall Pilasters (Front & Back) */}
        {pilasterXs.map((px) => {
          const roofYAtX =
            px <= peakX
              ? eaveY + ((px + width / 2) / (peakX + width / 2)) * (peakY - eaveY)
              : peakY - ((px - peakX) / (width / 2 - peakX)) * (peakY - (eaveY - 0.6));
          const pHeight = Math.max(2.4, roofYAtX - groundH - 0.2);
          return (
            <React.Fragment key={px}>
              <mesh
                position={[px, groundH + 0.15 + pHeight / 2, depth / 2 + 0.08]}
                castShadow
              >
                <boxGeometry args={[0.26, pHeight, 0.16]} />
                <meshStandardMaterial color="#dce2e9" roughness={0.8} />
              </mesh>
              <mesh
                position={[px, groundH + 0.15 + pHeight / 2, -depth / 2 - 0.08]}
                castShadow
              >
                <boxGeometry args={[0.26, pHeight, 0.16]} />
                <meshStandardMaterial color="#dce2e9" roughness={0.8} />
              </mesh>
            </React.Fragment>
          );
        })}

        {/* Visible Red "KL MAIN CANTEEN" Sign on Front Facade */}
        <mesh position={[-6.4, 4.95, depth / 2 + 0.06]}>
          <planeGeometry args={[10.8, 2.0]} />
          <meshStandardMaterial map={signTexture} roughness={0.6} />
        </mesh>

        {/* Secondary "KL MAIN CANTEEN" Sign on Back Facade */}
        <mesh position={[0, 4.95, -depth / 2 - 0.06]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[10.8, 2.0]} />
          <meshStandardMaterial map={signTexture} roughness={0.6} />
        </mesh>

        {/* Rectangular Lattice Ventilation Openings */}
        {ventSpecs.map((v, i) => (
          <mesh key={i} position={[v.x, v.y, depth / 2 + 0.05]}>
            <planeGeometry args={[v.w, v.h]} />
            <meshStandardMaterial map={ventTexture} roughness={0.7} />
          </mesh>
        ))}

        {/* Low-Profile Sloping Gable Roof (Left & Right Slopes) */}
        <mesh
          position={[roofMeta.left.x, roofMeta.left.y, 0]}
          rotation={[0, 0, roofMeta.left.angle]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[roofMeta.left.len, 0.24, depth + 1.4]} />
          <meshStandardMaterial color="#8b4f41" roughness={0.82} metalness={0.12} />
        </mesh>
        <mesh
          position={[roofMeta.right.x, roofMeta.right.y, 0]}
          rotation={[0, 0, roofMeta.right.angle]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[roofMeta.right.len, 0.24, depth + 1.4]} />
          <meshStandardMaterial color="#8b4f41" roughness={0.82} metalness={0.12} />
        </mesh>

        {/* Roof Ridge Cap */}
        <mesh position={[peakX, peakY + 0.22, 0]} castShadow>
          <boxGeometry args={[0.7, 0.22, depth + 1.5]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.65} />
        </mesh>

        {/* Red & Blue Crate Props near Entrance (from reference photo) */}
        <mesh position={[-7.6, 0.55, depth / 2 - 0.9]} castShadow>
          <boxGeometry args={[0.7, 0.8, 0.5]} />
          <meshStandardMaterial color="#dc2626" roughness={0.7} />
        </mesh>
        <mesh position={[-5.0, 0.45, depth / 2 - 1.0]} castShadow>
          <boxGeometry args={[0.65, 0.6, 0.5]} />
          <meshStandardMaterial color="#1d4ed8" roughness={0.7} />
        </mesh>

        {/* Outdoor Student Seating Tables & Benches */}
        {outdoorTables.map((t, idx) => (
          <group key={idx} position={[t.x, 0.16, t.z]}>
            <mesh position={[0, 0.72, 0]} castShadow>
              <boxGeometry args={[1.8, 0.1, 1.1]} />
              <meshStandardMaterial color="#9a6b44" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0.36, 0]} castShadow>
              <boxGeometry args={[0.18, 0.72, 0.8]} />
              <meshStandardMaterial color="#334155" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.42, 0.9]} castShadow>
              <boxGeometry args={[1.7, 0.08, 0.38]} />
              <meshStandardMaterial color="#9a6b44" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0.42, -0.9]} castShadow>
              <boxGeometry args={[1.7, 0.08, 0.38]} />
              <meshStandardMaterial color="#9a6b44" roughness={0.85} />
            </mesh>
          </group>
        ))}

        {/* Surrounding Trees & Greenery */}
        {localTrees.map((tree, idx) => (
          <group key={idx} position={[tree.x, 0, tree.z]} scale={tree.s}>
            <mesh position={[0, 1.9, 0]} castShadow>
              <cylinderGeometry args={[0.24, 0.38, 3.8, 7]} />
              <meshStandardMaterial color="#5c4033" roughness={0.95} />
            </mesh>
            <mesh position={[0, 4.6, 0]} castShadow>
              <dodecahedronGeometry args={[2.3, 1]} />
              <meshStandardMaterial color="#2f6f3e" roughness={0.9} />
            </mesh>
            <mesh position={[0.7, 3.9, 0.5]} castShadow>
              <dodecahedronGeometry args={[1.5, 1]} />
              <meshStandardMaterial color="#3c834c" roughness={0.9} />
            </mesh>
          </group>
        ))}

        {/* Hover Tooltip */}
        {hovered && (
          <Html
            position={[0, peakY + 2.4, 0]}
            center
            distanceFactor={160}
            style={{ pointerEvents: 'none' }}
          >
            <div className="hud-glass" style={{ padding: '4px 10px', whiteSpace: 'nowrap' }}>
              <span style={{ fontSize: '12px', fontWeight: 600, color: '#f8fafc' }}>
                {MAIN_CANTEEN_CONFIG.name}
              </span>
            </div>
          </Html>
        )}
      </group>
    </group>
  );
}
