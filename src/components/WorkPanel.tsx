import React, { memo, useEffect, useRef, useState } from 'react';
import {
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  Code2,
  Copy,
  ExternalLink,
  FileText,
  Globe,
  Mail,
  Shield,
  X,
} from 'lucide-react';
import {
  certifications,
  cves,
  DOSSIER_SLUGS,
  profile,
  projects,
  siteMeta,
  skills,
  targetToHash,
  timeline,
} from '../data/archiveData';
import { writeups, writeupsBySlug } from '../data/writeupsData';
import { writeupsHtmlBySlug } from '../data/writeupsHtml';
import type { DossierSlug, PanelTarget, ProjectSlug } from '../types/nightWatch';
import { CaseSequenceDiagram } from './CaseSequenceDiagram';

const PrerenderedWriteup = memo<{
  html: string;
  scrollRootRef: React.RefObject<HTMLDivElement>;
}>(({ html, scrollRootRef }) => {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    const root = scrollRootRef.current;
    if (!host || typeof IntersectionObserver === 'undefined') return;
    const imgs = host.querySelectorAll('img');
    if (imgs.length === 0) return;

    const queue: HTMLImageElement[] = [];
    let draining = false;
    let cancelled = false;
    const drainNext = () => {
      if (cancelled || draining) return;
      const img = queue.shift();
      if (!img) return;
      draining = true;
      if (img.loading === 'lazy') img.loading = 'eager';
      const finish = () => {
        draining = false;
        if (!cancelled && queue.length > 0) {
          window.setTimeout(drainNext, 16);
        }
      };
      if (typeof img.decode === 'function') {
        img.decode().then(finish, finish);
      } else {
        finish();
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const img = entry.target as HTMLImageElement;
          io.unobserve(img);
          queue.push(img);
        }
        drainNext();
      },
      { root: root ?? null, rootMargin: '320px 0px' }
    );

    imgs.forEach((img) => io.observe(img));
    return () => {
      cancelled = true;
      io.disconnect();
    };
  }, [html, scrollRootRef]);

  return <div ref={hostRef} dangerouslySetInnerHTML={{ __html: html }} />;
});

interface WorkPanelProps {
  target: PanelTarget | null;
  collectedDossiers: DossierSlug[];
  reducedMotion?: boolean;
  dawnEdition?: boolean;
  onClose: () => void;
  onSelectTarget: (target: PanelTarget) => void;
}

function getFileTabLabel(target: PanelTarget): string {
  switch (target.kind) {
    case 'about':
      return 'FILE 01 / ABOUT';
    case 'credentials':
      return 'FILE 04 / CREDENTIALS';
    case 'contact':
      return 'FILE 05 / CONTACT';
    case 'work-directory':
      return `ARCHIVE / ${(target.tab ?? 'cves').toUpperCase()}`;
    case 'cve':
      return `CASE ${target.slug.toUpperCase()}`;
    case 'project':
      return 'FILE 02 / PROJECT';
    case 'writeup':
      return 'FILE 03 / WRITEUP';
  }
}

export const WorkPanel: React.FC<WorkPanelProps> = ({
  target,
  collectedDossiers,
  reducedMotion: _reducedMotion = false,
  dawnEdition = false,
  onClose,
  onSelectTarget,
}) => {
  const [copiedHash, setCopiedHash] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [activeDirectoryTab, setActiveDirectoryTab] = useState<'cves' | 'projects' | 'writeups'>(
    'cves'
  );
  const [expandedCertImage, setExpandedCertImage] = useState<{
    title: string;
    src: string;
  } | null>(null);
  const scrollBodyRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const prevTargetRef = useRef<PanelTarget | null>(null);

  useEffect(() => {
    const wasClosed = prevTargetRef.current === null;
    prevTargetRef.current = target;
    if (target && wasClosed) {
      openerRef.current = document.activeElement as HTMLElement | null;
      window.setTimeout(() => closeBtnRef.current?.focus(), 0);
    } else if (!target && openerRef.current) {
      const toRestore = openerRef.current;
      openerRef.current = null;
      if (toRestore.isConnected) {
        window.setTimeout(() => toRestore.focus(), 0);
      }
    }
  }, [target]);

  useEffect(() => {
    if (target?.kind === 'work-directory' && target.tab) {
      setActiveDirectoryTab(target.tab);
    }
    setCopiedHash(false);
    setExpandedCertImage(null);
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = 'scaleX(0.02)';
    }
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }
  }, [target]);

  useEffect(() => {
    if (target?.kind !== 'writeup') return;
    const scroller = scrollBodyRef.current;
    if (!scroller) return;

    let rafId = 0;
    const updateProgress = () => {
      rafId = 0;
      const bar = progressBarRef.current;
      if (!bar) return;
      const maxScroll = Math.max(1, scroller.scrollHeight - scroller.clientHeight);
      const frac = Math.min(1, Math.max(0.02, scroller.scrollTop / maxScroll));
      bar.style.transform = `scaleX(${frac})`;
    };

    const onScroll = () => {
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      scroller.removeEventListener('scroll', onScroll);
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
    };
  }, [target]);

  useEffect(() => {
    if (!target) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (expandedCertImage) {
          setExpandedCertImage(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [target, expandedCertImage, onClose]);

  if (!target) return null;

  const collectedSet = new Set(collectedDossiers);
  const currentHash = targetToHash(target);
  const fileTab = getFileTabLabel(target);

  const handleCopyDeepLink = async () => {
    if (!currentHash) return;
    const url = `${window.location.origin}/${currentHash}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedHash(true);
      window.setTimeout(() => setCopiedHash(false), 2000);
    } catch {
      setCopiedHash(false);
    }
  };

  let prevTarget: PanelTarget | null = null;
  let nextTarget: PanelTarget | null = null;
  let navPositionLabel = '';

  if (target.kind === 'writeup') {
    const idx = DOSSIER_SLUGS.indexOf(target.slug);
    if (idx !== -1) {
      const prevSlug = DOSSIER_SLUGS[(idx - 1 + DOSSIER_SLUGS.length) % DOSSIER_SLUGS.length];
      const nextSlug = DOSSIER_SLUGS[(idx + 1) % DOSSIER_SLUGS.length];
      prevTarget = { kind: 'writeup', slug: prevSlug };
      nextTarget = { kind: 'writeup', slug: nextSlug };
      navPositionLabel = `${idx + 1}/${DOSSIER_SLUGS.length}`;
    }
  } else if (target.kind === 'cve') {
    const idx = cves.findIndex((c) => c.slug === target.slug);
    if (idx !== -1) {
      prevTarget = { kind: 'cve', slug: cves[(idx - 1 + cves.length) % cves.length].slug };
      nextTarget = { kind: 'cve', slug: cves[(idx + 1) % cves.length].slug };
      navPositionLabel = `${idx + 1}/${cves.length}`;
    }
  } else if (target.kind === 'project') {
    const idx = projects.findIndex((p) => p.slug === target.slug);
    if (idx !== -1) {
      const prevProj: ProjectSlug = projects[(idx - 1 + projects.length) % projects.length].slug;
      const nextProj: ProjectSlug = projects[(idx + 1) % projects.length].slug;
      prevTarget = { kind: 'project', slug: prevProj };
      nextTarget = { kind: 'project', slug: nextProj };
      navPositionLabel = `${idx + 1}/${projects.length}`;
    }
  }

  return (
    <div
      className={`fixed inset-0 z-[360] flex ${
        dawnEdition ? 'justify-center bg-paper' : 'justify-end bg-transparent'
      }`}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio dossier panel"
    >
      <div
        className={`nw-drawer nw-case-drawer relative w-full h-full flex flex-col overflow-hidden ${
          dawnEdition ? 'md:max-w-4xl border-x border-rule' : 'md:max-w-2xl'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`shrink-0 flex flex-wrap items-center justify-between gap-2 px-4 py-3 md:px-7 border-b border-rule ${
            dawnEdition ? 'bg-paper' : 'bg-paper-2/45'
          }`}
        >
          <span className="nw-hud-label text-practical shrink-0 whitespace-nowrap">{fileTab}</span>

          <div className="flex items-center gap-1.5 min-w-0 ml-auto">
            {currentHash && (
              <button
                type="button"
                onClick={handleCopyDeepLink}
                className="nw-btn min-h-[36px] px-3 min-w-0"
                title={`Copy link ${currentHash}`}
              >
                {copiedHash ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-accent shrink-0" aria-hidden="true" />
                    <span className="whitespace-nowrap">Link copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-muted shrink-0" aria-hidden="true" />
                    <span className="hidden sm:inline truncate max-w-[130px] md:max-w-[180px]">
                      {currentHash}
                    </span>
                  </>
                )}
              </button>
            )}
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="CLOSE FILE"
              className="nw-btn min-h-[36px] px-3 shrink-0"
            >
              <span className="font-mono text-xs whitespace-nowrap">CLOSE FILE</span>
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {prevTarget && nextTarget && (
          <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-4 py-2 md:px-7 border-b border-rule bg-paper/35">
            <button
              type="button"
              onClick={() => onSelectTarget(prevTarget!)}
              aria-label={`PREVIOUS FILE: ${getFileTabLabel(prevTarget)}`}
              className="nw-btn min-h-[36px] px-3 shrink-0"
            >
              <ChevronLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>PREVIOUS FILE</span>
              <span className="hidden sm:inline text-muted font-mono truncate max-w-[110px] md:max-w-[150px]">
                {getFileTabLabel(prevTarget)}
              </span>
            </button>
            <span className="nw-hud-label text-muted num shrink-0">{navPositionLabel}</span>
            <button
              type="button"
              onClick={() => onSelectTarget(nextTarget!)}
              aria-label={`NEXT FILE: ${getFileTabLabel(nextTarget)}`}
              className="nw-btn min-h-[36px] px-3 shrink-0"
            >
              <span className="hidden sm:inline text-muted font-mono truncate max-w-[110px] md:max-w-[150px]">
                {getFileTabLabel(nextTarget)}
              </span>
              <span>NEXT FILE</span>
              <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </button>
          </div>
        )}

        {target.kind === 'writeup' && (
          <div className="shrink-0 h-[2px] w-full bg-paper-2 overflow-hidden" aria-hidden="true">
            <div
              ref={progressBarRef}
              data-testid="writeup-progress"
              className="h-full bg-practical origin-left will-change-transform"
              style={{ transform: 'scaleX(0.02)' }}
            />
          </div>
        )}

        <div
          ref={scrollBodyRef}
          className="flex-1 overflow-y-auto overscroll-contain touch-pan-y px-6 py-6 md:px-10 md:py-8 space-y-6"
          style={{ contain: 'layout style paint' }}
        >
          {target.kind === 'work-directory' && (
            <div className="space-y-6">
              <header className="space-y-3 pb-5 border-b border-rule">
                <h1 className="text-2xl md:text-3xl font-bold text-ink font-display">
                  Security Research, CVEs &amp; Engineering
                </h1>
                <p className="text-ink-2 nw-prose">{profile.heroIntro}</p>
                <div className="flex flex-wrap gap-2 pt-2">
                  <a
                    href={siteMeta.resumePath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="nw-btn nw-btn--primary"
                  >
                    <FileText className="w-4 h-4" aria-hidden="true" />
                    <span>Download résumé (PDF)</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => onSelectTarget({ kind: 'credentials' })}
                    className="nw-btn whitespace-nowrap"
                  >
                    Credentials
                  </button>
                </div>
              </header>

              <div
                role="tablist"
                aria-label="Work sections"
                className="flex flex-wrap gap-2 border-b border-rule pb-3"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeDirectoryTab === 'cves'}
                  onClick={() => setActiveDirectoryTab('cves')}
                  className={`nw-btn ${activeDirectoryTab === 'cves' ? 'nw-btn--primary' : ''}`}
                >
                  CVEs ({cves.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeDirectoryTab === 'projects'}
                  onClick={() => setActiveDirectoryTab('projects')}
                  className={`nw-btn ${activeDirectoryTab === 'projects' ? 'nw-btn--primary' : ''}`}
                >
                  Projects ({projects.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeDirectoryTab === 'writeups'}
                  onClick={() => setActiveDirectoryTab('writeups')}
                  className={`nw-btn ${activeDirectoryTab === 'writeups' ? 'nw-btn--primary' : ''}`}
                >
                  Writeups ({writeups.length})
                </button>
              </div>

              {activeDirectoryTab === 'cves' && (
                <div className="divide-y divide-rule border-y border-rule">
                  {cves.map((cve) => (
                    <article key={cve.id} className="py-5 space-y-3">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <h2 className="text-xl font-bold text-ink font-display max-w-md">
                          {cve.title}
                        </h2>
                        <span className="nw-case-stamp shrink-0">{cve.rating}</span>
                      </div>
                      <p className="nw-hud-label text-practical">{cve.cveId}</p>
                      <p className="text-sm text-ink-2 leading-relaxed">{cve.summary}</p>
                      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono border-t border-rule pt-3">
                        <div>
                          <dt className="text-muted">Weakness</dt>
                          <dd className="text-ink mt-0.5">{cve.weakness}</dd>
                        </div>
                        <div>
                          <dt className="text-muted">Affected</dt>
                          <dd className="text-ink mt-0.5">{cve.affected}</dd>
                        </div>
                      </dl>
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => onSelectTarget({ kind: 'cve', slug: cve.slug })}
                          className="nw-btn nw-btn--primary"
                        >
                          Open case file
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectTarget({ kind: 'writeup', slug: cve.slug })}
                          className="nw-btn"
                        >
                          Read CVE dossier
                        </button>
                        <a
                          href={cve.advisoryLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="nw-btn"
                        >
                          <span>NVD record</span>
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                        <a
                          href={cve.prLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="nw-btn"
                        >
                          <span>{cve.contribution}</span>
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              {activeDirectoryTab === 'projects' && (
                <div className="divide-y divide-rule border-y border-rule">
                  {projects.map((proj) => (
                    <article key={proj.slug} className="py-5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-xl font-bold text-ink font-display">{proj.title}</h2>
                        <span
                          className={`nw-hud-label px-2 py-0.5 bg-paper-2 ${
                            proj.zoneTone === 'accent' ? 'text-accent' : 'text-practical'
                          }`}
                        >
                          {proj.zoneLabel}
                        </span>
                      </div>
                      <p className="nw-hud-label text-muted">
                        {proj.category} · {proj.subtitle}
                      </p>
                      <p className="text-sm text-ink-2 leading-relaxed">{proj.description}</p>
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => onSelectTarget({ kind: 'project', slug: proj.slug })}
                          className="nw-btn nw-btn--primary"
                        >
                          Open project
                        </button>
                        {proj.writeupSlug && (
                          <button
                            type="button"
                            onClick={() =>
                              onSelectTarget({ kind: 'writeup', slug: proj.writeupSlug! })
                            }
                            className="nw-btn"
                          >
                            Read writeup
                          </button>
                        )}
                        <a
                          href={proj.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="nw-btn"
                        >
                          <span>GitHub</span>
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              {activeDirectoryTab === 'writeups' && (
                <div className="divide-y divide-rule border-y border-rule">
                  {writeups.map((w, idx) => {
                    const found = collectedSet.has(w.slug);
                    const fileNum = String(idx + 1).padStart(2, '0');
                    return (
                      <article key={w.slug} className="py-4 space-y-2">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h2 className="text-lg font-bold text-ink font-display">
                            <span className="font-mono text-practical mr-2 num">{fileNum}</span>
                            {w.title}
                          </h2>
                          <span className={`nw-hud-label shrink-0 ${found ? 'text-accent' : 'text-muted'}`}>
                            {found ? 'Collected' : 'Unread'}
                          </span>
                        </div>
                        <p className="nw-hud-label text-muted">
                          {w.kind} · {w.date} ({w.readingTime})
                        </p>
                        <p className="text-sm text-ink-2 leading-relaxed">{w.summary}</p>
                        <div className="pt-1">
                          <button
                            type="button"
                            onClick={() => onSelectTarget({ kind: 'writeup', slug: w.slug })}
                            className="nw-btn nw-btn--primary"
                          >
                            Read dossier
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {target.kind === 'cve' &&
            (() => {
              const cve = cves.find((c) => c.slug === target.slug);
              if (!cve) return null;
              return (
                <div className="space-y-6">
                  <header className="space-y-3 pb-5 border-b border-rule">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <h1 className="text-2xl md:text-3xl font-bold text-ink font-display">
                        {cve.title}
                      </h1>
                      <span className="nw-case-stamp shrink-0">{cve.rating}</span>
                    </div>
                    <p className="nw-hud-label text-practical">{cve.cveId}</p>
                    <p className="text-base text-ink-2 leading-relaxed nw-prose">{cve.summary}</p>
                  </header>

                  <section className="space-y-2">
                    <h2 className="text-base font-bold text-ink font-display">
                      Affected versions &amp; fix ledger
                    </h2>
                    <table className="w-full text-left text-sm border-y border-rule">
                      <tbody className="divide-y divide-rule">
                        <tr>
                          <th className="py-2.5 pr-4 nw-hud-label text-muted font-normal w-36">
                            Weakness
                          </th>
                          <td className="py-2.5 text-ink font-mono text-xs">{cve.weakness}</td>
                        </tr>
                        <tr>
                          <th className="py-2.5 pr-4 nw-hud-label text-muted font-normal">
                            Affected
                          </th>
                          <td className="py-2.5 text-ink font-mono text-xs">{cve.affected}</td>
                        </tr>
                        <tr>
                          <th className="py-2.5 pr-4 nw-hud-label text-muted font-normal">
                            Upstream status
                          </th>
                          <td className="py-2.5 text-ink-2">{cve.status}</td>
                        </tr>
                      </tbody>
                    </table>
                  </section>

                  <section className="space-y-3">
                    <h2 className="text-base font-bold text-ink font-display">
                      Disclosure timeline
                    </h2>
                    <ol className="border-l-2 border-practical pl-4 space-y-3">
                      {cve.timeline.map((item, idx) => (
                        <li key={idx} className="space-y-0.5">
                          <p className="nw-hud-label text-practical num">{item.date}</p>
                          <p className="text-sm text-ink-2">{item.event}</p>
                        </li>
                      ))}
                    </ol>
                  </section>

                  <CaseSequenceDiagram slug={cve.slug} />

                  {cve.phases && cve.phases.length > 0 && (
                    <section className="space-y-3 border-t border-rule pt-4" aria-label="Investigation phases">
                      <h2 className="text-base font-bold text-ink font-display">
                        Case phases
                      </h2>
                      <ol className="border-l-2 border-accent pl-4 space-y-4">
                        {cve.phases.map((ph) => (
                          <li key={ph.step} className="space-y-1.5">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <h3 className="text-sm font-bold text-ink font-display">
                                <span className="font-mono text-practical mr-2">{ph.step}</span>
                                {ph.title}
                              </h3>
                              <span className="nw-hud-label text-muted">{ph.discipline}</span>
                            </div>
                            <p className="text-sm text-ink-2 leading-relaxed">{ph.summary}</p>
                            <div className="flex flex-wrap gap-1.5 pt-0.5">
                              {ph.deliverables.map((tag) => (
                                <span
                                  key={tag}
                                  className="font-mono text-xs px-2 py-0.5 bg-paper-2 text-ink-2"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          </li>
                        ))}
                      </ol>
                    </section>
                  )}

                  {prevTarget && nextTarget && (
                    <nav
                      aria-label="Adjacent case files"
                      className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-rule"
                    >
                      <button
                        type="button"
                        onClick={() => onSelectTarget(prevTarget!)}
                        className="nw-btn"
                      >
                        <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                        <span>PREVIOUS FILE</span>
                        <span className="font-mono text-xs text-muted">{getFileTabLabel(prevTarget)}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectTarget(nextTarget!)}
                        className="nw-btn"
                      >
                        <span className="font-mono text-xs text-muted">{getFileTabLabel(nextTarget)}</span>
                        <span>NEXT FILE</span>
                        <ChevronRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </nav>
                  )}

                  <div className="flex flex-wrap gap-2 pt-3 border-t border-rule">
                    <button
                      type="button"
                      onClick={() => onSelectTarget({ kind: 'writeup', slug: cve.slug })}
                      className="nw-btn nw-btn--primary whitespace-nowrap"
                    >
                      Read full dossier
                    </button>
                    <a
                      href={cve.advisoryLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="nw-btn"
                    >
                      <span>NVD advisory</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                    <a
                      href={cve.prLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="nw-btn"
                    >
                      <span>{cve.contribution}</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              );
            })()}

          {target.kind === 'project' &&
            (() => {
              const proj = projects.find((p) => p.slug === target.slug);
              if (!proj) return null;
              const isAccent = proj.zoneTone === 'accent';
              return (
                <div className="space-y-6">
                  <header
                    className={`space-y-3 p-4 rounded-card bg-paper-2/60 border-l-4 ${
                      isAccent ? 'border-l-accent' : 'border-l-practical'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h1 className="text-2xl md:text-3xl font-bold text-ink font-display">
                        {proj.title}
                      </h1>
                      <span
                        className={`nw-case-stamp ${isAccent ? 'nw-case-stamp--accent' : ''}`}
                      >
                        {proj.zoneLabel}
                      </span>
                    </div>
                    <p className="nw-hud-label text-muted">
                      {proj.category} · {proj.subtitle}
                    </p>
                  </header>

                  <CaseSequenceDiagram slug={proj.slug} />

                  <p className="text-base text-ink-2 leading-relaxed nw-prose">
                    {proj.description}
                  </p>

                  <section className="space-y-2 border-t border-rule pt-4">
                    <h2 className="text-base font-bold text-ink font-display">Filed references</h2>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {proj.writeupSlug && (
                        <button
                          type="button"
                          onClick={() =>
                            onSelectTarget({ kind: 'writeup', slug: proj.writeupSlug! })
                          }
                          className="nw-btn nw-btn--primary whitespace-nowrap"
                        >
                          Read technical writeup
                        </button>
                      )}
                      <a
                        href={proj.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="nw-btn"
                      >
                        <span>GitHub repository</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </section>
                </div>
              );
            })()}

          {target.kind === 'writeup' &&
            (() => {
              const entry = writeupsBySlug.get(target.slug);
              if (!entry) return null;
              const cve = cves.find((c) => c.slug === entry.slug);
              return (
                <article className="space-y-6 max-w-[65ch]">
                  <header className="space-y-4 border-b-2 border-practical/60 pb-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <h1 className="text-2xl md:text-3xl font-bold text-ink font-display">
                        {entry.title}
                      </h1>
                      <span
                        key={entry.slug}
                        className="nw-case-stamp nw-case-stamp--accent nw-stamp-anim shrink-0"
                      >
                        {cve ? cve.rating : 'LOGGED'}
                      </span>
                    </div>

                    <dl className="grid grid-cols-2 sm:grid-cols-3 gap-3 border-y border-rule py-2.5 text-xs font-mono">
                      <div>
                        <dt className="text-muted">Author</dt>
                        <dd className="text-ink mt-0.5">{profile.name}</dd>
                      </div>
                      <div>
                        <dt className="text-muted">Date</dt>
                        <dd className="text-ink mt-0.5 num">{entry.date}</dd>
                      </div>
                      <div>
                        <dt className="text-muted">Length</dt>
                        <dd className="text-ink mt-0.5 num">
                          {entry.readingTime} ({entry.kind})
                        </dd>
                      </div>
                    </dl>

                    <p className="text-base text-ink-2 leading-[1.7] first-letter:text-3xl first-letter:font-display first-letter:font-bold first-letter:text-practical first-letter:float-left first-letter:mr-2.5 first-letter:leading-none">
                      {entry.summary}
                    </p>

                    <div className="flex flex-wrap gap-2 pt-1">
                      {entry.tags.map((tag) => (
                        <span
                          key={tag}
                          className="nw-hud-label px-2 py-0.5 bg-paper-2 text-ink-2"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </header>

                  {cve && (
                    <section className="space-y-3 border-b border-rule pb-5">
                      <h2 className="text-base font-bold text-ink font-display">
                        Advisory &amp; disclosure record
                      </h2>
                      <table className="w-full text-left text-sm border-y border-rule">
                        <tbody className="divide-y divide-rule">
                          <tr>
                            <th className="py-2 pr-3 nw-hud-label text-muted font-normal w-32">
                              Identifier
                            </th>
                            <td className="py-2 font-mono text-xs text-practical">{cve.cveId}</td>
                          </tr>
                          <tr>
                            <th className="py-2 pr-3 nw-hud-label text-muted font-normal">
                              Weakness
                            </th>
                            <td className="py-2 font-mono text-xs text-ink">{cve.weakness}</td>
                          </tr>
                          <tr>
                            <th className="py-2 pr-3 nw-hud-label text-muted font-normal">
                              Affected
                            </th>
                            <td className="py-2 font-mono text-xs text-ink">{cve.affected}</td>
                          </tr>
                          <tr>
                            <th className="py-2 pr-3 nw-hud-label text-muted font-normal">
                              Status
                            </th>
                            <td className="py-2 text-ink-2">{cve.status}</td>
                          </tr>
                        </tbody>
                      </table>

                      <ol className="border-l-2 border-practical pl-4 space-y-2 pt-1">
                        {cve.timeline.map((item, idx) => (
                          <li key={idx}>
                            <span className="nw-hud-label text-practical num mr-2">
                              {item.date}
                            </span>
                            <span className="text-sm text-ink-2">{item.event}</span>
                          </li>
                        ))}
                      </ol>

                      <div className="flex flex-wrap gap-2 pt-1">
                        <a
                          href={cve.advisoryLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="nw-btn"
                        >
                          <span>NVD record</span>
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                        <a
                          href={cve.prLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="nw-btn"
                        >
                          <span>{cve.contribution}</span>
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    </section>
                  )}

                  <CaseSequenceDiagram slug={entry.slug} />

                  <PrerenderedWriteup
                    html={writeupsHtmlBySlug[entry.slug]}
                    scrollRootRef={scrollBodyRef}
                  />

                  <footer className="pt-6 border-t border-rule space-y-4">
                    <div className="flex items-center gap-3">
                      <span className="h-px flex-1 bg-rule" aria-hidden="true" />
                      <span className="nw-hud-label text-practical">END OF FILE</span>
                      <span className="h-px flex-1 bg-rule" aria-hidden="true" />
                    </div>
                    {prevTarget && nextTarget && (
                      <nav
                        aria-label="Adjacent dossier files"
                        className="flex flex-wrap items-center justify-between gap-2"
                      >
                        <button
                          type="button"
                          onClick={() => onSelectTarget(prevTarget!)}
                          className="nw-btn"
                        >
                          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                          <span>PREVIOUS FILE</span>
                          <span className="font-mono text-xs text-muted">
                            {getFileTabLabel(prevTarget)}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectTarget(nextTarget!)}
                          className="nw-btn"
                        >
                          <span className="font-mono text-xs text-muted">
                            {getFileTabLabel(nextTarget)}
                          </span>
                          <span>NEXT FILE</span>
                          <ChevronRight className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </nav>
                    )}
                  </footer>
                </article>
              );
            })()}

          {target.kind === 'about' && (
            <div className="space-y-6">
              <header className="space-y-4 border-b border-rule pb-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <h1 className="text-2xl md:text-3xl font-bold text-ink font-display">
                    {profile.name}
                  </h1>
                  <span className="nw-case-stamp">{profile.role}</span>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-y border-rule py-3 text-xs font-mono">
                  <div>
                    <dt className="text-muted">Location</dt>
                    <dd className="text-ink mt-0.5">{profile.location}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">Focus</dt>
                    <dd className="text-practical mt-0.5">{profile.specialties}</dd>
                  </div>
                </dl>

                <p className="text-base text-ink-2 leading-relaxed nw-prose">{profile.summary}</p>

                <blockquote className="border-l-2 border-practical pl-5 py-2 my-2 text-lg md:text-xl text-ink font-display leading-snug">
                  {profile.quote}
                </blockquote>
              </header>

              <section className="space-y-3">
                <h2 className="text-xl font-bold text-ink font-display">Technical skills</h2>
                <div className="divide-y divide-rule border-y border-rule">
                  {skills.map((group) => (
                    <div key={group.title} className="py-3.5 space-y-2">
                      <h3 className="nw-hud-label text-practical">{group.title}</h3>
                      <div className="flex flex-wrap gap-1.5">
                        {group.items.map((item) => (
                          <span
                            key={item}
                            className="font-mono text-xs px-2 py-0.5 bg-paper-2 text-ink-2"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="space-y-3 pt-2">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-xl font-bold text-ink font-display">Contact &amp; links</h2>
                  <span className="nw-hud-label text-amber">
                    Direct ledger
                  </span>
                </div>
                <p className="text-sm text-ink-2 nw-prose">{profile.contactIntro}</p>

                <div
                  className="border border-rule rounded-card divide-y divide-rule bg-paper-2/40"
                  role="list"
                  aria-label="Contact channels and links"
                >
                  <div
                    role="listitem"
                    className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 px-3.5 py-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-8 h-8 bg-paper-2/80 flex items-center justify-center shrink-0 text-amber">
                        <Mail className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs text-muted">
                          Email
                        </div>
                        <div className="text-sm font-mono text-ink truncate">
                          {profile.contact.email}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 ml-auto">
                      <button
                        type="button"
                        data-copy-email
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(profile.contact.email);
                          } catch {
                            // Fallback confirmation still triggers when clipboard access is restricted.
                          }
                          setCopiedEmail(true);
                          window.setTimeout(() => setCopiedEmail(false), 2000);
                        }}
                        className="nw-btn min-h-[44px] md:min-h-[36px] px-3"
                        aria-label="Copy email address"
                      >
                        {copiedEmail ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-accent shrink-0" aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                      <a
                        href={`mailto:${profile.contact.email}`}
                        className="nw-btn nw-btn--primary min-h-[44px] md:min-h-[36px] px-3"
                      >
                        <span>Email</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      </a>
                    </div>
                  </div>

                  <div
                    role="listitem"
                    className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 px-3.5 py-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-8 h-8 bg-paper-2/80 flex items-center justify-center shrink-0 text-practical">
                        <Globe className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs text-muted">
                          LinkedIn
                        </div>
                        <div className="text-sm font-mono text-ink truncate">
                          {profile.contact.linkedin.replace(/^https?:\/\/(www\.)?/, '')}
                        </div>
                      </div>
                    </div>
                    <a
                      href={profile.contact.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="nw-btn min-h-[44px] md:min-h-[36px] px-3 shrink-0 ml-auto"
                    >
                      <span>Profile</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  </div>

                  <div
                    role="listitem"
                    className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 px-3.5 py-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-8 h-8 bg-paper-2/80 flex items-center justify-center shrink-0 text-accent">
                        <Code2 className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs text-muted">
                          GitHub
                        </div>
                        <div className="text-sm font-mono text-ink truncate">
                          {profile.contact.github.replace(/^https?:\/\/(www\.)?/, '')}
                        </div>
                      </div>
                    </div>
                    <a
                      href={profile.contact.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="nw-btn min-h-[44px] md:min-h-[36px] px-3 shrink-0 ml-auto"
                    >
                      <span>Repos</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  </div>

                  <div
                    role="listitem"
                    className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 px-3.5 py-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-8 h-8 bg-paper-2/80 flex items-center justify-center shrink-0 text-amber">
                        <Shield className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs text-muted">
                          TryHackMe
                        </div>
                        <div className="text-sm font-mono text-ink truncate">
                          {profile.contact.tryhackme.replace(/^https?:\/\/(www\.)?/, '')}
                        </div>
                      </div>
                    </div>
                    <a
                      href={profile.contact.tryhackme}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="nw-btn min-h-[44px] md:min-h-[36px] px-3 shrink-0 ml-auto"
                    >
                      <span>Labs</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  </div>

                  <div
                    role="listitem"
                    className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 px-3.5 py-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-8 h-8 bg-paper-2/80 flex items-center justify-center shrink-0 text-practical">
                        <FileText className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs text-muted">
                          Résumé PDF
                        </div>
                        <div className="text-sm font-mono text-ink truncate">
                          Curriculum Vitae (PDF)
                        </div>
                      </div>
                    </div>
                    <a
                      href={siteMeta.resumePath}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="nw-btn nw-btn--practical min-h-[44px] md:min-h-[36px] px-3 shrink-0 ml-auto"
                    >
                      <span>Open PDF</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  </div>
                </div>

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => onSelectTarget({ kind: 'credentials' })}
                    className="nw-btn min-h-[44px] md:min-h-[36px] px-3 whitespace-nowrap"
                  >
                    <Award className="w-3.5 h-3.5 text-practical shrink-0" aria-hidden="true" />
                    <span>Credentials &amp; Log</span>
                  </button>
                </div>
              </section>
            </div>
          )}

          {target.kind === 'credentials' && (
            <div className="space-y-6">
              <header className="space-y-2 border-b border-rule pb-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h1 className="text-2xl md:text-3xl font-bold text-ink font-display">
                    Credentials &amp; coursework
                  </h1>
                  <span className="nw-case-stamp">VERIFIED RECORD</span>
                </div>
                <p className="text-sm text-ink-2 pt-1 nw-prose">
                  View the supporting documents for my certifications and training, then follow my education and project-based work.
                </p>
              </header>

              <section className="space-y-3">
                <h2 className="text-lg font-bold text-ink font-display">
                  Certifications &amp; coursework
                </h2>
                <div className="divide-y divide-rule border-y border-rule">
                  {certifications.map((cert) => (
                    <article
                      key={cert.id}
                      className="py-4 flex flex-col sm:flex-row gap-4 items-start"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedCertImage({ title: cert.title, src: cert.image })
                        }
                        className="shrink-0 w-full sm:w-32 aspect-[4/3] overflow-hidden focus-visible:outline-2 focus-visible:outline-focus"
                        aria-label={`Inspect document for ${cert.title}`}
                      >
                        <img
                          src={cert.thumb}
                          alt={cert.title}
                          className="w-full h-full object-cover"
                          loading="lazy"
                          decoding="async"
                        />
                      </button>
                      <div className="min-w-0 space-y-1 flex-1">
                        <h3 className="text-base font-bold text-ink font-display">{cert.title}</h3>
                        <p className="nw-hud-label text-practical">
                          {cert.issuer} · {cert.date}
                        </p>
                        <p className="text-sm text-ink-2">{cert.evidence}</p>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedCertImage({ title: cert.title, src: cert.image })
                          }
                          className="nw-btn mt-2 min-h-[32px]"
                        >
                          Open original
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </section>

              {expandedCertImage && (
                <div
                  className="border border-accent rounded-card bg-paper-2 p-4 space-y-3"
                  role="region"
                  aria-label={expandedCertImage.title}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="nw-hud-label text-accent">{expandedCertImage.title}</span>
                    <button
                      type="button"
                      onClick={() => setExpandedCertImage(null)}
                      className="nw-btn min-h-[32px] px-2.5"
                    >
                      Close preview
                    </button>
                  </div>
                  <img
                    src={expandedCertImage.src}
                    alt={expandedCertImage.title}
                    className="w-full rounded-card border border-rule"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              )}

              <section className="space-y-3 pt-2">
                <h2 className="text-lg font-bold text-ink font-display">Timeline</h2>
                <ol className="border-l-2 border-practical pl-4 space-y-4">
                  {timeline.map((item) => (
                    <li
                      key={`${item.period}-${item.title}`}
                      className="space-y-1"
                    >
                      <h3 className="text-base font-bold text-ink font-display">{item.title}</h3>
                      <p className="nw-hud-label text-practical">
                        {item.period} · {item.role}
                      </p>
                      <p className="text-sm text-ink-2 leading-relaxed">{item.description}</p>
                    </li>
                  ))}
                </ol>
              </section>
            </div>
          )}

          {target.kind === 'contact' && (
            <div className="space-y-6">
              <header className="space-y-2 border-b border-rule pb-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h1 className="text-2xl md:text-3xl font-bold text-ink font-display">Contact</h1>
                  <span className="nw-case-stamp">{profile.location}</span>
                </div>
                <p className="text-base text-ink-2 leading-relaxed pt-1 nw-prose">
                  {profile.contactIntro}
                </p>
              </header>

              <div className="space-y-3">
                <a
                  href={`mailto:${profile.contact.email}`}
                  className="nw-btn nw-btn--primary w-full justify-between"
                >
                  <span>Email: {profile.contact.email}</span>
                  <Mail className="w-4 h-4" aria-hidden="true" />
                </a>
                <a
                  href={profile.contact.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nw-btn w-full justify-between"
                >
                  <span>LinkedIn</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
                <a
                  href={profile.contact.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nw-btn w-full justify-between"
                >
                  <span>GitHub</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
                <a
                  href={profile.contact.tryhackme}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nw-btn w-full justify-between"
                >
                  <span>TryHackMe</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
                <a
                  href={siteMeta.resumePath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nw-btn nw-btn--practical w-full justify-between"
                >
                  <span>Download résumé (PDF)</span>
                  <FileText className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
