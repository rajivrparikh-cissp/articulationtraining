// ==============================================================================
// Firebase Google Authentication & Per-User Cloud Progress Sync (passiveincome01)
// ==============================================================================

import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyDgUMPfWwTSrSz0Zw1aVtunBi5ASPf1KQs',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'passiveincome01.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'passiveincome01',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'passiveincome01.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '135378541186',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:135378541186:web:ba48becd36395e1c46729b'
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Keys synchronized per signed-in user (LLM API keys remain strictly local & private!)
const SYNCED_PROGRESS_KEYS = [
  'exec_voice_completed_days_v1',
  'exec_voice_completed_days_by_track_v2',
  'exec_voice_daily_tasks_v2',
  'exec_voice_streak_v1',
  'exec_voice_last_practice_v1',
  'exec_voice_saved_scripts_v1',
  'exec_voice_total_minutes_v1',
  'exec_voice_day_notes_v1',
  'exec_voice_user_profile_v1',
  'exec_voice_mastered_words_v1',
  'exec_voice_quiz_history_v1',
  'exec_voice_custom_vocab_v1',
  'exec_voice_vocab_practice_v1',
  'exec_voice_mastered_twisters_v1',
  'exec_voice_speech_profile_v1',
  'exec_voice_five_foundations_v1',
  'exec_voice_personal_plan_v1',
  'exec_voice_onboarding_seen_v1',
  'exec_voice_curriculum_track_v1',
  'exec_voice_theme_mode_v1',
  'exec_voice_au_sp_report_v1',
  'exec_voice_custom_roles_v1',
  'exec_voice_active_profile_id_v1'
];

const USER_LOCAL_SNAPSHOT_PREFIX = 'exec_voice_uid_snapshot_';

export async function signInWithGoogle() {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutGoogle() {
  await signOut(auth);
}

export function subscribeToAuth(callback) {
  return onAuthStateChanged(auth, callback);
}

export function collectLocalProgressSnapshot() {
  const snapshot = {};
  try {
    SYNCED_PROGRESS_KEYS.forEach((key) => {
      const val = localStorage.getItem(key);
      if (val !== null) snapshot[key] = val;
    });
  } catch {
    // ignore
  }
  return snapshot;
}

export function applyProgressSnapshotToLocal(snapshot, clearMissing = true) {
  try {
    SYNCED_PROGRESS_KEYS.forEach((key) => {
      if (snapshot && typeof snapshot[key] === 'string') {
        localStorage.setItem(key, snapshot[key]);
      } else if (clearMissing) {
        localStorage.removeItem(key);
      }
    });
  } catch {
    // ignore
  }
}

export function clearSensitiveLocalSessionData() {
  try {
    localStorage.removeItem('exec_voice_llm_config_v1');
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(USER_LOCAL_SNAPSHOT_PREFIX)) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k));
  } catch {
    // ignore
  }
}

export function saveUserLocalSnapshot(uid, snapshot) {
  if (!uid) return;
  try {
    localStorage.setItem(`${USER_LOCAL_SNAPSHOT_PREFIX}${uid}`, JSON.stringify(snapshot || {}));
  } catch {
    // ignore
  }
}

export function getUserLocalSnapshot(uid) {
  if (!uid) return null;
  try {
    const raw = localStorage.getItem(`${USER_LOCAL_SNAPSHOT_PREFIX}${uid}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function pullUserProgressFromCloud(user) {
  if (!user) return { ok: false, cloudSyncAvailable: false, progress: null };
  try {
    const idToken = await user.getIdToken();
    const res = await fetch('/api/user/progress', {
      method: 'GET',
      headers: { Authorization: `Bearer ${idToken}` }
    });
    if (!res.ok) return { ok: false, cloudSyncAvailable: false, progress: null };
    const data = await res.json();
    return {
      ok: true,
      cloudSyncAvailable: Boolean(data.cloudSyncAvailable),
      updatedAt: data.updatedAt || null,
      progress: data.progress || null
    };
  } catch {
    return { ok: false, cloudSyncAvailable: false, progress: null };
  }
}

export async function pushUserProgressToCloud(user, snapshotOverride = null) {
  if (!user) return { ok: false, cloudSyncAvailable: false };
  const snapshot = snapshotOverride || collectLocalProgressSnapshot();
  saveUserLocalSnapshot(user.uid, snapshot);

  try {
    const idToken = await user.getIdToken();
    const res = await fetch('/api/user/progress', {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${idToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ progress: snapshot })
    });
    if (!res.ok) return { ok: false, cloudSyncAvailable: false };
    const data = await res.json();
    return {
      ok: true,
      cloudSyncAvailable: Boolean(data.cloudSyncAvailable),
      updatedAt: data.updatedAt || new Date().toISOString()
    };
  } catch {
    return { ok: false, cloudSyncAvailable: false };
  }
}
