import { useState } from 'react';
import { initialProjects as projects } from '../data/portfolioData';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ArchiveCover } from '../components/ArchiveCover';

const categories = Array.from(new Set(projects.map(project => project.category)));

export function ProjectsPage() {
  const [category, setCategory] = useState('all');
  const filtered = projects.filter(project => category === 'all' || project.category === category);
  return (
    <main className="archive-index">
      <ArchiveCover title="Engineering projects" image="/assets/ui/projects-pyramid.webp"
        imageClassName="projects-pyramid-plate"
        summary="Threat intelligence pipelines, Linux hardening labs, Go tools for JavaScript review and network diagnostics, and a local forensics CTF." />
      <div className="portfolio-wrap">
        <div className="catalog-filters" role="group" aria-label="Filter projects by discipline">
          {['all', ...categories].map(cat => <button key={cat} aria-pressed={category === cat} onClick={() => setCategory(cat)}>
            {cat === 'all' ? 'All projects (' + projects.length + ')' : cat}
          </button>)}
        </div>
        {filtered.map(project => (
          <article className="catalog-project" key={project.id}>
            {project.image && <img src={project.image} alt="" loading="lazy" width="640" height="360" />}
            <div>
              <p className="catalog-meta">{project.category}</p>
              <h2>{project.title}</h2>
              <p>{project.subtitle}</p>
              <p>{project.description}</p>
              <ul className="catalog-tags" aria-label="Technology">{project.techStack.map(tag => <li key={tag}>{tag}</li>)}</ul>
              <div className="catalog-links">
                {project.writeupSlug && <Link to={'/writeups/' + project.writeupSlug}>Read writeup <ArrowRight size={15} /></Link>}
                <a href={project.link} target="_blank" rel="noopener noreferrer">Source code <ArrowUpRight size={15} /></a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
