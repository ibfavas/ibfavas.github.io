import { useEffect, useId, useState } from 'react';
import { Archive, FolderCheck, FolderOpen, PackageCheck, ScanLine, ShieldCheck } from 'lucide-react';
import { usePlaybackVisibility } from '../lib/usePlaybackVisibility';
import { useReducedMotion } from '../lib/useReducedMotion';

const lanes = [
  { name: 'Original downloader', steps: [
    { Icon: Archive, text: 'Receive archive' },
    { Icon: FolderOpen, text: 'Extract resources' },
    { Icon: ScanLine, text: 'Check installed archive' },
  ], result: 'Files could become visible before the archive check.' },
  { name: 'Patched downloader', steps: [
    { Icon: Archive, text: 'Stage archive' },
    { Icon: ShieldCheck, text: 'Verify integrity and member ownership' },
    { Icon: FolderCheck, text: 'Install accepted resources' },
  ], result: 'A failed check stops installation of the staged package.' },
];

export function DownloaderTrace() {
  const { ref, visible } = usePlaybackVisibility<HTMLElement>();
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0);
  const shown = reduced ? 2 : step;
  const title = useId();
  useEffect(() => {
    if (!visible || reduced || step >= 2) return;
    const timer = window.setTimeout(() => setStep(step + 1), 1050);
    return () => window.clearTimeout(timer);
  }, [visible, reduced, step]);

  return <section ref={ref} aria-labelledby={title} className="downloader-trace my-8 border border-white/15 bg-[#080808]">
    <header className="p-5 sm:p-7">
      <p className="font-mono text-xs uppercase tracking-wider text-lime">Data downloader / CVE-2026-12261</p>
      <h3 id={title} className="mt-2 text-3xl sm:text-4xl tracking-tight">When do the files become visible?</h3>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#c3c3c3]">Follow one package through the original and patched installers. The sequence illustrates where verification happens.</p>
    </header>
    {lanes.map((lane, index) =>
      <div className="downloader-lane" key={lane.name} data-patched={index === 1}>
        <h4>{lane.name}</h4>
        <div className="download-track">
          <ol>{lane.steps.map(({ Icon, text }, i) =>
            <li key={text} data-reached={i <= shown}><Icon size={20} aria-hidden="true" /><span>{text}</span></li>)}</ol>
          <div aria-hidden="true" className="download-courier" style={{ left: ((shown + .5) / 3 * 100) + '%' }}><PackageCheck size={14} /></div>
        </div>
        <p>{lane.result}</p>
      </div>)}
  </section>;
}
