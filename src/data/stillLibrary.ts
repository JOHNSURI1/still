import { BreathPattern } from '../types';
import {
  Activity,
  Box,
  Compass,
  Feather,
  Footprints,
  Heart,
  Moon,
  Sparkles,
  Sun,
  Wind,
} from 'lucide-react';

export type TechniqueCategory = 'Calm & Relax' | 'Focus' | 'Sleep' | 'Everyday' | 'Energise';

export interface StillTechnique extends BreathPattern {
  categories: TechniqueCategory[];
  patternText: string;
  difficulty: 'Beginner' | 'Gentle' | 'Intermediate';
  defaultDurationMinutes: number;
  summary: string;
  whenToUse: string;
  instructions: string[];
  safetyNote: string;
  isFeatured?: boolean;
}

export interface StillExperience {
  id: string;
  title: string;
  subtitle: string;
  durationMinutes: number;
  techniqueId: string;
  accent: string;
}

export interface MoodOption {
  id: string;
  label: string;
  recommendedTechniqueId: string;
  reason: string;
}

/**
 * Initial 10 Still breathing techniques from the Product Specification.
 * Timings are comfortable starting configurations, not medical prescriptions.
 * Existing Fathom IDs ('box', 'sleep', 'resonance') are preserved for
 * seamless compatibility with stored sessions and achievements.
 */
export const STILL_TECHNIQUES: StillTechnique[] = [
  {
    id: 'box',
    label: 'Box Breathing',
    description: 'Structured rhythm for focus and composure.',
    summary: 'An even four-part breath to steady attention and ease everyday tension.',
    whenToUse: 'Before an important meeting, while feeling scattered, or to regain composure.',
    patternText: '4 – 4 – 4 – 4',
    difficulty: 'Beginner',
    defaultDurationMinutes: 2,
    categories: ['Focus', 'Calm & Relax', 'Everyday'],
    icon: Box,
    isFeatured: true,
    durations: { idle: 0, inhale: 4, 'hold-in': 4, exhale: 4, 'hold-out': 4 },
    instructions: [
      'Sit comfortably with your shoulders relaxed and your jaw unclenched.',
      'Inhale gently through your nose for 4 seconds.',
      'Rest comfortably at the top of the breath for 4 seconds.',
      'Exhale softly for 4 seconds, then pause for 4 seconds before repeating.',
    ],
    safetyNote: 'Keep breath holds light and unforced. If holding feels uncomfortable, switch to Extended Exhale or Equal Breathing.',
  },
  {
    id: 'extended-exhale',
    label: 'Extended Exhale',
    description: 'Gentle relaxation with a longer comfortable exhale.',
    summary: 'Lengthens the exhale slightly with no breath hold, encouraging the body to settle.',
    whenToUse: 'When you feel tense, rushed, or want a simple calming reset without holds.',
    patternText: '4 – 6',
    difficulty: 'Beginner',
    defaultDurationMinutes: 2,
    categories: ['Calm & Relax', 'Everyday', 'Sleep'],
    icon: Wind,
    isFeatured: true,
    durations: { idle: 0, inhale: 4, 'hold-in': 0, exhale: 6, 'hold-out': 0 },
    instructions: [
      'Rest your hands loosely in your lap and soften your gaze.',
      'Breathe in quietly through your nose for 4 seconds.',
      'Let the breath flow out slowly and smoothly for 6 seconds.',
      'Continue at an easy pace without straining.',
    ],
    safetyNote: 'Never force the exhale completely empty; keep the rhythm gentle and stop if you feel lightheaded.',
  },
  {
    id: 'sleep',
    label: '4–7–8 Breathing',
    description: 'Unwind deeply with a slow, quiet exhale.',
    summary: 'A slower evening relaxation rhythm often used to wind down before rest.',
    whenToUse: 'In the evening, before sleep, or after a demanding day.',
    patternText: '4 – 7 – 8',
    difficulty: 'Intermediate',
    defaultDurationMinutes: 5,
    categories: ['Sleep', 'Calm & Relax'],
    icon: Moon,
    isFeatured: true,
    durations: { idle: 0, inhale: 4, 'hold-in': 7, exhale: 8, 'hold-out': 0 },
    instructions: [
      'Settle into a comfortable seated or lying position.',
      'Inhale softly through your nose for 4 seconds.',
      'Hold gently for up to 7 seconds — shorten if needed.',
      'Exhale slowly and completely for 8 seconds.',
    ],
    safetyNote: 'The 7-second hold is optional. If it feels strenuous, try Extended Exhale (4–6) instead.',
  },
  {
    id: 'resonance',
    label: 'Equal Breathing',
    description: 'Balanced, steady rhythm for calm clarity.',
    summary: 'Matches inhale and exhale length for a smooth, grounded cadence.',
    whenToUse: 'Any time you want a balanced daily check-in or steady focus.',
    patternText: '5 – 5',
    difficulty: 'Beginner',
    defaultDurationMinutes: 5,
    categories: ['Everyday', 'Focus', 'Calm & Relax'],
    icon: Activity,
    isFeatured: true,
    durations: { idle: 0, inhale: 5, 'hold-in': 0, exhale: 5, 'hold-out': 0 },
    instructions: [
      'Sit upright yet relaxed.',
      'Inhale evenly through your nose for 5 seconds.',
      'Exhale at the exact same gentle pace for 5 seconds.',
      'Notice the smooth turning point between each breath.',
    ],
    safetyNote: 'Adjust slightly faster (4–4) if 5 seconds feels too slow at first.',
  },
  {
    id: 'cyclic-sighing',
    label: 'Cyclic Sighing',
    description: 'Short reset with a gentle double inhale and long exhale.',
    summary: 'A soft inhale, a tiny top-up sip of air, and an unhurried sigh out.',
    whenToUse: 'When you need a quick 1–2 minute reset between tasks or after stress.',
    patternText: '2 + 1 – 6',
    difficulty: 'Beginner',
    defaultDurationMinutes: 2,
    categories: ['Calm & Relax', 'Everyday', 'Energise'],
    icon: Sparkles,
    durations: { idle: 0, inhale: 3, 'hold-in': 1, exhale: 6, 'hold-out': 0 },
    instructions: [
      'Take a gentle inhale through your nose (about two-thirds full).',
      'Pause briefly and take one small, easy top-up breath.',
      'Release a long, quiet exhale through your mouth or nose for about 6 seconds.',
    ],
    safetyNote: 'Do not force the inhale. Keep both the top-up sip and the sigh soft and comfortable.',
  },
  {
    id: 'diaphragmatic',
    label: 'Diaphragmatic Breathing',
    description: 'Natural, slow abdominal breathing awareness.',
    summary: 'Invites the breath low into the belly so the shoulders stay soft and relaxed.',
    whenToUse: 'As a foundational daily practice or to notice and release shoulder tension.',
    patternText: '4 – 5',
    difficulty: 'Beginner',
    defaultDurationMinutes: 5,
    categories: ['Everyday', 'Calm & Relax'],
    icon: Feather,
    durations: { idle: 0, inhale: 4, 'hold-in': 0, exhale: 5, 'hold-out': 0 },
    instructions: [
      'Place one hand lightly on your chest and the other on your belly.',
      'Breathe in slowly through your nose, letting the lower hand rise gently.',
      'Exhale softly and feel the belly settle back down.',
    ],
    safetyNote: 'Avoid pushing your belly out forcefully; let the motion stay natural and effortless.',
  },
  {
    id: 'pursed-lip',
    label: 'Pursed-Lip Breathing',
    description: 'Controlled, gentle exhalation to slow down.',
    summary: 'Pairs a quiet nasal inhale with a slower exhale through softly parted lips.',
    whenToUse: 'When feeling out of breath from rushing or wanting a clear, steady exhale.',
    patternText: '3 – 6',
    difficulty: 'Beginner',
    defaultDurationMinutes: 2,
    categories: ['Calm & Relax', 'Everyday'],
    icon: Compass,
    durations: { idle: 0, inhale: 3, 'hold-in': 0, exhale: 6, 'hold-out': 0 },
    instructions: [
      'Relax your neck and shoulders.',
      'Inhale gently through your nose for 3 seconds.',
      'Purse your lips lightly as if cooling tea, and exhale smoothly for 6 seconds.',
    ],
    safetyNote: 'Keep the exhale easy and unforced. Stop and breathe normally if you feel dizzy.',
  },
  {
    id: 'alternate-nostril',
    label: 'Alternate Nostril',
    description: 'Traditional unforced practice for balance and clarity.',
    summary: 'A calm, structured rhythm alternating gently between left and right nostrils.',
    whenToUse: 'Midday reset, before creative work, or during quiet reflection.',
    patternText: '4 – 2 – 4 – 2',
    difficulty: 'Gentle',
    defaultDurationMinutes: 5,
    categories: ['Focus', 'Calm & Relax', 'Energise'],
    icon: Sun,
    durations: { idle: 0, inhale: 4, 'hold-in': 2, exhale: 4, 'hold-out': 2 },
    instructions: [
      'Rest your right thumb gently beside your right nostril and ring finger near your left.',
      'Inhale softly through one side for 4 seconds, pause briefly, and exhale gently through the other.',
      'Switch sides smoothly at the end of each exhale.',
    ],
    safetyNote: 'If you have nasal congestion, practice the same calm rhythm using both nostrils comfortably.',
  },
  {
    id: 'walking-breathing',
    label: 'Walking Breathing',
    description: 'Mindful movement coordinated loosely with steps.',
    summary: 'A relaxed, unforced rhythm designed to pair with a gentle indoor or outdoor walk.',
    whenToUse: 'During a walking break, away from your desk, or when sitting still feels restless.',
    patternText: '4 – 6',
    difficulty: 'Beginner',
    defaultDurationMinutes: 5,
    categories: ['Energise', 'Everyday'],
    icon: Footprints,
    durations: { idle: 0, inhale: 4, 'hold-in': 0, exhale: 6, 'hold-out': 0 },
    instructions: [
      'Walk at an easy, natural pace.',
      'Let your inhale span roughly 3–4 relaxed steps.',
      'Let your exhale flow over 4–6 steps without forcing your stride.',
    ],
    safetyNote: 'Keep your eyes on your path and pause the timer whenever crossing streets or navigating stairs.',
  },
  {
    id: 'resonance-style',
    label: 'Resonance-Style',
    description: 'Slow rhythmic breathing (~5–6 breaths per minute).',
    summary: 'An unhurried, wave-like breath aimed at steady comfort and ease.',
    whenToUse: 'For longer unhurried sessions of restorative calm.',
    patternText: '5.5 – 5.5',
    difficulty: 'Beginner',
    defaultDurationMinutes: 10,
    categories: ['Calm & Relax', 'Focus', 'Sleep'],
    icon: Heart,
    durations: { idle: 0, inhale: 5.5, 'hold-in': 0, exhale: 5.5, 'hold-out': 0 },
    instructions: [
      'Settle your posture and soften your gaze toward the breathing guide.',
      'Inhale smoothly for about 5.5 seconds.',
      'Exhale smoothly for about 5.5 seconds with no sharp pauses.',
    ],
    safetyNote: 'Everyone has a slightly different comfortable pace; adjust to 5–5 or 4–6 if 5.5 feels too long.',
  },
];

export const STILL_CATEGORIES: ('All' | TechniqueCategory)[] = [
  'All',
  'Calm & Relax',
  'Focus',
  'Sleep',
  'Everyday',
  'Energise',
];

export const STILL_EXPERIENCES: StillExperience[] = [
  {
    id: 'morning-reset',
    title: 'Morning Reset',
    subtitle: 'Begin the day clear-headed and unhurried with balanced breathing.',
    durationMinutes: 5,
    techniqueId: 'resonance',
    accent: 'Energise & Balance',
  },
  {
    id: 'before-meeting',
    title: 'Before a Meeting',
    subtitle: 'Two minutes of steady Box Breathing to arrive calm and focused.',
    durationMinutes: 2,
    techniqueId: 'box',
    accent: 'Focus & Composure',
  },
  {
    id: 'after-stressful-day',
    title: 'After a Stressful Day',
    subtitle: 'Release tension with a longer, unhurried exhale and zero holds.',
    durationMinutes: 5,
    techniqueId: 'extended-exhale',
    accent: 'Calm & Release',
  },
  {
    id: 'five-minute-break',
    title: 'Five-Minute Screen Break',
    subtitle: 'Soften your gaze and step back with gentle cyclic sighing.',
    durationMinutes: 5,
    techniqueId: 'cyclic-sighing',
    accent: 'Quick Reset',
  },
  {
    id: 'prepare-for-sleep',
    title: 'Prepare for Sleep',
    subtitle: 'A quiet, slow wind-down rhythm to let the day settle.',
    durationMinutes: 10,
    techniqueId: 'sleep',
    accent: 'Evening Rest',
  },
];

export const MOOD_OPTIONS: MoodOption[] = [
  {
    id: 'anxious',
    label: 'Anxious',
    recommendedTechniqueId: 'extended-exhale',
    reason: 'A longer, unforced exhale with no breath holds helps you settle gently.',
  },
  {
    id: 'stressed',
    label: 'Stressed',
    recommendedTechniqueId: 'cyclic-sighing',
    reason: 'Gentle double inhales followed by a long sigh out offer a quick reset.',
  },
  {
    id: 'overwhelmed',
    label: 'Overwhelmed',
    recommendedTechniqueId: 'box',
    reason: 'An even four-part count gives your mind one simple anchor.',
  },
  {
    id: 'tired',
    label: 'Tired',
    recommendedTechniqueId: 'resonance',
    reason: 'A steady, balanced pace refreshes focus without straining.',
  },
  {
    id: 'restless',
    label: 'Restless',
    recommendedTechniqueId: 'walking-breathing',
    reason: 'Pairing gentle breathing with easy movement releases nervous energy.',
  },
  {
    id: 'focused',
    label: 'Focused',
    recommendedTechniqueId: 'alternate-nostril',
    reason: 'A calm, structured alternation supports clear, steady attention.',
  },
  {
    id: 'okay',
    label: 'Feeling okay',
    recommendedTechniqueId: 'diaphragmatic',
    reason: 'Slow abdominal breathing maintains a grounded, relaxed baseline.',
  },
];

export const DURATION_PRESETS = [1, 2, 5, 10] as const;

export function getTechniqueById(id: string): StillTechnique {
  return STILL_TECHNIQUES.find((t) => t.id === id) ?? STILL_TECHNIQUES[0];
}
