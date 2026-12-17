import React, { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import { BUILDINGS } from '../../../data/buildings.js';
import { useCampusStore } from '../../../store/useCampusStore.js';

/**
 * Procedural CanvasTexture for the signature dark bronze/mahogany
 * vertical louver screen (brise-soleil) seen on R Block's upper floors.
 */
let cachedLouverTexture = null;
function createLouverScreenTexture() {
  if (cachedLouverTexture) return cachedLouverTexture;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Deep recessed window backing
  ctx.fillStyle = '#1e1412';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle horizontal floor/window mullions behind the louvers
  ctx.fillStyle = '#5c4b45';
  for (let y = 0; y < canvas.height; y += 64) {
    ctx.fillRect(0, y, canvas.width, 5);
  }

  // Dense vertical dark-brown architectural louvers
  ctx.fillStyle = '#4a251d';
  for (let x = 0; x < canvas.width; x += 8) {
    ctx.fillRect(x, 0, 5, canvas.height);
  }

  // Vertical structural frame dividers
  ctx.fillStyle = '#331712';
  for (let x = 0; x < canvas.width; x += 128) {
    ctx.fillRect(x, 0, 6, canvas.height);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 4;
  cachedLouverTexture = texture;
  return texture;
}

/**
 * Procedural CanvasTexture for the lower-level glazed curtain wall.
 */
let cachedCurtainTexture = null;
function createCurtainWallTexture() {
  if (cachedCurtainTexture) return cachedCurtainTexture;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#162a33';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle sky reflection bands
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, 'rgba(148, 197, 219, 0.18)');
  grad.addColorStop(0.5, 'rgba(30, 58, 72, 0.05)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0.25)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Slim metallic mullions
  ctx.fillStyle = '#64748b';
  for (let x = 0; x < canvas.width; x += 64) {
    ctx.fillRect(x, 0, 4, canvas.height);
  }
  for (let y = 0; y < canvas.height; y += 128) {
    ctx.fillRect(0, y, canvas.width, 5);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  cachedCurtainTexture = texture;
  return texture;
}

/**
 * Renders one complete R Block facade (used on all 4 outer sides so the
 * architecture is uniform around the entire courtyard building).
 */
function RBlockFacade({
  facadeWidth,
  totalHeight,
  position,
  rotationY,
  louverTexture,
  curtainTexture,
  isHighlighted,
}) {
  const atriumW = Math.min(17, facadeWidth * 0.24);
  const sideW = (facadeWidth - atriumW) / 2;
  const leftCenterX = -(atriumW / 2 + sideW / 2);
  const rightCenterX = atriumW / 2 + sideW / 2;

  const lowerH = totalHeight * 0.42; // Ground + 1st floor (2-story glass & lobby height ~7.56m)
  const lobbyH = 7.2; // 2-story open entrance height up to the blue line
  const upperH = totalHeight - lowerH - 1.4; // Floors 3-5 louver zone
  const upperY = lowerH + upperH / 2;

  const whiteMatColor = isHighlighted ? '#ffffff' : '#f3f4f6';
  const emissiveColor = isHighlighted ? '#38bdf8' : '#000000';
  const emissiveInt = isHighlighted ? 0.12 : 0;

  // Pergola rafters across the top of the central atrium bay
  const pergolaCount = 7;
  const pergolaStep = atriumW / (pergolaCount + 1);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Top Continuous White Roof Beam */}
      <mesh position={[0, totalHeight - 0.7, 0.2]} castShadow receiveShadow>
        <boxGeometry args={[facadeWidth + 0.4, 1.4, 1.2]} />
        <meshStandardMaterial
          color={whiteMatColor}
          roughness={0.72}
          emissive={emissiveColor}
          emissiveIntensity={emissiveInt}
        />
      </mesh>

      {/* Left & Right Solid White Outer Piers */}
      <mesh position={[-facadeWidth / 2 + 1.6, totalHeight / 2, 0.15]} castShadow receiveShadow>
        <boxGeometry args={[3.2, totalHeight, 1.1]} />
        <meshStandardMaterial
          color={whiteMatColor}
          roughness={0.75}
          emissive={emissiveColor}
          emissiveIntensity={emissiveInt}
        />
      </mesh>
      <mesh position={[facadeWidth / 2 - 1.6, totalHeight / 2, 0.15]} castShadow receiveShadow>
        <boxGeometry args={[3.2, totalHeight, 1.1]} />
        <meshStandardMaterial
          color={whiteMatColor}
          roughness={0.75}
          emissive={emissiveColor}
          emissiveIntensity={emissiveInt}
        />
      </mesh>

      {/* Left & Right Upper Dark-Bronze Louver Screen Panels (Floors 3-5) */}
      {[leftCenterX, rightCenterX].map((cx, i) => (
        <group key={`louver-${i}`} position={[cx, upperY, 0.05]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[sideW - 2.6, upperH, 0.45]} />
            <meshStandardMaterial map={louverTexture} roughness={0.65} />
          </mesh>
          {/* Solid white architectural accent box on mid-lower right/left */}
          <mesh
            position={[i === 0 ? sideW * 0.12 : -sideW * 0.12, -upperH * 0.22, 0.35]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[sideW * 0.52, upperH * 0.54, 0.5]} />
            <meshStandardMaterial color={whiteMatColor} roughness={0.74} />
          </mesh>
          {/* Strip window inside the white projecting box */}
          <mesh position={[i === 0 ? sideW * 0.12 : -sideW * 0.12, -upperH * 0.2, 0.62]}>
            <planeGeometry args={[sideW * 0.3, upperH * 0.16]} />
            <meshStandardMaterial map={curtainTexture} roughness={0.3} metalness={0.25} />
          </mesh>
        </group>
      ))}

      {/* Lower-Level Glazed Curtain Walls (Ground & 1st Floor) */}
      {[leftCenterX, rightCenterX].map((cx, i) => (
        <mesh key={`glass-${i}`} position={[cx, lowerH / 2, 0.08]} receiveShadow>
          <boxGeometry args={[sideW - 2.6, lowerH - 0.3, 0.4]} />
          <meshStandardMaterial
            map={curtainTexture}
            roughness={0.22}
            metalness={0.35}
          />
        </mesh>
      ))}

      {/* Central Recessed Open-Balcony Atrium Bay (Upper floors only, leaving 2-story lobby open to walk through) */}
      <mesh position={[0, (totalHeight + lobbyH) / 2, -2.2]} receiveShadow>
        <boxGeometry args={[atriumW + 0.6, totalHeight - lobbyH - 0.5, 0.6]} />
        <meshStandardMaterial color="#d1d5db" roughness={0.85} />
      </mesh>
      {/* Open horizontal balcony slabs in central bay (floors 3 & 4 above the 2-story lobby) */}
      {[2, 3, 4].map((floorIdx) => (
        <mesh
          key={`balcony-${floorIdx}`}
          position={[0, floorIdx * (totalHeight / 5), -1.0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[atriumW, 0.42, 2.2]} />
          <meshStandardMaterial color={whiteMatColor} roughness={0.72} />
        </mesh>
      ))}

      {/* 2-Story Lobby Support Columns flanking the open walk-through entrance */}
      {[-atriumW / 2 + 0.6, atriumW / 2 - 0.6].map((lx, idx) => (
        <mesh key={`lobby-col-${idx}`} position={[lx, lobbyH / 2, 0.8]} castShadow receiveShadow>
          <cylinderGeometry args={[0.4, 0.44, lobbyH, 12]} />
          <meshStandardMaterial color={whiteMatColor} roughness={0.7} />
        </mesh>
      ))}

      {/* Paved Walk-Through Lobby & Entrance Apron */}
      <mesh position={[0, 0.1, -1.5]} receiveShadow>
        <boxGeometry args={[atriumW - 0.4, 0.2, 18]} />
        <meshStandardMaterial color="#d6cfc2" roughness={0.88} />
      </mesh>

      {/* White Pergola / Louver Beams at Top of Central Atrium */}
      {Array.from({ length: pergolaCount }).map((_, idx) => {
        const px = -atriumW / 2 + (idx + 1) * pergolaStep;
        return (
          <mesh key={`pergola-${idx}`} position={[px, totalHeight - 0.55, -0.8]} castShadow>
            <boxGeometry args={[0.28, 0.45, 2.6]} />
            <meshStandardMaterial color={whiteMatColor} roughness={0.7} />
          </mesh>
        );
      })}

      {/* Warm Amber/Timber 2-Story Entrance Canopy (raised to the blue line) */}
      <mesh position={[0, lobbyH, 0.65]} castShadow receiveShadow>
        <boxGeometry args={[atriumW - 0.8, 0.36, 3.6]} />
        <meshStandardMaterial color="#b46927" roughness={0.62} />
      </mesh>
    </group>
  );
}

export default function RBlock({ building: buildingProp = null, onSelect = null }) {
  const [hovered, setHovered] = useState(false);
  const selectedLocation = useCampusStore((s) => s.selectedLocation);
  const setSelectedLocation = useCampusStore((s) => s.setSelectedLocation);
  const flyTo = useCampusStore((s) => s.flyTo);

  const defaultBuilding = useMemo(
    () => BUILDINGS.find((b) => b.id === 'ece-block'),
    []
  );
  const building = buildingProp || defaultBuilding;

  const louverTexture = useMemo(() => createLouverScreenTexture(), []);
  const curtainTexture = useMemo(() => createCurtainWallTexture(), []);

  if (!building) return null;

  const { position, width, depth, floors, floorHeight, rotation } = building;
  const totalHeight = floors * floorHeight;
  const wingThick = 13.5;
  const innerW = width - wingThick * 2;
  const innerD = depth - wingThick * 2;
  const isSelected = selectedLocation?.id === building.id;
  const isHighlighted = hovered || isSelected;

  const handleClick = (e) => {
    e.stopPropagation();
    if (onSelect) {
      onSelect(building);
      return;
    }
    setSelectedLocation(building);
    const [bx, bz] = position;
    flyTo([bx + 75, totalHeight + 52, bz + 85], [bx, totalHeight * 0.4, bz]);
  };

  return (
    <group
      name="R Block"
      position={[position[0], 0, position[1]]}
      rotation={[0, rotation || 0, 0]}
      onClick={handleClick}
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
      {/* Ground Plinth */}
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <boxGeometry args={[width + 1.8, 0.16, depth + 1.8]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.9} />
      </mesh>

      {/* 4 Courtyard Structural Wing Volumes — Upper Floors (y = 7.2..totalHeight) */}
      {/* North Wing Upper */}
      <mesh
        position={[0, (totalHeight + 7.2) / 2, -(depth - wingThick) / 2]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[width - 0.6, totalHeight - 7.4, wingThick - 0.6]} />
        <meshStandardMaterial color="#e5e7eb" roughness={0.82} />
      </mesh>
      {/* South Wing Upper */}
      <mesh
        position={[0, (totalHeight + 7.2) / 2, (depth - wingThick) / 2]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[width - 0.6, totalHeight - 7.4, wingThick - 0.6]} />
        <meshStandardMaterial color="#e5e7eb" roughness={0.82} />
      </mesh>
      {/* West Wing Upper */}
      <mesh
        position={[-(width - wingThick) / 2, (totalHeight + 7.2) / 2, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[wingThick - 0.6, totalHeight - 7.4, innerD]} />
        <meshStandardMaterial color="#e5e7eb" roughness={0.82} />
      </mesh>
      {/* East Wing Upper */}
      <mesh
        position={[(width - wingThick) / 2, (totalHeight + 7.2) / 2, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[wingThick - 0.6, totalHeight - 7.4, innerD]} />
        <meshStandardMaterial color="#e5e7eb" roughness={0.82} />
      </mesh>

      {/* Lower 2-Story Wing Volumes (y = 0..7.2) split around the Open Walk-Through Lobbies */}
      {[-1, 1].map((side) => {
        const nsLobbyGap = Math.min(17, width * 0.24);
        const nsSegW = (width - nsLobbyGap) / 2 - 0.3;
        const nsSegX = side * (nsLobbyGap / 2 + nsSegW / 2);

        const ewLobbyGap = Math.min(17, depth * 0.24);
        const ewSegD = Math.max(4, (innerD - ewLobbyGap) / 2);
        const ewSegZ = side * (ewLobbyGap / 2 + ewSegD / 2);

        return (
          <React.Fragment key={`gf-side-${side}`}>
            {/* North Wing Lower Left/Right */}
            <mesh position={[nsSegX, 3.6, -(depth - wingThick) / 2]} castShadow receiveShadow>
              <boxGeometry args={[nsSegW, 7.2, wingThick - 0.6]} />
              <meshStandardMaterial color="#e5e7eb" roughness={0.82} />
            </mesh>
            {/* South Wing Lower Left/Right */}
            <mesh position={[nsSegX, 3.6, (depth - wingThick) / 2]} castShadow receiveShadow>
              <boxGeometry args={[nsSegW, 7.2, wingThick - 0.6]} />
              <meshStandardMaterial color="#e5e7eb" roughness={0.82} />
            </mesh>
            {/* West Wing Lower North/South */}
            <mesh position={[-(width - wingThick) / 2, 3.6, ewSegZ]} castShadow receiveShadow>
              <boxGeometry args={[wingThick - 0.6, 7.2, ewSegD]} />
              <meshStandardMaterial color="#e5e7eb" roughness={0.82} />
            </mesh>
            {/* East Wing Lower North/South */}
            <mesh position={[(width - wingThick) / 2, 3.6, ewSegZ]} castShadow receiveShadow>
              <boxGeometry args={[wingThick - 0.6, 7.2, ewSegD]} />
              <meshStandardMaterial color="#e5e7eb" roughness={0.82} />
            </mesh>
          </React.Fragment>
        );
      })}

      {/* 4 Identical Architectural Facades (North, South, East, West) */}
      {/* North Facade (-Z) */}
      <RBlockFacade
        facadeWidth={width}
        totalHeight={totalHeight}
        position={[0, 0, -depth / 2]}
        rotationY={Math.PI}
        louverTexture={louverTexture}
        curtainTexture={curtainTexture}
        isHighlighted={isHighlighted}
      />
      {/* South Facade (+Z) */}
      <RBlockFacade
        facadeWidth={width}
        totalHeight={totalHeight}
        position={[0, 0, depth / 2]}
        rotationY={0}
        louverTexture={louverTexture}
        curtainTexture={curtainTexture}
        isHighlighted={isHighlighted}
      />
      {/* East Facade (+X) */}
      <RBlockFacade
        facadeWidth={depth}
        totalHeight={totalHeight}
        position={[width / 2, 0, 0]}
        rotationY={Math.PI / 2}
        louverTexture={louverTexture}
        curtainTexture={curtainTexture}
        isHighlighted={isHighlighted}
      />
      {/* West Facade (-X) */}
      <RBlockFacade
        facadeWidth={depth}
        totalHeight={totalHeight}
        position={[-width / 2, 0, 0]}
        rotationY={-Math.PI / 2}
        louverTexture={louverTexture}
        curtainTexture={curtainTexture}
        isHighlighted={isHighlighted}
      />

      {/* Rooftop Solar Panel Arrays on North & South Wings */}
      {[-(depth - wingThick) / 2, (depth - wingThick) / 2].map((wz, wi) => (
        <group key={`solar-wing-${wi}`} position={[0, totalHeight + 0.35, wz]}>
          {[-24, -12, 0, 12, 24].map((sx) => (
            <mesh
              key={sx}
              position={[sx, 0.2, 0]}
              rotation={[-0.22, 0, 0]}
              castShadow
            >
              <boxGeometry args={[9.5, 0.14, 7.5]} />
              <meshStandardMaterial color="#17304d" roughness={0.3} metalness={0.55} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Central Courtyard Paving & Greenery */}
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <boxGeometry args={[innerW, 0.12, innerD]} />
        <meshStandardMaterial color="#cfc6b6" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.18, 0]} receiveShadow>
        <boxGeometry args={[innerW * 0.45, 0.18, innerD * 0.45]} />
        <meshStandardMaterial color="#4a7c44" roughness={0.95} />
      </mesh>

      {/* Hover Tooltip */}
      {hovered && (
        <Html
          position={[0, totalHeight + 5.5, 0]}
          center
          distanceFactor={240}
          style={{ pointerEvents: 'none' }}
        >
          <div className="hud-glass" style={{ padding: '5px 11px', whiteSpace: 'nowrap' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: '#f8fafc' }}>
              R Block
            </span>
          </div>
        </Html>
      )}
    </group>
  );
}
