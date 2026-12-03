import React, { useEffect, useRef, useState } from 'react';

interface PerfSnapshot {
  fps: number;
  p50: number;
  p95: number;
  p99: number;
  calls: number;
  textures: number;
  programs: number;
  dpr: number;
  heapMb: number | null;
  proxChecksPerSec: number;
}

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil(sorted.length * p) - 1));
  return sorted[idx];
}

export const PerfOverlay: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [snap, setSnap] = useState<PerfSnapshot>({
    fps: 0,
    p50: 0,
    p95: 0,
    p99: 0,
    calls: 0,
    textures: 0,
    programs: 0,
    dpr: 1,
    heapMb: null,
    proxChecksPerSec: 0,
  });

  useEffect(() => {
    const samples = new Float32Array(120);
    const scratchSort: number[] = [];
    let writeIdx = 0;
    let filled = 0;
    let lastNow = performance.now();
    let lastUiUpdate = lastNow;
    let rafId = 0;

    const tick = (now: number) => {
      const dt = now - lastNow;
      lastNow = now;
      if (dt > 0 && dt < 2000) {
        samples[writeIdx] = dt;
        writeIdx = (writeIdx + 1) % samples.length;
        if (filled < samples.length) filled += 1;
      }

      if (now - lastUiUpdate >= 250 && filled > 0) {
        lastUiUpdate = now;
        scratchSort.length = 0;
        let sum = 0;
        for (let i = 0; i < filled; i++) {
          const v = samples[i];
          scratchSort.push(v);
          sum += v;
        }
        scratchSort.sort((a, b) => a - b);
        const avg = sum / filled;
        const p50 = percentile(scratchSort, 0.5);
        const p95 = percentile(scratchSort, 0.95);
        const p99 = percentile(scratchSort, 0.99);

        const nw = (
          window as unknown as {
            __nwPerf?: {
              calls?: number;
              textures?: number;
              programs?: number;
              dpr?: number;
              fps?: number;
              proxChecksPerSec?: number;
            };
          }
        ).__nwPerf;
        const mem = (performance as unknown as { memory?: { usedJSHeapSize?: number } }).memory;
        const heapMb =
          mem && typeof mem.usedJSHeapSize === 'number'
            ? Number((mem.usedJSHeapSize / (1024 * 1024)).toFixed(1))
            : null;

        setSnap({
          fps: nw?.fps ?? Math.round(1000 / Math.max(1, avg)),
          p50: Number(p50.toFixed(1)),
          p95: Number(p95.toFixed(1)),
          p99: Number(p99.toFixed(1)),
          calls: nw?.calls ?? 0,
          textures: nw?.textures ?? 0,
          programs: nw?.programs ?? 0,
          dpr: nw?.dpr ?? Number((window.devicePixelRatio || 1).toFixed(2)),
          heapMb,
          proxChecksPerSec: nw?.proxChecksPerSec ?? 0,
        });

        const cvs = canvasRef.current;
        const ctx = cvs?.getContext('2d');
        if (cvs && ctx) {
          ctx.clearRect(0, 0, cvs.width, cvs.height);
          const count = Math.min(60, filled);
          const barW = cvs.width / 60;
          for (let i = 0; i < count; i++) {
            const sampleIdx = (writeIdx - count + i + samples.length) % samples.length;
            const ms = samples[sampleIdx];
            const h = Math.min(cvs.height, Math.max(2, (ms / 33.3) * cvs.height));
            ctx.fillStyle = ms <= 16.7 ? '#b7f554' : ms <= 22 ? '#e3b341' : '#f85149';
            ctx.fillRect(i * barW, cvs.height - h, Math.max(1, barW - 0.5), h);
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <aside
      aria-label="Runtime performance telemetry"
      data-nw-perf-overlay="true"
      className="fixed top-16 left-3 md:top-auto md:bottom-16 z-[600] pointer-events-none rounded-card border border-rule bg-paper-2 px-3 py-2 font-mono text-[11px] leading-snug text-ink shadow-lg w-[224px]"
    >
      <div className="flex items-center justify-between text-practical font-semibold pb-1">
        <span>Perf probe</span>
        <span>{snap.fps} fps</span>
      </div>
      <canvas ref={canvasRef} width={200} height={32} className="w-full h-8 block mb-1.5" />
      <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 text-ink-2">
        <span>p50 {snap.p50} ms</span>
        <span>p95 {snap.p95} ms</span>
        <span>p99 {snap.p99} ms</span>
        <span>dpr {snap.dpr}</span>
        <span>calls {snap.calls}</span>
        <span>tex {snap.textures}</span>
        <span>prog {snap.programs}</span>
        <span>prox {snap.proxChecksPerSec}/s</span>
        <span>heap {snap.heapMb !== null ? `${snap.heapMb} MB` : 'n/a'}</span>
      </div>
    </aside>
  );
};
