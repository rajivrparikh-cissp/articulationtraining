import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  Music,
  Gauge,
  Smile,
  PauseCircle,
  Camera,
  CameraOff,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Sliders,
  Briefcase,
  BookOpen
} from 'lucide-react';
import { VOCAL_FOUNDATIONS } from '../data/vocalFoundationsData';
import { getMicrophoneStream } from '../utils/useAudioDevices';
import {
  getVocalFoundationsProgress,
  toggleFoundationCompleted,
  toggleEmotionPracticed
} from '../utils/storage';

const FOUNDATION_ICONS = {
  rate: Gauge,
  volume: Volume2,
  pitch: Music,
  tonality: Smile,
  pausing: PauseCircle
};

// Simple, fast time-domain autocorrelation pitch estimator (75 Hz - 420 Hz)
function estimatePitchHz(buffer, sampleRate) {
  const size = buffer.length;
  let rms = 0;
  for (let i = 0; i < size; i++) rms += buffer[i] * buffer[i];
  rms = Math.sqrt(rms / size);
  if (rms < 0.015) return null; // Too quiet for reliable pitch

  const minLag = Math.floor(sampleRate / 420);
  const maxLag = Math.min(Math.floor(sampleRate / 75), size - 1);
  let bestLag = -1;
  let bestCorr = 0;

  for (let lag = minLag; lag <= maxLag; lag++) {
    let corr = 0;
    for (let i = 0; i < size - lag; i++) {
      corr += buffer[i] * buffer[i + lag];
    }
    if (corr > bestCorr) {
      bestCorr = corr;
      bestLag = lag;
    }
  }

  if (bestLag <= 0) return null;
  const freq = sampleRate / bestLag;
  if (freq < 75 || freq > 420) return null;
  return Math.round(freq);
}

// Convert Hz to semitone index relative to C2 (~65.4 Hz)
function hzToSemitone(hz) {
  if (!hz) return null;
  return Math.round(12 * Math.log2(hz / 65.41));
}

export default function VocalFoundationsStudio({
  highContrast = false,
  fontScale = 1.0,
  selectedDeviceId = '',
  onOpenMicSettings
}) {
  const [activeId, setActiveId] = useState('rate');
  const [scriptMode, setScriptMode] = useState('executive'); // 'executive' | 'storytelling'
  const [progress, setProgress] = useState(() => getVocalFoundationsProgress());
  const [activeEmotionId, setActiveEmotionId] = useState('happy');

  // Live Mic Instrument Lab State
  const [isListening, setIsListening] = useState(false);
  const [micError, setMicError] = useState('');
  const [volumeLevel, setVolumeLevel] = useState(0); // 0.0 to 10.0 scale
  const [peakVolume, setPeakVolume] = useState(0);
  const [currentPitchHz, setCurrentPitchHz] = useState(null);
  const [hitSemitones, setHitSemitones] = useState([]);
  const [pauseCount, setPauseCount] = useState(0);
  const [isHoldingPause, setIsHoldingPause] = useState(false);
  const [liveWpm, setLiveWpm] = useState(0);
  const [wordCount, setWordCount] = useState(0);
  const [elapsedSecs, setElapsedSecs] = useState(0);

  // Optional Webcam Mirror State (for Tonality / Face as Remote Control)
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const videoRef = useRef(null);
  const cameraStreamRef = useRef(null);

  // Audio / Recognition Refs
  const audioStreamRef = useRef(null);
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const rafRef = useRef(null);
  const recognitionRef = useRef(null);
  const timerRef = useRef(null);
  const lastSpeechTsRef = useRef(null);
  const pauseLoggedRef = useRef(false);
  const hasSpokenRef = useRef(false);
  const semitoneSetRef = useRef(new Set());
  const isListeningRef = useRef(false);

  const activeFoundation = VOCAL_FOUNDATIONS.find((f) => f.id === activeId) || VOCAL_FOUNDATIONS[0];

  const cardClass = highContrast
    ? 'bg-black border-2 border-white text-white'
    : 'bg-slate-900/80 border border-slate-800 text-slate-100';

  const subtleCardClass = highContrast
    ? 'bg-black border border-slate-600 text-white'
    : 'bg-slate-950/75 border border-slate-800/80 text-slate-200';

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopMicLab();
      stopCamera();
    };
  }, []);

  // Re-attach video stream when cameraOn turns true and videoRef mounts
  useEffect(() => {
    if (cameraOn && videoRef.current && cameraStreamRef.current) {
      videoRef.current.srcObject = cameraStreamRef.current;
    }
  }, [cameraOn, activeId]);

  const startMicLab = async () => {
    setMicError('');
    try {
      const stream = await getMicrophoneStream(selectedDeviceId);
      audioStreamRef.current = stream;

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);
      analyserRef.current = analyser;

      // Reset live metrics
      setVolumeLevel(0);
      setPeakVolume(0);
      setCurrentPitchHz(null);
      semitoneSetRef.current = new Set();
      setHitSemitones([]);
      setPauseCount(0);
      setIsHoldingPause(false);
      setLiveWpm(0);
      setWordCount(0);
      setElapsedSecs(0);
      lastSpeechTsRef.current = Date.now();
      pauseLoggedRef.current = false;
      hasSpokenRef.current = false;
      isListeningRef.current = true;
      setIsListening(true);

      // Start SpeechRecognition for live WPM tracking
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        const rec = new SpeechRecognition();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = 'en-US';
        let finalWords = 0;

        rec.onresult = (e) => {
          let interimWords = 0;
          for (let i = e.resultIndex; i < e.results.length; i++) {
            const txt = e.results[i][0].transcript.trim();
            const count = txt ? txt.split(/\s+/).length : 0;
            if (e.results[i].isFinal) {
              finalWords += count;
            } else {
              interimWords += count;
            }
          }
          setWordCount(finalWords + interimWords);
        };
        rec.onend = () => {
          if (isListeningRef.current) {
            try {
              rec.start();
            } catch {
              // ignore restart error
            }
          }
        };
        try {
          rec.start();
          recognitionRef.current = rec;
        } catch {
          // ignore if unavailable
        }
      }

      // Elapsed seconds timer
      const startTime = Date.now();
      timerRef.current = setInterval(() => {
        const secs = Math.max(1, Math.floor((Date.now() - startTime) / 1000));
        setElapsedSecs(secs);
      }, 500);

      // Real-time audio analysis loop
      const dataArray = new Float32Array(analyser.fftSize);
      const tick = () => {
        if (!isListeningRef.current || !analyserRef.current) return;
        analyserRef.current.getFloatTimeDomainData(dataArray);

        // RMS volume mapped to a calibrated 1-10 executive speaking scale
        let sumSq = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sumSq += dataArray[i] * dataArray[i];
        }
        const rms = Math.sqrt(sumSq / dataArray.length);
        // Calibrate: ~0.008 = quiet whisper (1), ~0.045 = Level 5 Authority, ~0.12+ = Level 9-10
        const scaledVol = Math.min(10, Math.max(0, +(Math.pow(rms * 22, 0.72) * 5.2).toFixed(1)));
        setVolumeLevel(scaledVol);
        setPeakVolume((prev) => (scaledVol > prev ? scaledVol : prev));

        const now = Date.now();
        if (scaledVol >= 2.0) {
          hasSpokenRef.current = true;
          lastSpeechTsRef.current = now;
          pauseLoggedRef.current = false;
          setIsHoldingPause(false);

          // Pitch / Melody detection
          const hz = estimatePitchHz(dataArray, ctx.sampleRate);
          if (hz) {
            setCurrentPitchHz(hz);
            const semi = hzToSemitone(hz);
            if (semi !== null && semi >= 2 && semi <= 32) {
              if (!semitoneSetRef.current.has(semi)) {
                semitoneSetRef.current.add(semi);
                setHitSemitones(Array.from(semitoneSetRef.current));
              }
            }
          }
        } else if (hasSpokenRef.current && lastSpeechTsRef.current) {
          const silentMs = now - lastSpeechTsRef.current;
          if (silentMs >= 1300) {
            setIsHoldingPause(true);
            if (!pauseLoggedRef.current && silentMs >= 1600) {
              pauseLoggedRef.current = true;
              setPauseCount((prev) => prev + 1);
            }
          }
        }

        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch (err) {
      setMicError(err?.message || 'Unable to access microphone. Check Mic Settings in the sidebar.');
      stopMicLab();
    }
  };

  const stopMicLab = () => {
    isListeningRef.current = false;
    setIsListening(false);
    setIsHoldingPause(false);

    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach((t) => t.stop());
      audioStreamRef.current = null;
    }
  };

  // Update live WPM whenever wordCount or elapsedSecs changes
  useEffect(() => {
    if (isListening && elapsedSecs >= 3 && wordCount > 0) {
      setLiveWpm(Math.round((wordCount / elapsedSecs) * 60));
    }
  }, [wordCount, elapsedSecs, isListening]);

  // Webcam Mirror handlers
  const startCamera = async () => {
    setCameraError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 480 }, height: { ideal: 360 } },
        audio: false
      });
      cameraStreamRef.current = stream;
      setCameraOn(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      setCameraError('Webcam unavailable or permission denied. You can still practice using a physical mirror.');
      setCameraOn(false);
    }
  };

  const stopCamera = () => {
    if (cameraStreamRef.current) {
      cameraStreamRef.current.getTracks().forEach((t) => t.stop());
      cameraStreamRef.current = null;
    }
    setCameraOn(false);
  };

  const handleToggleFoundationDone = (id) => {
    setProgress(toggleFoundationCompleted(id));
  };

  const handleToggleEmotion = (emotionId) => {
    setProgress(toggleEmotionPracticed(emotionId));
  };

  const volumeStatus =
    volumeLevel < 2.0
      ? { label: 'Silent / Waiting', color: 'text-slate-400', bar: 'bg-slate-600' }
      : volumeLevel < 4.5
      ? { label: 'Level 3 — Too Quiet (Low Authority)', color: 'text-amber-400', bar: 'bg-amber-400' }
      : volumeLevel <= 7.8
      ? { label: 'Level 5–7 — Executive Authority ✓', color: 'text-emerald-400', bar: 'bg-emerald-400' }
      : { label: 'Level 8+ — High Intensity', color: 'text-rose-400', bar: 'bg-rose-400' };

  const activeEmotion =
    activeFoundation.id === 'tonality'
      ? activeFoundation.emotions.find((e) => e.id === activeEmotionId) || activeFoundation.emotions[0]
      : null;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Header Banner */}
      <div className={`rounded-3xl p-6 sm:p-8 ${cardClass}`}>
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-300 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Your Voice Is an Instrument • Live Modulation Lab</span>
            </div>
            <h1
              className="text-2xl sm:text-3xl font-extrabold text-white font-display tracking-tight"
              style={{ fontSize: `${1.75 * fontScale}rem` }}
            >
              5 Vocal Foundations for Brilliant Communication
            </h1>
            <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">
              Every great speaker modulates five core vocal levers—<strong>Rate of Speech</strong>,{' '}
              <strong>Volume</strong>, <strong>Pitch &amp; Melody</strong>, <strong>Tonality</strong>, and{' '}
              <strong>Strategic Pausing</strong>. Turn on the Live Instrument Lab below to train all five with real-time feedback.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 flex-shrink-0">
            <div className="px-4 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-center">
              <div className="text-[10px] uppercase font-bold text-slate-400">Foundations Tuned</div>
              <div className="text-lg font-mono font-black text-amber-300">
                {progress.completedIds.length} / 5
              </div>
            </div>
            <button
              onClick={isListening ? stopMicLab : startMicLab}
              className={`min-h-[56px] px-5 rounded-2xl font-extrabold text-xs flex items-center space-x-2 cursor-pointer border-2 transition-all ${
                isListening
                  ? 'bg-rose-500 hover:bg-rose-400 text-white border-rose-400 shadow-lg shadow-rose-500/20'
                  : 'bg-amber-400 hover:bg-amber-300 text-slate-950 border-amber-300 shadow-lg shadow-amber-400/20'
              }`}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              <span>{isListening ? 'Stop Live Lab' : 'Start Live Mic Lab'}</span>
            </button>
          </div>
        </div>

        {micError && (
          <div className="mt-4 p-3.5 rounded-2xl bg-rose-950/40 border border-rose-500/50 text-xs text-rose-200 flex items-center justify-between gap-3">
            <span>{micError}</span>
            {onOpenMicSettings && (
              <button
                onClick={onOpenMicSettings}
                className="px-3 py-1.5 rounded-xl bg-rose-500 text-white font-bold cursor-pointer flex-shrink-0"
              >
                Check Mic
              </button>
            )}
          </div>
        )}

        {/* 5 Foundation Selector Pills (56px Min Tap Target) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 mt-6">
          {VOCAL_FOUNDATIONS.map((f) => {
            const Icon = FOUNDATION_ICONS[f.id] || Sliders;
            const isActive = f.id === activeId;
            const isDone = progress.completedIds.includes(f.id);
            return (
              <button
                key={f.id}
                onClick={() => setActiveId(f.id)}
                className={`min-h-[56px] px-3.5 py-3 rounded-2xl text-left border-2 transition-all cursor-pointer flex items-center justify-between ${
                  isActive
                    ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-lg shadow-amber-400/20'
                    : isDone
                    ? 'bg-emerald-950/25 text-white border-emerald-500/50 hover:border-emerald-400'
                    : highContrast
                    ? 'bg-black text-white border-slate-700 hover:border-white'
                    : 'bg-slate-950/75 text-slate-300 border-slate-800 hover:border-slate-600 hover:text-white'
                }`}
              >
                <div className="flex items-center space-x-2 min-w-0">
                  <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-slate-950' : 'text-amber-400'}`} />
                  <span className="text-xs font-extrabold truncate">
                    {f.number}. {f.title}
                  </span>
                </div>
                {isDone && (
                  <CheckCircle2
                    className={`w-4 h-4 flex-shrink-0 ml-1 ${isActive ? 'text-slate-950' : 'text-emerald-400'}`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ===================================================================== */}
      {/* REAL-TIME LIVE INSTRUMENT TELEMETRY DASHBOARD                         */}
      {/* ===================================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Volume Authority Meter (1-10 Scale) */}
        <div className={`rounded-3xl p-5 space-y-2.5 ${cardClass}`}>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-wider text-amber-400">
              Volume (1–10 Scale)
            </span>
            <span className="text-xs font-mono text-slate-400">Peak: {peakVolume.toFixed(1)}</span>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-mono font-black text-white">{volumeLevel.toFixed(1)}</span>
            <span className="text-xs text-slate-400">/ 10</span>
          </div>
          <div className="h-3 w-full rounded-full bg-slate-950 border border-slate-800 overflow-hidden relative">
            {/* Level 5 marker */}
            <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-white/70 z-10" title="Level 5 Authority Target" />
            <div
              className={`h-full transition-all duration-75 ${volumeStatus.bar}`}
              style={{ width: `${Math.min(100, volumeLevel * 10)}%` }}
            />
          </div>
          <div className={`text-[11px] font-bold ${volumeStatus.color}`}>{volumeStatus.label}</div>
        </div>

        {/* 2. Pitch / 88-Key Melody Range */}
        <div className={`rounded-3xl p-5 space-y-2.5 ${cardClass}`}>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-wider text-amber-400">
              Pitch &amp; Melody
            </span>
            <span className="text-xs font-mono text-slate-400">
              {currentPitchHz ? `${currentPitchHz} Hz` : '— Hz'}
            </span>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-mono font-black text-white">{hitSemitones.length}</span>
            <span className="text-xs text-slate-400">keys played</span>
          </div>
          {/* Mini 20-key piano strip */}
          <div className="grid grid-cols-10 gap-1 h-3">
            {Array.from({ length: 10 }).map((_, idx) => {
              const semiTarget = 6 + idx * 2;
              const lit = hitSemitones.some((s) => Math.abs(s - semiTarget) <= 1);
              return (
                <div
                  key={idx}
                  className={`rounded-sm transition-colors ${
                    lit ? 'bg-amber-400' : 'bg-slate-800'
                  }`}
                />
              );
            })}
          </div>
          <div className="text-[11px] font-bold text-slate-300">
            {hitSemitones.length >= 6
              ? 'Rich Melodic Backing Track ✓'
              : hitSemitones.length >= 3
              ? 'Expanding Range — Push Higher/Lower'
              : 'Target 6+ Keys (Avoid 2-Key Monotone)'}
          </div>
        </div>

        {/* 3. Rate Modulator (Live WPM) */}
        <div className={`rounded-3xl p-5 space-y-2.5 ${cardClass}`}>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-wider text-amber-400">
              Rate Modulator
            </span>
            <span className="text-xs font-mono text-slate-400">{wordCount} words</span>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-mono font-black text-white">{liveWpm || '—'}</span>
            <span className="text-xs text-slate-400">WPM</span>
          </div>
          <div className="text-[11px] font-bold text-slate-300">
            {!liveWpm
              ? 'Speak to track live cadence'
              : liveWpm > 155
              ? 'Fast Zone — Energy & Passion ⚡'
              : liveWpm < 118
              ? 'Slow Zone — Profundity & Gravitas 🎯'
              : 'Balanced Executive Cruise (120–155)'}
          </div>
        </div>

        {/* 4. Strategic Pause Counter */}
        <div className={`rounded-3xl p-5 space-y-2.5 ${cardClass}`}>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-wider text-amber-400">
              Strategic Pauses
            </span>
            <span className="text-xs font-mono text-slate-400">≥ 1.6s silence</span>
          </div>
          <div className="flex items-baseline space-x-2">
            <span className="text-3xl font-mono font-black text-white">{pauseCount}</span>
            <span className="text-xs text-slate-400">clean pauses</span>
          </div>
          <div
            className={`text-[11px] font-bold ${
              isHoldingPause ? 'text-emerald-400 animate-pulse' : 'text-slate-300'
            }`}
          >
            {isHoldingPause
              ? '● HOLDING CLEAN PAUSE...'
              : pauseCount >= 3
              ? 'Commanding Silence Mastered ✓'
              : 'Pause cleanly after key points'}
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* ACTIVE FOUNDATION DRILL WORKSPACE                                     */}
      {/* ===================================================================== */}
      <section className={`rounded-3xl p-6 sm:p-8 space-y-6 ${cardClass}`}>
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 border-b border-slate-800 pb-5">
          <div className="space-y-1.5">
            <span className="text-xs font-black uppercase tracking-wider text-amber-400">
              Foundation {activeFoundation.number} of 5 • {activeFoundation.targetMetric}
            </span>
            <h2 className="text-2xl font-extrabold text-white">{activeFoundation.title}</h2>
            <p className="text-sm font-semibold text-amber-200">{activeFoundation.tagline}</p>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed pt-1">
              {activeFoundation.coreInsight}
            </p>
          </div>

          {/* Executive vs Storytelling Mode Toggle */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 flex-shrink-0">
            <div className="inline-flex rounded-2xl p-1 bg-slate-950 border border-slate-800">
              <button
                onClick={() => setScriptMode('executive')}
                className={`min-h-[44px] px-3.5 rounded-xl text-xs font-bold flex items-center space-x-1.5 cursor-pointer transition-all ${
                  scriptMode === 'executive'
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Briefcase className="w-3.5 h-3.5" />
                <span>Executive</span>
              </button>
              <button
                onClick={() => setScriptMode('storytelling')}
                className={`min-h-[44px] px-3.5 rounded-xl text-xs font-bold flex items-center space-x-1.5 cursor-pointer transition-all ${
                  scriptMode === 'storytelling'
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Storytelling</span>
              </button>
            </div>
          </div>
        </div>

        {/* SPECIAL WORKSPACE FOR FOUNDATION #4: TONALITY + 6 EMOTIONS + OPTIONAL WEBCAM MIRROR */}
        {activeFoundation.id === 'tonality' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: 6 Core Emotions Selector & Practice Line */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-white">
                  The 6 Core Human Tonalities ({progress.practicedEmotions.length}/6 Practiced)
                </h3>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {activeFoundation.emotions.map((em) => {
                  const selected = em.id === activeEmotion.id;
                  const done = progress.practicedEmotions.includes(em.id);
                  return (
                    <button
                      key={em.id}
                      onClick={() => setActiveEmotionId(em.id)}
                      className={`min-h-[56px] p-3 rounded-2xl text-left border-2 cursor-pointer transition-all flex items-center justify-between ${
                        selected
                          ? 'bg-amber-400 text-slate-950 border-amber-300'
                          : done
                          ? 'bg-emerald-950/25 text-white border-emerald-500/50'
                          : 'bg-slate-950/80 text-slate-200 border-slate-800 hover:border-slate-600'
                      }`}
                    >
                      <span className="text-xs font-extrabold">
                        {em.emoji} {em.label}
                      </span>
                      {done && (
                        <CheckCircle2
                          className={`w-4 h-4 flex-shrink-0 ${selected ? 'text-slate-950' : 'text-emerald-400'}`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Active Emotion Practice Card */}
              <div className={`p-5 rounded-2xl space-y-3 ${subtleCardClass}`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wider text-amber-400">
                    {activeEmotion.emoji} Facial Remote Control Cue
                  </span>
                  <button
                    onClick={() => handleToggleEmotion(activeEmotion.id)}
                    className={`min-h-[40px] px-3.5 rounded-xl text-xs font-extrabold cursor-pointer border ${
                      progress.practicedEmotions.includes(activeEmotion.id)
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                        : 'bg-amber-400/15 text-amber-300 border-amber-400/40 hover:bg-amber-400 hover:text-slate-950'
                    }`}
                  >
                    {progress.practicedEmotions.includes(activeEmotion.id)
                      ? 'Emotion Mastered ✓'
                      : 'Mark Practiced'}
                  </button>
                </div>
                <p className="text-xs text-amber-200 font-semibold">{activeEmotion.facialCue}</p>
                <p
                  className="text-lg font-extrabold text-white leading-snug pt-2"
                  style={{ fontSize: `${1.2 * fontScale}rem` }}
                >
                  “{scriptMode === 'executive' ? activeEmotion.executiveLine : activeEmotion.storyLine}”
                </p>
              </div>
            </div>

            {/* Right: Optional Webcam Mirror */}
            <div className="lg:col-span-5 space-y-3">
              <div className={`p-4 rounded-2xl space-y-3 ${subtleCardClass}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-black uppercase tracking-wider text-amber-400">
                      Facial Remote Mirror (Local Only)
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Video stays 100% in your browser—never recorded or uploaded.
                    </div>
                  </div>
                  <button
                    onClick={cameraOn ? stopCamera : startCamera}
                    className={`min-h-[48px] px-3.5 rounded-xl text-xs font-extrabold flex items-center space-x-1.5 cursor-pointer border ${
                      cameraOn
                        ? 'bg-rose-500 text-white border-rose-400'
                        : 'bg-amber-400 text-slate-950 border-amber-300'
                    }`}
                  >
                    {cameraOn ? <CameraOff className="w-4 h-4" /> : <Camera className="w-4 h-4" />}
                    <span>{cameraOn ? 'Off' : 'Mirror On'}</span>
                  </button>
                </div>

                {cameraError && (
                  <div className="p-2.5 rounded-xl bg-rose-950/40 border border-rose-500/40 text-[11px] text-rose-200">
                    {cameraError}
                  </div>
                )}

                <div className="aspect-video w-full rounded-xl bg-slate-900 border border-slate-800 overflow-hidden flex items-center justify-center">
                  {cameraOn ? (
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover"
                      style={{ transform: 'scaleX(-1)' }}
                    />
                  ) : (
                    <div className="text-center p-4 space-y-1.5">
                      <Camera className="w-8 h-8 text-slate-600 mx-auto" />
                      <p className="text-xs font-bold text-slate-400">
                        Turn on Mirror to verify your facial expression matches the emotion
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* STANDARD TELEPROMPTER WORKSPACE FOR RATE, VOLUME, PITCH, PAUSING */
          <div className="space-y-4">
            <div>
              <h3 className="text-base font-extrabold text-white">
                {activeFoundation.scripts[scriptMode].title}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {activeFoundation.scripts[scriptMode].instruction}
              </p>
            </div>

            <div className="space-y-3">
              {activeFoundation.scripts[scriptMode].segments.map((seg, idx) =>
                seg.pauseSeconds ? (
                  <div
                    key={idx}
                    className="py-3 px-4 rounded-2xl bg-amber-400/15 border-2 border-dashed border-amber-400/60 text-center"
                  >
                    <span className="text-xs font-black uppercase tracking-widest text-amber-300">
                      ⏸ STOP &amp; HOLD SILENT PAUSE — {seg.pauseSeconds} FULL SECONDS
                    </span>
                  </div>
                ) : (
                  <div key={idx} className={`p-4 sm:p-5 rounded-2xl space-y-1.5 ${subtleCardClass}`}>
                    <span className="inline-block px-2.5 py-0.5 rounded-md bg-amber-400/15 text-amber-300 border border-amber-400/30 text-[10px] font-black uppercase tracking-wider">
                      {seg.cue}
                    </span>
                    <p
                      className="font-bold text-white leading-relaxed"
                      style={{ fontSize: `${1.1 * fontScale}rem` }}
                    >
                      “{seg.text}”
                    </p>
                  </div>
                )
              )}
            </div>
          </div>
        )}

        {/* Coach Tip + Complete Foundation Footer */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-4 border-t border-slate-800">
          <p className="text-xs text-amber-200/90 max-w-2xl">
            <strong className="text-amber-400">Mastery Tip: </strong>
            {activeFoundation.coachTip}
          </p>

          <div className="flex items-center space-x-2.5 flex-shrink-0">
            <button
              onClick={() => {
                setPeakVolume(0);
                semitoneSetRef.current = new Set();
                setHitSemitones([]);
                setPauseCount(0);
                setWordCount(0);
                setLiveWpm(0);
              }}
              className="min-h-[56px] px-4 rounded-2xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-bold flex items-center space-x-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Meters</span>
            </button>

            <button
              onClick={() => handleToggleFoundationDone(activeFoundation.id)}
              className={`min-h-[56px] px-5 rounded-2xl font-extrabold text-xs flex items-center space-x-2 cursor-pointer border-2 transition-all ${
                progress.completedIds.includes(activeFoundation.id)
                  ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                  : 'bg-amber-400 hover:bg-amber-300 text-slate-950 border-amber-300'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {progress.completedIds.includes(activeFoundation.id)
                  ? 'Foundation Tuned ✓'
                  : 'Mark Foundation Tuned'}
              </span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
