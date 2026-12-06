import React from 'react';
import { WatchBeamMark } from './WatchBeamMark';

interface NightWatchLoaderProps {
  visible: boolean;
  stageLine?: string;
  reducedMotion: boolean;
}

// Shown when lazily switching from Read into the 3D world after initial splash dismissal.
export const NightWatchLoader: React.FC<NightWatchLoaderProps> = ({
  visible,
  stageLine = 'Lighting the lamps…',
  reducedMotion,
}) => {
  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-nw-loader="true"
      className="nw-world-loader px-6 select-none"
    >
      <div className="flex items-center gap-2 text-xs font-mono text-ink-2">
        <WatchBeamMark variant="dark" size={18} />
        <span>MOHAMMAD FAVAS S</span>
      </div>
      <div aria-hidden="true" className="nw-world-loader-ring" />
      <p className="nw-hud-label tracking-widest text-ink">PREPARING THE WATCH</p>
      <p className="text-xs font-mono text-muted">
        {reducedMotion ? 'Preparing the canal, lamps, and Case Room…' : stageLine}
      </p>
    </div>
  );
};
