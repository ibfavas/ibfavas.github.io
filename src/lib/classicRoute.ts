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
