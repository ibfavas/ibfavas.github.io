function illustratedCover(name: string) {
  const base = `/assets/ui/${name}`;
  return {
    image: `${base}.webp`,
    imageSrcSet: `${base}-small.webp 800w, ${base}.webp 1600w`,
    imageClassName: 'illustrated-archive-plate',
  };
}

export const writeupsCover = illustratedCover('writeups-archive');
export const researchLabCover = illustratedCover('research-lab');
export const projectsCover = illustratedCover('projects-keystone');

export const writeupCovers = new Map([
  'cve-2026-12261',
  'cve-2026-81723',
  'linux-hardening',
  'threat-intel-pipeline',
  'peelr',
  'siteguard',
  'netpulse',
].map(slug => [slug, illustratedCover(`writeup-${slug}`)]));
