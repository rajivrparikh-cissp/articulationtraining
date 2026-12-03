import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Users,
  Presentation,
  Briefcase,
  PhoneCall,
  Shield,
  Laptop,
  Mic
} from 'lucide-react';
import { soundEngine } from '../utils/audioUtils';

const SCENARIOS = [
  {
    id: 'meetings',
    label: 'Meetings',
    icon: Users,
    prompt:
      'We audited the vendor controls, closed the two critical exposures, and kept the Q3 launch on schedule. Here is the single decision I need from this room today.',
    tip: 'Deliver the first sentence at Level 5 volume, pause 2 full seconds before “Here is the single decision”, and land with downward pitch.',
    focus: 'Final consonants (-ed, -ts) + 2s Executive Pause'
  },
  {
    id: 'presentations',
    label: 'Presentations',
    icon: Presentation,
    prompt:
      'Speed without resilience is not progress—it is borrowed risk. Today I will show you three automated harnesses that protect our customers while accelerating delivery.',
    tip: 'Slow down sharply on “it is borrowed risk” for profundity, then lift your vocal melody on “three automated harnesses”.',
    focus: 'Rate Modulation (Slow Profundity) + 88-Key Melody'
  },
  {
    id: 'interviews',
    label: 'Job Interviews',
    icon: Briefcase,
    prompt:
      'Across twenty-five years in enterprise security and cloud operations—including CBA and Downer—I specialize in turning complex regulatory pressure into predictable commercial velocity.',
    tip: 'Smile slightly on the opening to warm your tonality. Emphasize “predictable commercial velocity” with crisp articulation.',
    focus: 'Warm Facial Tonality + PREP Headline Clarity'
  },
  {
    id: 'client-calls',
    label: 'Client Calls',
    icon: PhoneCall,
    prompt:
      'I hear the urgency on your timeline. We have isolated the root cause, assigned a dedicated engineering lead, and will confirm full restoration by four o’clock today.',
    tip: 'Keep your throat relaxed and breath steady from the diaphragm. Never rush—calm cadence builds instant client trust.',
    focus: 'Diaphragmatic Calm + Controlled 135 WPM Rate'
  },
  {
    id: 'leadership',
    label: 'Leadership',
    icon: Shield,
    prompt:
      'We do not rely on manual spot-checks to survive an APRA CPS 230 outage. We run continuous chaos harnesses so our teams prove resilience before an incident ever happens.',
    tip: 'Project confidently at Level 5–6 volume. Finish every hard consonant (“checks”, “outage”, “proves”, “happens”) cleanly.',
    focus: 'Level 5 Authority + Crisp Plosive Endings'
  },
  {
    id: 'remote',
    label: 'Remote Work',
    icon: Laptop,
    prompt:
      'Before we wrap up, let me confirm three owners and two deadlines so everyone leaves this call with total clarity on next steps.',
    tip: 'On Zoom/Teams, flat voices get tuned out fast—add 20% more facial energy and crisp lip articulation for microphone clarity.',
    focus: 'Microphone Enunciation + Vocal Energy'
  }
];

const MICRO_CHECKLIST = [
  'Prepare your voice (drop jaw & breath)',
  'Project at Level 5 authority',
  'Modulate pace & hold 1 clean pause',
  'Finish final consonants cleanly'
];

export default function QuickPracticeHub({ highContrast = false, fontScale = 1.0 }) {
  const [isOpen, setIsOpen] = useState(true);
  const [activeScenarioId, setActiveScenarioId] = useState('meetings');
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [isRunning, setIsRunning] = useState(false);
  const [checkedItems, setCheckedItems] = useState([]);
  const timerRef = useRef(null);

  const activeScenario = SCENARIOS.find((s) => s.id === activeScenarioId) || SCENARIOS[0];

  useEffect(() => {
    if (isRunning && secondsLeft > 0) {
      timerRef.current = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else if (isRunning && secondsLeft === 0) {
      setIsRunning(false);
      soundEngine.playExecutiveChime('success');
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, secondsLeft]);

  const handleToggleTimer = () => {
    if (!isRunning) {
      if (secondsLeft === 0) setSecondsLeft(30);
      soundEngine.playExecutiveChime('start');
      setIsRunning(true);
    } else {
      setIsRunning(false);
    }
  };

  const handleResetTimer = () => {
    setIsRunning(false);
    setSecondsLeft(30);
  };

  const handleSelectScenario = (id) => {
    setActiveScenarioId(id);
    setIsRunning(false);
    setSecondsLeft(30);
  };

  const toggleCheck = (idx) => {
    setCheckedItems((prev) => (prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]));
  };

  return (
    <section
      className={`rounded-3xl border-2 overflow-hidden transition-all ${
        highContrast ? 'bg-black border-white text-white' : 'bg-slate-900/80 border-slate-800 text-slate-100'
      }`}
    >
      {/* Collapsible Header Bar */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full min-h-[56px] px-5 sm:px-6 py-4 flex items-center justify-between text-left cursor-pointer"
        aria-expanded={isOpen}
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="editorial-gold-pill px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
            Quick Practice • 30s Warmup
          </span>
          <span className="text-sm sm:text-base font-extrabold text-white font-display">
            Instant 30-Second Scenario Drill (6 Executive Contexts)
          </span>
        </div>
        <div className="flex items-center space-x-2 text-xs font-bold text-amber-400 flex-shrink-0 ml-2">
          <span className="hidden sm:inline">{isOpen ? 'Collapse' : 'Open Quick Drill'}</span>
          {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </div>
      </button>

      {isOpen && (
        <div className="px-5 sm:px-6 pb-6 pt-1 space-y-5 border-t border-slate-800">
          {/* 6 Scenario Switcher Pills */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-4">
            {SCENARIOS.map((sc) => {
              const Icon = sc.icon;
              const selected = sc.id === activeScenario.id;
              return (
                <button
                  key={sc.id}
                  onClick={() => handleSelectScenario(sc.id)}
                  className={`min-h-[52px] px-3 py-2.5 rounded-2xl text-xs font-bold border-2 flex items-center justify-center space-x-1.5 cursor-pointer transition-all ${
                    selected
                      ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-sm'
                      : 'bg-slate-950/70 text-slate-300 border-slate-800 hover:border-slate-600 hover:text-white'
                  }`}
                >
                  <Icon className={`w-4 h-4 flex-shrink-0 ${selected ? 'text-slate-950' : 'text-amber-400'}`} />
                  <span className="truncate">{sc.label}</span>
                </button>
              );
            })}
          </div>

          {/* 2-Column Split: Speaking Prompt + 0:30 Timer & Micro-Checklist */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Prompt Card */}
            <div className="lg:col-span-8 p-5 rounded-2xl bg-slate-950/70 border border-slate-800 flex flex-col justify-between space-y-4">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-[11px] font-black uppercase tracking-wider text-amber-400 flex items-center space-x-1.5">
                    <Mic className="w-3.5 h-3.5" />
                    <span>{activeScenario.label} Prompt — Say Out Loud</span>
                  </span>
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-400/10 text-amber-300 border border-amber-400/30">
                    {activeScenario.focus}
                  </span>
                </div>
                <p
                  className="font-bold text-white leading-relaxed"
                  style={{ fontSize: `${1.15 * fontScale}rem` }}
                >
                  “{activeScenario.prompt}”
                </p>
              </div>
              <p className="text-xs text-slate-300 pt-3 border-t border-slate-800">
                <strong className="text-amber-400">Coaching Cue: </strong>
                {activeScenario.tip}
              </p>
            </div>

            {/* 0:30 Timer & Checklist Card */}
            <div className="lg:col-span-4 p-5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                  Optional 30s Timer
                </span>
                <span className="text-3xl font-display font-bold text-white tabular-nums">
                  0:{secondsLeft.toString().padStart(2, '0')}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={handleToggleTimer}
                  className="min-h-[48px] px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs flex items-center justify-center space-x-1.5 cursor-pointer"
                >
                  {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{isRunning ? 'Pause' : secondsLeft === 0 ? 'Restart' : 'Start'}</span>
                </button>
                <button
                  onClick={handleResetTimer}
                  className="min-h-[48px] px-4 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold text-xs flex items-center justify-center space-x-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset</span>
                </button>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-slate-800">
                {MICRO_CHECKLIST.map((item, idx) => {
                  const checked = checkedItems.includes(idx);
                  return (
                    <button
                      key={item}
                      onClick={() => toggleCheck(idx)}
                      className="w-full flex items-center space-x-2 text-left text-xs py-1 cursor-pointer group"
                    >
                      <CheckCircle2
                        className={`w-4 h-4 flex-shrink-0 ${
                          checked ? 'text-emerald-400' : 'text-slate-500 group-hover:text-amber-400'
                        }`}
                      />
                      <span className={checked ? 'line-through text-slate-500' : 'text-slate-300'}>
                        {item}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
