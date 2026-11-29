import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

interface Props {
  title: string;
  image?: string;
  imageClassName?: string;
  imageSrcSet?: string;
  summary?: string;
  back?: 'writeups';
  children?: ReactNode;
}

export function ArchiveCover({ title, image, imageClassName, imageSrcSet, summary, back, children }: Props) {
  return (
    <header className="archive-cover" key={title}>
      {image && <img key={image} className={imageClassName ? `archive-plate ${imageClassName}` : 'archive-plate'}
        src={image} srcSet={imageSrcSet} sizes={imageSrcSet ? '(max-width: 40rem) 90vw, 67vw' : undefined}
        alt="" decoding="async" />}
      <div className="portfolio-wrap">
        <Link className="archive-back" to={back ? '/writeups' : '/'}><ArrowLeft size={15} aria-hidden="true" />{back ? 'All writeups' : 'Portfolio'}</Link>
        <h1>{title}</h1>
        {summary && <p>{summary}</p>}
        {children}
      </div>
    </header>
  );
}
