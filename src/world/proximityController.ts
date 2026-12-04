import {
  buildCatPopup,
  buildStationPopup,
  buildWorldPinPopup,
  type SpotPopupData,
} from '../data/spotPopups';
import {
  CATS_WORLD_POS,
  INTERIOR_PINS,
  WORLD_PINS,
  type InteriorPin,
  type WorldPin,
} from './worldLayout';

const EXT_ENTER_RADIUS = 2.2;
const EXT_EXIT_RADIUS = 3.0;
export const EXT_ENTER_RADIUS_SQ = EXT_ENTER_RADIUS * EXT_ENTER_RADIUS;
export const EXT_EXIT_RADIUS_SQ = EXT_EXIT_RADIUS * EXT_EXIT_RADIUS;

const INT_ENTER_RADIUS = 1.15;
const INT_EXIT_RADIUS = 2.0;
export const INT_ENTER_RADIUS_SQ = INT_ENTER_RADIUS * INT_ENTER_RADIUS;
export const INT_EXIT_RADIUS_SQ = INT_EXIT_RADIUS * INT_EXIT_RADIUS;

export const PIN_CLICK_TIMEOUT_MS = 6000;

export interface SpotNode {
  id: string;
  /** Primary mesh/pin anchor XZ */
  ax: number;
  az: number;
  /** Walkable stop XZ */
  wx: number;
  wz: number;
  worldPin?: WorldPin;
  interiorPin?: InteriorPin;
  buildPopup: (collectedCount: number, totalDossiers: number) => SpotPopupData;
}

export function getExteriorSpotNodes(): SpotNode[] {
  const nodes: SpotNode[] = WORLD_PINS.map((pin) => ({
    id: pin.id,
    ax: pin.position[0],
    az: pin.position[2],
    wx: pin.walkStop[0],
    wz: pin.walkStop[1],
    worldPin: pin,
    buildPopup: (collectedCount, totalDossiers) =>
      buildWorldPinPopup(pin, collectedCount, totalDossiers),
  }));

  nodes.push(
    {
      id: 'cat-appu',
      ax: CATS_WORLD_POS[0] - 0.2,
      az: CATS_WORLD_POS[2],
      wx: -17.75,
      wz: -3.15,
      buildPopup: () =>
        buildCatPopup('appu', [
          CATS_WORLD_POS[0] - 0.2,
          CATS_WORLD_POS[1],
          CATS_WORLD_POS[2],
        ]),
    },
    {
      id: 'cat-kingini',
      ax: CATS_WORLD_POS[0] + 0.25,
      az: CATS_WORLD_POS[2],
      wx: -17.55,
      wz: -3.4,
      buildPopup: () =>
        buildCatPopup('kingini', [
          CATS_WORLD_POS[0] + 0.25,
          CATS_WORLD_POS[1],
          CATS_WORLD_POS[2],
        ]),
    }
  );

  return nodes;
}

export function getInteriorSpotNodes(): SpotNode[] {
  return INTERIOR_PINS.map((pin) => ({
    id: pin.id,
    ax: pin.position[0],
    az: pin.position[2],
    wx: pin.walkStop[0],
    wz: pin.walkStop[1],
    interiorPin: pin,
    buildPopup: () => buildStationPopup(pin),
  }));
}

function distanceSqToSpot(px: number, pz: number, spot: SpotNode): number {
  const dx1 = px - spot.wx;
  const dz1 = pz - spot.wz;
  const d1 = dx1 * dx1 + dz1 * dz1;

  const dx2 = px - spot.ax;
  const dz2 = pz - spot.az;
  const d2 = dx2 * dx2 + dz2 * dz2;

  return d1 < d2 ? d1 : d2;
}

type ProximityEvaluation =
  | { type: 'open'; spot: SpotNode; distSq: number }
  | { type: 'dismiss'; clearDismissed: boolean }
  | { type: 'clear-dismissed' }
  | { type: 'noop' };

export function evaluateSpotProximity(params: {
  px: number;
  pz: number;
  spots: SpotNode[];
  activePopupId: string | null;
  dismissedPopupId: string | null;
  enterRSq: number;
  exitRSq: number;
}): ProximityEvaluation {
  const { px, pz, spots, activePopupId, dismissedPopupId, enterRSq, exitRSq } = params;

  let dismissedLeftExit = false;
  if (dismissedPopupId) {
    const dismissedSpot = spots.find((s) => s.id === dismissedPopupId);
    if (!dismissedSpot || distanceSqToSpot(px, pz, dismissedSpot) > exitRSq) {
      dismissedLeftExit = true;
    }
  }

  let nearest: SpotNode | null = null;
  let nearestDistSq = enterRSq;
  for (const spot of spots) {
    const dSq = distanceSqToSpot(px, pz, spot);
    if (dSq <= nearestDistSq) {
      nearestDistSq = dSq;
      nearest = spot;
    }
  }

  if (activePopupId) {
    const activeSpot = spots.find((s) => s.id === activePopupId);
    if (!activeSpot) {
      return { type: 'dismiss', clearDismissed: dismissedLeftExit };
    }
    const activeDistSq = distanceSqToSpot(px, pz, activeSpot);
    if (activeDistSq > exitRSq) {
      return { type: 'dismiss', clearDismissed: dismissedLeftExit };
    }
    if (
      nearest &&
      nearest.id !== activePopupId &&
      nearest.id !== dismissedPopupId &&
      Math.sqrt(nearestDistSq) + 0.15 < Math.sqrt(activeDistSq)
    ) {
      return { type: 'open', spot: nearest, distSq: nearestDistSq };
    }
    return dismissedLeftExit ? { type: 'clear-dismissed' } : { type: 'noop' };
  }

  if (nearest && nearest.id !== dismissedPopupId) {
    return { type: 'open', spot: nearest, distSq: nearestDistSq };
  }

  return dismissedLeftExit ? { type: 'clear-dismissed' } : { type: 'noop' };
}

export function resolveProximityTitle(params: {
  px: number;
  pz: number;
  spots: SpotNode[];
  currentTitleId: string | null;
  enterRSq: number;
  exitRSq: number;
}): string | null {
  const { px, pz, spots, currentTitleId, enterRSq, exitRSq } = params;

  let nearest: SpotNode | null = null;
  let nearestDistSq = enterRSq;
  for (const spot of spots) {
    const dSq = distanceSqToSpot(px, pz, spot);
    if (dSq <= nearestDistSq) {
      nearestDistSq = dSq;
      nearest = spot;
    }
  }

  if (currentTitleId) {
    const activeSpot = spots.find((s) => s.id === currentTitleId);
    if (activeSpot) {
      const activeDistSq = distanceSqToSpot(px, pz, activeSpot);
      if (activeDistSq <= exitRSq) {
        if (
          nearest &&
          nearest.id !== currentTitleId &&
          Math.sqrt(nearestDistSq) + 0.15 < Math.sqrt(activeDistSq)
        ) {
          return nearest.id;
        }
        return currentTitleId;
      }
    }
  }

  return nearest ? nearest.id : null;
}
