// ==============================================================================
// 5 Vocal Foundations for Brilliant Communication
// Distilled from theater & vocal-instrument methodology:
// 1. Rate of Speech (Fast = Passion, Slow = Profundity)
// 2. Volume (1–10 Scale: Moving from Level 3 → Level 5 Executive Authority)
// 3. Pitch / Melody (88-Key Piano vs 2-Key Monotone — Backing Track)
// 4. Tonality (Emotion Underneath Words + Face as Remote Control — 6 Core Emotions)
// 5. Pausing (Strategic Silence for Listener Comprehension & Speaker Processing)
// ==============================================================================

export const VOCAL_FOUNDATIONS = [
  {
    id: 'rate',
    number: 1,
    title: 'Rate of Speech',
    tagline: 'Modulate Speed: Fast Signals Passion, Slow Signals Profundity',
    coreInsight:
      'A consistent, unchanging rate of speech puts listeners to sleep. Speed up to transmit energy, urgency, and passion—then deliberately drop your speed to make even simple statements feel profound.',
    targetMetric: 'Alternate between ~165 WPM (Passion) and ~105 WPM (Profundity)',
    coachTip:
      'Practice the Contrast Shift: deliver the setup briskly, then drop to half-speed on the final takeaway sentence.',
    scripts: {
      executive: {
        title: 'Boardroom Speed-Shift Drill',
        instruction:
          'Read [FAST] segments energetically to convey momentum, then immediately drop to slow, deliberate gravitas on [SLOW] segments.',
        segments: [
          {
            cue: 'FAST • PASSION',
            tone: 'fast',
            text: 'In the last eighteen months, our teams modernized twenty-four critical services, onboarded two hundred enterprise vendors, and accelerated release velocity by forty percent across the bank.'
          },
          {
            cue: 'SLOW • PROFUNDITY',
            tone: 'slow',
            text: 'Speed without resilience is not progress. It is borrowed risk.'
          },
          {
            cue: 'FAST • MOMENTUM',
            tone: 'fast',
            text: 'That is why we engineered automated APRA CPS 230 chaos harnesses directly into every deployment pipeline before a single customer transaction touches production.'
          },
          {
            cue: 'SLOW • GRAVITAS',
            tone: 'slow',
            text: 'We do not hope our systems survive failure. We prove it every single day.'
          }
        ]
      },
      storytelling: {
        title: 'Everyday Contrast-Shift Drill',
        instruction:
          'Notice how slowing down makes even an ordinary observation sound deeply profound.',
        segments: [
          {
            cue: 'FAST • ENERGY',
            tone: 'fast',
            text: 'Every single morning we rush through emails, jump from meeting to meeting, chase deadlines, and convince ourselves that moving faster means we are making a bigger impact.'
          },
          {
            cue: 'SLOW • PROFUNDITY',
            tone: 'slow',
            text: 'Yet the moments people remember most are the ones where you chose to slow down.'
          },
          {
            cue: 'FAST • PASSION',
            tone: 'fast',
            text: 'When you speak with energy, people lean in and feel your excitement—your voice becomes alive and contagious.'
          },
          {
            cue: 'SLOW • ANCHOR',
            tone: 'slow',
            text: 'And when you slow down right here, every single word carries weight.'
          }
        ]
      }
    }
  },
  {
    id: 'volume',
    number: 2,
    title: 'Volume',
    tagline: 'Level 5 Authority: Confidence, Charisma & Belief',
    coreInsight:
      'Most people—even seasoned CEOs—default to a Level 3 volume on a 1–10 scale. When asked to speak at Level 5, it feels "too loud" internally, yet to the room Level 5 is the exact threshold of authority, conviction, and charisma.',
    targetMetric: 'Sustain Level 5.0–7.0 on the 1–10 Authority Meter',
    coachTip:
      'Drive volume from your diaphragm, not your throat. Push past the psychological illusion that Level 5 feels too loud.',
    scripts: {
      executive: {
        title: 'Level 3 → Level 5 Executive Command Drill',
        instruction:
          'Start sentence 1 at your normal Level 3 voice, then immediately project to a resonant Level 5–6 on the live meter for the executive mandate.',
        segments: [
          {
            cue: 'LEVEL 3 • UNDERPOWERED (WARMUP)',
            tone: 'low',
            text: 'I think we should probably consider reviewing our third-party vendor access controls before the next audit cycle.'
          },
          {
            cue: 'LEVEL 5–6 • EXECUTIVE AUTHORITY',
            tone: 'target',
            text: 'We are locking down third-party vendor access controls this quarter. Across two hundred suppliers and fifty-three thousand users, zero-trust governance is non-negotiable.'
          },
          {
            cue: 'LEVEL 6 • CONVICTION PEAK',
            tone: 'peak',
            text: 'I own this outcome end-to-end, and we will deliver full APRA CPS 234 compliance ahead of schedule.'
          }
        ]
      },
      storytelling: {
        title: 'The Room-Presence Projection Drill',
        instruction:
          'Speak to the back wall of the room. Keep the live meter solidly in the green Level 5–7 zone without shouting.',
        segments: [
          {
            cue: 'LEVEL 3 • QUIET BASELINE',
            tone: 'low',
            text: 'When I speak down here at a level three, even if I am a true expert, it sounds like I am unsure of my own message.'
          },
          {
            cue: 'LEVEL 5–6 • CONFIDENT PROJECTION',
            tone: 'target',
            text: 'When I step up to a level five, my voice fills the room with warmth, energy, and unmistakable conviction.'
          },
          {
            cue: 'LEVEL 6 • COMMANDING CLOSE',
            tone: 'peak',
            text: 'Your volume tells the audience how much you believe in your own words before they even process the logic.'
          }
        ]
      }
    }
  },
  {
    id: 'pitch',
    number: 3,
    title: 'Pitch & Melody',
    tagline: 'Play All 88 Keys — Not Just 2 Monotone Notes',
    coreInsight:
      'A page of a book and a song both have ~280 words, yet you remember the song word-for-word because of MELODY. Your pitch creates the emotional "backing track" underneath every sentence.',
    targetMetric: 'Expand Pitch Range across 6+ musical semitones (avoid flat 2-key monotone)',
    coachTip:
      'Lift your pitch on curiosity and energy; glide downward on decisions and conclusions. Let your voice paint an emotional backing track.',
    scripts: {
      executive: {
        title: '88-Key Executive Storytelling Drill',
        instruction:
          'Avoid flat corporate monotone. Rise on questions and contrasts (↗), and land with rich, resonant downward melody (↘) on key conclusions.',
        segments: [
          {
            cue: '↗ RISING CURIOSITY',
            tone: 'up',
            text: 'Why do so many multi-million-dollar cloud transformations stall in year two?'
          },
          {
            cue: '↗↘ MELODIC CONTRAST',
            tone: 'varied',
            text: 'It is rarely the technology. It is almost always a gap between engineering reality and boardroom alignment.'
          },
          {
            cue: '↘ DEEP RESONANT LANDING',
            tone: 'down',
            text: 'When you bridge that gap with clear governance, teams move faster, risk drops, and trust compounds.'
          }
        ]
      },
      storytelling: {
        title: 'The Backing-Track Melody Drill',
        instruction:
          'First say line 1 on ONE flat key (robotic), then deliver lines 2 and 3 with full melodic highs and lows.',
        segments: [
          {
            cue: '→ 1-KEY MONOTONE (NOTICE HOW HEAVY IT FEELS)',
            tone: 'flat',
            text: 'Oh, it is Monday again. Five more days until Friday. Another week of meetings.'
          },
          {
            cue: '↗↘ LIFTED MELODY (BRIGHT BACKING TRACK)',
            tone: 'varied',
            text: 'Imagine walking into a room where your voice alone lifts the energy—bright on the highs, warm and grounded on the lows.'
          },
          {
            cue: '↘ MEMORABLE CLOSE',
            tone: 'down',
            text: 'People forget flat facts, but they remember a voice with melody.'
          }
        ]
      }
    }
  },
  {
    id: 'tonality',
    number: 4,
    title: 'Tonality & Facial Remote',
    tagline: 'A Monotone Voice Comes From a Monotone Face & Body',
    coreInsight:
      'Tonality is the emotion living underneath your words—and your FACE is the remote control for that emotion. Even a slight smile instantly adds warmth and melody. Master the 6 core human emotions to radiate authenticity.',
    targetMetric: 'Cycle all 6 Core Emotions using facial expression as the remote control',
    coachTip:
      'Turn on the optional Webcam Mirror below! Commit physically with your eyebrows, eyes, cheeks, and posture before speaking each emotion.',
    emotions: [
      {
        id: 'happy',
        label: 'Happy / Warm',
        emoji: '😊',
        facialCue: 'Slight genuine smile, lifted cheeks, bright open eyes.',
        executiveLine: 'I am genuinely thrilled to share that our team achieved 99.95% uptime across all 300 sites this quarter.',
        storyLine: 'It is so good to see everyone here today—we have something truly exciting to build together.'
      },
      {
        id: 'sad',
        label: 'Sad / Empathetic',
        emoji: '😔',
        facialCue: 'Softened eyes, relaxed downward brow, slower gentle exhale.',
        executiveLine: 'When a critical vendor suffers a breach, it is not just a technical outage—real customers lose trust.',
        storyLine: 'We worked for months on that launch, and watching it slip away was genuinely heartbreaking.'
      },
      {
        id: 'disgust',
        label: 'Disgust / Rejection',
        emoji: '😒',
        facialCue: 'Subtle nose wrinkle, narrowed eyes, sharp crisp consonants.',
        executiveLine: 'Relying on manual spreadsheets for APRA compliance in 2026 is completely unacceptable.',
        storyLine: 'Cutting corners on safety just to look busy on a status slide leaves a terrible taste.'
      },
      {
        id: 'fearful',
        label: 'Fearful / Urgent',
        emoji: '😨',
        facialCue: 'Widened eyes, raised brows, slightly faster breathy urgency.',
        executiveLine: 'If we leave this unpatched over the weekend, a single compromised token could cascade across core payments.',
        storyLine: 'For a split second when the alarms went off, none of us knew if the backup cluster would hold.'
      },
      {
        id: 'angry',
        label: 'Angry / Fierce',
        emoji: '😠',
        facialCue: 'Knitted brow, firm set jaw, grounded chest resonance and punchy cadence.',
        executiveLine: 'We will not tolerate silent risk acceptance—every critical exception must be escalated to the board immediately.',
        storyLine: 'Enough excuses. It is time to stop talking about change and actually deliver it.'
      },
      {
        id: 'surprise',
        label: 'Surprised / Intrigue',
        emoji: '😮',
        facialCue: 'High lifted eyebrows, open mouth, rising pitch inflection.',
        executiveLine: 'Wait—did you realize that sixty percent of our incident latency came from a single misconfigured proxy rule?',
        storyLine: 'I expected the room to push back, and instead every single person leaned forward and asked how to start!'
      }
    ]
  },
  {
    id: 'pausing',
    number: 5,
    title: 'Strategic Pausing',
    tagline: 'Silence Gives Listeners Time to Comprehend & You Time to Process',
    coreInsight:
      'Great communicators never fear silence. A clean 2–3 second pause eliminates filler words ("um", "uh"), signals complete executive composure, and lets your key message echo in the room.',
    targetMetric: 'Hold 3+ clean pauses of 1.5–3.0 seconds with zero filler words',
    coachTip:
      'Treat every [PAUSE 2s] marker as a musical rest. Close your mouth, breathe quietly through your nose, and hold eye contact.',
    scripts: {
      executive: {
        title: 'Boardroom Gravitas Pause Drill',
        instruction:
          'Watch the live Pause Counter: stop speaking completely at every amber PAUSE badge for 2 full seconds until the counter increments.',
        segments: [
          {
            cue: 'OPENING STATEMENT',
            text: 'The board asked whether we can accelerate our AI rollout without increasing regulatory exposure.'
          },
          { pauseSeconds: 2 },
          {
            cue: 'THE VERDICT',
            text: 'The answer is yes—if we govern models with automated evaluation harnesses rather than manual checklists.'
          },
          { pauseSeconds: 2 },
          {
            cue: 'THE QUANTIFIED PROOF',
            text: 'Across twenty major vendor incidents and fifty-three thousand users, deterministic verification cut response time in half.'
          },
          { pauseSeconds: 3 },
          {
            cue: 'THE ANCHOR CLOSE',
            text: 'That is how we move fast—and sleep well at night.'
          }
        ]
      },
      storytelling: {
        title: 'The Power of Silence Drill',
        instruction:
          'Pause cleanly for 2–3 seconds at every marker. Notice how silence pulls the audience closer.',
        segments: [
          {
            cue: 'SETUP',
            text: 'Most speakers fill every single second with sound because silence makes them uncomfortable.'
          },
          { pauseSeconds: 2 },
          {
            cue: 'THE SHIFT',
            text: 'But listen to what happens when you simply stop.'
          },
          { pauseSeconds: 3 },
          {
            cue: 'THE INSIGHT',
            text: 'Your listeners finally have space to absorb what you just said—and you have space to think clearly about what comes next.'
          }
        ]
      }
    }
  }
];
