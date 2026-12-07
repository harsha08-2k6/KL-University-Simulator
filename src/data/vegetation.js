import { BUILDINGS } from './buildings.js';
import { PARKING_AREAS, ROADS } from './roads.js';
import { SPORTS_FACILITIES } from './facilities.js';
import { CANAL_PATH } from './campusLayout.js';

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

function isInsideRotatedBox(px, pz, cx, cz, width, depth, rotation = 0, margin = 0) {
  const dx = px - cx;
  const dz = pz - cz;
  const cos = Math.cos(-(rotation || 0));
  const sin = Math.sin(-(rotation || 0));
  const lx = dx * cos - dz * sin;
  const lz = dx * sin + dz * cos;
  return (
    Math.abs(lx) < width / 2 + margin &&
    Math.abs(lz) < depth / 2 + margin
  );
}

/**
 * Strict spatial clearance check against all existing campus infrastructure.
 * Guarantees no tree or shrub overlaps roads, buildings, courts, parking, or entrances.
 */
export function isLocationClearForVegetation(px, pz, buildingMargin = 5.5, roadMargin = 4.2) {
  // 1. Keep outside KL University Main Gate & entrance approach
  if ((px + 370) ** 2 + (pz + 23) ** 2 < 20 * 20) return false;

  // 2. Keep Open Air Theatre central stage lawn clear
  if (isInsideRotatedBox(px, pz, -126, 105, 18, 16, 0, 2)) return false;

  // 3. Roads & walkways
  for (const road of ROADS) {
    const minDist = road.width / 2 + roadMargin;
    const minDistSq = minDist * minDist;
    for (let i = 0; i < road.points.length - 1; i += 1) {
      const [x1, z1] = road.points[i];
      const [x2, z2] = road.points[i + 1];
      if (pointToSegmentDistSq(px, pz, x1, z1, x2, z2) < minDistSq) {
        return false;
      }
    }
  }

  // 4. Canal waterway
  for (let i = 0; i < CANAL_PATH.length - 1; i += 1) {
    const [x1, z1] = CANAL_PATH[i];
    const [x2, z2] = CANAL_PATH[i + 1];
    if (pointToSegmentDistSq(px, pz, x1, z1, x2, z2) < 22 * 22) {
      return false;
    }
  }

  // 5. Buildings (with extra clearance for Main Canteen & R Block lobbies)
  for (const b of BUILDINGS) {
    const extra = b.id === 'kl-main-canteen' ? 9.5 : b.id === 'ece-block' ? 7.5 : buildingMargin;
    if (
      isInsideRotatedBox(
        px,
        pz,
        b.position[0],
        b.position[1],
        b.width,
        b.depth,
        b.rotation || 0,
        extra
      )
    ) {
      return false;
    }
  }

  // 6. Sports facilities & courts
  for (const f of SPORTS_FACILITIES) {
    const extra = f.type === 'cricket' ? 12 : 5.5;
    if (
      isInsideRotatedBox(
        px,
        pz,
        f.position[0],
        f.position[1],
        f.width,
        f.depth,
        f.rotation || 0,
        extra
      )
    ) {
      return false;
    }
  }

  // 7. Parking areas
  for (const p of PARKING_AREAS) {
    if (
      isInsideRotatedBox(
        px,
        pz,
        p.center[0],
        p.center[1],
        p.width,
        p.depth,
        p.rotation || 0,
        4.5
      )
    ) {
      return false;
    }
  }

  return true;
}

const LANDSCAPING_ZONES = [
  // West Campus & Hostel/FED Green Spaces
  { id: 'west-canal-belt-north', cx: -395, cz: -95, rx: 45, rz: 45, count: 16, types: ['shade', 'leafy', 'palm'] },
  { id: 'west-canal-belt-south', cx: -325, cz: 55, rx: 42, rz: 55, count: 18, types: ['shade', 'leafy', 'flowering'] },
  { id: 'nw-hostel-courtyards', cx: -345, cz: -195, rx: 65, rz: 28, count: 14, types: ['palm', 'ornamental', 'leafy'] },

  // Central Campus & Courts Perimeter
  { id: 'courts-east-strip', cx: -125, cz: -145, rx: 30, rz: 35, count: 10, types: ['ornamental', 'palm', 'flowering'] },
  { id: 'central-library-garden', cx: -200, cz: -2, rx: 32, rz: 18, count: 8, types: ['palm', 'flowering', 'ornamental'] },
  { id: 'old-library-surround', cx: -20, cz: 78, rx: 42, rz: 28, count: 14, types: ['leafy', 'shade', 'palm'] },
  { id: 'open-air-theatre-ring', cx: -126, cz: 105, rx: 28, rz: 25, count: 14, types: ['palm', 'flowering', 'leafy'] },

  // South Academic Sector (CSE, Civil & Mech, R Block)
  { id: 'cse-west-lawn', cx: -285, cz: 195, rx: 35, rz: 40, count: 12, types: ['shade', 'leafy', 'palm'] },
  { id: 'cse-south-boundary', cx: -180, cz: 252, rx: 110, rz: 24, count: 24, types: ['shade', 'leafy'] },
  { id: 'rblock-perimeter-palms', cx: -38, cz: 148, rx: 52, rz: 42, count: 14, types: ['palm', 'ornamental'] },

  // Cricket Ground & Swimming Pool Surrounds
  { id: 'cricket-north-grove', cx: 55, cz: -205, rx: 80, rz: 22, count: 16, types: ['shade', 'leafy'] },
  { id: 'cricket-west-strip', cx: -12, cz: -105, rx: 16, rz: 70, count: 10, types: ['palm', 'ornamental'] },
  { id: 'pool-east-lawn', cx: 195, cz: -155, rx: 45, rz: 35, count: 14, types: ['palm', 'leafy', 'flowering'] },

  // East & Southeast Open Grounds
  { id: 'se-woods-connector', cx: 155, cz: 45, rx: 65, rz: 42, count: 24, types: ['shade', 'leafy', 'flowering'] },
  { id: 'se-courtyard-east-pad', cx: 315, cz: 135, rx: 42, rz: 65, count: 20, types: ['shade', 'leafy', 'palm'] },
  { id: 'se-far-east-belt', cx: 475, cz: 115, rx: 42, rz: 95, count: 26, types: ['shade', 'leafy'] },
  { id: 'herbal-garden-outer', cx: 355, cz: -125, rx: 85, rz: 35, count: 22, types: ['flowering', 'ornamental', 'leafy'] },
  { id: 'east-boundary-grove', cx: 475, cz: -15, rx: 55, rz: 65, count: 22, types: ['shade', 'leafy'] },
];

const PALETTES = {
  shade: ['#255c2a', '#2d6a32', '#1f5124', '#336e36'],
  leafy: ['#357a38', '#3f8c42', '#2e7031', '#4d9442'],
  palm: ['#3b7d34', '#498b3f', '#2f6d2c'],
  ornamental: ['#2f7a4d', '#3b8c5a', '#489968'],
  flowering: ['#d9778b', '#e08955', '#e6a83a', '#c96480'],
  shrub: ['#3b7a38', '#488d42', '#5aa04e', '#2e6930'],
};

function generateVegetation() {
  const rand = seededRandom(20261207);
  const trees = [];
  const shrubs = [];
  const placedCoords = [];

  const isTooClose = (x, z, minGap) => {
    const gapSq = minGap * minGap;
    for (let i = 0; i < placedCoords.length; i += 1) {
      const [px, pz] = placedCoords[i];
      if ((x - px) ** 2 + (z - pz) ** 2 < gapSq) return true;
    }
    return false;
  };

  // 1. Place varied trees in natural clusters across empty campus zones
  for (const zone of LANDSCAPING_ZONES) {
    let added = 0;
    let attempts = 0;
    while (added < zone.count && attempts < zone.count * 8) {
      attempts += 1;
      const angle = rand() * Math.PI * 2;
      const r = Math.sqrt(rand());
      const x = Math.round((zone.cx + Math.cos(angle) * zone.rx * r) * 10) / 10;
      const z = Math.round((zone.cz + Math.sin(angle) * zone.rz * r) * 10) / 10;

      if (!isLocationClearForVegetation(x, z, 5.5, 4.2)) continue;
      if (isTooClose(x, z, 6.2)) continue;

      const type = zone.types[Math.floor(rand() * zone.types.length)];
      const palette = PALETTES[type];
      const scale =
        type === 'shade'
          ? 0.95 + rand() * 0.45
          : type === 'palm'
            ? 0.9 + rand() * 0.35
            : 0.75 + rand() * 0.4;

      trees.push({
        id: `veg-tree-${trees.length + 1}`,
        x,
        y: 0,
        z,
        rotation: Math.round(rand() * Math.PI * 2 * 100) / 100,
        scale: Math.round(scale * 100) / 100,
        type,
        color: palette[Math.floor(rand() * palette.length)],
      });
      placedCoords.push([x, z]);
      added += 1;
    }
  }

  // 2. Place low decorative shrubs near building perimeters & garden edges
  for (const b of BUILDINGS) {
    const [bx, bz] = b.position;
    const perimCount = 6;
    for (let i = 0; i < perimCount; i += 1) {
      const side = i % 2 === 0 ? 1 : -1;
      const along = ((i / perimCount) - 0.5) * (b.width * 0.8);
      const sx = Math.round((bx + along) * 10) / 10;
      const sz = Math.round((bz + side * (b.depth / 2 + 2.8)) * 10) / 10;

      if (!isLocationClearForVegetation(sx, sz, 1.8, 3.0)) continue;
      if (isTooClose(sx, sz, 3.2)) continue;

      shrubs.push({
        id: `veg-shrub-${shrubs.length + 1}`,
        x: sx,
        y: 0,
        z: sz,
        rotation: Math.round(rand() * Math.PI * 2 * 100) / 100,
        scale: Math.round((0.65 + rand() * 0.45) * 100) / 100,
        type: 'shrub',
        color: PALETTES.shrub[Math.floor(rand() * PALETTES.shrub.length)],
      });
      placedCoords.push([sx, sz]);
    }
  }

  return { trees, shrubs };
}

const generated = generateVegetation();

export const VEGETATION_TREES = generated.trees;
export const VEGETATION_SHRUBS = generated.shrubs;
