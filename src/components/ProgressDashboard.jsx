import React, { useState, useRef } from 'react';
import { 
  CheckCircle, 
  Circle, 
  Award, 
  Flame, 
  Calendar, 
  Download, 
  Upload,
  ArrowRight, 
  Clock, 
  Check, 
  Sparkles,
  Printer,
  ShieldCheck
} from 'lucide-react';
import { CURRICULUM, WEEKS_META } from '../data/curriculum';
import {
  getUserProfile,
  saveUserProfile,
  exportAllProgressJson,
  importAllProgressJson,
  getPracticeStreak,
  getVocalFoundationsProgress,
  getMasteredWords,
  getMasteredTwisters,
  getSpeechProfileRatings,
  getDailyTaskProgress
} from '../utils/storage';
import { getMilestoneForDay } from '../utils/dailyJourneyPlan';
import BaselineAudioComparison from './BaselineAudioComparison';
import confetti from 'canvas-confetti';

export default function ProgressDashboard({ 
  completedDays, 
  onSelectDay, 
  totalMinutes,
  selectedDeviceId = '',
  userScope = 'guest',
  curriculum = CURRICULUM,
  weeksMeta = WEEKS_META,
  activeTrack = 'executive',
  onSwitchTrack,
  personalPlan = null,
  onRetakeOnboarding
}) {
  const [profile, setProfile] = useState(getUserProfile());
  const [showCertificate, setShowCertificate] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [backupNotice, setBackupNotice] = useState('');
  const fileInputRef = useRef(null);

  const completedCount = completedDays.length;
  const progressPercent = Math.min(100, Math.round((completedCount / 28) * 100));
  const certificateUnlocked = completedCount >= 24;
  const streak = getPracticeStreak();
  const foundationsDone = getVocalFoundationsProgress().completedIds.length;
  const wordsMastered = getMasteredWords().length;
  const twistersMastered = getMasteredTwisters().length;
  const profileRated = Object.keys(getSpeechProfileRatings()).length;

  const handleDownloadPlaybook = () => {
    let content = `# EXECUTIVE VOICE: 28-DAY ARTICULATION PLAYBOOK\n`;
    content += `Candidate: ${profile.name}\nTarget Role: ${profile.targetRole}\nGenerated: ${new Date().toLocaleDateString()}\n\n`;
    content += `---\n\n`;
    content += `## CORE PREMISE\n"Resume and certificates get you in the room. Your voice and articulation get you the job."\n`;
    content += `Daily Routine: 9 Minutes a Day (2m Thought Structuring, 4m Live Vocalization, 3m Gravitas Audit)\n\n`;
    content += `---\n\n`;

    curriculum.forEach((day) => {
      content += `### Day ${day.day}: ${day.title} (${day.category || ''})\n`;
      if (day.tagline) content += `**Tagline:** "${day.tagline}"\n`;
      if (day.objective) content += `**Standard:** ${day.objective}\n`;
      if (day.coreInsight) content += `**Insight:** ${day.coreInsight}\n`;
      const fwName = typeof day.framework === 'string' ? day.framework : day.framework?.name;
      if (fwName) content += `**Framework:** ${fwName}\n`;
      const fwSteps = Array.isArray(day.steps) ? day.steps : day.framework?.steps || [];
      fwSteps.forEach((s) => {
        content += typeof s === 'string' ? `- ${s}\n` : `- ${s.name}: ${s.desc}\n`;
      });
      if (day.managerVsLeader) {
        content += `\n**❌ Manager Answer:** "${day.managerVsLeader.manager}"\n`;
        content += `**✅ Executive Leader Anchor:** "${day.managerVsLeader.leader}"\n\n`;
      }
      content += `---\n\n`;
    });

    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ExecutiveVoice_28Day_Playbook_${profile.name.replace(/\s+/g, '_')}.md`;
    a.click();
    URL.revokeObjectURL(url);

    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  const handleTriggerCertificate = () => {
    setShowCertificate(true);
    confetti({
      particleCount: 100,
      spread: 80,
      origin: { y: 0.5 }
    });
  };

  const handleExportJsonBackup = () => {
    const json = exportAllProgressJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ExecutiveVoice_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupNotice('Backup exported! Keep this JSON file to restore your progress on any browser.');
    setTimeout(() => setBackupNotice(''), 4500);
  };

  const handleImportJsonBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = importAllProgressJson(String(reader.result || ''));
      if (res.ok) {
        setBackupNotice(`Restored ${res.restoredKeys} progress records. Reloading to apply...`);
        setTimeout(() => window.location.reload(), 1000);
      } else {
        setBackupNotice(res.error || 'Import failed.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handlePrintProgress = () => {
    window.print();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      
      {/* Top Banner / Hero */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/40 border border-slate-800 rounded-2xl p-6 sm:p-8 backdrop-blur-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-amber-400">
              <Calendar className="w-4 h-4" />
              <span>28-Day Executive Articulation Roadmap</span>
            </div>
            <h1 className="text-3xl font-extrabold text-white font-display">
              Your 28-Day Leadership Transformation
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              "If you want to just look busy, read books. But to take leadership jobs as VP or Director, train your speaking skills."
            </p>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <button
              onClick={handleDownloadPlaybook}
              className="flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
            >
              {downloadSuccess ? <Check className="w-4 h-4 text-emerald-400" /> : <Download className="w-4 h-4 text-amber-400" />}
              <span>{downloadSuccess ? 'Downloaded!' : 'Export Playbook (.md)'}</span>
            </button>

            <button
              onClick={handleTriggerCertificate}
              disabled={!certificateUnlocked}
              title={certificateUnlocked ? 'View & Print Graduation Certificate' : 'Complete at least 24 of 28 days to unlock your Graduation Certificate'}
              className={`flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                certificateUnlocked
                  ? 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 shadow-lg shadow-amber-500/20 hover:scale-102 cursor-pointer'
                  : 'bg-slate-800/80 text-slate-400 border border-slate-700 cursor-not-allowed'
              }`}
            >
              <Award className="w-4 h-4" />
              <span>{certificateUnlocked ? 'Executive Certificate' : `Certificate (${completedCount}/24 Days)`}</span>
            </button>
          </div>
        </div>

        {/* Overall Progress Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-slate-800">
          <div className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800">
            <span className="text-xs text-slate-400 block mb-1">Days Completed</span>
            <span className="text-2xl font-black font-mono text-amber-400">
              {completedCount} <span className="text-sm font-normal text-slate-500">/ 28</span>
            </span>
          </div>

          <div className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800">
            <span className="text-xs text-slate-400 block mb-1">Total Time Invested</span>
            <span className="text-2xl font-black font-mono text-emerald-400">
              {totalMinutes} <span className="text-sm font-normal text-slate-500">mins</span>
            </span>
          </div>

          <div className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800">
            <span className="text-xs text-slate-400 block mb-1">Curriculum Completion</span>
            <span className="text-2xl font-black font-mono text-white">
              {progressPercent}%
            </span>
          </div>

          <div className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800">
            <span className="text-xs text-slate-400 block mb-1">Daily Streak</span>
            <span className="text-2xl font-black font-mono text-amber-300 flex items-center gap-1.5">
              <Flame className="w-5 h-5 text-amber-400" />
              {streak.count} <span className="text-sm font-normal text-slate-500">days</span>
            </span>
          </div>
        </div>

        {/* Unified Cross-Lab Mastery Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-4">
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">5 Vocal Foundations</span>
            <span className="text-sm font-black text-white">{foundationsDone} / 5</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Executive Lexicon</span>
            <span className="text-sm font-black text-white">{wordsMastered} / 18</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Tongue Twisters</span>
            <span className="text-sm font-black text-white">{twistersMastered} / 29</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Speech Profile</span>
            <span className="text-sm font-black text-white">{profileRated} / 24</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between gap-2">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Daily Pacing</span>
              <span className="text-sm font-black text-amber-300">{personalPlan?.dailyMinutes || 9} min/day</span>
            </div>
            {onRetakeOnboarding && (
              <button
                onClick={onRetakeOnboarding}
                className="text-[10px] font-bold text-amber-400 hover:underline cursor-pointer"
              >
                Edit
              </button>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-800 h-2 rounded-full mt-4 overflow-hidden">
          <div 
            className="bg-gradient-to-r from-amber-500 via-amber-400 to-emerald-400 h-full transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Local-First Backup Portability & Print Strip */}
        <div className="mt-5 pt-4 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
          <div className="flex items-center space-x-2 text-xs text-slate-400">
            <ShieldCheck className="w-4 h-4 text-amber-400 flex-shrink-0" />
            <span>Your progress stays 100% private on-device. Back up or print anytime:</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleExportJsonBackup}
              className="min-h-[44px] px-3.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold flex items-center space-x-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-amber-400" />
              <span>Export Backup (.json)</span>
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[44px] px-3.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold flex items-center space-x-1.5 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-amber-400" />
              <span>Import Backup</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportJsonBackup}
              className="hidden"
            />
            <button
              onClick={handlePrintProgress}
              className="min-h-[44px] px-3.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-bold flex items-center space-x-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-amber-400" />
              <span>Print Summary</span>
            </button>
          </div>
        </div>

        {backupNotice && (
          <div className="mt-3 p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-xs font-semibold text-emerald-300 no-print">
            {backupNotice}
          </div>
        )}
      </div>

      {/* Before/After Baseline Audio Comparison Studio */}
      <BaselineAudioComparison selectedDeviceId={selectedDeviceId} userScope={userScope} />

      {/* Dual-Track Switcher Bar */}
      {onSwitchTrack && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
          <div>
            <div className="text-[10px] font-black uppercase tracking-wider text-amber-400">
              Active 28-Day Curriculum Track
            </div>
            <div className="text-sm font-extrabold text-white mt-0.5">
              {activeTrack === 'career_mastery'
                ? 'Career Articulation Mastery (4 Pillars • 28 Days)'
                : 'Executive VP / CISO Technical Leadership (28 Days)'}
            </div>
          </div>
          <div className="inline-flex rounded-2xl p-1 bg-slate-950 border border-slate-800 self-start sm:self-auto">
            <button
              onClick={() => onSwitchTrack('executive')}
              className={`min-h-[44px] px-4 rounded-xl text-xs font-extrabold cursor-pointer transition-all ${
                activeTrack === 'executive'
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Executive VP / CISO
            </button>
            <button
              onClick={() => onSwitchTrack('career_mastery')}
              className={`min-h-[44px] px-4 rounded-xl text-xs font-extrabold cursor-pointer transition-all ${
                activeTrack === 'career_mastery'
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Career Mastery (28d)
            </button>
          </div>
        </div>
      )}

      {/* 4 Weekly Breakdown Blocks */}
      <div className="space-y-6">
        {weeksMeta.map((w) => {
          const weekDays = curriculum.filter((d) => d.week === w.week);
          const weekCompleted = weekDays.filter((d) => completedDays.includes(d.day)).length;

          return (
            <div key={w.week} className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6">
              
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-4 mb-4 border-b border-slate-800">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                      {w.daysRange}
                    </span>
                    <span className="text-xs text-slate-500">•</span>
                    <span className="text-xs font-semibold text-slate-300">
                      {w.theme}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white font-display">
                    {w.title}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {w.subtitle}
                  </p>
                </div>

                <div className="text-xs font-medium text-slate-300 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
                  {weekCompleted} / 7 Days Mastered
                </div>
              </div>

              {/* Day Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-3">
                {weekDays.map((day) => {
                  const isDone = completedDays.includes(day.day);
                  const taskProg = getDailyTaskProgress(activeTrack, day.day);
                  const taskCount = taskProg.completedTasks.length;
                  const milestone = getMilestoneForDay(day.day, activeTrack);

                  return (
                    <div
                      key={day.day}
                      onClick={() => onSelectDay(day.day)}
                      className={`cursor-pointer p-4 rounded-xl border text-left transition-all hover:scale-102 flex flex-col justify-between ${
                        isDone
                          ? 'bg-slate-950 border-emerald-500/40 hover:border-emerald-400 shadow-sm'
                          : taskCount > 0
                          ? 'bg-slate-950/80 border-amber-400/50 hover:border-amber-300'
                          : 'bg-slate-950/70 border-slate-800 hover:border-amber-400/60'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-mono font-bold text-amber-400 flex items-center gap-1">
                            <span>Day {day.day}</span>
                            {milestone && <span title={milestone.badge} className="text-amber-300">★</span>}
                          </span>
                          {isDone ? (
                            <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                          ) : (
                            <Circle className="w-4 h-4 text-slate-700 flex-shrink-0" />
                          )}
                        </div>
                        <h4 className="text-xs font-semibold text-slate-200 line-clamp-2 leading-snug mb-1">
                          {day.title}
                        </h4>
                      </div>

                      <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400">
                        <span>{isDone ? 'Complete ✓' : taskCount > 0 ? `${taskCount} tasks done` : day.category}</span>
                        <ArrowRight className="w-3 h-3 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
          );
        })}
      </div>

      {/* Graduation Certificate Modal */}
      {showCertificate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
          <div className="bg-slate-900 border-2 border-amber-400/50 rounded-2xl max-w-2xl w-full p-8 shadow-2xl relative text-center">
            
            <button
              onClick={() => setShowCertificate(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-2"
            >
              ✕
            </button>

            <div className="p-8 border border-amber-400/30 rounded-xl bg-gradient-to-b from-amber-500/5 to-transparent relative">
              
              <div className="w-16 h-16 rounded-full bg-amber-400/10 border border-amber-400/30 flex items-center justify-center mx-auto mb-4">
                <Award className="w-8 h-8 text-amber-400" />
              </div>

              <span className="text-xs font-bold tracking-widest uppercase text-amber-400 block mb-2 font-display">
                Executive Articulation Certification
              </span>

              <h2 className="text-3xl font-black text-white font-display mb-2">
                Certificate of Leadership Readiness
              </h2>
              
              <p className="text-xs text-slate-400 mb-6">
                Verified Mastery: 28 Days • 252 Minutes of Diaphragmatic & Strategic Training
              </p>

              <div className="space-y-4 max-w-md mx-auto mb-6">
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Candidate Name:</label>
                  <input
                    type="text"
                    value={profile.name}
                    onChange={(e) => {
                      const updated = { ...profile, name: e.target.value };
                      setProfile(updated);
                      saveUserProfile(updated);
                    }}
                    className="w-full text-center bg-slate-950 border border-slate-700 rounded-lg p-2 text-base font-bold text-amber-300"
                  />
                </div>

                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Target Leadership Seat:</label>
                  <input
                    type="text"
                    value={profile.targetRole}
                    onChange={(e) => {
                      const updated = { ...profile, targetRole: e.target.value };
                      setProfile(updated);
                      saveUserProfile(updated);
                    }}
                    className="w-full text-center bg-slate-950 border border-slate-700 rounded-lg p-2 text-sm text-slate-200"
                  />
                </div>
              </div>

              <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800 text-xs text-slate-300 leading-relaxed mb-6 italic">
                "Having systematically mastered the 90-Second Executive Anchor, PREP, SCQA, BLUF brevity, 
                and non-defensive boardroom gravitas, the candidate is hereby accredited with high-altitude executive articulation."
              </div>

              <div className="flex items-center justify-between text-xs text-slate-400 border-t border-slate-800 pt-4">
                <span>Date: {new Date().toLocaleDateString()}</span>
                <span className="text-amber-400 font-semibold">Accreditation: ExecutiveVoice Lab</span>
              </div>

            </div>

            <div className="mt-6 flex justify-center space-x-3">
              <button
                onClick={() => window.print()}
                className="flex items-center space-x-2 px-6 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs hover:bg-amber-300 transition-colors shadow-lg shadow-amber-400/20"
              >
                <Printer className="w-4 h-4" />
                <span>Print Certificate</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
