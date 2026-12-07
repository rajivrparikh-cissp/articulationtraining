import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Gauge } from 'lucide-react';

/**
 * Interactive side-profile SVG animation demonstrating:
 * "Palate Fold & Outward Stretch — Double your tongue back against your palate
 *  as far as possible, then stretch it outward from your mouth. Repeat 10 times."
 */
export default function PalateFoldAnimation() {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState('steady'); // 'slow' | 'steady' | 'brisk'
  const [phase, setPhase] = useState('fold'); // 'fold' | 'stretch'
  const [repCount, setRepCount] = useState(1);

  useEffect(() => {
    if (!playing) return undefined;

    const ms = speed === 'slow' ? 1600 : speed === 'steady' ? 1150 : 750;
    const id = setTimeout(() => {
      setPhase((prev) => {
        if (prev === 'fold') return 'stretch';
        setRepCount((r) => (r >= 10 ? 1 : r + 1));
        return 'fold';
      });
    }, ms);

    return () => clearTimeout(id);
  }, [playing, speed, phase]);

  const isFold = phase === 'fold';

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="mt-2 p-3.5 rounded-xl bg-slate-900 border border-amber-400/30 space-y-3"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-black uppercase tracking-wider text-amber-400 flex items-center gap-1">
          <Gauge className="w-3.5 h-3.5" />
          <span>Live Motion Guide</span>
        </span>
        <span className="text-[10px] font-bold text-slate-400">
          Rep {repCount} / 10
        </span>
      </div>

      {/* Side-Profile Oral Cavity & Animated Tongue SVG */}
      <div className="relative rounded-xl bg-slate-950/80 border border-slate-800 p-3 flex flex-col items-center">
        <svg
          viewBox="0 0 260 130"
          className="w-full max-w-[240px] h-auto select-none"
          role="img"
          aria-label={
            isFold
              ? 'Animation: Tongue doubling back against the upper palate'
              : 'Animation: Tongue stretching straight outward past the lips'
          }
        >
          {/* Upper Palate Arch (Hard + Soft Palate) */}
          <path
            d="M 48 56 Q 92 22 156 32 Q 174 36 180 48"
            fill="none"
            stroke="#94a3b8"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <text x="72" y="24" fontSize="9" fill="#94a3b8" fontWeight="700">
            PALATE
          </text>

          {/* Lower Jaw / Floor of Mouth */}
          <path
            d="M 48 98 Q 115 104 176 92"
            fill="none"
            stroke="#94a3b8"
            strokeOpacity="0.65"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Upper & Lower Front Teeth (right side = mouth opening) */}
          <rect x="172" y="47" width="8" height="11" rx="2" fill="#e2e8f0" stroke="#64748b" strokeWidth="1" />
          <rect x="171" y="79" width="8" height="10" rx="2" fill="#e2e8f0" stroke="#64748b" strokeWidth="1" />

          {/* Upper & Lower Lip Profile */}
          <path
            d="M 181 44 Q 191 48 186 56"
            fill="none"
            stroke="#e07a72"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M 186 81 Q 192 89 180 94"
            fill="none"
            stroke="#e07a72"
            strokeWidth="4"
            strokeLinecap="round"
          />

          {/* Animated Tongue */}
          {isFold ? (
            <>
              {/* Tongue doubled back against the palate */}
              <path
                d="M 54 92 Q 95 92 132 76 Q 152 64 134 46 Q 112 34 94 42 Q 114 48 116 62 Q 98 74 54 80 Z"
                fill="#e07a72"
                stroke="#881337"
                strokeWidth="2"
                style={{ transition: 'all 340ms cubic-bezier(0.4, 0, 0.2, 1)' }}
              />
              {/* Curved backward fold arrow */}
              <path
                d="M 154 64 Q 146 38 114 38"
                fill="none"
                stroke="#d97706"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              <path
                d="M 121 32 L 112 38 L 120 44"
                fill="none"
                stroke="#d97706"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          ) : (
            <>
              {/* Tongue stretched straight outward past the lips */}
              <path
                d="M 54 90 Q 115 86 176 74 L 222 69 Q 232 67 222 62 L 174 62 Q 115 68 54 78 Z"
                fill="#e07a72"
                stroke="#881337"
                strokeWidth="2"
                style={{ transition: 'all 340ms cubic-bezier(0.4, 0, 0.2, 1)' }}
              />
              {/* Outward stretch arrow */}
              <path
                d="M 196 52 L 236 52 M 228 46 L 236 52 L 228 58"
                fill="none"
                stroke="#059669"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          )}
        </svg>

        {/* Live Phase Caption Pill */}
        <div
          className={`mt-1 px-3 py-1 rounded-full text-[11px] font-extrabold border transition-all ${
            isFold
              ? 'bg-amber-400/15 border-amber-400/40 text-amber-300'
              : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
          }`}
        >
          {isFold
            ? '↶ Step 1: Double tongue BACK against palate'
            : '→ Step 2: Stretch tongue OUTWARD past lips'}
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="px-2.5 py-1.5 rounded-lg bg-amber-400 text-slate-950 text-[11px] font-extrabold flex items-center gap-1 cursor-pointer"
          >
            {playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span>{playing ? 'Pause' : 'Play'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setRepCount(1);
              setPhase('fold');
              setPlaying(true);
            }}
            className="p-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-300 hover:text-white cursor-pointer"
            aria-label="Restart 10 reps"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-1">
          {[
            { id: 'slow', label: 'Slow' },
            { id: 'steady', label: 'Steady' },
            { id: 'brisk', label: 'Brisk' }
          ].map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSpeed(s.id)}
              className={`px-2 py-1 rounded-md text-[10px] font-bold cursor-pointer ${
                speed === s.id
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-slate-950 text-slate-300 border border-slate-700'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
