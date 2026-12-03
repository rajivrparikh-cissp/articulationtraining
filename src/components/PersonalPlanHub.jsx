import React from 'react';
import {
  Compass,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Calendar,
  RefreshCw,
  Target,
  Award,
  Layers
} from 'lucide-react';
import {
  FOUR_TRAINING_PILLARS,
  BEFORE_AFTER_GOALS,
  computePersonalizedPlan
} from '../data/onboardingQuestions';

export default function PersonalPlanHub({
  personalPlan,
  activeTrack,
  onSwitchTrack,
  onRetakeOnboarding,
  onNavigateTab,
  highContrast = false,
  fontScale = 1.0
}) {
  const plan = personalPlan || computePersonalizedPlan({}, {});
  const isDefaultPreview = !personalPlan;

  const cardClass = highContrast
    ? 'bg-black border-2 border-white text-white'
    : 'bg-slate-900/80 border border-slate-800 text-slate-100';

  const subtleCardClass = highContrast
    ? 'bg-black border border-slate-600 text-white'
    : 'bg-slate-950/70 border border-slate-800 text-slate-200';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Hero Readiness Summary Banner */}
      <section className={`rounded-3xl p-6 sm:p-8 ${cardClass}`}>
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-2">
            <span className="editorial-gold-pill inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
              <Compass className="w-3.5 h-3.5" />
              <span>Your Personalized 28-Day Articulation Blueprint</span>
            </span>
            <h1
              className="text-2xl sm:text-3xl font-extrabold text-white font-display tracking-tight"
              style={{ fontSize: `${1.75 * fontScale}rem` }}
            >
              {isDefaultPreview
                ? 'Take Your 90-Second Diagnostic to Personalize Your Plan'
                : `Your Articulation Readiness Profile: ${plan.readinessLabel}`}
            </h1>
            <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
              {isDefaultPreview
                ? 'Answer 15 diagnostic questions across Profile, Challenges, and Goals to generate your custom Readiness Score, 7/14/21/28-day milestone calendar, and priority modules.'
                : `Anchored to your goal of “${plan.primaryGoalLabel}” at ${plan.dailyMinutes} minutes/day. Stop losing your best ideas between your brain and your mouth.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 flex-shrink-0">
            <button
              onClick={onRetakeOnboarding}
              className="min-h-[56px] px-5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs flex items-center space-x-2 cursor-pointer shadow-lg shadow-amber-400/20"
            >
              <RefreshCw className="w-4 h-4" />
              <span>{isDefaultPreview ? 'Start Onboarding Quiz' : 'Retake Assessment'}</span>
            </button>
          </div>
        </div>

        {/* Readiness Meter + Now vs. Your Goal */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-6 pt-6 border-t border-slate-800">
          {/* Readiness Score Card */}
          <div className={`lg:col-span-5 p-5 rounded-2xl space-y-4 ${subtleCardClass}`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-amber-400">
                Readiness Score
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 text-xs font-black">
                {plan.readinessLabel} ({plan.readinessScore}/100)
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="h-3 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-400"
                  style={{ width: `${plan.readinessScore}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] font-bold text-slate-400">
                <span>Low</span>
                <span>Normal</span>
                <span>Moderate</span>
                <span>High</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1">
              <div className="p-2.5 rounded-xl bg-slate-900/70 border border-slate-800 text-center">
                <div className="text-[10px] text-slate-400 font-bold">Motivation</div>
                <div className="text-xs font-extrabold text-white mt-0.5">{plan.motivation}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/70 border border-slate-800 text-center">
                <div className="text-[10px] text-slate-400 font-bold">Potential</div>
                <div className="text-xs font-extrabold text-white mt-0.5">{plan.potential}</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/70 border border-slate-800 text-center">
                <div className="text-[10px] text-slate-400 font-bold">Style</div>
                <div className="text-xs font-extrabold text-white mt-0.5 truncate">{plan.personality}</div>
              </div>
            </div>
          </div>

          {/* Now vs. Your Goal Comparison */}
          <div className={`lg:col-span-7 p-5 rounded-2xl space-y-4 ${subtleCardClass}`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-amber-400">
                Now vs. Your 28-Day Goal
              </span>
              <span className="text-[11px] font-bold text-slate-400">
                {plan.dailyMinutes} min/day commitment
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-3">
                <div className="text-xs font-black uppercase text-slate-400">Now (Baseline)</div>
                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span className="text-slate-300">Confidence Level</span>
                    <span className="text-amber-300">{plan.nowConfidence}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full bg-amber-400" style={{ width: `${plan.nowConfidence}%` }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span className="text-slate-300">Articulation Clarity</span>
                    <span className="text-amber-300">{plan.nowArticulation}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full bg-amber-400" style={{ width: `${plan.nowArticulation}%` }} />
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/40 space-y-3">
                <div className="text-xs font-black uppercase text-emerald-300">Day 28 Target</div>
                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span className="text-white">Confidence Level</span>
                    <span className="text-emerald-300">{plan.goalConfidence}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full bg-emerald-400" style={{ width: `${plan.goalConfidence}%` }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span className="text-white">Articulation Clarity</span>
                    <span className="text-emerald-300">{plan.goalArticulation}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full bg-emerald-400" style={{ width: `${plan.goalArticulation}%` }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dual-Track 28-Day Curriculum Selector */}
      <section className={`rounded-3xl p-6 ${cardClass}`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-black uppercase tracking-wider text-amber-400 flex items-center space-x-1.5">
              <Layers className="w-3.5 h-3.5" />
              <span>Dual-Track 28-Day Curriculum</span>
            </span>
            <h2 className="text-lg font-extrabold text-white mt-0.5">
              Choose Your Active 28-Day Training Track
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Switch tracks anytime — both tracks launch directly inside your 9-Min Daily Sprint and 28-Day Roadmap.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 flex-shrink-0">
            <button
              onClick={() => onSwitchTrack('executive')}
              className={`min-h-[56px] px-4 py-2.5 rounded-2xl text-left border-2 cursor-pointer transition-all ${
                activeTrack === 'executive'
                  ? 'bg-amber-400 text-slate-950 border-amber-300'
                  : 'bg-slate-950 text-slate-200 border-slate-800 hover:border-slate-600'
              }`}
            >
              <div className="text-xs font-extrabold">Executive VP / CISO Track</div>
              <div className={`text-[10px] ${activeTrack === 'executive' ? 'text-slate-900' : 'text-slate-400'}`}>
                Boardroom, APRA CPS 230 &amp; Harness Eng.
              </div>
            </button>

            <button
              onClick={() => onSwitchTrack('career_mastery')}
              className={`min-h-[56px] px-4 py-2.5 rounded-2xl text-left border-2 cursor-pointer transition-all ${
                activeTrack === 'career_mastery'
                  ? 'bg-amber-400 text-slate-950 border-amber-300'
                  : 'bg-slate-950 text-slate-200 border-slate-800 hover:border-slate-600'
              }`}
            >
              <div className="text-xs font-extrabold">Career Articulation Mastery Track</div>
              <div className={`text-[10px] ${activeTrack === 'career_mastery' ? 'text-slate-900' : 'text-slate-400'}`}>
                4 Pillars • Meetings, Storytelling &amp; Listening
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* Dynamic 7 / 14 / 21 / 28-Day Milestone Timeline */}
      <section className={`rounded-3xl p-6 ${cardClass}`}>
        <h2 className="text-lg font-extrabold text-white mb-1 flex items-center space-x-2">
          <Calendar className="w-5 h-5 text-amber-400" />
          <span>Your 28-Day Transformation Milestones</span>
        </h2>
        <p className="text-xs text-slate-400 mb-4">
          Projected dates starting today if you complete your {plan.dailyMinutes}-minute daily practice.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {plan.milestones.map((m) => (
            <div key={m.week} className={`p-4 rounded-2xl space-y-1.5 ${subtleCardClass}`}>
              <span className="text-[11px] font-black uppercase tracking-wider text-amber-400">
                Week {m.week} • {m.dateLabel}
              </span>
              <h3 className="text-sm font-extrabold text-white leading-snug">{m.headline}</h3>
              <p className="text-xs text-emerald-300 font-semibold pt-1">{m.outcome}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Recommended Priority Modules Based on Diagnostic Answers */}
      <section className={`rounded-3xl p-6 ${cardClass}`}>
        <h2 className="text-lg font-extrabold text-white mb-1 flex items-center space-x-2">
          <Target className="w-5 h-5 text-amber-400" />
          <span>Recommended Priority Modules For You</span>
        </h2>
        <p className="text-xs text-slate-400 mb-4">
          Tailored from your onboarding diagnostic answers — start with these high-leverage studios.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {plan.recommendedModules.map((mod) => (
            <div key={mod.tab} className={`p-5 rounded-2xl flex flex-col justify-between space-y-4 ${subtleCardClass}`}>
              <div>
                <h3 className="text-sm font-extrabold text-white">{mod.title}</h3>
                <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{mod.reason}</p>
              </div>
              <button
                onClick={() => onNavigateTab(mod.tab)}
                className="min-h-[48px] px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs flex items-center justify-center space-x-1.5 cursor-pointer"
              >
                <span>Open Studio</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 4 Core Training Pillars ("What's Inside Your Plan") */}
      <section className={`rounded-3xl p-6 ${cardClass}`}>
        <h2 className="text-lg font-extrabold text-white mb-1 flex items-center space-x-2">
          <Award className="w-5 h-5 text-amber-400" />
          <span>4 Core Training Pillars Inside Your Plan</span>
        </h2>
        <p className="text-xs text-slate-400 mb-4">
          Click any pillar to launch its matching practice studio immediately.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {FOUR_TRAINING_PILLARS.map((pillar) => (
            <div key={pillar.id} className={`p-5 rounded-2xl flex flex-col justify-between space-y-4 ${subtleCardClass}`}>
              <div>
                <h3 className="text-base font-extrabold text-amber-300">{pillar.title}</h3>
                <p className="text-xs text-slate-400 mb-3">{pillar.subtitle}</p>
                <div className="space-y-1.5">
                  {pillar.lessons.map((lesson, i) => (
                    <div key={lesson} className="flex items-center space-x-2 text-xs text-slate-200 font-semibold">
                      <span className="w-5 h-5 rounded-full bg-amber-400/15 text-amber-300 text-[10px] font-black flex items-center justify-center flex-shrink-0">
                        {i + 1}
                      </span>
                      <span>{lesson}</span>
                    </div>
                  ))}
                </div>
              </div>
              <button
                onClick={() => onNavigateTab(pillar.targetTab)}
                className="min-h-[44px] px-4 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white font-bold text-xs flex items-center justify-center space-x-1.5 cursor-pointer"
              >
                <span>Train This Pillar</span>
                <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Before → After Transformation Matrix */}
      <section className={`rounded-3xl p-6 ${cardClass}`}>
        <h2 className="text-lg font-extrabold text-white mb-4 flex items-center space-x-2">
          <Sparkles className="w-5 h-5 text-amber-400" />
          <span>Before &amp; After Your 28-Day Articulation Sprint</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {BEFORE_AFTER_GOALS.map((row) => (
            <div
              key={row.before}
              className={`p-4 rounded-2xl flex items-center justify-between gap-3 ${subtleCardClass}`}
            >
              <span className="text-xs text-slate-400 line-through">{row.before}</span>
              <ArrowRight className="w-4 h-4 text-amber-400 flex-shrink-0" />
              <span className="text-xs font-extrabold text-emerald-300 text-right flex items-center space-x-1">
                <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
                <span>{row.after}</span>
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
