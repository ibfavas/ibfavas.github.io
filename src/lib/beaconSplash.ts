export type BeaconMilestone =
  | 'bundle'
  | 'canvas'
  | 'core'
  | 'assets'
  | 'first-frame'
  | 'interactive'
  | 'classic-ready';

interface NwBeaconApi {
  advance: (stage: string, pct: number) => void;
  complete: () => void;
  setFallbackHandler: (fn: (() => void) | null) => void;
  isDone: () => boolean;
}

declare global {
  interface Window {
    __nwBeacon?: NwBeaconApi;
  }
}

export function advanceBeaconSplash(stage: BeaconMilestone, pct: number): void {
  if (typeof window === 'undefined') return;
  window.__nwBeacon?.advance(stage, pct);
}

export function completeBeaconSplash(): void {
  if (typeof window === 'undefined') return;
  window.__nwBeacon?.complete();
}

export function registerBeaconFallbackHandler(handler: (() => void) | null): void {
  if (typeof window === 'undefined') return;
  window.__nwBeacon?.setFallbackHandler(handler);
}
