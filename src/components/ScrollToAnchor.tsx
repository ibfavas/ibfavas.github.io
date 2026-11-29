import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

export const ScrollToAnchor: React.FC = () => {
  const location = useLocation();
  const lastPathname = useRef(location.pathname);

  useEffect(() => {
    if (location.pathname.replace(/\/$/, '') === '/lab') {
      window.scrollTo({ top: 0, behavior: 'instant' });
    } else if (location.hash) {
      const target = document.getElementById(location.hash.slice(1));
      // Article headings use native fragment navigation and their own sticky inset.
      if (target && !target.matches('.markdown-body h2')) {
        const headerHeight = document.querySelector('.portfolio-header')?.getBoundingClientRect().height ?? 0;
        const top = window.scrollY + target.getBoundingClientRect().top - headerHeight;
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top, behavior: reduced ? 'instant' : 'smooth' });
      }
    } else {
      if (lastPathname.current !== location.pathname) {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    }

    lastPathname.current = location.pathname;
  }, [location.pathname, location.hash]);

  return null;
};
