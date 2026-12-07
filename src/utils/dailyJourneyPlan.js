// ==============================================================================
// Evidence-Based Daily Articulation Task Generator (Horizontal Stepper Engine)
// Builds a clinically ordered Day X: Task 1 -> Task 10 sequence by reusing all
// existing drills (Breath -> SOVT -> Articulators -> Phonemes -> Prosody ->
// Lexicon -> Cognitive Framework -> Timed Delivery -> AI Clinical Audit -> Lock-In)
// ==============================================================================

import {
  BREATHING_EXERCISES,
  PITCH_AND_PROJECTION_DRILLS,
  ARTICULATOR_GYMNASTICS,
  WM_TONGUE_TWISTERS,
  ORATORY_VARIETY_PASSAGES
} from '../data/referenceBooksData';
import { VOCAL_FOUNDATIONS } from '../data/vocalFoundationsData';
import { getDailyWordsForDay } from '../data/executiveVocabulary';

export const STANDARD_WPM_RANGE = { min: 130, max: 155 };

export function getMilestoneForDay(dayNumber, trackId = 'executive') {
  if (dayNumber === 1) {
    return {
      badge: 'Day 1 Milestone',
      title: 'Day 1 Baseline & Diagnostic',
      description:
        trackId === 'executive'
          ? 'Record your Day 1 Baseline Audio (in Roadmap or Task 8) and draft your 90-second Tell Me About Yourself opening.'
          : 'Record your Day 1 Baseline Audio so you can hear your objective transformation on Day 14 and Day 28.',
      recommendedLab: trackId === 'executive' ? 'builder' : 'pathologist'
    };
  }
  if (dayNumber === 7) {
    return {
      badge: 'Week 1 Milestone',
      title: 'Week 1 AU Speech Pathologist Clinical Audit',
      description:
        'Upload or record today’s delivery in the AU Speech Pathologist studio (Gemini native audio) for your 3-page phonetic & mouth-mechanics review.',
      recommendedLab: 'pathologist'
    };
  }
  if (dayNumber === 14) {
    return {
      badge: 'Midpoint Milestone',
      title: 'Midpoint Before/After Check-In & Vocab Quiz',
      description:
        'Compare your Day 14 voice against your Day 1 Baseline recording and test your retention in the Boardroom Lexicon Quiz.',
      recommendedLab: 'vocabulary'
    };
  }
  if (dayNumber === 21) {
    return {
      badge: 'Week 3 Milestone',
      title: 'Week 3 Clinical Audit & Speech Profile Re-Test',
      description:
        'Run a fresh AU Speech Pathologist review and re-score your 24-Point Speech Profile to pinpoint your final week priorities.',
      recommendedLab: 'pathologist'
    };
  }
  if (dayNumber === 28) {
    return {
      badge: 'Graduation Milestone',
      title: 'Day 28 Final Baseline & Graduation Audit',
      description:
        'Record your Day 28 After-Check-In, compare side-by-side with Day 1, and unlock your ExecutiveVoice Graduation Certificate.',
      recommendedLab: 'pathologist'
    };
  }
  return null;
}

/**
 * Generates the ordered horizontal task sequence for a given day.
 * dailyMinutes: 5 (Express 5-task), 9 (Standard 10-task: 8 Core + Opt AI + Lock-In), 15+ (Full 10-task Mastery)
 */
export function getDailyTasksForDay({ trackId = 'executive', dayData, dailyMinutes = 9 }) {
  const dayNum = dayData?.day || 1;
  const idx = Math.max(0, dayNum - 1);

  const breathingDrill = BREATHING_EXERCISES[idx % BREATHING_EXERCISES.length];
  const resonanceDrill = PITCH_AND_PROJECTION_DRILLS[idx % PITCH_AND_PROJECTION_DRILLS.length];

  const lipDrills = ARTICULATOR_GYMNASTICS?.lips?.drills || [];
  const tongueDrills = ARTICULATOR_GYMNASTICS?.tongue?.drills || [];
  const jawDrills = ARTICULATOR_GYMNASTICS?.jaw?.drills || [];
  const todayArticulators = [
    { group: 'Lips', ...(lipDrills[idx % Math.max(1, lipDrills.length)] || {}) },
    { group: 'Tongue', ...(tongueDrills[idx % Math.max(1, tongueDrills.length)] || {}) },
    { group: 'Jaw', ...(jawDrills[idx % Math.max(1, jawDrills.length)] || {}) }
  ].filter((d) => d.title);

  const todayTwister = WM_TONGUE_TWISTERS[idx % WM_TONGUE_TWISTERS.length];
  const todayFoundation = VOCAL_FOUNDATIONS[idx % VOCAL_FOUNDATIONS.length];
  const todayWords = getDailyWordsForDay(dayNum);
  const milestone = getMilestoneForDay(dayNum, trackId);
  const todayOratory = dayNum === 18 ? ORATORY_VARIETY_PASSAGES[0] : null;

  const isMasteryMode = Number(dailyMinutes) >= 15;
  const isExpressMode = Number(dailyMinutes) <= 5;
  const frameworkTitle =
    typeof dayData?.framework === 'string'
      ? dayData.framework
      : dayData?.framework?.name || 'Executive Framing';

  const allTasks = [
    {
      id: 1,
      shortTitle: 'Breath',
      title: 'Diaphragm & Posture Reset',
      phase: 'Warm-Up',
      durationSec: 30,
      durationLabel: '30s',
      required: true,
      kind: 'breath',
      why: 'Grounds subglottal airflow and drops laryngeal tension before speaking.',
      payload: { drill: breathingDrill }
    },
    {
      id: 2,
      shortTitle: 'Resonance',
      title: 'SOVT & Forward Resonance',
      phase: 'Warm-Up',
      durationSec: 30,
      durationLabel: '30s',
      required: true,
      kind: 'resonance',
      why: 'Warms vocal folds safely via forward resonance hum & projection without throat strain.',
      payload: { drill: resonanceDrill }
    },
    {
      id: 3,
      shortTitle: 'Mouth Gym',
      title: 'Articulator Gymnastics (Lips, Tongue & Jaw)',
      phase: 'Articulators',
      durationSec: 60,
      durationLabel: '1m',
      required: true,
      kind: 'articulators',
      why: 'Loosens lazy lips, tight jaw, and sluggish tongue tip for crisp word endings.',
      payload: { drills: todayArticulators }
    },
    {
      id: 4,
      shortTitle: dayNum === 18 ? 'Oratory' : 'Twister',
      title: dayNum === 18 ? 'Classic Oratory Cadence Drill' : 'Phoneme Precision Tongue Twister',
      phase: 'Articulators',
      durationSec: 60,
      durationLabel: '1m',
      required: true,
      kind: 'twister',
      why: 'Blocked high-clarity repetitions lock in consonant cluster and plosive precision.',
      payload: { twister: todayTwister, oratory: todayOratory }
    },
    {
      id: 5,
      shortTitle: 'Vocal Pillar',
      title: `Vocal Calibration: ${todayFoundation.title}`,
      phase: 'Prosody',
      durationSec: 90,
      durationLabel: '1.5m',
      required: true,
      kind: 'foundation',
      why: 'Prevents monotone delivery by layering executive prosody onto crisp articulation.',
      payload: { foundation: todayFoundation }
    },
    {
      id: 6,
      shortTitle: 'Lexicon (3)',
      title: 'Executive Lexicon: 3 Daily Words',
      phase: 'Lexicon',
      durationSec: 90,
      durationLabel: '1.5m',
      required: true,
      kind: 'lexicon',
      why: 'Stabilizes word-level coarticulation while upgrading manager phrasing to executive language.',
      payload: { words: todayWords }
    },
    {
      id: 7,
      shortTitle: 'Framework',
      title: `Structure & Prep: ${frameworkTitle}`,
      phase: 'Structure',
      durationSec: 90,
      durationLabel: '1.5m',
      required: true,
      kind: 'framework',
      why: 'Reduces cognitive load before speaking so your brain can focus on vocal clarity.',
      milestone: dayNum === 1 && trackId === 'executive' ? milestone : null,
      payload: { dayData, trackId }
    },
    {
      id: 8,
      shortTitle: 'Record',
      title: 'Timed Executive Delivery & 5-Pillar Audit',
      phase: 'Transfer',
      durationSec: 120,
      durationLabel: '2m',
      required: true,
      kind: 'record',
      why: 'Transfers motor-speech precision into real-time spontaneous executive delivery (130–155 WPM).',
      milestone: dayNum === 1 || dayNum === 28 ? milestone : null,
      payload: { dayData }
    },
    {
      id: 9,
      shortTitle: milestone ? 'Milestone AI' : 'AI Audit',
      title: milestone ? milestone.title : 'AI Clinical & Executive Panel Audit (Optional)',
      phase: 'Deep-Dive',
      durationSec: 180,
      durationLabel: '2–3m',
      required: isMasteryMode,
      optional: !isMasteryMode,
      kind: 'ai_audit',
      why: 'External clinical feedback catches blind spots in vowels, consonant endings, and executive altitude.',
      milestone,
      payload: { dayData, milestone }
    },
    {
      id: 10,
      shortTitle: 'Lock-In',
      title: 'Self-Monitoring Playback & Daily Lock-In',
      phase: 'Closure',
      durationSec: 30,
      durationLabel: '30s',
      required: true,
      kind: 'lockin',
      why: 'Auditory self-monitoring and 1 written micro-fix drive lasting neuroplastic retention.',
      payload: { dayData }
    }
  ];

  if (isExpressMode) {
    // 5-minute Express Mode: Tasks 1, 4, 6, 8, 10 (renumbered displayStep 1..5, keeping stable ids)
    const expressIds = new Set([1, 4, 6, 8, 10]);
    return allTasks
      .filter((t) => expressIds.has(t.id))
      .map((t, i) => ({ ...t, stepNumber: i + 1 }));
  }

  return allTasks.map((t, i) => ({ ...t, stepNumber: i + 1 }));
}

export function isDayCompleteByTasks(tasks, completedTaskIds) {
  const doneSet = new Set(completedTaskIds || []);
  const requiredTasks = tasks.filter((t) => t.required);
  return requiredTasks.length > 0 && requiredTasks.every((t) => doneSet.has(t.id));
}
