import { renderToStaticMarkup } from 'react-dom/server';
import { CaseSequenceDiagram } from '../components/CaseSequenceDiagram';
import { ClassicView } from '../components/ClassicView';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { writeupsBySlug } from '../data/writeupsData';
import type { DossierSlug } from '../types/nightWatch';

const noop = () => {};

/**
 * Render static Dawn Edition HTML for each built route so raw HTML / no-JS requests
 * serve the complete semantic portfolio or writeup dossier.
 */
export function renderStaticRouteMarkup(route: string): string {
  if (route.startsWith('/writeups/') && route !== '/writeups/') {
    const slug = route.replace('/writeups/', '').replace(/\/$/, '') as DossierSlug;
    const entry = writeupsBySlug.get(slug);
    if (entry) {
      return renderToStaticMarkup(
        <div className="nw-dawn-theme min-h-[100dvh] bg-paper text-ink">
          <main className="mx-auto max-w-4xl py-10 px-4 md:px-10 space-y-6">
            <div className="flex items-center justify-between gap-2 border-b border-ink pb-2 text-xs font-mono">
              <span className="text-practical">THE NIGHT WATCH · MORNING EDITION</span>
              <a href="/" className="text-ink hover:underline">
                Return to archive
              </a>
            </div>
            <header className="space-y-3 border-b border-rule pb-5">
              <h1 className="text-3xl md:text-4xl font-bold text-ink font-display">
                {entry.title}
              </h1>
              <p className="nw-hud-label text-practical">
                {entry.kind} · {entry.date} · {entry.readingTime}
              </p>
              <p className="text-base text-ink-2 leading-relaxed">{entry.summary}</p>
            </header>
            <CaseSequenceDiagram slug={entry.slug} />
            <MarkdownRenderer content={entry.body} />
          </main>
        </div>
      );
    }
  }

  return renderToStaticMarkup(
    <div className="nw-dawn-theme min-h-[100dvh] bg-paper text-ink">
      <ClassicView visible={true} webglUnavailableNotice={false} onOpenPanel={noop} />
    </div>
  );
}
