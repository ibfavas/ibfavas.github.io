import React from 'react';
import { ExternalLink, FileText, Mail } from 'lucide-react';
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

export const ClassicView: React.FC<ClassicViewProps> = ({
  visible,
  webglUnavailableNotice,
  onOpenPanel,
  onReturnToWorld,
}) => {
  return (
    <main
      id="classic-archive"
      className={
        visible
          ? 'min-h-[100dvh] bg-paper text-ink pt-20 pb-24 px-4 md:px-8'
          : 'nw-classic-sr'
      }
    >
      <div className="mx-auto max-w-4xl space-y-14">
        {visible && webglUnavailableNotice && (
          <div
            role="status"
            className="border border-practical text-practical px-4 py-3 rounded-card text-sm"
          >
            WebGL is unavailable in this browser, so Classic view is active automatically. All CVEs, projects, writeups, and résumé links remain available below.
          </div>
        )}

        <section aria-labelledby="classic-profile-heading" className="space-y-4 border-b border-rule pb-10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1
              id="classic-profile-heading"
              className="text-3xl md:text-4xl font-bold text-ink font-display tracking-tight"
            >
              {profile.name}
            </h1>
            {visible && onReturnToWorld && (
              <button
                type="button"
                onClick={onReturnToWorld}
                className="nw-btn"
              >
                Open interactive world
              </button>
            )}
          </div>
          <p className="nw-hud-label text-practical">
            {profile.kicker} · {profile.location}
          </p>
          <p className="text-lg text-ink-2 leading-relaxed max-w-2xl">{profile.heroIntro}</p>
          <blockquote className="border-l-2 border-practical pl-4 py-1 text-ink italic">
            {profile.quote}
          </blockquote>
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
            <a href={`mailto:${profile.contact.email}`} className="nw-btn">
              <Mail className="w-4 h-4" aria-hidden="true" />
              <span>{profile.contact.email}</span>
            </a>
          </div>
        </section>

        <section id="cves" aria-labelledby="classic-cves-heading" className="space-y-5">
          <h2 id="classic-cves-heading" className="text-2xl font-bold text-ink font-display">
            Disclosed CVEs
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {cves.map((cve) => (
              <article
                key={cve.id}
                className="border border-rule rounded-card bg-paper-2 p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-ink font-display">{cve.title}</h3>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="nw-hud-label text-practical">{cve.cveId}</span>
                    <span className="nw-hud-label text-accent">{cve.rating}</span>
                  </div>
                  <p className="text-sm text-ink-2 leading-relaxed">{cve.summary}</p>
                  <p className="text-xs font-mono text-muted">
                    {cve.weakness} · {cve.affected}
                  </p>
                  <p className="text-xs text-ink-2">{cve.status}</p>
                </div>
                <div className="flex flex-wrap gap-2 pt-2 border-t border-rule">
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

        <section id="projects" aria-labelledby="classic-projects-heading" className="space-y-5">
          <h2 id="classic-projects-heading" className="text-2xl font-bold text-ink font-display">
            Engineering Projects
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projects.map((proj) => (
              <article
                key={proj.slug}
                className="border border-rule rounded-card bg-paper-2 p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-ink font-display">{proj.title}</h3>
                  <p className="nw-hud-label text-practical">
                    {proj.category} · {proj.subtitle}
                  </p>
                  <p className="text-sm text-ink-2 leading-relaxed">{proj.description}</p>
                </div>
                <div className="flex flex-wrap gap-2 pt-2 border-t border-rule">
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

        <section id="writeups" aria-labelledby="classic-writeups-heading" className="space-y-5">
          <h2 id="classic-writeups-heading" className="text-2xl font-bold text-ink font-display">
            Technical Writeups
          </h2>
          <div className="divide-y divide-rule border border-rule rounded-card bg-paper-2">
            {writeups.map((w) => (
              <article
                key={w.slug}
                className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <h3 className="text-lg font-bold text-ink font-display">{w.title}</h3>
                  <p className="nw-hud-label text-practical">
                    {w.kind} · {w.date} · {w.readingTime}
                  </p>
                  <p className="text-sm text-ink-2 leading-relaxed max-w-2xl">{w.summary}</p>
                </div>
                <div className="shrink-0">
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

        <section id="credentials" aria-labelledby="classic-credentials-heading" className="space-y-5">
          <h2 id="classic-credentials-heading" className="text-2xl font-bold text-ink font-display">
            Credentials &amp; Timeline
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {certifications.map((cert) => (
              <article
                key={cert.id}
                className="border border-rule rounded-card bg-paper-2 p-4 space-y-1.5"
              >
                <h3 className="text-base font-bold text-ink font-display">{cert.title}</h3>
                <p className="nw-hud-label text-practical">
                  {cert.issuer} · {cert.date}
                </p>
                <p className="text-sm text-ink-2">{cert.evidence}</p>
              </article>
            ))}
          </div>
          <ol className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {timeline.map((item) => (
              <li
                key={`${item.period}-${item.title}`}
                className="border border-rule rounded-card bg-paper-2 p-4 space-y-1.5"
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

        <section id="skills" aria-labelledby="classic-skills-heading" className="space-y-5">
          <h2 id="classic-skills-heading" className="text-2xl font-bold text-ink font-display">
            Technical Skills
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {skills.map((group) => (
              <div
                key={group.title}
                className="border border-rule rounded-card bg-paper-2 p-4 space-y-1.5"
              >
                <h3 className="text-sm font-semibold text-practical font-mono">{group.title}</h3>
                <p className="text-sm text-ink-2 leading-relaxed">{group.items.join(', ')}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="contact" aria-labelledby="classic-contact-heading" className="space-y-4 border-t border-rule pt-8">
          <h2 id="classic-contact-heading" className="text-2xl font-bold text-ink font-display">
            Contact
          </h2>
          <p className="text-base text-ink-2">{profile.contactIntro}</p>
          <div className="flex flex-wrap gap-2">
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
      </div>
    </main>
  );
};
