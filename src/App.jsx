import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import DailyJourneyStudio from './components/DailyJourneyStudio';
import ProgressDashboard from './components/ProgressDashboard';
import PracticeLabsHub from './components/PracticeLabsHub';
import PlaybookLibraryHub from './components/PlaybookLibraryHub';
import VocalWarmup from './components/VocalWarmup';
import MicSelectorModal from './components/MicSelectorModal';
import CandidateProfileModal from './components/CandidateProfileModal';
import LlmSettingsModal from './components/LlmSettingsModal';
import OnboardingWizard from './components/OnboardingWizard';
import AuthAccountModal from './components/AuthAccountModal';
import { CURRICULUM, WEEKS_META } from './data/curriculum';
import { CAREER_MASTERY_CURRICULUM, CAREER_MASTERY_WEEKS_META } from './data/careerMasteryCurriculum';
import {
  getCompletedDays,
  getTotalMinutes,
  getPersonalPlan,
  hasSeenOnboarding,
  getActiveTrack,
  saveActiveTrack
} from './utils/storage';
import { useAudioDevices } from './utils/useAudioDevices';
import { getActiveProfile, setActiveProfileId } from './data/candidateProfiles';
import { checkOllamaHealth } from './utils/ollamaClient';
import { getActiveLlmProvider } from './utils/llmClient';
import {
  subscribeToAuth,
  signInWithGoogle,
  signOutGoogle,
  pullUserProgressFromCloud,
  pushUserProgressToCloud,
  collectLocalProgressSnapshot,
  applyProgressSnapshotToLocal,
  clearSensitiveLocalSessionData,
  getUserLocalSnapshot,
  saveUserLocalSnapshot
} from './utils/firebaseAuth';
import { clearAllAudioRecordings } from './utils/audioStorage';

export default function App() {
  const [activeTab, setActiveTab] = useState('journey');
  const [activeLab, setActiveLab] = useState('pathologist');
  const [activeTrack, setActiveTrack] = useState(() => getActiveTrack());
  const [completedDays, setCompletedDays] = useState(() => getCompletedDays(getActiveTrack()));
  const [currentDayNumber, setCurrentDayNumber] = useState(() => {
    const done = getCompletedDays(getActiveTrack());
    for (let d = 1; d <= 28; d++) {
      if (!done.includes(d)) return d;
    }
    return 1;
  });
  const [totalMinutes, setTotalMinutes] = useState(getTotalMinutes());
  const [warmupOpen, setWarmupOpen] = useState(false);
  const [micModalOpen, setMicModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [llmModalOpen, setLlmModalOpen] = useState(false);
  const [llmConfigVersion, setLlmConfigVersion] = useState(0);
  const [onboardingOpen, setOnboardingOpen] = useState(() => !hasSeenOnboarding());
  const [personalPlan, setPersonalPlan] = useState(() => getPersonalPlan());
  const [activeProfile, setActiveProfile] = useState(() => getActiveProfile());
  const [authUser, setAuthUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authError, setAuthError] = useState('');
  const [syncStatus, setSyncStatus] = useState('idle'); // 'idle' | 'syncing' | 'synced' | 'local-only' | 'error'
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [userSessionKey, setUserSessionKey] = useState('guest');
  const [ollamaOnline, setOllamaOnline] = useState(false);
  const [themeMode, setThemeMode] = useState(() => {
    try {
      return localStorage.getItem('exec_voice_theme_mode_v1') || 'editorial';
    } catch {
      return 'editorial';
    }
  }); // 'editorial' | 'dark' | 'aaa'
  const highContrast = themeMode === 'aaa';
  const [fontScale, setFontScale] = useState(1.0); // 1.0 (100%), 1.25, 1.5, 2.0 (200%)

  const cycleThemeMode = () => {
    const next = themeMode === 'editorial' ? 'dark' : themeMode === 'dark' ? 'aaa' : 'editorial';
    setThemeMode(next);
    try {
      localStorage.setItem('exec_voice_theme_mode_v1', next);
    } catch {
      // ignore
    }
  };

  // Global Audio Input Device Management & Diagnostics
  const audioDevices = useAudioDevices();

  const refreshLocalStateFromStorage = (trackOverride = null) => {
    const track = trackOverride || getActiveTrack();
    setActiveTrack(track);
    setCompletedDays(getCompletedDays(track));
    setTotalMinutes(getTotalMinutes());
    setPersonalPlan(getPersonalPlan());
    setActiveProfile(getActiveProfile());
  };

  const syncCurrentUserToCloud = async (targetUser = authUser) => {
    if (!targetUser) return;
    setSyncStatus('syncing');
    const res = await pushUserProgressToCloud(targetUser);
    if (res.ok && res.cloudSyncAvailable) {
      setSyncStatus('synced');
      setLastSyncedAt(res.updatedAt || new Date().toISOString());
    } else {
      setSyncStatus('local-only');
    }
  };

  useEffect(() => {
    refreshLocalStateFromStorage();

    // Check Ollama LLaMA 3.2 connectivity
    checkOllamaHealth().then((health) => {
      setOllamaOnline(health.online);
    }).catch(() => {
      setOllamaOnline(false);
    });

    // Subscribe to Firebase Google Auth state & hydrate unique user profile
    const unsub = subscribeToAuth(async (user) => {
      setAuthUser(user || null);
      setAuthLoading(false);

      if (user) {
        setSyncStatus('syncing');
        const cloud = await pullUserProgressFromCloud(user);
        if (cloud.ok && cloud.progress && Object.keys(cloud.progress).length > 0) {
          applyProgressSnapshotToLocal(cloud.progress, true);
          saveUserLocalSnapshot(user.uid, cloud.progress);
          refreshLocalStateFromStorage();
          setSyncStatus('synced');
          setLastSyncedAt(cloud.updatedAt || new Date().toISOString());
        } else {
          const localSnap = getUserLocalSnapshot(user.uid);
          if (localSnap && Object.keys(localSnap).length > 0) {
            applyProgressSnapshotToLocal(localSnap, true);
            refreshLocalStateFromStorage();
          } else {
            // Isolate brand-new user from any leftover guest/previous-user local state
            applyProgressSnapshotToLocal({}, true);
            refreshLocalStateFromStorage();
          }
          // Seed cloud profile for this newly signed-in user
          const pushRes = await pushUserProgressToCloud(user);
          if (pushRes.ok && pushRes.cloudSyncAvailable) {
            setSyncStatus('synced');
            setLastSyncedAt(pushRes.updatedAt || new Date().toISOString());
          } else {
            setSyncStatus('local-only');
          }
        }
        setUserSessionKey(user.uid);
      } else {
        setSyncStatus('idle');
        setUserSessionKey('guest');
      }
    });

    return () => unsub();
  }, []);

  // Periodic & tab-hide auto-sync when signed in
  useEffect(() => {
    if (!authUser) return;
    const interval = setInterval(() => {
      syncCurrentUserToCloud(authUser);
    }, 45000);
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        syncCurrentUserToCloud(authUser);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [authUser]);

  const handleSignInGoogle = async () => {
    setAuthError('');
    try {
      await signInWithGoogle();
      setAuthModalOpen(false);
    } catch (err) {
      setAuthError(err?.message || 'Google Sign-In was cancelled or blocked by popup blocker.');
    }
  };

  const handleSignOutGoogle = async () => {
    setAuthError('');
    try {
      if (authUser) {
        // Save current user's latest snapshot before signing out
        const snap = collectLocalProgressSnapshot();
        saveUserLocalSnapshot(authUser.uid, snap);
        await pushUserProgressToCloud(authUser, snap);
      }
      await signOutGoogle();
      // Reset active workspace to clean isolated guest state (progress, LLM keys, snapshots, IndexedDB audio)
      applyProgressSnapshotToLocal({}, true);
      clearSensitiveLocalSessionData();
      await clearAllAudioRecordings();
      refreshLocalStateFromStorage('executive');
      setLlmConfigVersion((v) => v + 1);
      setUserSessionKey(`guest-${Date.now()}`);
    } catch (err) {
      setAuthError(err?.message || 'Unable to sign out right now.');
    }
  };

  const handleDaySelect = (dayNum) => {
    setCurrentDayNumber(dayNum);
    setActiveTab('journey');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenLab = (labId = 'pathologist') => {
    setActiveLab(labId);
    setActiveTab('labs');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDayCompleted = () => {
    const updated = getCompletedDays(activeTrack);
    setCompletedDays([...updated]);
    setTotalMinutes(getTotalMinutes());
    if (authUser) syncCurrentUserToCloud(authUser);
  };

  const handleSelectProfile = (profile) => {
    setActiveProfile(profile);
    setActiveProfileId(profile.id);
  };

  const handleSwitchTrack = (trackId) => {
    setActiveTrack(trackId);
    saveActiveTrack(trackId);
    const trackDone = getCompletedDays(trackId);
    setCompletedDays(trackDone);
    let nextDay = 1;
    for (let d = 1; d <= 28; d++) {
      if (!trackDone.includes(d)) {
        nextDay = d;
        break;
      }
    }
    setCurrentDayNumber(nextDay);
    if (authUser) syncCurrentUserToCloud(authUser);
  };

  const handleOnboardingCompleted = (plan) => {
    setPersonalPlan(plan);
    if (plan?.recommendedTrack) {
      handleSwitchTrack(plan.recommendedTrack);
    }
    setActiveTab('journey');
    if (authUser) syncCurrentUserToCloud(authUser);
  };

  const activeCurriculum = activeTrack === 'career_mastery' ? CAREER_MASTERY_CURRICULUM : CURRICULUM;
  const activeWeeksMeta = activeTrack === 'career_mastery' ? CAREER_MASTERY_WEEKS_META : WEEKS_META;
  const currentDayData = activeCurriculum.find((d) => d.day === currentDayNumber) || activeCurriculum[0];
  const isCurrentDayDone = completedDays.includes(currentDayNumber);

  const activeDevice = audioDevices.devices.find((d) => d.deviceId === audioDevices.selectedDeviceId);
  const selectedDeviceLabel = activeDevice 
    ? activeDevice.label 
    : (audioDevices.devices.length > 0 ? audioDevices.devices[0].label : 'Default Microphone');

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-200 ${
      themeMode === 'editorial'
        ? 'theme-editorial bg-[#F8F7F4] text-[#0F172A]'
        : highContrast 
        ? 'bg-black text-white selection:bg-white selection:text-black' 
        : 'bg-[#070a12] text-slate-100 selection:bg-amber-500/30 selection:text-amber-200'
    }`}>
      
      {/* Sticky Executive Navigation Bar (WCAG 2.2 AAA with 56px Tap Targets) */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        completedCount={completedDays.length}
        totalMinutes={totalMinutes}
        currentDay={currentDayNumber}
        onOpenWarmup={() => setWarmupOpen(true)}
        highContrast={highContrast}
        themeMode={themeMode}
        onCycleTheme={cycleThemeMode}
        fontScale={fontScale}
        setFontScale={setFontScale}
        onOpenMicSettings={() => setMicModalOpen(true)}
        selectedDeviceLabel={selectedDeviceLabel}
        deviceCount={audioDevices.devices.length}
        onOpenProfileModal={() => setProfileModalOpen(true)}
        activeProfile={activeProfile}
        ollamaOnline={ollamaOnline}
        onOpenLlmSettings={() => setLlmModalOpen(true)}
        activeLlmLabel={(() => {
          const active = getActiveLlmProvider();
          return active.isCommercialConfigured ? active.provider.name.split(' ')[0] : 'AI Keys';
        })()}
        authUser={authUser}
        syncStatus={syncStatus}
        onOpenAuthModal={() => setAuthModalOpen(true)}
      />

      {/* Main Tab Content (Offset by 72 (18rem) on laptop/desktop for left sidebar) */}
      <main key={userSessionKey} className="flex-1 pb-24 lg:pb-16 lg:pl-72 w-full max-w-full overflow-x-clip">
        {activeTab === 'journey' && (
          <DailyJourneyStudio
            dayData={currentDayData}
            activeTrack={activeTrack}
            dailyMinutes={personalPlan?.dailyMinutes || 9}
            completedDays={completedDays}
            totalDays={activeCurriculum.length}
            onSelectDay={setCurrentDayNumber}
            onDayCompleted={handleDayCompleted}
            highContrast={highContrast}
            fontScale={fontScale}
            selectedDeviceId={audioDevices.selectedDeviceId}
            onOpenMicSettings={() => setMicModalOpen(true)}
            activeProfile={activeProfile}
            onOpenLlmSettings={() => setLlmModalOpen(true)}
            onOpenLab={handleOpenLab}
          />
        )}

        {activeTab === 'roadmap' && (
          <ProgressDashboard
            completedDays={completedDays}
            onSelectDay={handleDaySelect}
            totalMinutes={totalMinutes}
            selectedDeviceId={audioDevices.selectedDeviceId}
            userScope={authUser?.uid || 'guest'}
            curriculum={activeCurriculum}
            weeksMeta={activeWeeksMeta}
            activeTrack={activeTrack}
            onSwitchTrack={handleSwitchTrack}
            personalPlan={personalPlan}
            onRetakeOnboarding={() => setOnboardingOpen(true)}
            onOpenLab={handleOpenLab}
          />
        )}

        {activeTab === 'labs' && (
          <PracticeLabsHub
            initialLab={activeLab}
            currentDayNumber={currentDayNumber}
            highContrast={highContrast}
            fontScale={fontScale}
            selectedDeviceId={audioDevices.selectedDeviceId}
            devices={audioDevices.devices}
            onSelectDevice={audioDevices.setSelectedDeviceId}
            onOpenMicSettings={() => setMicModalOpen(true)}
            activeProfile={activeProfile}
            onOpenProfileModal={() => setProfileModalOpen(true)}
            onOpenLlmSettings={() => setLlmModalOpen(true)}
            llmConfigVersion={llmConfigVersion}
          />
        )}

        {activeTab === 'library' && (
          <PlaybookLibraryHub
            onLaunchDay={handleDaySelect}
            onOpenWarmup={() => setWarmupOpen(true)}
            highContrast={highContrast}
            fontScale={fontScale}
          />
        )}
      </main>

      {/* Candidate Profile & Target Role Dossier Modal */}
      <CandidateProfileModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        activeProfile={activeProfile}
        onSelectProfile={handleSelectProfile}
        highContrast={highContrast}
      />

      {/* Hardware Microphone Diagnostics & Device Selection Modal */}
      <MicSelectorModal
        isOpen={micModalOpen}
        onClose={() => setMicModalOpen(false)}
        devices={audioDevices.devices}
        selectedDeviceId={audioDevices.selectedDeviceId}
        onSelectDevice={audioDevices.setSelectedDeviceId}
        onRefreshDevices={audioDevices.refreshDevices}
        isTesting={audioDevices.isTesting}
        testAudioLevel={audioDevices.testAudioLevel}
        testTranscript={audioDevices.testTranscript}
        voiceDetected={audioDevices.voiceDetected}
        errorMessage={audioDevices.errorMessage}
        onStartTest={audioDevices.startTest}
        onStopTest={audioDevices.stopTest}
        highContrast={highContrast}
      />

      {/* 60-Second Diaphragmatic Warmup Modal */}
      <VocalWarmup
        isOpen={warmupOpen}
        onClose={() => setWarmupOpen(false)}
      />

      {/* Commercial LLM & API Key Settings Modal */}
      <LlmSettingsModal
        isOpen={llmModalOpen}
        onClose={() => setLlmModalOpen(false)}
        onConfigSaved={() => setLlmConfigVersion((v) => v + 1)}
      />

      {/* 4-Stage Personalized Onboarding Assessment Wizard */}
      <OnboardingWizard
        isOpen={onboardingOpen}
        onClose={() => setOnboardingOpen(false)}
        onPlanCompleted={handleOnboardingCompleted}
      />

      {/* Google Authentication & Per-User Cloud Sync Modal */}
      <AuthAccountModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        authUser={authUser}
        authLoading={authLoading}
        syncStatus={syncStatus}
        lastSyncedAt={lastSyncedAt}
        authError={authError}
        onSignInGoogle={handleSignInGoogle}
        onSignOutGoogle={handleSignOutGoogle}
        onSyncNow={() => syncCurrentUserToCloud(authUser)}
      />

      {/* Executive Footer */}
      <footer className={`border-t py-8 pb-24 lg:pb-8 px-4 sm:px-6 text-center text-xs lg:pl-72 ${
        highContrast ? 'bg-black border-slate-800 text-slate-300' : 'bg-slate-950/80 border-slate-900 text-slate-400'
      }`}>
        <div className="max-w-4xl mx-auto space-y-3">
          <p className="font-bold text-white text-sm">
            "Resume and certificates get you in the room. Voice and articulation get you the job."
          </p>
          <p className="text-xs text-slate-400">
            If you want to just look busy, read books. But to take leadership jobs as VP or Director, train your speaking skills. 9 minutes a day for 28 days.
          </p>
          <div className="pt-2 text-[11px] text-slate-500 font-mono">
            ExecutiveVoice • Calibrated for {activeProfile.title} • Local LLaMA 3.2 Second Brain
          </div>
        </div>
      </footer>

    </div>
  );
}

