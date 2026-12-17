import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { CAMPUS_INFO, CANAL_PATH } from '../../data/campusLayout.js';

function createRibbonGeometry(points2D, width, yOffset = 0, segments = 72) {
  const curve = new THREE.CatmullRomCurve3(
    points2D.map(([x, z]) => new THREE.Vector3(x, yOffset, z)),
    false,
    'catmullrom',
    0.25
  );

  const sampled = curve.getSpacedPoints(segments);
  const halfW = width / 2;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i < sampled.length; i++) {
    const p = sampled[i];
    const prev = sampled[Math.max(0, i - 1)];
    const next = sampled[Math.min(sampled.length - 1, i + 1)];
    const tangent = new THREE.Vector3().subVectors(next, prev).normalize();
    const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();

    const left = new THREE.Vector3().copy(p).addScaledVector(normal, halfW);
    const right = new THREE.Vector3().copy(p).addScaledVector(normal, -halfW);

    positions.push(left.x, left.y, left.z);
    positions.push(right.x, right.y, right.z);

    const v = i / (sampled.length - 1);
    uvs.push(0, v * 12);
    uvs.push(1, v * 12);

    if (i < sampled.length - 1) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

function seededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export default function CampusGround() {
  const { bounds } = CAMPUS_INFO;
  const campusWidth = bounds.maxX - bounds.minX;
  const campusDepth = bounds.maxZ - bounds.minZ;

  const { canalWaterGeo, canalBankGeo, canalBedGeo, sharedPatchGeo } = useMemo(() => {
    return {
      canalBankGeo: createRibbonGeometry(CANAL_PATH, 30, 0.02, 80),
      canalBedGeo: createRibbonGeometry(CANAL_PATH, 20, 0.05, 80),
      canalWaterGeo: createRibbonGeometry(CANAL_PATH, 16, 0.14, 80),
      sharedPatchGeo: new THREE.PlaneGeometry(1, 1),
    };
  }, []);

  const agriculturalFields = useMemo(() => {
    const rand = seededRandom(4219);
    const palette = [
      '#5f7642',
      '#6c8349',
      '#536939',
      '#7b8d50',
      '#848c54',
      '#786b4f',
      '#6a5d45',
      '#8b7b5c',
    ];
    const patches = [];

    const addGrid = (xStart, xEnd, zStart, zEnd, stepX, stepZ) => {
      for (let x = xStart; x < xEnd; x += stepX) {
        for (let z = zStart; z < zEnd; z += stepZ) {
          const w = stepX * (0.86 + rand() * 0.1);
          const d = stepZ * (0.86 + rand() * 0.1);
          const jitterX = (rand() - 0.5) * 8;
          const jitterZ = (rand() - 0.5) * 8;
          patches.push({
            x: x + stepX / 2 + jitterX,
            z: z + stepZ / 2 + jitterZ,
            w,
            d,
            color: palette[Math.floor(rand() * palette.length)],
            rot: (rand() - 0.5) * 0.04,
          });
        }
      }
    };

    // West of canal
    addGrid(-1250, -540, -900, 900, 140, 110);
    // North of campus
    addGrid(-530, 1150, -950, -405, 150, 120);
    // South of campus
    addGrid(-360, 1150, 405, 950, 150, 120);
    // East of campus
    addGrid(675, 1250, -405, 405, 145, 115);

    return patches;
  }, []);

  return (
    <group name="campus-ground">
      {/* Outer rural terrain */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.2, 0]} receiveShadow>
        <planeGeometry args={[2800, 2400]} />
        <meshStandardMaterial color="#586b42" roughness={0.96} metalness={0.02} />
      </mesh>

      {/* Agricultural field patches outside campus */}
      {agriculturalFields.map((patch, idx) => (
        <mesh
          key={idx}
          geometry={sharedPatchGeo}
          scale={[patch.w, patch.d, 1]}
          rotation={[-Math.PI / 2, 0, patch.rot]}
          position={[patch.x, -0.1, patch.z]}
          receiveShadow
        >
          <meshStandardMaterial color={patch.color} roughness={0.95} metalness={0.02} />
        </mesh>
      ))}

      {/* Main KL University campus ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[campusWidth, campusDepth]} />
        <meshStandardMaterial color="#6e8f4b" roughness={0.92} metalness={0.02} />
      </mesh>

      {/* Western irrigation canal: earthen banks, dark bed, reflective blue-teal water */}
      <mesh geometry={canalBankGeo} receiveShadow>
        <meshStandardMaterial color="#87785f" roughness={0.92} metalness={0.04} />
      </mesh>
      <mesh geometry={canalBedGeo} receiveShadow>
        <meshStandardMaterial color="#2f4844" roughness={0.85} metalness={0.08} />
      </mesh>
      <mesh geometry={canalWaterGeo} receiveShadow>
        <meshStandardMaterial
          color="#176d7a"
          roughness={0.14}
          metalness={0.68}
          envMapIntensity={1.25}
        />
      </mesh>
    </group>
  );
}
