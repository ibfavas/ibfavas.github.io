import type { PanelTarget } from '../types/nightWatch';

export interface WorldPin {
  id:
    | 'home'
    | 'office'
    | 'watchtower'
    | 'workshop-peelr'
    | 'workshop-netpulse'
    | 'workshop-siteguard'
    | 'houseboat'
    | 'old-tree';
  label: string;
  sublabel: string;
  position: [number, number, number];
  labelHeightOffset: number;
  walkStop: [number, number];
  cameraOffset: [number, number, number];
  action:
    | { type: 'memory'; memoryId: 'home' | 'old-tree' }
    | { type: 'enter-interior' }
    | { type: 'panel'; target: PanelTarget };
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

export interface BuildingCollider {
  id: string;
  x: number;
  z: number;
  r: number;
}

export const WORLD_BOUNDS = {
  minX: -22,
  maxX: 22,
  minZ: -18,
  maxZ: 10.35,
  jettyMinX: -2.9,
  jettyMaxX: -1.1,
  jettyMaxZ: 12.2,
} as const;

export const BUILDING_COLLIDERS: BuildingCollider[] = [
  { id: 'office', x: 0, z: 0, r: 3.3 },
  { id: 'home', x: -11, z: -3, r: 2.85 },
  { id: 'watchtower', x: 11, z: -10, r: 2.1 },
  { id: 'workshop', x: 10.5, z: 5, r: 3.1 },
  { id: 'houseboat', x: -2, z: 13.8, r: 3.1 },
  { id: 'old-tree', x: -14.5, z: 7.5, r: 1.65 },
];

export const WORLD_PINS: WorldPin[] = [
  {
    id: 'home',
    label: 'Home',
    sublabel: 'About',
    position: [-11, 0.14, -0.2],
    labelHeightOffset: 4.35,
    walkStop: [-11, 0.1],
    cameraOffset: [11, 10, 13],
    action: { type: 'memory', memoryId: 'home' },
  },
  {
    id: 'office',
    label: 'Office',
    sublabel: 'Case Room',
    position: [0, 0.14, 3.6],
    labelHeightOffset: 4.85,
    walkStop: [0, 3.85],
    cameraOffset: [12, 11, 14],
    action: { type: 'enter-interior' },
  },
  {
    id: 'watchtower',
    label: 'Watchtower',
    sublabel: 'Threat Intel',
    position: [8.8, 0.85, -7.8],
    labelHeightOffset: 6.75,
    walkStop: [8.4, -7.4],
    cameraOffset: [12.5, 11.5, 13.5],
    action: { type: 'panel', target: { kind: 'writeup', slug: 'threat-intel-pipeline' } },
  },
  {
    id: 'workshop-peelr',
    label: 'Peelr',
    sublabel: 'Workshop',
    position: [8.3, 0.14, 7.5],
    labelHeightOffset: 3.1,
    walkStop: [8.3, 7.85],
    cameraOffset: [11, 10, 12.5],
    action: { type: 'panel', target: { kind: 'project', slug: 'peelr' } },
  },
  {
    id: 'workshop-netpulse',
    label: 'NetPulse',
    sublabel: 'Workshop',
    position: [10.5, 0.14, 7.8],
    labelHeightOffset: 4.45,
    walkStop: [10.5, 8.1],
    cameraOffset: [11, 10, 12.5],
    action: { type: 'panel', target: { kind: 'project', slug: 'netpulse' } },
  },
  {
    id: 'workshop-siteguard',
    label: 'SiteGuard',
    sublabel: 'Workshop',
    position: [12.7, 0.14, 7.5],
    labelHeightOffset: 5.75,
    walkStop: [12.7, 7.85],
    cameraOffset: [11, 10, 12.5],
    action: { type: 'panel', target: { kind: 'project', slug: 'siteguard' } },
  },
  {
    id: 'houseboat',
    label: 'Houseboat',
    sublabel: '5 Writeups',
    position: [-2.0, 0.28, 11.7],
    labelHeightOffset: 2.85,
    walkStop: [-2.0, 11.5],
    cameraOffset: [11.5, 10, 13],
    action: { type: 'panel', target: { kind: 'work-directory', tab: 'writeups' } },
  },
  {
    id: 'old-tree',
    label: 'Old Tree',
    sublabel: 'Palm-Leaf Curse',
    position: [-12.5, 0.2, 7.8],
    labelHeightOffset: 4.8,
    walkStop: [-12.3, 7.9],
    cameraOffset: [11, 10, 12.5],
    action: { type: 'memory', memoryId: 'old-tree' },
  },
];

export const INTERIOR_FLOOR_Y = 0.5;

export const INTERIOR_PINS: InteriorPin[] = [
  {
    id: 'station-desk',
    label: 'Desk & Monitors',
    sublabel: '2 CVEs',
    position: [-0.65, INTERIOR_FLOOR_Y, -0.35],
    labelHeightOffset: 1.85,
    walkStop: [-0.25, 0.15],
    action: { type: 'panel', target: { kind: 'work-directory', tab: 'cves' } },
  },
  {
    id: 'station-board',
    label: 'Evidence Board',
    sublabel: '6 Projects',
    position: [-1.85, INTERIOR_FLOOR_Y, 0.35],
    labelHeightOffset: 1.75,
    walkStop: [-1.45, 0.65],
    action: { type: 'panel', target: { kind: 'work-directory', tab: 'projects' } },
  },
  {
    id: 'station-shelf',
    label: 'Archive Shelf',
    sublabel: '7 Writeups',
    position: [1.55, INTERIOR_FLOOR_Y, -0.85],
    labelHeightOffset: 1.9,
    walkStop: [1.25, -0.65],
    action: { type: 'panel', target: { kind: 'work-directory', tab: 'writeups' } },
  },
  {
    id: 'station-certs',
    label: 'Credentials Wall',
    sublabel: 'Certs & Timeline',
    position: [1.15, INTERIOR_FLOOR_Y, -1.6],
    labelHeightOffset: 1.85,
    walkStop: [1.05, -1.25],
    action: { type: 'panel', target: { kind: 'credentials' } },
  },
  {
    id: 'station-window',
    label: 'Rain Window',
    sublabel: 'Home Note',
    position: [-0.7, INTERIOR_FLOOR_Y, -1.65],
    labelHeightOffset: 1.85,
    walkStop: [0.6, -1.35],
    action: { type: 'memory', memoryId: 'window' },
  },
  {
    id: 'station-door',
    label: 'Exit Door',
    sublabel: 'Step Outside',
    position: [1.35, INTERIOR_FLOOR_Y, 1.72],
    labelHeightOffset: 2.0,
    walkStop: [1.35, 1.45],
    action: { type: 'exit-interior' },
  },
];

export function clampToInterior(x: number, z: number): [number, number] {
  let nx = Math.max(-1.95, Math.min(1.62, x));
  let nz = Math.max(-1.62, Math.min(1.72, z));

  // Desk footprint collider: x in [-1.85, 0.55], z in [-1.62, -0.45]
  if (nx < 0.55 && nz < -0.45) {
    const pushOutX = 0.55 - nx;
    const pushOutZ = -0.45 - nz;
    if (pushOutX < pushOutZ) {
      nx = 0.55;
    } else {
      nz = -0.45;
    }
  }

  // Chair collider near (-0.7, 0.33)
  const chairDx = nx - -0.7;
  const chairDz = nz - 0.33;
  const chairDist = Math.hypot(chairDx, chairDz);
  if (chairDist < 0.48) {
    if (chairDist < 0.001) {
      nz = 0.33 + 0.48;
    } else {
      nx = -0.7 + (chairDx / chairDist) * 0.48;
      nz = 0.33 + (chairDz / chairDist) * 0.48;
    }
  }

  return [nx, nz];
}

export function getGroundHeight(x: number, z: number): number {
  // Watchtower mound (centred at x=11, z=-10)
  const dxW = x - 11;
  const dzW = z - -10;
  const distW = Math.hypot(dxW, dzW);
  if (distW < 5.2) {
    if (distW <= 3.4) return 1.3;
    const t = 1 - (distW - 3.4) / 1.8;
    return 0.08 + t * 1.22;
  }

  // Jetty deck
  if (
    x >= WORLD_BOUNDS.jettyMinX &&
    x <= WORLD_BOUNDS.jettyMaxX &&
    z >= 10.2 &&
    z <= WORLD_BOUNDS.jettyMaxZ
  ) {
    return 0.26;
  }

  // Old tree mound (x=-14.5, z=7.5)
  const distT = Math.hypot(x - -14.5, z - 7.5);
  if (distT < 2.8) {
    return 0.25;
  }

  return 0.08;
}

export function clampToWalkable(x: number, z: number): [number, number] {
  let nx = Math.max(WORLD_BOUNDS.minX, Math.min(WORLD_BOUNDS.maxX, x));
  let nz = z;

  const onJettyX = nx >= WORLD_BOUNDS.jettyMinX && nx <= WORLD_BOUNDS.jettyMaxX;
  if (onJettyX && nz > WORLD_BOUNDS.maxZ) {
    nz = Math.min(WORLD_BOUNDS.jettyMaxZ, nz);
  } else {
    nz = Math.min(WORLD_BOUNDS.maxZ, nz);
  }
  nz = Math.max(WORLD_BOUNDS.minZ, nz);

  // Resolve simple circle colliders around buildings
  for (const col of BUILDING_COLLIDERS) {
    const dx = nx - col.x;
    const dz = nz - col.z;
    const dist = Math.hypot(dx, dz);
    if (dist < col.r) {
      if (dist < 0.001) {
        nz = col.z + col.r;
      } else {
        const push = col.r / dist;
        nx = col.x + dx * push;
        nz = col.z + dz * push;
      }
    }
  }

  return [nx, nz];
}

// Deterministic instanced prop placements (x, y, z, rotY, scale)
export type PropTransform = [number, number, number, number, number];

export const PALM_INSTANCES: PropTransform[] = [
  [-18.5, 0.0, -14.0, 0.4, 1.05],
  [-15.0, 0.0, -7.2, 1.8, 0.95],
  [-8.5, 0.0, -15.5, 2.6, 1.1],
  [-1.5, 0.0, -16.0, 0.9, 1.0],
  [5.2, 0.0, -15.0, 3.8, 0.92],
  [16.8, 0.0, -14.2, 1.2, 1.08],
  [19.0, 0.0, -7.0, 4.4, 0.96],
  [18.5, 0.0, 1.5, 2.1, 1.04],
  [17.2, 0.0, 8.8, 5.1, 0.9],
  [11.5, 0.0, 9.6, 0.7, 0.86],
  [-19.2, 0.0, 1.5, 3.1, 1.02],
  [-18.8, 0.0, 9.4, 1.5, 0.94],
  [-10.2, 0.0, 9.8, 4.9, 0.88],
  [-16.0, 0.0, 19.5, 2.3, 1.05],
  [-6.5, 0.0, 19.8, 0.5, 0.95],
  [6.0, 0.0, 19.5, 3.6, 1.0],
  [15.0, 0.0, 19.2, 5.4, 0.92],
];

export const LAMP_INSTANCES: PropTransform[] = [
  [-4.8, 0.04, -1.6, 0.3, 1.0],
  [-2.5, 0.04, 3.4, 0.0, 1.0],
  [2.5, 0.04, 3.4, 0.0, 1.0],
  [5.2, 0.04, -4.3, 0.8, 1.0],
  [5.4, 0.04, 2.6, -0.5, 1.0],
  [-0.8, 0.04, 8.6, 0.2, 1.0],
  [-9.5, 0.04, 3.2, -0.6, 1.0],
  [8.4, 0.45, -7.2, 0.4, 1.0],
];

export const FENCE_INSTANCES: PropTransform[] = [
  ...Array.from({ length: 11 }, (_, i): PropTransform => [
    -20 + i * 1.65,
    0.04,
    10.55,
    0,
    1.0,
  ]),
  ...Array.from({ length: 12 }, (_, i): PropTransform => [
    0.4 + i * 1.75,
    0.04,
    10.55,
    0,
    1.0,
  ]),
];

// Paddy grass tufts seeded deterministically inside the 7 paddy squares
function makeGrassInstances(): PropTransform[] {
  const paddies: Array<[number, number, number, number]> = [
    [-13.5, -11.5, 5.4, 4.4],
    [-4.5, -12.0, 5.8, 4.0],
    [3.5, -12.5, 4.4, 3.4],
    [-16.5, 1.5, 3.4, 3.4],
    [-8.0, 8.2, 4.4, 2.6],
    [4.5, 8.0, 4.4, 2.8],
    [16.5, -2.0, 3.8, 4.8],
  ];
  const out: PropTransform[] = [];
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (const [cx, cz, w, d] of paddies) {
    for (let i = 0; i < 18; i++) {
      const gx = cx + (rand() - 0.5) * w;
      const gz = cz + (rand() - 0.5) * d;
      const rot = rand() * Math.PI * 2;
      const sc = 0.75 + rand() * 0.55;
      out.push([gx, 0.06, gz, rot, sc]);
    }
  }
  return out;
}

export const GRASS_INSTANCES: PropTransform[] = makeGrassInstances();
