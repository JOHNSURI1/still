import React from 'react';
import { X } from 'lucide-react';
import { StillLogo } from './StillLogo';

interface InfoModalProps {
  onClose: () => void;
  onReplayTour: () => void;
}

export const InfoModal: React.FC<InfoModalProps> = ({ onClose, onReplayTour }) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-forest-deep/85 backdrop-blur-md p-4 animate-in fade-in duration-300"
    onClick={onClose}
  >
    <div
      className="w-full max-w-sm p-7 rounded-2xl border border-sage/25 bg-forest relative pointer-events-auto shadow-2xl"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        onClick={onClose}
        className="absolute top-5 right-5 text-sage hover:text-ivory transition-colors"
        type="button"
        aria-label="Close info"
      >
        <X size={20} />
      </button>
      <StillLogo size={28} />
      <p className="text-xs tracking-[0.12em] uppercase text-sage mt-3">
        A moment of calm. Anytime.
      </p>
      <p className="text-sm text-mist/85 leading-relaxed mt-5">
        Still is a free, private, offline-first breathing companion powered by a
        drift-free hardware-clocked timing engine. All session history and
        preferences stay right in your browser.
      </p>
      <p className="text-[11px] text-sage/90 leading-relaxed mt-4 p-3 rounded-xl bg-pine/50 border border-sage/15">
        Wellbeing disclaimer: Still is a relaxation companion, not medical
        treatment. Never force your breath, and stop immediately if you feel
        dizzy or uncomfortable.
      </p>
      <button
        onClick={onReplayTour}
        className="w-full mt-5 py-3 rounded-full border border-sage/30 text-xs tracking-[0.18em] uppercase text-mist hover:text-ivory hover:border-mist/60 hover:bg-pine/60 transition-colors"
        type="button"
      >
        Replay guided tour
      </button>
    </div>
  </div>
);
