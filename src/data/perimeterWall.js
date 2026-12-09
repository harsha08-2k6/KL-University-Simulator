/**
 * Continuous KL University Campus Perimeter Wall geometry.
 * Traces the true campus boundary polygon, connecting flush to:
 * - Main Gate North Pillar [-370, -32.2] and South Pillar [-370, -13.8]
 *   (keeping the Main Gate archway open and external spawn [-376, 1.25, -16.2] outside)
 * - Boys Hostel Gate South Pillar [-422, -165.2] and North Pillar [-422, -178.8]
 *   (keeping the Boys Hostel Gate closed & unchanged)
 */

const WEST_GATE_TO_HOSTEL_CHAIN = [
  [-370, -32.2],
  [-422, -165.2],
];

const MAIN_BOUNDARY_CHAIN = [
  [-422, -178.8],
  [-436, -225],
  [-345, -225],
  [-235, -200],
  [-92, -198],
  [0, -228],
  [85, -242],
  [268, -242],
  [435, -215],
  [438, -70],
  [438, 228],
  [260, 228],
  [160, 205],
  [-90, 225],
  [-170, 235],
  [-275, 235],
  [-304, 165],
  [-348, 65],
  [-370, -13.8],
];

function buildSegmentsFromChains(chains) {
  const segments = [];
  const corners = [];
  const cornerKeys = new Set();

  const addCorner = (pt) => {
    const key = `${pt[0]},${pt[1]}`;
    if (!cornerKeys.has(key)) {
      cornerKeys.add(key);
      corners.push([pt[0], 0, pt[1]]);
    }
  };

  chains.forEach((chain, ci) => {
    for (let i = 0; i < chain.length - 1; i += 1) {
      const [x1, z1] = chain[i];
      const [x2, z2] = chain[i + 1];
      const dx = x2 - x1;
      const dz = z2 - z1;
      const length = Math.hypot(dx, dz);
      if (length < 0.1) continue;

      const cx = (x1 + x2) / 2;
      const cz = (z1 + z2) / 2;
      // Local +X axis aligned along (dx, dz): rotation.y = -atan2(dz, dx)
      const angleY = -Math.atan2(dz, dx);

      segments.push({
        id: `perimeter-seg-${ci}-${i}`,
        start: [x1, z1],
        end: [x2, z2],
        center: [cx, 0, cz],
        length,
        angleY,
      });

      addCorner(chain[i]);
      addCorner(chain[i + 1]);
    }
  });

  return { segments, corners };
}

const built = buildSegmentsFromChains([
  WEST_GATE_TO_HOSTEL_CHAIN,
  MAIN_BOUNDARY_CHAIN,
]);

export const PERIMETER_WALL_SEGMENTS = built.segments;
export const PERIMETER_WALL_CORNERS = built.corners;
