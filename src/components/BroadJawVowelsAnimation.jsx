import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Volume2, Radio } from 'lucide-react';
import { soundEngine } from '../utils/audioUtils';

const VOWEL_STEPS = [
  {
    key: 'wee',
    token: 'wee-ee-ee-ee-ee',
    ipa: '/wiː/',
    spoken: 'Weeeeeee',
    jawDrop: '2 Fingers',
    cue: 'Pucker "W" → wide horizontal smile + open jaw',
    // SVG mouth geometry (rx = horizontal width, ry = vertical jaw drop, chinY = chin offset)
    rx: 46,
    ry: 18,
    chinY: 100
  },
  {
    key: 'why',
    token: 'why-y-y-y-y-y-y',
    ipa: '/waɪ/',
    spoken: 'Whyyyyyy',
    jawDrop: '3 Fingers',
    cue: 'Pucker "W" → deep wide "ah" drop gliding to "ee"',
    rx: 40,
    ry: 30,
    chinY: 112
  },
  {
    key: 'wo',
    token: 'wo-o-o-o-o-o-o',
    ipa: '/woʊ/',
    spoken: 'Woooooo',
    jawDrop: '2.5 Fingers',
    cue: 'Pucker "W" → tall rounded oval + dropped jaw',
    rx: 24,
    ry: 28,
    chinY: 110
  },
  {
    key: 'wah',
    token: 'wah-ah-ah-ah-ah-ah',
    ipa: '/wɑː/',
    spoken: 'Waaaaah',
    jawDrop: 'Max (3+ Fingers)',
    cue: 'Pucker "W" → drop jaw wide & hang chin loose',
    rx: 34,
    ry: 36,
    chinY: 118
  }
];

/**
 * Interactive jaw-drop animation + voice & formant audio sample for:
 * "Broad-Jaw Prolonged Vowels: Drop your jaw wide and exaggerate and prolong each vowel."
 */
export default function BroadJawVowelsAnimation() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [subPhase, setSubPhase] = useState('open'); // 'pucker' | 'open'
  const [playing, setPlaying] = useState(true);
  const [voiceRunning, setVoiceRunning] = useState(false);
  const voiceTimersRef = useRef([]);

  const clearVoiceTimers = () => {
    voiceTimersRef.current.forEach((id) => clearTimeout(id));
    voiceTimersRef.current = [];
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setVoiceRunning(false);
  };

  useEffect(() => {
    return () => clearVoiceTimers();
  }, []);

  // Continuous gentle animation loop (W pucker -> wide exaggerated vowel drop)
  useEffect(() => {
    if (!playing || voiceRunning) return undefined;

    const ms = subPhase === 'pucker' ? 520 : 1700;
    const id = setTimeout(() => {
      if (subPhase === 'pucker') {
        setSubPhase('open');
      } else {
        setSubPhase('pucker');
        setActiveIdx((i) => (i + 1) % VOWEL_STEPS.length);
      }
    }, ms);

    return () => clearTimeout(id);
  }, [playing, voiceRunning, subPhase]);

  const speakSingle = (step, idx) => {
    clearVoiceTimers();
    setActiveIdx(idx);
    setSubPhase('pucker');
    const t1 = setTimeout(() => {
      setSubPhase('open');
      soundEngine.playVowelFormantSample(step.key, 1.5);
      if ('speechSynthesis' in window) {
        const u = new SpeechSynthesisUtterance(step.spoken);
        u.lang = 'en-AU';
        u.rate = 0.65;
        u.pitch = 0.9;
        window.speechSynthesis.speak(u);
      }
    }, 260);
    voiceTimersRef.current.push(t1);
  };

  const handlePlayAllWithVoice = () => {
    if (voiceRunning) {
      clearVoiceTimers();
      return;
    }
    clearVoiceTimers();
    setVoiceRunning(true);

    VOWEL_STEPS.forEach((step, idx) => {
      const baseDelay = idx * 2350;
      const tPucker = setTimeout(() => {
        setActiveIdx(idx);
        setSubPhase('pucker');
      }, baseDelay);

      const tOpen = setTimeout(() => {
        setSubPhase('open');
        soundEngine.playVowelFormantSample(step.key, 1.65);
        if ('speechSynthesis' in window) {
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(step.spoken);
          u.lang = 'en-AU';
          u.rate = 0.62;
          u.pitch = 0.9;
          window.speechSynthesis.speak(u);
        }
      }, baseDelay + 340);

      voiceTimersRef.current.push(tPucker, tOpen);
    });

    const tDone = setTimeout(() => {
      setVoiceRunning(false);
    }, VOWEL_STEPS.length * 2350 + 150);
    voiceTimersRef.current.push(tDone);
  };

  const current = VOWEL_STEPS[activeIdx];
  const isPucker = subPhase === 'pucker';
  const rx = isPucker ? 12 : current.rx;
  const ry = isPucker ? 11 : current.ry;
  const chinY = isPucker ? 92 : current.chinY;

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="mt-2 p-3.5 rounded-xl bg-slate-900 border border-amber-400/30 space-y-3"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-black uppercase tracking-wider text-amber-400 flex items-center gap-1">
          <Radio className="w-3.5 h-3.5" />
          <span>Voice + Jaw-Drop Guide</span>
        </span>
        <span className="text-[10px] font-bold text-slate-400">
          Jaw: {isPucker ? 'W Pucker' : current.jawDrop}
        </span>
      </div>

      {/* Animated Front-View Mouth & Dropping Jaw SVG */}
      <div className="relative rounded-xl bg-slate-950/80 border border-slate-800 p-3 flex flex-col items-center">
        <svg
          viewBox="0 0 260 138"
          className="w-full max-w-[240px] h-auto select-none"
          role="img"
          aria-label={`Animation for ${current.token}: ${current.cue}`}
        >
          {/* Animated Jaw / Chin Contour dropping downward */}
          <path
            d={`M 54 42 Q 52 ${chinY - 8} 130 ${chinY} Q 208 ${chinY - 8} 206 42`}
            fill="none"
            stroke="#94a3b8"
            strokeOpacity="0.45"
            strokeWidth="2"
            strokeDasharray="4 4"
            style={{ transition: 'all 340ms cubic-bezier(0.4, 0, 0.2, 1)' }}
          />

          {/* Outer Lip Contour */}
          <ellipse
            cx="130"
            cy={58 + (ry - 11) * 0.45}
            rx={rx + 11}
            ry={ry + 9}
            fill="#e07a72"
            stroke="#881337"
            strokeWidth="2"
            style={{ transition: 'all 340ms cubic-bezier(0.4, 0, 0.2, 1)' }}
          />

          {/* Open Oral Cavity */}
          <ellipse
            cx="130"
            cy={58 + (ry - 11) * 0.45}
            rx={rx}
            ry={ry}
            fill="#3b0d14"
            style={{ transition: 'all 340ms cubic-bezier(0.4, 0, 0.2, 1)' }}
          />

          {/* Upper Teeth Hint when open wide */}
          {!isPucker && (
            <path
              d={`M ${130 - rx * 0.55} ${58 + (ry - 11) * 0.45 - ry + 3} Q 130 ${58 + (ry - 11) * 0.45 - ry + 9} ${130 + rx * 0.55} ${58 + (ry - 11) * 0.45 - ry + 3}`}
              fill="#f8fafc"
              opacity="0.9"
            />
          )}

          {/* Relaxed Tongue Floor inside open mouth */}
          {!isPucker && ry >= 24 && (
            <ellipse
              cx="130"
              cy={58 + (ry - 11) * 0.45 + ry * 0.55}
              rx={rx * 0.65}
              ry={ry * 0.28}
              fill="#c95b59"
              opacity="0.85"
            />
          )}

          {/* Downward Jaw-Drop Arrow */}
          {!isPucker && (
            <g>
              <path
                d={`M 226 48 L 226 ${Math.min(118, 62 + ry)} M 220 ${Math.min(112, 56 + ry)} L 226 ${Math.min(118, 62 + ry)} L 232 ${Math.min(112, 56 + ry)}`}
                fill="none"
                stroke="#059669"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          )}
        </svg>

        {/* Live Vowel & Cue Pill */}
        <div className="mt-1 text-center space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-300 text-xs font-mono font-black">
            <span>{current.token}</span>
            <span className="opacity-75 text-[10px]">{current.ipa}</span>
          </div>
          <div className="text-[10px] text-slate-400 font-semibold">{current.cue}</div>
        </div>
      </div>

      {/* Clickable Per-Vowel Sound Pills */}
      <div className="grid grid-cols-2 gap-1.5">
        {VOWEL_STEPS.map((step, idx) => {
          const isActive = idx === activeIdx;
          return (
            <button
              key={step.key}
              type="button"
              onClick={() => speakSingle(step, idx)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-bold border flex items-center justify-between gap-1 cursor-pointer transition-all ${
                isActive
                  ? 'bg-amber-400 text-slate-950 border-amber-300'
                  : 'bg-slate-950 text-slate-200 border-slate-700 hover:border-amber-400'
              }`}
            >
              <span className="truncate">{step.token}</span>
              <Volume2 className="w-3 h-3 flex-shrink-0" />
            </button>
          );
        })}
      </div>

      {/* Primary Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={handlePlayAllWithVoice}
          className={`flex-1 min-h-[36px] px-3 rounded-lg text-[11px] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer ${
            voiceRunning
              ? 'bg-rose-500 text-white'
              : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
          }`}
        >
          <Volume2 className="w-3.5 h-3.5" />
          <span>{voiceRunning ? 'Stop Voice Sample' : 'Play All 4 (Voice + Motion)'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (voiceRunning) clearVoiceTimers();
            setPlaying((p) => !p);
          }}
          className="min-h-[36px] px-2.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
        >
          {playing && !voiceRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
          <span>{playing && !voiceRunning ? 'Pause' : 'Animate'}</span>
        </button>
      </div>
    </div>
  );
}
