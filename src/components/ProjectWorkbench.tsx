import { useState } from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion } from '../lib/useReducedMotion';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { initialProjects } from '../data/portfolioData';

const projects = initialProjects.filter(project => project.published);
const indexTitles: Record<string, string> = {
  'threat-intel-pipeline': 'Threat Intel Pipeline',
  'linux-hardening': 'Linux Hardening',
};
export function ProjectWorkbench() {
  const reduced = useReducedMotion();
  const [selected, setSelected] = useState(projects[0]);
  return (
    <section id="systems" className="portfolio-wrap workbench" aria-labelledby="selected-projects">
      <div className="portfolio-heading">
        <h2 id="selected-projects">Engineering projects</h2>
        <Link className="portfolio-inline" to="/projects">Browse by discipline <ArrowRight size={17} aria-hidden="true" /></Link>
      </div>
      <div className="workbench-layout">
        <div className="workbench-index" role="group" aria-label="Select a project">
          {projects.map(project => <button type="button" key={project.id} aria-pressed={selected.id === project.id}
            aria-controls="project-open" onClick={() => setSelected(project)}>
            {selected.id === project.id && <motion.span aria-hidden="true" className="project-marker" layoutId="workbench-marker"
              transition={{ duration: reduced ? 0 : .28 }} />}
            {project.image && <img src={project.image} width="64" height="40" loading="lazy" alt="" />}
            <span>{indexTitles[project.writeupSlug ?? ''] ?? project.title}</span>
            <ArrowRight size={16} aria-hidden="true" />
          </button>)}
        </div>
        <article id="project-open" className="workbench-open" key={selected.id} aria-labelledby="open-project-title">
          <div className="workbench-cover">
            {selected.image && <img src={selected.image} alt="" loading="lazy" decoding="async" />}
            <div><p>{selected.category}</p><h3 id="open-project-title">{selected.title}</h3></div>
          </div>
          <div className="workbench-notes">
            <p className="workbench-subtitle">{selected.subtitle}</p>
            <p>{selected.description}</p>
            <ul aria-label="Technology stack">{selected.techStack.map(item => <li key={item}>{item}</li>)}</ul>
            <div className="workbench-links">
              {selected.writeupSlug && <Link to={'/writeups/' + selected.writeupSlug}>Read writeup <ArrowRight size={16} aria-hidden="true" /></Link>}
              <a href={selected.link} target="_blank" rel="noopener noreferrer">GitHub repository <ArrowUpRight size={16} aria-hidden="true" /></a>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
