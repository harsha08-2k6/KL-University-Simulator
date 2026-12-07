/**
 * Master Geographical Registry of uploaded KL University satellite map sections.
 * Used to align overlapping landmarks, roads, and buildings before reconstruction.
 */
export const MAP_REFERENCES = [
  {
    imageNumber: 1,
    region: 'Southwest & South-Central Campus',
    buildings: [
      'K L U FED Block (multi-wing complex extending south)',
      'KL University Main Block (top edge)',
      'Unlabeled multi-wing solar building (east of Main Block, west of Old Library)',
      'Old Library (top-right)',
      'CSE Main Block (large SW multi-wing courtyard complex)',
      'Civil and Mechanical Block (east of CSE, with angled solar south wing)',
      'KLU Electronics And Communication Block / R Block (protected)',
      'Small rectangular building (SE of R Block, east of diagonal road)',
    ],
    roads: [
      'Revindrapadu Seethar... / Route 185 (west canal road)',
      'E-W road south of Main Block extending east past Open Air Theatre to R Block',
      'N-S road between FED Block and Main Block down to CSE Main Block',
      'N-S road east of Main Block past Civil & Mechanical Block and Open Air Theatre',
      'N-S road west of R Block',
      'E-W road south of Open Air Theatre',
      'Diagonal N-S road east of R Block',
    ],
    facilities: ['Open Air Theatre (green lawn + tree border west of R Block)'],
    overlapsWith: ['Image 2 (Main Block, FED Block, Old Library, Route 185)'],
  },
  {
    imageNumber: 2,
    region: 'West-Central Campus & Main Entrance',
    buildings: [
      'Kanchan Ganga Hostel (courtyard with solar panels, north of Main Rd)',
      'KLU Central Library (north of Main Rd, east of courts)',
      'KL University Main Block (south of Main Rd)',
      'Unlabeled multi-wing solar building (east of Main Block)',
      'K L U FED Block (SW of Main Block)',
      'Old Library (east edge)',
      'West-of-Cricket Block (NE edge)',
    ],
    roads: [
      'Route 185 / NH 5 with Auto Stand outside main entrance',
      'KL Univ Main Rd (running straight E-W from Route 185 past Library & Old Library)',
      'N-S road west of courts & Main Block',
      'N-S road between courts and Central Library, continuing south east of Main Block',
      'E-W cross road north of Central Library & south of upper courts',
      'E-W road south of Main Block / north of FED Block',
    ],
    facilities: [
      '2x2 Terracotta Courts with central circular hub (west of Central Library)',
      'Auto Stand (west of Route 185 at main gate)',
    ],
    overlapsWith: ['Image 1 (Main Block, FED Block, Old Library)', 'Image 3 (Kanchan Ganga, Central Library, Courts)'],
  },
  {
    imageNumber: 3,
    region: 'Northwest Campus & Sports Courts',
    buildings: [
      'NW Twin Hostel Blocks (far NW)',
      '3rd NW Residential Block (immediately south of NW Twin Blocks, west of NW Solar Long Block)',
      'NW Solar Long Block (curved east end, solar roof)',
      'Kanchan Ganga Hostel (south of NW Solar Long Block)',
      'KLU Central Library (SE)',
      'West-of-Cricket Block (east edge)',
    ],
    roads: [
      'Route 185 / NH 5',
      'Northern Perimeter Rd (from Route 185 between NW Twin Blocks and NW Solar Long Block, east past courts)',
      'E-W road between NW Solar Long Block & Kanchan Ganga Hostel extending east through courts',
      'Two N-S roads framing the sports courts + N-S road west of West-of-Cricket Block',
    ],
    facilities: [
      'Upper sports courts (terracotta + 2 green/white courts + large terracotta/basketball area)',
      'Lower 2x2 terracotta courts',
    ],
    overlapsWith: ['Image 2 (Kanchan Ganga Hostel, Central Library, Sports Courts)'],
  },
];
