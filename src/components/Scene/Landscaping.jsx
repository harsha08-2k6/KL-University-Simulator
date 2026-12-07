import React, { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { GREEN_ZONES } from '../../data/campusLayout.js';
import { ROADS } from '../../data/roads.js';
import {
  VEGETATION_SHRUBS,
  VEGETATION_TREES,
  isLocationClearForVegetation,
} from '../../data/vegetation.js';

function seededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function pointToSegmentDistSq(px, pz, x1, z1, x2, z2) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const lenSq = dx * dx + dz * dz;
  if (lenSq < 0.0001) return (px - x1) ** 2 + (pz - z1) ** 2;
  let t = ((px - x1) * dx + (pz - z1) * dz) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const projX = x1 + t * dx;
  const projZ = z1 + t * dz;
  return (px - projX) ** 2 + (pz - projZ) ** 2;
}

function isNearAnyRoad(px, pz, margin = 4) {
  for (const road of ROADS) {
    const minDist = road.width / 2 + margin;
    const minDistSq = minDist * minDist;
    for (let i = 0; i < road.points.length - 1; i++) {
      const [x1, z1] = road.points[i];
      const [x2, z2] = road.points[i + 1];
      if (pointToSegmentDistSq(px, pz, x1, z1, x2, z2) < minDistSq) {
        return true;
      }
    }
  }
  return false;
}

function HerbalGardenBeds() {
  const garden = GREEN_ZONES.find((z) => z.id === 'herbal-garden');
  if (!garden) return null;

  const [cx, cz] = garden.center;
  const beds = useMemo(() => {
    const items = [];
    const flowerColors = ['#a855f7', '#ec4899', '#eab308', '#ef4444', '#22c55e', '#14b8a6'];
    const cols = [-22, -8, 8, 22];
    const rows = [-16, 0, 16];
    let idx = 0;
    for (const bx of cols) {
      for (const bz of rows) {
        items.push({
          x: bx,
          z: bz,
          color: flowerColors[idx % flowerColors.length],
          accentColor: flowerColors[(idx + 2) % flowerColors.length],
        });
        idx++;
      }
    }
    return items;
  }, []);

  return (
    <group position={[cx, 0, cz]}>
      {/* Central stone pathway cross */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <boxGeometry args={[64, 0.08, 4.2]} />
        <meshStandardMaterial color="#c4b59d" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <boxGeometry args={[4.2, 0.08, 48]} />
        <meshStandardMaterial color="#c4b59d" roughness={0.9} />
      </mesh>

      {/* Raised herb & flower planter beds */}
      {beds.map((bed, idx) => (
        <group key={idx} position={[bed.x, 0, bed.z]}>
          {/* Timber/stone border */}
          <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
            <boxGeometry args={[10.5, 0.44, 9.5]} />
            <meshStandardMaterial color="#785a3c" roughness={0.88} />
          </mesh>
          {/* Dark soil */}
          <mesh position={[0, 0.4, 0]} receiveShadow>
            <boxGeometry args={[9.6, 0.12, 8.6]} />
            <meshStandardMaterial color="#3e2f23" roughness={0.95} />
          </mesh>
          {/* Herb & flower bushes */}
          {[-2.8, 0, 2.8].map((fx, fi) =>
            [-2.2, 2.2].map((fz, fzi) => (
              <mesh
                key={`${fi}-${fzi}`}
                position={[fx, 0.72, fz]}
                castShadow
                receiveShadow
              >
                <dodecahedronGeometry args={[0.95, 0]} />
                <meshStandardMaterial
                  color={(fi + fzi) % 2 === 0 ? bed.color : '#2e7d32'}
                  roughness={0.82}
                />
              </mesh>
            ))
          )}
          <mesh position={[0, 0.78, 0]} castShadow>
            <dodecahedronGeometry args={[1.15, 0]} />
            <meshStandardMaterial color={bed.accentColor} roughness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function getCampusTrees() {
  const rand = seededRandom(88421);
  const list = [];
  const foliagePalette = [
    '#2d6a32',
    '#357a38',
    '#255c2a',
    '#3f8c42',
    '#4d9442',
    '#2e7031',
  ];

  // 1. Distribute trees across GREEN_ZONES (filtered against buildings, roads, courts)
  for (const zone of GREEN_ZONES) {
    const area = Math.PI * zone.radiusX * zone.radiusZ;
    const baseCount = Math.floor((area / 360) * zone.density);
    const count = zone.id === 'herbal-garden' ? Math.min(18, baseCount) : Math.min(95, baseCount);

    for (let i = 0; i < count; i++) {
      const angle = rand() * Math.PI * 2;
      const r = Math.sqrt(rand());
      const minR = zone.id === 'herbal-garden' ? 0.65 : 0;
      const rr = minR + r * (1 - minR);
      const x = zone.center[0] + Math.cos(angle) * zone.radiusX * rr;
      const z = zone.center[1] + Math.sin(angle) * zone.radiusZ * rr;

      if (!isLocationClearForVegetation(x, z, 5.0, 3.8)) continue;

      list.push({
        x,
        z,
        scale: 0.75 + rand() * 0.65,
        rotY: rand() * Math.PI * 2,
        type: 'leafy',
        color: foliagePalette[Math.floor(rand() * foliagePalette.length)],
      });
    }
  }

  // 2. Avenue trees along main and internal roads
  for (const road of ROADS) {
    if (road.type === 'walkway') continue;
    const spacing = road.type === 'highway' ? 28 : road.type === 'main' ? 24 : 32;
    const offset = road.width / 2 + 4.8;

    for (let i = 0; i < road.points.length - 1; i++) {
      const [x1, z1] = road.points[i];
      const [x2, z2] = road.points[i + 1];
      const segLen = Math.hypot(x2 - x1, z2 - z1);
      if (segLen < 16) continue;
      const ux = (x2 - x1) / segLen;
      const uz = (z2 - z1) / segLen;
      const nx = -uz;
      const nz = ux;

      for (let d = 12; d < segLen - 12; d += spacing) {
        for (const side of [-1, 1]) {
          if (rand() < 0.25) continue;
          const tx = x1 + ux * d + nx * offset * side;
          const tz = z1 + uz * d + nz * offset * side;

          if (!isLocationClearForVegetation(tx, tz, 4.5, 2.5)) continue;

          list.push({
            x: tx,
            z: tz,
            scale: 0.8 + rand() * 0.4,
            rotY: rand() * Math.PI * 2,
            type: 'leafy',
            color: foliagePalette[Math.floor(rand() * foliagePalette.length)],
          });
        }
      }
    }
  }

  // 3. Merge enhanced campus vegetation from src/data/vegetation.js
  for (const t of VEGETATION_TREES) {
    list.push({
      x: t.x,
      z: t.z,
      scale: t.scale,
      rotY: t.rotation,
      type: t.type,
      color: t.color,
    });
  }

  return list;
}

export default function Landscaping() {
  const trunkRef = useRef();
  const lowerCanopyRef = useRef();
  const upperCanopyRef = useRef();

  const palmTrunkRef = useRef();
  const palmCrownRef = useRef();

  const ornTrunkRef = useRef();
  const ornConeRef = useRef();

  const shrubRef = useRef();

  const allTrees = useMemo(() => getCampusTrees(), []);
  const { broadTrees, palmTrees, ornTrees } = useMemo(() => {
    const broad = [];
    const palm = [];
    const orn = [];
    for (const t of allTrees) {
      if (t.type === 'palm') palm.push(t);
      else if (t.type === 'ornamental') orn.push(t);
      else broad.push(t);
    }
    return { broadTrees: broad, palmTrees: palm, ornTrees: orn };
  }, [allTrees]);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    // 1. Broad / Shade / Leafy / Flowering trees
    if (trunkRef.current && lowerCanopyRef.current && upperCanopyRef.current) {
      broadTrees.forEach((tree, i) => {
        const s = tree.scale;
        dummy.position.set(tree.x, 2.2 * s, tree.z);
        dummy.rotation.set(0, tree.rotY, 0);
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        trunkRef.current.setMatrixAt(i, dummy.matrix);

        dummy.position.set(tree.x, 5.4 * s, tree.z);
        dummy.rotation.set(0, tree.rotY, 0);
        dummy.scale.set(s * 1.15, s * 0.95, s * 1.15);
        dummy.updateMatrix();
        lowerCanopyRef.current.setMatrixAt(i, dummy.matrix);
        color.set(tree.color);
        lowerCanopyRef.current.setColorAt(i, color);

        dummy.position.set(tree.x, 7.6 * s, tree.z);
        dummy.rotation.set(0, tree.rotY + 0.7, 0);
        dummy.scale.set(s * 0.8, s * 0.85, s * 0.8);
        dummy.updateMatrix();
        upperCanopyRef.current.setMatrixAt(i, dummy.matrix);
        color.set(tree.color).offsetHSL(0, 0.02, 0.05);
        upperCanopyRef.current.setColorAt(i, color);
      });

      trunkRef.current.instanceMatrix.needsUpdate = true;
      lowerCanopyRef.current.instanceMatrix.needsUpdate = true;
      upperCanopyRef.current.instanceMatrix.needsUpdate = true;
      if (lowerCanopyRef.current.instanceColor) lowerCanopyRef.current.instanceColor.needsUpdate = true;
      if (upperCanopyRef.current.instanceColor) upperCanopyRef.current.instanceColor.needsUpdate = true;
    }

    // 2. Palm trees
    if (palmTrunkRef.current && palmCrownRef.current) {
      palmTrees.forEach((tree, i) => {
        const s = tree.scale;
        dummy.position.set(tree.x, 4.2 * s, tree.z);
        dummy.rotation.set(0, tree.rotY, 0.04);
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        palmTrunkRef.current.setMatrixAt(i, dummy.matrix);

        dummy.position.set(tree.x + 0.25 * s, 8.4 * s, tree.z);
        dummy.rotation.set(0, tree.rotY, 0);
        dummy.scale.set(s * 1.4, s * 0.55, s * 1.4);
        dummy.updateMatrix();
        palmCrownRef.current.setMatrixAt(i, dummy.matrix);
        color.set(tree.color);
        palmCrownRef.current.setColorAt(i, color);
      });
      palmTrunkRef.current.instanceMatrix.needsUpdate = true;
      palmCrownRef.current.instanceMatrix.needsUpdate = true;
      if (palmCrownRef.current.instanceColor) palmCrownRef.current.instanceColor.needsUpdate = true;
    }

    // 3. Ornamental conical trees
    if (ornTrunkRef.current && ornConeRef.current) {
      ornTrees.forEach((tree, i) => {
        const s = tree.scale;
        dummy.position.set(tree.x, 1.5 * s, tree.z);
        dummy.rotation.set(0, tree.rotY, 0);
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        ornTrunkRef.current.setMatrixAt(i, dummy.matrix);

        dummy.position.set(tree.x, 4.6 * s, tree.z);
        dummy.rotation.set(0, tree.rotY, 0);
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        ornConeRef.current.setMatrixAt(i, dummy.matrix);
        color.set(tree.color);
        ornConeRef.current.setColorAt(i, color);
      });
      ornTrunkRef.current.instanceMatrix.needsUpdate = true;
      ornConeRef.current.instanceMatrix.needsUpdate = true;
      if (ornConeRef.current.instanceColor) ornConeRef.current.instanceColor.needsUpdate = true;
    }

    // 4. Low decorative shrubs
    if (shrubRef.current) {
      VEGETATION_SHRUBS.forEach((sh, i) => {
        dummy.position.set(sh.x, 0.55 * sh.scale, sh.z);
        dummy.rotation.set(0, sh.rotation, 0);
        dummy.scale.set(sh.scale * 1.2, sh.scale * 0.8, sh.scale * 1.2);
        dummy.updateMatrix();
        shrubRef.current.setMatrixAt(i, dummy.matrix);
        color.set(sh.color);
        shrubRef.current.setColorAt(i, color);
      });
      shrubRef.current.instanceMatrix.needsUpdate = true;
      if (shrubRef.current.instanceColor) shrubRef.current.instanceColor.needsUpdate = true;
    }
  }, [broadTrees, palmTrees, ornTrees]);

  return (
    <group name="campus-landscaping">
      {/* Broad / Shade / Leafy / Flowering Trees */}
      {broadTrees.length > 0 && (
        <>
          <instancedMesh ref={trunkRef} args={[null, null, broadTrees.length]} castShadow receiveShadow>
            <cylinderGeometry args={[0.38, 0.55, 4.4, 7]} />
            <meshStandardMaterial color="#6b4c35" roughness={0.92} />
          </instancedMesh>
          <instancedMesh ref={lowerCanopyRef} args={[null, null, broadTrees.length]} castShadow receiveShadow>
            <icosahedronGeometry args={[2.8, 1]} />
            <meshStandardMaterial roughness={0.85} />
          </instancedMesh>
          <instancedMesh ref={upperCanopyRef} args={[null, null, broadTrees.length]} castShadow receiveShadow>
            <icosahedronGeometry args={[2.3, 1]} />
            <meshStandardMaterial roughness={0.82} />
          </instancedMesh>
        </>
      )}

      {/* Palm Trees */}
      {palmTrees.length > 0 && (
        <>
          <instancedMesh ref={palmTrunkRef} args={[null, null, palmTrees.length]} castShadow receiveShadow>
            <cylinderGeometry args={[0.2, 0.36, 8.4, 7]} />
            <meshStandardMaterial color="#7c5e47" roughness={0.92} />
          </instancedMesh>
          <instancedMesh ref={palmCrownRef} args={[null, null, palmTrees.length]} castShadow>
            <dodecahedronGeometry args={[2.2, 1]} />
            <meshStandardMaterial roughness={0.82} />
          </instancedMesh>
        </>
      )}

      {/* Ornamental Conical Trees */}
      {ornTrees.length > 0 && (
        <>
          <instancedMesh ref={ornTrunkRef} args={[null, null, ornTrees.length]} castShadow receiveShadow>
            <cylinderGeometry args={[0.25, 0.38, 3.0, 6]} />
            <meshStandardMaterial color="#6b4c35" roughness={0.92} />
          </instancedMesh>
          <instancedMesh ref={ornConeRef} args={[null, null, ornTrees.length]} castShadow receiveShadow>
            <coneGeometry args={[2.1, 5.4, 8]} />
            <meshStandardMaterial roughness={0.85} />
          </instancedMesh>
        </>
      )}

      {/* Low Decorative Shrubs */}
      {VEGETATION_SHRUBS.length > 0 && (
        <instancedMesh ref={shrubRef} args={[null, null, VEGETATION_SHRUBS.length]} castShadow receiveShadow>
          <dodecahedronGeometry args={[0.9, 1]} />
          <meshStandardMaterial roughness={0.88} />
        </instancedMesh>
      )}

      {/* KL University Herbal Garden decorative flower & herb beds */}
      <HerbalGardenBeds />
    </group>
  );
}
