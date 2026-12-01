// 本機學習進度與設定儲存（LocalStorage）

const STORAGE_KEY = 'ai_japanese_learning_v1';

const DEFAULT_STATE = {
  unlockedLevelIndex: 0,   // 0=入門(五十音), 1=N5, 2=N4, 3=N3, 4=N2, 5=N1
  passedExams: [],         // 已通過晉級考的等級 ID，例如 ['starter', 'N5']
  masteredKana: [],        // 已熟練的平假名陣列，如 ['あ', 'い']
  reviewKana: [],          // 標記需複習的假名
  mistakes: [],            // 錯題紀錄 [{ jp, romaji, zh, count }]
  streak: 1,               // 連續學習天數
  lastStudyDate: null,     // YYYY-MM-DD
  todayActions: 0,         // 今日完成練習次數
  settings: {
    speed: 0.8,
    pitch: 1.0,
    hideRomaji: false,
    voiceName: '',
    geminiApiKey: ''
  }
};

function getTodayStr() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = structuredClone(DEFAULT_STATE);
      fresh.lastStudyDate = getTodayStr();
      saveState(fresh);
      return fresh;
    }
    const parsed = JSON.parse(raw);
    const merged = {
      ...structuredClone(DEFAULT_STATE),
      ...parsed,
      settings: {
        ...DEFAULT_STATE.settings,
        ...(parsed.settings || {})
      }
    };
    updateStreakIfNeeded(merged);
    return merged;
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn('無法儲存學習進度至 localStorage:', err);
  }
}

function updateStreakIfNeeded(state) {
  const today = getTodayStr();
  if (state.lastStudyDate === today) return;

  if (state.lastStudyDate) {
    const prev = new Date(state.lastStudyDate + 'T00:00:00');
    const curr = new Date(today + 'T00:00:00');
    const diffDays = Math.round((curr - prev) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      state.streak = (state.streak || 0) + 1;
    } else if (diffDays > 1) {
      state.streak = 1;
    }
  } else {
    state.streak = 1;
  }
  state.todayActions = 0;
  state.lastStudyDate = today;
  saveState(state);
}

export function recordStudyAction(state, amount = 1) {
  updateStreakIfNeeded(state);
  state.todayActions = (state.todayActions || 0) + amount;
  saveState(state);
}

export function toggleMasteredKana(state, hira) {
  const idx = state.masteredKana.indexOf(hira);
  if (idx >= 0) {
    state.masteredKana.splice(idx, 1);
  } else {
    state.masteredKana.push(hira);
    // 若已在複習清單中則移除
    state.reviewKana = state.reviewKana.filter(k => k !== hira);
  }
  recordStudyAction(state, 1);
  saveState(state);
  return state.masteredKana.includes(hira);
}

export function addMistake(state, item) {
  const existing = state.mistakes.find(m => m.jp === item.jp);
  if (existing) {
    existing.count += 1;
  } else {
    state.mistakes.unshift({ ...item, count: 1 });
  }
  if (state.mistakes.length > 40) {
    state.mistakes = state.mistakes.slice(0, 40);
  }
  saveState(state);
}

export function clearMistake(state, jp) {
  state.mistakes = state.mistakes.filter(m => m.jp !== jp);
  saveState(state);
}

export function passPromotionExam(state, levelId, levelIndex) {
  if (!state.passedExams.includes(levelId)) {
    state.passedExams.push(levelId);
  }
  const nextIndex = Math.min(5, levelIndex + 1);
  if (nextIndex > (state.unlockedLevelIndex || 0)) {
    state.unlockedLevelIndex = nextIndex;
  }
  recordStudyAction(state, 5);
  saveState(state);
}

export function resetAllProgress() {
  localStorage.removeItem(STORAGE_KEY);
  return loadState();
}
