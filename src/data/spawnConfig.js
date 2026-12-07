/**
 * KL University Main Campus Gate Spawn Configuration.
 * Coordinate system: 1 unit = 1 meter. +X = East, -X = West, +Z = South, -Z = North, +Y = Up.
 * Main Entrance Archway is at x = -430, z = -15 spanning z = -23.2 to -6.8.
 */
export const SPAWN_CONFIG = {
  // Spawn on accessible pedestrian ground directly in front of the west Main Gate
  x: -376,
  y: 1.25,
  z: -16.2,

  // Face inward (+X, East) directly through the KL University Main Gate
  rotationY: Math.PI / 2,

  // Third-person camera starts behind (-X) and slightly above the player, looking East (+X)
  initialCameraYaw: -Math.PI / 2,
  initialCameraPitch: 0.28,
  initialCameraDistance: 7.5,

  // Main Gate reference coordinates (for proximity & respawn)
  gatePosition: [-370, 0, -23],
  welcomeDurationMs: 4500,
};
