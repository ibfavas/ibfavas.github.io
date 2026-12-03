import React, { useEffect, useState } from 'react';

interface NightWatchLoaderProps {
  visible: boolean;
  reducedMotion: boolean;
}

const NIGHT_LINES = [
  'Lighting the lamps…',
  'Raising the watchtower…',
  'Waking the cats…',
];

export const NightWatchLoader: React.FC<NightWatchLoaderProps> = ({
  visible,
  reducedMotion,
}) => {
  const [lineIndex, setLineIndex] = useState(0);

  useEffect(() => {
    if (!visible || reducedMotion) return;
    const id = window.setInterval(() => {
      setLineIndex((prev) => (prev + 1) % NIGHT_LINES.length);
    }, 1150);
    return () => window.clearInterval(id);
  }, [visible, reducedMotion]);

  if (!visible) return null;

  const statusLine = reducedMotion
    ? 'Preparing the canal, lamps, and Case Room…'
    : NIGHT_LINES[lineIndex];

  return (
    <div
      role="status"
      aria-live="polite"
      data-nw-loader="true"
      className="fixed inset-0 z-[20] flex flex-col items-center justify-center bg-paper text-ink px-6 pointer-events-none select-none"
    >
      <div className="max-w-sm w-full text-center space-y-3">
        <p className="nw-hud-label text-practical">The Night Watch · Kollam</p>
        <p className="text-lg font-display font-bold text-ink">{statusLine}</p>
        <div
          aria-hidden="true"
          className="h-0.5 w-28 mx-auto rounded-pill bg-rule overflow-hidden"
        >
          <div
            className={
              reducedMotion
                ? 'h-full w-full bg-practical/60'
                : 'h-full w-1/2 bg-practical/80 animate-pulse'
            }
          />
        </div>
      </div>
    </div>
  );
};
