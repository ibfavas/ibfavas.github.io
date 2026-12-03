import React from 'react';

interface NightWatchLoaderProps {
  visible: boolean;
  stageLine?: string;
  reducedMotion: boolean;
}

export const NightWatchLoader: React.FC<NightWatchLoaderProps> = ({
  visible,
  stageLine = 'Lighting the lamps…',
  reducedMotion,
}) => {
  if (!visible) return null;

  const statusLine = reducedMotion
    ? 'Preparing the canal, lamps, and Case Room…'
    : stageLine;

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
