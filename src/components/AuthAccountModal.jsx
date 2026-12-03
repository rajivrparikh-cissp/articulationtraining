import React, { useState } from 'react';
import {
  X,
  LogOut,
  Cloud,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  ShieldCheck,
  Loader2,
  User
} from 'lucide-react';

export default function AuthAccountModal({
  isOpen,
  onClose,
  authUser,
  authLoading,
  syncStatus, // 'idle' | 'syncing' | 'synced' | 'local-only' | 'error'
  lastSyncedAt,
  authError,
  onSignInGoogle,
  onSignOutGoogle,
  onSyncNow
}) {
  const [busy, setBusy] = useState(false);

  if (!isOpen) return null;

  const handleSignIn = async () => {
    setBusy(true);
    try {
      await onSignInGoogle();
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setBusy(true);
    try {
      await onSignOutGoogle();
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <div className="bg-slate-900 border-2 border-slate-700 rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl relative space-y-6">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          aria-label="Close Account Modal"
        >
          <X className="w-5 h-5" />
        </button>

        {!authUser ? (
          /* SIGNED OUT VIEW */
          <div className="space-y-5 text-center">
            <div className="w-14 h-14 rounded-2xl bg-amber-400/15 border border-amber-400/30 text-amber-400 flex items-center justify-center mx-auto">
              <User className="w-7 h-7" />
            </div>

            <div className="space-y-1.5">
              <h2 className="text-xl sm:text-2xl font-extrabold text-white font-display">
                Sign In With Google
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Create your unique personal profile and sync your 28-day progress, mastered drills, Speech Profile, and Personal Plan securely to Google Cloud across all your devices.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950/75 border border-slate-800 text-left space-y-2 text-xs text-slate-300">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>Unique isolated profile per Google account</span>
              </div>
              <div className="flex items-center space-x-2">
                <Cloud className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <span>Auto-synced to Cloud Firestore (passiveincome01)</span>
              </div>
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>LLM API keys stay strictly private on your device</span>
              </div>
            </div>

            {authError && (
              <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/50 text-xs text-rose-200 flex items-start space-x-2 text-left">
                <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            <button
              onClick={handleSignIn}
              disabled={busy || authLoading}
              className="w-full min-h-[56px] px-5 rounded-2xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 font-extrabold text-sm flex items-center justify-center space-x-2.5 cursor-pointer shadow-lg shadow-amber-400/20"
            >
              {busy || authLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M21.35 11.1H12v2.92h5.35c-.23 1.48-1.69 4.35-5.35 4.35-3.22 0-5.85-2.66-5.85-5.95s2.63-5.95 5.85-5.95c1.83 0 3.06.78 3.76 1.45l2.56-2.47C16.68 3.92 14.55 3 12 3 7.03 3 3 7.03 3 12s4.03 9 9 9c5.2 0 8.64-3.65 8.64-8.79 0-.59-.06-1.04-.14-1.11z"
                  />
                </svg>
              )}
              <span>{busy ? 'Opening Google Sign-In...' : 'Continue with Google'}</span>
            </button>
          </div>
        ) : (
          /* SIGNED IN PROFILE VIEW */
          <div className="space-y-5">
            <div className="flex items-center space-x-3.5 pr-8">
              {authUser.photoURL ? (
                <img
                  src={authUser.photoURL}
                  alt={authUser.displayName || 'User'}
                  className="w-14 h-14 rounded-2xl border-2 border-amber-400 object-cover flex-shrink-0"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-14 h-14 rounded-2xl bg-amber-400 text-slate-950 font-extrabold text-xl flex items-center justify-center flex-shrink-0">
                  {(authUser.displayName || authUser.email || 'U')[0].toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <div className="text-base font-extrabold text-white truncate">
                  {authUser.displayName || 'Executive Learner'}
                </div>
                <div className="text-xs text-slate-400 truncate">{authUser.email}</div>
                <span className="inline-block mt-1 px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[10px] font-mono font-bold">
                  ID: {authUser.uid.slice(0, 10)}…
                </span>
              </div>
            </div>

            {/* Cloud Sync Status Card */}
            <div className="p-4 rounded-2xl bg-slate-950/75 border border-slate-800 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-white flex items-center space-x-1.5">
                  <Cloud className="w-4 h-4 text-amber-400" />
                  <span>Cloud Progress Sync</span>
                </span>
                <span
                  className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                    syncStatus === 'synced'
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : syncStatus === 'syncing'
                      ? 'bg-amber-400/15 text-amber-300'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {syncStatus === 'synced'
                    ? 'Synced ✓'
                    : syncStatus === 'syncing'
                    ? 'Syncing...'
                    : syncStatus === 'local-only'
                    ? 'Local Profile'
                    : 'Ready'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                {lastSyncedAt
                  ? `Last synced: ${new Date(lastSyncedAt).toLocaleTimeString()}`
                  : 'Your completed days, Personal Plan, Speech Profile, and mastered drills sync automatically.'}
              </p>
            </div>

            {authError && (
              <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/50 text-xs text-rose-200">
                {authError}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={onSyncNow}
                disabled={syncStatus === 'syncing'}
                className="min-h-[52px] px-4 rounded-2xl bg-slate-950 hover:bg-slate-800 border-2 border-slate-700 text-white text-xs font-bold flex items-center justify-center space-x-1.5 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 text-amber-400 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
                <span>Sync Now</span>
              </button>

              <button
                onClick={handleSignOut}
                disabled={busy}
                className="min-h-[52px] px-4 rounded-2xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-extrabold flex items-center justify-center space-x-1.5 cursor-pointer disabled:opacity-50"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
