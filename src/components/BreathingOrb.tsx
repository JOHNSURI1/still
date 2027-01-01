import React, { useEffect, useState } from 'react';
import { Phase } from '../types';

interface BreathingOrbProps {
  phase: Phase;
  phaseDuration: number;
  remainingSeconds: number;
  phaseLabel: string;
  instruction: string;
}

/**
 * Original Still concentric breathing guide synced smoothly to the
 * hardware-clocked engine phase and duration.
 * Respects prefers-reduced-motion.
 */
export const BreathingOrb: React.FC<BreathingOrbProps> = ({
  phase,
  phaseDuration,
  remainingSeconds,
  phaseLabel,
  instruction,
}) => {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const targetScale =
    reducedMotion
      ? 1
      : phase === 'inhale'
        ? 1.18
        : phase === 'hold-in'
          ? 1.18
          : phase === 'exhale'
            ? 0.78
            : phase === 'hold-out'
              ? 0.78
              : 0.94;

  const haloScale =
    reducedMotion
      ? 1
      : phase === 'inhale' || phase === 'hold-in'
        ? 1.32
        : 0.86;

  const transitionMs =
    phase === 'inhale' || phase === 'exhale'
      ? Math.max(300, Math.round(phaseDuration * 1000))
      : 450;

  const easing =
    phase === 'inhale'
      ? 'cubic-bezier(0.32, 0.08, 0.24, 1)'
      : 'cubic-bezier(0.38, 0.04, 0.35, 1)';

  const ringBorder =
    phase === 'inhale'
      ? 'rgba(220, 232, 217, 0.55)'
      : phase === 'hold-in'
        ? 'rgba(245, 242, 233, 0.65)'
        : phase === 'exhale'
          ? 'rgba(130, 155, 130, 0.5)'
          : 'rgba(130, 155, 130, 0.3)';

  const displayCount = Math.max(1, Math.ceil(remainingSeconds));

  return (
    <div
      className="relative flex items-center justify-center w-64 h-64 sm:w-80 sm:h-80 select-none"
      role="status"
      aria-live="polite"
      aria-label={`${phaseLabel}${phase !== 'idle' ? `, ${displayCount} seconds` : ''}`}
    >
      {/* Outer soft halo */}
      <div
        className="absolute inset-0 rounded-full pointer-events-none"
        style={{
          transform: `scale(${haloScale})`,
          transition: `transform ${transitionMs}ms ${easing}, background-color 600ms ease`,
          background:
            phase === 'inhale' || phase === 'hold-in'
              ? 'radial-gradient(circle, rgba(130,155,130,0.22) 0%, rgba(16,39,29,0) 70%)'
              : 'radial-gradient(circle, rgba(36,67,51,0.28) 0%, rgba(16,39,29,0) 70%)',
        }}
      />

      {/* Mid translucent ring */}
      <div
        className="absolute w-52 h-52 sm:w-64 sm:h-64 rounded-full pointer-events-none"
        style={{
          transform: `scale(${targetScale})`,
          transition: `transform ${transitionMs}ms ${easing}, border-color 500ms ease`,
          border: `1.5px solid ${ringBorder}`,
          background: 'rgba(36, 67, 51, 0.35)',
        }}
      />

      {/* Core calm orb */}
      <div
        className="relative z-10 flex flex-col items-center justify-center w-40 h-40 sm:w-48 sm:h-48 rounded-full border"
        style={{
          transform: `scale(${targetScale})`,
          transition: `transform ${transitionMs}ms ${easing}, border-color 500ms ease, box-shadow 600ms ease`,
          background: 'radial-gradient(circle at 35% 30%, #2E5240 0%, #173326 65%, #10271D 100%)',
          borderColor: ringBorder,
          boxShadow:
            phase === 'inhale' || phase === 'hold-in'
              ? '0 0 48px rgba(220, 232, 217, 0.16), inset 0 0 24px rgba(220, 232, 217, 0.08)'
              : '0 0 24px rgba(16, 39, 29, 0.4), inset 0 0 16px rgba(130, 155, 130, 0.06)',
        }}
      >
        <span className="text-[11px] sm:text-xs uppercase tracking-[0.28em] text-mist font-medium">
          {phaseLabel}
        </span>
        {phase !== 'idle' && (
          <span className="text-4xl sm:text-5xl font-light text-ivory tabular-nums mt-1 leading-none">
            {displayCount}
          </span>
        )}
        {instruction && (
          <span className="text-[10px] tracking-[0.16em] text-sage mt-2 uppercase text-center px-4">
            {instruction}
          </span>
        )}
      </div>
    </div>
  );
};
