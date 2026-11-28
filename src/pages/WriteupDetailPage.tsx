import React, { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { XmlReaderTrace } from '../components/XmlReaderTrace';
import { DownloaderTrace } from '../components/DownloaderTrace';
import { WriteupSectionIndex } from '../components/WriteupSectionIndex';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { initialWriteups } from '../data/portfolioData';
import { ArrowRight, Share2, Check } from 'lucide-react';
import { ArchiveCover } from '../components/ArchiveCover';
import { writeupsCover } from '../data/archiveArtwork';

export const WriteupDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const writeup = initialWriteups.find(item => item.slug === slug);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'manual'>('idle');

  const article = useRef<HTMLElement>(null);

  useEffect(() => {
    if (copyState !== 'copied') return;
    const timer = window.setTimeout(() => setCopyState('idle'), 2000);
    return () => window.clearTimeout(timer);
  }, [copyState]);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopyState('copied');
    } catch {
      setCopyState('manual');
    }
  };

  if (!writeup) {
    return <main className="archive-index"><ArchiveCover title="Writeup not found" {...writeupsCover} back="writeups" /></main>;
  }

  const kind = writeup.tags.includes('CVE') ? 'Public vulnerability disclosure' : 'Engineering field notes';
  return (
    <main ref={article} className="dossier-page">
      <ArchiveCover title={writeup.title} summary={writeup.summary} {...writeupsCover} back="writeups">
        <div className="dossier-byline"><span>Mohammad Favas S</span><time>{writeup.date}</time>
          <span>{writeup.readingTime} min read</span><span>{kind}</span></div>
      </ArchiveCover>
      <div className="portfolio-wrap dossier-layout">
        <aside className="dossier-tools">
          <ul className="catalog-tags" aria-label="Topics">{writeup.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
          <button onClick={handleShare}>{copyState === 'copied' ? <Check size={15} /> : <Share2 size={15} />}
            <span aria-live="polite">{copyState === 'copied' ? 'Link copied' : 'Copy writeup link'}</span></button>
          {copyState === 'manual' && <label>Copy this link manually<input readOnly value={window.location.href} autoFocus onFocus={event => event.target.select()} /></label>}
        </aside>
        <WriteupSectionIndex key={slug} article={article} />
        <article className="dossier-text">
          {writeup.slug === 'cve-2026-12261' && <DownloaderTrace />}
          {writeup.slug === 'cve-2026-81723' && <XmlReaderTrace />}
          <MarkdownRenderer content={writeup.body} />
          <Link className="portfolio-inline" to="/writeups">All writeups <ArrowRight size={16} /></Link>
        </article>
      </div>
    </main>
  );
};
