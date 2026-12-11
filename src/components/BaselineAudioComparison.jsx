import React, { useState, useEffect, useRef } from 'react';
import { Mic, Square, Trash2, Volume2, Sparkles, Clock } from 'lucide-react';
import { getMicrophoneStream } from '../utils/useAudioDevices';
import {
  saveAudioRecording,
  getAudioRecording,
  deleteAudioRecording,
  buildAudioSlotKey
} from '../utils/audioStorage';

const BENCHMARK_PASSAGE =
  '“Across twenty-five years of enterprise technology and cyber security leadership, I have learned that speed without resilience is borrowed risk. When we pair automated verification harnesses with disciplined governance, teams deliver faster, regulatory audits become effortless, and customers trust every single transaction.”';

export default function BaselineAudioComparison({ selectedDeviceId = '', userScope = 'guest' }) {
  const [recordings, setRecordings] = useState({ before: null, after: null });
  const [urls, setUrls] = useState({ before: null, after: null });
  const [activeSlot, setActiveSlot] = useState(null); // 'before' | 'after' | null
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState('');

  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const elapsedRef = useRef(0);

  // Load saved before/after blobs from IndexedDB
  useEffect(() => {
    let mounted = true;
    const createdUrls = [];

    async function loadSaved() {
      const [beforeRec, afterRec] = await Promise.all([
        getAudioRecording(buildAudioSlotKey(userScope, 'before')),
        getAudioRecording(buildAudioSlotKey(userScope, 'after'))
      ]);
      if (!mounted) return;

      const nextUrls = { before: null, after: null };
      if (beforeRec?.blob) {
        nextUrls.before = URL.createObjectURL(beforeRec.blob);
        createdUrls.push(nextUrls.before);
      }
      if (afterRec?.blob) {
        nextUrls.after = URL.createObjectURL(afterRec.blob);
        createdUrls.push(nextUrls.after);
      }
      setRecordings({ before: beforeRec, after: afterRec });
      setUrls(nextUrls);
    }

    loadSaved();
    return () => {
      mounted = false;
      createdUrls.forEach((u) => URL.revokeObjectURL(u));
      if (timerRef.current) clearInterval(timerRef.current);
      if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
    };
  }, [userScope]);

  const startRecording = async (slot) => {
    setError('');
    try {
      const stream = await getMicrophoneStream(selectedDeviceId);
      streamRef.current = stream;
      chunksRef.current = [];
      elapsedRef.current = 0;
      setElapsed(0);
      setActiveSlot(slot);

      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        const mimeType = recorder.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const saved = await saveAudioRecording(buildAudioSlotKey(userScope, slot), blob, elapsedRef.current);

        setUrls((prev) => {
          if (prev[slot]) URL.revokeObjectURL(prev[slot]);
          return { ...prev, [slot]: URL.createObjectURL(blob) };
        });
        setRecordings((prev) => ({ ...prev, [slot]: saved }));

        if (streamRef.current) {
          streamRef.current.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
        }
        setActiveSlot(null);
      };

      recorder.start();
      timerRef.current = setInterval(() => {
        elapsedRef.current += 1;
        setElapsed(elapsedRef.current);
      }, 1000);
    } catch (err) {
      setError(err?.message || 'Microphone access denied. Check your browser permissions.');
      setActiveSlot(null);
    }
  };

  const stopRecording = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  };

  const handleDelete = async (slot) => {
    await deleteAudioRecording(buildAudioSlotKey(userScope, slot));
    setUrls((prev) => {
      if (prev[slot]) URL.revokeObjectURL(prev[slot]);
      return { ...prev, [slot]: null };
    });
    setRecordings((prev) => ({ ...prev, [slot]: null }));
  };

  const renderSlot = (slot, title, subtitle) => {
    const rec = recordings[slot];
    const url = urls[slot];
    const isThisRecording = activeSlot === slot;

    return (
      <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-amber-400">
              {slot === 'before' ? 'Step 1 • Day 1 Baseline' : 'Step 2 • Latest Check-In'}
            </span>
            <h3 className="text-base font-extrabold text-white mt-0.5">{title}</h3>
            <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
          </div>
          {rec && (
            <button
              onClick={() => handleDelete(slot)}
              className="p-2 rounded-xl bg-slate-900 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-slate-800 cursor-pointer"
              title="Delete recording"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          {!isThisRecording ? (
            <button
              onClick={() => startRecording(slot)}
              disabled={activeSlot !== null}
              className="min-h-[48px] px-4 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 font-extrabold text-xs flex items-center space-x-2 cursor-pointer"
            >
              <Mic className="w-4 h-4" />
              <span>{rec ? 'Re-Record' : 'Record Audio'}</span>
            </button>
          ) : (
            <button
              onClick={stopRecording}
              className="min-h-[48px] px-4 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-extrabold text-xs flex items-center space-x-2 cursor-pointer animate-pulse"
            >
              <Square className="w-4 h-4 fill-white" />
              <span>Stop ({elapsed}s)</span>
            </button>
          )}

          {rec && (
            <span className="text-[11px] text-slate-400 flex items-center space-x-1">
              <Clock className="w-3.5 h-3.5" />
              <span>
                Saved {new Date(rec.recordedAt).toLocaleDateString()} ({rec.durationSec || 0}s)
              </span>
            </span>
          )}
        </div>

        {url ? (
          <audio controls src={url} className="w-full h-10 rounded-lg" />
        ) : (
          <div className="p-3 rounded-xl bg-slate-900/60 border border-dashed border-slate-800 text-xs text-slate-400 text-center">
            No {slot === 'before' ? 'baseline' : 'check-in'} recording saved yet.
          </div>
        )}
      </div>
    );
  };

  return (
    <section className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5 no-print">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <span className="editorial-gold-pill inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
            <Volume2 className="w-3.5 h-3.5" />
            <span>Before &amp; After Voice Proof • 100% On-Device</span>
          </span>
          <h2 className="text-xl font-extrabold text-white font-display mt-2">
            Baseline vs. Latest Voice Comparison
          </h2>
          <p className="text-xs text-slate-300 mt-0.5">
            Record the exact same 30-second executive passage on Day 1 and again on Day 14/28 to hear your clarity, Level 5 volume, and pausing transform side-by-side.
          </p>
        </div>
      </div>

      {/* Standardized Benchmark Passage */}
      <div className="p-4 sm:p-5 rounded-2xl bg-amber-400/10 border border-amber-400/30 space-y-1.5">
        <div className="text-[10px] font-black uppercase tracking-wider text-amber-400 flex items-center space-x-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Standardized 30-Second Benchmark Passage (Read Aloud For Both Slots)</span>
        </div>
        <p className="text-sm font-bold text-white leading-relaxed">{BENCHMARK_PASSAGE}</p>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-xs text-rose-200">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {renderSlot(
          'before',
          'Before — Day 1 Baseline',
          'Capture your starting voice before completing the 28-day sprint.'
        )}
        {renderSlot(
          'after',
          'After — Latest Check-In',
          'Re-record after Week 2 or Week 4 and play both back-to-back.'
        )}
      </div>
    </section>
  );
}
