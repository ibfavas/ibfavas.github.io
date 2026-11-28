import React, { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import { Shield, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';

interface PhaseData {
  id: string;
  step: string;
  title: string;
  dotColor: string;
  tag: string;
  image: string;
  imageTitle: string;
  description: string;
  deliverables: string[];
}

const PHASES: PhaseData[] = [
  {
    id: 'recon',
    step: '01',
    title: '01 / Map ownership',
    dotColor: 'bg-[#d09baa]',
    tag: 'SURFACE ENUMERATION',
    image: '/assets/ui/phase-recon.webp',
    imageTitle: 'The archivist marks the boundary between two trays',
    description:
      'Start with the downloader contract. A data package has an ID and a shared installation directory. Which paths belong to that package?',
    deliverables: ['Package ID', 'Shared directory', 'Expected owner']
  },
  {
    id: 'fuzzing',
    step: '02',
    title: '02 / Trace the checks',
    dotColor: 'bg-[#d8c7b0]',
    tag: 'ROOT-CAUSE DISCOVERY',
    image: '/assets/ui/phase-fuzzing.webp',
    imageTitle: 'The archivist follows a thread through three inspection gates',
    description:
      'Trace the order of the checks. The old downloader could make files available before it verified the archive, and did not enforce ownership of each member.',
    deliverables: ['Integrity check', 'Installation order', 'Member ownership']
  },
  {
    id: 'poc',
    step: '03',
    title: '03 / Establish impact',
    dotColor: 'bg-[#afb8ad]',
    tag: 'INTEGRITY IMPACT',
    image: '/assets/ui/phase-poc.webp',
    imageTitle: 'The archivist spots a red card in the neighboring rack',
    description:
      'Record the integrity impact. An ordinary NLTK API could read another package’s changed data after installation, including after an interpreter restart.',
    deliverables: ['Changed resource', 'Affected API', 'Persistence on disk']
  },
  {
    id: 'remediation',
    step: '04',
    title: '04 / Inspect the fix',
    dotColor: 'bg-[#b2c4d3]',
    tag: 'UPSTREAM REPAIR',
    image: '/assets/ui/phase-remediation.webp',
    imageTitle: 'The archivist checks the fit of a notched card',
    description:
      'Review PR #3625. The downloader verifies the staged archive and checks member ownership while preserving the directory layout. NLTK 3.10.0 includes the change.',
    deliverables: ['Merged patch', 'Regression checks', 'Released version']
  }
];

function PhaseArtwork({ selected, preload }: { selected: number; preload: boolean }) {
  const [loaded, setLoaded] = useState<Record<number, boolean>>({});
  const [display, setDisplay] = useState<{ current: number | null; previous: number | null }>({
    current: null, previous: null
  });

  useEffect(() => {
    if (loaded[selected]) {
      setDisplay(last => last.current === selected ? last : { current: selected, previous: last.current });
    }
  }, [selected, loaded]);

  const shown = display.current === null ? null : PHASES[display.current];
  return (
    <figure className="phase-figure relative isolate rounded-2xl border border-white/10 overflow-hidden aspect-video bg-[#080808] shadow-2xl">
      {preload && PHASES.map((phase, index) => (
        <img key={phase.id} src={phase.image}
          srcSet={`${phase.image.replace('.webp', '-small.webp')} 720w, ${phase.image} 1152w`}
          sizes="(min-width: 80rem) 712px, (min-width: 64rem) 60vw, (min-width: 48rem) calc(100vw - 178px), calc(100vw - 74px)"
          width="1152" height="648" decoding="async"
          {...{ fetchpriority: index === 0 ? 'high' : 'low' }}
          alt=""
          onLoad={async event => {
            const image = event.currentTarget;
            try { await image.decode(); } catch { /* A loaded image can still paint without explicit decoding. */ }
            setLoaded(last => ({ ...last, [index]: image.naturalWidth > 0 }));
          }}
          onError={() => setLoaded(last => ({ ...last, [index]: false }))}
          className={`phase-art absolute inset-0 h-full w-full object-cover ${
            display.current === index ? 'is-current' : display.previous === index ? 'is-previous' : ''
          }`} />
      ))}
      {(shown || loaded[selected] === false) && (
        <figcaption className="absolute z-10 bottom-4 left-4 right-4 flex flex-wrap gap-2 justify-between font-mono text-[10px] bg-black/80 text-white px-4 py-2 border border-white/10">
          {shown?.imageTitle}
          <span className="text-red font-semibold">
            {loaded[selected] === false ? 'SELECTED ARTWORK UNAVAILABLE' : `PHASE ${shown?.step}`}
          </span>
        </figcaption>
      )}
    </figure>
  );
}

export const InteractiveWarRoomSection: React.FC = () => {
  const [activePhaseIndex, setActivePhaseIndex] = useState<number>(0);
  const section = useRef<HTMLElement>(null);
  const phasePicker = useRef<HTMLDivElement>(null);
  const preload = useInView(section, { once: true, margin: '1200px 0px' });
  const activePhase = PHASES[activePhaseIndex];

  function turnPage(index: number) {
    setActivePhaseIndex(index);
    const picker = phasePicker.current;
    picker?.querySelectorAll('button')[index]?.focus({ preventScroll: true });
    picker?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  return (
    <section ref={section} id="war-room" className="relative w-full bg-[#000000] border-b border-white/10 overflow-hidden py-16 md:py-24">

      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="rounded-3xl border border-white/10 bg-white/[0.015] p-3 md:p-10 shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 md:gap-8 lg:gap-12">
            <div className="lg:col-span-4 flex flex-col justify-between md:border-b lg:border-b-0 lg:border-r border-white/10 md:pb-8 lg:pb-0 lg:pr-8">
              <div>
                <div className="flex items-center justify-between pb-3 mb-3 md:pb-6 md:mb-6 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <Shield className="w-5 h-5 text-white" />
                    <span className="font-mono text-sm uppercase font-semibold text-white tracking-wider">
                      NLTK case file
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-[#909090] uppercase">
                    #3625
                  </span>
                </div>

                <div ref={phasePicker} role="group" aria-label="Case file phases"
                  className="grid grid-cols-2 gap-1.5 scroll-mt-[calc(var(--mast-height)+0.75rem)] md:block md:space-y-3 font-mono">
                  {PHASES.map((phase, idx) => {
                    const isActive = idx === activePhaseIndex;
                    return (
                      <button
                        key={phase.id}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => setActivePhaseIndex(idx)}
                        className={`w-full min-h-11 text-left px-2 py-1.5 md:p-4 rounded-xl border transition-colors duration-300 flex items-center justify-between group ${
                          isActive
                            ? 'bg-white/10 border-white/30 text-white shadow-lg'
                            : 'bg-black/40 border-white/5 text-[#888] hover:border-white/20 hover:text-white'
                        }`}
                      >
                        <div className="flex items-center gap-3.5">
                          <span className={`hidden md:block w-2.5 h-2.5 rounded-full ${phase.dotColor} shadow-sm`} />
                          <span className="text-xs md:text-sm tracking-wide font-medium">
                            {phase.title}
                          </span>
                        </div>
                        <ChevronRight
                          size={14}
                          className={`hidden md:block transition-transform duration-300 ${
                            isActive ? 'text-white translate-x-1' : 'text-[#909090] group-hover:text-white'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-2 md:mt-8 md:pt-6 md:border-t border-white/5 font-mono text-[11px] text-[#909090]">
                <span className="hidden md:block text-white font-semibold mb-1">CASE NOTES</span>
                Follow one downloader finding from the ownership question to the released fix.
              </div>
            </div>

            <div className="lg:col-span-8 flex flex-col gap-6">
              <div
                key={activePhase.id}
                className="relative p-6 md:p-8 rounded-2xl bg-black/60 border border-white/10"
              >
                <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-red pointer-events-none" />
                <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-red pointer-events-none" />
                <div className="absolute bottom-2 left-2 w-3 h-3 border-b-2 border-l-2 border-red pointer-events-none" />
                <div className="absolute bottom-2 right-2 w-3 h-3 border-b-2 border-r-2 border-red pointer-events-none" />

                <div className="flex flex-wrap md:flex-nowrap items-center justify-between gap-x-2 mb-3">
                  <span className="font-mono text-xs text-red font-bold uppercase tracking-widest">
                    [ {activePhase.step} &bull; {activePhase.tag} ]
                  </span>
                  <span className="font-mono text-[10px] text-[#777] uppercase">
                    CVE-2026-12261
                  </span>
                </div>

                <h3 className="text-2xl md:text-3xl font-normal text-white uppercase tracking-tight mb-4">
                  {activePhase.title}
                </h3>

                <p className="font-mono text-xs md:text-sm text-[#B0B0B0] leading-relaxed uppercase tracking-wider mb-6">
                  {activePhase.description}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-white/10 font-mono text-[11px]">
                  {activePhase.deliverables.map((item, i) => (
                    <div key={i} className="flex items-center gap-2 text-white/90">
                      <CheckCircle2 size={13} className="text-lime flex-shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <PhaseArtwork selected={activePhaseIndex} preload={preload} />
              <div role="group" aria-label="Turn case file page"
                className="flex md:hidden items-center justify-between gap-2 border-t border-white/10 text-sm">
                <button type="button" disabled={activePhaseIndex === 0}
                  onClick={() => turnPage(activePhaseIndex - 1)}
                  className="inline-flex items-center gap-1 min-h-11 text-white disabled:opacity-35">
                  <ChevronLeft size={16} aria-hidden="true" /> Previous
                </button>
                <span className="tabular-nums text-white/65">{activePhase.step} / {String(PHASES.length).padStart(2, '0')}</span>
                <button type="button" disabled={activePhaseIndex === PHASES.length - 1}
                  onClick={() => turnPage(activePhaseIndex + 1)}
                  className="inline-flex items-center gap-1 min-h-11 text-white disabled:opacity-35">
                  Next <ChevronRight size={16} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
