import React from 'react';
import { profile } from '../data/archiveData';

interface WelcomeCardProps {
  onWalkWatch: () => void;
  onSeeWork: () => void;
  onSkip: () => void;
}

export const WelcomeCard: React.FC<WelcomeCardProps> = ({
  onWalkWatch,
  onSeeWork,
  onSkip,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-heading"
      className="fixed inset-0 z-[400] flex items-center justify-center p-4 bg-paper/85"
    >
      <div className="nw-panel-surface max-w-lg w-full p-6 md:p-8 space-y-5">
        <div className="space-y-2">
          <h1
            id="welcome-heading"
            className="text-2xl md:text-3xl font-bold text-ink font-display tracking-tight"
          >
            {profile.name}
          </h1>
          <p className="nw-hud-label text-practical">{profile.kicker}</p>
          <p className="text-ink-2 text-base leading-relaxed pt-1">{profile.heroIntro}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={onWalkWatch}
            className="nw-btn nw-btn--primary"
          >
            Walk the watch
          </button>
          <button
            type="button"
            onClick={onSeeWork}
            className="nw-btn nw-btn--practical"
          >
            See my work
          </button>
          <button
            type="button"
            onClick={onSkip}
            className="nw-btn nw-btn--quiet ml-auto"
          >
            Skip the intro
          </button>
        </div>
      </div>
    </div>
  );
};
