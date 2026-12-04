import React from 'react';

interface NightWatchLoaderProps {
  visible: boolean;
  stageLine?: string;
  reducedMotion: boolean;
}

// First-paint Beacon splash lives inline in index.html (#nw-beacon-splash).
export const NightWatchLoader: React.FC<NightWatchLoaderProps> = () => null;
