import React, { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import { BUILDINGS } from '../../../data/buildings.js';
import { useCampusStore } from '../../../store/useCampusStore.js';

/**
 * Procedural CanvasTexture for the signature dark charcoal fascia
 * with yellow/gold "SATISH CANTEEN" signboard and McCain / food graphics.
 */
let cachedSateeshTexture = null;
function createSateeshFasciaTexture() {
  if (cachedSateeshTexture) return cachedSateeshTexture;
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  // Dark charcoal fascia background
  ctx.fillStyle = '#1d1d21';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle gold trim line at bottom
  ctx.fillStyle = '#ca8a04';
  ctx.fillRect(0, canvas.height - 6, canvas.width, 6);

  // Left brand accent badge
  ctx.fillStyle = '#eab308';
  ctx.fillRect(60, 22, 120, 76);
  ctx.fillStyle = '#1d1d21';
  ctx.font = 'bold 24px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SNACKS', 120, 60);

  // McCain green/yellow emblem
  ctx.fillStyle = '#15803d';
  ctx.fillRect(280, 20, 125, 80);
  ctx.fillStyle = '#fde047';
  ctx.font = 'italic bold 30px Georgia, serif';
  ctx.fillText('McCain', 342, 60);

  // Main "SATISH CANTEEN" yellow/gold signboard
  ctx.fillStyle = '#facc15';
  ctx.fillRect(435, 16, 330, 88);
  ctx.strokeStyle = '#713f12';
  ctx.lineWidth = 4;
  ctx.strokeRect(439, 20, 322, 80);

  ctx.fillStyle = '#1c1917';
  ctx.font = '900 34px "Segoe UI", Arial, sans-serif';
  ctx.fillText('SATISH CANTEEN', 600, 62);

  // Right beverage / tea badge
  ctx.fillStyle = '#eab308';
  ctx.fillRect(835, 22, 125, 76);
  ctx.fillStyle = '#1d1d21';
  ctx.font = 'bold 22px Arial, sans-serif';
  ctx.fillText('BEVERAGES', 897, 60);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  cachedSateeshTexture = texture;
  return texture;
}

/**
 * Sateesh Canteen — built strictly inside its allocated 20m x 30m footprint
 * at [-215, -156.8] based on the uploaded reference photograph.
 */
export default function SateeshCanteen() {
  const [hovered, setHovered] = useState(false);
  const selectedLocation = useCampusStore((s) => s.selectedLocation);
  const setSelectedLocation = useCampusStore((s) => s.setSelectedLocation);
  const flyTo = useCampusStore((s) => s.flyTo);

  const building = useMemo(
    () => BUILDINGS.find((b) => b.id === 'custom-building-1796645728565'),
    []
  );

  const fasciaTexture = useMemo(() => createSateeshFasciaTexture(), []);

  if (!building) return null;

  const { position, width, depth, rotation } = building;
  // Strictly bounded inside allocated width (20m) x depth (30m)
  const w = width; // 20m (X: -10 to +10)
  const d = depth; // 30m (Z: -15 to +15)
  const roofH = 4.1;
  const fasciaY = 3.2;
  const isSelected = selectedLocation?.id === building.id;

  const handleClick = (e) => {
    e.stopPropagation();
    setSelectedLocation(building);
    const [bx, bz] = position;
    flyTo([bx - 42, 26, bz + 34], [bx, 2, bz]);
  };

  // Yellow folding shutter/column Z positions along the 30m front
  const dividerZs = [-13.8, -5.2, 4.8, 13.8];

  // Foreground concrete planter/seating boxes (kept strictly inside X >= -9.6)
  const planterZs = [-10.5, 0.2, 10.5];

  return (
    <group
      name={building.name}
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
      {/* Paved Concrete Floor Slab (strictly 20m x 30m) */}
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <boxGeometry args={[w, 0.16, d]} />
        <meshStandardMaterial color="#c8bfb0" roughness={0.92} />
      </mesh>

      {/* Rear Wall (East side, +X = +9.6) */}
      <mesh position={[w / 2 - 0.3, 1.85, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.45, 3.5, d - 0.4]} />
        <meshStandardMaterial color="#e5e7eb" roughness={0.85} />
      </mesh>

      {/* North & South End Walls */}
      <mesh position={[2.2, 1.85, -d / 2 + 0.3]} castShadow receiveShadow>
        <boxGeometry args={[w - 4.8, 3.5, 0.45]} />
        <meshStandardMaterial color="#e5e7eb" roughness={0.85} />
      </mesh>
      <mesh position={[2.2, 1.85, d / 2 - 0.3]} castShadow receiveShadow>
        <boxGeometry args={[w - 4.8, 3.5, 0.45]} />
        <meshStandardMaterial color="#e5e7eb" roughness={0.85} />
      </mesh>

      {/* Interior Serving Counters & Display Cases */}
      <mesh position={[3.2, 0.65, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 1.15, d - 3.2]} />
        <meshStandardMaterial color="#64748b" roughness={0.5} metalness={0.3} />
      </mesh>
      {/* Countertop Stainless Steel Trim */}
      <mesh position={[3.2, 1.26, 0]} receiveShadow>
        <boxGeometry args={[2.4, 0.08, d - 3.0]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.35} metalness={0.55} />
      </mesh>

      {/* Red & Dark Beverage Coolers behind counter */}
      {[-8.5, 0.5, 9.0].map((cz, idx) => (
        <mesh key={`cooler-${idx}`} position={[7.8, 1.25, cz]} castShadow>
          <boxGeometry args={[1.3, 2.3, 1.6]} />
          <meshStandardMaterial color={idx === 1 ? '#b91c1c' : '#1e293b'} roughness={0.4} />
        </mesh>
      ))}

      {/* Warm Interior Ceiling Glow Strip */}
      <mesh position={[3.0, 2.72, 0]}>
        <boxGeometry args={[1.2, 0.08, d - 4]} />
        <meshStandardMaterial
          color="#fef3c7"
          emissive="#fde68a"
          emissiveIntensity={0.65}
        />
      </mesh>

      {/* Yellow Folding Doors / Structural Partition Pillars (Front West side) */}
      {dividerZs.map((dz, idx) => (
        <group key={`door-${idx}`} position={[0.2, 1.4, dz]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.1, 2.65, 0.28]} />
            <meshStandardMaterial color="#eab308" roughness={0.6} />
          </mesh>
          <mesh position={[-0.55, 0, 0]} castShadow>
            <boxGeometry args={[0.16, 2.7, 0.34]} />
            <meshStandardMaterial color="#334155" roughness={0.5} />
          </mesh>
        </group>
      ))}

      {/* Signature Dark Charcoal Upper Fascia Band (West Front & East Back) */}
      <mesh position={[4.2, fasciaY, 0]} castShadow receiveShadow>
        <boxGeometry args={[w - 8.6, 0.96, d - 0.2]} />
        <meshStandardMaterial color="#1d1d21" roughness={0.7} />
      </mesh>

      {/* Front "SATISH CANTEEN" Signboard Fascia facing West (-X toward road) */}
      <mesh position={[-0.12, fasciaY, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[d - 0.6, 0.92]} />
        <meshStandardMaterial map={fasciaTexture} roughness={0.5} />
      </mesh>

      {/* Low-Profile Corrugated Light-Grey Sloping Roof (strictly inside 20m x 30m) */}
      <mesh
        position={[4.2, roofH - 0.2, 0]}
        rotation={[0, 0, -0.06]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[w - 7.8, 0.18, d - 0.1]} />
        <meshStandardMaterial
          color={hovered || isSelected ? '#ffffff' : '#d8dde3'}
          roughness={0.65}
          metalness={0.2}
          emissive={hovered || isSelected ? '#38bdf8' : '#000000'}
          emissiveIntensity={hovered || isSelected ? 0.12 : 0}
        />
      </mesh>

      {/* Front Concrete Planter / Seating Boxes (inside X ∈ [-9.2, -6.2]) */}
      {planterZs.map((pz, idx) => (
        <group key={`planter-${idx}`} position={[-7.6, 0.35, pz]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[2.2, 0.54, 2.6]} />
            <meshStandardMaterial color="#475569" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.35, 0]} castShadow>
            <dodecahedronGeometry args={[0.7, 0]} />
            <meshStandardMaterial color="#2f7a38" roughness={0.9} />
          </mesh>
        </group>
      ))}

      {/* Green Recycling Bin Prop (from reference photo) */}
      <mesh position={[-3.8, 0.52, -3.5]} castShadow>
        <boxGeometry args={[0.65, 0.88, 0.65]} />
        <meshStandardMaterial color="#15803d" roughness={0.65} />
      </mesh>

      {/* Hover Tooltip */}
      {hovered && (
        <Html
          position={[0, roofH + 2.0, 0]}
          center
          distanceFactor={150}
          style={{ pointerEvents: 'none' }}
        >
          <div className="hud-glass" style={{ padding: '4px 10px', whiteSpace: 'nowrap' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: '#f8fafc' }}>
              {building.name}
            </span>
          </div>
        </Html>
      )}
    </group>
  );
}
