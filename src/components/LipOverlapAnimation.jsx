import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Gauge } from 'lucide-react';

/**
 * Interactive anatomical SVG animation demonstrating:
 * "Alternating Lip Overlap — Stretch your lower lip over the upper lip,
 *  then stretch the upper lip down over the lower lip. Alternate with increasing speed."
 */
export default function LipOverlapAnimation() {
  const [playing, setPlaying] = useState(true);
  const [speedMode, setSpeedMode] = useState('ramp'); // 'slow' | 'medium' | 'fast' | 'ramp'
  const [phase, setPhase] = useState('lower-over'); // 'lower-over' | 'neutral' | 'upper-over'
  const [repCount, setRepCount] = useState(0);

  useEffect(() => {
    if (!playing) return undefined;

    // Interval in ms per half-cycle based on speedMode
    const baseMs =
      speedMode === 'slow'
        ? 1500
        : speedMode === 'medium'
        ? 950
        : speedMode === 'fast'
        ? 550
        : Math.max(480, 1450 - repCount * 95); // Auto-accelerate from 1450ms -> 480ms

    const id = setTimeout(() => {
      setPhase((prev) => {
        if (prev === 'lower-over') {
          return 'upper-over';
        }
        setRepCount((c) => (c >= 12 ? 0 : c + 1));
        return 'lower-over';
      });
    }, baseMs);

    return () => clearTimeout(id);
  }, [playing, speedMode, phase, repCount]);

  const isLowerOver = phase === 'lower-over';
  const currentTempoLabel =
    speedMode === 'ramp'
      ? `Auto-Accelerating (${Math.min(10, repCount + 1)}/10)`
      : speedMode === 'slow'
      ? 'Slow Precision'
      : speedMode === 'medium'
      ? 'Steady Rhythm'
      : 'Rapid Agility';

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
        <span className="text-[10px] font-bold text-slate-400">{currentTempoLabel}</span>
      </div>

      {/* Animated Side-Profile + Front Lip Overlap SVG */}
      <div className="relative rounded-xl bg-slate-950/80 border border-slate-800 p-3 flex flex-col items-center">
        <svg
          viewBox="0 0 260 130"
          className="w-full max-w-[240px] h-auto select-none"
          role="img"
          aria-label={
            isLowerOver
              ? 'Animation: Lower lip stretching up over the upper lip'
              : 'Animation: Upper lip stretching down over the lower lip'
          }
        >
          {/* Subtle face/chin contour */}
          <ellipse
            cx="130"
            cy="68"
            rx="102"
            ry="54"
            fill="none"
            stroke="#94a3b8"
            strokeOpacity="0.22"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />

          {/* Neutral center reference line */}
          <line
            x1="46"
            y1="66"
            x2="214"
            y2="66"
            stroke="#94a3b8"
            strokeOpacity="0.25"
            strokeWidth="1"
          />

          {/* Render back lip first, then overlapping front lip on top */}
          {isLowerOver ? (
            <>
              {/* Upper lip tucked slightly back */}
              <path
                d="M 64 66 Q 98 46 130 55 Q 162 46 196 66 Q 162 72 130 70 Q 98 72 64 66 Z"
                fill="#c26d6a"
                stroke="#7f1d1d"
                strokeWidth="1.5"
                style={{
                  transform: 'translateY(-3px) scaleY(0.88)',
                  transformOrigin: '130px 66px',
                  transition: 'all 320ms cubic-bezier(0.4, 0, 0.2, 1)'
                }}
              />
              {/* Lower lip stretched UP and OVER the upper lip */}
              <path
                d="M 60 72 Q 130 34 200 72 Q 165 96 130 96 Q 95 96 60 72 Z"
                fill="#e07a72"
                stroke="#881337"
                strokeWidth="2"
                style={{
                  transform: 'translateY(-11px)',
                  transformOrigin: '130px 72px',
                  transition: 'all 320ms cubic-bezier(0.4, 0, 0.2, 1)'
                }}
              />
              {/* Directional UP arrow */}
              <g style={{ transition: 'opacity 250ms ease' }}>
                <path
                  d="M 226 84 L 226 44 M 219 52 L 226 44 L 233 52"
                  fill="none"
                  stroke="#d97706"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            </>
          ) : (
            <>
              {/* Lower lip tucked slightly back */}
              <path
                d="M 64 68 Q 130 62 196 68 Q 164 92 130 92 Q 96 92 64 68 Z"
                fill="#c26d6a"
                stroke="#7f1d1d"
                strokeWidth="1.5"
                style={{
                  transform: 'translateY(4px) scaleY(0.88)',
                  transformOrigin: '130px 72px',
                  transition: 'all 320ms cubic-bezier(0.4, 0, 0.2, 1)'
                }}
              />
              {/* Upper lip stretched DOWN and OVER the lower lip */}
              <path
                d="M 60 64 Q 98 40 130 50 Q 162 40 200 64 Q 164 94 130 94 Q 96 94 60 64 Z"
                fill="#e07a72"
                stroke="#881337"
                strokeWidth="2"
                style={{
                  transform: 'translateY(9px)',
                  transformOrigin: '130px 64px',
                  transition: 'all 320ms cubic-bezier(0.4, 0, 0.2, 1)'
                }}
              />
              {/* Directional DOWN arrow */}
              <g style={{ transition: 'opacity 250ms ease' }}>
                <path
                  d="M 226 44 L 226 84 M 219 76 L 226 84 L 233 76"
                  fill="none"
                  stroke="#059669"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            </>
          )}
        </svg>

        {/* Live Phase Caption Pill */}
        <div
          className={`mt-1 px-3 py-1 rounded-full text-[11px] font-extrabold border transition-all ${
            isLowerOver
              ? 'bg-amber-400/15 border-amber-400/40 text-amber-300'
              : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
          }`}
        >
          {isLowerOver
            ? '↑ Step 1: Stretch LOWER lip OVER upper lip'
            : '↓ Step 2: Stretch UPPER lip DOWN over lower lip'}
        </div>
      </div>

      {/* Controls: Play/Pause + Speed Selector */}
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
              setRepCount(0);
              setPhase('lower-over');
              setPlaying(true);
            }}
            className="p-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-300 hover:text-white cursor-pointer"
            aria-label="Restart animation"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-1">
          {[
            { id: 'slow', label: 'Slow' },
            { id: 'medium', label: 'Med' },
            { id: 'fast', label: 'Fast' },
            { id: 'ramp', label: 'Ramp ↑' }
          ].map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setSpeedMode(s.id);
                setRepCount(0);
              }}
              className={`px-2 py-1 rounded-md text-[10px] font-bold cursor-pointer ${
                speedMode === s.id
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
