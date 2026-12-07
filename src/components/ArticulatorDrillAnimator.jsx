import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Volume2, Gauge } from 'lucide-react';
import LipOverlapAnimation from './LipOverlapAnimation';
import PalateFoldAnimation from './PalateFoldAnimation';
import BroadJawVowelsAnimation from './BroadJawVowelsAnimation';

function speakText(text, rate = 0.85, pitch = 0.95) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  // Clean hyphens so speech synthesis reads syllables smoothly instead of spelling letters
  const cleaned = String(text || '').replace(/-/g, ' ').replace(/\s+/g, ' ').trim();
  const u = new SpeechSynthesisUtterance(cleaned);
  u.lang = 'en-AU';
  u.rate = rate;
  u.pitch = pitch;
  window.speechSynthesis.speak(u);
}

/* ============================================================================
 * 1. Tight Pucker & Vigorous Widen (Lips #2)
 * ========================================================================== */
function PuckerWidenAnimation() {
  const [playing, setPlaying] = useState(true);
  const [phase, setPhase] = useState('pucker'); // 'pucker' | 'widen'
  const [tempo, setTempo] = useState('slow'); // 'slow' | 'rapid'
  const [rep, setRep] = useState(1);

  useEffect(() => {
    if (!playing) return undefined;
    const ms = tempo === 'slow' ? 1200 : 520;
    const id = setTimeout(() => {
      setPhase((p) => {
        if (p === 'pucker') return 'widen';
        setRep((r) => (r >= 10 ? 1 : r + 1));
        return 'pucker';
      });
    }, ms);
    return () => clearTimeout(id);
  }, [playing, tempo, phase]);

  const isPucker = phase === 'pucker';

  return (
    <div onClick={(e) => e.stopPropagation()} className="mt-2 p-3.5 rounded-xl bg-slate-900 border border-amber-400/30 space-y-2.5">
      <div className="flex items-center justify-between text-[10px]">
        <span className="font-black uppercase tracking-wider text-amber-400 flex items-center gap-1">
          <Gauge className="w-3.5 h-3.5" /> Live Motion Guide
        </span>
        <span className="font-bold text-slate-400">Rep {rep} / 10</span>
      </div>
      <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-3 flex flex-col items-center">
        <svg viewBox="0 0 240 110" className="w-full max-w-[220px] h-auto">
          <ellipse cx="120" cy="55" rx="92" ry="44" fill="none" stroke="#94a3b8" strokeOpacity="0.22" strokeDasharray="4 4" />
          <ellipse
            cx="120"
            cy="55"
            rx={isPucker ? 22 : 66}
            ry={isPucker ? 22 : 13}
            fill="#e07a72"
            stroke="#881337"
            strokeWidth="2"
            style={{ transition: 'all 300ms cubic-bezier(0.4, 0, 0.2, 1)' }}
          />
          <ellipse
            cx="120"
            cy="55"
            rx={isPucker ? 8 : 48}
            ry={isPucker ? 9 : 4}
            fill="#3b0d14"
            style={{ transition: 'all 300ms cubic-bezier(0.4, 0, 0.2, 1)' }}
          />
          {isPucker ? (
            <>
              <path d="M 48 55 L 78 55 M 71 49 L 78 55 L 71 61" fill="none" stroke="#d97706" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M 192 55 L 162 55 M 169 49 L 162 55 L 169 61" fill="none" stroke="#d97706" strokeWidth="2.5" strokeLinecap="round" />
            </>
          ) : (
            <>
              <path d="M 78 55 L 34 55 M 41 49 L 34 55 L 41 61" fill="none" stroke="#059669" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M 162 55 L 206 55 M 199 49 L 206 55 L 199 61" fill="none" stroke="#059669" strokeWidth="2.5" strokeLinecap="round" />
            </>
          )}
        </svg>
        <div className={`mt-1 px-3 py-1 rounded-full text-[11px] font-extrabold border ${isPucker ? 'bg-amber-400/15 border-amber-400/40 text-amber-300' : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'}`}>
          {isPucker ? '→← Step 1: Tight O-Pucker Forward' : '←→ Step 2: Vigorous Wide Stretch'}
        </div>
      </div>
      <div className="flex items-center justify-between gap-2">
        <button type="button" onClick={() => setPlaying((p) => !p)} className="px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-[11px] font-extrabold flex items-center gap-1 cursor-pointer">
          {playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />} {playing ? 'Pause' : 'Play'}
        </button>
        <div className="flex gap-1">
          {['slow', 'rapid'].map((t) => (
            <button key={t} type="button" onClick={() => { setTempo(t); setRep(1); }} className={`px-2 py-1 rounded-md text-[10px] font-bold capitalize cursor-pointer ${tempo === t ? 'bg-amber-400 text-slate-950' : 'bg-slate-950 text-slate-300 border border-slate-700'}`}>
              {t} 10x
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. Cheek Push, Lip Reach & Side Waggle (Tongue #2)
 * ========================================================================== */
function CheekReachWaggleAnimation() {
  const STEPS = [
    { id: 'left-cheek', label: '1. Push Hard Into LEFT Cheek', cx: 68, cy: 62, rx: 18, ry: 15 },
    { id: 'right-cheek', label: '2. Push Hard Into RIGHT Cheek', cx: 172, cy: 62, rx: 18, ry: 15 },
    { id: 'up-lip', label: '3. Extend UP Over Upper Lip', cx: 120, cy: 40, rx: 15, ry: 18 },
    { id: 'down-lip', label: '4. Extend DOWN Over Lower Lip', cx: 120, cy: 86, rx: 15, ry: 18 },
    { id: 'waggle-l', label: '5. Waggle Side-to-Side (Left)', cx: 88, cy: 62, rx: 16, ry: 11 },
    { id: 'waggle-r', label: '5. Waggle Side-to-Side (Right)', cx: 152, cy: 62, rx: 16, ry: 11 }
  ];
  const [playing, setPlaying] = useState(true);
  const [stepIdx, setStepIdx] = useState(0);
  const [rep, setRep] = useState(1);

  useEffect(() => {
    if (!playing) return undefined;
    const ms = stepIdx >= 4 ? 550 : 1050;
    const id = setTimeout(() => {
      setStepIdx((i) => {
        const next = (i + 1) % STEPS.length;
        if (next === 0) setRep((r) => (r >= 10 ? 1 : r + 1));
        return next;
      });
    }, ms);
    return () => clearTimeout(id);
  }, [playing, stepIdx]);

  const s = STEPS[stepIdx];

  return (
    <div onClick={(e) => e.stopPropagation()} className="mt-2 p-3.5 rounded-xl bg-slate-900 border border-amber-400/30 space-y-2.5">
      <div className="flex items-center justify-between text-[10px]">
        <span className="font-black uppercase tracking-wider text-amber-400 flex items-center gap-1">
          <Gauge className="w-3.5 h-3.5" /> 4-Direction Tongue Guide
        </span>
        <span className="font-bold text-slate-400">Cycle {rep} / 10</span>
      </div>
      <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-3 flex flex-col items-center">
        <svg viewBox="0 0 240 124" className="w-full max-w-[220px] h-auto">
          {/* Face/cheeks outline with animated bulge */}
          <ellipse
            cx={s.id === 'left-cheek' ? 114 : s.id === 'right-cheek' ? 126 : 120}
            cy="62"
            rx="78"
            ry="48"
            fill="none"
            stroke="#94a3b8"
            strokeOpacity="0.35"
            strokeWidth="2"
            style={{ transition: 'all 280ms ease' }}
          />
          {/* Open mouth */}
          <ellipse cx="120" cy="62" rx="38" ry="18" fill="#3b0d14" stroke="#e07a72" strokeWidth="4" />
          {/* Animated Tongue Target */}
          <ellipse
            cx={s.cx}
            cy={s.cy}
            rx={s.rx}
            ry={s.ry}
            fill="#e07a72"
            stroke="#881337"
            strokeWidth="2"
            style={{ transition: 'all 280ms cubic-bezier(0.4, 0, 0.2, 1)' }}
          />
        </svg>
        <div className="mt-1 px-3 py-1 rounded-full text-[11px] font-extrabold bg-amber-400/15 border border-amber-400/40 text-amber-300">
          {s.label}
        </div>
      </div>
      <div className="flex items-center justify-between gap-2">
        <button type="button" onClick={() => setPlaying((p) => !p)} className="px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-[11px] font-extrabold flex items-center gap-1 cursor-pointer">
          {playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />} {playing ? 'Pause' : 'Play'}
        </button>
        <button type="button" onClick={() => { setStepIdx(0); setRep(1); setPlaying(true); }} className="p-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-300 cursor-pointer" aria-label="Restart">
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. Grooved Tongue Push (Tongue #3)
 * ========================================================================== */
function GroovedTongueAnimation() {
  const [playing, setPlaying] = useState(true);
  const [out, setOut] = useState(true);

  useEffect(() => {
    if (!playing) return undefined;
    const id = setTimeout(() => setOut((v) => !v), 1200);
    return () => clearTimeout(id);
  }, [playing, out]);

  return (
    <div onClick={(e) => e.stopPropagation()} className="mt-2 p-3.5 rounded-xl bg-slate-900 border border-amber-400/30 space-y-2.5">
      <div className="flex items-center justify-between text-[10px]">
        <span className="font-black uppercase tracking-wider text-amber-400 flex items-center gap-1">
          <Gauge className="w-3.5 h-3.5" /> U-Groove Tongue Guide
        </span>
        <button type="button" onClick={() => setPlaying((p) => !p)} className="px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-extrabold cursor-pointer">
          {playing ? 'Pause' : 'Play'}
        </button>
      </div>
      <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-3 flex flex-col items-center">
        <svg viewBox="0 0 240 116" className="w-full max-w-[220px] h-auto">
          {/* Tight rounded O-lips */}
          <circle cx="120" cy="58" r="32" fill="#e07a72" stroke="#881337" strokeWidth="2.5" />
          <circle cx="120" cy="58" r="19" fill="#3b0d14" />
          {/* U-shaped grooved tongue pushing through the O-opening */}
          <path
            d={out ? 'M 102 52 Q 104 82 120 82 Q 136 82 138 52 Q 128 66 120 66 Q 112 66 102 52 Z' : 'M 108 56 Q 112 68 120 68 Q 128 68 132 56 Q 124 61 120 61 Q 116 61 108 56 Z'}
            fill="#f08c84"
            stroke="#881337"
            strokeWidth="2"
            style={{ transition: 'all 350ms cubic-bezier(0.4, 0, 0.2, 1)' }}
          />
          {out && (
            <path d="M 120 42 L 120 64 M 115 58 L 120 64 L 125 58" fill="none" stroke="#059669" strokeWidth="2.5" strokeLinecap="round" />
          )}
        </svg>
        <div className={`mt-1 px-3 py-1 rounded-full text-[11px] font-extrabold border ${out ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300' : 'bg-amber-400/15 border-amber-400/40 text-amber-300'}`}>
          {out ? '↓ Push U-Grooved Tongue Forward Through O-Lips' : '○ Hold Tight Rounded O-Lips & Reset'}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. Rapid Palate Press & Release (Tongue #4)
 * ========================================================================== */
function PalateSnapAnimation() {
  const [playing, setPlaying] = useState(true);
  const [pressed, setPressed] = useState(true);
  const [speed, setSpeed] = useState('ramp');
  const [rep, setRep] = useState(0);

  useEffect(() => {
    if (!playing) return undefined;
    const ms =
      speed === 'slow' ? 1100 : speed === 'fast' ? 420 : Math.max(380, 1050 - rep * 70);
    const id = setTimeout(() => {
      setPressed((p) => {
        if (!p) setRep((r) => (r >= 10 ? 0 : r + 1));
        return !p;
      });
    }, ms);
    return () => clearTimeout(id);
  }, [playing, speed, pressed, rep]);

  return (
    <div onClick={(e) => e.stopPropagation()} className="mt-2 p-3.5 rounded-xl bg-slate-900 border border-amber-400/30 space-y-2.5">
      <div className="flex items-center justify-between text-[10px]">
        <span className="font-black uppercase tracking-wider text-amber-400 flex items-center gap-1">
          <Gauge className="w-3.5 h-3.5" /> Palate Snap Guide
        </span>
        <span className="font-bold text-slate-400">{speed === 'ramp' ? `Accelerating (${Math.min(10, rep + 1)}/10)` : speed}</span>
      </div>
      <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-3 flex flex-col items-center">
        <svg viewBox="0 0 240 116" className="w-full max-w-[220px] h-auto">
          <path d="M 46 48 Q 95 20 156 32 Q 174 36 178 48" fill="none" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
          <text x="72" y="22" fontSize="9" fill="#94a3b8" fontWeight="700">PALATE</text>
          <path d="M 46 94 Q 112 100 176 88" fill="none" stroke="#94a3b8" strokeOpacity="0.6" strokeWidth="2" />
          <path
            d={
              pressed
                ? 'M 52 86 Q 94 26 154 38 Q 166 44 156 58 Q 112 68 52 76 Z'
                : 'M 52 90 Q 108 82 162 78 Q 166 86 152 92 Q 102 96 52 90 Z'
            }
            fill="#e07a72"
            stroke="#881337"
            strokeWidth="2"
            style={{ transition: 'all 200ms cubic-bezier(0.4, 0, 0.2, 1)' }}
          />
          <path
            d={pressed ? 'M 196 76 L 196 38 M 190 45 L 196 38 L 202 45' : 'M 196 38 L 196 76 M 190 69 L 196 76 L 202 69'}
            fill="none"
            stroke={pressed ? '#d97706' : '#059669'}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </svg>
        <div className={`mt-1 px-3 py-1 rounded-full text-[11px] font-extrabold border ${pressed ? 'bg-amber-400/15 border-amber-400/40 text-amber-300' : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'}`}>
          {pressed ? '↑ Press Entire Tongue Firmly Against Palate' : '↓ Crisp Snap-Release Downward!'}
        </div>
      </div>
      <div className="flex items-center justify-between gap-2">
        <button type="button" onClick={() => setPlaying((p) => !p)} className="px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-[11px] font-extrabold flex items-center gap-1 cursor-pointer">
          {playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />} {playing ? 'Pause' : 'Play'}
        </button>
        <div className="flex gap-1">
          {[{ id: 'slow', l: 'Slow' }, { id: 'fast', l: 'Fast' }, { id: 'ramp', l: 'Ramp ↑' }].map((s) => (
            <button key={s.id} type="button" onClick={() => { setSpeed(s.id); setRep(0); }} className={`px-2 py-1 rounded-md text-[10px] font-bold cursor-pointer ${speed === s.id ? 'bg-amber-400 text-slate-950' : 'bg-slate-950 text-slate-300 border border-slate-700'}`}>
              {s.l}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 5. Isolated Lip-Only / Jaw-Only Vowels & Syllable Series Animator
 * Covers remaining 6 drills (Lips #3/#4/#5, Jaw #2/#3/#4) with live SVG + Voice!
 * ========================================================================== */
function SyllableMouthAnimator({ mode = 'lips', tokens = [] }) {
  const [playing, setPlaying] = useState(true);
  const [open, setOpen] = useState(true);
  const [activeIdx, setActiveIdx] = useState(0);
  const timersRef = useRef([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => clearTimeout(id));
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, []);

  useEffect(() => {
    if (!playing) return undefined;
    const id = setTimeout(() => setOpen((o) => !o), 680);
    return () => clearTimeout(id);
  }, [playing, open]);

  const list = Array.isArray(tokens) ? tokens.slice(0, 6) : [];
  const isSideView = mode === 'tongue-jaw' || mode === 'tongue-press';

  const modeCaption =
    mode === 'lip-only'
      ? open
        ? 'Round/Spread LIPS Only (Jaw Stays Still)'
        : 'Alternate Lip Shape Cleanly'
      : mode === 'jaw-only'
      ? open
        ? 'Drop JAW Open Vertically (Lips Relaxed)'
        : 'Close Jaw Smoothly'
      : mode === 'tongue-jaw'
      ? open
        ? 'Crisp Tongue Placement + Wide Jaw Drop'
        : 'Reset Tongue to Alveolar / Velar Anchor'
      : mode === 'tongue-press'
      ? open
        ? 'Press Tongue Downward (Jaw Completely Relaxed)'
        : 'Return Tongue to Rest'
      : mode === 'jaw'
      ? open
        ? 'Drop Jaw Wide on Every Syllable'
        : 'Close Cleanly Between Beats'
      : open
      ? 'Exaggerate Crisp Lip Burst (B / P / M / F / V)'
      : 'Press Lips Cleanly Together';

  return (
    <div onClick={(e) => e.stopPropagation()} className="mt-2 p-3.5 rounded-xl bg-slate-900 border border-amber-400/30 space-y-2.5">
      <div className="flex items-center justify-between text-[10px]">
        <span className="font-black uppercase tracking-wider text-amber-400 flex items-center gap-1">
          <Gauge className="w-3.5 h-3.5" /> Motion + Voice Guide
        </span>
        <button type="button" onClick={() => setPlaying((p) => !p)} className="px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-extrabold cursor-pointer">
          {playing ? 'Pause' : 'Play'}
        </button>
      </div>

      {/* Synchronized Mouth / Side-Profile SVG */}
      <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-2.5 flex flex-col items-center">
        {isSideView ? (
          <svg viewBox="0 0 240 110" className="w-full max-w-[210px] h-auto">
            <path d="M 46 44 Q 95 18 158 30 Q 174 34 178 46" fill="none" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
            <path
              d={open && mode === 'tongue-jaw' ? 'M 46 96 Q 112 106 176 96' : 'M 46 86 Q 112 92 176 84'}
              fill="none"
              stroke="#94a3b8"
              strokeWidth="2.5"
              style={{ transition: 'all 260ms ease' }}
            />
            <path
              d={
                open
                  ? 'M 54 84 Q 108 74 166 64 Q 168 74 152 80 Q 104 88 54 84 Z'
                  : 'M 54 80 Q 104 44 162 46 Q 164 56 146 66 Q 104 78 54 80 Z'
              }
              fill="#e07a72"
              stroke="#881337"
              strokeWidth="2"
              style={{ transition: 'all 260ms cubic-bezier(0.4, 0, 0.2, 1)' }}
            />
          </svg>
        ) : (
          <svg viewBox="0 0 240 110" className="w-full max-w-[210px] h-auto">
            <ellipse
              cx="120"
              cy="55"
              rx={mode === 'lip-only' ? (open ? 22 : 52) : mode === 'jaw-only' ? 36 : open ? 40 : 44}
              ry={mode === 'lip-only' ? 16 : open ? 30 : 8}
              fill="#e07a72"
              stroke="#881337"
              strokeWidth="2"
              style={{ transition: 'all 260ms cubic-bezier(0.4, 0, 0.2, 1)' }}
            />
            <ellipse
              cx="120"
              cy="55"
              rx={mode === 'lip-only' ? (open ? 10 : 34) : mode === 'jaw-only' ? 24 : open ? 26 : 30}
              ry={mode === 'lip-only' ? 8 : open ? 21 : 2}
              fill="#3b0d14"
              style={{ transition: 'all 260ms cubic-bezier(0.4, 0, 0.2, 1)' }}
            />
          </svg>
        )}
        <div className="mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-400/15 border border-amber-400/40 text-amber-300 text-center">
          {modeCaption}
        </div>
      </div>

      {/* Clickable Syllable Voice Buttons */}
      {list.length > 0 && (
        <div className="space-y-1.5">
          <div className="grid grid-cols-1 gap-1">
            {list.map((tok, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setActiveIdx(i);
                  speakText(tok, 0.82, 0.94);
                }}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-bold border flex items-center justify-between gap-2 cursor-pointer transition-all ${
                  activeIdx === i
                    ? 'bg-amber-400 text-slate-950 border-amber-300'
                    : 'bg-slate-950 text-slate-200 border-slate-700 hover:border-amber-400'
                }`}
              >
                <span className="truncate">{tok}</span>
                <Volume2 className="w-3.5 h-3.5 flex-shrink-0" />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => speakText(list.slice(0, 4).join('. '), 0.82, 0.94)}
            className="w-full py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-[11px] font-extrabold text-amber-300 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Hear Voice Sample (All Lines)</span>
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * Universal dispatcher for ALL 13 Articulator Gymnastics drills across Days 1–28.
 */
export default function ArticulatorDrillAnimator({ drill }) {
  if (!drill?.title) return null;

  switch (drill.title) {
    // 5 Lip Drills
    case 'Alternating Lip Overlap':
      return <LipOverlapAnimation />;
    case 'Tight Pucker & Vigorous Widen':
      return <PuckerWidenAnimation />;
    case 'Exaggerated Rapid Lip Syllables':
      return <SyllableMouthAnimator mode="lips" tokens={drill.tokens} />;
    case 'Lip-Only Vowels (Jaw & Tongue Relaxed)':
      return <SyllableMouthAnimator mode="lip-only" tokens={drill.tokens} />;
    case 'Jaw-Only Vowels (Lips & Tongue Relaxed)':
      return <SyllableMouthAnimator mode="jaw-only" tokens={drill.tokens} />;

    // 4 Tongue Drills
    case 'Palate Fold & Outward Stretch':
      return <PalateFoldAnimation />;
    case 'Cheek Push, Lip Reach & Side Waggle':
      return <CheekReachWaggleAnimation />;
    case 'Grooved Tongue Push':
      return <GroovedTongueAnimation />;
    case 'Rapid Palate Press & Release':
      return <PalateSnapAnimation />;

    // 4 Jaw Drills
    case 'Broad-Jaw Prolonged Vowels':
      return <BroadJawVowelsAnimation />;
    case 'Exaggerated Jaw Syllables':
      return <SyllableMouthAnimator mode="jaw" tokens={drill.tokens} />;
    case 'Combined Tongue & Jaw Syllables':
      return <SyllableMouthAnimator mode="tongue-jaw" tokens={drill.tokens} />;
    case 'Relaxed-Jaw Tongue-Press Vowel Series':
      return <SyllableMouthAnimator mode="tongue-press" tokens={drill.tokens} />;

    default:
      return drill.tokens ? <SyllableMouthAnimator mode="lips" tokens={drill.tokens} /> : null;
  }
}
