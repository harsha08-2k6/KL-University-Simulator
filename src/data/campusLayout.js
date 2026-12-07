/**
 * KL University (Vaddeswaram Campus) - Core spatial bounds, canal geometry, and green zones.
 * Coordinate system: 1 unit = 1 meter. +X = East, -X = West, +Z = South, -Z = North, +Y = Up.
 */

export const CAMPUS_INFO = {
  name: 'KL University',
  subtitle: 'Vaddeswaram Campus',
  bounds: {
    minX: -650,
    maxX: 650,
    minZ: -380,
    maxZ: 380,
  },
  defaultCamera: {
    position: [0, 380, 420],
    target: [0, 0, 0],
  },
};

/**
 * Western irrigation canal running NNW-SSE along the western edge of the campus.
 */
export const CANAL_PATH = [
  [-528, -380],
  [-492, -260],
  [-456, -165],
  [-426, -75],
  [-408, -23],
  [-380, 65],
  [-346, 165],
  [-308, 260],
  [-272, 380],
];

/**
 * Campus green zones: dense woods, herbal garden, lawns, and tree clusters.
 */
export const GREEN_ZONES = [
  {
    id: 'herbal-garden',
    name: 'KL University Herbal Garden',
    center: [350, -70],
    radiusX: 65,
    radiusZ: 45,
    density: 0.75,
    type: 'garden',
  },
  {
    id: 'gundimeda-woods-west',
    name: 'Central-East Campus Woods',
    center: [165, 55],
    radiusX: 65,
    radiusZ: 35,
    density: 0.9,
    type: 'woods',
  },
  {
    id: 'gundimeda-woods-east',
    name: 'Gundimeda Road Dense Woods',
    center: [340, 35],
    radiusX: 95,
    radiusZ: 48,
    density: 0.95,
    type: 'woods',
  },
  {
    id: 'far-east-grove',
    name: 'Eastern Boundary Grove',
    center: [500, 15],
    radiusX: 60,
    radiusZ: 55,
    density: 0.85,
    type: 'woods',
  },
  {
    id: 'fed-block-trees',
    name: 'FED Block Green Belt',
    center: [-365, 65],
    radiusX: 35,
    radiusZ: 55,
    density: 0.7,
    type: 'woods',
  },
  {
    id: 'cse-south-trees',
    name: 'CSE & Civil South Grove',
    center: [-195, 245],
    radiusX: 95,
    radiusZ: 30,
    density: 0.75,
    type: 'woods',
  },
  {
    id: 'main-block-lawn',
    name: 'Main Block Central Lawn',
    center: [-110, 28],
    radiusX: 38,
    radiusZ: 22,
    density: 0.35,
    type: 'lawn',
  },
  {
    id: 'library-lawn',
    name: 'Central Library Garden',
    center: [-195, -55],
    radiusX: 32,
    radiusZ: 22,
    density: 0.45,
    type: 'garden',
  },
  {
    id: 'nw-campus-grove',
    name: 'North-West Campus Trees',
    center: [-305, -210],
    radiusX: 55,
    radiusZ: 22,
    density: 0.65,
    type: 'woods',
  },
  {
    id: 'cricket-east-lawn',
    name: 'Cricket Ground East Lawn',
    center: [175, -110],
    radiusX: 40,
    radiusZ: 55,
    density: 0.45,
    type: 'lawn',
  },
  {
    id: 'se-courtyard-lawn',
    name: 'SE Academic Green',
    center: [360, 145],
    radiusX: 40,
    radiusZ: 45,
    density: 0.5,
    type: 'lawn',
  },
];
