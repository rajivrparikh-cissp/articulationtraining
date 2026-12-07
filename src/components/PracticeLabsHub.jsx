import React, { useState, useEffect } from 'react';
import { Stethoscope, Music, Sparkles, BookOpen, Sliders } from 'lucide-react';
import SpeechPathologistStudio from './SpeechPathologistStudio';
import VocalFoundationsStudio from './VocalFoundationsStudio';
import TellMeAboutYourselfBuilder from './TellMeAboutYourselfBuilder';
import VocabularyStudio from './VocabularyStudio';
import VoiceStudio from './VoiceStudio';
import QuickPracticeHub from './QuickPracticeHub';

const LAB_TABS = [
  { id: 'pathologist', label: 'AU Speech Pathologist', icon: Stethoscope, badge: 'Native Audio' },
  { id: 'foundations', label: '5 Vocal Foundations', icon: Music, badge: 'Live Meters' },
  { id: 'builder', label: 'Tell Me About Yourself', icon: Sparkles, badge: '90s Pitch' },
  { id: 'vocabulary', label: 'Executive Lexicon & Quiz', icon: BookOpen, badge: '18+ Terms' },
  { id: 'analyzer', label: 'Articulation Sandbox', icon: Sliders, badge: 'Freeform' }
];

export default function PracticeLabsHub({
  initialLab = 'pathologist',
  currentDayNumber = 1,
  highContrast = false,
  fontScale = 1.0,
  selectedDeviceId = '',
  devices = [],
  onSelectDevice,
  onOpenMicSettings,
  activeProfile,
  onOpenProfileModal,
  onOpenLlmSettings,
  llmConfigVersion = 0
}) {
  const [activeLab, setActiveLab] = useState(initialLab || 'pathologist');

  useEffect(() => {
    if (initialLab && LAB_TABS.some((t) => t.id === initialLab)) {
      setActiveLab(initialLab);
    }
  }, [initialLab]);

  return (
    <div className="space-y-4">
      {/* Sub-navigation Hub Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div
          className={`p-3 rounded-2xl border ${
            highContrast ? 'bg-black border-white' : 'bg-slate-900/90 border-slate-800'
          }`}
        >
          <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 px-2 mb-2">
            On-Demand Practice Labs (Extra Coaching Outside Today’s 10-Task Journey)
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {LAB_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeLab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveLab(tab.id)}
                  className={`flex-shrink-0 min-h-[46px] px-3.5 rounded-xl text-xs font-extrabold flex items-center gap-2 border-2 transition-all cursor-pointer ${
                    isActive
                      ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-md'
                      : 'bg-slate-950/80 text-slate-200 border-slate-800 hover:border-slate-600'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-slate-950' : 'text-amber-400'}`} />
                  <span>{tab.label}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-black ${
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
      </div>

      {/* Active Lab Body */}
      {activeLab === 'pathologist' && (
        <SpeechPathologistStudio
          highContrast={highContrast}
          fontScale={fontScale}
          selectedDeviceId={selectedDeviceId}
          activeProfile={activeProfile}
          onOpenLlmSettings={onOpenLlmSettings}
          llmConfigVersion={llmConfigVersion}
        />
      )}

      {activeLab === 'foundations' && (
        <VocalFoundationsStudio
          highContrast={highContrast}
          fontScale={fontScale}
          selectedDeviceId={selectedDeviceId}
          onOpenMicSettings={onOpenMicSettings}
        />
      )}

      {activeLab === 'builder' && <TellMeAboutYourselfBuilder />}

      {activeLab === 'vocabulary' && (
        <VocabularyStudio
          currentDay={currentDayNumber}
          highContrast={highContrast}
          fontScale={fontScale}
          activeProfile={activeProfile}
          selectedDeviceId={selectedDeviceId}
          onOpenMicSettings={onOpenMicSettings}
        />
      )}

      {activeLab === 'analyzer' && (
        <div className="space-y-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <QuickPracticeHub highContrast={highContrast} fontScale={fontScale} />
          </div>
          <VoiceStudio
            selectedDeviceId={selectedDeviceId}
            devices={devices}
            onSelectDevice={onSelectDevice}
            onOpenMicSettings={onOpenMicSettings}
            activeProfile={activeProfile}
            onOpenProfileModal={onOpenProfileModal}
          />
        </div>
      )}
    </div>
  );
}
