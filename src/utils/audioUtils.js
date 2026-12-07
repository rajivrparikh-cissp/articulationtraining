// Web Audio API Synthesizer Chimes & Sounds
class SoundEngine {
  constructor() {
    this.ctx = null;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playExecutiveChime(type = 'start') {
    try {
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      if (type === 'start') {
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(440, now + 0.15);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
        osc.start(now);
        osc.stop(now + 0.8);
      } else if (type === 'phase') {
        osc.frequency.setValueAtTime(587.33, now);
        osc.frequency.setValueAtTime(880, now + 0.12);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
        osc.start(now);
        osc.stop(now + 1.0);
      } else if (type === 'success') {
        const notes = [440, 554.37, 659.25, 880];
        notes.forEach((freq, idx) => {
          const o = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          o.connect(g);
          g.connect(this.ctx.destination);
          const t = now + idx * 0.12;
          o.frequency.setValueAtTime(freq, t);
          g.gain.setValueAtTime(0.18, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
          o.start(t);
          o.stop(t + 0.7);
        });
      }
    } catch {
      // Audio autoplay policy fallback
    }
  }

  stopPitchLadder() {
    if (Array.isArray(this._ladderTimers)) {
      this._ladderTimers.forEach((id) => clearTimeout(id));
    }
    this._ladderTimers = [];
    if (Array.isArray(this._ladderNodes)) {
      this._ladderNodes.forEach((n) => {
        try {
          n.stop();
        } catch {
          // ignore
        }
      });
    }
    this._ladderNodes = [];
  }

  /**
   * Plays a warm, vocal-friendly 7-step pitch ladder sample for
   * "Establish & Lower Natural Pitch Range" (Center -> Down 1 -> Down 2 ->
   * Center -> Up 1 -> Up 2 -> Grounded Executive -1/2 Tone).
   */
  playPitchLadder(register = 'baritone', onStepChange = null, onDone = null) {
    this.stopPitchLadder();
    try {
      this.init();
      if (!this.ctx) return;

      const sequences = {
        baritone: [
          { note: 'D3', hz: 146.83, label: 'Start: Comfortable "Ah"' },
          { note: 'C3', hz: 130.81, label: 'Step Down 1 Note' },
          { note: 'B2', hz: 123.47, label: 'Step Down 2 Notes (No Strain)' },
          { note: 'D3', hz: 146.83, label: 'Return to Center' },
          { note: 'E3', hz: 164.81, label: 'Step Up 1 Note' },
          { note: 'F#3', hz: 185.0, label: 'Step Up 2 Notes' },
          { note: 'C#3', hz: 138.59, label: 'Executive Anchor (−½ Tone)' }
        ],
        alto: [
          { note: 'A3', hz: 220.0, label: 'Start: Comfortable "Ah"' },
          { note: 'G3', hz: 196.0, label: 'Step Down 1 Note' },
          { note: 'F3', hz: 174.61, label: 'Step Down 2 Notes (No Strain)' },
          { note: 'A3', hz: 220.0, label: 'Return to Center' },
          { note: 'B3', hz: 246.94, label: 'Step Up 1 Note' },
          { note: 'C#4', hz: 277.18, label: 'Step Up 2 Notes' },
          { note: 'G#3', hz: 207.65, label: 'Executive Anchor (−½ Tone)' }
        ]
      };

      const steps = sequences[register] || sequences.baritone;
      const stepDurationSec = 1.45;
      const gapSec = 0.25;
      const strideSec = stepDurationSec + gapSec;
      const startTime = this.ctx.currentTime + 0.05;

      this._ladderTimers = [];
      this._ladderNodes = [];

      steps.forEach((step, idx) => {
        const t0 = startTime + idx * strideSec;
        const tEnd = t0 + stepDurationSec;

        // Warm fundamental (triangle) + soft overtone (sine) to mimic vocal hum
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc1.type = 'triangle';
        osc1.frequency.setValueAtTime(step.hz, t0);
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(step.hz * 2, t0);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(900, t0);

        gain.gain.setValueAtTime(0.001, t0);
        gain.gain.linearRampToValueAtTime(0.22, t0 + 0.14);
        gain.gain.setValueAtTime(0.2, tEnd - 0.2);
        gain.gain.exponentialRampToValueAtTime(0.001, tEnd);

        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        osc1.start(t0);
        osc2.start(t0);
        osc1.stop(tEnd + 0.02);
        osc2.stop(tEnd + 0.02);

        this._ladderNodes.push(osc1, osc2);

        const timerId = setTimeout(() => {
          if (onStepChange) onStepChange(idx, step);
        }, Math.round(idx * strideSec * 1000));
        this._ladderTimers.push(timerId);
      });

      const endTimer = setTimeout(() => {
        if (onStepChange) onStepChange(-1, null);
        if (onDone) onDone();
      }, Math.round(steps.length * strideSec * 1000) + 120);
      this._ladderTimers.push(endTimer);
    } catch {
      if (onDone) onDone();
    }
  }

  /**
   * Plays a prolonged vocal-formant vowel tone (F1 + F2 resonant filters) for
   * Broad-Jaw Prolonged Vowels: 'wee' (/iː/), 'why' (/aɪ/), 'wo' (/oʊ/), 'wah' (/ɑː/).
   */
  playVowelFormantSample(vowelKey = 'wah', durationSec = 1.8) {
    try {
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime + 0.03;
      const tEnd = now + durationSec;

      // Formant frequencies (Hz): start (brief /w/ glide) -> main vowel -> optional diphthong end
      const formants = {
        wee: { f1Start: 300, f2Start: 650, f1Mid: 280, f2Mid: 2250, f1End: 280, f2End: 2250, pitch: 155 },
        why: { f1Start: 320, f2Start: 680, f1Mid: 740, f2Mid: 1120, f1End: 310, f2End: 2150, pitch: 148 },
        wo:  { f1Start: 300, f2Start: 620, f1Mid: 460, f2Mid: 820,  f1End: 360, f2End: 700,  pitch: 142 },
        wah: { f1Start: 320, f2Start: 660, f1Mid: 760, f2Mid: 1100, f1End: 740, f2End: 1080, pitch: 138 }
      };
      const cfg = formants[vowelKey] || formants.wah;

      // Glottal source (sawtooth gives rich vocal harmonics for formant shaping)
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(cfg.pitch, now);
      osc.frequency.linearRampToValueAtTime(cfg.pitch * 0.96, tEnd); // gentle downward executive cadence

      const f1 = this.ctx.createBiquadFilter();
      f1.type = 'bandpass';
      f1.Q.setValueAtTime(4.5, now);
      f1.frequency.setValueAtTime(cfg.f1Start, now);
      f1.frequency.exponentialRampToValueAtTime(cfg.f1Mid, now + 0.25);
      f1.frequency.exponentialRampToValueAtTime(cfg.f1End, tEnd - 0.15);

      const f2 = this.ctx.createBiquadFilter();
      f2.type = 'bandpass';
      f2.Q.setValueAtTime(5.5, now);
      f2.frequency.setValueAtTime(cfg.f2Start, now);
      f2.frequency.exponentialRampToValueAtTime(cfg.f2Mid, now + 0.25);
      f2.frequency.exponentialRampToValueAtTime(cfg.f2End, tEnd - 0.15);

      const masterGain = this.ctx.createGain();
      masterGain.gain.setValueAtTime(0.001, now);
      masterGain.gain.linearRampToValueAtTime(0.28, now + 0.15);
      masterGain.gain.setValueAtTime(0.26, tEnd - 0.25);
      masterGain.gain.exponentialRampToValueAtTime(0.001, tEnd);

      const f1Gain = this.ctx.createGain();
      f1Gain.gain.setValueAtTime(1.0, now);
      const f2Gain = this.ctx.createGain();
      f2Gain.gain.setValueAtTime(0.6, now);

      osc.connect(f1);
      osc.connect(f2);
      f1.connect(f1Gain);
      f2.connect(f2Gain);
      f1Gain.connect(masterGain);
      f2Gain.connect(masterGain);
      masterGain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(tEnd + 0.05);
    } catch {
      // Audio autoplay policy fallback
    }
  }
}

export const soundEngine = new SoundEngine();

// ----------------------------------------------------------------------------
// Executive Articulation Engine Constants
// ----------------------------------------------------------------------------
export const FILLER_WORDS_LIST = [
  'um', 'uh', 'er', 'ah', 'like', 'basically', 'actually', 'literally',
  'sort of', 'kind of', 'you know', 'i mean', 'right', 'honestly', 'throat-clearing'
];

export const WEAK_HEDGES = [
  'i think maybe', 'i feel like', 'in my humble opinion',
  'i could be wrong', 'does that make sense', 'just wanted to',
  'hopefully', 'sort of', 'kind of', 'at least i tried', 'i guess',
  'i tried to', 'probably', 'we kinda'
];

export const OWNERSHIP_LEADERSHIP_PHRASES = [
  'i orchestrated', 'i established', 'i led the transformation',
  'we decided', 'the mandate was', 'i take accountability',
  'we achieved', 'my strategy', 'we institutionalized', 'i delivered',
  'i built', 'we accelerated', 'we remediated', 'the operational data points'
];

export const CHRONOLOGICAL_RESUME_RECAP_CLUES = [
  'i graduated in', 'i graduated from', 'started my career as',
  'my first job was', 'after college', 'then in 201', 'then in 202',
  'as you can see on my resume', 'my resume shows', 'back in 20',
  'then i got promoted to', 'worked at company a'
];

export const EXECUTIVE_THESIS_CLUES = [
  'i specialize in', 'i am an executive leader', 'my leadership centers on',
  'turning complex', 'scaling organizations', 'commercial revenue',
  'predictable velocity', 'delivering margin', 'enterprise value',
  'cross-functional leverage', 'transforming fragmented'
];

export const WANDERING_TRAILING_CLUES = [
  'so yeah', "that's pretty much it", 'and stuff like that',
  'and things like that', 'you know what i mean', "i guess that's all",
  'and whatever', 'etcetera'
];

export const CRISP_TAKEAWAY_CLUES = [
  'the key takeaway is', 'ultimately,', 'which is why we prioritize',
  'the bottom line is', 'that is the velocity i bring', 'the direct outcome was',
  'which ensures that', 'this guarantees'
];

/**
 * Full Analysis conforming to Instruction 2: Executive Articulation Engine & Core Frameworks
 */
export function analyzeTranscript(text, elapsedSeconds = 60) {
  if (!text || typeof text !== 'string' || !text.trim()) {
    return {
      wordCount: 0,
      fillerCount: 0,
      detectedFillers: {},
      hedgesDetected: [],
      wpm: 0,
      scorecard: {
        thoughtStructuring: {
          score: 0,
          wanderingDetected: false,
          crispClosingTakeawayPresent: false,
          prepComponents: {
            pointIdentified: false,
            reasonIdentified: false,
            exampleIdentified: false,
            closingPointIdentified: false
          },
          feedback: "Speak into microphone or enter text to analyze thought structure."
        },
        signalToNoise: {
          fillersPer100Words: 0,
          snrGrade: 'STANDBY',
          totalFillerCount: 0,
          detectedFillers: {},
          feedback: "Awaiting spoken response..."
        },
        executiveCadence: {
          wpm: 0,
          targetWpmRange: '135-155 WPM',
          inTargetZone: false,
          pacingClassification: 'STANDBY',
          pacingScore: 0,
          feedback: "Ready to measure cadence (target: 135-155 WPM)."
        },
        convictionDecisiveness: {
          score: 0,
          tentativeHedgesDetected: [],
          ownershipPhrasesDetected: [],
          hedgingCount: 0,
          ownershipCount: 0,
          feedback: "Awaiting speech to audit conviction and hedging."
        },
        theFirst60Seconds: {
          score: 0,
          verdict: 'WAITING',
          chronologicalWordsDetected: [],
          commercialThesisDetected: false,
          feedback: "Speak your opening anchor."
        },
        overallExecutiveReadiness: 0,
        executiveRank: 'STANDBY'
      }
    };
  }

  const clean = text.toLowerCase().trim();
  const words = clean.match(/\b[a-z']+\b/g) || [];
  const wordCount = words.length;

  const detectedFillers = {};
  let fillerCount = 0;

  FILLER_WORDS_LIST.forEach((filler) => {
    const regex = new RegExp(`\\b${filler}\\b`, 'gi');
    const matches = clean.match(regex);
    if (matches && matches.length > 0) {
      detectedFillers[filler] = matches.length;
      fillerCount += matches.length;
    }
  });

  const hedgesDetected = WEAK_HEDGES.filter((hedge) =>
    clean.includes(hedge)
  );

  const minutes = Math.max(0.1, elapsedSeconds / 60);
  const wpm = Math.round(wordCount / minutes);

  // 1. Thought Structuring (PREP)
  const wanderingDetected = WANDERING_TRAILING_CLUES.some(clue => clean.includes(clue));
  const crispClosingTakeawayPresent = CRISP_TAKEAWAY_CLUES.some(clue => clean.includes(clue)) ||
    (words.length > 20 && !wanderingDetected && (clean.endsWith('.') || clean.endsWith('!') || clean.includes('which is why') || clean.includes('therefore')));

  const prepComponents = {
    pointIdentified: clean.includes('i recommend') || clean.includes('we must') || clean.includes('my stance') || clean.includes('our strategy') || clean.includes('i specialize in') || words.length >= 10,
    reasonIdentified: clean.includes('because') || clean.includes('due to') || clean.includes('the reason') || clean.includes('driver') || clean.includes('retention') || clean.includes('margin') || clean.includes('risk'),
    exampleIdentified: clean.includes('for example') || clean.includes('specifically') || clean.includes('scaled') || clean.includes('%') || clean.includes('million') || clean.includes('reduced') || clean.includes('grew'),
    closingPointIdentified: crispClosingTakeawayPresent
  };

  let thoughtScore = 70;
  if (prepComponents.pointIdentified) thoughtScore += 10;
  if (prepComponents.reasonIdentified) thoughtScore += 10;
  if (prepComponents.exampleIdentified) thoughtScore += 10;
  if (crispClosingTakeawayPresent) thoughtScore += 10;
  if (wanderingDetected) thoughtScore -= 30;
  thoughtScore = Math.max(10, Math.min(100, thoughtScore));

  // 2. Signal-to-Noise Ratio (Fillers / 100 Words)
  const fillersPer100Words = wordCount > 0 
    ? Number(((fillerCount / wordCount) * 100).toFixed(1))
    : 0;

  let snrGrade = 'ELITE_EXECUTIVE';
  if (fillersPer100Words >= 5.0) {
    snrGrade = 'RAMBLING_HAZARD';
  } else if (fillersPer100Words >= 2.5) {
    snrGrade = 'MID_LEVEL_MANAGER';
  } else if (fillersPer100Words >= 1.0) {
    snrGrade = 'SENIOR_DIRECTOR';
  }

  // 3. Executive Cadence (130–155 WPM)
  const inCadenceTargetZone = wpm >= 130 && wpm <= 155;
  let cadenceClassification = 'OPTIMAL_EXECUTIVE';
  if (wpm > 155) cadenceClassification = 'RUSHING';
  if (wpm < 130 && elapsedSeconds > 10) cadenceClassification = 'HALTING_LETHARGIC';

  let pacingScore = 100;
  if (cadenceClassification === 'RUSHING') {
    pacingScore = Math.max(40, 100 - (wpm - 155) * 2);
  } else if (cadenceClassification === 'HALTING_LETHARGIC') {
    pacingScore = Math.max(40, 100 - (135 - wpm) * 2);
  }

  // 4. Conviction & Decisiveness
  const ownershipPhrasesDetected = OWNERSHIP_LEADERSHIP_PHRASES.filter(p => clean.includes(p));
  let convictionScore = 80 - (hedgesDetected.length * 15) + (ownershipPhrasesDetected.length * 10);
  convictionScore = Math.max(15, Math.min(100, convictionScore));

  // 5. The First 60 Seconds (Executive Thesis vs Chronological Recap)
  const chronologicalWordsDetected = CHRONOLOGICAL_RESUME_RECAP_CLUES.filter(clue => clean.includes(clue));
  const commercialThesisDetected = EXECUTIVE_THESIS_CLUES.some(clue => clean.includes(clue));
  const isChronologicalTrap = chronologicalWordsDetected.length > 0 && !commercialThesisDetected;

  let first60Score = 80;
  if (chronologicalWordsDetected.length > 0) first60Score -= 40;
  if (commercialThesisDetected) first60Score += 20;
  first60Score = Math.max(10, Math.min(100, first60Score));

  const overallExecutiveReadiness = Math.round(
    (thoughtScore * 0.25) +
    (Math.max(10, 100 - fillersPer100Words * 15) * 0.20) +
    (pacingScore * 0.20) +
    (convictionScore * 0.20) +
    (first60Score * 0.15)
  );

  let executiveRank = 'ASPIRING MANAGER';
  if (overallExecutiveReadiness >= 88) executiveRank = 'C-SUITE / VP READY';
  else if (overallExecutiveReadiness >= 75) executiveRank = 'SENIOR DIRECTOR';
  else if (overallExecutiveReadiness < 60) executiveRank = 'IN-THE-WEEDS';

  return {
    wordCount,
    fillerCount,
    detectedFillers,
    hedgesDetected,
    wpm,
    scorecard: {
      thoughtStructuring: {
        score: thoughtScore,
        wanderingDetected,
        crispClosingTakeawayPresent,
        prepComponents,
        feedback: wanderingDetected 
          ? "Conversational wandering detected at close. Conclude with a crisp, definitive takeaway sentence."
          : "Structured PREP flow maintained."
      },
      signalToNoise: {
        fillersPer100Words,
        snrGrade,
        totalFillerCount: fillerCount,
        detectedFillers,
        feedback: fillersPer100Words <= 1.0 
          ? "Elite executive signal-to-noise ratio."
          : `High verbal crutch density (${fillersPer100Words}/100w). Replace fillers with silent pauses.`
      },
      executiveCadence: {
        wpm,
        targetWpmRange: '130-155 WPM',
        inTargetZone: inCadenceTargetZone,
        pacingClassification: cadenceClassification,
        pacingScore,
        feedback: inCadenceTargetZone 
          ? "Optimal executive cadence (130–155 WPM)."
          : cadenceClassification === 'RUSHING'
          ? "Rushing (>155 WPM). Take deliberate 1.5s pauses before pivots."
          : "Cadence under 130 WPM. Project dynamic forward momentum."
      },
      convictionDecisiveness: {
        score: convictionScore,
        tentativeHedgesDetected: hedgesDetected,
        ownershipPhrasesDetected,
        hedgingCount: hedgesDetected.length,
        ownershipCount: ownershipPhrasesDetected.length,
        feedback: hedgesDetected.length > 0 
          ? `Flagged defensive hedging: "${hedgesDetected.join('", "')}". Speak with decisive ownership.`
          : "High conviction and decisive ownership."
      },
      theFirst60Seconds: {
        score: first60Score,
        verdict: isChronologicalTrap ? 'CHRONOLOGICAL_RECAP_TRAP' : 'EXECUTIVE_THESIS',
        chronologicalWordsDetected,
        commercialThesisDetected,
        feedback: isChronologicalTrap 
          ? `Avoid chronological resume recap ("${chronologicalWordsDetected[0]}"). Lead with commercial thesis.`
          : "Strong executive thesis."
      },
      overallExecutiveReadiness,
      executiveRank
    }
  };
}
