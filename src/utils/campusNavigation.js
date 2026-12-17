import { BUILDINGS } from '../data/buildings.js';
import { SPORTS_FACILITIES } from '../data/facilities.js';
import { CAMPUS_LANDMARKS } from '../data/campusLandmarks.js';
import { ROADS, PARKING_AREAS } from '../data/roads.js';

export const NAV_CATEGORIES = [
  { id: 'all', label: 'All Locations', color: '#1d4ed8' },
  { id: 'academic', label: 'Academic Blocks', color: '#2563eb' },
  { id: 'library', label: 'Libraries', color: '#0284c7' },
  { id: 'food', label: 'Food & Cafeterias', color: '#ea580c' },
  { id: 'hostel', label: 'Hostels', color: '#7c3aed' },
  { id: 'sports', label: 'Sports Facilities', color: '#16a34a' },
  { id: 'parking', label: 'Parking Areas', color: '#475569' },
  { id: 'facility', label: 'Campus Facilities', color: '#0891b2' },
];

const CATEGORY_MAP = new Map(NAV_CATEGORIES.map((c) => [c.id, c]));

export function getCategoryMeta(categoryId) {
  return CATEGORY_MAP.get(categoryId) || CATEGORY_MAP.get('facility');
}

function classifyBuilding(building) {
  const nameLower = (building.name || '').toLowerCase();
  if (nameLower.includes('canteen') || nameLower.includes('cafeteria') || nameLower.includes('food court')) {
    return 'food';
  }
  if (nameLower.includes('library')) {
    return 'library';
  }
  if (building.category === 'academic' || building.category === 'library' || building.category === 'hostel') {
    return building.category;
  }
  if (nameLower.includes('stadium') || nameLower.includes('indoor') || nameLower.includes('swimming')) {
    return 'sports';
  }
  return 'facility';
}

/**
 * Builds a single unified, deduplicated directory from existing campus data sources.
 */
export function getCampusDirectory() {
  const seenIds = new Set();
  const seenNames = new Set();
  const items = [];

  const pushItem = (item) => {
    const normName = (item.name || '').trim().toLowerCase();
    if (!item.id || seenIds.has(item.id) || (normName && seenNames.has(normName))) return;
    seenIds.add(item.id);
    if (normName) seenNames.add(normName);
    items.push(item);
  };

  for (const b of BUILDINGS) {
    if (!Array.isArray(b.position) || b.position.length < 2) continue;
    const category = classifyBuilding(b);
    pushItem({
      id: b.id,
      name: b.name,
      shortName: b.shortName || b.name,
      category,
      position: [b.position[0], b.position[1]],
      floors: b.floors,
      width: b.width,
      depth: b.depth,
      description:
        b.description && b.description !== 'Added via Campus Development Editor.'
          ? b.description
          : `${b.name} located within KL University Vaddeswaram Campus.`,
      sourceType: 'building',
    });
  }

  for (const f of SPORTS_FACILITIES) {
    if (!Array.isArray(f.position) || f.position.length < 2) continue;
    pushItem({
      id: f.id,
      name: f.name,
      shortName: f.name,
      category: 'sports',
      position: [f.position[0], f.position[1]],
      width: f.width,
      depth: f.depth,
      description: `${f.name} — outdoor/indoor university sports facility.`,
      sourceType: 'sports',
    });
  }

  for (const p of PARKING_AREAS) {
    if (!Array.isArray(p.center) || p.center.length < 2) continue;
    pushItem({
      id: p.id,
      name: p.name,
      shortName: p.name,
      category: 'parking',
      position: [p.center[0], p.center[1]],
      width: p.width,
      depth: p.depth,
      description: `${p.name} (${p.type === 'bus' ? 'University Bus Yard' : 'Visitor & Campus Parking'}).`,
      sourceType: 'parking',
    });
  }

  for (const l of CAMPUS_LANDMARKS) {
    if (!Array.isArray(l.position) || l.position.length < 2) continue;
    const category =
      l.category === 'sports'
        ? 'sports'
        : l.category === 'facility'
        ? 'food'
        : 'facility';
    pushItem({
      id: l.id,
      name: l.name,
      shortName: l.name,
      category,
      position: [l.position[0], l.position[1]],
      description: `${l.name} — key KL University campus landmark.`,
      sourceType: 'landmark',
    });
  }

  return items;
}

// ---------------- Road Network Graph & Dijkstra Shortest Path ----------------

function dist2D(a, b) {
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}

function projectPointOnSegment(p, a, b) {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const lenSq = dx * dx + dz * dz;
  if (lenSq < 1e-6) return { point: [a[0], a[1]], t: 0, dist: dist2D(p, a) };
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / lenSq));
  const proj = [a[0] + t * dx, a[1] + t * dz];
  return { point: proj, t, dist: dist2D(p, proj) };
}

function buildRoadGraph() {
  const nodes = [];
  const edges = [];
  const segments = [];

  const addNode = (pt) => {
    const idx = nodes.length;
    nodes.push([pt[0], pt[1]]);
    edges.push([]);
    return idx;
  };

  const addEdge = (u, v, w) => {
    if (u === v) return;
    edges[u].push({ to: v, weight: w });
    edges[v].push({ to: u, weight: w });
  };

  for (const road of ROADS) {
    if (!Array.isArray(road.points) || road.points.length < 2) continue;
    let prevIdx = addNode(road.points[0]);
    for (let i = 1; i < road.points.length; i++) {
      const currIdx = addNode(road.points[i]);
      const w = dist2D(nodes[prevIdx], nodes[currIdx]);
      addEdge(prevIdx, currIdx, w);
      segments.push({ u: prevIdx, v: currIdx });
      prevIdx = currIdx;
    }
  }

  // Connect nearby road junctions/intersections (within 14m) so all intersecting roads form a connected network
  const SNAP_RADIUS = 14;
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const d = dist2D(nodes[i], nodes[j]);
      if (d <= SNAP_RADIUS) {
        addEdge(i, j, d);
      }
    }
  }

  // Also snap original road endpoints onto nearby segments if they T-intersect
  const originalNodeCount = nodes.length;
  for (let i = 0; i < originalNodeCount; i++) {
    for (const seg of segments) {
      if (seg.u === i || seg.v === i) continue;
      const proj = projectPointOnSegment(nodes[i], nodes[seg.u], nodes[seg.v]);
      if (proj.dist <= 10 && proj.t > 0.05 && proj.t < 0.95) {
        const midIdx = addNode(proj.point);
        addEdge(midIdx, seg.u, dist2D(nodes[midIdx], nodes[seg.u]));
        addEdge(midIdx, seg.v, dist2D(nodes[midIdx], nodes[seg.v]));
        addEdge(i, midIdx, proj.dist);
      }
    }
  }

  return { nodes, edges, segments };
}

const BASE_ROAD_GRAPH = buildRoadGraph();

function attachPointToGraph(point, nodes, edges, segments) {
  let best = null;
  for (const seg of segments) {
    const proj = projectPointOnSegment(point, nodes[seg.u], nodes[seg.v]);
    if (!best || proj.dist < best.dist) {
      best = { ...proj, seg };
    }
  }
  const newNodeIdx = nodes.length;
  nodes.push([point[0], point[1]]);
  edges.push([]);

  if (best) {
    const snapIdx = nodes.length;
    nodes.push([best.point[0], best.point[1]]);
    edges.push([]);
    edges[newNodeIdx].push({ to: snapIdx, weight: best.dist });
    edges[snapIdx].push({ to: newNodeIdx, weight: best.dist });

    const dU = dist2D(best.point, nodes[best.seg.u]);
    const dV = dist2D(best.point, nodes[best.seg.v]);
    edges[snapIdx].push({ to: best.seg.u, weight: dU });
    edges[best.seg.u].push({ to: snapIdx, weight: dU });
    edges[snapIdx].push({ to: best.seg.v, weight: dV });
    edges[best.seg.v].push({ to: snapIdx, weight: dV });
  }

  return newNodeIdx;
}

/**
 * Calculates a real walking route between two campus coordinates using the ROADS network.
 * Returns null if no connected road path exists.
 */
export function calculateCampusRoute(startPos, endPos) {
  if (!Array.isArray(startPos) || !Array.isArray(endPos)) return null;

  const nodes = BASE_ROAD_GRAPH.nodes.map((n) => [...n]);
  const edges = BASE_ROAD_GRAPH.edges.map((list) => list.map((e) => ({ ...e })));
  const segments = BASE_ROAD_GRAPH.segments;

  const startIdx = attachPointToGraph(startPos, nodes, edges, segments);
  const endIdx = attachPointToGraph(endPos, nodes, edges, segments);

  const n = nodes.length;
  const dist = new Array(n).fill(Infinity);
  const prev = new Array(n).fill(-1);
  const visited = new Array(n).fill(false);
  dist[startIdx] = 0;

  for (let iter = 0; iter < n; iter++) {
    let u = -1;
    let bestD = Infinity;
    for (let i = 0; i < n; i++) {
      if (!visited[i] && dist[i] < bestD) {
        bestD = dist[i];
        u = i;
      }
    }
    if (u === -1 || u === endIdx) break;
    visited[u] = true;

    for (const edge of edges[u]) {
      const alt = dist[u] + edge.weight;
      if (alt < dist[edge.to]) {
        dist[edge.to] = alt;
        prev[edge.to] = u;
      }
    }
  }

  if (!Number.isFinite(dist[endIdx])) {
    return null;
  }

  const path = [];
  let curr = endIdx;
  while (curr !== -1) {
    path.push(nodes[curr]);
    curr = prev[curr];
  }
  path.reverse();

  // Deduplicate consecutive identical points
  const cleanPath = [];
  for (const pt of path) {
    const last = cleanPath[cleanPath.length - 1];
    if (!last || dist2D(last, pt) > 0.5) {
      cleanPath.push(pt);
    }
  }

  const distanceMeters = Math.round(dist[endIdx]);
  const walkingMinutes = Math.max(1, Math.round(distanceMeters / 80));

  return {
    points: cleanPath,
    distanceMeters,
    walkingMinutes,
  };
}

// Approximate KL University Vaddeswaram center for optional GPS mapping
const KLU_LAT = 16.4419;
const KLU_LON = 80.6226;

export function gpsToCampusCoords(lat, lon) {
  const metersPerDegLat = 111132;
  const metersPerDegLon = 111320 * Math.cos((KLU_LAT * Math.PI) / 180);
  const dx = (lon - KLU_LON) * metersPerDegLon; // +X = East
  const dz = -(lat - KLU_LAT) * metersPerDegLat; // +Z = South
  const withinBounds = dx >= -650 && dx <= 650 && dz >= -380 && dz <= 380;
  return { position: [dx, dz], withinBounds };
}
