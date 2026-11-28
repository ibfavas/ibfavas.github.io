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
