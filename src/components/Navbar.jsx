import React, { useState } from 'react';
import { 
  Mic, 
  Calendar, 
  Sparkles, 
  Award, 
  Sliders, 
  Flame,
  Volume2, 
  Sun, 
  Type,
  Cpu,
  User,
  BookOpen,
  Library,
  Music,
  Stethoscope,
  Compass,
  Key,
  Menu,
  X,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';

export default function Navbar({ 
  activeTab, 
  setActiveTab, 
  completedCount, 
  totalMinutes, 
  currentDay,
  onOpenWarmup,
  highContrast,
  themeMode = 'editorial',
  onCycleTheme,
  fontScale,
  setFontScale,
  onOpenMicSettings,
  selectedDeviceLabel,
  deviceCount = 1,
  onOpenProfileModal,
  activeProfile,
  ollamaOnline = false,
  onOpenLlmSettings,
  activeLlmLabel = 'Ollama',
  authUser = null,
  syncStatus = 'idle',
  onOpenAuthModal
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const tabs = [
    { id: 'studio', label: '9-Min Daily Sprint', icon: Mic, badge: `Day ${currentDay}` },
    { id: 'plan', label: 'My Personal Plan', icon: Compass, badge: 'Quiz' },
    { id: 'pathologist', label: 'AU Speech Pathologist', icon: Stethoscope, badge: 'AU Review' },
    { id: 'foundations', label: '5 Vocal Foundations', icon: Music, badge: 'Live Lab' },
    { id: 'vocabulary', label: 'Executive Lexicon', icon: BookOpen, badge: 'Vocab & Quiz' },
    { id: 'library', label: 'Reference Books', icon: Library, badge: '2 PDFs' },
    { id: 'builder', label: 'Tell Me About Yourself', icon: Sparkles, badge: 'Crucial' },
    { id: 'analyzer', label: 'Articulation Lab', icon: Sliders },
    { id: 'curriculum', label: '28-Day Roadmap', icon: Calendar, badge: `${completedCount}/28` },
    { id: 'playbook', label: 'Executive Playbook', icon: Award }
  ];

  const cycleFontScale = () => {
    if (fontScale === 1) setFontScale(1.25);
    else if (fontScale === 1.25) setFontScale(1.5);
    else if (fontScale === 1.5) setFontScale(2.0);
    else setFontScale(1);
  };

  const activeTabObj = tabs.find(t => t.id === activeTab) || tabs[0];
  const ActiveIcon = activeTabObj.icon;

  return (
    <>
      {/* ========================================================================= */}
      {/* 1. LEFT-HAND EXECUTIVE SIDEBAR (LAPTOP & DESKTOP: lg:flex)                 */}
      {/* ========================================================================= */}
      <aside 
        className={`hidden lg:flex fixed top-0 bottom-0 left-0 w-72 z-50 flex-col justify-between border-r transition-colors select-none ${
          highContrast 
            ? 'bg-black border-white text-white' 
            : 'bg-slate-950/95 border-slate-800 backdrop-blur-2xl'
        }`}
        aria-label="Executive Left Navigation"
      >
        <div className="p-5 space-y-6 overflow-y-auto">
          
          {/* Brand Logo & Title Header */}
          <div 
            onClick={() => setActiveTab('studio')}
            className="flex items-center space-x-3 cursor-pointer group min-h-[56px] p-2 rounded-2xl hover:bg-slate-900/60 transition-all"
            role="button"
            tabIndex={0}
            aria-label="ExecutiveVoice Home"
          >
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 via-amber-400 to-amber-200 p-[1.5px] shadow-lg shadow-amber-500/20 group-hover:scale-105 transition-transform flex-shrink-0">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                <Mic className="w-6 h-6 text-amber-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xl font-extrabold tracking-tight text-white font-display">
                  Executive<span className="text-amber-400">Voice</span>
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium">
                Command the Room • 9 Min/Day
              </p>
            </div>
          </div>

          {/* Active Target Role & LLaMA 3.2 Status Card */}
          <div 
            onClick={onOpenProfileModal}
            className={`p-3.5 rounded-2xl border-2 transition-all cursor-pointer group ${
              highContrast
                ? 'bg-black hover:bg-slate-900 border-white text-white'
                : 'bg-slate-900/90 hover:bg-slate-850 border-amber-500/30 hover:border-amber-400 text-slate-200'
            }`}
            role="button"
            tabIndex={0}
            title="Candidate Dossier & Target Role Settings"
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] text-amber-400 uppercase font-black tracking-wider flex items-center space-x-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Target Dossier</span>
              </span>
              <div className="flex items-center space-x-1.5">
                <span className={`w-2 h-2 rounded-full ${ollamaOnline ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
                <span className="text-[10px] font-mono font-bold text-slate-400">
                  {ollamaOnline ? 'LLaMA' : 'AI'}
                </span>
              </div>
            </div>
            <div className="text-xs font-bold text-white truncate group-hover:text-amber-300 transition-colors">
              {activeProfile?.title || 'VP Information Security'}
            </div>
            <div className="text-[11px] text-slate-400 truncate mt-0.5">
              {activeProfile?.company || 'Enterprise Leader'}
            </div>
          </div>

          {/* Vertical Menu Navigation - WCAG 2.2 AAA with 56px Minimum Tap Target */}
          <nav className="space-y-2 pt-2" aria-label="Main Navigation Menu">
            <span className="block text-[10px] uppercase font-black tracking-wider text-slate-500 px-3 mb-2">
              Leadership Curriculum
            </span>
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center justify-between min-h-[56px] px-4 rounded-2xl font-bold transition-all cursor-pointer text-left ${
                    isActive
                      ? 'bg-amber-400 text-slate-950 shadow-xl shadow-amber-400/20 border-2 border-amber-300 font-extrabold'
                      : highContrast
                      ? 'bg-black text-white border-2 border-slate-700 hover:border-white'
                      : 'bg-slate-900/60 text-slate-300 hover:text-white hover:bg-slate-800/80 border-2 border-slate-850/80'
                  }`}
                  style={{ fontSize: `${0.875 * fontScale}rem` }}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-slate-950' : 'text-amber-400'}`} />
                    <span className="truncate">{tab.label}</span>
                  </div>
                  {tab.badge && (
                    <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-black flex-shrink-0 ml-2 ${
                      isActive 
                        ? 'bg-slate-950 text-amber-300' 
                        : 'bg-slate-800 text-slate-300'
                    }`}>
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Sidebar Controls & Hardware Diagnostics */}
        <div className="p-5 border-t border-slate-800/80 space-y-3 bg-slate-950">
          {/* Microphone Selector & Live Test */}
          <button
            onClick={onOpenMicSettings}
            className={`w-full flex items-center justify-between min-h-[56px] px-4 rounded-2xl border-2 transition-all cursor-pointer font-bold text-xs ${
              highContrast
                ? 'bg-black hover:bg-slate-900 border-white text-white'
                : 'bg-slate-900 hover:bg-slate-850 border-slate-800 hover:border-amber-400/60 text-slate-200 hover:text-white'
            }`}
            title="Microphone Device Selector & Live Voice Test"
            aria-label={`Microphone Settings: currently using ${selectedDeviceLabel || 'Default Microphone'}`}
          >
            <div className="flex items-center space-x-2.5 min-w-0">
              <div className="relative flex-shrink-0">
                <Mic className="w-4 h-4 text-amber-400" />
                <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              </div>
              <div className="text-left truncate">
                <span className="block text-[10px] text-slate-400 uppercase font-semibold leading-none">
                  Mic ({deviceCount})
                </span>
                <span className="block text-xs font-bold text-amber-300 truncate leading-tight mt-0.5">
                  {selectedDeviceLabel || 'Select Mic'}
                </span>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
          </button>

          {/* Progress Summary Pill */}
          <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-900 border border-slate-800/60 text-[11px] text-slate-400 font-bold">
            <span className="flex items-center space-x-1.5">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              <span>Sprint: {completedCount}/28 Days</span>
            </span>
            <span className="text-slate-300 font-mono">{totalMinutes} Mins</span>
          </div>
        </div>
      </aside>

      {/* ========================================================================= */}
      {/* 2. TOP HEADER (DESKTOP: BREADCRUMBS & ACCESSIBILITY; MOBILE: FULL NAV)     */}
      {/* ========================================================================= */}
      <header className={`sticky top-0 z-40 backdrop-blur-xl border-b transition-colors lg:pl-72 ${
        highContrast 
          ? 'bg-black border-white text-white' 
          : 'bg-slate-950/90 border-slate-800'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between min-h-[64px] sm:min-h-[72px] py-2">
            
            {/* Desktop View: Active Page Breadcrumb Indicator */}
            <div className="hidden lg:flex items-center space-x-3">
              <div className="p-2.5 rounded-xl bg-amber-400/10 text-amber-400 border border-amber-400/30">
                <ActiveIcon className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-black text-white font-display tracking-tight flex items-center space-x-2">
                  <span>{activeTabObj.label}</span>
                  {activeTabObj.badge && (
                    <span className="text-[11px] px-2 py-0.5 rounded-full font-bold bg-slate-800 text-amber-300 border border-slate-700">
                      {activeTabObj.badge}
                    </span>
                  )}
                </h2>
                <p className="text-xs text-slate-400">
                  {activeProfile?.title ? `Calibrated for ${activeProfile.title} (${activeProfile.company})` : 'Leadership Articulation Training'}
                </p>
              </div>
            </div>

            {/* Mobile View: Compact Hamburger + Brand Logo (< lg) — Guaranteed <= 360px Fit */}
            <div className="lg:hidden flex items-center space-x-2 min-w-0">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="flex items-center justify-center w-11 h-11 rounded-xl bg-slate-900 border border-slate-700 text-white cursor-pointer flex-shrink-0"
                aria-label="Open Navigation Menu"
              >
                <Menu className="w-5 h-5 text-amber-400" />
              </button>
              <div 
                onClick={() => setActiveTab('studio')}
                className="flex items-center space-x-2 cursor-pointer min-w-0"
                role="button"
                tabIndex={0}
              >
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 via-amber-400 to-amber-200 p-[1.5px] flex-shrink-0">
                  <div className="w-full h-full bg-slate-950 rounded-[8px] flex items-center justify-center">
                    <Mic className="w-4 h-4 text-amber-400" />
                  </div>
                </div>
                <span className="text-base font-extrabold text-white font-display truncate">
                  Executive<span className="text-amber-400">Voice</span>
                </span>
              </div>
            </div>

            {/* Mobile Compact Right Actions (< lg): ONLY Sign-In + Warmup (Zero Overflow!) */}
            <div className="lg:hidden flex items-center space-x-1.5 flex-shrink-0">
              <button
                onClick={onOpenWarmup}
                className="flex items-center justify-center w-11 h-11 rounded-xl bg-slate-900 border border-slate-700 text-amber-400 cursor-pointer"
                title="60-Second Vocal Warmup"
                aria-label="60-Second Vocal Warmup"
              >
                <Volume2 className="w-5 h-5" />
              </button>
              <button
                onClick={onOpenAuthModal}
                className="flex items-center justify-center h-11 px-3 rounded-xl bg-slate-900 border border-slate-700 text-white font-bold text-xs cursor-pointer"
                title={authUser ? authUser.email : 'Sign In with Google'}
              >
                {authUser ? (
                  authUser.photoURL ? (
                    <img
                      src={authUser.photoURL}
                      alt="Account"
                      className="w-7 h-7 rounded-full border border-amber-400 object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span className="w-7 h-7 rounded-full bg-amber-400 text-slate-950 text-xs font-black flex items-center justify-center">
                      {(authUser.displayName || authUser.email || 'U')[0].toUpperCase()}
                    </span>
                  )
                ) : (
                  <>
                    <User className="w-4 h-4 text-amber-400 mr-1" />
                    <span>Sign In</span>
                  </>
                )}
              </button>
            </div>

            {/* Desktop Controls & Action Buttons (lg:flex) */}
            <div className="hidden lg:flex items-center space-x-2.5">
              {/* Dynamic Font Scaler (100% - 200%) */}
              <button
                onClick={cycleFontScale}
                className="flex items-center justify-center min-h-[56px] min-w-[56px] px-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 border-2 border-slate-700 text-slate-200 hover:text-white transition-all cursor-pointer font-bold text-xs"
                title="Scale Font Size (100% - 200%)"
                aria-label={`Dynamic Font Scale: currently ${Math.round(fontScale * 100)}%`}
              >
                <Type className="w-4 h-4 mr-1 text-amber-400" />
                <span>{Math.round(fontScale * 100)}%</span>
              </button>

              {/* Google Account / Sign-In Button */}
              <button
                onClick={onOpenAuthModal}
                className="flex items-center justify-center min-h-[56px] px-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 border-2 border-slate-700 text-slate-200 hover:text-white transition-all cursor-pointer font-bold text-xs"
                title={authUser ? `Signed in as ${authUser.email} (${syncStatus})` : 'Sign in with Google to save & sync your personal progress'}
              >
                {authUser ? (
                  <div className="flex items-center space-x-2">
                    {authUser.photoURL ? (
                      <img
                        src={authUser.photoURL}
                        alt={authUser.displayName || 'Account'}
                        className="w-6 h-6 rounded-full border border-amber-400 object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-amber-400 text-slate-950 text-[11px] font-black flex items-center justify-center">
                        {(authUser.displayName || authUser.email || 'U')[0].toUpperCase()}
                      </div>
                    )}
                    <span className="max-w-[96px] truncate">
                      {authUser.displayName ? authUser.displayName.split(' ')[0] : 'Account'}
                    </span>
                    <span
                      className={`w-2 h-2 rounded-full ${
                        syncStatus === 'synced' ? 'bg-emerald-400' : syncStatus === 'syncing' ? 'bg-amber-400 animate-pulse' : 'bg-slate-400'
                      }`}
                    />
                  </div>
                ) : (
                  <>
                    <User className="w-4 h-4 text-amber-400 mr-1.5" />
                    <span>Sign In</span>
                  </>
                )}
              </button>

              {/* AI Brain & Commercial LLM API Key Button */}
              <button
                onClick={onOpenLlmSettings}
                className="flex items-center justify-center min-h-[56px] px-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 border-2 border-slate-700 text-slate-200 hover:text-white transition-all cursor-pointer font-bold text-xs"
                title="Configure AI Brain (Gemini, ChatGPT, Claude, Grok, DeepSeek, Qwen, Kimi, GLM, Ollama)"
              >
                <Key className="w-4 h-4 text-amber-400 mr-1.5" />
                <span>{activeLlmLabel}</span>
              </button>

              {/* 3-Way Theme Toggle: Editorial Light -> Executive Dark -> AAA Contrast */}
              <button
                onClick={onCycleTheme}
                className={`flex items-center justify-center min-h-[56px] min-w-[56px] px-3.5 rounded-2xl border-2 transition-all cursor-pointer font-bold text-xs ${
                  highContrast
                    ? 'bg-amber-400 text-black border-white'
                    : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200'
                }`}
                title="Switch Theme: Editorial Light / Executive Dark / AAA Contrast"
                aria-label={`Current theme: ${themeMode}. Click to switch theme.`}
              >
                <Sun className="w-4 h-4 mr-1.5 text-amber-400" />
                <span>
                  {themeMode === 'editorial' ? 'Editorial' : themeMode === 'dark' ? 'Dark' : 'AAA'}
                </span>
              </button>

              {/* 60s Vocal Warmup Button */}
              <button
                onClick={onOpenWarmup}
                className="flex items-center justify-center min-h-[56px] px-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-white border-2 border-slate-700 transition-colors text-xs font-bold cursor-pointer"
                title="60-Second Vocal Resonance Warmup"
              >
                <Volume2 className="w-4 h-4 text-amber-400 mr-1.5" />
                <span>60s Warmup</span>
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* ========================================================================= */}
      {/* 3. MOBILE APP BOTTOM NAVIGATION BAR (< lg)                                */}
      {/* ========================================================================= */}
      <nav
        className={`lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t px-2 py-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] grid grid-cols-5 gap-1 no-print ${
          highContrast ? 'bg-black border-white' : 'bg-slate-950/95 border-slate-800 backdrop-blur-xl'
        }`}
        aria-label="Mobile Bottom Navigation"
      >
        {[
          { id: 'studio', label: 'Sprint', icon: Mic },
          { id: 'plan', label: 'Plan', icon: Compass },
          { id: 'pathologist', label: 'AU Speech', icon: Stethoscope },
          { id: 'foundations', label: '5 Vocals', icon: Music }
        ].map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center min-h-[52px] rounded-xl text-[10px] font-bold cursor-pointer transition-all ${
                isActive ? 'bg-amber-400 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Icon className={`w-5 h-5 mb-0.5 ${isActive ? 'text-slate-950' : 'text-amber-400'}`} />
              <span className="truncate max-w-full px-0.5">{item.label}</span>
            </button>
          );
        })}
        <button
          onClick={() => setMobileMenuOpen(true)}
          className="flex flex-col items-center justify-center min-h-[52px] rounded-xl text-[10px] font-bold text-slate-400 hover:text-white cursor-pointer"
        >
          <Menu className="w-5 h-5 mb-0.5 text-amber-400" />
          <span>More</span>
        </button>
      </nav>

      {/* ========================================================================= */}
      {/* 4. MOBILE SLIDE-OUT FULL NAVIGATION & SETTINGS DRAWER (< lg)              */}
      {/* ========================================================================= */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-[86vw] max-w-sm h-full bg-slate-950 border-r border-slate-800 flex flex-col justify-between overflow-y-auto z-10 p-5 space-y-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center space-x-2.5">
                  <Mic className="w-5 h-5 text-amber-400" />
                  <span className="text-lg font-extrabold text-white font-display">
                    Executive<span className="text-amber-400">Voice</span>
                  </span>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center text-white cursor-pointer"
                  aria-label="Close Menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* All 9 Curriculum Tabs */}
              <div className="space-y-1.5">
                <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 px-2">
                  Training Studios
                </div>
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setActiveTab(tab.id);
                        setMobileMenuOpen(false);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className={`w-full flex items-center justify-between min-h-[48px] px-3.5 rounded-xl font-bold text-xs cursor-pointer border ${
                        isActive
                          ? 'bg-amber-400 text-slate-950 border-amber-300'
                          : 'bg-slate-900/70 text-slate-200 border-slate-800'
                      }`}
                    >
                      <span className="flex items-center space-x-2.5 truncate">
                        <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-slate-950' : 'text-amber-400'}`} />
                        <span className="truncate">{tab.label}</span>
                      </span>
                      {tab.badge && (
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                          isActive ? 'bg-slate-950 text-amber-300' : 'bg-slate-800 text-slate-300'
                        }`}>
                          {tab.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Quick Settings Grid (Role, Mic, AI Keys, Theme, Font Size) */}
              <div className="space-y-2 pt-3 border-t border-slate-800">
                <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 px-2">
                  Device, AI &amp; Display Settings
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenLlmSettings();
                    }}
                    className="min-h-[48px] px-3 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-white flex items-center space-x-2 cursor-pointer"
                  >
                    <Key className="w-4 h-4 text-amber-400 flex-shrink-0" />
                    <span className="truncate">{activeLlmLabel}</span>
                  </button>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenMicSettings();
                    }}
                    className="min-h-[48px] px-3 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-white flex items-center space-x-2 cursor-pointer"
                  >
                    <Mic className="w-4 h-4 text-amber-400 flex-shrink-0" />
                    <span className="truncate">Mic ({deviceCount})</span>
                  </button>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenProfileModal();
                    }}
                    className="min-h-[48px] px-3 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-white flex items-center space-x-2 cursor-pointer"
                  >
                    <Cpu className="w-4 h-4 text-amber-400 flex-shrink-0" />
                    <span className="truncate">Target Role</span>
                  </button>
                  <button
                    onClick={onCycleTheme}
                    className="min-h-[48px] px-3 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-white flex items-center space-x-2 cursor-pointer"
                  >
                    <Sun className="w-4 h-4 text-amber-400 flex-shrink-0" />
                    <span className="truncate">
                      {themeMode === 'editorial' ? 'Editorial' : themeMode === 'dark' ? 'Dark' : 'AAA'}
                    </span>
                  </button>
                  <button
                    onClick={cycleFontScale}
                    className="col-span-2 min-h-[48px] px-3 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-white flex items-center justify-center space-x-2 cursor-pointer"
                  >
                    <Type className="w-4 h-4 text-amber-400" />
                    <span>Text Size: {Math.round(fontScale * 100)}% (Tap to Scale)</span>
                  </button>
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
