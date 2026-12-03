import React from 'react';
import { Compass, ExternalLink, FileText, Mail } from 'lucide-react';
import {
  certifications,
  cves,
  profile,
  projects,
  siteMeta,
  skills,
  timeline,
} from '../data/archiveData';
import { writeups } from '../data/writeupsData';
import type { PanelTarget } from '../types/nightWatch';

interface ClassicViewProps {
  visible: boolean;
  webglUnavailableNotice?: boolean;
  onOpenPanel: (target: PanelTarget) => void;
  onReturnToWorld?: () => void;
}

function formatMorningDate(): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date());
  } catch {
    return 'Morning Edition';
  }
}

export const ClassicView: React.FC<ClassicViewProps> = ({
  visible,
  webglUnavailableNotice,
  onOpenPanel,
  onReturnToWorld,
}) => {
  const dateLine = `${formatMorningDate()} · Kollam, Kerala`;

  return (
    <main
      id="classic-archive"
      className={
        visible
          ? 'min-h-[100dvh] bg-paper text-ink pt-6 pb-20 px-4 md:px-10'
          : 'nw-classic-sr'
      }
    >
      <div className="mx-auto max-w-4xl space-y-12">
        {visible && webglUnavailableNotice && (
          <div
            role="status"
            className="border border-practical text-practical px-4 py-3 text-sm"
          >
            WebGL is unavailable in this browser, so Classic view is active automatically. All CVEs, projects, writeups, and résumé links remain available below.
          </div>
        )}

        <header aria-labelledby="classic-profile-heading" className="space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs font-mono">
              <span className="font-semibold text-ink">
                THE NIGHT WATCH · MORNING EDITION
              </span>
              <span className="text-muted">{dateLine}</span>
            </div>
            <div className="nw-dawn-double-rule" aria-hidden="true" />
          </div>

          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <h1
                id="classic-profile-heading"
                className="text-4xl md:text-5xl font-bold text-ink font-display tracking-tight"
              >
                {profile.name}
              </h1>
              <p className="nw-hud-label text-practical">
                {profile.kicker} · {profile.location}
              </p>
            </div>
            {visible && onReturnToWorld && (
              <button
                type="button"
                onClick={onReturnToWorld}
                className="nw-btn nw-no-print"
              >
                <Compass className="w-4 h-4 text-practical" aria-hidden="true" />
                <span>Open interactive world</span>
              </button>
            )}
          </div>

          <p className="text-lg md:text-xl text-ink-2 leading-relaxed max-w-3xl">
            {profile.heroIntro}
          </p>

          <blockquote className="border-l-2 border-ink pl-5 py-1.5 text-ink italic text-base md:text-lg max-w-2xl">
            {profile.quote}
          </blockquote>

          <div className="flex flex-wrap gap-2.5 pt-1 nw-no-print">
            <a
              href={siteMeta.resumePath}
              target="_blank"
              rel="noopener noreferrer"
              className="nw-btn nw-btn--primary"
            >
              <FileText className="w-4 h-4" aria-hidden="true" />
              <span>Download résumé (PDF)</span>
            </a>
            <a href={`mailto:${profile.contact.email}`} className="nw-btn">
              <Mail className="w-4 h-4" aria-hidden="true" />
              <span>{profile.contact.email}</span>
            </a>
          </div>
          <div className="border-b border-rule" aria-hidden="true" />
        </header>

        <section id="cves" aria-labelledby="classic-cves-heading" className="nw-classic-section space-y-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink pb-2">
            <div>
              <p className="nw-hud-label text-practical" aria-hidden="true">
                01 · DISCLOSED CVES
              </p>
              <h2 id="classic-cves-heading" className="text-2xl font-bold text-ink font-display">
                Disclosed CVEs
              </h2>
            </div>
            <span className="nw-hud-label text-muted num">2 RECORDS</span>
          </div>

          <div className="divide-y divide-rule border-b border-rule">
            {cves.map((cve, idx) => (
              <article key={cve.id} className="py-6 first:pt-2 space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="space-y-1">
                    <span className="nw-hud-label text-muted num" aria-hidden="true">
                      1.{idx + 1} · {cve.cveId}
                    </span>
                    <h3 className="text-xl font-bold text-ink font-display">{cve.title}</h3>
                  </div>
                  <span className="nw-hud-label text-practical shrink-0">{cve.rating}</span>
                </div>

                <p className="text-sm text-ink-2 leading-relaxed max-w-3xl">{cve.summary}</p>

                <dl className="grid grid-cols-1 sm:grid-cols-2 border-t border-rule text-xs font-mono">
                  <div className="py-2 sm:pr-4 border-b border-rule flex justify-between gap-3">
                    <dt className="text-muted shrink-0">Identifier</dt>
                    <dd className="text-ink text-right">{cve.cveId}</dd>
                  </div>
                  <div className="py-2 sm:pl-4 border-b border-rule flex justify-between gap-3">
                    <dt className="text-muted shrink-0">Weakness</dt>
                    <dd className="text-ink text-right">{cve.weakness}</dd>
                  </div>
                  <div className="py-2 sm:pr-4 border-b border-rule flex justify-between gap-3">
                    <dt className="text-muted shrink-0">Affected</dt>
                    <dd className="text-ink text-right">{cve.affected}</dd>
                  </div>
                  <div className="py-2 sm:pl-4 border-b border-rule flex justify-between gap-3">
                    <dt className="text-muted shrink-0">Status</dt>
                    <dd className="text-ink text-right">{cve.status}</dd>
                  </div>
                </dl>

                <ol className="space-y-1.5 border-l-2 border-practical pl-4 text-xs">
                  {cve.timeline.map((item) => (
                    <li key={`${item.date}-${item.event}`} className="flex flex-wrap gap-2">
                      <span className="font-mono text-practical shrink-0">{item.date}</span>
                      <span className="text-ink-2">{item.event}</span>
                    </li>
                  ))}
                </ol>

                <div className="flex flex-wrap gap-2 pt-1 nw-no-print">
                  <button
                    type="button"
                    onClick={() => onOpenPanel({ kind: 'writeup', slug: cve.slug })}
                    className="nw-btn nw-btn--primary"
                  >
                    Read dossier
                  </button>
                  <a
                    href={cve.advisoryLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="nw-btn"
                  >
                    <span>NVD</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="projects" aria-labelledby="classic-projects-heading" className="nw-classic-section space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink pb-2">
            <div>
              <p className="nw-hud-label text-practical" aria-hidden="true">
                02 · PROJECTS
              </p>
              <h2
                id="classic-projects-heading"
                className="text-2xl font-bold text-ink font-display"
              >
                Engineering Projects
              </h2>
            </div>
            <span className="nw-hud-label text-muted num">6 REPOSITORIES</span>
          </div>

          <div className="divide-y divide-rule border-b border-rule">
            {projects.map((proj, idx) => (
              <article
                key={proj.slug}
                className="py-5 first:pt-2 flex flex-col md:flex-row md:items-start justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0 max-w-2xl">
                  <span className="nw-hud-label text-muted num" aria-hidden="true">
                    2.{idx + 1} · {proj.category} · {proj.subtitle}
                  </span>
                  <h3 className="text-lg font-bold text-ink font-display">{proj.title}</h3>
                  <p className="text-sm text-ink-2 leading-relaxed">{proj.description}</p>
                </div>
                <div className="flex flex-wrap gap-2 shrink-0 nw-no-print">
                  <button
                    type="button"
                    onClick={() => onOpenPanel({ kind: 'project', slug: proj.slug })}
                    className="nw-btn nw-btn--primary"
                  >
                    Inspect project
                  </button>
                  {proj.writeupSlug && (
                    <button
                      type="button"
                      onClick={() =>
                        onOpenPanel({ kind: 'writeup', slug: proj.writeupSlug! })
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
        </section>

        <section id="writeups" aria-labelledby="classic-writeups-heading" className="nw-classic-section space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink pb-2">
            <div>
              <p className="nw-hud-label text-practical" aria-hidden="true">
                03 · WRITEUPS
              </p>
              <h2
                id="classic-writeups-heading"
                className="text-2xl font-bold text-ink font-display"
              >
                Technical Writeups
              </h2>
            </div>
            <span className="nw-hud-label text-muted num">7 NOTES</span>
          </div>

          <div className="divide-y divide-rule border-b border-rule">
            {writeups.map((w, idx) => (
              <article
                key={w.slug}
                className="py-5 first:pt-2 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0 max-w-2xl">
                  <span className="nw-hud-label text-muted num" aria-hidden="true">
                    3.{idx + 1} · {w.kind} · {w.date} · {w.readingTime}
                  </span>
                  <h3 className="text-lg font-bold text-ink font-display">{w.title}</h3>
                  <p className="text-sm text-ink-2 leading-relaxed">{w.summary}</p>
                </div>
                <div className="shrink-0 nw-no-print">
                  <button
                    type="button"
                    onClick={() => onOpenPanel({ kind: 'writeup', slug: w.slug })}
                    className="nw-btn nw-btn--primary"
                  >
                    Read dossier
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section
          id="credentials"
          aria-labelledby="classic-credentials-heading"
          className="nw-classic-section space-y-5"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink pb-2">
            <div>
              <p className="nw-hud-label text-practical" aria-hidden="true">
                04 · CREDENTIALS &amp; TIMELINE
              </p>
              <h2
                id="classic-credentials-heading"
                className="text-2xl font-bold text-ink font-display"
              >
                Credentials &amp; Timeline
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="divide-y divide-rule border-b border-rule">
              {certifications.map((cert) => (
                <article key={cert.id} className="py-3.5 first:pt-1 space-y-1">
                  <h3 className="text-base font-bold text-ink font-display">{cert.title}</h3>
                  <p className="nw-hud-label text-practical">
                    {cert.issuer} · {cert.date}
                  </p>
                  <p className="text-sm text-ink-2">{cert.evidence}</p>
                </article>
              ))}
            </div>

            <ol className="divide-y divide-rule border-b border-rule">
              {timeline.map((item) => (
                <li key={`${item.period}-${item.title}`} className="py-3.5 first:pt-1 space-y-1">
                  <h3 className="text-base font-bold text-ink font-display">{item.title}</h3>
                  <p className="nw-hud-label text-practical">
                    {item.period} · {item.role}
                  </p>
                  <p className="text-sm text-ink-2 leading-relaxed">{item.description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="skills" aria-labelledby="classic-skills-heading" className="space-y-4">
          <div className="border-b border-ink pb-2">
            <h2 id="classic-skills-heading" className="text-2xl font-bold text-ink font-display">
              Technical Skills
            </h2>
          </div>
          <div className="divide-y divide-rule border-b border-rule">
            {skills.map((group) => (
              <div
                key={group.title}
                className="py-3 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 items-baseline"
              >
                <h3 className="md:col-span-4 text-xs font-semibold text-practical font-mono">
                  {group.title}
                </h3>
                <p className="md:col-span-8 text-sm text-ink-2 leading-relaxed">
                  {group.items.join(', ')}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section id="contact" aria-labelledby="classic-contact-heading" className="space-y-4">
          <div className="border-b border-ink pb-2">
            <p className="nw-hud-label text-practical" aria-hidden="true">
              05 · CONTACT
            </p>
            <h2 id="classic-contact-heading" className="text-2xl font-bold text-ink font-display">
              Contact
            </h2>
          </div>
          <p className="text-base text-ink-2 max-w-2xl">{profile.contactIntro}</p>
          <div className="flex flex-wrap gap-2 nw-no-print">
            <a href={`mailto:${profile.contact.email}`} className="nw-btn nw-btn--primary">
              {profile.contact.email}
            </a>
            <a
              href={profile.contact.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="nw-btn"
            >
              LinkedIn
            </a>
            <a
              href={profile.contact.github}
              target="_blank"
              rel="noopener noreferrer"
              className="nw-btn"
            >
              GitHub
            </a>
            <a
              href={profile.contact.tryhackme}
              target="_blank"
              rel="noopener noreferrer"
              className="nw-btn"
            >
              TryHackMe
            </a>
          </div>
        </section>

        <footer className="border-t-2 border-ink pt-4 flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-muted">
          <span>
            The Night Watch · Morning Edition · {profile.location}
          </span>
          {visible && onReturnToWorld && (
            <button
              type="button"
              onClick={onReturnToWorld}
              className="text-practical hover:underline font-mono text-xs nw-no-print"
            >
              Open interactive world
            </button>
          )}
        </footer>
      </div>
    </main>
  );
};
