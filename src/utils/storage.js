const STORAGE_KEYS = {
  COMPLETED_DAYS: 'exec_voice_completed_days_v1',
  COMPLETED_DAYS_BY_TRACK: 'exec_voice_completed_days_by_track_v2',
  DAILY_TASKS: 'exec_voice_daily_tasks_v2',
  STREAK: 'exec_voice_streak_v1',
  LAST_PRACTICE: 'exec_voice_last_practice_v1',
  SAVED_SCRIPTS: 'exec_voice_saved_scripts_v1',
  TOTAL_MINUTES: 'exec_voice_total_minutes_v1',
  DAY_NOTES: 'exec_voice_day_notes_v1',
  USER_PROFILE: 'exec_voice_user_profile_v1'
};

function getTodayDateKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayDateKey() {
  const prev = new Date();
  prev.setDate(prev.getDate() - 1);
  const y = prev.getFullYear();
  const m = String(prev.getMonth() + 1).padStart(2, '0');
  const d = String(prev.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getCompletedDaysMap() {
  try {
    const rawV2 = localStorage.getItem(STORAGE_KEYS.COMPLETED_DAYS_BY_TRACK);
    if (rawV2) {
      const parsed = JSON.parse(rawV2);
      return {
        executive: Array.isArray(parsed?.executive) ? parsed.executive : [],
        career_mastery: Array.isArray(parsed?.career_mastery) ? parsed.career_mastery : []
      };
    }
    // Migrate legacy v1 array into executive track if present
    const rawV1 = localStorage.getItem(STORAGE_KEYS.COMPLETED_DAYS);
    if (rawV1) {
      const legacy = JSON.parse(rawV1);
      const migrated = {
        executive: Array.isArray(legacy) ? legacy : [],
        career_mastery: []
      };
      localStorage.setItem(STORAGE_KEYS.COMPLETED_DAYS_BY_TRACK, JSON.stringify(migrated));
      return migrated;
    }
    return { executive: [], career_mastery: [] };
  } catch {
    return { executive: [], career_mastery: [] };
  }
}

export function getCompletedDays(trackId = null) {
  const active = trackId || getActiveTrack();
  const map = getCompletedDaysMap();
  return Array.isArray(map[active]) ? [...map[active]] : [];
}

export function getPracticeStreak() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.STREAK);
    if (!raw) return { count: 0, lastDate: null };
    const parsed = JSON.parse(raw);
    const today = getTodayDateKey();
    const yesterday = getYesterdayDateKey();
    if (parsed.lastDate === today || parsed.lastDate === yesterday) {
      return { count: Number(parsed.count) || 0, lastDate: parsed.lastDate };
    }
    return { count: 0, lastDate: parsed.lastDate || null };
  } catch {
    return { count: 0, lastDate: null };
  }
}

function recordPracticeStreakDay() {
  try {
    const today = getTodayDateKey();
    const yesterday = getYesterdayDateKey();
    const raw = localStorage.getItem(STORAGE_KEYS.STREAK);
    const parsed = raw ? JSON.parse(raw) : { count: 0, lastDate: null };
    if (parsed.lastDate === today) return parsed;
    const nextCount = parsed.lastDate === yesterday ? (Number(parsed.count) || 0) + 1 : 1;
    const updated = { count: nextCount, lastDate: today };
    localStorage.setItem(STORAGE_KEYS.STREAK, JSON.stringify(updated));
    return updated;
  } catch {
    return { count: 1, lastDate: getTodayDateKey() };
  }
}

export function saveCompletedDay(dayNumber, trackId = null, minutesToAdd = 9) {
  try {
    const active = trackId || getActiveTrack();
    const map = getCompletedDaysMap();
    const current = Array.isArray(map[active]) ? [...map[active]] : [];
    const wasAlreadyCompleted = current.includes(dayNumber);

    if (!wasAlreadyCompleted) {
      current.push(dayNumber);
      current.sort((a, b) => a - b);
      map[active] = current;
      localStorage.setItem(STORAGE_KEYS.COMPLETED_DAYS_BY_TRACK, JSON.stringify(map));
      if (active === 'executive') {
        localStorage.setItem(STORAGE_KEYS.COMPLETED_DAYS, JSON.stringify(current));
      }

      // Only add practice minutes the first time this day is completed
      const mins = getTotalMinutes() + Math.max(1, Number(minutesToAdd) || 9);
      localStorage.setItem(STORAGE_KEYS.TOTAL_MINUTES, mins.toString());
    }

    recordPracticeStreakDay();
    localStorage.setItem(STORAGE_KEYS.LAST_PRACTICE, new Date().toISOString());
    return current;
  } catch {
    return [];
  }
}

export function getTotalMinutes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TOTAL_MINUTES);
    return raw ? parseInt(raw, 10) || 0 : 0;
  } catch {
    return 0;
  }
}

// ==============================================================================
// Horizontal Day-by-Day Task Progress (Per-Track, Per-Day, Per-Task)
// ==============================================================================

function getAllDailyTasksMap() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.DAILY_TASKS);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function getDailyTaskProgress(trackId, dayNumber) {
  const active = trackId || getActiveTrack();
  const map = getAllDailyTasksMap();
  const entry = map?.[active]?.[String(dayNumber)];
  return {
    completedTasks: Array.isArray(entry?.completedTasks) ? entry.completedTasks : [],
    lastTaskId: entry?.lastTaskId || 1,
    takeaway: typeof entry?.takeaway === 'string' ? entry.takeaway : getDayNotes(`${active}_${dayNumber}`) || getDayNotes(dayNumber) || '',
    updatedAt: entry?.updatedAt || null
  };
}

export function setDailyTaskStatus(trackId, dayNumber, taskId, isDone = true, nextTaskId = null) {
  try {
    const active = trackId || getActiveTrack();
    const map = getAllDailyTasksMap();
    if (!map[active]) map[active] = {};
    const existing = map[active][String(dayNumber)] || { completedTasks: [], lastTaskId: 1, takeaway: '' };
    const set = new Set(Array.isArray(existing.completedTasks) ? existing.completedTasks : []);
    if (isDone) set.add(taskId);
    else set.delete(taskId);

    const updatedEntry = {
      ...existing,
      completedTasks: Array.from(set).sort((a, b) => a - b),
      lastTaskId: nextTaskId || taskId,
      updatedAt: new Date().toISOString()
    };
    map[active][String(dayNumber)] = updatedEntry;
    localStorage.setItem(STORAGE_KEYS.DAILY_TASKS, JSON.stringify(map));
    return updatedEntry;
  } catch {
    return { completedTasks: [], lastTaskId: taskId, takeaway: '' };
  }
}

export function saveDailyTakeaway(trackId, dayNumber, takeaway) {
  try {
    const active = trackId || getActiveTrack();
    const map = getAllDailyTasksMap();
    if (!map[active]) map[active] = {};
    const existing = map[active][String(dayNumber)] || { completedTasks: [], lastTaskId: 10, takeaway: '' };
    map[active][String(dayNumber)] = {
      ...existing,
      takeaway,
      updatedAt: new Date().toISOString()
    };
    localStorage.setItem(STORAGE_KEYS.DAILY_TASKS, JSON.stringify(map));
    saveDayNotes(`${active}_${dayNumber}`, takeaway);
    return map[active][String(dayNumber)];
  } catch {
    return { completedTasks: [], lastTaskId: 10, takeaway };
  }
}

export function getSavedScripts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SAVED_SCRIPTS);
    return raw ? JSON.parse(raw) : {
      identity: "I specialize in scaling high-growth technical and operational teams from series B to enterprise maturity, turning complex delivery bottlenecks into predictable revenue engines.",
      wins: "Over the last 4 years, I scaled an engineering org from 22 to 75, cutting customer onboarding time by 60% and directly unlocking $24M in ARR.",
      alignment: "What excites me about this VP opportunity is your international market expansion—building scalable organizational leverage in high-velocity environments is where I deliver the highest commercial ROI."
    };
  } catch {
    return {};
  }
}

export function saveScripts(scripts) {
  try {
    localStorage.setItem(STORAGE_KEYS.SAVED_SCRIPTS, JSON.stringify(scripts));
  } catch {
    // ignore
  }
}

export function getDayNotes(day) {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.DAY_NOTES);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed[day] || '';
  } catch {
    return '';
  }
}

export function saveDayNotes(day, notes) {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.DAY_NOTES);
    const parsed = raw ? JSON.parse(raw) : {};
    parsed[day] = notes;
    localStorage.setItem(STORAGE_KEYS.DAY_NOTES, JSON.stringify(parsed));
  } catch {
    // ignore
  }
}

export function getUserProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER_PROFILE);
    return raw ? JSON.parse(raw) : {
      name: "Executive Candidate",
      targetRole: "VP / Director of Operations & Engineering",
      currentRole: "Senior Engineering Manager",
      experienceYears: "10+"
    };
  } catch {
    return { name: "Executive Candidate", targetRole: "Director / VP" };
  }
}

export function saveUserProfile(profile) {
  try {
    localStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(profile));
  } catch {
    // ignore
  }
}

// ==============================================================================
// Executive Vocabulary & Quiz Persistence
// ==============================================================================

const VOCAB_KEYS = {
  MASTERED_WORDS: 'exec_voice_mastered_words_v1',
  QUIZ_HISTORY: 'exec_voice_quiz_history_v1',
  CUSTOM_VOCAB: 'exec_voice_custom_vocab_v1',
  DAILY_PRACTICE: 'exec_voice_vocab_practice_v1'
};

export function getMasteredWords() {
  try {
    const raw = localStorage.getItem(VOCAB_KEYS.MASTERED_WORDS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function toggleMasteredWord(wordId) {
  try {
    const list = getMasteredWords();
    const index = list.indexOf(wordId);
    let updated;
    if (index >= 0) {
      updated = list.filter((id) => id !== wordId);
    } else {
      updated = [...list, wordId];
    }
    localStorage.setItem(VOCAB_KEYS.MASTERED_WORDS, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
}

export function getVocabQuizHistory() {
  try {
    const raw = localStorage.getItem(VOCAB_KEYS.QUIZ_HISTORY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveVocabQuizResult(result) {
  try {
    const history = getVocabQuizHistory();
    const entry = {
      ...result,
      id: Date.now().toString(),
      date: new Date().toISOString()
    };
    const updated = [entry, ...history].slice(0, 50); // Keep last 50
    localStorage.setItem(VOCAB_KEYS.QUIZ_HISTORY, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
}

export function getCustomVocabList() {
  try {
    const raw = localStorage.getItem(VOCAB_KEYS.CUSTOM_VOCAB);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveCustomVocabTerm(term) {
  try {
    const existing = getCustomVocabList();
    const filtered = existing.filter((t) => t.id !== term.id && t.word.toLowerCase() !== term.word.toLowerCase());
    const updated = [term, ...filtered];
    localStorage.setItem(VOCAB_KEYS.CUSTOM_VOCAB, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
}

export function deleteCustomVocabTerm(termId) {
  try {
    const existing = getCustomVocabList();
    const updated = existing.filter((t) => t.id !== termId);
    localStorage.setItem(VOCAB_KEYS.CUSTOM_VOCAB, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
}

// ==============================================================================
// Reference Books Mastery & Speech Profile Persistence
// ==============================================================================

const REF_KEYS = {
  MASTERED_TWISTERS: 'exec_voice_mastered_twisters_v1',
  SPEECH_PROFILE: 'exec_voice_speech_profile_v1'
};

export function getMasteredTwisters() {
  try {
    const raw = localStorage.getItem(REF_KEYS.MASTERED_TWISTERS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function toggleMasteredTwister(twisterId) {
  try {
    const list = getMasteredTwisters();
    const updated = list.includes(twisterId)
      ? list.filter((id) => id !== twisterId)
      : [...list, twisterId];
    localStorage.setItem(REF_KEYS.MASTERED_TWISTERS, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
}

export function getSpeechProfileRatings() {
  try {
    const raw = localStorage.getItem(REF_KEYS.SPEECH_PROFILE);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveSpeechProfileRating(traitId, value) {
  try {
    const current = getSpeechProfileRatings();
    const updated = { ...current, [traitId]: value };
    localStorage.setItem(REF_KEYS.SPEECH_PROFILE, JSON.stringify(updated));
    return updated;
  } catch {
    return {};
  }
}

export function resetSpeechProfileRatings() {
  try {
    localStorage.removeItem(REF_KEYS.SPEECH_PROFILE);
    return {};
  } catch {
    return {};
  }
}

// ==============================================================================
// 5 Vocal Foundations Progress Persistence
// ==============================================================================

const FOUNDATIONS_KEY = 'exec_voice_five_foundations_v1';

export function getVocalFoundationsProgress() {
  try {
    const raw = localStorage.getItem(FOUNDATIONS_KEY);
    return raw ? JSON.parse(raw) : { completedIds: [], practicedEmotions: [] };
  } catch {
    return { completedIds: [], practicedEmotions: [] };
  }
}

export function toggleFoundationCompleted(foundationId) {
  try {
    const current = getVocalFoundationsProgress();
    const exists = current.completedIds.includes(foundationId);
    const updated = {
      ...current,
      completedIds: exists
        ? current.completedIds.filter((id) => id !== foundationId)
        : [...current.completedIds, foundationId]
    };
    localStorage.setItem(FOUNDATIONS_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return { completedIds: [], practicedEmotions: [] };
  }
}

export function toggleEmotionPracticed(emotionId) {
  try {
    const current = getVocalFoundationsProgress();
    const exists = current.practicedEmotions.includes(emotionId);
    const updated = {
      ...current,
      practicedEmotions: exists
        ? current.practicedEmotions.filter((id) => id !== emotionId)
        : [...current.practicedEmotions, emotionId]
    };
    localStorage.setItem(FOUNDATIONS_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return { completedIds: [], practicedEmotions: [] };
  }
}

// ==============================================================================
// Full Local-First JSON Backup & Restore Portability (Allowlisted Progress Only)
// Explicitly excludes LLM API keys (exec_voice_llm_config_v1) and per-UID snapshots
// ==============================================================================

const ALLOWED_BACKUP_KEYS = new Set([
  STORAGE_KEYS.COMPLETED_DAYS,
  STORAGE_KEYS.COMPLETED_DAYS_BY_TRACK,
  STORAGE_KEYS.DAILY_TASKS,
  STORAGE_KEYS.STREAK,
  STORAGE_KEYS.LAST_PRACTICE,
  STORAGE_KEYS.SAVED_SCRIPTS,
  STORAGE_KEYS.TOTAL_MINUTES,
  STORAGE_KEYS.DAY_NOTES,
  STORAGE_KEYS.USER_PROFILE,
  VOCAB_KEYS.MASTERED_WORDS,
  VOCAB_KEYS.QUIZ_HISTORY,
  VOCAB_KEYS.CUSTOM_VOCAB,
  VOCAB_KEYS.DAILY_PRACTICE,
  REF_KEYS.MASTERED_TWISTERS,
  REF_KEYS.SPEECH_PROFILE,
  FOUNDATIONS_KEY,
  'exec_voice_personal_plan_v1',
  'exec_voice_onboarding_seen_v1',
  'exec_voice_curriculum_track_v1',
  'exec_voice_theme_mode_v1',
  'exec_voice_au_sp_report_v1',
  'exec_voice_custom_roles_v1',
  'exec_voice_active_profile_id_v1'
]);

export function exportAllProgressJson() {
  const payload = {
    app: 'ExecutiveVoice',
    version: 2,
    exportedAt: new Date().toISOString(),
    data: {}
  };
  try {
    ALLOWED_BACKUP_KEYS.forEach((key) => {
      const val = localStorage.getItem(key);
      if (val !== null) {
        payload.data[key] = val;
      }
    });
  } catch {
    // ignore
  }
  return JSON.stringify(payload, null, 2);
}

export function importAllProgressJson(jsonString) {
  try {
    const parsed = JSON.parse(jsonString);
    if (!parsed || typeof parsed.data !== 'object') {
      return { ok: false, error: 'Invalid backup file format.' };
    }
    let count = 0;
    Object.entries(parsed.data).forEach(([key, val]) => {
      if (ALLOWED_BACKUP_KEYS.has(key) && typeof val === 'string') {
        localStorage.setItem(key, val);
        count++;
      }
    });
    return { ok: true, restoredKeys: count };
  } catch {
    return { ok: false, error: 'Could not parse JSON backup file.' };
  }
}

// ==============================================================================
// Personal Onboarding Plan & Dual-Track Curriculum Persistence
// ==============================================================================

const PLAN_KEY = 'exec_voice_personal_plan_v1';
const ONBOARDING_SEEN_KEY = 'exec_voice_onboarding_seen_v1';
const TRACK_KEY = 'exec_voice_curriculum_track_v1';

export function getPersonalPlan() {
  try {
    const raw = localStorage.getItem(PLAN_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function savePersonalPlan(plan) {
  try {
    localStorage.setItem(PLAN_KEY, JSON.stringify(plan));
    localStorage.setItem(ONBOARDING_SEEN_KEY, 'true');
  } catch {
    // ignore
  }
  return plan;
}

export function hasSeenOnboarding() {
  try {
    return localStorage.getItem(ONBOARDING_SEEN_KEY) === 'true' || Boolean(localStorage.getItem(PLAN_KEY));
  } catch {
    return true;
  }
}

export function markOnboardingSeen() {
  try {
    localStorage.setItem(ONBOARDING_SEEN_KEY, 'true');
  } catch {
    // ignore
  }
}

export function getActiveTrack() {
  try {
    return localStorage.getItem(TRACK_KEY) || 'executive'; // 'executive' | 'career_mastery'
  } catch {
    return 'executive';
  }
}

export function saveActiveTrack(trackId) {
  try {
    localStorage.setItem(TRACK_KEY, trackId);
  } catch {
    // ignore
  }
  return trackId;
}
