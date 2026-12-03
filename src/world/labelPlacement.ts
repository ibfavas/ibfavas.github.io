import * as THREE from 'three';

export interface LabelEntry {
  key: string;
  btn: HTMLButtonElement;
  dist: number;
  sx: number;
  sy: number;
  w: number;
  h: number;
  isPriority: boolean;
}

interface LabelPlacementResult {
  btn: HTMLButtonElement;
  dist: number;
  visible: boolean;
  tx: number;
  ty: number;
  rank: number;
}

export function projectPinLabelEntry(
  key: string,
  btn: HTMLButtonElement,
  worldPos: THREE.Vector3,
  camera: THREE.Camera,
  viewportWidth: number,
  viewportHeight: number,
  sizeCache: Map<string, { w: number; h: number }>,
  defaultHeight: number,
  isPriority: boolean
): LabelEntry | null {
  const dist = camera.position.distanceTo(worldPos);
  worldPos.project(camera);
  if (worldPos.z > 1) return null;
  let dims = sizeCache.get(key);
  if (!dims) {
    dims = { w: btn.offsetWidth || 120, h: btn.offsetHeight || defaultHeight };
    sizeCache.set(key, dims);
  }
  return {
    key,
    btn,
    dist,
    sx: (worldPos.x * 0.5 + 0.5) * viewportWidth,
    sy: (-worldPos.y * 0.5 + 0.5) * viewportHeight,
    w: dims.w,
    h: dims.h,
    isPriority,
  };
}

// Clamp 3D pin labels inside HUD-safe margins and shift vertical overlaps.
export function resolvePinLabelLayout(
  rawEntries: LabelEntry[],
  viewportWidth: number,
  viewportHeight: number,
  pad = 6
): LabelPlacementResult[] {
  const entries = [...rawEntries].sort(
    (a, b) => a.dist - b.dist || a.key.localeCompare(b.key)
  );

  const marginX = 12;
  const safeTop = Math.min(62, Math.max(12, Math.round(viewportHeight * 0.13)));
  const safeBottom = Math.min(62, Math.max(12, Math.round(viewportHeight * 0.13)));

  const placed: Array<{ left: number; right: number; top: number; bottom: number }> = [];

  return entries.map((item, rank) => {
    const offscreen =
      item.sx < -item.w * 0.75 ||
      item.sx > viewportWidth + item.w * 0.75 ||
      item.sy < -item.h * 0.75 ||
      item.sy > viewportHeight + item.h * 0.75;

    if (offscreen) {
      return { btn: item.btn, dist: item.dist, visible: false, tx: 0, ty: 0, rank };
    }

    const minCx = item.w * 0.5 + marginX;
    const maxCx = Math.max(minCx, viewportWidth - item.w * 0.5 - marginX);
    const minCy = item.h * 0.5 + safeTop;
    const maxCy = Math.max(minCy, viewportHeight - item.h * 0.5 - safeBottom);

    const cx = Math.min(maxCx, Math.max(minCx, item.sx));
    const baseCy = Math.min(maxCy, Math.max(minCy, item.sy));

    const stepH = item.h + 10;
    const candidateShifts = [0, -stepH, stepH, -stepH * 2, stepH * 2, -stepH * 3, stepH * 3];

    let chosenCy = baseCy;
    let chosenRect = {
      left: cx - item.w * 0.5 - pad,
      right: cx + item.w * 0.5 + pad,
      top: baseCy - item.h * 0.5 - pad,
      bottom: baseCy + item.h * 0.5 + pad,
    };

    for (let i = 0; i < candidateShifts.length; i++) {
      const cy = Math.min(maxCy, Math.max(minCy, baseCy + candidateShifts[i]));
      const rect = {
        left: cx - item.w * 0.5 - pad,
        right: cx + item.w * 0.5 + pad,
        top: cy - item.h * 0.5 - pad,
        bottom: cy + item.h * 0.5 + pad,
      };
      const overlaps = placed.some(
        (p) =>
          rect.left < p.right &&
          rect.right > p.left &&
          rect.top < p.bottom &&
          rect.bottom > p.top
      );
      if (!overlaps) {
        chosenCy = cy;
        chosenRect = rect;
        break;
      }
      if (i === candidateShifts.length - 1) {
        chosenCy = cy;
        chosenRect = rect;
      }
    }

    placed.push(chosenRect);

    return {
      btn: item.btn,
      dist: item.dist,
      visible: true,
      tx: Math.round(cx - item.sx),
      ty: Math.round(chosenCy - item.sy),
      rank,
    };
  });
}
