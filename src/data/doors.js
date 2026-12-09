import { BUILDINGS } from './buildings.js';

const DOOR_SPECS = {
  'nw-solar-long-block': {
    id: 'door-s-block',
    label: 'S Block Entrance',
    width: 4.2,
    height: 3.1,
    animationType: 'hinge',
    openAngle: Math.PI * 0.48,
  },
  'klu-fed-block': {
    id: 'door-fed-block',
    label: 'FED Block Entrance',
    width: 4.2,
    height: 3.1,
    animationType: 'hinge',
    openAngle: Math.PI * 0.48,
  },
  'central-east-solar-annex': {
    id: 'door-e-block',
    label: 'E Block Entrance',
    width: 4.0,
    height: 3.1,
    animationType: 'hinge',
    openAngle: Math.PI * 0.48,
  },
  'old-library': {
    id: 'door-sk-block',
    label: 'SK Block Entrance',
    width: 4.0,
    height: 3.1,
    animationType: 'hinge',
    openAngle: Math.PI * 0.48,
  },
  'cse-main-block': {
    id: 'door-cse-block',
    label: 'CSE Main Block Entrance',
    width: 4.8,
    height: 3.2,
    animationType: 'slide',
    openAngle: 0,
  },
  'civil-mechanical-block': {
    id: 'door-civil-mech-block',
    label: 'Civil & Mechanical Block Entrance',
    width: 4.2,
    height: 3.1,
    animationType: 'hinge',
    openAngle: Math.PI * 0.48,
  },
  'ece-block': {
    id: 'door-r-block',
    label: 'R Block Entrance',
    width: 4.8,
    height: 3.2,
    animationType: 'slide',
    openAngle: 0,
  },
  'old-library-copy-1796646146478': {
    id: 'door-old-library',
    label: 'Old Library Entrance',
    width: 4.0,
    height: 3.1,
    animationType: 'hinge',
    openAngle: Math.PI * 0.48,
  },
  'custom-building-1796647166669': {
    id: 'door-temple-block',
    label: 'Campus Temple Entrance',
    width: 3.6,
    height: 3.0,
    animationType: 'hinge',
    openAngle: Math.PI * 0.48,
  },
};

function buildAcademicDoors() {
  const doors = [];

  for (const b of BUILDINGS) {
    const spec = DOOR_SPECS[b.id];
    if (!spec) continue;

    const [bx, bz] = b.position;
    const rot = b.rotation || 0;
    const faceSign = bz < 0 ? 1 : -1;
    // Place door flush at the building's primary entrance wall
    const localZ = faceSign * (b.depth / 2 + 0.08);
    const cosR = Math.cos(rot);
    const sinR = Math.sin(rot);

    const worldX = bx + localZ * sinR;
    const worldZ = bz + localZ * cosR;
    // Outward normal faces +Z when faceSign === 1, or -Z when faceSign === -1
    const outwardRotY = rot + (faceSign === 1 ? 0 : Math.PI);

    doors.push({
      id: spec.id,
      buildingId: b.id,
      label: spec.label,
      position: [Number(worldX.toFixed(2)), 0, Number(worldZ.toFixed(2))],
      rotationY: outwardRotY,
      width: spec.width,
      height: spec.height,
      animationType: spec.animationType,
      openAngle: spec.openAngle,
      accentColor: b.accentColor || '#1e3a8a',
    });
  }

  return doors;
}

export const ACADEMIC_DOORS = buildAcademicDoors();
