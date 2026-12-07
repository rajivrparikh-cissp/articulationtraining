import React, { useState, useEffect, useRef, useMemo } from 'react';
import confetti from 'canvas-confetti';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Play,
  Square,
  RotateCcw,
  Mic,
  Volume2,
  Sparkles,
  Award,
  Stethoscope,
  Sliders,
  BookOpen,
  Clock,
  Star,
  AlertTriangle,
  Loader2,
  SkipForward,
  ArrowRight,
  Key,
  Check
} from 'lucide-react';
import { getDailyTasksForDay, isDayCompleteByTasks } from '../utils/dailyJourneyPlan';
import {
  getDailyTaskProgress,
  setDailyTaskStatus,
  saveDailyTakeaway,
  saveCompletedDay,
  getMasteredWords,
  toggleMasteredWord,
  getMasteredTwisters,
  toggleMasteredTwister,
  getVocalFoundationsProgress,
  toggleFoundationCompleted
} from '../utils/storage';
import { analyzeTranscript, soundEngine } from '../utils/audioUtils';
import { streamExecutiveAudit } from '../utils/ollamaClient';
import { getActiveLlmProvider } from '../utils/llmClient';
import BreathingPacerAnimation from './BreathingPacerAnimation';
import ArticulatorDrillAnimator from './ArticulatorDrillAnimator';
import PhonemePlacementVisual from './PhonemePlacementVisual';

export default function DailyJourneyStudio({
  dayData,
  activeTrack = 'executive',
  dailyMinutes = 9,
  completedDays = [],
  totalDays = 28,
  onSelectDay,
  onDayCompleted,
  highContrast = false,
  fontScale = 1.0,
  selectedDeviceId = '',
  onOpenMicSettings,
  activeProfile,
  onOpenLlmSettings,
  onOpenLab
}) {
  const dayNum = dayData?.day || 1;
  const tasks = useMemo(
    () => getDailyTasksForDay({ trackId: activeTrack, dayData, dailyMinutes }),
    [activeTrack, dayData, dailyMinutes]
  );

  const [completedTaskIds, setCompletedTaskIds] = useState([]);
  const [activeTaskId, setActiveTaskId] = useState(1);
  const [takeaway, setTakeaway] = useState('');

  // Per-task interactive timer state
  const [timerSec, setTimerSec] = useState(30);
  const [timerRunning, setTimerRunning] = useState(false);

  // Task 2 (Resonance / Pitch Ladder) guided sample state
  const [pitchRegister, setPitchRegister] = useState('baritone');
  const [ladderPlaying, setLadderPlaying] = useState(false);
  const [ladderActiveStep, setLadderActiveStep] = useState(-1);

  // Task 3 (Articulators) micro-checkboxes
  const [articChecks, setArticChecks] = useState({});
  // Task 4 (Twister) tempo + mastery
  const [twisterTempo, setTwisterTempo] = useState('Executive (140 WPM)');
  const [masteredTwisters, setMasteredTwisters] = useState(() => getMasteredTwisters());
  // Task 5 (Foundation) script mode + mastery
  const [foundationMode, setFoundationMode] = useState('executive');
  const [foundationsProg, setFoundationsProg] = useState(() => getVocalFoundationsProgress());
  // Task 6 (Lexicon) mastery
  const [masteredWords, setMasteredWords] = useState(() => getMasteredWords());
  // Task 7 (Framework) prep bullets
  const [prepBullets, setPrepBullets] = useState('');

  // Task 8 (Record & Audit) audio/speech state
  const [isRecording, setIsRecording] = useState(false);
  const [recSeconds, setRecSeconds] = useState(0);
  const [transcript, setTranscript] = useState('');
  const [audioUrl, setAudioUrl] = useState(null);
  const [vuLevel, setVuLevel] = useState(0);
  const [analysis, setAnalysis] = useState(null);
  const [micError, setMicError] = useState('');

  // Task 9 (AI Clinical / Executive Audit)
  const [aiAuditLoading, setAiAuditLoading] = useState(false);
  const [aiAuditText, setAiAuditText] = useState('');
  const [aiAuditError, setAiAuditError] = useState('');

  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const recognitionRef = useRef(null);
  const chunksRef = useRef([]);
  const recIntervalRef = useRef(null);
  const rafRef = useRef(null);
  const audioCtxRef = useRef(null);
  const stepperRef = useRef(null);

  // Hydrate day state when day or track changes
  useEffect(() => {
    const prog = getDailyTaskProgress(activeTrack, dayNum);
    setCompletedTaskIds(prog.completedTasks);
    setTakeaway(prog.takeaway || '');

    // Jump to first incomplete required task, or lastTaskId
    const firstPending = tasks.find((t) => !prog.completedTasks.includes(t.id));
    setActiveTaskId(firstPending ? firstPending.id : tasks[tasks.length - 1]?.id || 1);

    setTimerRunning(false);
    setArticChecks({});
    setPrepBullets('');
    setTranscript('');
    setAudioUrl(null);
    setAnalysis(null);
    setMicError('');
    setAiAuditText('');
    setAiAuditError('');
    setMasteredWords(getMasteredWords());
    setMasteredTwisters(getMasteredTwisters());
    setFoundationsProg(getVocalFoundationsProgress());
  }, [activeTrack, dayNum, tasks]);

  const activeTask = tasks.find((t) => t.id === activeTaskId) || tasks[0];
  const activeIndex = tasks.findIndex((t) => t.id === activeTask.id);

  // Reset countdown timer whenever switching task
  useEffect(() => {
    setTimerRunning(false);
    setTimerSec(activeTask?.durationSec || 30);
    soundEngine.stopPitchLadder();
    setLadderPlaying(false);
    setLadderActiveStep(-1);
  }, [activeTask?.id, activeTask?.durationSec]);

  // Countdown tick
  useEffect(() => {
    if (!timerRunning) return undefined;
    if (timerSec <= 0) {
      setTimerRunning(false);
      soundEngine.playExecutiveChime('phase');
      return undefined;
    }
    const id = setTimeout(() => setTimerSec((s) => Math.max(0, s - 1)), 1000);
    return () => clearTimeout(id);
  }, [timerRunning, timerSec]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      stopRecordingCleanup();
      soundEngine.stopPitchLadder();
    };
  }, []);

  const stopRecordingCleanup = () => {
    if (recIntervalRef.current) clearInterval(recIntervalRef.current);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      try {
        audioCtxRef.current.close();
      } catch {
        // ignore
      }
      audioCtxRef.current = null;
    }
    setVuLevel(0);
    setIsRecording(false);
  };

  const handleStartRecording = async () => {
    setMicError('');
    setAnalysis(null);
    setRecSeconds(0);
    chunksRef.current = [];

    try {
      const constraints = selectedDeviceId
        ? { audio: { deviceId: { exact: selectedDeviceId } } }
        : { audio: true };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      // Live VU meter
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        audioCtxRef.current = ctx;
        const src = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        src.connect(analyser);
        const dataArr = new Uint8Array(analyser.frequencyBinCount);
        const tickVu = () => {
          analyser.getByteFrequencyData(dataArr);
          const avg = dataArr.reduce((a, b) => a + b, 0) / dataArr.length;
          setVuLevel(Math.min(100, Math.round((avg / 128) * 100)));
          rafRef.current = requestAnimationFrame(tickVu);
        };
        tickVu();
      }

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        if (chunksRef.current.length > 0) {
          const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
          setAudioUrl(URL.createObjectURL(blob));
        }
      };
      recorder.start();

      // Web Speech API live transcription
      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRec) {
        const rec = new SpeechRec();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = 'en-AU';
        let finalTranscript = transcript ? transcript + ' ' : '';
        rec.onresult = (event) => {
          let interim = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const chunk = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalTranscript += chunk + ' ';
            } else {
              interim += chunk;
            }
          }
          setTranscript((finalTranscript + interim).trim());
        };
        rec.onerror = () => {
          // graceful fallback to manual transcript
        };
        rec.start();
        recognitionRef.current = rec;
      }

      setIsRecording(true);
      soundEngine.playExecutiveChime('start');
      recIntervalRef.current = setInterval(() => {
        setRecSeconds((s) => s + 1);
      }, 1000);
    } catch (err) {
      setMicError(err?.message || 'Microphone access denied. Check your Mic Settings in the sidebar.');
      stopRecordingCleanup();
    }
  };

  const handleStopRecording = () => {
    const elapsed = Math.max(10, recSeconds);
    stopRecordingCleanup();
    if (transcript.trim()) {
      setAnalysis(analyzeTranscript(transcript, elapsed));
    }
  };

  const handleRunManualAnalysis = () => {
    if (!transcript.trim()) return;
    setAnalysis(analyzeTranscript(transcript, Math.max(20, recSeconds || 45)));
  };

  const handleRunAiAudit = async () => {
    setAiAuditError('');
    setAiAuditText('');
    setAiAuditLoading(true);
    try {
      await streamExecutiveAudit({
        profile: activeProfile,
        prompt: dayData?.practicePrompt || dayData?.prompt || dayData?.title || 'Executive Articulation Delivery',
        transcript: transcript || prepBullets || '(No transcript recorded yet — provide coaching for today’s framework.)',
        onToken: (tok) => setAiAuditText((prev) => prev + tok),
        onComplete: (full) => {
          setAiAuditText(full);
          setAiAuditLoading(false);
        },
        onError: (msg) => {
          setAiAuditError(msg || 'AI Audit unavailable. Configure an API key in AI Keys or start Ollama.');
          setAiAuditLoading(false);
        }
      });
    } catch (err) {
      setAiAuditError(err?.message || 'AI Audit failed.');
      setAiAuditLoading(false);
    }
  };

  const speakWord = (text, options = {}) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = options.lang || 'en-AU';
    utter.rate = options.rate || 0.92;
    utter.pitch = options.pitch || 1.0;
    window.speechSynthesis.speak(utter);
  };

  const handleTogglePitchLadder = () => {
    if (ladderPlaying) {
      soundEngine.stopPitchLadder();
      setLadderPlaying(false);
      setLadderActiveStep(-1);
      return;
    }
    setLadderPlaying(true);
    setLadderActiveStep(0);
    soundEngine.playPitchLadder(
      pitchRegister,
      (stepIdx) => setLadderActiveStep(stepIdx),
      () => {
        setLadderPlaying(false);
        setLadderActiveStep(-1);
      }
    );
  };

  const markTaskAndAdvance = (shouldComplete = true) => {
    const nextTask = tasks[activeIndex + 1] || null;
    if (shouldComplete) {
      const updated = setDailyTaskStatus(
        activeTrack,
        dayNum,
        activeTask.id,
        true,
        nextTask ? nextTask.id : activeTask.id
      );
      setCompletedTaskIds(updated.completedTasks);
      soundEngine.playExecutiveChime('phase');

      // Auto-complete the day if all required tasks are now complete
      if (isDayCompleteByTasks(tasks, updated.completedTasks)) {
        saveCompletedDay(dayNum, activeTrack, dailyMinutes <= 5 ? 5 : dailyMinutes >= 15 ? 15 : 9);
        if (onDayCompleted) onDayCompleted(dayNum);
      }
    }

    if (nextTask) {
      setActiveTaskId(nextTask.id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleFinishDayAndContinue = () => {
    if (takeaway.trim()) {
      saveDailyTakeaway(activeTrack, dayNum, takeaway.trim());
    }
    const updated = setDailyTaskStatus(activeTrack, dayNum, activeTask.id, true, activeTask.id);
    setCompletedTaskIds(updated.completedTasks);

    saveCompletedDay(dayNum, activeTrack, dailyMinutes <= 5 ? 5 : dailyMinutes >= 15 ? 15 : 9);
    if (onDayCompleted) onDayCompleted(dayNum);

    soundEngine.playExecutiveChime('success');
    confetti({ particleCount: 70, spread: 65, origin: { y: 0.7 } });

    if (dayNum < totalDays && onSelectDay) {
      setTimeout(() => {
        onSelectDay(dayNum + 1);
      }, 650);
    }
  };

  const requiredTasks = tasks.filter((t) => t.required);
  const completedRequiredCount = requiredTasks.filter((t) => completedTaskIds.includes(t.id)).length;
  const dayPercent = Math.round((completedRequiredCount / Math.max(1, requiredTasks.length)) * 100);
  const remainingSeconds = tasks
    .filter((t) => t.required && !completedTaskIds.includes(t.id))
    .reduce((sum, t) => sum + (t.durationSec || 60), 0);
  const remainingMins = Math.max(0, Math.ceil(remainingSeconds / 60));
  const isCurrentDayDone = completedDays.includes(dayNum) || isDayCompleteByTasks(tasks, completedTaskIds);
  const activeLlm = getActiveLlmProvider();

  const cardSurface = highContrast
    ? 'bg-black border-2 border-white text-white'
    : 'bg-slate-900/90 border border-slate-800 text-slate-100';

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* ===================================================================== */}
      {/* 1. DAY SELECTOR & PROGRESS SUMMARY HEADER                             */}
      {/* ===================================================================== */}
      <div className={`rounded-3xl p-5 sm:p-6 shadow-xl ${cardSurface}`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-400/15 text-amber-300 border border-amber-400/30">
                {activeTrack === 'career_mastery' ? 'Career Mastery Track' : 'Executive Voice Track'} • Week {dayData?.week || Math.ceil(dayNum / 7)}
              </span>
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                {dailyMinutes <= 5 ? '5-Min Express (5 Tasks)' : dailyMinutes >= 15 ? '15-Min Mastery (10 Tasks)' : '9-Min Core + Bonus (10 Tasks)'}
              </span>
              {isCurrentDayDone && (
                <span className="text-[11px] font-black uppercase px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Day Complete
                </span>
              )}
            </div>
            <h1
              className="text-xl sm:text-2xl font-extrabold font-display tracking-tight text-white"
              style={{ fontSize: `${1.35 * fontScale}rem` }}
            >
              Day {dayNum}: {dayData?.title || 'Executive Articulation Sprint'}
            </h1>
            <p className="text-xs text-slate-400">
              Follow the horizontal steps left-to-right (<strong className="text-amber-300">Task 1 → Task {tasks.length}</strong>). Click any step to jump if needed.
            </p>
          </div>

          {/* Day Navigation Controls */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={() => dayNum > 1 && onSelectDay(dayNum - 1)}
              disabled={dayNum <= 1}
              className="w-11 h-11 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-200 disabled:opacity-35 cursor-pointer"
              aria-label="Previous Day"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <select
              value={dayNum}
              onChange={(e) => onSelectDay(Number(e.target.value))}
              className="h-11 px-3 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs font-extrabold cursor-pointer"
              aria-label="Select Curriculum Day"
            >
              {Array.from({ length: totalDays }, (_, i) => i + 1).map((d) => (
                <option key={d} value={d}>
                  Day {d} {completedDays.includes(d) ? '✓' : ''}
                </option>
              ))}
            </select>
            <button
              onClick={() => dayNum < totalDays && onSelectDay(dayNum + 1)}
              disabled={dayNum >= totalDays}
              className="w-11 h-11 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-200 disabled:opacity-35 cursor-pointer"
              aria-label="Next Day"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* =================================================================== */}
        {/* 2. HORIZONTAL PROGRESS STEPPER (Task 1 -> 2 -> 3 -> ... -> 10)      */}
        {/* =================================================================== */}
        <div className="mt-5 pt-5 border-t border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-300">
              Day {dayNum} Progress: <span className="text-amber-300">{completedRequiredCount}/{requiredTasks.length} Core Tasks</span> ({dayPercent}%)
            </span>
            <span className="text-slate-400 flex items-center gap-1 font-mono">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              {remainingMins > 0 ? `~${remainingMins} min left` : 'Core sprint complete!'}
            </span>
          </div>

          {/* Overall Horizontal Progress Bar */}
          <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
            <div
              className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-300"
              style={{ width: `${dayPercent}%` }}
            />
          </div>

          {/* Horizontal Numbered Task Rail */}
          <div
            ref={stepperRef}
            className="flex items-stretch gap-2 overflow-x-auto pb-2 pt-1 snap-x"
            role="tablist"
            aria-label={`Day ${dayNum} Sequential Tasks`}
          >
            {tasks.map((task) => {
              const isDone = completedTaskIds.includes(task.id);
              const isActive = task.id === activeTask.id;
              return (
                <button
                  key={task.id}
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTaskId(task.id)}
                  className={`snap-start flex-shrink-0 min-w-[92px] sm:min-w-[100px] flex-1 px-2.5 py-2.5 rounded-2xl border-2 transition-all cursor-pointer text-left flex flex-col justify-between gap-1.5 ${
                    isActive
                      ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-lg shadow-amber-400/20'
                      : isDone
                      ? 'bg-emerald-500/15 text-emerald-200 border-emerald-500/40 hover:border-emerald-400'
                      : 'bg-slate-950/80 text-slate-300 border-slate-800 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`w-6 h-6 rounded-full text-[11px] font-black flex items-center justify-center ${
                        isActive
                          ? 'bg-slate-950 text-amber-300'
                          : isDone
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {isDone ? <Check className="w-3.5 h-3.5" /> : task.stepNumber}
                    </span>
                    <span
                      className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded ${
                        isActive
                          ? 'bg-slate-950/20 text-slate-950'
                          : task.milestone
                          ? 'bg-amber-400/20 text-amber-300'
                          : task.optional
                          ? 'bg-slate-800 text-slate-400'
                          : 'bg-slate-900 text-slate-400'
                      }`}
                    >
                      {task.milestone ? '★' : task.optional ? 'Opt' : task.durationLabel}
                    </span>
                  </div>
                  <span className="text-[11px] font-extrabold leading-tight truncate">
                    {task.shortTitle}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 3. SINGLE-FOCUS ACTIVE TASK WORKSPACE                                 */}
      {/* ===================================================================== */}
      <div className={`rounded-3xl p-5 sm:p-7 shadow-2xl space-y-6 ${cardSurface}`}>
        {/* Active Task Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-slate-800">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-400 text-slate-950">
                Task {activeTask.stepNumber} of {tasks.length} • {activeTask.phase}
              </span>
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-950 text-slate-300 border border-slate-700">
                Target: {activeTask.durationLabel}
              </span>
              {activeTask.optional && (
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-800 text-slate-300">
                  Optional Deep-Dive
                </span>
              )}
              {activeTask.milestone && (
                <span className="text-[11px] font-black uppercase px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/40 flex items-center gap-1">
                  <Star className="w-3 h-3" /> {activeTask.milestone.badge}
                </span>
              )}
            </div>
            <h2
              className="text-lg sm:text-2xl font-extrabold text-white font-display"
              style={{ fontSize: `${1.3 * fontScale}rem` }}
            >
              {activeTask.title}
            </h2>
            <p className="text-xs text-slate-400">{activeTask.why}</p>
          </div>

          {/* Compact Guided Timer for Timed Drills (Tasks 1–4) */}
          {['breath', 'resonance', 'articulators', 'twister'].includes(activeTask.kind) && (
            <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-2xl p-2.5 flex-shrink-0">
              <span className="font-mono text-lg font-black text-amber-300 px-2 min-w-[56px] text-center">
                {formatTimer(timerSec)}
              </span>
              <button
                onClick={() => setTimerRunning((r) => !r)}
                className="px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold flex items-center gap-1 cursor-pointer"
              >
                {timerRunning ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{timerRunning ? 'Pause' : 'Start'}</span>
              </button>
              <button
                onClick={() => {
                  setTimerRunning(false);
                  setTimerSec(activeTask.durationSec || 30);
                }}
                className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 cursor-pointer"
                aria-label="Reset Timer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* ----------------- TASK 1 & 2: BREATH / RESONANCE ------------------ */}
        {(activeTask.kind === 'breath' || activeTask.kind === 'resonance') && (
          <div className="space-y-4">
            <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
              <div className="text-xs font-black uppercase tracking-wider text-amber-400">
                Today’s Assigned Drill (Day {dayNum})
              </div>
              <h3 className="text-base sm:text-lg font-extrabold text-white">
                {activeTask.payload?.drill?.title}
              </h3>
              <p
                className="text-sm text-slate-200 leading-relaxed"
                style={{ fontSize: `${0.95 * fontScale}rem` }}
              >
                {activeTask.payload?.drill?.instruction}
              </p>
              <div className="pt-2 text-xs text-emerald-300 font-semibold">
                Clinical cue: Keep shoulders low, jaw unclenched, and feel vibration forward at the lips/sternum—never strain the throat.
              </div>
            </div>

            {/* Task 1: Guided Diaphragm Breathing Pacer (all 10 breathing drills across Days 1–28) */}
            {activeTask.kind === 'breath' && activeTask.payload?.drill?.id && (
              <BreathingPacerAnimation drillId={activeTask.payload.drill.id} />
            )}

            {/* Task 2: Interactive Guided Pitch-Ladder & Spoken Sample */}
            {activeTask.payload?.drill?.sample && (
              <div className="p-5 rounded-2xl bg-slate-950/80 border border-amber-400/30 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-black uppercase tracking-wider text-amber-400">
                      Guided Audio &amp; Spoken Sample
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Listen first, then hum or sing “Ah” along with each note to find your relaxed natural floor.
                    </p>
                  </div>

                  {activeTask.payload.drill.sample.hasPitchLadder && (
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="inline-flex rounded-xl p-1 bg-slate-900 border border-slate-700">
                        {[
                          { id: 'baritone', label: 'Lower (Baritone)' },
                          { id: 'alto', label: 'Higher (Alto)' }
                        ].map((reg) => (
                          <button
                            key={reg.id}
                            type="button"
                            onClick={() => {
                              setPitchRegister(reg.id);
                              if (ladderPlaying) {
                                soundEngine.stopPitchLadder();
                                setLadderPlaying(false);
                                setLadderActiveStep(-1);
                              }
                            }}
                            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                              pitchRegister === reg.id
                                ? 'bg-amber-400 text-slate-950'
                                : 'text-slate-300 hover:text-white'
                            }`}
                          >
                            {reg.label}
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={handleTogglePitchLadder}
                        className={`min-h-[40px] px-4 rounded-xl text-xs font-extrabold flex items-center gap-1.5 cursor-pointer ${
                          ladderPlaying
                            ? 'bg-rose-500 text-white'
                            : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                        }`}
                      >
                        {ladderPlaying ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        <span>{ladderPlaying ? 'Stop Pitch Sample' : 'Play “Ah” Pitch Ladder'}</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Visual 7-Step Note Ladder */}
                {Array.isArray(activeTask.payload.drill.sample.steps) && (
                  <div className="grid grid-cols-2 sm:grid-cols-7 gap-2">
                    {activeTask.payload.drill.sample.steps.map((st, idx) => {
                      const isCurrent = ladderActiveStep === idx;
                      const noteName = pitchRegister === 'alto' ? st.alto : st.baritone;
                      return (
                        <div
                          key={idx}
                          className={`p-2.5 rounded-xl border text-center transition-all ${
                            isCurrent
                              ? 'bg-amber-400 text-slate-950 border-amber-300 scale-[1.03] shadow-md'
                              : idx === 6
                              ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200'
                              : 'bg-slate-900 border-slate-800 text-slate-200'
                          }`}
                        >
                          <div className="text-[10px] font-black uppercase tracking-wider opacity-80">
                            {idx + 1}. {st.short}
                          </div>
                          <div className="text-sm font-black font-mono mt-0.5">{noteName}</div>
                          <div className="text-[10px] leading-tight mt-0.5 opacity-85">{st.cue}</div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Grounded Conversation Transfer Sample */}
                {activeTask.payload.drill.sample.conversationSample && (
                  <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5">
                    <div className="text-xs font-bold text-slate-300">
                      {activeTask.payload.drill.sample.spokenCue}
                    </div>
                    <blockquote
                      className="text-base sm:text-lg font-semibold font-display text-white leading-snug"
                      style={{ fontSize: `${1.1 * fontScale}rem` }}
                    >
                      “{activeTask.payload.drill.sample.conversationSample}”
                    </blockquote>
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          speakWord(activeTask.payload.drill.sample.conversationSample, {
                            lang: 'en-AU',
                            rate: 0.86,
                            pitch: 0.85
                          })
                        }
                        className="px-3.5 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-amber-300 inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4" />
                        <span>Hear Grounded Executive Spoken Sample</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ----------------- TASK 3: ARTICULATOR GYMNASTICS ------------------ */}
        {activeTask.kind === 'articulators' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(activeTask.payload?.drills || []).map((drill, i) => {
              const checked = Boolean(articChecks[i]);
              return (
                <div
                  key={i}
                  onClick={() => setArticChecks((prev) => ({ ...prev, [i]: !prev[i] }))}
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition-all space-y-2 ${
                    checked
                      ? 'bg-emerald-500/15 border-emerald-500/50'
                      : 'bg-slate-950/80 border-slate-800 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-amber-400/15 text-amber-300">
                      {drill.group}
                    </span>
                    <CheckCircle2
                      className={`w-5 h-5 ${checked ? 'text-emerald-400' : 'text-slate-600'}`}
                    />
                  </div>
                  <h4 className="text-sm font-extrabold text-white">{drill.title}</h4>
                  <p className="text-xs text-slate-300 leading-relaxed">{drill.instruction}</p>
                  <ArticulatorDrillAnimator drill={drill} />
                </div>
              );
            })}
          </div>
        )}

        {/* ----------------- TASK 4: PHONEME PRECISION TWISTER --------------- */}
        {activeTask.kind === 'twister' && (
          <div className="space-y-4">
            {activeTask.payload?.oratory ? (
              <div className="p-5 rounded-2xl bg-slate-950/80 border border-amber-400/30 space-y-3">
                <div className="text-xs font-black uppercase text-amber-400">
                  Day 18 Classic Oratory Cadence Drill — {activeTask.payload.oratory.author || activeTask.payload.oratory.speaker}
                </div>
                <blockquote className="text-base sm:text-xl font-semibold font-display text-white leading-relaxed italic">
                  “{activeTask.payload.oratory.text || activeTask.payload.oratory.excerpt}”
                </blockquote>
                <p className="text-xs text-slate-400">
                  {activeTask.payload.oratory.instruction || activeTask.payload.oratory.focus}
                </p>
                <button
                  onClick={() =>
                    speakWord(activeTask.payload.oratory.text || activeTask.payload.oratory.excerpt || '', {
                      lang: 'en-AU',
                      rate: 0.84,
                      pitch: 0.9
                    })
                  }
                  className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-amber-300 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Hear Model Oratory Cadence</span>
                </button>
              </div>
            ) : (
              <div className="p-6 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-black uppercase tracking-wider text-amber-400">
                    Focus: {activeTask.payload?.twister?.focus}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {['Slow Precision', 'Executive (140 WPM)', 'Rapid Clarity'].map((mode) => (
                      <button
                        key={mode}
                        onClick={() => setTwisterTempo(mode)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                          twisterTempo === mode
                            ? 'bg-amber-400 text-slate-950'
                            : 'bg-slate-900 text-slate-300 border border-slate-700'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>

                <div
                  className="text-xl sm:text-2xl font-bold font-display text-white leading-snug py-2"
                  style={{ fontSize: `${1.45 * fontScale}rem` }}
                >
                  “{activeTask.payload?.twister?.phrase}”
                </div>

                <PhonemePlacementVisual category={activeTask.payload?.twister?.category} />

                <p className="text-xs text-slate-300 bg-slate-900/90 p-3 rounded-xl border border-slate-800">
                  <strong className="text-amber-300">Articulation Tip:</strong> {activeTask.payload?.twister?.tip}
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    onClick={() =>
                      speakWord(activeTask.payload?.twister?.phrase || '', {
                        lang: 'en-AU',
                        rate:
                          twisterTempo === 'Slow Precision'
                            ? 0.7
                            : twisterTempo === 'Rapid Clarity'
                              ? 1.14
                              : 0.92
                      })
                    }
                    className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4 text-amber-400" />
                    <span>Hear Model ({twisterTempo})</span>
                  </button>
                  {activeTask.payload?.twister?.id && (
                    <button
                      onClick={() => setMasteredTwisters(toggleMasteredTwister(activeTask.payload.twister.id))}
                      className={`px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                        masteredTwisters.includes(activeTask.payload.twister.id)
                          ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>
                        {masteredTwisters.includes(activeTask.payload.twister.id)
                          ? 'Twister Mastered ✓'
                          : 'Mark Twister Mastered'}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ----------------- TASK 5: DAILY VOCAL FOUNDATION ------------------ */}
        {activeTask.kind === 'foundation' && activeTask.payload?.foundation && (
          <div className="space-y-4">
            <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-black uppercase text-amber-400">
                    Pillar {activeTask.payload.foundation.number} of 5 • {activeTask.payload.foundation.tagline}
                  </div>
                  <p className="text-xs text-slate-300 mt-1">{activeTask.payload.foundation.coreInsight}</p>
                </div>
                <div className="flex gap-1.5">
                  {['executive', 'storytelling'].map((m) => (
                    <button
                      key={m}
                      onClick={() => setFoundationMode(m)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize cursor-pointer ${
                        foundationMode === m
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-slate-900 text-slate-300 border border-slate-700'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="text-xs font-bold text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-3 py-2">
                Target Metric: {activeTask.payload.foundation.targetMetric}
              </div>

              <div className="space-y-2.5 pt-1">
                {(activeTask.payload.foundation.scripts?.[foundationMode]?.segments || []).map((seg, si) => (
                  <div key={si} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                        {seg.cue}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          speakWord(seg.text, {
                            lang: 'en-AU',
                            rate: seg.tone === 'fast' ? 1.12 : seg.tone === 'slow' ? 0.76 : 0.9,
                            pitch: seg.tone === 'slow' ? 0.86 : 0.96
                          })
                        }
                        className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-[11px] font-bold text-amber-300 flex items-center gap-1 cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>Hear Model</span>
                      </button>
                    </div>
                    <p
                      className="text-sm text-white font-medium leading-relaxed"
                      style={{ fontSize: `${0.95 * fontScale}rem` }}
                    >
                      {seg.text}
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={() => setFoundationsProg(toggleFoundationCompleted(activeTask.payload.foundation.id))}
                  className={`px-4 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                    foundationsProg.completedIds.includes(activeTask.payload.foundation.id)
                      ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                      : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-amber-400'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {foundationsProg.completedIds.includes(activeTask.payload.foundation.id)
                      ? 'Pillar Practiced ✓'
                      : 'Mark Pillar Practiced'}
                  </span>
                </button>
                {onOpenLab && (
                  <button
                    onClick={() => onOpenLab('foundations')}
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-amber-300 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Sliders className="w-4 h-4" />
                    <span>Open Full Live Telemetry Lab</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ----------------- TASK 6: EXECUTIVE LEXICON (3 WORDS) ------------- */}
        {activeTask.kind === 'lexicon' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(activeTask.payload?.words || []).map((w) => {
              const mastered = masteredWords.includes(w.id);
              return (
                <div
                  key={w.id}
                  className={`p-4 rounded-2xl border-2 flex flex-col justify-between gap-3 ${
                    mastered ? 'bg-emerald-500/10 border-emerald-500/40' : 'bg-slate-950/80 border-slate-800'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-base font-extrabold text-amber-300">{w.word}</h4>
                        <div className="text-[11px] font-mono text-slate-400">{w.phonetic}</div>
                      </div>
                      <button
                        onClick={() => speakWord(w.word)}
                        className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-amber-400 cursor-pointer"
                        aria-label={`Pronounce ${w.word}`}
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-200 leading-relaxed">
                      {w.definition || w.meaning}
                    </p>
                    {(w.amateurVsExecutive?.amateur || w.amateurAlternative) && (
                      <div className="text-[11px] text-slate-400">
                        Avoid:{' '}
                        <span className="line-through text-rose-300">
                          {w.amateurVsExecutive?.amateur || w.amateurAlternative}
                        </span>
                      </div>
                    )}
                    {(w.boardroomContext || w.boardroomExample) && (
                      <p className="text-xs text-slate-300 italic bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                        “{w.boardroomContext || w.boardroomExample}”
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => setMasteredWords(toggleMasteredWord(w.id))}
                    className={`w-full py-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 cursor-pointer ${
                      mastered
                        ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                        : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-amber-400'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{mastered ? 'Mastered ✓' : 'Say Aloud & Mark Mastered'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* ----------------- TASK 7: FRAMEWORK & COGNITIVE PREP -------------- */}
        {activeTask.kind === 'framework' && (() => {
          const fwName =
            typeof dayData?.framework === 'string'
              ? dayData.framework
              : dayData?.framework?.name || 'Executive Framing';
          const fwSteps = Array.isArray(dayData?.framework?.steps)
            ? dayData.framework.steps
            : Array.isArray(dayData?.steps)
              ? dayData.steps
              : [];
          const promptText =
            dayData?.practicePrompt || dayData?.prompt || dayData?.objective || '';
          const comp = dayData?.managerVsLeader || dayData?.comparison || null;
          const weakText = comp?.manager || comp?.weak || '';
          const strongText = comp?.leader || comp?.executive || comp?.strong || '';

          return (
            <div className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
                  <div className="text-xs font-black uppercase tracking-wider text-amber-400">
                    Today’s Executive Framework: {fwName}
                  </div>
                  {dayData?.coreInsight && (
                    <p className="text-xs text-slate-300 leading-relaxed">{dayData.coreInsight}</p>
                  )}
                  {promptText && <p className="text-sm font-bold text-white">{promptText}</p>}
                  {fwSteps.length > 0 && (
                    <ol className="space-y-2.5 pt-1">
                      {fwSteps.map((st, idx) => (
                        <li key={idx} className="text-xs text-slate-200 flex items-start gap-2.5">
                          <span className="w-5 h-5 rounded-full bg-amber-400/20 text-amber-300 font-black text-[10px] flex items-center justify-center flex-shrink-0 mt-0.5">
                            {idx + 1}
                          </span>
                          <span>
                            {typeof st === 'string' ? (
                              st
                            ) : (
                              <>
                                <strong className="text-white block">{st.name}</strong>
                                <span className="text-slate-300">{st.desc}</span>
                              </>
                            )}
                          </span>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>

                <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
                  <div className="text-xs font-black uppercase tracking-wider text-amber-400">
                    Manager vs. Executive Shift
                  </div>
                  {weakText || strongText ? (
                    <div className="space-y-2.5">
                      {weakText && (
                        <div className="p-3 rounded-xl bg-rose-950/30 border border-rose-500/30 text-xs text-rose-200">
                          <strong className="block text-[10px] uppercase text-rose-400 mb-1">
                            Avoid (In-the-Weeds):
                          </strong>
                          {weakText}
                        </div>
                      )}
                      {strongText && (
                        <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30 text-xs text-emerald-200">
                          <strong className="block text-[10px] uppercase text-emerald-400 mb-1">
                            Deliver (Executive Authority):
                          </strong>
                          {strongText}
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-300">
                      Lead with your Point upfront (1 sentence), give 1 concrete metric or example, and end with a crisp downward-inflection takeaway.
                    </p>
                  )}

                  {activeTask.milestone && onOpenLab && (
                    <button
                      onClick={() => onOpenLab('builder')}
                      className="w-full py-2.5 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/40 text-amber-300 text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Day 1 Milestone: Open 90s Tell Me About Yourself Builder</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 block">
                  Optional 30-Second Bullet Scratchpad (Point • Evidence • Takeaway)
                </label>
                <textarea
                  rows={2}
                  value={prepBullets}
                  onChange={(e) => setPrepBullets(e.target.value)}
                  placeholder="Jot 3 short keywords so your brain stays free to focus on voice & articulation in Task 8..."
                  className="w-full p-3 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                />
              </div>
            </div>
          );
        })()}

        {/* ----------------- TASK 8: TIMED RECORDING & 5-PILLAR AUDIT -------- */}
        {activeTask.kind === 'record' && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-amber-400/10 border border-amber-400/30 text-xs text-amber-100">
              <strong className="text-amber-300 uppercase tracking-wider block mb-1">Speaking Prompt:</strong>
              <span className="text-sm font-bold text-white">
                {dayData?.practicePrompt || dayData?.prompt || dayData?.objective || dayData?.title}
              </span>
            </div>

            {activeTask.milestone && (
              <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-200 flex flex-wrap items-center justify-between gap-2">
                <span>
                  <strong>★ {activeTask.milestone.badge}:</strong> {activeTask.milestone.description}
                </span>
              </div>
            )}

            <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <button
                    onClick={isRecording ? handleStopRecording : handleStartRecording}
                    className={`min-h-[48px] px-5 rounded-2xl font-extrabold text-xs flex items-center gap-2 cursor-pointer transition-all ${
                      isRecording
                        ? 'bg-rose-500 hover:bg-rose-400 text-white animate-pulse'
                        : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                    }`}
                  >
                    {isRecording ? <Square className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    <span>{isRecording ? `Stop Recording (${formatTimer(recSeconds)})` : 'Start Timed Recording'}</span>
                  </button>
                  {onOpenMicSettings && (
                    <button
                      onClick={onOpenMicSettings}
                      className="text-xs font-bold text-slate-400 hover:text-white underline cursor-pointer"
                    >
                      Mic Settings
                    </button>
                  )}
                </div>

                {/* Live VU Bar */}
                <div className="flex items-center gap-2 min-w-[140px]">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Input</span>
                  <div className="flex-1 h-2.5 rounded-full bg-slate-900 overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-emerald-400 transition-all duration-75"
                      style={{ width: `${vuLevel}%` }}
                    />
                  </div>
                </div>
              </div>

              {micError && (
                <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-xs text-rose-200 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                  <span>{micError}</span>
                </div>
              )}

              {audioUrl && (
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="text-[11px] font-bold text-slate-400 mb-1.5">Your Recording Playback:</div>
                  <audio controls src={audioUrl} className="w-full h-9" />
                </div>
              )}

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-300">
                    Live Transcript (Editable for 5-Pillar Scorecard)
                  </label>
                  <button
                    onClick={handleRunManualAnalysis}
                    disabled={!transcript.trim()}
                    className="text-xs font-bold text-amber-400 hover:underline disabled:opacity-40 cursor-pointer"
                  >
                    Run 5-Pillar Scorecard
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={transcript}
                  onChange={(e) => setTranscript(e.target.value)}
                  placeholder="Speak after clicking Start Recording (or paste your spoken transcript here)..."
                  className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
                />
              </div>

              {analysis?.scorecard && (
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-2">
                  <div className="p-3 rounded-xl bg-slate-900 border border-amber-400/40 text-center">
                    <div className="text-[10px] font-bold uppercase text-slate-400">Readiness</div>
                    <div className="text-lg font-black text-amber-300">
                      {analysis.scorecard.overallExecutiveReadiness}/100
                    </div>
                    <div className="text-[10px] font-bold text-slate-300">{analysis.scorecard.executiveRank}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-center">
                    <div className="text-[10px] font-bold uppercase text-slate-400">Cadence</div>
                    <div className="text-lg font-black text-white">{analysis.wpm} WPM</div>
                    <div className="text-[10px] text-slate-400">Target 130–155</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-center">
                    <div className="text-[10px] font-bold uppercase text-slate-400">Fillers</div>
                    <div className="text-lg font-black text-white">{analysis.fillerCount}</div>
                    <div className="text-[10px] text-slate-400">{analysis.scorecard.signalToNoise.snrGrade}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-center">
                    <div className="text-[10px] font-bold uppercase text-slate-400">Structure</div>
                    <div className="text-lg font-black text-white">{analysis.scorecard.thoughtStructuring.score}%</div>
                    <div className="text-[10px] text-slate-400">PREP Flow</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-center">
                    <div className="text-[10px] font-bold uppercase text-slate-400">Conviction</div>
                    <div className="text-lg font-black text-white">{analysis.scorecard.convictionDecisiveness.score}%</div>
                    <div className="text-[10px] text-slate-400">{analysis.hedgesDetected.length} hedges</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ----------------- TASK 9: AI CLINICAL / EXECUTIVE AUDIT ----------- */}
        {activeTask.kind === 'ai_audit' && (
          <div className="space-y-4">
            <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-black uppercase text-amber-400">
                    Active AI Engine: {activeLlm.isCommercialConfigured ? `${activeLlm.provider.name} (${activeLlm.model})` : 'Local Ollama / Not Configured'}
                  </div>
                  <p className="text-xs text-slate-300 mt-0.5">
                    {activeTask.milestone
                      ? activeTask.milestone.description
                      : 'Get an instant AI Executive Panel critique of your Task 8 delivery, or launch the full Australian Speech Pathologist native-audio workbook.'}
                  </p>
                </div>
                {onOpenLlmSettings && (
                  <button
                    onClick={onOpenLlmSettings}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-amber-300 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Key className="w-3.5 h-3.5" />
                    <span>Configure AI Keys</span>
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={handleRunAiAudit}
                  disabled={aiAuditLoading}
                  className="min-h-[48px] px-5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {aiAuditLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  <span>{aiAuditLoading ? 'Analyzing Delivery...' : 'Run Quick AI Panel Critique'}</span>
                </button>

                {onOpenLab && (
                  <button
                    onClick={() => onOpenLab(activeTask.milestone?.recommendedLab || 'pathologist')}
                    className="min-h-[48px] px-5 rounded-2xl bg-slate-900 hover:bg-slate-800 border-2 border-emerald-500/40 text-emerald-300 text-xs font-extrabold flex items-center gap-2 cursor-pointer"
                  >
                    <Stethoscope className="w-4 h-4" />
                    <span>Open AU Speech Pathologist (Native Audio)</span>
                  </button>
                )}
              </div>

              {aiAuditError && (
                <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-xs text-rose-200">
                  {aiAuditError}
                </div>
              )}

              {aiAuditText && (
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-200 whitespace-pre-wrap leading-relaxed max-h-80 overflow-y-auto">
                  {aiAuditText}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ----------------- TASK 10: SELF-MONITORING & LOCK-IN -------------- */}
        {activeTask.kind === 'lockin' && (
          <div className="space-y-4">
            {audioUrl && (
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2">
                <div className="text-xs font-bold text-amber-300">
                  Listen back to 15 seconds of your Task 8 recording — notice 1 consonant ending or pause you can sharpen tomorrow:
                </div>
                <audio controls src={audioUrl} className="w-full h-9" />
              </div>
            )}

            <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3">
              <label className="text-xs font-black uppercase tracking-wider text-amber-400 block">
                Your 1-Line Micro-Fix for Tomorrow (Saved Automatically)
              </label>
              <textarea
                rows={3}
                value={takeaway}
                onChange={(e) => {
                  setTakeaway(e.target.value);
                  saveDailyTakeaway(activeTrack, dayNum, e.target.value);
                }}
                placeholder="e.g., Dropped final '-t' on 'impact' and rushed the closing sentence—tomorrow I will pause 2 full seconds before my takeaway."
                className="w-full p-3.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
              />

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="text-xs text-slate-300">
                  Core tasks checked today:{' '}
                  <strong className="text-emerald-300">
                    {completedRequiredCount}/{requiredTasks.length}
                  </strong>
                </div>
                <button
                  onClick={handleFinishDayAndContinue}
                  className="min-h-[52px] px-6 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-xs flex items-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/20"
                >
                  <Award className="w-4 h-4" />
                  <span>
                    {dayNum < totalDays
                      ? `Complete Day ${dayNum} & Continue to Day ${dayNum + 1}`
                      : `Complete Day ${dayNum} & Finish 28-Day Program!`}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* 4. PERSISTENT BOTTOM STEPPER CONTROLS                               */}
        {/* =================================================================== */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800">
          <button
            onClick={() => activeIndex > 0 && setActiveTaskId(tasks[activeIndex - 1].id)}
            disabled={activeIndex <= 0}
            className="min-h-[48px] px-4 rounded-2xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-35"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous Task</span>
          </button>

          <div className="flex items-center gap-2.5">
            {activeTask.optional && activeIndex < tasks.length - 1 && (
              <button
                onClick={() => markTaskAndAdvance(false)}
                className="min-h-[48px] px-4 rounded-2xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <SkipForward className="w-4 h-4" />
                <span>Skip (Optional)</span>
              </button>
            )}

            {activeIndex < tasks.length - 1 ? (
              <button
                onClick={() => markTaskAndAdvance(true)}
                className="min-h-[48px] px-5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs flex items-center gap-2 cursor-pointer shadow-md"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  Complete Task {activeTask.stepNumber} &amp; Continue to Task {activeTask.stepNumber + 1}
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleFinishDayAndContinue}
                className="min-h-[48px] px-5 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-extrabold text-xs flex items-center gap-2 cursor-pointer shadow-md"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Lock In Day {dayNum}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
