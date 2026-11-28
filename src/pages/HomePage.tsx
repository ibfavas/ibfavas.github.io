import { ObservatoryBackdrop } from '../components/ObservatoryBackdrop';
import { ArchivePlates } from '../components/ArchivePlates';
import { useState } from 'react';
import { ResearchFolio } from '../components/ResearchFolio';
import { ArrowDown, ArrowRight, Download } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CredentialGallery } from '../components/CredentialGallery';
import { SentinelPortrait } from '../components/SentinelPortrait';
import { ClickRipple } from '../components/ClickRipple';
import { ContactChannels } from '../components/ContactChannels';
import { FeaturedResearch } from '../components/FeaturedResearch';
import { ProjectWorkbench } from '../components/ProjectWorkbench';
import { initialProfile, initialWriteups } from '../data/portfolioData';

const { location } = initialProfile;
const labImages = ['/assets/ui/lab-ownership.webp', '/assets/ui/lab-threat-core.webp'] as const;
const dossierCount = initialWriteups.filter(article => article.published).length;

export function HomePage() {
  const [labPreview, setLabPreview] = useState(0);
  return (
    <main className="portfolio-home">
      <section id="hero" className="observatory" aria-labelledby="portfolio-name">
        <ObservatoryBackdrop />
        <div className="portfolio-wrap portfolio-hero">
          <div className="portfolio-hero-copy">
            <SentinelPortrait />
            <h1 id="portfolio-name"><span>Mohammad</span> Favas S</h1>
            <p><span className="portfolio-role">Security research, SOC &amp; VAPT</span>
              <span className="portfolio-summary">I reported two vulnerabilities in Python’s NLTK library and helped fix both upstream. I also test web applications and APIs, write tools for JavaScript review, and build Wazuh detection and Linux hardening labs.</span></p>
            <div className="portfolio-actions">
              <a className="portfolio-action portfolio-action-primary" href="/Mohammad-Favas-S-Resume.pdf" download><Download aria-hidden="true" size={17} /> Download résumé</a>
              <a className="portfolio-action portfolio-action-text" href="#cve-research">Explore research <ArrowDown aria-hidden="true" size={17} /></a>
            </div>
          </div>
          <ResearchFolio />
        </div>
      </section>
      <nav className="portfolio-wrap observatory-register" aria-label="Portfolio highlights">
          <Link to="/writeups"><strong>{dossierCount} writeups</strong><span>NLTK disclosures and engineering notes</span></Link>
          <Link to="/writeups/linux-hardening"><strong>26% to 83%</strong><span>Wazuh assessment, Arch Linux lab</span></Link>
          <Link to="/lab#credentials"><strong>Certified SOC Analyst</strong><span>EC-Council credential</span></Link>
      </nav>

      <FeaturedResearch />
      <ProjectWorkbench />

      <section className="lab-invitation" aria-labelledby="visit-lab">
        <div className="portfolio-wrap lab-invitation-inner">
          <div>
            <h2 id="visit-lab">Research Lab</h2>
            <p className="lab-motto">Move like an adversary.<br />Defend like an architect.</p>
          </div>
          <ArchivePlates images={labImages} active={labPreview} />
          <div className="lab-contents">
            <p>Follow my NLTK case notes in the War Room, compare the fixes, or inspect a scenario inside the 3D Threat Core.</p>
            <div><Link onPointerEnter={() => setLabPreview(0)} onFocus={() => setLabPreview(0)} to="/lab#war-room">Open War Room <ArrowRight aria-hidden="true" size={16} /></Link>
              <Link onPointerEnter={() => setLabPreview(1)} onFocus={() => setLabPreview(1)} to="/lab">Browse lab chapters <ArrowRight aria-hidden="true" size={16} /></Link></div>
          </div>
        </div>
      </section>

      <div className="portfolio-wrap portfolio-section portfolio-record">
        <section id="credentials" aria-labelledby="portfolio-credentials">
          <h2 id="portfolio-credentials">Credentials &amp; coursework</h2>
          <CredentialGallery compact />
          <Link className="portfolio-inline" to="/lab#credentials">View experience timeline <ArrowRight aria-hidden="true" size={17} /></Link>
        </section>
        <section id="contact" aria-labelledby="portfolio-contact">
          <h2 id="portfolio-contact">Contact</h2>
          <p>I’m based in {location}. For freelance assessments or a security role, you can reach me by email.</p>
          <ContactChannels />
        </section>
      </div>
      <ClickRipple />
    </main>
  );
}
