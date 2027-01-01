import React from 'react';
import { AchievementDefinition } from '../storage';
import { StillLogo } from './StillLogo';

interface OffboardingModalProps {
  finalStats: { minutes: number; cycles: number };
  newlyEarned: string[];
  achievementDefs: Record<string, AchievementDefinition>;
  onDismiss: () => void;
}

export const OffboardingModal: React.FC<OffboardingModalProps> = ({
  finalStats,
  newlyEarned,
  achievementDefs,
  onDismiss,
}) => (
  <div
    className="fixed inset-0 z-[100] flex items-center justify-center bg-forest-deep/85 backdrop-blur-xl p-4 animate-in fade-in zoom-in-95 duration-700"
    onClick={(e) => e.stopPropagation()}
  >
    <div className="flex flex-col items-center text-center gap-5 w-full max-w-sm px-8 py-10 rounded-3xl border border-sage/25 bg-forest/95 shadow-2xl">
      <StillLogo size={32} showWordmark={false} />
      <div className="space-y-2">
        <p className="text-[11px] uppercase tracking-[0.35em] text-sage">
          Session Complete
        </p>
        <h2 className="text-2xl font-light text-ivory">
          Well done taking a pause.
        </h2>
      </div>
      <div className="w-full py-4 px-5 rounded-2xl bg-pine/55 border border-sage/20 flex items-center justify-center gap-6">
        <div>
          <p className="text-2xl font-light text-ivory tabular-nums">
            {Math.max(1, Math.round(finalStats.minutes))}
          </p>
          <p className="text-[10px] tracking-[0.2em] uppercase text-sage">
            Minutes
          </p>
        </div>
        <div className="h-8 w-px bg-sage/25" />
        <div>
          <p className="text-2xl font-light text-ivory tabular-nums">
            {finalStats.cycles}
          </p>
          <p className="text-[10px] tracking-[0.2em] uppercase text-sage">
            Cycles
          </p>
        </div>
      </div>

      {newlyEarned.length > 0 && (
        <div className="flex flex-col items-center gap-1.5 w-full">
          {newlyEarned.map((id) => (
            <p
              key={id}
              className="text-[10px] tracking-[0.22em] uppercase text-mist bg-pine/60 border border-mist/20 rounded-full px-4 py-1.5"
            >
              ✦ {(achievementDefs[id]?.title ?? id.replace(/_/g, ' ')).toUpperCase()}
            </p>
          ))}
        </div>
      )}

      <button
        onClick={onDismiss}
        className="w-full mt-2 py-3.5 rounded-full bg-mist text-forest font-medium hover:bg-ivory transition-colors tracking-[0.16em] text-xs uppercase"
        type="button"
      >
        Return Home
      </button>
    </div>
  </div>
);
