import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArchivePlates } from './ArchivePlates';
import { motion, useScroll } from 'framer-motion';
import { Download, ArrowUpRight, Menu, X } from 'lucide-react';

const links = [
  { to: '/#cve-research', label: 'Research', image: '/assets/ui/phase-poc-small.webp' },
  { to: '/projects', label: 'Projects', image: '/assets/ui/thumb-threat-intel.webp' },
  { to: '/writeups', label: 'Writeups', image: '/assets/ui/writeups-archive-small.webp' },
  { to: '/lab', label: 'Research Lab', image: '/assets/ui/lab-threat-core.webp' },
];

const covers = links.map(link => link.image);

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [preview, setPreview] = useState(0);
  const nav = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const { pathname, hash } = useLocation();
  const { scrollYProgress } = useScroll();
  useEffect(() => { setMenuOpen(false); }, [pathname, hash]);

  useEffect(() => {
    if (!menuOpen) return;
    const entry = nav.current?.querySelector<HTMLElement>('[aria-current]') ?? nav.current?.querySelector<HTMLElement>('a');
    entry?.focus({ preventScroll: true });
    const desktop = matchMedia('(min-width:52.01rem)');
    function resize() { if (desktop.matches) setMenuOpen(false); }
    desktop.addEventListener('change', resize);
    return () => desktop.removeEventListener('change', resize);
  }, [menuOpen]);

  return (
    <header className="portfolio-header" data-home={pathname === '/'} onBlur={event => {
      if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false);
    }} onKeyDown={event => {
      if (event.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
        toggle.current?.focus();
      }
    }}>
      <div className="portfolio-wrap portfolio-nav-bar">
        <Link className="portfolio-wordmark" to="/" aria-label="Mohammad Favas S, home" onClick={() => {
          setMenuOpen(false);
          if (pathname === '/') window.scrollTo({ top: 0, behavior: 'instant' });
        }}><img src="/assets/ui/logo.webp" alt="" width="38" height="38" />Favas<span aria-hidden="true">.</span></Link>
        <nav ref={nav} aria-label="Main" id="portfolio-main-nav" className="portfolio-nav" data-open={menuOpen}>
          {menuOpen && <ArchivePlates images={covers} active={preview} />}
          {links.map((link, index) => link.to.startsWith('/#') ? (
            <Link key={link.to} to={link.to} onFocus={() => setPreview(index)} onPointerEnter={() => setPreview(index)} aria-current={pathname === '/' && hash === '#cve-research' ? 'location' : undefined} onClick={() => setMenuOpen(false)}>{link.label}</Link>
          ) : (
            <NavLink key={link.to} to={link.to} onFocus={() => setPreview(index)} onPointerEnter={() => setPreview(index)} onClick={() => setMenuOpen(false)}>{link.label}</NavLink>
          ))}
        </nav>
        <div className="portfolio-nav-actions">
          <a href="/Mohammad-Favas-S-Resume.pdf" download><Download size={14} aria-hidden="true" />Résumé</a>
          <Link to="/#contact" onClick={() => setMenuOpen(false)}>Contact<ArrowUpRight size={14} aria-hidden="true" /></Link>
          <button ref={toggle} type="button" onClick={() => {
            const index = links.findIndex(link => link.to === pathname + hash || (link.to !== '/#cve-research' && pathname.startsWith(link.to)));
            setPreview(Math.max(0,index));
            setMenuOpen(!menuOpen);
          }} aria-expanded={menuOpen}
            aria-controls="portfolio-main-nav" aria-label="Toggle menu" className="portfolio-menu">
            {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>
      <motion.div className="reading-track" aria-hidden="true" style={{ scaleX: scrollYProgress }} />
      {menuOpen && <div className="menu-shade" aria-hidden="true" onPointerDown={() => {
        setMenuOpen(false);
        toggle.current?.focus();
      }} />}
    </header>
  );
}
