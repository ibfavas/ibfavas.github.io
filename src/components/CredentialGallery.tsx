import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { initialCertifications } from '../data/portfolioData';
import type { Certification } from '../types/portfolio';
import { CredentialWall } from './CredentialWall';

const documents = initialCertifications.filter((cert): cert is Certification & { image: string } => Boolean(cert.image));
const previews = documents.map(cert => cert.image.replace('.png', '-thumb.webp'));

export function CredentialGallery({ compact = false }: { compact?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState(0);
  const [documentOpen, setDocumentOpen] = useState(false);
  const cert = documents[active];

  useEffect(() => {
    const element = dialog.current;
    if (!documentOpen || !element) return;
    const opener = document.activeElement;
    const overflow = document.body.style.overflow;
    element.showModal();
    document.body.style.overflow = 'hidden';
    window.__lenis?.stop();
    return () => {
      element.close();
      document.body.style.overflow = overflow;
      window.__lenis?.start();
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, [documentOpen]);

  return <div className={compact ? 'credential-list' : 'credential-exhibit'}>
    {compact ? documents.map((item, index) => (
      <button className="credential-line" type="button" key={item.id} aria-haspopup="dialog"
        onClick={() => { setActive(index); setDocumentOpen(true); }}>
        <img src={previews[index]} width="64" height="48" alt="" loading="lazy" />
        <span><strong>{item.title}</strong><small>{item.issuer} <span aria-hidden="true">/</span> {item.date}</small></span>
        <ArrowUpRight size={16} aria-hidden="true" />
      </button>
    )) : <>
      <CredentialWall documents={documents} previews={previews} active={active} onSelect={setActive} />
      <div className="wall-issuers" role="group" aria-label="Select a credential">
        {documents.map((item, index) =>
          <button type="button" key={item.id} aria-pressed={index === active}
            aria-label={item.title + ', ' + item.issuer} onClick={() => setActive(index)}>
            {item.issuer}
          </button>)}
      </div>
      <div className="wall-caption">
        <div aria-live="polite" aria-atomic="true">
          <h4>{cert.title}</h4>
          <p>{cert.date} · {cert.evidence}</p>
        </div>
        <button type="button" aria-haspopup="dialog" aria-label={'Open ' + cert.title}
          onClick={() => setDocumentOpen(true)}>Open original <ArrowUpRight size={15} aria-hidden="true" /></button>
      </div>
    </>}
    {documentOpen && <dialog ref={dialog} className="credential-dialog" aria-label={cert.title}
      onCancel={() => setDocumentOpen(false)} onClick={e => { if (e.target === e.currentTarget) setDocumentOpen(false); }}>
      <div className="credential-lightbox">
        <header><span>{cert.issuer}</span><button type="button" autoFocus onClick={() => setDocumentOpen(false)} aria-label="Close document"><X size={20} /></button></header>
        <img src={cert.image} alt={cert.title} />
        <footer><strong>{cert.title}</strong><span>{cert.date} · {cert.evidence}</span></footer>
      </div>
    </dialog>}
  </div>;
}
