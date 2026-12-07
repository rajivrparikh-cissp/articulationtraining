import React, { useState, useEffect, useRef } from 'react';
import LipOverlapAnimation from './LipOverlapAnimation';
import PalateFoldAnimation from './PalateFoldAnimation';
import BroadJawVowelsAnimation from './BroadJawVowelsAnimation';
import {
  BookOpen,
  Wind,
  Volume2,
  Gauge,
  ClipboardCheck,
  CheckCircle2,
  AlertTriangle,
  Play,
  Square,
  RotateCcw,
  Shuffle,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Award,
  ArrowRight,
  Mic
} from 'lucide-react';
import {
  REFERENCE_BOOKS_META,
  VOICE_PILLARS,
  ARTICULATION_THREE_CONDITIONS,
  VOICE_MECHANICS_SUMMARY,
  RELAXATION_WARNING,
  VOICE_RELAXATION_STEPS,
  BREATHING_EXERCISES,
  PITCH_AND_PROJECTION_DRILLS,
  ARTICULATOR_GYMNASTICS,
  PACING_LAB_DATA,
  INFLECTION_SHIFT_DRILL,
  PITCH_CONTOUR_PATTERNS,
  ORATORY_VARIETY_PASSAGES,
  SPEECH_PROFILE_CATEGORIES,
  WM_ARTICULATION_CATEGORIES,
  WM_TONGUE_TWISTERS
} from '../data/referenceBooksData';
import {
  getMasteredTwisters,
  toggleMasteredTwister,
  getSpeechProfileRatings,
  saveSpeechProfileRating,
  resetSpeechProfileRatings
} from '../utils/storage';

const SUB_TABS = [
  { id: 'mechanics', label: 'Voice Mechanics & Warmups', badge: 'Toastmasters', icon: Wind },
  { id: 'twisters', label: '29 Articulation Drills', badge: 'William & Mary', icon: Mic },
  { id: 'pacing', label: 'WPM Pacing & Variety', badge: '120–160 WPM', icon: Gauge },
  { id: 'profile', label: '24-Point Speech Profile', badge: 'Diagnostic', icon: ClipboardCheck }
];

export default function ReferenceLibrary({ highContrast = false, fontScale = 1.0 }) {
  const [subTab, setSubTab] = useState('mechanics');

  // Mechanics state
  const [checkedRelaxSteps, setCheckedRelaxSteps] = useState([]);
  const [gymnasticsTab, setGymnasticsTab] = useState('lips');

  // 29 Articulation Drills state
  const [twisterCategory, setTwisterCategory] = useState('all');
  const [activeTwisterId, setActiveTwisterId] = useState(WM_TONGUE_TWISTERS[0].id);
  const [masteredTwisters, setMasteredTwisters] = useState(() => getMasteredTwisters());
  const [tempoMode, setTempoMode] = useState('precision'); // precision | executive | rapid

  // WPM Pacing Timer state
  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [selectedWordCount, setSelectedWordCount] = useState(150);
  const [calculatedWpm, setCalculatedWpm] = useState(null);
  const timerRef = useRef(null);

  // Vocal Variety state
  const [activeInflectionIdx, setActiveInflectionIdx] = useState(0);
  const [activePassageId, setActivePassageId] = useState(ORATORY_VARIETY_PASSAGES[0].id);

  // 24-Point Speech Profile state
  const [profileRatings, setProfileRatings] = useState(() => getSpeechProfileRatings());

  useEffect(() => {
    if (timerRunning) {
      timerRef.current = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerRunning]);

  const cardClass = highContrast
    ? 'bg-black border-2 border-white text-white'
    : 'bg-slate-900/80 border border-slate-800 text-slate-100';

  const subtleCardClass = highContrast
    ? 'bg-black border border-slate-600 text-white'
    : 'bg-slate-950/70 border border-slate-800/80 text-slate-200';

  // Twisters helpers
  const filteredTwisters =
    twisterCategory === 'all'
      ? WM_TONGUE_TWISTERS
      : WM_TONGUE_TWISTERS.filter((t) => t.category === twisterCategory);

  const activeTwister =
    filteredTwisters.find((t) => t.id === activeTwisterId) || filteredTwisters[0] || WM_TONGUE_TWISTERS[0];

  const activeTwisterIndex = filteredTwisters.findIndex((t) => t.id === activeTwister.id);

  const handleNextTwister = () => {
    const nextIdx = (activeTwisterIndex + 1) % filteredTwisters.length;
    setActiveTwisterId(filteredTwisters[nextIdx].id);
  };

  const handlePrevTwister = () => {
    const prevIdx = (activeTwisterIndex - 1 + filteredTwisters.length) % filteredTwisters.length;
    setActiveTwisterId(filteredTwisters[prevIdx].id);
  };

  const handleShuffleTwister = () => {
    if (filteredTwisters.length <= 1) return;
    let rand = activeTwisterIndex;
    while (rand === activeTwisterIndex) {
      rand = Math.floor(Math.random() * filteredTwisters.length);
    }
    setActiveTwisterId(filteredTwisters[rand].id);
  };

  const handleToggleMastered = (id) => {
    const updated = toggleMasteredTwister(id);
    setMasteredTwisters(updated);
  };

  // Timer helpers
  const handleStartTimer = () => {
    setElapsedSeconds(0);
    setCalculatedWpm(null);
    setTimerRunning(true);
  };

  const handleStopAndCalculate = (wordMilestone) => {
    setTimerRunning(false);
    const words = wordMilestone || selectedWordCount;
    setSelectedWordCount(words);
    if (elapsedSeconds > 0) {
      const wpm = Math.round((words / elapsedSeconds) * 60);
      setCalculatedWpm(wpm);
    }
  };

  const handleResetTimer = () => {
    setTimerRunning(false);
    setElapsedSeconds(0);
    setCalculatedWpm(null);
  };

  const formatClock = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  // Speech profile helpers
  const handleRateTrait = (traitId, value) => {
    const updated = saveSpeechProfileRating(traitId, value);
    setProfileRatings(updated);
  };

  const handleResetProfile = () => {
    setProfileRatings(resetSpeechProfileRatings());
  };

  const allTraits = SPEECH_PROFILE_CATEGORIES.flatMap((cat) =>
    cat.traits.map((tr) => ({ ...tr, categoryTitle: cat.title, recommendedTab: cat.recommendedTab, recommendationText: cat.recommendationText }))
  );
  const ratedTraits = allTraits.filter((tr) => typeof profileRatings[tr.id] === 'number');
  const challengeTraits = ratedTraits.filter((tr) => profileRatings[tr.id] <= 4);
  const avgProfileScore =
    ratedTraits.length > 0
      ? (ratedTraits.reduce((sum, tr) => sum + profileRatings[tr.id], 0) / ratedTraits.length).toFixed(1)
      : null;

  const activePassage =
    ORATORY_VARIETY_PASSAGES.find((p) => p.id === activePassageId) || ORATORY_VARIETY_PASSAGES[0];

  const toggleRelaxStep = (stepNum) => {
    setCheckedRelaxSteps((prev) =>
      prev.includes(stepNum) ? prev.filter((s) => s !== stepNum) : [...prev, stepNum]
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Header Banner */}
      <div className={`rounded-3xl p-6 sm:p-8 ${cardClass}`}>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-300 text-xs font-bold uppercase tracking-wider">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Integrated Reference Books Library</span>
            </div>
            <h1
              className="text-2xl sm:text-3xl font-extrabold text-white font-display tracking-tight"
              style={{ fontSize: `${1.75 * fontScale}rem` }}
            >
              Voice Mastery &amp; Articulation Reference Studio
            </h1>
            <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">
              Interactive training drills, vocal mechanics, WPM calibration, and self-diagnostics extracted directly from your two reference PDFs so you can train with them inside your 9-minute daily routine.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 flex-shrink-0">
            {REFERENCE_BOOKS_META.map((book) => (
              <div
                key={book.id}
                className={`px-4 py-3 rounded-2xl border text-left max-w-[240px] ${
                  highContrast ? 'bg-black border-white' : 'bg-slate-950/90 border-slate-800'
                }`}
              >
                <div className="text-[10px] font-black uppercase tracking-wider text-amber-400">
                  {book.pages} {book.pages === 1 ? 'Page PDF' : 'Pages PDF'}
                </div>
                <div className="text-xs font-bold text-white mt-0.5 truncate">{book.title}</div>
                <div className="text-[11px] text-slate-400 truncate">{book.author}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Sub-Navigation Tabs (56px Min Tap Target) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-6">
          {SUB_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = subTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSubTab(tab.id)}
                className={`min-h-[56px] px-4 py-3 rounded-2xl font-bold text-left flex items-center justify-between transition-all cursor-pointer border-2 ${
                  isActive
                    ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-lg shadow-amber-400/20'
                    : highContrast
                    ? 'bg-black text-white border-slate-700 hover:border-white'
                    : 'bg-slate-950/70 text-slate-300 border-slate-800 hover:border-slate-600 hover:text-white'
                }`}
                style={{ fontSize: `${0.875 * fontScale}rem` }}
              >
                <div className="flex items-center space-x-2.5 min-w-0">
                  <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-slate-950' : 'text-amber-400'}`} />
                  <span className="truncate">{tab.label}</span>
                </div>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-black flex-shrink-0 ml-2 ${
                    isActive ? 'bg-slate-950 text-amber-300' : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {tab.badge}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ===================================================================== */}
      {/* TAB 1: VOICE MECHANICS, RELAXATION, BREATHING & ARTICULATOR DRILLS    */}
      {/* ===================================================================== */}
      {subTab === 'mechanics' && (
        <div className="space-y-6">
          {/* 5 Pillars + 3 Conditions */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className={`rounded-3xl p-6 ${cardClass}`}>
              <h2 className="text-lg font-extrabold text-white mb-1 flex items-center space-x-2">
                <Award className="w-5 h-5 text-amber-400" />
                <span>5 Pillars of an Authoritative Voice</span>
              </h2>
              <p className="text-xs text-slate-400 mb-4">From Toastmasters “Your Speaking Voice” (Page 3)</p>
              <div className="space-y-2.5">
                {VOICE_PILLARS.map((pillar, idx) => (
                  <div key={pillar.title} className={`p-3.5 rounded-2xl ${subtleCardClass}`}>
                    <div className="flex items-baseline space-x-2">
                      <span className="text-xs font-black text-amber-400">0{idx + 1}.</span>
                      <span className="text-sm font-bold text-white">{pillar.title}</span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">{pillar.description}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className={`rounded-3xl p-6 flex flex-col justify-between space-y-5 ${cardClass}`}>
              <div>
                <h2 className="text-lg font-extrabold text-white mb-1 flex items-center space-x-2">
                  <Volume2 className="w-5 h-5 text-amber-400" />
                  <span>How Voice &amp; Clear Articulation Work</span>
                </h2>
                <p className="text-xs text-slate-400 mb-4">Vocal Mechanics &amp; The 3 Conditions for Articulation</p>
                <div className="space-y-2.5 mb-5">
                  {VOICE_MECHANICS_SUMMARY.map((item) => (
                    <div key={item.title} className={`p-3.5 rounded-2xl ${subtleCardClass}`}>
                      <div className="text-sm font-bold text-amber-300">{item.title}</div>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">{item.detail}</p>
                    </div>
                  ))}
                </div>

                <h3 className="text-xs uppercase font-black tracking-wider text-amber-400 mb-2.5">
                  3 Conditions Required for Clear Articulation
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {ARTICULATION_THREE_CONDITIONS.map((cond) => (
                    <div key={cond.step} className={`p-3 rounded-2xl ${subtleCardClass}`}>
                      <div className="text-xs font-black text-amber-400">Condition {cond.step}</div>
                      <div className="text-xs font-bold text-white mt-0.5">{cond.title}</div>
                      <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">{cond.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* 6-Step Voice Relaxation Method */}
          <section className={`rounded-3xl p-6 ${cardClass}`}>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
              <div>
                <h2 className="text-lg font-extrabold text-white">6-Step Voice Relaxation Protocol</h2>
                <p className="text-xs text-slate-400">
                  Eliminate throat tightness (“talking in the throat”) before high-stakes interviews or board briefings.
                </p>
              </div>
              <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-amber-400/10 text-amber-300 border border-amber-400/30 self-start">
                {checkedRelaxSteps.length} / 6 Completed
              </span>
            </div>

            <div className="mb-4 p-3.5 rounded-2xl bg-amber-950/30 border border-amber-500/40 flex items-start space-x-3">
              <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-amber-200 leading-relaxed">{RELAXATION_WARNING}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {VOICE_RELAXATION_STEPS.map((item) => {
                const done = checkedRelaxSteps.includes(item.step);
                return (
                  <button
                    key={item.step}
                    onClick={() => toggleRelaxStep(item.step)}
                    className={`min-h-[56px] p-4 rounded-2xl text-left border-2 transition-all cursor-pointer ${
                      done
                        ? 'bg-emerald-950/30 border-emerald-500/60'
                        : highContrast
                        ? 'bg-black border-slate-700 hover:border-white'
                        : 'bg-slate-950/70 border-slate-800 hover:border-amber-400/50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-sm font-bold text-white">
                        Step {item.step}: {item.title}
                      </span>
                      <CheckCircle2 className={`w-5 h-5 flex-shrink-0 ${done ? 'text-emerald-400' : 'text-slate-600'}`} />
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{item.instruction}</p>
                    {item.practiceTokens && (
                      <div className="flex flex-wrap gap-1.5 mt-2.5">
                        {item.practiceTokens.map((tok) => (
                          <span
                            key={tok}
                            className="px-2.5 py-1 rounded-lg bg-amber-400/15 text-amber-300 text-xs font-mono font-bold border border-amber-400/30"
                          >
                            {tok}
                          </span>
                        ))}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* 10 Diaphragmatic Breathing Exercises */}
          <section className={`rounded-3xl p-6 ${cardClass}`}>
            <h2 className="text-lg font-extrabold text-white mb-1">
              10 Diaphragmatic Breathing Exercises for Volume &amp; Authority
            </h2>
            <p className="text-xs text-slate-400 mb-4">
              Watch your shoulders: if they rise on inhale, you are breathing shallowly. Keep movement below the ribs.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {BREATHING_EXERCISES.map((ex) => (
                <div key={ex.id} className={`p-4 rounded-2xl ${subtleCardClass}`}>
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="w-6 h-6 rounded-lg bg-amber-400/15 text-amber-300 text-xs font-black flex items-center justify-center">
                      {ex.id}
                    </span>
                    <h3 className="text-sm font-bold text-white">{ex.title}</h3>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{ex.instruction}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Pitch & Projection */}
          <section className={`rounded-3xl p-6 ${cardClass}`}>
            <h2 className="text-lg font-extrabold text-white mb-1">
              Pitch Control &amp; Forward Projection Drills
            </h2>
            <p className="text-xs text-slate-400 mb-4">
              Bring your voice “out of the throat” and focus it forward on your lips and the bridge of your nose.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {PITCH_AND_PROJECTION_DRILLS.map((drill) => (
                <div key={drill.id} className={`p-4 rounded-2xl ${subtleCardClass}`}>
                  <span className="text-[10px] font-black uppercase tracking-wider text-amber-400">
                    {drill.category}
                  </span>
                  <h3 className="text-sm font-bold text-white mt-0.5 mb-1.5">{drill.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{drill.instruction}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Physical Articulator Gymnastics: Lips, Tongue, Jaw */}
          <section className={`rounded-3xl p-6 ${cardClass}`}>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
              <div>
                <h2 className="text-lg font-extrabold text-white">
                  Articulator Gymnastics (Lips, Tongue &amp; Jaw)
                </h2>
                <p className="text-xs text-slate-400">
                  Train your speech muscles like an athlete—exaggerate every movement while breathing diaphragmatically.
                </p>
              </div>
              <div className="flex space-x-2">
                {['lips', 'tongue', 'jaw'].map((part) => (
                  <button
                    key={part}
                    onClick={() => setGymnasticsTab(part)}
                    className={`min-h-[56px] px-4 rounded-2xl font-bold text-xs uppercase tracking-wider cursor-pointer border-2 transition-all ${
                      gymnasticsTab === part
                        ? 'bg-amber-400 text-slate-950 border-amber-300'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    {part}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-extrabold text-amber-300">
                {ARTICULATOR_GYMNASTICS[gymnasticsTab].title}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {ARTICULATOR_GYMNASTICS[gymnasticsTab].drills.map((drill, idx) => (
                  <div key={drill.title} className={`p-4 rounded-2xl ${subtleCardClass}`}>
                    <div className="text-sm font-bold text-white mb-1">
                      {idx + 1}. {drill.title}
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{drill.instruction}</p>
                    {drill.title === 'Alternating Lip Overlap' && <LipOverlapAnimation />}
                    {drill.title === 'Palate Fold & Outward Stretch' && <PalateFoldAnimation />}
                    {drill.title === 'Broad-Jaw Prolonged Vowels' && <BroadJawVowelsAnimation />}
                    {drill.title !== 'Broad-Jaw Prolonged Vowels' && drill.tokens && (
                      <div className="mt-3 space-y-1.5">
                        {drill.tokens.map((line) => (
                          <div
                            key={line}
                            className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 font-mono text-xs text-amber-200"
                          >
                            {line}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 2: 29 PRECISION ARTICULATION DRILLS (WILLIAM & MARY PDF)          */}
      {/* ===================================================================== */}
      {subTab === 'twisters' && (
        <div className="space-y-6">
          {/* Interactive Teleprompter Stage */}
          <section className={`rounded-3xl p-6 sm:p-8 ${cardClass}`}>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
              <div>
                <span className="text-[11px] font-black uppercase tracking-wider text-amber-400">
                  William &amp; Mary Writing Resources Center • Drill {activeTwisterIndex + 1} of {filteredTwisters.length}
                </span>
                <h2 className="text-lg font-extrabold text-white mt-0.5">
                  Precision Diction Teleprompter
                </h2>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  {masteredTwisters.length} / {WM_TONGUE_TWISTERS.length} Mastered
                </span>
              </div>
            </div>

            {/* Tempo Mode Selector */}
            <div className="flex flex-wrap gap-2 mb-5">
              {[
                { id: 'precision', label: '1. Slow Precision (Exaggerated Consonants)' },
                { id: 'executive', label: '2. Executive Cadence (135 WPM Authority)' },
                { id: 'rapid', label: '3. Rapid Agility (3x Without Slurring)' }
              ].map((mode) => (
                <button
                  key={mode.id}
                  onClick={() => setTempoMode(mode.id)}
                  className={`min-h-[48px] px-3.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    tempoMode === mode.id
                      ? 'bg-amber-400/20 text-amber-300 border-amber-400'
                      : 'bg-slate-950/70 text-slate-400 border-slate-800 hover:text-white'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>

            {/* Teleprompter Display */}
            <div className={`p-6 sm:p-8 rounded-2xl text-center space-y-4 ${subtleCardClass}`}>
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-700 text-xs font-bold text-amber-300">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{activeTwister.focus}</span>
              </div>
              <p
                className="font-extrabold text-white leading-snug max-w-3xl mx-auto"
                style={{ fontSize: `${1.5 * fontScale}rem` }}
              >
                “{activeTwister.phrase}”
              </p>
              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto">
                <strong className="text-amber-400">Coach Tip: </strong>
                {activeTwister.tip}
              </p>
            </div>

            {/* Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 mt-5">
              <div className="flex items-center space-x-2">
                <button
                  onClick={handlePrevTwister}
                  className="min-h-[56px] px-4 rounded-2xl bg-slate-950 hover:bg-slate-800 border-2 border-slate-700 text-white font-bold text-xs flex items-center space-x-1.5 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>
                <button
                  onClick={handleShuffleTwister}
                  className="min-h-[56px] px-4 rounded-2xl bg-slate-950 hover:bg-slate-800 border-2 border-slate-700 text-amber-300 font-bold text-xs flex items-center space-x-1.5 cursor-pointer"
                >
                  <Shuffle className="w-4 h-4" />
                  <span>Shuffle</span>
                </button>
                <button
                  onClick={handleNextTwister}
                  className="min-h-[56px] px-4 rounded-2xl bg-slate-950 hover:bg-slate-800 border-2 border-slate-700 text-white font-bold text-xs flex items-center space-x-1.5 cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <button
                onClick={() => handleToggleMastered(activeTwister.id)}
                className={`min-h-[56px] px-5 rounded-2xl font-bold text-xs flex items-center space-x-2 cursor-pointer border-2 transition-all ${
                  masteredTwisters.includes(activeTwister.id)
                    ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                    : 'bg-amber-400 hover:bg-amber-300 text-slate-950 border-amber-300'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {masteredTwisters.includes(activeTwister.id) ? 'Mastered ✓' : 'Mark Drill Mastered'}
                </span>
              </button>
            </div>
          </section>

          {/* Category Filter + Full 29-Drill Grid */}
          <section className={`rounded-3xl p-6 ${cardClass}`}>
            <div className="flex flex-wrap gap-2 mb-5">
              {WM_ARTICULATION_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => {
                    setTwisterCategory(cat.id);
                    const nextList =
                      cat.id === 'all'
                        ? WM_TONGUE_TWISTERS
                        : WM_TONGUE_TWISTERS.filter((t) => t.category === cat.id);
                    if (nextList.length > 0) setActiveTwisterId(nextList[0].id);
                  }}
                  className={`min-h-[48px] px-4 rounded-2xl text-xs font-bold border-2 cursor-pointer transition-all ${
                    twisterCategory === cat.id
                      ? 'bg-amber-400 text-slate-950 border-amber-300'
                      : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-600'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredTwisters.map((item, idx) => {
                const isSelected = item.id === activeTwister.id;
                const isMastered = masteredTwisters.includes(item.id);
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTwisterId(item.id)}
                    className={`min-h-[56px] p-4 rounded-2xl text-left border-2 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-amber-400/15 border-amber-400'
                        : isMastered
                        ? 'bg-emerald-950/20 border-emerald-500/40 hover:border-emerald-400'
                        : highContrast
                        ? 'bg-black border-slate-700 hover:border-white'
                        : 'bg-slate-950/70 border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[11px] font-black text-amber-400 uppercase tracking-wider">
                        #{idx + 1} • {item.focus}
                      </span>
                      {isMastered && <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />}
                    </div>
                    <p className="text-sm font-semibold text-white leading-snug">{item.phrase}</p>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 3: WPM PACING CALIBRATION & VOCAL VARIETY (TOASTMASTERS PDF)      */}
      {/* ===================================================================== */}
      {subTab === 'pacing' && (
        <div className="space-y-6">
          {/* Live JFK 50-Word WPM Calibration Lab */}
          <section className={`rounded-3xl p-6 ${cardClass}`}>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-5">
              <div>
                <span className="text-[11px] font-black uppercase tracking-wider text-amber-400">
                  Talk With Time, Not Against It • Target: 120–160 WPM
                </span>
                <h2 className="text-lg font-extrabold text-white mt-0.5">
                  Live Speaking-Rate Calibration Timer (50-Word Intervals)
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Click Start, read the JFK passage aloud in your natural voice, then click the green word-count marker where you stop.
                </p>
              </div>

              <div className="flex items-center space-x-3">
                <div className="px-4 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-center min-w-[96px]">
                  <div className="text-[10px] uppercase font-bold text-slate-400">Elapsed</div>
                  <div className="text-xl font-mono font-black text-amber-300">{formatClock(elapsedSeconds)}</div>
                </div>
                {!timerRunning ? (
                  <button
                    onClick={handleStartTimer}
                    className="min-h-[56px] px-5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs flex items-center space-x-2 cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-slate-950" />
                    <span>Start Timed Read</span>
                  </button>
                ) : (
                  <button
                    onClick={() => handleStopAndCalculate(selectedWordCount)}
                    className="min-h-[56px] px-5 rounded-2xl bg-rose-500 hover:bg-rose-400 text-white font-extrabold text-xs flex items-center space-x-2 cursor-pointer"
                  >
                    <Square className="w-4 h-4 fill-white" />
                    <span>Stop</span>
                  </button>
                )}
                <button
                  onClick={handleResetTimer}
                  className="min-h-[56px] px-3.5 rounded-2xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-300 cursor-pointer"
                  title="Reset Timer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* WPM Result Banner */}
            {calculatedWpm !== null && (
              <div
                className={`mb-5 p-4 rounded-2xl border-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${
                  calculatedWpm >= 120 && calculatedWpm <= 160
                    ? 'bg-emerald-950/30 border-emerald-500/60'
                    : 'bg-amber-950/30 border-amber-500/60'
                }`}
              >
                <div>
                  <div className="text-xs font-black uppercase tracking-wider text-amber-300">
                    Measured Speaking Rate ({selectedWordCount} words in {elapsedSeconds}s)
                  </div>
                  <div className="text-2xl font-extrabold text-white mt-0.5">
                    {calculatedWpm} WPM —{' '}
                    {calculatedWpm < 120
                      ? 'Slow Speaker (<120 WPM)'
                      : calculatedWpm <= 160
                      ? 'Optimal Executive Range (120–160 WPM) ✓'
                      : 'Fast Speaker (>160 WPM)'}
                  </div>
                </div>
                <div className="text-xs text-slate-200 max-w-md">
                  {calculatedWpm < 120
                    ? 'Prescription: Practice the 17 crisp Slow-Speaker Speed-Up words below to increase energy and vocal agility.'
                    : calculatedWpm > 160
                    ? 'Prescription: Practice the 26 Fast-Speaker Slowdown words below—spend 2 full seconds elongating each word.'
                    : 'Excellent executive cadence! Vary your pace selectively to emphasize critical strategic points.'}
                </div>
              </div>
            )}

            {/* JFK Passage with clickable 50-word markers */}
            <div className={`p-5 rounded-2xl space-y-3 max-h-[340px] overflow-y-auto ${subtleCardClass}`}>
              <div className="text-xs font-bold text-amber-300">
                {PACING_LAB_DATA.jfkTitle} — {PACING_LAB_DATA.jfkAuthor}
              </div>
              <div className="text-sm text-slate-200 leading-relaxed space-y-2" style={{ fontSize: `${0.95 * fontScale}rem` }}>
                {PACING_LAB_DATA.jfkSegments.map((seg) => (
                  <span key={seg.words}>
                    {seg.text}{' '}
                    <button
                      onClick={() => handleStopAndCalculate(seg.words)}
                      className="inline-flex items-center px-2 py-0.5 mx-1 rounded-md bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-slate-950 border border-emerald-500/40 text-[11px] font-mono font-bold cursor-pointer transition-colors"
                      title={`Click when you finish reading ${seg.words} words to calculate WPM`}
                    >
                      / {seg.words}w
                    </button>{' '}
                  </span>
                ))}
              </div>
            </div>

            {/* Fast vs Slow Corrective Word Drills */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-5">
              <div
                className={`p-4 rounded-2xl border-2 ${
                  calculatedWpm && calculatedWpm > 150
                    ? 'bg-amber-950/30 border-amber-400'
                    : subtleCardClass
                }`}
              >
                <div className="text-xs font-black uppercase tracking-wider text-amber-400 mb-1">
                  If You Speak Fast (&gt;150 WPM)
                </div>
                <p className="text-xs text-slate-300 mb-3">
                  Take a full <strong>2 seconds</strong> to say each word below, elongating vowels and resonance:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {PACING_LAB_DATA.fastSpeakerSlowdownWords.map((w) => (
                    <span
                      key={w}
                      className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-semibold text-white"
                    >
                      {w}
                    </span>
                  ))}
                </div>
              </div>

              <div
                className={`p-4 rounded-2xl border-2 ${
                  calculatedWpm && calculatedWpm < 120
                    ? 'bg-amber-950/30 border-amber-400'
                    : subtleCardClass
                }`}
              >
                <div className="text-xs font-black uppercase tracking-wider text-amber-400 mb-1">
                  If You Speak Slowly (&lt;120 WPM)
                </div>
                <p className="text-xs text-slate-300 mb-3">
                  Deliver each crisp word below <strong>rapidly</strong> with snappy consonant attacks:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {PACING_LAB_DATA.slowSpeakerSpeedupWords.map((w) => (
                    <span
                      key={w}
                      className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-semibold text-white"
                    >
                      {w}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Interactive Inflection Shifter & Pitch Contours */}
          <section className={`rounded-3xl p-6 ${cardClass}`}>
            <h2 className="text-lg font-extrabold text-white mb-1">
              Inflection &amp; Pitch Variety (“Spice Up Your Speaking”)
            </h2>
            <p className="text-xs text-slate-400 mb-4">
              Click any word below to raise your pitch on it and see how a single inflection transforms the meaning.
            </p>

            <div className={`p-5 rounded-2xl mb-5 ${subtleCardClass}`}>
              <div className="flex flex-wrap items-center justify-center gap-2.5 mb-4">
                {INFLECTION_SHIFT_DRILL.sentence.map((word, idx) => {
                  const active = idx === activeInflectionIdx;
                  return (
                    <button
                      key={word}
                      onClick={() => setActiveInflectionIdx(idx)}
                      className={`min-h-[56px] px-5 rounded-2xl font-extrabold text-lg cursor-pointer border-2 transition-all ${
                        active
                          ? 'bg-amber-400 text-slate-950 border-amber-300 scale-105 shadow-lg shadow-amber-400/20'
                          : 'bg-slate-900 text-white border-slate-700 hover:border-amber-400/60'
                      }`}
                    >
                      {word}
                    </button>
                  );
                })}
              </div>
              <div className="text-center text-sm text-amber-300 font-bold">
                Implied Meaning: “{INFLECTION_SHIFT_DRILL.meanings[activeInflectionIdx]}”
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              {PITCH_CONTOUR_PATTERNS.map((pat) => (
                <div key={pat.name} className={`p-3.5 rounded-2xl ${subtleCardClass}`}>
                  <div className="text-xl font-black text-amber-400">{pat.symbol}</div>
                  <div className="text-xs font-bold text-white mt-1">{pat.name}</div>
                  <div className="text-[11px] text-slate-400 mt-1">{pat.example}</div>
                </div>
              ))}
            </div>
          </section>

          {/* Classic Oratory Delivery Passages */}
          <section className={`rounded-3xl p-6 ${cardClass}`}>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
              <div>
                <h2 className="text-lg font-extrabold text-white">
                  Classic Oratory Passages (Pause, Duration &amp; Volume)
                </h2>
                <p className="text-xs text-slate-400">
                  Featured practice speeches from Toastmasters “Your Speaking Voice” (Pages 15–17).
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {ORATORY_VARIETY_PASSAGES.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setActivePassageId(p.id)}
                    className={`min-h-[48px] px-3.5 rounded-xl text-xs font-bold border-2 cursor-pointer ${
                      activePassageId === p.id
                        ? 'bg-amber-400 text-slate-950 border-amber-300'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    {p.type}
                  </button>
                ))}
              </div>
            </div>

            <div className={`p-5 sm:p-6 rounded-2xl space-y-4 ${subtleCardClass}`}>
              <div>
                <div className="text-xs font-black uppercase tracking-wider text-amber-400">
                  {activePassage.type} • {activePassage.author}
                </div>
                <h3 className="text-lg font-extrabold text-white mt-0.5">{activePassage.title}</h3>
                <p className="text-xs text-amber-200/90 mt-1">{activePassage.instruction}</p>
              </div>

              <div
                className="text-sm sm:text-base text-slate-100 leading-relaxed whitespace-pre-line font-medium"
                style={{ fontSize: `${1.0 * fontScale}rem` }}
              >
                {activePassage.id === 'pause-churchill'
                  ? activePassage.text.split('—').map((part, idx, arr) => (
                      <React.Fragment key={idx}>
                        {part}
                        {idx < arr.length - 1 && (
                          <span className="inline-block mx-1.5 px-2 py-0.5 rounded-md bg-amber-400/20 text-amber-300 border border-amber-400/40 text-[11px] font-black uppercase align-middle">
                            PAUSE
                          </span>
                        )}
                      </React.Fragment>
                    ))
                  : activePassage.text}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TAB 4: 24-POINT SPEECH PROFILE DIAGNOSTIC (TOASTMASTERS PAGE 19)      */}
      {/* ===================================================================== */}
      {subTab === 'profile' && (
        <div className="space-y-6">
          {/* Diagnostic Summary Header */}
          <section className={`rounded-3xl p-6 ${cardClass}`}>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <span className="text-[11px] font-black uppercase tracking-wider text-amber-400">
                  Toastmasters Official 1–7 Speech Profile
                </span>
                <h2 className="text-xl font-extrabold text-white mt-0.5">
                  Vocal Self-Assessment &amp; Corrective Prescription
                </h2>
                <p className="text-xs text-slate-300 mt-1">
                  Rate each vocal trait from 1 (Negative) to 7 (Positive). Per the manual, any trait rated <strong>4 or below</strong> flags a priority voice challenge with a direct exercise prescription.
                </p>
              </div>

              <div className="flex items-center space-x-3 flex-shrink-0">
                <div className="px-4 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-center">
                  <div className="text-[10px] uppercase font-bold text-slate-400">Rated</div>
                  <div className="text-lg font-mono font-black text-white">{ratedTraits.length}/24</div>
                </div>
                <div className="px-4 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-center">
                  <div className="text-[10px] uppercase font-bold text-slate-400">Avg Score</div>
                  <div className="text-lg font-mono font-black text-amber-300">{avgProfileScore || '—'}</div>
                </div>
                <button
                  onClick={handleResetProfile}
                  className="min-h-[56px] px-4 rounded-2xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-bold cursor-pointer"
                >
                  Reset
                </button>
              </div>
            </div>

            {/* Priority Prescriptions */}
            {challengeTraits.length > 0 && (
              <div className="mt-5 p-4 rounded-2xl bg-amber-950/30 border border-amber-500/50 space-y-2.5">
                <div className="text-xs font-black uppercase tracking-wider text-amber-300 flex items-center space-x-1.5">
                  <AlertTriangle className="w-4 h-4" />
                  <span>{challengeTraits.length} Priority Voice Challenge(s) Detected (Score ≤ 4)</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {SPEECH_PROFILE_CATEGORIES.filter((cat) =>
                    cat.traits.some((tr) => typeof profileRatings[tr.id] === 'number' && profileRatings[tr.id] <= 4)
                  ).map((cat) => (
                    <div
                      key={cat.id}
                      className="p-3 rounded-xl bg-slate-950/90 border border-amber-500/30 flex items-center justify-between gap-3"
                    >
                      <div>
                        <div className="text-xs font-bold text-white">{cat.title}</div>
                        <div className="text-[11px] text-slate-300 mt-0.5">{cat.recommendationText}</div>
                      </div>
                      <button
                        onClick={() => setSubTab(cat.recommendedTab)}
                        className="min-h-[44px] px-3 rounded-xl bg-amber-400 text-slate-950 font-extrabold text-[11px] flex items-center space-x-1 flex-shrink-0 cursor-pointer"
                      >
                        <span>Train</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* 6 Category Rating Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {SPEECH_PROFILE_CATEGORIES.map((category) => (
              <section key={category.id} className={`rounded-3xl p-6 space-y-4 ${cardClass}`}>
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <h3 className="text-base font-extrabold text-amber-300">{category.title}</h3>
                  <span className="text-[11px] text-slate-400 font-semibold">1 (Negative) → 7 (Positive)</span>
                </div>

                <div className="space-y-4">
                  {category.traits.map((trait) => {
                    const val = profileRatings[trait.id];
                    const isChallenge = typeof val === 'number' && val <= 4;
                    return (
                      <div key={trait.id} className={`p-3.5 rounded-2xl ${subtleCardClass}`}>
                        <div className="flex items-center justify-between text-xs font-bold mb-2.5">
                          <span className={isChallenge ? 'text-rose-400' : 'text-slate-400'}>{trait.negative}</span>
                          <span className="text-emerald-300">{trait.positive}</span>
                        </div>
                        <div className="grid grid-cols-7 gap-1.5">
                          {[1, 2, 3, 4, 5, 6, 7].map((num) => {
                            const selected = val === num;
                            return (
                              <button
                                key={num}
                                onClick={() => handleRateTrait(trait.id, num)}
                                className={`min-h-[44px] rounded-xl font-mono font-extrabold text-xs cursor-pointer border transition-all ${
                                  selected
                                    ? num <= 4
                                      ? 'bg-rose-500 text-white border-rose-400'
                                      : 'bg-emerald-500 text-slate-950 border-emerald-400'
                                    : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-amber-400/60'
                                }`}
                                aria-label={`Rate ${trait.negative} to ${trait.positive} as ${num}`}
                              >
                                {num}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
