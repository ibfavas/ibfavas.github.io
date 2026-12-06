import React from 'react';

interface WatchBeamMarkProps {
  variant?: 'dark' | 'light';
  size?: number;
  className?: string;
}

export const WatchBeamMark: React.FC<WatchBeamMarkProps> = ({
  variant = 'dark',
  size = 20,
  className = 'shrink-0',
}) => {
  const isLight = variant === 'light';
  const maskId = `nw-crescent-${variant}`;
  const towerFill = isLight ? '#1C1A14' : '#F6EEDC';
  const beamFill = isLight ? '#8A5A12' : '#D4FF00';
  const lampFill = isLight ? '#8A5A12' : '#D4FF00';
  const crescentFill = isLight ? '#8A5A12' : '#F2B544';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 512 512"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <mask id={maskId}>
          <rect x="0" y="0" width="512" height="512" fill="white" />
          <circle cx="392" cy="136" r="44" fill="black" />
        </mask>
      </defs>
      {!isLight && <rect x="56" y="56" width="400" height="400" rx="88" fill="#07110D" />}
      <path d="M220 192 L392 152 L392 264 Z" fill={beamFill} opacity="0.16" />
      <path d="M220 196 L376 168 L376 244 Z" fill={beamFill} opacity="0.22" />
      <circle cx="360" cy="148" r="48" fill={crescentFill} mask={`url(#${maskId})`} />
      <rect x="156" y="152" width="56" height="224" rx="20" fill={towerFill} />
      <rect x="156" y="152" width="168" height="56" rx="20" fill={towerFill} />
      <rect x="156" y="248" width="136" height="48" rx="20" fill={towerFill} />
      <rect x="140" y="360" width="88" height="32" rx="16" fill={towerFill} />
      <circle cx="208" cy="196" r="24" fill={lampFill} />
      <circle cx="388" cy="204" r="20" fill={lampFill} />
      <path
        d="M128 408 H288 M312 408 H384"
        stroke={lampFill}
        strokeWidth="12"
        strokeLinecap="round"
      />
    </svg>
  );
};
