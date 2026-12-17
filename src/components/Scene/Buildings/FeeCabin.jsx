import React, { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { Html } from '@react-three/drei';

export const FEE_CABIN_POSITION = [-265.5, 0, 132.0];
export const FEE_CABIN_ROTATION = [0, 0, 0];

/**
 * Procedural CanvasTexture for the "ADMISSION FEE PAYMENT" fascia signboard.
 */
let cachedFeeSignTexture = null;
function createFeeSignboardTexture() {
  if (cachedFeeSignTexture) return cachedFeeSignTexture;
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');

  // Deep KL University navy/slate background
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Crimson accent top & bottom borders
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(0, 0, canvas.width, 14);
  ctx.fillRect(0, canvas.height - 14, canvas.width, 14);

  // Gold inner frame
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 5;
  ctx.strokeRect(18, 22, canvas.width - 36, canvas.height - 44);

  // Subtitle
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 26px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('KL UNIVERSITY  •  ACCOUNTS & ADMISSIONS', canvas.width / 2, 58);

  // Main title
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 54px "Segoe UI", Arial, sans-serif';
  ctx.fillText('ADMISSION FEE PAYMENT', canvas.width / 2, 122);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  cachedFeeSignTexture = texture;
  return texture;
}

/**
 * Small administrative Fee Payment Cabin located in the back-left corner
 * of the FED Block U-shaped courtyard at [-265.5, 0, 132.0], facing North (-Z)
 * toward the courtyard entrance. Visible in both Campus View and Play Mode.
 */
export default function FeeCabin() {
  const [hovered, setHovered] = useState(false);
  const signTexture = useMemo(() => createFeeSignboardTexture(), []);

  const w = 6.2;
  const d = 4.6;
  const wallH = 3.1;
  const plinthH = 0.14;

  return (
    <group
      name="Admission Fee Payment Cabin"
      position={FEE_CABIN_POSITION}
      rotation={FEE_CABIN_ROTATION}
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
      {/* Concrete Plinth */}
      <mesh position={[0, plinthH / 2, 0]} receiveShadow castShadow>
        <boxGeometry args={[w + 1.0, plinthH, d + 1.2]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.9} />
      </mesh>

      {/* Interior Floor Tile */}
      <mesh position={[0, plinthH + 0.02, 0]} receiveShadow>
        <boxGeometry args={[w - 0.15, 0.04, d - 0.15]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
      </mesh>

      {/* Back Wall (South, +Z) */}
      <mesh position={[0, plinthH + wallH / 2, d / 2 - 0.1]} castShadow receiveShadow>
        <boxGeometry args={[w, wallH, 0.2]} />
        <meshStandardMaterial color="#f1ece1" roughness={0.8} />
      </mesh>

      {/* Left Wall (West, -X) */}
      <mesh position={[-w / 2 + 0.1, plinthH + wallH / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.2, wallH, d]} />
        <meshStandardMaterial color="#f1ece1" roughness={0.8} />
      </mesh>

      {/* Right Wall (East, +X) with Side Door */}
      <mesh position={[w / 2 - 0.1, plinthH + wallH / 2, 0.85]} castShadow receiveShadow>
        <boxGeometry args={[0.2, wallH, d - 1.7]} />
        <meshStandardMaterial color="#f1ece1" roughness={0.8} />
      </mesh>
      {/* Side Door Frame & Leaf */}
      <mesh position={[w / 2 - 0.1, plinthH + 1.15, -1.25]} castShadow>
        <boxGeometry args={[0.16, 2.2, 1.0]} />
        <meshStandardMaterial color="#475569" roughness={0.5} />
      </mesh>
      <mesh position={[w / 2 - 0.1, plinthH + 2.65, -1.25]} castShadow>
        <boxGeometry args={[0.2, 0.8, 1.4]} />
        <meshStandardMaterial color="#f1ece1" roughness={0.8} />
      </mesh>

      {/* Front Wall (North, -Z) Lower Knee Wall + Left/Right Pillars */}
      <mesh position={[0, plinthH + 0.52, -d / 2 + 0.1]} castShadow receiveShadow>
        <boxGeometry args={[w, 1.04, 0.2]} />
        <meshStandardMaterial color="#e5ded0" roughness={0.8} />
      </mesh>
      {/* Crimson Accent Stripe on Front Lower Wall */}
      <mesh position={[0, plinthH + 0.96, -d / 2 - 0.01]}>
        <boxGeometry args={[w + 0.04, 0.16, 0.04]} />
        <meshStandardMaterial color="#991b1b" roughness={0.6} />
      </mesh>
      {/* Front Corner Pillars */}
      <mesh position={[-w / 2 + 0.25, plinthH + wallH / 2, -d / 2 + 0.1]} castShadow>
        <boxGeometry args={[0.5, wallH, 0.24]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.7} />
      </mesh>
      <mesh position={[w / 2 - 0.25, plinthH + wallH / 2, -d / 2 + 0.1]} castShadow>
        <boxGeometry args={[0.5, wallH, 0.24]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.7} />
      </mesh>
      {/* Front Top Header */}
      <mesh position={[0, plinthH + wallH - 0.3, -d / 2 + 0.1]} castShadow>
        <boxGeometry args={[w, 0.6, 0.22]} />
        <meshStandardMaterial color="#f1ece1" roughness={0.8} />
      </mesh>

      {/* Glass Service Window (North Face) */}
      <mesh position={[0, plinthH + 1.82, -d / 2 + 0.1]}>
        <boxGeometry args={[w - 1.1, 1.45, 0.05]} />
        <meshStandardMaterial
          color="#93c5fd"
          transparent
          opacity={0.38}
          roughness={0.15}
          metalness={0.2}
        />
      </mesh>
      {/* Window Mullions */}
      {[-1.5, 0, 1.5].map((mx) => (
        <mesh key={mx} position={[mx, plinthH + 1.82, -d / 2 + 0.1]}>
          <boxGeometry args={[0.06, 1.48, 0.08]} />
          <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.5} />
        </mesh>
      ))}

      {/* Exterior & Interior Payment Counter */}
      <mesh position={[0, plinthH + 1.04, -d / 2 + 0.05]} castShadow receiveShadow>
        <boxGeometry args={[w - 0.9, 0.08, 0.72]} />
        <meshStandardMaterial color="#78350f" roughness={0.55} />
      </mesh>

      {/* Inner Administrative Desk */}
      <mesh position={[0, plinthH + 0.76, -0.75]} castShadow receiveShadow>
        <boxGeometry args={[3.4, 0.07, 0.9]} />
        <meshStandardMaterial color="#92400e" roughness={0.6} />
      </mesh>
      {[-1.55, 1.55].map((lx) => (
        <mesh key={lx} position={[lx, plinthH + 0.38, -0.75]} castShadow>
          <boxGeometry args={[0.08, 0.76, 0.8]} />
          <meshStandardMaterial color="#334155" roughness={0.6} />
        </mesh>
      ))}

      {/* Computer Monitor & Keyboard on Desk */}
      <group position={[0.45, plinthH + 0.8, -0.75]}>
        <mesh position={[0, 0.04, 0]}>
          <boxGeometry args={[0.24, 0.03, 0.2]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.16, 0]}>
          <boxGeometry args={[0.05, 0.22, 0.05]} />
          <meshStandardMaterial color="#1e293b" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.34, 0.02]}>
          <boxGeometry args={[0.64, 0.4, 0.04]} />
          <meshStandardMaterial color="#0f172a" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.34, -0.002]}>
          <planeGeometry args={[0.58, 0.34]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#0284c7"
            emissiveIntensity={0.45}
            roughness={0.2}
          />
        </mesh>
        <mesh position={[0, 0.02, -0.22]}>
          <boxGeometry args={[0.42, 0.02, 0.14]} />
          <meshStandardMaterial color="#334155" roughness={0.6} />
        </mesh>
      </group>

      {/* Office Chairs */}
      {[-0.55, 0.75].map((cx, idx) => (
        <group key={idx} position={[cx, plinthH, 0.15]}>
          <mesh position={[0, 0.45, 0]} castShadow>
            <boxGeometry args={[0.48, 0.07, 0.48]} />
            <meshStandardMaterial color="#1e293b" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.72, 0.21]} castShadow>
            <boxGeometry args={[0.46, 0.48, 0.07]} />
            <meshStandardMaterial color="#1e293b" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.24, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.42, 8]} />
            <meshStandardMaterial color="#475569" metalness={0.5} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.04, 0]}>
            <cylinderGeometry args={[0.26, 0.26, 0.04, 12]} />
            <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.5} />
          </mesh>
        </group>
      ))}

      {/* Overhanging Roof */}
      <mesh position={[0, plinthH + wallH + 0.16, -0.25]} castShadow receiveShadow>
        <boxGeometry args={[w + 1.0, 0.32, d + 1.3]} />
        <meshStandardMaterial color="#334155" roughness={0.7} />
      </mesh>
      <mesh position={[0, plinthH + wallH + 0.36, -0.25]} castShadow>
        <boxGeometry args={[w + 0.6, 0.14, d + 0.9]} />
        <meshStandardMaterial color="#991b1b" roughness={0.6} />
      </mesh>

      {/* Signboard: ADMISSION FEE PAYMENT (North Fascia) */}
      <mesh position={[0, plinthH + wallH + 0.18, -d / 2 - 0.92]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[5.4, 0.95]} />
        <meshStandardMaterial map={signTexture} roughness={0.45} />
      </mesh>
      {/* Signboard Backing */}
      <mesh position={[0, plinthH + wallH + 0.18, -d / 2 - 0.89]}>
        <boxGeometry args={[5.5, 1.02, 0.05]} />
        <meshStandardMaterial color="#0f172a" roughness={0.6} />
      </mesh>

      {/* Subtle Hover Tooltip in Campus View */}
      {hovered && (
        <Html
          position={[0, plinthH + wallH + 1.5, 0]}
          center
          distanceFactor={160}
          style={{ pointerEvents: 'none' }}
        >
          <div
            style={{
              background: 'rgba(15, 23, 42, 0.92)',
              color: '#f8fafc',
              padding: '5px 11px',
              borderRadius: '8px',
              fontSize: '12px',
              fontWeight: 600,
              whiteSpace: 'nowrap',
              border: '1px solid rgba(250, 204, 21, 0.45)',
            }}
          >
            Admission Fee Payment Cabin
          </div>
        </Html>
      )}
    </group>
  );
}
