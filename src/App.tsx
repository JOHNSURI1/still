import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useNightMode } from './hooks/useNightMode';
import { useBreathEngine } from './hooks/useBreathEngine';
import { engine } from './engine/PranaEngine';
import { VideoBackground } from './components/VideoBackground';
import { AudioSession } from './components/AudioSession';
import { BreathingOrb } from './components/BreathingOrb';
import { StillLogo } from './components/StillLogo';
import { InfoModal } from './components/InfoModal';
import { OffboardingModal } from './components/OffboardingModal';
import { Tour } from './components/Tour';
import { DataControls } from './components/DataControls';
import { AudioOutputMode } from './types';
import {
  DURATION_PRESETS,
  MOOD_OPTIONS,
  STILL_CATEGORIES,
  STILL_EXPERIENCES,
  STILL_TECHNIQUES,
  StillTechnique,
  TechniqueCategory,
  getTechniqueById,
} from './data/stillLibrary';
import { summarizeSession, formatClock } from './session/summary';
import {
  postSessionLog,
  fetchMe,
  fetchStats,
  fetchAchievements,
  patchMe,
  AchievementDefinition,
  UserStats,
} from './storage';
import {
  BarChart2,
  Bell,
  BellOff,
  Bookmark,
  Clock,
  Compass,
  Grid,
  Headphones,
  Info,
  Leaf,
  Maximize,
  Minimize,
  Moon,
  Play,
  RotateCcw,
  ShieldCheck,
  Speaker,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';

type StillTab = 'home' | 'techniques' | 'experiences' | 'progress';

const PHASE_META = {
  idle:       { label: 'Ready',  instruction: 'Find a comfortable seat' },
  inhale:     { label: 'Inhale', instruction: 'Breathe in gently' },
  'hold-in':  { label: 'Hold',   instruction: 'Rest softly' },
  exhale:     { label: 'Exhale', instruction: 'Release slowly' },
  'hold-out': { label: 'Rest',   instruction: 'Pause unforced' },
};

const VISUAL_MODE = 'still-forest';
const FAVOURITES_KEY = 'still_favourites_v1';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 18) return 'Good Afternoon';
  return 'Good Evening';
}

function loadFavourites(): string[] {
  try {
    const raw = localStorage.getItem(FAVOURITES_KEY);
    if (!raw) return ['box', 'extended-exhale'];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return ['box', 'extended-exhale'];
  }
}

export default function App() {
  const { isNightMode, toggleNightMode } = useNightMode();

  const [activeTab, setActiveTab] = useState<StillTab>('home');
  const [selectedCategory, setSelectedCategory] = useState<'All' | TechniqueCategory>('All');
  const [selectedMoodId, setSelectedMoodId] = useState<string | null>(null);
  const [detailTechnique, setDetailTechnique] = useState<StillTechnique | null>(null);
  const [durationMinutes, setDurationMinutes] = useState<number>(2);
  const [favourites, setFavourites] = useState<string[]>(loadFavourites);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isBedMuted, setIsBedMuted] = useState(false);
  const [isChimesEnabled, setIsChimesEnabled] = useState(true);
  const [showOffboarding, setShowOffboarding] = useState(false);
  const [newlyEarned, setNewlyEarned] = useState<string[]>([]);
  const [sessionStats, setSessionStats] = useState<UserStats | null>(null);
  const [achievementDefs, setAchievementDefs] = useState<Record<string, AchievementDefinition>>({});
  const [finalStats, setFinalStats] = useState({ minutes: 0, cycles: 0 });
  const [selectedTechnique, setSelectedTechnique] = useState<StillTechnique>(STILL_TECHNIQUES[0]);
  const [audioMode, setAudioMode] = useState<AudioOutputMode>('earphones');
  const [showInfo, setShowInfo] = useState(false);
  const [showTour, setShowTour] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isVideoReady, setIsVideoReady] = useState(true);
  const [statsReloadKey, setStatsReloadKey] = useState(0);

  const handleVideoReady = useCallback((ready: boolean) => setIsVideoReady(ready), []);
  const lockedAudioModeRef = useRef<AudioOutputMode>(audioMode);
  const sessionStartTimeRef = useRef<number | null>(null);
  const sessionDurationMsRef = useRef<number>(2 * 60 * 1000);

  // Warm chime buffers on mount
  useEffect(() => {
    engine.preloadChimes();
  }, []);

  // Load saved preferences from local IndexedDB
  useEffect(() => {
    fetchMe().then((p) => {
      if (p.audio_mode) setAudioMode(p.audio_mode as AudioOutputMode);
      setIsChimesEnabled(p.chimes_enabled);
      if (!p.onboarding_completed) {
        patchMe({ onboarding_completed: true });
      }
    });
  }, []);

  // Persist audio & chime preferences
  useEffect(() => {
    patchMe({ visual_mode: VISUAL_MODE, audio_mode: audioMode, chimes_enabled: isChimesEnabled });
  }, [audioMode, isChimesEnabled]);

  // Persist favourites locally
  useEffect(() => {
    try {
      localStorage.setItem(FAVOURITES_KEY, JSON.stringify(favourites));
    } catch {
      // Ignore storage quota errors
    }
  }, [favourites]);

  // Fullscreen listener
  useEffect(() => {
    const h = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', h);
    return () => document.removeEventListener('fullscreenchange', h);
  }, []);

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  // Hardware-clocked breathing engine
  const { currentPhase, phaseDuration, remainingSeconds, cycles, elapsed } =
    useBreathEngine(isPlaying);

  useEffect(() => {
    engine.setChimesEnabled(isChimesEnabled);
  }, [isChimesEnabled]);

  // Load stats & achievement definitions when idle
  const achievementsFetchedRef = useRef(false);
  useEffect(() => {
    if (!isPlaying && !showOffboarding) {
      fetchStats().then(setSessionStats);
      if (!achievementsFetchedRef.current) {
        achievementsFetchedRef.current = true;
        fetchAchievements().then((res) => {
          if (!res) return;
          const byId: Record<string, AchievementDefinition> = {};
          for (const def of res.definitions) byId[def.id] = def;
          setAchievementDefs(byId);
        });
      }
    }
  }, [isPlaying, showOffboarding, statsReloadKey]);

  const toggleFavourite = (id: string) => {
    setFavourites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const logSessionEnd = async (
    endReason: 'completed' | 'user_stopped',
    engineCycles: number,
  ) => {
    const startedAt = sessionStartTimeRef.current;
    if (!startedAt) return;

    const endedAt = Date.now();
    const summary = summarizeSession({
      pattern: selectedTechnique,
      startedAtMs: startedAt,
      endedAtMs: endedAt,
      targetMs: sessionDurationMsRef.current,
      engineCycles,
    });
    if (!summary) {
      setFinalStats({
        minutes: Math.max(0.1, (endedAt - startedAt) / 60000),
        cycles: engineCycles,
      });
      return;
    }

    setFinalStats({ minutes: summary.durationMinutes, cycles: summary.cycles });
    const bedType = lockedAudioModeRef.current === 'speaker' ? 'isochronic' : 'binaural';

    const sessionResult = await postSessionLog({
      client_recorded_at: new Date(endedAt).toISOString(),
      started_at: new Date(startedAt).toISOString(),
      ended_at: new Date(endedAt).toISOString(),
      duration_minutes: summary.durationMinutes,
      pattern_id: selectedTechnique.id,
      visual_mode: VISUAL_MODE,
      audio_mode: bedType,
      cycles_completed: summary.cycles,
      max_session_depth_reached: null,
      end_reason: endReason,
      is_backdated: false,
      review_rating: null,
      review_text: null,
    });

    if (sessionResult.session_id) {
      setNewlyEarned(sessionResult.newly_earned ?? []);
    }
  };

  const handleSessionComplete = async () => {
    const engineCycles = engine.getState()?.cycles ?? 0;
    engine.stop();
    setIsPlaying(false);
    setShowOffboarding(true);
    await logSessionEnd('completed', engineCycles);
  };

  const startSession = (technique: StillTechnique, minutes: number) => {
    const targetMs = Math.max(60_000, minutes * 60_000);
    setSelectedTechnique(technique);
    setDurationMinutes(minutes);
    setDetailTechnique(null);
    lockedAudioModeRef.current = audioMode;
    sessionStartTimeRef.current = Date.now();
    sessionDurationMsRef.current = targetMs;
    setNewlyEarned([]);

    engine.start(technique, targetMs, {
      chimesEnabled: isChimesEnabled,
      chimeCutoffSec: technique.id === 'sleep' ? 5 * 60 : null,
      onComplete: handleSessionComplete,
    });
    setIsPlaying(true);
  };

  const handleStopSession = async () => {
    const engineCycles = engine.getState()?.cycles ?? 0;
    engine.stop();
    setIsPlaying(false);
    setShowOffboarding(true);
    await logSessionEnd('user_stopped', engineCycles);
  };

  const filteredTechniques = useMemo(() => {
    if (selectedCategory === 'All') return STILL_TECHNIQUES;
    return STILL_TECHNIQUES.filter((t) => t.categories.includes(selectedCategory));
  }, [selectedCategory]);

  const activeMood = MOOD_OPTIONS.find((m) => m.id === selectedMoodId) ?? null;
  const moodRecommendation = activeMood
    ? getTechniqueById(activeMood.recommendedTechniqueId)
    : null;

  const meta = PHASE_META[currentPhase] ?? PHASE_META.idle;
  const totalSessionSec = Math.round(sessionDurationMsRef.current / 1000);
  const remainingSessionSec = Math.max(0, totalSessionSec - Math.floor(elapsed));
  const sessionProgress =
    totalSessionSec > 0 ? Math.min(100, (elapsed / totalSessionSec) * 100) : 0;

  return (
    <div className="relative min-h-screen w-full bg-forest text-ivory overflow-x-hidden">
      {/* Audio bed engine (silent fallback if optional media files are absent) */}
      <AudioSession
        isPlaying={isPlaying}
        isBedMuted={isBedMuted}
        patternId={selectedTechnique.id}
        audioMode={lockedAudioModeRef.current}
      />

      {/* Forest Green background / optional video layer */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <VideoBackground
          patternId={isPlaying ? selectedTechnique.id : 'idle'}
          isNightMode={isNightMode}
          isPlaying={isPlaying}
          onReadyChange={handleVideoReady}
        />
        {!isVideoReady && <div className="absolute inset-0 bg-forest" />}
      </div>

      {/* ── ACTIVE BREATHING SESSION ────────────────────────────────────── */}
      {isPlaying ? (
        <div className="relative z-20 min-h-screen flex flex-col justify-between px-6 py-6 sm:px-10 sm:py-8">
          {/* Top session controls */}
          <header className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-sage">
                {selectedTechnique.patternText}
              </p>
              <h1 className="text-lg sm:text-xl font-light text-ivory">
                {selectedTechnique.label}
              </h1>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsChimesEnabled((v) => !v)}
                className="p-2.5 rounded-full bg-pine/60 border border-sage/20 text-mist hover:bg-pine transition-colors"
                aria-label={isChimesEnabled ? 'Mute chimes' : 'Enable chimes'}
                title={isChimesEnabled ? 'Chimes on' : 'Chimes off'}
              >
                {isChimesEnabled ? <Bell size={18} /> : <BellOff size={18} />}
              </button>
              <button
                type="button"
                onClick={() => setIsBedMuted((v) => !v)}
                className="p-2.5 rounded-full bg-pine/60 border border-sage/20 text-mist hover:bg-pine transition-colors"
                aria-label={isBedMuted ? 'Unmute ambient sound' : 'Mute ambient sound'}
                title={isBedMuted ? 'Ambient muted' : 'Ambient on'}
              >
                {isBedMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </button>
              <button
                type="button"
                onClick={toggleNightMode}
                className="p-2.5 rounded-full bg-pine/60 border border-sage/20 text-mist hover:bg-pine transition-colors"
                aria-label="Toggle dim forest mode"
                title="Dim mode"
              >
                {isNightMode ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <button
                type="button"
                onClick={handleToggleFullscreen}
                className="p-2.5 rounded-full bg-pine/60 border border-sage/20 text-mist hover:bg-pine transition-colors hidden sm:inline-flex"
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
              >
                {isFullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
              </button>
            </div>
          </header>

          {/* Center Breathing Guide */}
          <main className="flex flex-col items-center justify-center my-8">
            <BreathingOrb
              phase={currentPhase}
              phaseDuration={phaseDuration}
              remainingSeconds={remainingSeconds}
              phaseLabel={meta.label}
              instruction={meta.instruction}
            />

            <div className="mt-10 flex items-center gap-6 text-xs tracking-[0.18em] uppercase text-sage">
              <span className="tabular-nums">Cycle {cycles + 1}</span>
              <span className="h-1 w-1 rounded-full bg-sage/50" />
              <span className="tabular-nums">{formatClock(remainingSessionSec)} left</span>
            </div>

            {/* Subtle session progress bar */}
            <div className="w-full max-w-xs h-1 rounded-full bg-pine/80 overflow-hidden mt-4">
              <div
                className="h-full bg-mist/80 transition-all duration-300 ease-out"
                style={{ width: `${sessionProgress}%` }}
              />
            </div>
          </main>

          {/* Bottom session controls */}
          <footer className="flex flex-col items-center gap-3 pb-2">
            <button
              type="button"
              onClick={handleStopSession}
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-pine/80 border border-sage/30 text-ivory hover:bg-pine-soft hover:border-mist/50 transition-colors text-xs uppercase tracking-[0.18em]"
            >
              <RotateCcw size={15} />
              End Session
            </button>
            <p className="text-[11px] text-sage/80 text-center">
              Stop anytime if you feel uncomfortable. Breathe gently.
            </p>
          </footer>
        </div>
      ) : (
        /* ── MAIN APP SHELL (Home / Techniques / Experiences / Progress) ── */
        <div className="relative z-10 min-h-screen flex flex-col">
          {/* Top header */}
          <header className="w-full max-w-4xl mx-auto px-5 sm:px-8 pt-6 pb-3 flex items-center justify-between">
            <StillLogo size={30} />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAudioMode((m) => (m === 'earphones' ? 'speaker' : 'earphones'))}
                className="p-2 rounded-full bg-pine/60 border border-sage/20 text-mist hover:bg-pine transition-colors"
                aria-label={`Audio mode: ${audioMode}`}
                title={audioMode === 'earphones' ? 'Earphones mode' : 'Speaker mode'}
              >
                {audioMode === 'earphones' ? <Headphones size={16} /> : <Speaker size={16} />}
              </button>
              <button
                type="button"
                onClick={toggleNightMode}
                className="p-2 rounded-full bg-pine/60 border border-sage/20 text-mist hover:bg-pine transition-colors"
                aria-label="Toggle night forest mode"
                title="Dim mode"
              >
                {isNightMode ? <Sun size={16} /> : <Moon size={16} />}
              </button>
              <button
                type="button"
                onClick={() => setShowInfo(true)}
                className="p-2 rounded-full bg-pine/60 border border-sage/20 text-mist hover:bg-pine transition-colors"
                aria-label="About Still"
                title="About Still"
              >
                <Info size={16} />
              </button>
            </div>
          </header>

          {/* Main scrollable tab content */}
          <main className="flex-1 w-full max-w-4xl mx-auto px-5 sm:px-8 pb-28 pt-3">
            {/* HOME TAB */}
            {activeTab === 'home' && (
              <div className="space-y-8 animate-in fade-in duration-300">
                {/* Hero Card */}
                <section className="rounded-3xl border border-sage/20 bg-pine/45 backdrop-blur-sm p-7 sm:p-10 text-center flex flex-col items-center">
                  <p className="text-[11px] uppercase tracking-[0.26em] text-sage">
                    {getGreeting()}
                  </p>
                  <h1 className="text-3xl sm:text-4xl font-light text-ivory mt-2 tracking-tight">
                    Take a breath. You’re here.
                  </h1>
                  <p className="text-sm sm:text-base text-mist/80 mt-2 max-w-md">
                    A moment of calm. Anytime.
                  </p>

                  {/* Primary Quick Start / SOS CTA */}
                  <button
                    type="button"
                    data-tour="start"
                    onClick={() => startSession(getTechniqueById('box'), 2)}
                    className="mt-7 inline-flex items-center gap-3 px-8 py-4 rounded-full bg-mist text-forest font-medium hover:bg-ivory transition-all shadow-lg active:scale-[0.98]"
                  >
                    <Play size={18} fill="currentColor" />
                    <span className="text-sm tracking-wide">
                      Breathe with me · 2 min reset
                    </span>
                  </button>

                  <p className="text-[11px] text-sage/90 mt-4">
                    Free · Private · Works offline in your browser
                  </p>
                </section>

                {/* Optional Mood Check-in */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-medium text-ivory">
                      How are you feeling?
                    </h2>
                    <span className="text-xs text-sage">Optional</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {MOOD_OPTIONS.map((mood) => {
                      const active = selectedMoodId === mood.id;
                      return (
                        <button
                          key={mood.id}
                          type="button"
                          onClick={() => setSelectedMoodId(active ? null : mood.id)}
                          className={`px-4 py-2 rounded-full text-xs border transition-colors ${
                            active
                              ? 'bg-mist text-forest border-mist font-medium'
                              : 'bg-pine/45 text-mist border-sage/25 hover:border-mist/50'
                          }`}
                        >
                          {mood.label}
                        </button>
                      );
                    })}
                  </div>

                  {activeMood && moodRecommendation && (
                    <div className="mt-3 p-5 rounded-2xl bg-pine/60 border border-mist/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-in fade-in duration-300">
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.2em] text-sage">
                          Suggested for {activeMood.label}
                        </p>
                        <h3 className="text-lg font-medium text-ivory mt-1">
                          {moodRecommendation.label}{' '}
                          <span className="text-xs text-sage font-normal">
                            ({moodRecommendation.patternText})
                          </span>
                        </h3>
                        <p className="text-sm text-mist/80 mt-1">
                          {activeMood.reason}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          startSession(
                            moodRecommendation,
                            moodRecommendation.defaultDurationMinutes,
                          )
                        }
                        className="shrink-0 px-6 py-2.5 rounded-full bg-mist text-forest text-xs font-medium uppercase tracking-[0.14em] hover:bg-ivory transition-colors"
                      >
                        Start {moodRecommendation.defaultDurationMinutes} min
                      </button>
                    </div>
                  )}
                </section>

                {/* Quick Access / Featured Techniques */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-medium text-ivory">
                      Quick Start Techniques
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('techniques')}
                      className="text-xs text-mist hover:text-ivory underline underline-offset-4"
                    >
                      View all 10
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {STILL_TECHNIQUES.filter((t) => t.isFeatured).map((tech) => {
                      const Icon = tech.icon;
                      return (
                        <button
                          key={tech.id}
                          type="button"
                          onClick={() => {
                            setDurationMinutes(tech.defaultDurationMinutes);
                            setDetailTechnique(tech);
                          }}
                          className="text-left p-5 rounded-2xl bg-pine/50 border border-sage/20 hover:border-mist/45 hover:bg-pine/70 transition-all flex items-start gap-4"
                        >
                          <div className="p-2.5 rounded-xl bg-forest/70 border border-sage/20 text-mist shrink-0">
                            <Icon size={20} />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-base font-medium text-ivory">
                                {tech.label}
                              </span>
                              <span className="text-[11px] px-2 py-0.5 rounded-full bg-forest/60 text-sage border border-sage/20">
                                {tech.patternText}
                              </span>
                            </div>
                            <p className="text-xs text-mist/75 mt-1 line-clamp-2">
                              {tech.description}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              </div>
            )}

            {/* TECHNIQUES TAB */}
            {activeTab === 'techniques' && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-light text-ivory">
                    Breathing Techniques
                  </h1>
                  <p className="text-sm text-sage mt-1">
                    Ten gentle, evidence-informed starting rhythms. Modify comfortably anytime.
                  </p>
                </div>

                {/* Category Filter Pills */}
                <div className="flex flex-wrap gap-2">
                  {STILL_CATEGORIES.map((category) => {
                    const active = selectedCategory === category;
                    return (
                      <button
                        key={category}
                        type="button"
                        onClick={() => setSelectedCategory(category)}
                        className={`px-4 py-2 rounded-full text-xs border transition-colors ${
                          active
                            ? 'bg-mist text-forest border-mist font-medium'
                            : 'bg-pine/45 text-mist border-sage/25 hover:border-mist/45'
                        }`}
                      >
                        {category}
                      </button>
                    );
                  })}
                </div>

                {/* 10 Techniques Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {filteredTechniques.map((tech) => {
                    const Icon = tech.icon;
                    const isFav = favourites.includes(tech.id);
                    return (
                      <div
                        key={tech.id}
                        className="p-5 rounded-2xl bg-pine/50 border border-sage/20 hover:border-mist/40 transition-colors flex flex-col justify-between gap-4"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3.5 min-w-0">
                            <div className="p-2.5 rounded-xl bg-forest/70 border border-sage/20 text-mist shrink-0">
                              <Icon size={18} />
                            </div>
                            <div className="min-w-0">
                              <h2 className="text-base font-medium text-ivory">
                                {tech.label}
                              </h2>
                              <p className="text-xs text-sage mt-0.5">
                                {tech.patternText} · {tech.difficulty}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleFavourite(tech.id)}
                            className={`p-2 rounded-full transition-colors ${
                              isFav
                                ? 'text-mist bg-forest/80'
                                : 'text-sage hover:text-ivory'
                            }`}
                            aria-label={isFav ? `Remove ${tech.label} from favourites` : `Save ${tech.label} to favourites`}
                          >
                            <Bookmark size={16} fill={isFav ? 'currentColor' : 'none'} />
                          </button>
                        </div>

                        <p className="text-xs text-mist/80 leading-relaxed">
                          {tech.summary}
                        </p>

                        <div className="flex items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setDurationMinutes(tech.defaultDurationMinutes);
                              setDetailTechnique(tech);
                            }}
                            className="flex-1 py-2.5 rounded-full border border-sage/30 text-xs text-mist hover:text-ivory hover:border-mist/50 transition-colors"
                          >
                            Learn More
                          </button>
                          <button
                            type="button"
                            onClick={() => startSession(tech, tech.defaultDurationMinutes)}
                            className="flex-1 py-2.5 rounded-full bg-mist text-forest font-medium text-xs hover:bg-ivory transition-colors"
                          >
                            Start · {tech.defaultDurationMinutes} min
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* EXPERIENCES TAB */}
            {activeTab === 'experiences' && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-light text-ivory">
                    Experiences
                  </h1>
                  <p className="text-sm text-sage mt-1">
                    Guided breathing sessions shaped around real-life moments.
                  </p>
                </div>

                <div className="space-y-3.5">
                  {STILL_EXPERIENCES.map((exp) => {
                    const tech = getTechniqueById(exp.techniqueId);
                    return (
                      <div
                        key={exp.id}
                        className="p-6 rounded-2xl bg-pine/55 border border-sage/20 hover:border-mist/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <p className="text-[11px] uppercase tracking-[0.2em] text-sage">
                            {exp.accent} · {tech.label}
                          </p>
                          <h2 className="text-lg font-medium text-ivory">
                            {exp.title}
                          </h2>
                          <p className="text-sm text-mist/80 max-w-xl">
                            {exp.subtitle}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => startSession(tech, exp.durationMinutes)}
                          className="shrink-0 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-mist text-forest font-medium text-xs uppercase tracking-[0.14em] hover:bg-ivory transition-colors"
                        >
                          <Play size={14} fill="currentColor" />
                          {exp.durationMinutes} min
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* PROGRESS TAB */}
            {activeTab === 'progress' && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-light text-ivory">
                      Your Progress
                    </h1>
                    <p className="text-sm text-sage mt-1">
                      Every calm minute counts. Stored privately on this device.
                    </p>
                  </div>
                  <Link
                    to="/achievements"
                    className="px-4 py-2 rounded-full border border-sage/30 text-xs uppercase tracking-[0.16em] text-mist hover:text-ivory hover:border-mist/60 transition-colors"
                  >
                    ✦ Achievements
                  </Link>
                </div>

                {/* Stat Cards */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-5 rounded-2xl bg-pine/55 border border-sage/20 text-center">
                    <p className="text-2xl sm:text-3xl font-light text-ivory tabular-nums">
                      {sessionStats?.lifetime_sessions_completed ?? 0}
                    </p>
                    <p className="text-[11px] uppercase tracking-[0.16em] text-sage mt-1">
                      Sessions
                    </p>
                  </div>
                  <div className="p-5 rounded-2xl bg-pine/55 border border-sage/20 text-center">
                    <p className="text-2xl sm:text-3xl font-light text-ivory tabular-nums">
                      {Math.round(sessionStats?.lifetime_minutes ?? 0)}
                    </p>
                    <p className="text-[11px] uppercase tracking-[0.16em] text-sage mt-1">
                      Minutes
                    </p>
                  </div>
                  <div className="p-5 rounded-2xl bg-pine/55 border border-sage/20 text-center">
                    <p className="text-2xl sm:text-3xl font-light text-ivory tabular-nums">
                      {sessionStats?.session_streak_days ?? 0}
                    </p>
                    <p className="text-[11px] uppercase tracking-[0.16em] text-sage mt-1">
                      Day Streak
                    </p>
                  </div>
                </div>

                {/* Saved Favourites */}
                <section className="p-6 rounded-2xl bg-pine/45 border border-sage/20 space-y-3">
                  <h2 className="text-sm font-medium uppercase tracking-[0.16em] text-sage">
                    Saved Favourites
                  </h2>
                  {favourites.length === 0 ? (
                    <p className="text-sm text-mist/70">
                      Tap the bookmark icon on any technique to save it here for quick access.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {favourites.map((id) => {
                        const tech = getTechniqueById(id);
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => startSession(tech, tech.defaultDurationMinutes)}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-forest/70 border border-sage/25 text-xs text-ivory hover:border-mist/50 transition-colors"
                          >
                            <Play size={12} fill="currentColor" />
                            {tech.label} ({tech.defaultDurationMinutes}m)
                          </button>
                        );
                      })}
                    </div>
                  )}
                </section>

                {/* Privacy & Local Data Controls */}
                <section className="p-6 rounded-2xl bg-pine/45 border border-sage/20 space-y-4">
                  <div className="flex items-center gap-2 text-mist">
                    <ShieldCheck size={18} />
                    <h2 className="text-sm font-medium">Privacy & Local Data</h2>
                  </div>
                  <p className="text-xs text-sage leading-relaxed">
                    Still has no accounts, no ads, and no cloud tracking. Your sessions live
                    in your browser’s IndexedDB storage. Export a backup anytime.
                  </p>
                  <DataControls onImported={() => setStatsReloadKey((k) => k + 1)} />
                </section>
              </div>
            )}
          </main>

          {/* Bottom Tab Navigation Bar */}
          <nav
            aria-label="Primary navigation"
            className="fixed bottom-0 inset-x-0 z-30 bg-forest-deep/90 backdrop-blur-md border-t border-sage/20"
          >
            <div className="max-w-lg mx-auto grid grid-cols-4 h-16">
              {(
                [
                  { id: 'home', label: 'Home', Icon: Leaf },
                  { id: 'techniques', label: 'Techniques', Icon: Grid },
                  { id: 'experiences', label: 'Experiences', Icon: Compass },
                  { id: 'progress', label: 'Progress', Icon: BarChart2 },
                ] as const
              ).map(({ id, label, Icon }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTab(id)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex flex-col items-center justify-center gap-1 transition-colors ${
                      active ? 'text-ivory' : 'text-sage hover:text-mist'
                    }`}
                  >
                    <Icon size={19} strokeWidth={active ? 2.2 : 1.7} />
                    <span className="text-[10px] tracking-wide font-medium">
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>
        </div>
      )}

      {/* ── TECHNIQUE DETAIL MODAL ──────────────────────────────────────── */}
      {detailTechnique && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-forest-deep/85 backdrop-blur-md p-0 sm:p-4 animate-in fade-in duration-200"
          onClick={() => setDetailTechnique(null)}
        >
          <div
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-forest border border-sage/25 p-6 sm:p-8 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-sage">
                  {detailTechnique.patternText} · {detailTechnique.difficulty}
                </p>
                <h2 className="text-2xl font-light text-ivory mt-1">
                  {detailTechnique.label}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDetailTechnique(null)}
                className="p-2 rounded-full text-sage hover:text-ivory hover:bg-pine/60"
                aria-label="Close details"
              >
                <X size={20} />
              </button>
            </div>

            <p className="text-sm text-mist/85 leading-relaxed">
              {detailTechnique.summary}
            </p>

            <div className="p-4 rounded-2xl bg-pine/45 border border-sage/20 space-y-1">
              <p className="text-[11px] uppercase tracking-[0.18em] text-sage">
                When to use
              </p>
              <p className="text-sm text-ivory/90">{detailTechnique.whenToUse}</p>
            </div>

            <div className="space-y-2">
              <p className="text-[11px] uppercase tracking-[0.18em] text-sage">
                How to practice
              </p>
              <ol className="space-y-2 list-decimal list-inside text-sm text-mist/85 leading-relaxed">
                {detailTechnique.instructions.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] text-sage">
                <Clock size={13} />
                Choose duration
              </div>
              <div className="grid grid-cols-4 gap-2">
                {DURATION_PRESETS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setDurationMinutes(m)}
                    className={`py-2.5 rounded-xl text-xs border transition-colors ${
                      durationMinutes === m
                        ? 'bg-mist text-forest border-mist font-medium'
                        : 'bg-pine/45 text-mist border-sage/25 hover:border-mist/50'
                    }`}
                  >
                    {m} min
                  </button>
                ))}
              </div>
            </div>

            <p className="text-xs text-sage/90 p-3.5 rounded-xl bg-pine/40 border border-sage/15 leading-relaxed">
              Safety note: {detailTechnique.safetyNote}
            </p>

            <button
              type="button"
              onClick={() => startSession(detailTechnique, durationMinutes)}
              className="w-full py-3.5 rounded-full bg-mist text-forest font-medium text-sm tracking-wide hover:bg-ivory transition-colors inline-flex items-center justify-center gap-2"
            >
              <Play size={16} fill="currentColor" />
              Start {durationMinutes}-Minute Session
            </button>
          </div>
        </div>
      )}

      {/* ── MODALS ──────────────────────────────────────────────────────── */}
      {showOffboarding && (
        <OffboardingModal
          finalStats={finalStats}
          newlyEarned={newlyEarned}
          achievementDefs={achievementDefs}
          onDismiss={() => {
            setShowOffboarding(false);
            setNewlyEarned([]);
            setStatsReloadKey((k) => k + 1);
          }}
        />
      )}

      {showInfo && (
        <InfoModal
          onClose={() => setShowInfo(false)}
          onReplayTour={() => {
            setShowInfo(false);
            setActiveTab('home');
            setShowTour(true);
          }}
        />
      )}

      {showTour && (
        <Tour
          onClose={() => {
            setShowTour(false);
            patchMe({ tutorial_completed: true });
          }}
        />
      )}
    </div>
  );
}