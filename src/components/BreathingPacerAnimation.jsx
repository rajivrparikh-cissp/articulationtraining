import React, { useState, useEffect } from 'react';
import { Play, Pause, Volume2, Wind } from 'lucide-react';
import { soundEngine } from '../utils/audioUtils';

const BREATH_PROFILES = {
  1: {
    name: 'Vacuum Exhale → Reflex Inhale',
    phases: [
      { label: 'Exhale Completely (Push Empty)', secs: 5, scale: 0.62, tone: 'exhale' },
      { label: 'Deep Automatic Inhale', secs: 3, scale: 1.0, tone: 'inhale' }
    ],
    spoken: 'Exhale all air completely... push out the last drop... now let your lungs fill deeply and effortlessly.'
  },
  2: {
    name: 'Progressive Breath-Hold Control',
    phases: [
      { label: 'Moderate Diaphragmatic Inhale', secs: 4, scale: 0.96, tone: 'inhale' },
      { label: 'Calm Hold (Relax Shoulders)', secs: 8, scale: 0.96, tone: 'hold' },
      { label: 'Quiet Controlled Exhale', secs: 5, scale: 0.68, tone: 'exhale' }
    ],
    spoken: 'Take a comfortable moderate breath... hold calmly with relaxed shoulders... now exhale quietly and steadily.'
  },
  3: {
    name: '5 Quick Gasps & 5 Quick Puffs',
    phases: [
      { label: '5 Quick Diaphragm Gasps IN', secs: 3, scale: 1.0, tone: 'inhale' },
      { label: '5 Quick Controlled Puffs OUT', secs: 3, scale: 0.66, tone: 'exhale' }
    ],
    spoken: 'Stand tall. Five short, crisp gasps in... one, two, three, four, five. Now five quick puffs out... one, two, three, four, five.'
  },
  4: {
    name: 'Hearty "Ha Ha Ha" Exhalation',
    phases: [
      { label: 'Hearty "Ha! Ha! Ha!" Empty Out', secs: 4, scale: 0.64, tone: 'exhale' },
      { label: 'Quick Deep Diaphragm Refill', secs: 2, scale: 1.0, tone: 'inhale' }
    ],
    spoken: 'Laugh heartily from your belly: Ha! Ha! Ha! All the way empty... then inhale deeply and quickly.'
  },
  5: {
    name: 'Silent Nose Laugh',
    phases: [
      { label: 'Closed-Lip Silent Belly Pulses', secs: 4, scale: 0.72, tone: 'exhale' },
      { label: 'Smooth Nasal Expansion', secs: 3, scale: 0.98, tone: 'inhale' }
    ],
    spoken: 'Close your lips gently and laugh soundlessly through your nose, feeling your diaphragm bounce cleanly.'
  },
  6: {
    name: 'Abdominal Expansion (Book Drill)',
    phases: [
      { label: 'Inhale — Belly Rises Outward', secs: 4, scale: 1.0, tone: 'inhale' },
      { label: 'Exhale — Belly Flattens Slowly', secs: 4, scale: 0.66, tone: 'exhale' }
    ],
    spoken: 'Relax your chest and shoulders. Inhale so your abdomen rises smoothly... exhale and let your abdomen flatten slowly.'
  },
  7: {
    name: 'Waist-Bend Gravity Release',
    phases: [
      { label: 'Hang Limp — Gravity Expels Air', secs: 5, scale: 0.62, tone: 'exhale' },
      { label: 'Straighten Slowly & Inhale', secs: 3, scale: 1.0, tone: 'inhale' }
    ],
    spoken: 'Bend gently at the waist, hang completely limp as air expels naturally... then uncurl slowly and inhale deeply.'
  },
  8: {
    name: 'Ceiling Yawn & Sustained "Ah"',
    phases: [
      { label: 'Wide Yawn — Waist Expands', secs: 3, scale: 1.0, tone: 'inhale' },
      { label: 'Sustained Relaxed "Ahhhh..."', secs: 6, scale: 0.68, tone: 'exhale' }
    ],
    spoken: 'Open into a wide, relaxed yawn so your waist expands... now release a smooth, effortless ahhhh.'
  },
  9: {
    name: 'Single-Breath Counting (1 → 10)',
    phases: [
      { label: 'Deep Quiet Inhale', secs: 3, scale: 1.0, tone: 'inhale' },
      { label: 'Count Aloud 1–10 on One Breath', secs: 6, scale: 0.66, tone: 'exhale' }
    ],
    spoken: 'Deep quiet breath in... One, two, three, four, five, six, seven, eight, nine, ten — steady volume, zero strain.'
  },
  10: {
    name: 'Silent-Breath Phrase Control',
    phases: [
      { label: 'Silent Mic-Safe Inhale', secs: 2, scale: 0.98, tone: 'inhale' },
      { label: 'Finish Full Sentence Cleanly', secs: 6, scale: 0.68, tone: 'exhale' }
    ],
    spoken: 'Take a completely silent breath before speaking... deliver the entire sentence cleanly to the final consonant without running out of air.'
  }
};

export default function BreathingPacerAnimation({ drillId = 1 }) {
  const profile = BREATH_PROFILES[drillId] || BREATH_PROFILES[1];
  const [playing, setPlaying] = useState(true);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [secsLeft, setSecsLeft] = useState(profile.phases[0].secs);
  const [chimeOn, setChimeOn] = useState(false);

  useEffect(() => {
    setPhaseIdx(0);
    setSecsLeft(profile.phases[0].secs);
  }, [drillId, profile]);

  useEffect(() => {
    if (!playing) return undefined;
    const id = setTimeout(() => {
      if (secsLeft > 1) {
        setSecsLeft((s) => s - 1);
      } else {
        const nextIdx = (phaseIdx + 1) % profile.phases.length;
        setPhaseIdx(nextIdx);
        setSecsLeft(profile.phases[nextIdx].secs);
        if (chimeOn) {
          soundEngine.playExecutiveChime(profile.phases[nextIdx].tone === 'inhale' ? 'start' : 'phase');
        }
      }
    }, 1000);
    return () => clearTimeout(id);
  }, [playing, secsLeft, phaseIdx, profile, chimeOn]);

  const current = profile.phases[phaseIdx] || profile.phases[0];
  const isInhale = current.tone === 'inhale';
  const isHold = current.tone === 'hold';

  const speakCue = () => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(profile.spoken);
    u.lang = 'en-AU';
    u.rate = 0.88;
    window.speechSynthesis.speak(u);
  };

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-slate-950/80 border border-amber-400/30 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-amber-400">
          <Wind className="w-4 h-4" />
          <span>Guided Diaphragm Pacer — {profile.name}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={speakCue}
            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-amber-300 flex items-center gap-1.5 cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Hear Voice Guide</span>
          </button>
          <button
            type="button"
            onClick={() => setChimeOn((c) => !c)}
            className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-bold cursor-pointer ${
              chimeOn
                ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                : 'bg-slate-900 border-slate-700 text-slate-400'
            }`}
          >
            {chimeOn ? 'Chime: On' : 'Chime: Off'}
          </button>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="px-3 py-1.5 rounded-xl bg-amber-400 text-slate-950 text-xs font-extrabold flex items-center gap-1 cursor-pointer"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{playing ? 'Pause' : 'Play'}</span>
          </button>
        </div>
      </div>

      {/* Animated Diaphragm Expansion Ring */}
      <div className="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-xl bg-slate-900 border border-slate-800">
        <div className="relative w-28 h-28 flex items-center justify-center flex-shrink-0">
          <svg viewBox="0 0 120 120" className="w-28 h-28">
            <circle
              cx="60"
              cy="60"
              r="52"
              fill="none"
              stroke="#94a3b8"
              strokeOpacity="0.2"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
            <circle
              cx="60"
              cy="60"
              r={Math.round(48 * current.scale)}
              fill={isInhale ? '#059669' : isHold ? '#d97706' : '#0f172a'}
              fillOpacity={isInhale ? '0.22' : isHold ? '0.22' : '0.15'}
              stroke={isInhale ? '#059669' : isHold ? '#d97706' : '#64748b'}
              strokeWidth="3"
              style={{ transition: 'all 900ms cubic-bezier(0.4, 0, 0.2, 1)' }}
            />
            <text
              x="60"
              y="66"
              textAnchor="middle"
              fontSize="22"
              fontWeight="800"
              fill={isInhale ? '#059669' : isHold ? '#d97706' : '#64748b'}
            >
              {secsLeft}s
            </text>
          </svg>
        </div>

        <div className="space-y-2 text-center sm:text-left">
          <div
            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold border ${
              isInhale
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                : isHold
                ? 'bg-amber-400/15 border-amber-400/40 text-amber-300'
                : 'bg-slate-950 border-slate-700 text-slate-200'
            }`}
          >
            {current.label}
          </div>
          <p className="text-xs text-slate-400">
            Watch the diaphragm ring expand on inhale (ribs &amp; belly widen—shoulders stay still) and contract steadily on exhale.
          </p>
        </div>
      </div>
    </div>
  );
}
