import { useState } from 'react';
import { Link } from 'react-router-dom';
import { initialWriteups as writeups } from '../data/portfolioData';
import { Search, ArrowRight } from 'lucide-react';
import { ArchiveCover } from '../components/ArchiveCover';
import { writeupsCover } from '../data/archiveArtwork';

const allTags = Array.from(new Set(writeups.flatMap(item => item.tags)));

export function WriteupsPage() {
  const [query, setQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const keyword = query.trim().toLowerCase();
  const filtered = writeups.filter(item => (!selectedTag || item.tags.includes(selectedTag)) &&
    (!keyword || [item.title, item.summary, item.body].some(text => text.toLowerCase().includes(keyword))));

  return (
    <main className="archive-index">
      <ArchiveCover title="Technical writeups" {...writeupsCover}
        summary="My NLTK disclosures and upstream patches, alongside field notes from my Linux hardening and detection engineering labs." />
      <div className="portfolio-wrap">
        <div className="catalog-controls">
          <label className="catalog-search"><Search size={18} aria-hidden="true" /><input type="search"
            aria-label="Filter writeups by keyword or CVE" placeholder="Search by keyword or CVE" value={query} onChange={event => setQuery(event.target.value)} /></label>
          <div className="catalog-picker"><label htmlFor="choose-topic">Topic</label>
            <select id="choose-topic" value={selectedTag ?? ''} onChange={event => setSelectedTag(event.target.value || null)}>
              <option value="">All writeups ({writeups.length})</option>
              {allTags.map(tag => <option key={tag} value={tag}>{tag}</option>)}
            </select>
          </div>
          <div className="catalog-filters" role="group" aria-label="Filter writeups by tag">
            <button aria-pressed={selectedTag === null} onClick={() => setSelectedTag(null)}>All ({writeups.length})</button>
            {allTags.map(tag => <button key={tag} aria-pressed={selectedTag === tag} onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}>{tag}</button>)}
          </div>
        </div>
        {filtered.map(item => (
          <article className="catalog-entry" key={item.id}>
            <p className="catalog-meta"><time>{item.date}</time><span>{item.readingTime} min read</span></p>
            <div><h2><Link to={'/writeups/' + item.slug}>{item.title}</Link></h2><p>{item.summary}</p>
              <ul className="catalog-tags" aria-label="Topics">{item.tags.map(tag => <li key={tag}>{tag}</li>)}</ul></div>
            <Link to={'/writeups/' + item.slug} className="catalog-open" aria-label={'Read ' + item.title}><ArrowRight size={22} /></Link>
          </article>
        ))}
        {!filtered.length && <p className="catalog-empty" role="status">No writeups match your search.</p>}
      </div>
    </main>
  );
}
