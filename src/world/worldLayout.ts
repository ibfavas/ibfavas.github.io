import type { MiniGameId, PanelTarget } from '../types/nightWatch';

export interface WorldPin {
  id:
    | 'home'
    | 'office'
    | 'watchtower'
    | 'workshop-peelr'
    | 'workshop-netpulse'
    | 'workshop-siteguard'
    | 'houseboat'
    | 'old-tree'
    | 'inaya'
    | 'game-quiz'
    | 'game-osint'
    | 'game-phish';
  label: string;
  sublabel: string;
  position: [number, number, number];
  labelHeightOffset: number;
  walkStop: [number, number];
  cameraOffset: [number, number, number];
  action:
    | { type: 'memory'; memoryId: 'home' | 'old-tree' }
    | { type: 'enter-interior' }
    | { type: 'dialogue'; npcId: 'inaya' }
    | { type: 'panel'; target: PanelTarget }
    | { type: 'game'; gameId: MiniGameId };
}

export interface InteriorPin {
  id:
    | 'station-desk'
    | 'station-board'
    | 'station-shelf'
    | 'station-certs'
    | 'station-window'
    | 'station-door';
  label: string;
  sublabel: string;
  position: [number, number, number];
  labelHeightOffset: number;
  walkStop: [number, number];
  action:
    | { type: 'panel'; target: PanelTarget }
    | { type: 'memory'; memoryId: 'window' }
    | { type: 'exit-interior' };
}

interface BuildingCollider {
  id: string;
  x: number;
  z: number;
  r: number;
}

interface RainShelterBox {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  maxY: number;
}

const WORLD_BOUNDS = {
  minX: -36,
  maxX: 36,
  minZ: -32,
  maxZ: 16.5,
  jettyMinX: -4.2,
  jettyMaxX: -2.2,
  jettyMaxZ: 19.6,
  bridgeMinX: 5.35,
  bridgeMaxX: 7.65,
  bridgeMinZ: 16.2,
  bridgeMaxZ: 28.0,
  southBankMinZ: 27.4,
  southBankMaxZ: 38.5,
  southJettyMinX: -1.8,
  southJettyMaxX: 1.8,
  southJettyMinZ: 24.2,
  southJettyMaxZ: 27.6,
} as const;

export const BRIDGE_CENTER_X = 6.5;
export const BRIDGE_NORTH_GATE_Z = 16.1;
export const BRIDGE_SOUTH_GATE_Z = 27.8;

export const CATS_WORLD_POS: [number, number, number] = [-18.85, 0.46, -3.15];
export const INAYA_WORLD_POS: [number, number, number] = [-20.4, 0.25, 13.5];

export const RAIN_SHELTER_BOXES: RainShelterBox[] = [
  {
    id: 'home-eave',
    minX: -20.5,
    maxX: -14.5,
    minZ: -7.5,
    maxZ: -2.2,
    maxY: 3.4,
  },
  {
    id: 'old-tree-canopy',
    minX: -25.4,
    maxX: -18.8,
    minZ: 9.6,
    maxZ: 15.0,
    maxY: 4.6,
  },
  {
    id: 'case-room',
    minX: -3.2,
    maxX: 3.2,
    minZ: -2.7,
    maxZ: 2.7,
    maxY: 3.5,
  },
];

const BUILDING_COLLIDERS: BuildingCollider[] = [
  { id: 'office', x: 0, z: 0, r: 3.4 },
  { id: 'home', x: -17.5, z: -5.0, r: 3.2 },
  { id: 'watchtower', x: 17.5, z: -16.0, r: 2.35 },
  { id: 'workshop', x: 16.8, z: 8.0, r: 3.3 },
  { id: 'houseboat', x: -3.2, z: 21.2, r: 3.2 },
  { id: 'old-tree', x: -23.0, z: 12.0, r: 1.85 },
  { id: 'inaya-bench', x: -20.4, z: 13.5, r: 1.05 },
  { id: 'fairground-quiz-stall', x: 3.2, z: 32.8, r: 1.4 },
  { id: 'fairground-phish-stall', x: 10.4, z: 32.8, r: 1.4 },
  { id: 'fairground-bench-w', x: 2.8, z: 28.4, r: 0.75 },
  { id: 'fairground-bench-e', x: 10.2, z: 28.4, r: 0.75 },
];

export const WORLD_PINS: WorldPin[] = [
  {
    id: 'home',
    label: 'Home',
    sublabel: 'About',
    position: [-16.2, 0.14, -1.5],
    labelHeightOffset: 4.5,
    walkStop: [-16.2, -1.1],
    cameraOffset: [12, 11, 14],
    action: { type: 'memory', memoryId: 'home' },
  },
  {
    id: 'office',
    label: 'Office',
    sublabel: 'Case Room',
    position: [0, 0.14, 3.8],
    labelHeightOffset: 4.85,
    walkStop: [0, 4.1],
    cameraOffset: [13, 12, 15],
    action: { type: 'enter-interior' },
  },
  {
    id: 'watchtower',
    label: 'Watchtower',
    sublabel: 'Threat Intel',
    position: [14.8, 0.9, -13.2],
    labelHeightOffset: 6.75,
    walkStop: [14.4, -12.6],
    cameraOffset: [14, 12.5, 15],
    action: { type: 'panel', target: { kind: 'writeup', slug: 'threat-intel-pipeline' } },
  },
  {
    id: 'workshop-peelr',
    label: 'Peelr',
    sublabel: 'Workshop',
    position: [14.3, 0.14, 10.6],
    labelHeightOffset: 3.15,
    walkStop: [14.3, 11.2],
    cameraOffset: [12, 10.5, 13.5],
    action: { type: 'panel', target: { kind: 'project', slug: 'peelr' } },
  },
  {
    id: 'workshop-netpulse',
    label: 'NetPulse',
    sublabel: 'Workshop',
    position: [16.8, 0.14, 11.0],
    labelHeightOffset: 4.5,
    walkStop: [16.8, 11.6],
    cameraOffset: [12, 10.5, 13.5],
    action: { type: 'panel', target: { kind: 'project', slug: 'netpulse' } },
  },
  {
    id: 'workshop-siteguard',
    label: 'SiteGuard',
    sublabel: 'Workshop',
    position: [19.3, 0.14, 10.6],
    labelHeightOffset: 5.85,
    walkStop: [19.3, 11.2],
    cameraOffset: [12, 10.5, 13.5],
    action: { type: 'panel', target: { kind: 'project', slug: 'siteguard' } },
  },
  {
    id: 'houseboat',
    label: 'Houseboat',
    sublabel: '5 Writeups',
    position: [-3.2, 0.28, 19.0],
    labelHeightOffset: 2.95,
    walkStop: [-3.2, 17.9],
    cameraOffset: [12.5, 11, 14],
    action: { type: 'panel', target: { kind: 'work-directory', tab: 'writeups' } },
  },
  {
    id: 'old-tree',
    label: 'Old Tree',
    sublabel: 'Palm-Leaf Curse',
    position: [-23.0, 0.22, 9.8],
    labelHeightOffset: 4.9,
    walkStop: [-22.6, 9.5],
    cameraOffset: [12, 10.5, 13.5],
    action: { type: 'memory', memoryId: 'old-tree' },
  },
  {
    id: 'inaya',
    label: 'Inaya',
    sublabel: 'Old Tree Bench',
    position: [-20.0, 0.25, 14.3],
    labelHeightOffset: 2.6,
    walkStop: [-19.2, 14.4],
    cameraOffset: [10, 9, 11.5],
    action: { type: 'dialogue', npcId: 'inaya' },
  },
  {
    id: 'game-quiz',
    label: 'Security Quiz',
    sublabel: 'Fairground · 8 Qs',
    position: [2.8, 0.14, 31.6],
    labelHeightOffset: 3.15,
    walkStop: [2.8, 30.8],
    cameraOffset: [11, 10, 12.5],
    action: { type: 'game', gameId: 'quiz' },
  },
  {
    id: 'game-osint',
    label: 'OSINT Challenge',
    sublabel: 'Jetty · 3 Rounds',
    position: [-0.2, 0.30, 25.4],
    labelHeightOffset: 2.85,
    walkStop: [-0.2, 26.2],
    cameraOffset: [11, 10, 12.5],
    action: { type: 'game', gameId: 'osint' },
  },
  {
    id: 'game-phish',
    label: 'Spot the Phish',
    sublabel: 'Fairground · Inbox',
    position: [10.8, 0.14, 31.6],
    labelHeightOffset: 3.15,
    walkStop: [10.8, 30.8],
    cameraOffset: [11, 10, 12.5],
    action: { type: 'game', gameId: 'phish' },
  },
];

export const INTERIOR_FLOOR_Y = 0.5;

export const INTERIOR_PINS: InteriorPin[] = [
  {
    id: 'station-desk',
    label: 'Desk & Monitors',
    sublabel: '2 CVEs',
    position: [-1.45, INTERIOR_FLOOR_Y, -0.95],
    labelHeightOffset: 1.85,
    walkStop: [-0.25, -0.70],
    action: { type: 'panel', target: { kind: 'work-directory', tab: 'cves' } },
  },
  {
    id: 'station-board',
    label: 'Evidence Board',
    sublabel: '6 Projects',
    position: [-2.65, INTERIOR_FLOOR_Y, 0.75],
    labelHeightOffset: 1.78,
    walkStop: [-2.05, 0.75],
    action: { type: 'panel', target: { kind: 'work-directory', tab: 'projects' } },
  },
  {
    id: 'station-shelf',
    label: 'Archive Shelf',
    sublabel: '7 Writeups',
    position: [2.25, INTERIOR_FLOOR_Y, 0.35],
    labelHeightOffset: 1.9,
    walkStop: [1.85, 0.35],
    action: { type: 'panel', target: { kind: 'work-directory', tab: 'writeups' } },
  },
  {
    id: 'station-certs',
    label: 'Credentials Wall',
    sublabel: 'Certs & Timeline',
    position: [2.20, INTERIOR_FLOOR_Y, -2.18],
    labelHeightOffset: 1.85,
    walkStop: [2.05, -1.65],
    action: { type: 'panel', target: { kind: 'credentials' } },
  },
  {
    id: 'station-window',
    label: 'Rain Window',
    sublabel: 'Home Note',
    position: [0.60, INTERIOR_FLOOR_Y, -2.18],
    labelHeightOffset: 1.85,
    walkStop: [0.60, -1.65],
    action: { type: 'memory', memoryId: 'window' },
  },
  {
    id: 'station-door',
    label: 'Exit Door',
    sublabel: 'Step Outside',
    position: [1.75, INTERIOR_FLOOR_Y, 2.22],
    labelHeightOffset: 2.0,
    walkStop: [1.75, 1.82],
    action: { type: 'exit-interior' },
  },
];

function pushOutFromCircle(
  nx: number,
  nz: number,
  cx: number,
  cz: number,
  r: number
): [number, number] {
  const dx = nx - cx;
  const dz = nz - cz;
  const dist = Math.hypot(dx, dz);
  if (dist >= r) return [nx, nz];
  if (dist < 0.001) return [nx, cz + r];
  const scale = r / dist;
  return [cx + dx * scale, cz + dz * scale];
}

export function clampToInterior(x: number, z: number): [number, number] {
  let nx = Math.max(-2.72, Math.min(2.72, x));
  let nz = Math.max(-2.22, Math.min(2.22, z));

  // Desk collider matches north-west bay in office_interior.glb.
  if (nx < -0.32 && nz < -1.16) {
    const pushOutX = -0.32 - nx;
    const pushOutZ = -1.16 - nz;
    if (pushOutX < pushOutZ) {
      nx = -0.32;
    } else {
      nz = -1.16;
    }
  }

  // Shelf collider matches east wall in office_interior.glb.
  if (nx > 2.38 && nz > -0.62 && nz < 1.32) {
    nx = 2.38;
  }

  return pushOutFromCircle(nx, nz, -1.50, -0.93, 0.46);
}

export function getGroundHeight(x: number, z: number): number {
  const dxW = x - 17.5;
  const dzW = z - -16.0;
  const distW = Math.hypot(dxW, dzW);
  if (distW < 6.2) {
    if (distW <= 3.8) return 1.3;
    const t = 1 - (distW - 3.8) / 2.4;
    return 0.08 + t * 1.22;
  }

  if (
    x >= WORLD_BOUNDS.jettyMinX &&
    x <= WORLD_BOUNDS.jettyMaxX &&
    z >= 16.4 &&
    z <= WORLD_BOUNDS.jettyMaxZ
  ) {
    const ramp = Math.min(1, Math.max(0, (z - 16.4) / 0.7));
    return 0.08 + ramp * 0.22;
  }

  if (
    x >= WORLD_BOUNDS.southJettyMinX - 0.1 &&
    x <= WORLD_BOUNDS.southJettyMaxX + 0.1 &&
    z >= WORLD_BOUNDS.southJettyMinZ - 0.1 &&
    z <= WORLD_BOUNDS.southJettyMaxZ
  ) {
    const ramp = Math.min(1, Math.max(0, (WORLD_BOUNDS.southJettyMaxZ - z) / 0.7));
    return 0.08 + ramp * 0.22;
  }

  if (
    x >= WORLD_BOUNDS.bridgeMinX &&
    x <= WORLD_BOUNDS.bridgeMaxX &&
    z >= 16.5 &&
    z <= WORLD_BOUNDS.southBankMinZ
  ) {
    const t = (z - 16.5) / (WORLD_BOUNDS.southBankMinZ - 16.5);
    const clampedT = Math.max(0, Math.min(1, t));
    return 0.08 + Math.sin(clampedT * Math.PI) * 0.75;
  }

  const distT = Math.hypot(x - -23.0, z - 12.0);
  if (distT < 4.0) {
    return 0.26;
  }

  return 0.08;
}

export function needsBridgeWaypoint(fromZ: number, toZ: number, fromX: number, toX: number): boolean {
  const fromNorth = fromZ <= WORLD_BOUNDS.maxZ + 0.25;
  const fromSouth = fromZ >= WORLD_BOUNDS.southBankMinZ - 0.25;
  const toSouth = toZ >= WORLD_BOUNDS.southBankMinZ - 0.25;
  const toNorth = toZ <= WORLD_BOUNDS.maxZ + 0.25;
  const toSouthJetty = toZ >= WORLD_BOUNDS.southJettyMinZ - 0.1 && toZ < WORLD_BOUNDS.southBankMinZ;
  if ((fromNorth && (toSouth || toSouthJetty)) || ((fromSouth || fromZ >= WORLD_BOUNDS.southJettyMinZ - 0.1 && fromZ < WORLD_BOUNDS.southBankMinZ) && toNorth)) {
    const inBridgeLine =
      fromX >= WORLD_BOUNDS.bridgeMinX + 0.15 &&
      fromX <= WORLD_BOUNDS.bridgeMaxX - 0.15 &&
      toX >= WORLD_BOUNDS.bridgeMinX + 0.15 &&
      toX <= WORLD_BOUNDS.bridgeMaxX - 0.15;
    return !inBridgeLine;
  }
  return false;
}

export function clampClickTarget(x: number, z: number): [number, number] {
  let nx = Math.max(WORLD_BOUNDS.minX, Math.min(WORLD_BOUNDS.maxX, x));
  let nz = Math.max(WORLD_BOUNDS.minZ, Math.min(WORLD_BOUNDS.southBankMaxZ, z));

  if (nz > WORLD_BOUNDS.maxZ && nz < WORLD_BOUNDS.southBankMinZ) {
    if (nx >= WORLD_BOUNDS.bridgeMinX - 1.2 && nx <= WORLD_BOUNDS.bridgeMaxX + 1.2) {
      nx = Math.max(WORLD_BOUNDS.bridgeMinX + 0.15, Math.min(WORLD_BOUNDS.bridgeMaxX - 0.15, nx));
    } else if (nx >= WORLD_BOUNDS.jettyMinX - 1.0 && nx <= WORLD_BOUNDS.jettyMaxX + 1.0 && nz <= WORLD_BOUNDS.jettyMaxZ + 1.4) {
      nx = Math.max(WORLD_BOUNDS.jettyMinX + 0.15, Math.min(WORLD_BOUNDS.jettyMaxX - 0.15, nx));
      nz = Math.min(WORLD_BOUNDS.jettyMaxZ - 0.15, nz);
    } else if (nx >= WORLD_BOUNDS.southJettyMinX - 1.0 && nx <= WORLD_BOUNDS.southJettyMaxX + 1.0 && nz >= WORLD_BOUNDS.southJettyMinZ - 1.4) {
      nx = Math.max(WORLD_BOUNDS.southJettyMinX + 0.15, Math.min(WORLD_BOUNDS.southJettyMaxX - 0.15, nx));
      nz = Math.max(WORLD_BOUNDS.southJettyMinZ + 0.15, nz);
    } else if (nz < 22.0) {
      nz = WORLD_BOUNDS.maxZ;
    } else {
      nz = WORLD_BOUNDS.southBankMinZ;
    }
  }

  for (const col of BUILDING_COLLIDERS) {
    [nx, nz] = pushOutFromCircle(nx, nz, col.x, col.z, col.r);
  }
  return [nx, nz];
}

export function clampStepToWalkable(prevX: number, prevZ: number, x: number, z: number): [number, number] {
  let nx = Math.max(WORLD_BOUNDS.minX, Math.min(WORLD_BOUNDS.maxX, x));
  let nz = Math.max(WORLD_BOUNDS.minZ, Math.min(WORLD_BOUNDS.southBankMaxZ, z));

  const wasOnBridge =
    prevZ > WORLD_BOUNDS.maxZ - 0.05 &&
    prevZ < WORLD_BOUNDS.southBankMinZ + 0.05 &&
    prevX >= WORLD_BOUNDS.bridgeMinX - 0.35 &&
    prevX <= WORLD_BOUNDS.bridgeMaxX + 0.35;
  const wasOnNorthJetty =
    prevZ > WORLD_BOUNDS.maxZ - 0.05 &&
    prevZ <= WORLD_BOUNDS.jettyMaxZ + 0.25 &&
    prevX >= WORLD_BOUNDS.jettyMinX - 0.35 &&
    prevX <= WORLD_BOUNDS.jettyMaxX + 0.35;
  const wasOnSouthJetty =
    prevZ >= WORLD_BOUNDS.southJettyMinZ - 0.25 &&
    prevZ < WORLD_BOUNDS.southBankMinZ + 0.05 &&
    prevX >= WORLD_BOUNDS.southJettyMinX - 0.35 &&
    prevX <= WORLD_BOUNDS.southJettyMaxX + 0.35;

  if (nz > WORLD_BOUNDS.maxZ && nz < WORLD_BOUNDS.southBankMinZ) {
    if (wasOnBridge || (nx >= WORLD_BOUNDS.bridgeMinX && nx <= WORLD_BOUNDS.bridgeMaxX)) {
      nx = Math.max(WORLD_BOUNDS.bridgeMinX, Math.min(WORLD_BOUNDS.bridgeMaxX, nx));
    } else if (
      (wasOnNorthJetty || (nx >= WORLD_BOUNDS.jettyMinX && nx <= WORLD_BOUNDS.jettyMaxX)) &&
      prevZ <= WORLD_BOUNDS.jettyMaxZ + 0.4 &&
      nz <= WORLD_BOUNDS.jettyMaxZ + 0.25
    ) {
      nx = Math.max(WORLD_BOUNDS.jettyMinX, Math.min(WORLD_BOUNDS.jettyMaxX, nx));
      nz = Math.min(WORLD_BOUNDS.jettyMaxZ, nz);
    } else if (
      (wasOnSouthJetty || (nx >= WORLD_BOUNDS.southJettyMinX && nx <= WORLD_BOUNDS.southJettyMaxX)) &&
      prevZ >= WORLD_BOUNDS.southJettyMinZ - 0.4 &&
      nz >= WORLD_BOUNDS.southJettyMinZ - 0.25
    ) {
      nx = Math.max(WORLD_BOUNDS.southJettyMinX, Math.min(WORLD_BOUNDS.southJettyMaxX, nx));
      nz = Math.max(WORLD_BOUNDS.southJettyMinZ, nz);
    } else if (prevZ <= WORLD_BOUNDS.maxZ + 0.2) {
      nz = WORLD_BOUNDS.maxZ;
    } else {
      nz = WORLD_BOUNDS.southBankMinZ;
    }
  }

  for (const col of BUILDING_COLLIDERS) {
    [nx, nz] = pushOutFromCircle(nx, nz, col.x, col.z, col.r);
  }
  return [nx, nz];
}

export function clampToWalkable(x: number, z: number): [number, number] {
  return clampClickTarget(x, z);
}

export type PropTransform = [number, number, number, number, number];

export const PALM_INSTANCES: PropTransform[] = [
  [-29.5, 0.0, -22.5, 0.4, 1.08],
  [-24.0, 0.0, -11.5, 1.8, 0.96],
  [-13.5, 0.0, -24.5, 2.6, 1.12],
  [-2.5, 0.0, -25.5, 0.9, 1.02],
  [8.5, 0.0, -24.0, 3.8, 0.94],
  [26.5, 0.0, -22.5, 1.2, 1.1],
  [30.0, 0.0, -11.0, 4.4, 0.98],
  [29.5, 0.0, 2.5, 2.1, 1.05],
  [27.5, 0.0, 14.0, 5.1, 0.92],
  [18.5, 0.0, 15.2, 0.7, 0.88],
  [-30.5, 0.0, 2.5, 3.1, 1.04],
  [-29.5, 0.0, 15.0, 1.5, 0.96],
  [-16.2, 0.0, 15.6, 4.9, 0.90],
  [-26.0, 0.0, 29.8, 2.3, 1.08],
  [-10.5, 0.0, 30.2, 0.5, 0.96],
  [11.5, 0.0, 29.8, 3.6, 1.02],
  [24.5, 0.0, 29.5, 5.4, 0.94],
  [-8.5, 0.0, -9.5, 1.9, 0.92],
  [22.5, 0.0, -3.5, 3.2, 0.95],
  [-27.5, 0.0, 21.5, 0.8, 1.04],
];

export const LAMP_INSTANCES: PropTransform[] = [
  [-8.2, 0.04, -2.6, 0.3, 1.0],
  [-13.8, 0.04, -4.0, -0.3, 1.0],
  [-2.8, 0.04, 3.8, 0.0, 1.0],
  [2.8, 0.04, 3.8, 0.0, 1.0],
  [8.4, 0.04, -6.8, 0.8, 1.0],
  [13.4, 0.45, -12.0, 0.4, 1.0],
  [8.2, 0.04, 3.8, -0.5, 1.0],
  [14.2, 0.04, 6.8, -0.4, 1.0],
  [-1.6, 0.04, 10.5, 0.2, 1.0],
  [-3.2, 0.04, 15.8, 0.1, 1.0],
  [-15.2, 0.04, 5.2, -0.6, 1.0],
  [-19.6, 0.08, 11.4, 0.3, 1.0],
  [5.3, 0.04, 15.8, 0.0, 1.0],
  [7.7, 0.04, 28.2, 0.0, 1.0],
];

export const FENCE_INSTANCES: PropTransform[] = [
  ...Array.from({ length: 16 }, (_, i): PropTransform => [
    -33.0 + i * 1.85,
    0.04,
    16.95,
    0,
    1.0,
  ]),
  ...Array.from({ length: 4 }, (_, i): PropTransform => [
    -1.2 + i * 1.9,
    0.04,
    16.95,
    0,
    1.0,
  ]),
  ...Array.from({ length: 14 }, (_, i): PropTransform => [
    8.6 + i * 1.85,
    0.04,
    16.95,
    0,
    1.0,
  ]),
];

// Paddy bounds [cx, cz, w, d] match terrain geometry in build_terrain.py.
export const PADDY_RECTS: Array<[number, number, number, number]> = [
  [-21.5, -18.5, 9.5, 7.5],
  [-7.5, -19.0, 10.0, 7.0],
  [5.5, -20.0, 8.5, 6.5],
  [26.5, -6.0, 7.5, 8.5],
  [-27.5, 1.5, 7.0, 7.0],
  [-12.5, 13.2, 8.5, 5.0],
  [11.5, 13.2, 7.0, 5.0],
  [-14.0, 33.5, 12.0, 6.0],
];

function makeGrassInstances(): PropTransform[] {
  const out: PropTransform[] = [];
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (const [cx, cz, w, d] of PADDY_RECTS) {
    for (let i = 0; i < 20; i++) {
      const gx = cx + (rand() - 0.5) * (w - 1.3);
      const gz = cz + (rand() - 0.5) * (d - 1.2);
      const rot = rand() * Math.PI * 2;
      const sc = 0.78 + rand() * 0.55;
      out.push([gx, 0.06, gz, rot, sc]);
    }
  }
  return out;
}

export const GRASS_INSTANCES: PropTransform[] = makeGrassInstances();

function makeReedInstances(): PropTransform[] {
  const out: PropTransform[] = [];
  let seed = 8821;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 48; i++) {
    const isSouth = i % 2 === 1;
    const rx = -35.0 + ((i * 1.48) % 70.0) + (rand() - 0.5) * 0.8;
    // Skip wooden jetty (-4.8..-1.6) and footbridge (+4.9..+8.1) openings.
    if ((rx > -4.8 && rx < -1.6) || (rx > 4.9 && rx < 8.1)) continue;
    const rz = isSouth ? 26.85 - rand() * 0.45 : 17.35 + rand() * 0.45;
    out.push([rx, -0.02, rz, rand() * Math.PI * 2, 0.85 + rand() * 0.45]);
  }
  return out;
}

export const REED_INSTANCES: PropTransform[] = makeReedInstances();

export const HIBISCUS_INSTANCES: PropTransform[] = [
  [-20.4, 0.11, -3.1, 0.4, 1.0],
  [-14.5, 0.11, -3.2, 2.2, 0.94],
  [-20.5, 0.11, -6.8, 4.1, 1.05],
  [-14.5, 0.11, -6.6, 5.2, 0.96],
  [-2.8, 0.11, 1.3, 1.3, 0.9],
];

export const CYCLE_DEFAULT_POS: [number, number, number] = [-13.4, 0.08, -2.0];
export const CYCLE_OFFICE_PARK_POS: [number, number, number] = [2.25, 0.08, 4.4];

export function isNearPaddyMud(x: number, z: number): boolean {
  const margin = 1.15;
  for (const [cx, cz, w, d] of PADDY_RECTS) {
    if (
      Math.abs(x - cx) <= w * 0.5 + margin &&
      Math.abs(z - cz) <= d * 0.5 + margin
    ) {
      return true;
    }
  }
  return false;
}
