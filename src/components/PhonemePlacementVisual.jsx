import React, { useState, useEffect } from 'react';

const CATEGORY_MAP = {
  plosives: {
    label: 'Bilabial & Alveolar Plosives (B / P / T / D)',
    cue: 'Crisp lip seal or tongue-tip tap → clean air burst without puffing into the mic.',
    spotX: 168,
    spotY: 56
  },
  sibilants: {
    label: 'Sibilants (S / SH / Z)',
    cue: 'Keep tongue tip just behind upper teeth; round lips for "SH", flatten for sharp "S".',
    spotX: 156,
    spotY: 50
  },
  clusters: {
    label: 'Consonant Clusters (TH / ST / KST)',
    cue: 'Touch tongue tip gently between front teeth for "TH", then snap cleanly back to alveolar ridge.',
    spotX: 174,
    spotY: 60
  },
  liquids: {
    label: 'Liquids (L / R)',
    cue: 'Touch alveolar ridge cleanly for "L"; curl tongue slightly back without touching roof for "R".',
    spotX: 138,
    spotY: 44
  },
  velars: {
    label: 'Velars (K / G / NG)',
    cue: 'Lift the back of the tongue crisply to the soft palate and release cleanly.',
    spotX: 98,
    spotY: 46
  }
};

export default function PhonemePlacementVisual({ category = 'plosives' }) {
  const info = CATEGORY_MAP[category] || CATEGORY_MAP.plosives;
  const [pulse, setPulse] = useState(true);

  useEffect(() => {
    const id = setInterval(() => setPulse((p) => !p), 750);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row items-center gap-4">
      <svg viewBox="0 0 210 92" className="w-40 h-auto flex-shrink-0 select-none" role="img" aria-label={info.label}>
        {/* Hard/Soft Palate */}
        <path d="M 32 46 Q 82 14 148 26 Q 168 30 174 44" fill="none" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
        {/* Lower Jaw */}
        <path d="M 32 78 Q 100 84 170 72" fill="none" stroke="#94a3b8" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" />
        {/* Front Teeth */}
        <rect x="166" y="42" width="7" height="10" rx="1.5" fill="#e2e8f0" stroke="#64748b" strokeWidth="1" />
        <rect x="165" y="64" width="7" height="9" rx="1.5" fill="#e2e8f0" stroke="#64748b" strokeWidth="1" />
        {/* Tongue Base */}
        <path
          d="M 40 74 Q 95 66 154 58 Q 156 66 138 72 Q 90 78 40 74 Z"
          fill="#e07a72"
          fillOpacity="0.85"
          stroke="#881337"
          strokeWidth="1.5"
        />
        {/* Pulsing Active Articulation Contact Point */}
        <circle
          cx={info.spotX}
          cy={info.spotY}
          r={pulse ? 11 : 6}
          fill="#d97706"
          fillOpacity={pulse ? 0.35 : 0.75}
          stroke="#d97706"
          strokeWidth="2"
          style={{ transition: 'all 350ms ease' }}
        />
      </svg>
      <div className="space-y-1 text-center sm:text-left">
        <div className="text-[11px] font-black uppercase tracking-wider text-amber-400">
          Mouth Placement Target: {info.label}
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">{info.cue}</p>
      </div>
    </div>
  );
}
