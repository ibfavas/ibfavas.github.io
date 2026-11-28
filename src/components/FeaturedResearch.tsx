import { useRef, type CSSProperties } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { initialCves } from '../data/portfolioData';
import { useInView } from 'framer-motion';

export function FeaturedResearch() {
  const ref = useRef<HTMLElement>(null);
  const entered = useInView(ref, { once: true, amount: 'some' });
  return (
    <section ref={ref} id="cve-research" className="casebook research-strip" data-entered={entered} aria-labelledby="featured-research">
      <div className="portfolio-wrap">
        <div className="portfolio-heading">
          <h2 id="featured-research">Featured research</h2>
          <Link className="portfolio-inline" to="/writeups">All writeups <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
        <div className="casebook-spread">
          {initialCves.map(cve => {
            const ownership = cve.id === 'cve-1';
            return (
              <article key={cve.id} className="casebook-entry" data-study={ownership ? 'ownership' : 'xml'}>
                <div className="casebook-plate" aria-hidden="true">
                  <div className="research-plane">
                    {Array.from({length: ownership ? 2 : 4}, (_, i) => (
                      <i className="research-sheet" key={i} style={{'--i': i} as CSSProperties} />
                    ))}
                  </div>
                </div>
                <div className="casebook-case">
                  <Link to={'/writeups/' + cve.cveId.toLowerCase()}>{cve.cveId}</Link>
                  <h3><Link to={'/writeups/' + cve.cveId.toLowerCase()}>{ownership ? 'When one package could rewrite another' : 'Why an XML reader kept reading the same bytes'}</Link></h3>
                </div>
                <p>{cve.summary}</p>
                <details>
                  <summary>Affected versions and fix</summary>
                  <dl>{[['Affected', cve.affected], ['Weakness', cve.weakness], ['Severity', cve.rating], ['Upstream', cve.status]].map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
                </details>
                <div className="casebook-links">
                  <a href={cve.prLink} target="_blank" rel="noopener noreferrer">{cve.contribution} <ArrowUpRight size={15} aria-hidden="true" /></a>
                  <a href={cve.advisoryLink} target="_blank" rel="noopener noreferrer">NVD record <ArrowUpRight size={15} aria-hidden="true" /></a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
