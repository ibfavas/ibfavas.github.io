import type { CSSProperties } from 'react';

export function ArchivePlates({ images, active }: { images: readonly string[]; active: number }) {
  return (
    <div className="archive-plates" aria-hidden="true">
      {images.map((src, index) => {
        const depth = (index - active + images.length) % images.length;
        return (
          <img key={src} src={src} className="archive-print" data-front={depth === 0}
            style={{ '--depth': depth, zIndex: images.length - depth } as CSSProperties}
            width="640" height="360" alt="" loading="lazy" decoding="async" />
        );
      })}
    </div>
  );
}
