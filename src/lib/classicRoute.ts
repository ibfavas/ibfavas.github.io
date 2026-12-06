export const VIEW_MODE_STORAGE_KEY = 'nightwatch.viewMode.v1';

/**
 * Returns true when the current URL explicitly requests the static Classic Dawn view.
 * Standard Night Watch panel hashes (#about, #cve-..., #projects, etc.) return false
 * so their existing drawer/overlay behavior stays unchanged.
 */
export function isClassicDeepLink(
  search = typeof window !== 'undefined' ? window.location.search : '',
  hash = typeof window !== 'undefined' ? window.location.hash : ''
): boolean {
  const params = new URLSearchParams(search);
  const viewParam = params.get('view')?.toLowerCase();
  const classicParam = params.get('classic')?.toLowerCase();
  if (
    viewParam === 'classic' ||
    viewParam === 'read' ||
    viewParam === 'dawn' ||
    classicParam === '1' ||
    classicParam === 'true'
  ) {
    return true;
  }
  const cleanHash = hash.replace(/^#/, '').trim().toLowerCase();
  return cleanHash === 'classic' || cleanHash === 'classic-archive' || cleanHash === 'dawn';
}

export function isWorldDeepLink(
  search = typeof window !== 'undefined' ? window.location.search : ''
): boolean {
  const params = new URLSearchParams(search);
  const viewParam = params.get('view')?.toLowerCase();
  const worldParam = params.get('world')?.toLowerCase();
  return viewParam === '3d' || worldParam === '1' || worldParam === 'true';
}

export function loadInitialClassicView(webglSupported: boolean): boolean {
  if (!webglSupported) return true;
  if (isClassicDeepLink()) return true;
  if (isWorldDeepLink()) return false;
  try {
    return window.localStorage.getItem(VIEW_MODE_STORAGE_KEY) !== '3d';
  } catch {
    return true;
  }
}

export function saveViewModePreference(classicView: boolean): void {
  try {
    window.localStorage.setItem(VIEW_MODE_STORAGE_KEY, classicView ? 'read' : '3d');
  } catch {
  }
}
