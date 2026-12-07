/**
 * Character customization, gender proportions, outfits, and movement tuning.
 */
export const GENDERS = [
  {
    id: 'male',
    label: 'Male',
    description: 'Athletic campus build with short styled hair',
    proportions: {
      shoulderWidth: 0.44,
      chestDepth: 0.24,
      waistWidth: 0.34,
      hipWidth: 0.34,
      torsoHeight: 0.56,
      legLength: 0.84,
      armLength: 0.62,
      headRadius: 0.135,
      heightScale: 1.02,
    },
    skinTone: '#d6a581',
    hairColor: '#1f1a17',
  },
  {
    id: 'female',
    label: 'Female',
    description: 'Balanced campus build with layered hair',
    proportions: {
      shoulderWidth: 0.37,
      chestDepth: 0.22,
      waistWidth: 0.28,
      hipWidth: 0.36,
      torsoHeight: 0.52,
      legLength: 0.82,
      armLength: 0.58,
      headRadius: 0.13,
      heightScale: 0.96,
    },
    skinTone: '#deb08e',
    hairColor: '#231b17',
  },
];

export const OUTFITS = [
  {
    id: 'kl-casual',
    name: 'KL Maroon Polo',
    topColor: '#8b1e24',
    accentColor: '#f8fafc',
    bottomColor: '#1e293b',
    shoeColor: '#f1f5f9',
  },
  {
    id: 'tech-hoodie',
    name: 'Campus Tech Hoodie',
    topColor: '#2563eb',
    accentColor: '#93c5fd',
    bottomColor: '#334155',
    shoeColor: '#0f172a',
  },
  {
    id: 'formal-blazer',
    name: 'Academic Blazer',
    topColor: '#1e293b',
    accentColor: '#e2e8f0',
    bottomColor: '#0f172a',
    shoeColor: '#3f2e21',
  },
  {
    id: 'sports-jersey',
    name: 'KLU Sports Kit',
    topColor: '#0f766e',
    accentColor: '#fbbf24',
    bottomColor: '#111827',
    shoeColor: '#ffffff',
  },
];

export const MOVEMENT_CONFIG = {
  walkSpeed: 7.0,
  runSpeed: 13.5,
  jumpSpeed: 6.8,
  acceleration: 18.0,
  deceleration: 16.0,
  turnSpeed: 12.0,
  cameraSensitivity: 0.0042,
  minCameraDistance: 3.5,
  maxCameraDistance: 16.0,
};
