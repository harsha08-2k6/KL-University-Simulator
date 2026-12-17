import React, { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { ROADS } from '../../data/roads.js';
import { PLAZAS } from '../../data/facilities.js';

/**
 * Samples positions along a polyline at fixed distance intervals.
 * Returns { x, z, nx, nz, dirX, dirZ } where (nx, nz) is the right-hand unit normal.
 */
function samplePolyline(points, stepDist) {
  const samples = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [x1, z1] = points[i];
    const [x2, z2] = points[i + 1];
    const dx = x2 - x1;
    const dz = z2 - z1;
    const segLen = Math.hypot(dx, dz);
    if (segLen < 4) continue;

    const dirX = dx / segLen;
    const dirZ = dz / segLen;
    // Right-hand perpendicular normal
    const nx = -dirZ;
    const nz = dirX;

    const count = Math.max(1, Math.floor(segLen / stepDist));
    for (let j = 1; j <= count; j++) {
      const t = j / (count + 1);
      samples.push({
        x: x1 + dx * t,
        z: z1 + dz * t,
        nx,
        nz,
        dirX,
        dirZ,
      });
    }
  }
  return samples;
}

/**
 * Generates placement transforms for streetlights, benches, and dustbins.
 */
function generateFurnitureTransforms() {
  const streetlights = [];
  const benches = [];
  const dustbins = [];

  ROADS.forEach((road) => {
    if (road.hasStreetlights) {
      const step = road.type === 'highway' || road.type === 'main' ? 36 : 42;
      const samples = samplePolyline(road.points, step);
      const offset = road.width / 2 + 1.1;

      samples.forEach((s, idx) => {
        // Place on both sides for highway/main, alternating for internal roads
        const sides =
          road.type === 'highway' || road.type === 'main'
            ? [1, -1]
            : [idx % 2 === 0 ? 1 : -1];

        sides.forEach((side) => {
          const px = s.x + s.nx * offset * side;
          const pz = s.z + s.nz * offset * side;
          // Outward normal from road center to pole is (s.nx * side, s.nz * side)
          // Local +X arm points inward toward road center:
          const ry = Math.atan2(s.nz * side, -(s.nx * side));
          streetlights.push({ x: px, z: pz, ry });

          // Add a dustbin near every 4th streetlight on main/internal roads
          if (idx % 4 === 1 && side === 1) {
            dustbins.push({
              x: px + s.dirX * 1.4,
              z: pz + s.dirZ * 1.4,
              ry,
            });
          }
        });
      });
    }

    // Place benches along walkways and main roads
    if (road.type === 'walkway' || road.type === 'main') {
      const step = road.type === 'walkway' ? 16 : 65;
      const samples = samplePolyline(road.points, step);
      const offset = road.width / 2 + 1.4;
      samples.forEach((s, idx) => {
        const side = idx % 2 === 0 ? 1 : -1;
        const bx = s.x + s.nx * offset * side;
        const bz = s.z + s.nz * offset * side;
        const ry = Math.atan2(s.nx * side, s.nz * side);
        benches.push({ x: bx, z: bz, ry });
      });
    }
  });

  // Add perimeter benches and dustbins around each plaza
  PLAZAS.forEach((plaza) => {
    const [px, pz] = plaza.position;
    const hw = plaza.width / 2 - 1.6;
    const hd = plaza.depth / 2 - 1.6;
    const count = Math.min(plaza.benches || 6, 12);

    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const slot = Math.floor(i / 2);
      const spanCount = Math.ceil(count / 2);
      const bx = px - hw * 0.7 + ((hw * 1.4) * (slot + 0.5)) / spanCount;
      const bz = pz + hd * side;
      benches.push({ x: bx, z: bz, ry: side > 0 ? Math.PI : 0 });
    }

    // Corner dustbins for each plaza
    dustbins.push(
      { x: px - hw, z: pz - hd, ry: 0 },
      { x: px + hw, z: pz + hd, ry: 0 }
    );
  });

  return { streetlights, benches, dustbins };
}

/**
 * Creates a crisp procedural signboard CanvasTexture for the KL University entrance arch.
 */
let cachedEntranceSignTex = null;
function createEntranceSignTexture() {
  if (cachedEntranceSignTex) return cachedEntranceSignTex;
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Deep KL maroon background
  ctx.fillStyle = '#7a1820';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Gold border
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, canvas.width - 24, canvas.height - 24);

  // Main title
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 78px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('KL UNIVERSITY', canvas.width / 2, 102);

  // Subtitle
  ctx.fillStyle = '#f3d27a';
  ctx.font = '600 32px Arial, sans-serif';
  ctx.fillText('VADDESWARAM  •  PHASE 1 CAMPUS', canvas.width / 2, 182);

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  cachedEntranceSignTex = texture;
  return texture;
}

/**
 * Grand KL University Main Entrance Archway & Guard Booth at the west entrance of KL Univ Main Rd.
 */
function MainEntranceArchway() {
  const signTexture = useMemo(() => createEntranceSignTexture(), []);
  // West entrance of KL Univ Main Rd is at x = -370, z = -23
  const archX = -370;
  const archZ = -23;
  const span = 16.4;
  const pillarH = 9.2;

  return (
    <group position={[archX, 0, archZ]} name="kl-main-entrance-arch">
      {/* North & South Stone Gate Pillars */}
      {[-span / 2, span / 2].map((pz, idx) => (
        <group key={idx} position={[0, 0, pz]}>
          {/* Base Plinth */}
          <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.2, 0.9, 3.2]} />
            <meshStandardMaterial color="#8c8378" roughness={0.85} />
          </mesh>
          {/* Main Pillar Shaft */}
          <mesh position={[0, pillarH / 2 + 0.5, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.3, pillarH, 2.3]} />
            <meshStandardMaterial color="#efe7da" roughness={0.75} />
          </mesh>
          {/* Maroon Accent Band */}
          <mesh position={[0, pillarH - 1.2, 0]}>
            <boxGeometry args={[2.45, 0.9, 2.45]} />
            <meshStandardMaterial color="#7a1820" roughness={0.6} />
          </mesh>
          {/* Pillar Capital */}
          <mesh position={[0, pillarH + 0.75, 0]} castShadow>
            <boxGeometry args={[2.8, 0.6, 2.8]} />
            <meshStandardMaterial color="#d4af37" roughness={0.45} metalness={0.35} />
          </mesh>
        </group>
      ))}

      {/* Overhead Spanning Arch Beam */}
      <mesh position={[0, 7.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.4, 2.5, span + 2.2]} />
        <meshStandardMaterial color="#f2eadc" roughness={0.7} />
      </mesh>

      {/* Top Maroon & Gold Cornice */}
      <mesh position={[0, 9.25, 0]} castShadow>
        <boxGeometry args={[2.8, 0.55, span + 2.8]} />
        <meshStandardMaterial color="#7a1820" roughness={0.6} />
      </mesh>

      {/* Central Pediment Crest */}
      <mesh position={[0, 10.1, 0]} castShadow>
        <boxGeometry args={[2.0, 1.3, 5.4]} />
        <meshStandardMaterial color="#d4af37" roughness={0.4} metalness={0.4} />
      </mesh>

      {/* West-facing Signboard (facing NH 5 approaching campus) */}
      <mesh position={[-1.23, 7.8, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[12.8, 2.2]} />
        <meshStandardMaterial map={signTexture} roughness={0.45} />
      </mesh>

      {/* East-facing Signboard (facing campus interior) */}
      <mesh position={[1.23, 7.8, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[12.8, 2.2]} />
        <meshStandardMaterial map={signTexture} roughness={0.45} />
      </mesh>

      {/* Open Metal Gate Panels (folded fully to the sides so entrance is ALWAYS OPEN) */}
      {[-1, 1].map((side) => (
        <group
          key={`main-open-panel-${side}`}
          position={[3.4, 1.25, side * (span / 2 - 1.1)]}
        >
          <mesh castShadow>
            <boxGeometry args={[4.4, 2.1, 0.16]} />
            <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.95, 0]}>
            <boxGeometry args={[4.4, 0.14, 0.2]} />
            <meshStandardMaterial color="#d4af37" metalness={0.5} roughness={0.4} />
          </mesh>
        </group>
      ))}

      {/* Security Guard Cabin next to South Pillar */}
      <group position={[3.2, 0, span / 2 + 1.8]}>
        <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.4, 3.0, 2.8]} />
          <meshStandardMaterial color="#f0e8dc" roughness={0.75} />
        </mesh>
        <mesh position={[0, 3.15, 0]} castShadow>
          <boxGeometry args={[4.0, 0.3, 3.4]} />
          <meshStandardMaterial color="#7a1820" roughness={0.65} />
        </mesh>
        <mesh position={[0, 1.8, -1.42]}>
          <boxGeometry args={[2.0, 1.1, 0.08]} />
          <meshStandardMaterial color="#1e3a52" metalness={0.75} roughness={0.2} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Creates a crisp CanvasTexture for the Boys Hostel Gate signboard.
 */
let cachedBoysHostelSignTex = null;
function createBoysHostelSignTexture() {
  if (cachedBoysHostelSignTex) return cachedBoysHostelSignTex;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 42px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BOYS HOSTEL GATE', canvas.width / 2, 52);

  ctx.fillStyle = '#f87171';
  ctx.font = 'bold 22px Arial, sans-serif';
  ctx.fillText('RESTRICTED ENTRY • CLOSED', canvas.width / 2, 94);

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  cachedBoysHostelSignTex = texture;
  return texture;
}

/**
 * Boys Hostel Security Gate at the NW Hostel boundary connecting
 * Northern Perimeter Rd to NH 5 (x = -422, z = -172). ALWAYS CLOSED.
 */
function BoysHostelGate() {
  const signTexture = useMemo(() => createBoysHostelSignTexture(), []);
  const gateX = -422;
  const gateZ = -172;
  const span = 11.6;
  const pillarH = 5.2;

  return (
    <group position={[gateX, 0, gateZ]} name="boys-hostel-gate">
      {/* North & South Stone Gate Pillars */}
      {[-span / 2, span / 2].map((pz, idx) => (
        <group key={idx} position={[0, 0, pz]}>
          <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.0, 0.7, 2.0]} />
            <meshStandardMaterial color="#64748b" roughness={0.88} />
          </mesh>
          <mesh position={[0, pillarH / 2 + 0.35, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.4, pillarH, 1.4]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.78} />
          </mesh>
          <mesh position={[0, pillarH + 0.5, 0]} castShadow>
            <boxGeometry args={[1.8, 0.4, 1.8]} />
            <meshStandardMaterial color="#7a1820" roughness={0.65} />
          </mesh>
          {/* Gate Hinges */}
          <mesh position={[0, 1.1, pz < 0 ? 0.76 : -0.76]}>
            <cylinderGeometry args={[0.1, 0.1, 0.35, 8]} />
            <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh position={[0, 2.2, pz < 0 ? 0.76 : -0.76]}>
            <cylinderGeometry args={[0.1, 0.1, 0.35, 8]} />
            <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.3} />
          </mesh>
        </group>
      ))}

      {/* Overhead Signboard Beam */}
      <mesh position={[0, 4.9, 0]} castShadow>
        <boxGeometry args={[1.1, 1.3, span + 1.2]} />
        <meshStandardMaterial color="#1e293b" roughness={0.7} />
      </mesh>
      <mesh position={[-0.58, 4.9, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[8.4, 1.1]} />
        <meshStandardMaterial map={signTexture} roughness={0.45} />
      </mesh>
      <mesh position={[0.58, 4.9, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[8.4, 1.1]} />
        <meshStandardMaterial map={signTexture} roughness={0.45} />
      </mesh>

      {/* CLOSED Heavy Steel Double Gate Panels spanning across the entrance */}
      {[-2.55, 2.55].map((panelZ, idx) => (
        <group key={`closed-panel-${idx}`} position={[0, 1.45, panelZ]}>
          {/* Solid lower steel kickplate */}
          <mesh position={[0, -0.75, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.2, 0.9, 5.0]} />
            <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.4} />
          </mesh>
          {/* Top & middle horizontal rails */}
          <mesh position={[0, 0.95, 0]} castShadow>
            <boxGeometry args={[0.22, 0.16, 5.0]} />
            <meshStandardMaterial color="#7a1820" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.25, 0]} castShadow>
            <boxGeometry args={[0.18, 0.12, 5.0]} />
            <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.4} />
          </mesh>
          {/* Vertical steel bars */}
          {[-2.0, -1.2, -0.4, 0.4, 1.2, 2.0].map((bz, bi) => (
            <mesh key={bi} position={[0, 0.35, bz]} castShadow>
              <boxGeometry args={[0.12, 1.35, 0.12]} />
              <meshStandardMaterial color="#0f172a" metalness={0.75} roughness={0.35} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Security Guard Cabin next to South Pillar */}
      <group position={[2.4, 0, span / 2 + 1.8]}>
        <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.8, 2.7, 2.4]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.78} />
        </mesh>
        <mesh position={[0, 2.82, 0]} castShadow>
          <boxGeometry args={[3.3, 0.26, 2.9]} />
          <meshStandardMaterial color="#7a1820" roughness={0.65} />
        </mesh>
      </group>
    </group>
  );
}

export function StreetFurniture() {
  const { streetlights, benches, dustbins } = useMemo(() => generateFurnitureTransforms(), []);

  const poleRef = useRef();
  const armRef = useRef();
  const lampRef = useRef();
  const benchSeatRef = useRef();
  const benchBackRef = useRef();
  const benchFrameRef = useRef();
  const binBodyRef = useRef();
  const binLidRef = useRef();

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();

    // Populate Streetlight Instances
    streetlights.forEach((item, i) => {
      // Vertical Pole
      dummy.position.set(item.x, 3.25, item.z);
      dummy.rotation.set(0, item.ry, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      poleRef.current.setMatrixAt(i, dummy.matrix);

      // Horizontal Arm extending +X in local space
      const armOffset = new THREE.Vector3(0.7, 6.35, 0).applyAxisAngle(
        new THREE.Vector3(0, 1, 0),
        item.ry
      );
      dummy.position.set(item.x + armOffset.x, armOffset.y, item.z + armOffset.z);
      dummy.rotation.set(0, item.ry, 0);
      dummy.updateMatrix();
      armRef.current.setMatrixAt(i, dummy.matrix);

      // Warm Emissive Lamp Head
      const lampOffset = new THREE.Vector3(1.35, 6.22, 0).applyAxisAngle(
        new THREE.Vector3(0, 1, 0),
        item.ry
      );
      dummy.position.set(item.x + lampOffset.x, lampOffset.y, item.z + lampOffset.z);
      dummy.rotation.set(0, item.ry, 0);
      dummy.updateMatrix();
      lampRef.current.setMatrixAt(i, dummy.matrix);
    });

    if (poleRef.current) poleRef.current.instanceMatrix.needsUpdate = true;
    if (armRef.current) armRef.current.instanceMatrix.needsUpdate = true;
    if (lampRef.current) lampRef.current.instanceMatrix.needsUpdate = true;

    // Populate Bench Instances
    benches.forEach((item, i) => {
      dummy.position.set(item.x, 0.45, item.z);
      dummy.rotation.set(0, item.ry, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      benchSeatRef.current.setMatrixAt(i, dummy.matrix);

      const backOffset = new THREE.Vector3(0, 0.78, -0.24).applyAxisAngle(
        new THREE.Vector3(0, 1, 0),
        item.ry
      );
      dummy.position.set(item.x + backOffset.x, backOffset.y, item.z + backOffset.z);
      dummy.rotation.set(0, item.ry, 0);
      dummy.updateMatrix();
      benchBackRef.current.setMatrixAt(i, dummy.matrix);

      dummy.position.set(item.x, 0.22, item.z);
      dummy.rotation.set(0, item.ry, 0);
      dummy.updateMatrix();
      benchFrameRef.current.setMatrixAt(i, dummy.matrix);
    });

    if (benchSeatRef.current) benchSeatRef.current.instanceMatrix.needsUpdate = true;
    if (benchBackRef.current) benchBackRef.current.instanceMatrix.needsUpdate = true;
    if (benchFrameRef.current) benchFrameRef.current.instanceMatrix.needsUpdate = true;

    // Populate Dustbin Instances
    dustbins.forEach((item, i) => {
      dummy.position.set(item.x, 0.48, item.z);
      dummy.rotation.set(0, item.ry, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      binBodyRef.current.setMatrixAt(i, dummy.matrix);

      dummy.position.set(item.x, 0.98, item.z);
      dummy.rotation.set(0, item.ry, 0);
      dummy.updateMatrix();
      binLidRef.current.setMatrixAt(i, dummy.matrix);
    });

    if (binBodyRef.current) binBodyRef.current.instanceMatrix.needsUpdate = true;
    if (binLidRef.current) binLidRef.current.instanceMatrix.needsUpdate = true;
  }, [streetlights, benches, dustbins]);

  return (
    <group name="campus-street-furniture">
      {/* KL University Main Gate (OPEN) & Boys Hostel Gate (CLOSED) */}
      <MainEntranceArchway />
      <BoysHostelGate />

      {/* Streetlight Poles (InstancedMesh) */}
      <instancedMesh
        ref={poleRef}
        args={[null, null, streetlights.length]}
        castShadow
        frustumCulled={false}
      >
        <cylinderGeometry args={[0.1, 0.16, 6.5, 8]} />
        <meshStandardMaterial color="#374151" metalness={0.6} roughness={0.4} />
      </instancedMesh>

      {/* Streetlight Arms (InstancedMesh) */}
      <instancedMesh
        ref={armRef}
        args={[null, null, streetlights.length]}
        frustumCulled={false}
      >
        <boxGeometry args={[1.45, 0.1, 0.1]} />
        <meshStandardMaterial color="#374151" metalness={0.6} roughness={0.4} />
      </instancedMesh>

      {/* Streetlight Warm Emissive Lamp Heads (InstancedMesh) */}
      <instancedMesh
        ref={lampRef}
        args={[null, null, streetlights.length]}
        frustumCulled={false}
      >
        <boxGeometry args={[0.55, 0.16, 0.3]} />
        <meshStandardMaterial
          color="#fff4d6"
          emissive="#ffcf70"
          emissiveIntensity={1.4}
          roughness={0.2}
        />
      </instancedMesh>

      {/* Campus Benches (InstancedMesh) */}
      <instancedMesh
        ref={benchSeatRef}
        args={[null, null, benches.length]}
        castShadow
        receiveShadow
        frustumCulled={false}
      >
        <boxGeometry args={[1.8, 0.08, 0.55]} />
        <meshStandardMaterial color="#7c4d2b" roughness={0.75} />
      </instancedMesh>

      <instancedMesh
        ref={benchBackRef}
        args={[null, null, benches.length]}
        castShadow
        frustumCulled={false}
      >
        <boxGeometry args={[1.8, 0.42, 0.08]} />
        <meshStandardMaterial color="#7c4d2b" roughness={0.75} />
      </instancedMesh>

      <instancedMesh
        ref={benchFrameRef}
        args={[null, null, benches.length]}
        castShadow
        frustumCulled={false}
      >
        <boxGeometry args={[1.6, 0.42, 0.48]} />
        <meshStandardMaterial color="#272c33" metalness={0.5} roughness={0.5} />
      </instancedMesh>

      {/* Campus Dustbins (InstancedMesh) */}
      <instancedMesh
        ref={binBodyRef}
        args={[null, null, dustbins.length]}
        castShadow
        receiveShadow
        frustumCulled={false}
      >
        <cylinderGeometry args={[0.26, 0.22, 0.92, 10]} />
        <meshStandardMaterial color="#2c6e49" roughness={0.65} />
      </instancedMesh>

      <instancedMesh
        ref={binLidRef}
        args={[null, null, dustbins.length]}
        frustumCulled={false}
      >
        <cylinderGeometry args={[0.28, 0.28, 0.1, 10]} />
        <meshStandardMaterial color="#1f2937" roughness={0.5} />
      </instancedMesh>
    </group>
  );
}

export default StreetFurniture;
