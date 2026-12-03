import React, { useState } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Sparkles,
  Award,
  Check
} from 'lucide-react';
import {
  ONBOARDING_QUESTIONS,
  LIKERT_OPTIONS,
  CALIBRATION_REFLECTIONS,
  computePersonalizedPlan
} from '../data/onboardingQuestions';
import { savePersonalPlan, markOnboardingSeen } from '../utils/storage';

const STAGES = ['Profile', 'Challenges', 'Goals', 'Personalize'];

export default function OnboardingWizard({ isOpen, onClose, onPlanCompleted }) {
  const [stepIdx, setStepIdx] = useState(0); // 0..ONBOARDING_QUESTIONS.length-1, then calibration
  const [answers, setAnswers] = useState({});
  const [calibrationIdx, setCalibrationIdx] = useState(0);
  const [reflections, setReflections] = useState({});

  if (!isOpen) return null;

  const isCalibrationPhase = stepIdx >= ONBOARDING_QUESTIONS.length;
  const currentQ = !isCalibrationPhase ? ONBOARDING_QUESTIONS[stepIdx] : null;
  const currentStage = isCalibrationPhase ? 'Personalize' : currentQ.stage;
  const currentStageIndex = STAGES.indexOf(currentStage);

  const handleSkip = () => {
    markOnboardingSeen();
    onClose();
  };

  const handleSingleSelect = (qId, optId) => {
    setAnswers((prev) => ({ ...prev, [qId]: optId }));
    setStepIdx((prev) => prev + 1);
  };

  const handleLikertSelect = (qId, val) => {
    setAnswers((prev) => ({ ...prev, [qId]: val }));
    setStepIdx((prev) => prev + 1);
  };

  const handleMultiToggle = (qId, optId) => {
    setAnswers((prev) => {
      const current = Array.isArray(prev[qId]) ? prev[qId] : [];
      const next = current.includes(optId)
        ? current.filter((x) => x !== optId)
        : [...current, optId];
      return { ...prev, [qId]: next };
    });
  };

  const handleReflectionAnswer = (yesNo) => {
    const refQ = CALIBRATION_REFLECTIONS[calibrationIdx];
    const nextReflections = { ...reflections, [refQ.id]: yesNo };
    setReflections(nextReflections);

    if (calibrationIdx < CALIBRATION_REFLECTIONS.length - 1) {
      setCalibrationIdx((prev) => prev + 1);
    } else {
      const plan = computePersonalizedPlan(answers, nextReflections);
      savePersonalPlan(plan);
      if (onPlanCompleted) onPlanCompleted(plan);
      // Reset local wizard state for future retakes
      setStepIdx(0);
      setCalibrationIdx(0);
      onClose();
    }
  };

  const handleBack = () => {
    if (isCalibrationPhase) {
      if (calibrationIdx > 0) {
        setCalibrationIdx((prev) => prev - 1);
      } else {
        setStepIdx(ONBOARDING_QUESTIONS.length - 1);
      }
    } else if (stepIdx > 0) {
      setStepIdx((prev) => prev - 1);
    }
  };

  const multiSelectionCount =
    currentQ && currentQ.type === 'multi' && Array.isArray(answers[currentQ.id])
      ? answers[currentQ.id].length
      : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <div className="bg-slate-900 border-2 border-slate-700 rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative my-8 space-y-6">
        {/* Top Bar: Back + Stage Title + Skip/Close */}
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={handleBack}
            disabled={stepIdx === 0 && !isCalibrationPhase}
            className="min-h-[44px] px-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-300 disabled:opacity-30 text-xs font-bold flex items-center space-x-1 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <div className="text-center">
            <span className="text-[11px] font-black uppercase tracking-wider text-amber-400">
              {currentStage} •{' '}
              {isCalibrationPhase
                ? `Final Check ${calibrationIdx + 1}/${CALIBRATION_REFLECTIONS.length}`
                : `Question ${stepIdx + 1} of ${ONBOARDING_QUESTIONS.length}`}
            </span>
          </div>

          <button
            onClick={handleSkip}
            className="min-h-[44px] px-3 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 text-xs font-bold flex items-center space-x-1 cursor-pointer"
          >
            <span>Skip</span>
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 4-Stage Stepper Progress Bar */}
        <div className="grid grid-cols-4 gap-2">
          {STAGES.map((stageName, idx) => (
            <div key={stageName} className="space-y-1">
              <div
                className={`h-2 rounded-full transition-all ${
                  idx < currentStageIndex
                    ? 'bg-emerald-400'
                    : idx === currentStageIndex
                    ? 'bg-amber-400'
                    : 'bg-slate-800'
                }`}
              />
              <div className="text-[10px] font-bold text-center text-slate-400 truncate">
                {stageName}
              </div>
            </div>
          ))}
        </div>

        {/* ================================================================= */}
        {/* STAGE 1–3: DIAGNOSTIC QUESTIONS                                   */}
        {/* ================================================================= */}
        {!isCalibrationPhase && currentQ && (
          <div className="space-y-5">
            <div className="text-center space-y-1.5">
              <h2 className="text-xl sm:text-2xl font-extrabold text-white font-display leading-snug">
                {currentQ.question}
              </h2>
              {currentQ.subtitle && (
                <p className="text-xs text-slate-400 max-w-lg mx-auto">{currentQ.subtitle}</p>
              )}
            </div>

            {/* Single Select */}
            {currentQ.type === 'single' && (
              <div className="space-y-2.5">
                {currentQ.options.map((opt) => {
                  const selected = answers[currentQ.id] === opt.id;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => handleSingleSelect(currentQ.id, opt.id)}
                      className={`w-full min-h-[56px] px-5 py-3.5 rounded-2xl border-2 text-left font-bold text-sm flex items-center justify-between cursor-pointer transition-all ${
                        selected
                          ? 'bg-amber-400 text-slate-950 border-amber-300'
                          : 'bg-slate-950/75 text-white border-slate-800 hover:border-amber-400/60'
                      }`}
                    >
                      <span className="flex items-center space-x-3">
                        <span className="text-lg">{opt.emoji}</span>
                        <span>{opt.label}</span>
                      </span>
                      <ChevronRight className={`w-4 h-4 ${selected ? 'text-slate-950' : 'text-slate-500'}`} />
                    </button>
                  );
                })}
              </div>
            )}

            {/* Multi Select */}
            {currentQ.type === 'multi' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {currentQ.options.map((opt) => {
                    const selected = Array.isArray(answers[currentQ.id]) && answers[currentQ.id].includes(opt.id);
                    return (
                      <button
                        key={opt.id}
                        onClick={() => handleMultiToggle(currentQ.id, opt.id)}
                        className={`min-h-[56px] px-4 py-3 rounded-2xl border-2 text-left font-bold text-xs sm:text-sm flex items-center justify-between cursor-pointer transition-all ${
                          selected
                            ? 'bg-amber-400/15 text-white border-amber-400'
                            : 'bg-slate-950/75 text-slate-200 border-slate-800 hover:border-slate-600'
                        }`}
                      >
                        <span className="flex items-center space-x-2.5">
                          <span className="text-base">{opt.emoji}</span>
                          <span>{opt.label}</span>
                        </span>
                        <span
                          className={`w-5 h-5 rounded-md border flex items-center justify-center flex-shrink-0 ${
                            selected ? 'bg-amber-400 border-amber-400 text-slate-950' : 'border-slate-600'
                          }`}
                        >
                          {selected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <button
                  onClick={() => setStepIdx((prev) => prev + 1)}
                  disabled={multiSelectionCount === 0}
                  className="w-full min-h-[56px] rounded-2xl bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 font-extrabold text-sm flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <span>Continue ({multiSelectionCount} selected)</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Likert 5-Point Challenge Rating */}
            {currentQ.type === 'likert' && (
              <div className="space-y-2.5">
                {LIKERT_OPTIONS.map((opt) => {
                  const selected = answers[currentQ.id] === opt.value;
                  return (
                    <button
                      key={opt.value}
                      onClick={() => handleLikertSelect(currentQ.id, opt.value)}
                      className={`w-full min-h-[56px] px-5 py-3.5 rounded-2xl border-2 text-left font-bold text-sm flex items-center justify-between cursor-pointer transition-all ${
                        selected
                          ? 'bg-amber-400 text-slate-950 border-amber-300'
                          : 'bg-slate-950/75 text-white border-slate-800 hover:border-amber-400/60'
                      }`}
                    >
                      <span className="flex items-center space-x-3">
                        <span>{opt.icon}</span>
                        <span>{opt.label}</span>
                      </span>
                      <ChevronRight className={`w-4 h-4 ${selected ? 'text-slate-950' : 'text-slate-500'}`} />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ================================================================= */}
        {/* STAGE 4: ANIMATED PLAN CALIBRATION WITH 4 QUICK YES/NO PROMPTS    */}
        {/* ================================================================= */}
        {isCalibrationPhase && (
          <div className="space-y-6">
            <div className="text-center space-y-1.5">
              <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-amber-400/15 text-amber-300 border border-amber-400/30 text-[11px] font-black uppercase">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Building Your Personal 28-Day Articulation Plan</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-white font-display">
                Calibrating Your Coaching Milestones...
              </h2>
            </div>

            {/* 4 Progress Rows */}
            <div className="space-y-2.5">
              {CALIBRATION_REFLECTIONS.map((item, idx) => {
                const done = idx < calibrationIdx;
                const active = idx === calibrationIdx;
                return (
                  <div
                    key={item.id}
                    className={`p-3.5 rounded-2xl border flex items-center justify-between ${
                      done
                        ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
                        : active
                        ? 'bg-amber-400/10 border-amber-400/50 text-white'
                        : 'bg-slate-950/60 border-slate-800 text-slate-500'
                    }`}
                  >
                    <span className="text-xs font-bold">{item.label}</span>
                    {done ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : active ? (
                      <span className="text-[11px] font-mono font-bold text-amber-400">In Progress...</span>
                    ) : (
                      <span className="text-[11px] font-mono">Waiting</span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Current Quick Yes/No Reflection Card */}
            <div className="p-5 sm:p-6 rounded-2xl bg-slate-950/80 border-2 border-amber-400/40 text-center space-y-4">
              <div className="text-[10px] font-black uppercase tracking-wider text-amber-400">
                To improve recommendations, specify:
              </div>
              <h3 className="text-lg font-extrabold text-white">
                {CALIBRATION_REFLECTIONS[calibrationIdx].question}
              </h3>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  onClick={() => handleReflectionAnswer(false)}
                  className="min-h-[56px] rounded-2xl bg-slate-900 hover:bg-slate-800 border-2 border-slate-700 text-white font-extrabold text-sm cursor-pointer"
                >
                  No
                </button>
                <button
                  onClick={() => handleReflectionAnswer(true)}
                  className="min-h-[56px] rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm cursor-pointer flex items-center justify-center space-x-1.5"
                >
                  <Award className="w-4 h-4" />
                  <span>Yes</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
