import React, { useState, useEffect, useRef } from 'react';
import {
  Stethoscope,
  Upload,
  Mic,
  Square,
  Key,
  Sparkles,
  FileText,
  Download,
  Printer,
  CheckCircle2,
  AlertTriangle,
  Volume2,
  Loader2,
  Trash2,
  BookOpen
} from 'lucide-react';
import {
  getActiveLlmProvider,
  generateWithCommercialLlm,
  blobToBase64,
  buildAustralianSpeechPathologistPrompt
} from '../utils/llmClient';
import { getMicrophoneStream } from '../utils/useAudioDevices';

const SAVED_REPORT_KEY = 'exec_voice_au_sp_report_v1';

const AU_DIAGNOSTIC_PASSAGE =
  'Across twenty-five years of technology and cyber security leadership in Australia—including Commonwealth Bank and Downer—I have worked with three hundred sites and two hundred third-party vendors. Whether verifying APRA CPS 230 resilience tests or presenting strategic statistics to the board, clear articulation ensures every critical risk is thoroughly understood and decisively resolved.';

const FOCUS_OPTIONS = [
  'Comprehensive Australian Executive Articulation & Mouth Mechanics',
  'Consonant Precision & Word Endings (th, v/w, r/l, -t/-d/-ed/-sts)',
  'General Australian English Vowel Clarity & Syllable Stress',
  'Executive Cadence, Level 5 Projection & Eliminating Uptalk'
];

// Lightweight, safe Markdown-to-JSX renderer for the 3-page clinical report
function ClinicalMarkdownView({ markdown, fontScale = 1.0 }) {
  if (!markdown) return null;
  const lines = markdown.split('\n');
  const elements = [];
  let tableRows = [];

  const flushTable = (keyPrefix) => {
    if (tableRows.length === 0) return;
    const validRows = tableRows.filter((r) => !/^\|[\s:-]+\|$/.test(r.trim()));
    if (validRows.length > 0) {
      const headerCells = validRows[0]
        .split('|')
        .map((c) => c.trim())
        .filter(Boolean);
      const bodyRows = validRows.slice(1).map((r) =>
        r
          .split('|')
          .map((c) => c.trim())
          .filter(Boolean)
      );
      elements.push(
        <div key={`${keyPrefix}-table`} className="overflow-x-auto my-4 rounded-2xl border border-slate-800">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-amber-400/15 border-b border-slate-800">
                {headerCells.map((cell, i) => (
                  <th key={i} className="px-3.5 py-2.5 font-extrabold text-amber-300 uppercase tracking-wider">
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {bodyRows.map((row, rIdx) => (
                <tr key={rIdx} className="bg-slate-950/60">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-3.5 py-2.5 text-slate-200 align-top">
                      {renderInlineBold(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    tableRows = [];
  };

  const renderInlineBold = (text) => {
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, idx) =>
      part.startsWith('**') && part.endsWith('**') ? (
        <strong key={idx} className="font-extrabold text-white">
          {part.slice(2, -2)}
        </strong>
      ) : (
        <React.Fragment key={idx}>{part}</React.Fragment>
      )
    );
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (line.startsWith('|') && line.endsWith('|')) {
      tableRows.push(line);
      return;
    }
    flushTable(idx);

    if (!line) {
      elements.push(<div key={idx} className="h-2" />);
    } else if (line.startsWith('## ')) {
      elements.push(
        <h2
          key={idx}
          className="text-xl font-extrabold text-amber-300 font-display pt-5 pb-2 mt-4 border-b border-slate-800"
        >
          {line.slice(3)}
        </h2>
      );
    } else if (line.startsWith('### ')) {
      elements.push(
        <h3 key={idx} className="text-base font-extrabold text-white pt-3 pb-1">
          {line.slice(4)}
        </h3>
      );
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      elements.push(
        <div key={idx} className="flex items-start space-x-2 pl-2 py-0.5 text-slate-200 leading-relaxed">
          <span className="text-amber-400 font-black mt-0.5">•</span>
          <span style={{ fontSize: `${0.92 * fontScale}rem` }}>{renderInlineBold(line.slice(2))}</span>
        </div>
      );
    } else if (/^\d+\.\s/.test(line)) {
      elements.push(
        <div key={idx} className="pl-2 py-0.5 text-slate-200 leading-relaxed" style={{ fontSize: `${0.92 * fontScale}rem` }}>
          {renderInlineBold(line)}
        </div>
      );
    } else if (line === '---') {
      elements.push(<hr key={idx} className="my-4 border-slate-800" />);
    } else {
      elements.push(
        <p key={idx} className="text-slate-200 leading-relaxed py-0.5" style={{ fontSize: `${0.92 * fontScale}rem` }}>
          {renderInlineBold(line)}
        </p>
      );
    }
  });
  flushTable('end');

  return <div className="space-y-1">{elements}</div>;
}

export default function SpeechPathologistStudio({
  highContrast = false,
  fontScale = 1.0,
  selectedDeviceId = '',
  activeProfile,
  onOpenLlmSettings,
  llmConfigVersion = 0
}) {
  const [activeLlm, setActiveLlm] = useState(() => getActiveLlmProvider());
  const [audioFile, setAudioFile] = useState(null); // { blob, name, mimeType, url }
  const [isRecording, setIsRecording] = useState(false);
  const [recordSecs, setRecordSecs] = useState(0);
  const [intendedText, setIntendedText] = useState('');
  const [spokenTranscript, setSpokenTranscript] = useState('');
  const [focusArea, setFocusArea] = useState(FOCUS_OPTIONS[0]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [report, setReport] = useState(() => {
    try {
      const saved = localStorage.getItem(SAVED_REPORT_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [activePageFilter, setActivePageFilter] = useState('all'); // 'all' | 'page1' | 'page2' | 'page3'

  const fileInputRef = useRef(null);
  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const recTimerRef = useRef(null);
  const recognitionRef = useRef(null);

  // Refresh active LLM whenever user saves in LlmSettingsModal
  useEffect(() => {
    setActiveLlm(getActiveLlmProvider());
  }, [llmConfigVersion]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (recTimerRef.current) clearInterval(recTimerRef.current);
      if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const cardClass = highContrast
    ? 'bg-black border-2 border-white text-white'
    : 'bg-slate-900/80 border border-slate-800 text-slate-100';

  const subtleCardClass = highContrast
    ? 'bg-black border border-slate-600 text-white'
    : 'bg-slate-950/70 border border-slate-800 text-slate-200';

  const handleFileUpload = (e) => {
    setError('');
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      setError('Please upload an audio file under 15 MB (typically 30 seconds to 3 minutes).');
      return;
    }
    if (audioFile?.url) URL.revokeObjectURL(audioFile.url);
    const url = URL.createObjectURL(file);
    setAudioFile({
      blob: file,
      name: file.name,
      mimeType: file.type || 'audio/mpeg',
      url
    });
    e.target.value = '';
  };

  const handleStartRecording = async () => {
    setError('');
    try {
      const stream = await getMicrophoneStream(selectedDeviceId);
      streamRef.current = stream;
      chunksRef.current = [];
      setRecordSecs(0);
      setIsRecording(true);

      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const mimeType = recorder.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: mimeType });
        if (audioFile?.url) URL.revokeObjectURL(audioFile.url);
        const url = URL.createObjectURL(blob);
        setAudioFile({
          blob,
          name: `AU_Speech_Sample_${new Date().toISOString().slice(11, 19).replace(/:/g, '-')}.webm`,
          mimeType,
          url
        });
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
        }
        setIsRecording(false);
      };

      recorder.start();
      recTimerRef.current = setInterval(() => {
        setRecordSecs((prev) => prev + 1);
      }, 1000);

      // Parallel browser SpeechRecognition (Australian English en-AU!) to auto-capture transcript
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        const rec = new SpeechRecognition();
        rec.continuous = true;
        rec.interimResults = false;
        rec.lang = 'en-AU';
        rec.onresult = (ev) => {
          let addition = '';
          for (let i = ev.resultIndex; i < ev.results.length; i++) {
            if (ev.results[i].isFinal) {
              addition += ev.results[i][0].transcript + ' ';
            }
          }
          if (addition) {
            setSpokenTranscript((prev) => (prev + ' ' + addition).trim());
          }
        };
        try {
          rec.start();
          recognitionRef.current = rec;
        } catch {
          // ignore
        }
      }
    } catch (err) {
      setError(err?.message || 'Unable to access microphone.');
      setIsRecording(false);
    }
  };

  const handleStopRecording = () => {
    if (recTimerRef.current) {
      clearInterval(recTimerRef.current);
      recTimerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  };

  const handleClearAudio = () => {
    if (audioFile?.url) URL.revokeObjectURL(audioFile.url);
    setAudioFile(null);
  };

  const handleRunReview = async () => {
    setError('');
    const freshLlm = getActiveLlmProvider();
    setActiveLlm(freshLlm);

    if (!freshLlm.isCommercialConfigured) {
      setError(
        'Please add a Commercial LLM API key first (Google Gemini is recommended because it listens directly to your uploaded audio!). Click "Configure AI / API Key" above.'
      );
      return;
    }

    if (!audioFile && !spokenTranscript.trim() && !intendedText.trim()) {
      setError('Please upload an audio recording, record your voice, or paste your spoken transcript first.');
      return;
    }

    if (!freshLlm.provider.supportsNativeAudio && !spokenTranscript.trim() && !intendedText.trim()) {
      setError(
        `${freshLlm.provider.name} is text-only and cannot listen to raw audio directly. Either switch to Google Gemini for direct audio listening, or paste/record a spoken transcript below.`
      );
      return;
    }

    setIsAnalyzing(true);
    try {
      let audioData = null;
      if (audioFile?.blob && freshLlm.provider.supportsNativeAudio) {
        const base64 = await blobToBase64(audioFile.blob);
        audioData = {
          base64,
          mimeType: audioFile.mimeType || 'audio/webm'
        };
      }

      const { systemInstruction, userPrompt } = buildAustralianSpeechPathologistPrompt({
        intendedText: intendedText.trim(),
        spokenTranscript: spokenTranscript.trim(),
        candidateRole: activeProfile ? `${activeProfile.title} (${activeProfile.company})` : 'Executive Leader (Australia)',
        focusArea,
        hasNativeAudio: Boolean(audioData)
      });

      const { text, usedNativeAudio } = await generateWithCommercialLlm({
        systemInstruction,
        userPrompt,
        audioData,
        maxTokens: 4096,
        temperature: 0.4
      });

      const newReport = {
        text,
        providerName: freshLlm.provider.name,
        model: freshLlm.model,
        usedNativeAudio,
        audioName: audioFile?.name || 'Transcript Review',
        createdAt: new Date().toISOString()
      };

      setReport(newReport);
      setActivePageFilter('all');
      try {
        localStorage.setItem(SAVED_REPORT_KEY, JSON.stringify(newReport));
      } catch {
        // ignore quota
      }
    } catch (err) {
      setError(err?.message || 'Speech Pathologist review failed. Verify your API key and try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDownloadReport = () => {
    if (!report?.text) return;
    const header = `# Australian Speech Pathologist Review & Articulation Enhancement Workbook\nGenerated by: ${report.providerName} (${report.model})\nDate: ${new Date(report.createdAt).toLocaleString()}\nAudio Sample: ${report.audioName}\n\n---\n\n`;
    const blob = new Blob([header + report.text], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AU_Speech_Pathologist_Report_${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Split report by "## Page " for clean page-by-page viewing
  const getFilteredMarkdown = () => {
    if (!report?.text) return '';
    if (activePageFilter === 'all') return report.text;
    const sections = report.text.split(/(?=^##\s+Page\s+\d)/im);
    if (sections.length <= 1) return report.text;
    const idxMap = { page1: 0, page2: 1, page3: 2 };
    const matched = sections.filter((s) => /^##\s+Page\s+\d/im.test(s.trim()));
    return matched[idxMap[activePageFilter]] || report.text;
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Header Banner */}
      <section className={`rounded-3xl p-6 sm:p-8 ${cardClass}`}>
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-2">
            <span className="editorial-gold-pill inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
              <Stethoscope className="w-3.5 h-3.5" />
              <span>Australia Region • Speech Pathology Clinical Review</span>
            </span>
            <h1
              className="text-2xl sm:text-3xl font-extrabold text-white font-display tracking-tight"
              style={{ fontSize: `${1.75 * fontScale}rem` }}
            >
              Australian Speech Pathologist Review &amp; Mouth-Mechanics Lab
            </h1>
            <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">
              Upload an audio recording (or record live) for an Australian English (SPA-aligned) clinical review. Identify mispronounced words, learn exact <strong>lip, tongue, jaw &amp; breath movements</strong>, and generate a personalized <strong>2–3 page Articulation Enhancement Workbook</strong> powered by your chosen commercial LLM.
            </p>
          </div>

          {/* Active AI Provider Card + Key Settings CTA */}
          <div className="flex flex-col items-stretch sm:items-end gap-2 flex-shrink-0 no-print">
            <div className={`px-4 py-2.5 rounded-2xl border text-left sm:text-right ${subtleCardClass}`}>
              <div className="text-[10px] uppercase font-black tracking-wider text-amber-400">
                Active AI Brain
              </div>
              <div className="text-xs font-extrabold text-white mt-0.5 flex items-center sm:justify-end space-x-1.5">
                <span>{activeLlm.provider.name}</span>
                {activeLlm.provider.supportsNativeAudio && activeLlm.isCommercialConfigured && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-black">
                    Audio ✓
                  </span>
                )}
              </div>
              <div className="text-[11px] text-slate-400 font-mono">{activeLlm.model}</div>
            </div>

            <button
              onClick={onOpenLlmSettings}
              className="min-h-[48px] px-4 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs flex items-center justify-center space-x-2 cursor-pointer"
            >
              <Key className="w-4 h-4" />
              <span>Configure AI / API Key</span>
            </button>
          </div>
        </div>
      </section>

      {/* Input Studio: Audio Upload / Record + Reference Script */}
      <section className={`rounded-3xl p-6 sm:p-8 space-y-6 no-print ${cardClass}`}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Audio Upload or Live Record */}
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-white">1. Upload or Record Your Voice Sample</h2>
              <span className="text-[11px] text-slate-400">MP3, WAV, M4A, WebM (≤ 15 MB)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[56px] px-4 rounded-2xl bg-slate-950 hover:bg-slate-800 border-2 border-dashed border-amber-400/50 text-white font-bold text-xs flex items-center justify-center space-x-2 cursor-pointer"
              >
                <Upload className="w-4 h-4 text-amber-400" />
                <span>Upload Audio File</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*,.mp3,.wav,.m4a,.webm,.ogg"
                onChange={handleFileUpload}
                className="hidden"
              />

              {!isRecording ? (
                <button
                  onClick={handleStartRecording}
                  className="min-h-[56px] px-4 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <Mic className="w-4 h-4" />
                  <span>Record Live (en-AU)</span>
                </button>
              ) : (
                <button
                  onClick={handleStopRecording}
                  className="min-h-[56px] px-4 rounded-2xl bg-rose-500 hover:bg-rose-400 text-white font-extrabold text-xs flex items-center justify-center space-x-2 cursor-pointer animate-pulse"
                >
                  <Square className="w-4 h-4 fill-white" />
                  <span>Stop Recording ({recordSecs}s)</span>
                </button>
              )}
            </div>

            {audioFile ? (
              <div className={`p-4 rounded-2xl space-y-2.5 ${subtleCardClass}`}>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center space-x-2 min-w-0">
                    <Volume2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span className="text-xs font-bold text-white truncate">{audioFile.name}</span>
                  </div>
                  <button
                    onClick={handleClearAudio}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 cursor-pointer"
                    title="Remove audio"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <audio controls src={audioFile.url} className="w-full h-10" />
                {activeLlm.provider.supportsNativeAudio ? (
                  <p className="text-[11px] text-emerald-300 font-semibold">
                    ✓ {activeLlm.provider.name} will listen directly to this audio file to audit your pronunciation and mouth mechanics.
                  </p>
                ) : (
                  <p className="text-[11px] text-amber-300 font-semibold">
                    Tip: {activeLlm.provider.name} analyzes text transcripts. Switch to Google Gemini for direct audio listening, or include your spoken transcript on the right.
                  </p>
                )}
              </div>
            ) : (
              <div className={`p-5 rounded-2xl text-center text-xs text-slate-400 border-dashed ${subtleCardClass}`}>
                Upload a 30–120 second speaking clip or hit <strong>Record Live</strong> while reading the Australian Diagnostic Passage.
              </div>
            )}

            {/* Clinical Focus Dropdown */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 block">Clinical Review Focus</label>
              <select
                value={focusArea}
                onChange={(e) => setFocusArea(e.target.value)}
                className="w-full min-h-[48px] px-3.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs font-bold"
              >
                {FOCUS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Right: Intended Script & Spoken Transcript */}
          <div className="lg:col-span-6 space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-extrabold text-white">
                  2. Intended Script / Reference Text (Optional)
                </label>
                <button
                  onClick={() => setIntendedText(AU_DIAGNOSTIC_PASSAGE)}
                  className="text-[11px] font-bold text-amber-400 hover:underline flex items-center space-x-1 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Load AU Diagnostic Passage</span>
                </button>
              </div>
              <textarea
                value={intendedText}
                onChange={(e) => setIntendedText(e.target.value)}
                rows={4}
                placeholder="Optional: Paste the script you read aloud (or click 'Load AU Diagnostic Passage') so the Speech Pathologist can compare intended vs. actual pronunciation..."
                className="w-full p-3.5 rounded-2xl bg-slate-950 border border-slate-700 text-white text-xs leading-relaxed"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-extrabold text-white block">
                3. Spoken Transcript / Notes (Auto-captured when recording live)
              </label>
              <textarea
                value={spokenTranscript}
                onChange={(e) => setSpokenTranscript(e.target.value)}
                rows={3}
                placeholder="Auto-fills during live recording, or paste your transcript if using Claude, Grok, DeepSeek, Qwen, Kimi, or GLM..."
                className="w-full p-3.5 rounded-2xl bg-slate-950 border border-slate-700 text-white text-xs leading-relaxed"
              />
            </div>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-500/50 text-xs text-rose-200 flex items-start space-x-2.5">
            <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Generate CTA */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-800">
          <p className="text-xs text-slate-400">
            Produces a full <strong>3-Page Clinical Articulation Workbook</strong>: Word Audit Table, Exact Mouth/Tongue/Lip/Jaw Choreography, and a 7-Day Corrective Plan.
          </p>
          <button
            onClick={handleRunReview}
            disabled={isAnalyzing}
            className="min-h-[56px] px-6 rounded-2xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 font-extrabold text-sm flex items-center justify-center space-x-2 cursor-pointer flex-shrink-0 shadow-lg shadow-amber-400/20"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Generating 3-Page Clinical Review...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                <span>Generate 3-Page Speech Pathologist Review</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* GENERATED 2–3 PAGE CLINICAL ARTICULATION WORKBOOK                     */}
      {/* ===================================================================== */}
      {report && (
        <section className={`rounded-3xl p-6 sm:p-8 space-y-5 ${cardClass}`}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
            <div>
              <div className="flex items-center space-x-2 text-xs font-black uppercase tracking-wider text-amber-400">
                <FileText className="w-4 h-4" />
                <span>Australian Speech Pathologist Workbook</span>
                {report.usedNativeAudio && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[10px]">
                    Direct Audio Analyzed ✓
                  </span>
                )}
              </div>
              <h2 className="text-xl font-extrabold text-white font-display mt-1">
                Personalized Articulation &amp; Mouth-Mechanics Report
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Reviewed via {report.providerName} ({report.model}) • {new Date(report.createdAt).toLocaleString()} • Sample: {report.audioName}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 no-print">
              <button
                onClick={handleDownloadReport}
                className="min-h-[48px] px-4 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold flex items-center space-x-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4 text-amber-400" />
                <span>Export (.md)</span>
              </button>
              <button
                onClick={() => window.print()}
                className="min-h-[48px] px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold flex items-center space-x-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print / Save 3-Page PDF</span>
              </button>
            </div>
          </div>

          {/* Page Filter Tabs */}
          <div className="flex flex-wrap gap-2 no-print">
            {[
              { id: 'all', label: 'Full 3-Page Report' },
              { id: 'page1', label: 'Page 1: Word Audit' },
              { id: 'page2', label: 'Page 2: Mouth Mechanics' },
              { id: 'page3', label: 'Page 3: 7-Day Plan' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActivePageFilter(tab.id)}
                className={`min-h-[44px] px-4 rounded-xl text-xs font-bold border-2 cursor-pointer transition-all ${
                  activePageFilter === tab.id
                    ? 'bg-amber-400 text-slate-950 border-amber-300'
                    : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-600'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Rendered Clinical Workbook */}
          <div className={`p-6 sm:p-8 rounded-2xl ${subtleCardClass}`}>
            <ClinicalMarkdownView markdown={getFilteredMarkdown()} fontScale={fontScale} />
          </div>

          <div className="text-[11px] text-slate-400 flex items-center space-x-2 pt-2">
            <CheckCircle2 className="w-4 h-4 text-amber-400 flex-shrink-0" />
            <span>
              Educational Coaching Notice: This AI-assisted Australian English articulation review supports adult clarity and executive speaking practice and does not replace an in-person clinical diagnosis by a registered Speech Pathology Australia (SPA) clinician.
            </span>
          </div>
        </section>
      )}
    </div>
  );
}
