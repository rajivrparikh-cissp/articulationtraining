// ==============================================================================
// 4-Stage Onboarding Diagnostic Question Bank & Personalization Engine
// Modeled after the 46-screen onboarding flow:
// Stage 1: Profile (5 questions)
// Stage 2: Challenges (6 Likert statements)
// Stage 3: Goals & Blockers (4 questions)
// Stage 4: Plan Calibration Micro-Reflections (4 Yes/No prompts)
// ==============================================================================

export const LIKERT_OPTIONS = [
  { value: 1, label: 'Strongly disagree', icon: '✖️' },
  { value: 2, label: 'Somewhat disagree', icon: '👎' },
  { value: 3, label: 'Neutral', icon: '➖' },
  { value: 4, label: 'Somewhat agree', icon: '👍' },
  { value: 5, label: 'Strongly agree', icon: '✅' }
];

export const ONBOARDING_QUESTIONS = [
  // STAGE 1: PROFILE
  {
    id: 'goals',
    stage: 'Profile',
    type: 'multi',
    question: 'What do you want to achieve?',
    subtitle: 'Select all that apply — this shapes your priority drills without limiting your access.',
    options: [
      { id: 'advance_career', label: 'Advance career', emoji: '📈' },
      { id: 'feel_confident', label: 'Feel more confident', emoji: '😎' },
      { id: 'stronger_presence', label: 'Develop a stronger presence', emoji: '💪' },
      { id: 'more_persuasive', label: 'Become more persuasive', emoji: '🎯' },
      { id: 'overcome_nervousness', label: 'Overcome social nervousness', emoji: '😅' },
      { id: 'be_understood', label: 'Be understood by others', emoji: '🗣️' },
      { id: 'master_small_talk', label: 'Master small talk', emoji: '🙂' },
      { id: 'accent_vocab', label: 'Improve accent & vocabulary', emoji: '📚' }
    ]
  },
  {
    id: 'personality',
    stage: 'Profile',
    type: 'single',
    question: 'What do you consider yourself?',
    subtitle: 'Helps calibrate your vocal energy and room-command prompts.',
    options: [
      { id: 'extrovert', label: 'Extrovert', emoji: '😄' },
      { id: 'introvert', label: 'Introvert', emoji: '😌' },
      { id: 'both', label: 'Both (Ambivert)', emoji: '🤔' }
    ]
  },
  {
    id: 'current_confidence',
    stage: 'Profile',
    type: 'single',
    question: 'How do you feel about your communication skills today?',
    options: [
      { id: 'struggle', label: 'I struggle a lot', emoji: '😟', score: 35 },
      { id: 'could_be_better', label: 'Could be better', emoji: '😕', score: 60 },
      { id: 'pretty_confident', label: 'Pretty confident — ready to hit executive level', emoji: '😊', score: 80 }
    ]
  },
  {
    id: 'articulation_difficulty',
    stage: 'Profile',
    type: 'single',
    question: 'Do you find it hard to articulate your thoughts clearly?',
    options: [
      { id: 'always', label: 'Yes, all the time', emoji: '😣' },
      { id: 'sometimes', label: 'Yes, sometimes', emoji: '😕' },
      { id: 'never', label: 'Rarely / Never', emoji: '🙂' }
    ]
  },
  {
    id: 'group_nervousness',
    stage: 'Profile',
    type: 'single',
    question: 'Does speaking in front of a group make you nervous?',
    options: [
      { id: 'always', label: 'Yes, all the time', emoji: '😰' },
      { id: 'sometimes', label: 'Yes, sometimes', emoji: '😐' },
      { id: 'never', label: 'Never', emoji: '😌' }
    ]
  },

  // STAGE 2: CHALLENGES (6 LIKERT STATEMENTS)
  {
    id: 'ch_comes_out_differently',
    stage: 'Challenges',
    type: 'likert',
    question: '“I often know exactly what I want to say — but it comes out differently than I intended.”',
    subtitle: 'Do you agree with the statement above?'
  },
  {
    id: 'ch_replay_conversations',
    stage: 'Challenges',
    type: 'likert',
    question: '“I replay conversations in my head afterward — thinking about what I should have said.”',
    subtitle: 'Do you agree with the statement above?'
  },
  {
    id: 'ch_less_expertise_credit',
    stage: 'Challenges',
    type: 'likert',
    question: '“People with less expertise than me keep getting more credit because they sound more confident.”',
    subtitle: 'Do you agree with the statement above?'
  },
  {
    id: 'ch_ramble_overexplain',
    stage: 'Challenges',
    type: 'likert',
    question: '“I tend to ramble or overexplain to make sure people understand me.”',
    subtitle: 'Do you agree with the statement above?'
  },
  {
    id: 'ch_mind_goes_blank',
    stage: 'Challenges',
    type: 'likert',
    question: '“My mind sometimes goes blank mid-sentence, especially under pressure.”',
    subtitle: 'Do you agree with the statement above?'
  },
  {
    id: 'ch_gap_potential',
    stage: 'Challenges',
    type: 'likert',
    question: '“I feel a gap between who I am and who I know I could be.”',
    subtitle: 'Do you agree with the statement above?'
  },

  // STAGE 3: GOALS & BLOCKERS
  {
    id: 'prior_training',
    stage: 'Goals',
    type: 'single',
    question: 'Have you trained your articulation skills before?',
    options: [
      { id: 'nothing_stuck', label: 'Yes, but nothing stuck', emoji: '✅' },
      { id: 'some_helped', label: 'Yes, some things helped', emoji: '🤔' },
      { id: 'first_time', label: 'No, this is my first time', emoji: '🚀' }
    ]
  },
  {
    id: 'blockers',
    stage: 'Goals',
    type: 'multi',
    question: 'What stands in the way of your consistent progress?',
    subtitle: 'Select all that apply so we can keep your daily sprint friction-free.',
    options: [
      { id: 'overthinking', label: 'Overthinking', emoji: '🤯' },
      { id: 'where_to_start', label: 'Not knowing where to start', emoji: '🧭' },
      { id: 'fear_judgment', label: 'Fear of judgment', emoji: '😟' },
      { id: 'procrastination', label: 'Procrastination', emoji: '😅' },
      { id: 'busy_schedule', label: 'Busy schedule', emoji: '📅' },
      { id: 'hard_to_commit', label: 'Hard to commit', emoji: '⏳' }
    ]
  },
  {
    id: 'core_reason',
    stage: 'Goals',
    type: 'single',
    question: 'Do you have a specific reason for developing articulation skills?',
    subtitle: 'You are far more likely to finish all 28 days when anchored to a clear milestone.',
    options: [
      { id: 'career_advancement', label: 'Career Advancement (VP / Director / Promotion)', emoji: '💼' },
      { id: 'entrepreneur', label: 'Becoming an entrepreneur / Executive consulting', emoji: '📊' },
      { id: 'expand_opportunities', label: 'Expand my opportunities & interviews', emoji: '✈️' },
      { id: 'wellbeing', label: 'Mental & emotional confidence', emoji: '🧘' },
      { id: 'financial_milestone', label: 'Financial milestone', emoji: '🏛️' },
      { id: 'relationships', label: 'Build stronger relationships & rapport', emoji: '🤝' }
    ]
  },
  {
    id: 'daily_time',
    stage: 'Goals',
    type: 'single',
    question: 'How much time are you ready to spend daily to achieve your goal?',
    options: [
      { id: '5', label: '5 min/day (Quick Precision)', emoji: '👍' },
      { id: '9', label: '9–10 min/day (Recommended Core Sprint)', emoji: '🔥' },
      { id: '15', label: '15 min/day (Accelerated Mastery)', emoji: '⚡' },
      { id: '20', label: '20+ min/day (Intensive Interview Prep)', emoji: '💪' }
    ]
  }
];

export const CALIBRATION_REFLECTIONS = [
  { id: 'ref_self_reflect', label: 'Analyzing your answers', question: 'Do you self-reflect after important conversations?' },
  { id: 'ref_friendly_push', label: 'Adapting to your triggers', question: 'Do you appreciate a structured daily push when things get busy?' },
  { id: 'ref_practice_crucial', label: 'Setting your goals', question: 'Do you believe active spoken practice beats passive reading?' },
  { id: 'ref_finish_start', label: 'Personalizing your 28-day plan', question: 'Are you committed to finishing what you start over the next 28 days?' }
];

export const FOUR_TRAINING_PILLARS = [
  {
    id: 'words-at-work',
    title: 'Words at Work',
    subtitle: 'Know what to say in every meeting',
    lessons: [
      'Speak up in any meeting',
      'Senior-level vs. junior interview answers',
      'Present to senior leaders with confidence'
    ],
    targetTab: 'studio'
  },
  {
    id: 'say-it-like-you-mean-it',
    title: 'Say It Like You Mean It',
    subtitle: 'Confident delivery, taught as a craft',
    lessons: [
      'Build trust with your voice (Level 5 Volume)',
      'Get to the point fast (Zero rambling)',
      'Sound like a leader and command respect'
    ],
    targetTab: 'foundations'
  },
  {
    id: 'small-talk-big-impact',
    title: 'Small Talk, Big Impact',
    subtitle: 'From first words to lasting relationships',
    lessons: [
      'The 30-second intro people remember',
      'Never run out of things to say',
      'Openers that start any conversation'
    ],
    targetTab: 'builder'
  },
  {
    id: 'listen-your-way-up',
    title: 'Listen Your Way Up',
    subtitle: 'Clear speaking starts with listening',
    lessons: [
      'Listen like a leader',
      'Read people like a pro',
      'The power of a perfect 2-second pause'
    ],
    targetTab: 'library'
  }
];

export const BEFORE_AFTER_GOALS = [
  { before: 'Being talked over or ignored', after: 'Command respect the moment you speak' },
  { before: 'Rambling or overexplaining', after: 'Deliver crisp, executive-level answers' },
  { before: 'Mind going blank under pressure', after: 'Stay composed with structured frameworks' },
  { before: 'Flat, underpowered Level 3 voice', after: 'Make your voice work in your favor (Level 5)' },
  { before: 'Replaying what you should have said', after: 'Say exactly what you mean in the room' },
  { before: 'Stuck below your true leadership level', after: 'Get noticed, trusted, and promoted' }
];

function formatFutureDate(daysFromNow) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toLocaleDateString('en-AU', { month: 'long', day: 'numeric' });
}

export function computePersonalizedPlan(answers = {}, reflections = {}) {
  const goals = Array.isArray(answers.goals) ? answers.goals : [];
  const blockers = Array.isArray(answers.blockers) ? answers.blockers : [];

  // Calculate baseline confidence & readiness
  const confScoreMap = { struggle: 32, could_be_better: 58, pretty_confident: 78 };
  const nowConfidence = confScoreMap[answers.current_confidence] || 55;
  const artDiffMap = { always: 35, sometimes: 58, never: 80 };
  const nowArticulation = artDiffMap[answers.articulation_difficulty] || 56;

  // Count high-agreement challenges (>= 4)
  const challengeIds = [
    'ch_comes_out_differently',
    'ch_replay_conversations',
    'ch_less_expertise_credit',
    'ch_ramble_overexplain',
    'ch_mind_goes_blank',
    'ch_gap_potential'
  ];
  const highChallenges = challengeIds.filter((id) => Number(answers[id] || 0) >= 4);

  // Readiness score (higher motivation + clarity of goals + positive reflections)
  const yesReflections = Object.values(reflections).filter((v) => v === true).length;
  const readinessScore = Math.min(
    98,
    Math.max(72, 74 + Math.min(goals.length * 3, 12) + yesReflections * 3)
  );
  const readinessLabel = readinessScore >= 90 ? 'PERFECT' : readinessScore >= 82 ? 'HIGH' : 'STRONG';

  // Priority module recommendations based on user's actual answers
  const recommendedModules = [];
  if (goals.includes('accent_vocab') || goals.includes('be_understood')) {
    recommendedModules.push({
      tab: 'pathologist',
      title: 'AU Speech Pathologist Review',
      reason: 'Upload a 60s voice clip to get your 3-page Australian English word audit & mouth-movement workbook.'
    });
    recommendedModules.push({
      tab: 'vocabulary',
      title: 'Executive Lexicon & Daily Quiz',
      reason: 'Build sharp, high-altitude leadership vocabulary for boardrooms and interviews.'
    });
  }
  if (Number(answers.ch_less_expertise_credit || 0) >= 4 || answers.group_nervousness !== 'never') {
    recommendedModules.push({
      tab: 'foundations',
      title: '5 Vocal Foundations Live Lab',
      reason: 'Train Level 5 Volume authority, 88-Key Melody, Facial Tonality, and Strategic Pausing with live mic meters.'
    });
  }
  if (Number(answers.ch_ramble_overexplain || 0) >= 4 || Number(answers.ch_mind_goes_blank || 0) >= 4) {
    recommendedModules.push({
      tab: 'studio',
      title: '9-Min Daily Sprint (PREP Structure)',
      reason: 'Eliminate rambling and blanking under pressure by locking in 3-bullet structured vocal drills.'
    });
  }
  if (recommendedModules.length < 3) {
    recommendedModules.push({
      tab: 'library',
      title: 'Reference Books & 29 Articulation Drills',
      reason: 'Calibrate your 120–160 WPM pacing and sharpen consonant endings with the 29 William & Mary drills.'
    });
  }

  const recommendedTrack =
    answers.core_reason === 'career_advancement' || answers.core_reason === 'expand_opportunities'
      ? 'executive'
      : 'career_mastery';

  const milestones = [
    {
      week: 1,
      dateLabel: `By ${formatFutureDate(7)}`,
      headline: 'Tackle what makes you second-guess',
      outcome: 'In 1 week — you’ll lead with clarity.'
    },
    {
      week: 2,
      dateLabel: `By ${formatFutureDate(14)}`,
      headline: 'Practice to say exactly what you mean',
      outcome: 'In 2 weeks — you’ll impress your colleagues.'
    },
    {
      week: 3,
      dateLabel: `By ${formatFutureDate(21)}`,
      headline: 'Learn to hold a room’s attention',
      outcome: 'In 3 weeks — you’ll handle tough questions effortlessly.'
    },
    {
      week: 4,
      dateLabel: `By ${formatFutureDate(28)}`,
      headline: 'Know how to own every room you walk into',
      outcome: 'In 1 month — career-ready articulation.'
    }
  ];

  const personalityMap = { extrovert: 'Extrovert', introvert: 'Introvert', both: 'Both (Ambivert)' };
  const goalLabelsMap = {
    advance_career: 'Advance Career',
    feel_confident: 'Executive Confidence',
    stronger_presence: 'Stronger Presence',
    more_persuasive: 'Persuasive Influence',
    overcome_nervousness: 'Calm Composure',
    be_understood: 'Crystal Clarity',
    master_small_talk: 'Effortless Networking',
    accent_vocab: 'Accent & Vocabulary Mastery'
  };

  return {
    completedAt: new Date().toISOString(),
    answers,
    reflections,
    readinessScore,
    readinessLabel,
    motivation: 'High',
    potential: 'High',
    personality: personalityMap[answers.personality] || 'Both (Ambivert)',
    dailyMinutes: Number(answers.daily_time || 9),
    nowConfidence,
    goalConfidence: 94,
    nowArticulation,
    goalArticulation: 95,
    primaryGoalLabel: goalLabelsMap[goals[0]] || 'Advance Career',
    highChallengeCount: highChallenges.length,
    blockerCount: blockers.length,
    recommendedTrack,
    recommendedModules: recommendedModules.slice(0, 3),
    milestones
  };
}
