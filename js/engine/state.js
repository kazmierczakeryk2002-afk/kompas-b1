import { MODULES, MODULE_STEPS, getModuleById, getAllCards } from '../data/curriculum.js';

const STORAGE_KEY = 'kompas_b1_state_v1';

export function todayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createDefaultState() {
  return {
    version: 1,
    mode: 'work', // 'work' (cichy, przerywalny) | 'home' (audio, mówienie, B1)
    theme: 'light',
    voiceAccent: 'en-GB',
    voiceRate: 0.9,
    activeModuleId: 1,
    moduleSteps: {}, // { "1": { cheat: true, cards: false, ... } }
    srs: {}, // { cardId: { reps, intervalDays, ease, dueAt, lastRating } }
    activityByDay: {}, // { "YYYY-MM-DD": { minutes: number, sessions: number } }
    recentWins: [], // [{ text, ts, moduleId }]
    writingDrafts: {}, // { "1": "..." }
    resumableSession: null, // { type, moduleId, label, progressText, data, updatedAt }
    mockBestScore: null,
    totalMinutes: 0,
    totalSessions: 0,
    installDismissed: false
  };
}

let state = loadState();
const listeners = new Set();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    return {
      ...createDefaultState(),
      ...parsed
    };
  } catch {
    return createDefaultState();
  }
}

export function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Safari private mode fallback: keep in-memory state working
  }
  listeners.forEach((fn) => fn(state));
}

export function getState() {
  return state;
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function updateState(patch) {
  state = { ...state, ...patch };
  saveState();
}

export function getModuleStepState(moduleId) {
  const key = String(moduleId);
  return {
    cheat: false,
    cards: false,
    drill: false,
    speaking: false,
    b1task: false,
    ...(state.moduleSteps[key] || {})
  };
}

export function getModuleCompletion(moduleId) {
  const steps = getModuleStepState(moduleId);
  const doneCount = MODULE_STEPS.filter((s) => Boolean(steps[s.key])).length;
  const total = MODULE_STEPS.length;
  return {
    doneCount,
    total,
    percent: Math.round((doneCount / total) * 100),
    isComplete: doneCount === total
  };
}

export function markModuleStepDone(moduleId, stepKey, winLabel, minutes = 3) {
  const key = String(moduleId);
  const prev = getModuleStepState(moduleId);
  const wasDone = Boolean(prev[stepKey]);

  state = {
    ...state,
    moduleSteps: {
      ...state.moduleSteps,
      [key]: {
        ...prev,
        [stepKey]: true
      }
    }
  };

  // Auto-advance activeModuleId if current module just reached 5/5
  if (Number(moduleId) === Number(state.activeModuleId)) {
    const comp = getModuleCompletion(moduleId);
    if (comp.isComplete) {
      const nextMod = MODULES.find((m) => m.id > Number(moduleId) && !getModuleCompletion(m.id).isComplete);
      if (nextMod) {
        state = { ...state, activeModuleId: nextMod.id };
      }
    }
  }

  logActivity(minutes, winLabel || null, moduleId, !wasDone);
}

export function toggleModuleStep(moduleId, stepKey) {
  const key = String(moduleId);
  const prev = getModuleStepState(moduleId);
  const nextVal = !prev[stepKey];
  state = {
    ...state,
    moduleSteps: {
      ...state.moduleSteps,
      [key]: {
        ...prev,
        [stepKey]: nextVal
      }
    }
  };
  saveState();
  return nextVal;
}

export function logActivity(minutes = 2, winText = null, moduleId = null, addWin = true) {
  const day = todayKey();
  const prevDay = state.activityByDay[day] || { minutes: 0, sessions: 0 };
  const nextActivity = {
    ...state.activityByDay,
    [day]: {
      minutes: prevDay.minutes + Math.max(1, Math.round(minutes)),
      sessions: prevDay.sessions + 1
    }
  };

  let nextWins = state.recentWins;
  if (winText && addWin) {
    nextWins = [
      {
        text: winText,
        ts: Date.now(),
        moduleId
      },
      ...state.recentWins
    ].slice(0, 25);
  }

  state = {
    ...state,
    activityByDay: nextActivity,
    recentWins: nextWins,
    totalMinutes: (state.totalMinutes || 0) + Math.max(1, Math.round(minutes)),
    totalSessions: (state.totalSessions || 0) + 1
  };
  saveState();
}

export function setResumableSession(session) {
  state = {
    ...state,
    resumableSession: session
      ? {
          ...session,
          updatedAt: Date.now()
        }
      : null
  };
  saveState();
}

export function saveWritingDraft(moduleId, text) {
  state = {
    ...state,
    writingDrafts: {
      ...state.writingDrafts,
      [String(moduleId)]: text
    }
  };
  saveState();
}

export function getOverallProgress() {
  const totalSteps = MODULES.length * MODULE_STEPS.length;
  let completedSteps = 0;
  let completedModules = 0;

  for (const mod of MODULES) {
    const comp = getModuleCompletion(mod.id);
    completedSteps += comp.doneCount;
    if (comp.isComplete) completedModules += 1;
  }

  const allCards = getAllCards();
  let masteredCards = 0;
  let startedCards = 0;
  for (const c of allCards) {
    const rec = state.srs[c.id];
    if (rec && rec.reps >= 1) startedCards += 1;
    if (rec && rec.intervalDays >= 3) masteredCards += 1;
  }

  // B1 readiness blends curriculum steps (75%) + mastered SRS phrases (25%)
  const stepRatio = totalSteps ? completedSteps / totalSteps : 0;
  const srsRatio = allCards.length ? masteredCards / allCards.length : 0;
  const readinessPercent = Math.min(100, Math.round((stepRatio * 0.78 + srsRatio * 0.22) * 100));

  return {
    completedSteps,
    totalSteps,
    completedModules,
    totalModules: MODULES.length,
    startedCards,
    masteredCards,
    totalCards: allCards.length,
    readinessPercent
  };
}

export function getLast7DaysRhythm() {
  const days = [];
  const dayNames = ['Nd', 'Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'Sb'];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const key = todayKey(d);
    const rec = state.activityByDay[key] || { minutes: 0, sessions: 0 };
    days.push({
      key,
      label: dayNames[d.getDay()],
      minutes: rec.minutes,
      sessions: rec.sessions,
      isToday: i === 0
    });
  }
  return days;
}

export function getRecommendedAction(mode = state.mode) {
  const activeMod = getModuleById(state.activeModuleId);
  const steps = getModuleStepState(activeMod.id);

  // Pick next incomplete step matching the selected mode first
  const modeSteps = MODULE_STEPS.filter((s) => s.mode === mode);
  const nextInMode = modeSteps.find((s) => !steps[s.key]);

  if (nextInMode) {
    return {
      module: activeMod,
      step: nextInMode,
      reason:
        mode === 'work'
          ? 'Cichy krok do zrobienia w 2–4 minuty · zapis po każdym kliknięciu'
          : 'Sesja domowa z odsłuchem i praktyką na głos · 8–15 min'
    };
  }

  // All steps for this mode in current module are done!
  // Check if any step in the OTHER mode remains in current module
  const otherIncomplete = MODULE_STEPS.find((s) => !steps[s.key]);
  if (otherIncomplete && mode === 'work') {
    // In work mode, suggest silent sprint/SRS or peeking at next module's cheat sheet
    const nextMod = MODULES.find((m) => m.id === activeMod.id + 1);
    if (nextMod && !getModuleStepState(nextMod.id).cheat) {
      return {
        module: nextMod,
        step: MODULE_STEPS[0],
        reason: `Cicha część Modułu ${activeMod.id} jest już zrobiona — możesz w pracy zerknąć na ściągawkę Modułu ${nextMod.id}, a wieczorem domknąć audio z Modułu ${activeMod.id}.`
      };
    }
  }

  if (otherIncomplete) {
    return {
      module: activeMod,
      step: otherIncomplete,
      reason: 'Ostatni brakujący element, żeby zamknąć ten moduł na 100%.'
    };
  }

  // Find first incomplete module anywhere
  const firstOpen = MODULES.find((m) => !getModuleCompletion(m.id).isComplete);
  if (firstOpen) {
    const fSteps = getModuleStepState(firstOpen.id);
    const fStep = MODULE_STEPS.find((s) => s.mode === mode && !fSteps[s.key]) || MODULE_STEPS.find((s) => !fSteps[s.key]);
    return {
      module: firstOpen,
      step: fStep,
      reason: 'Kolejny moduł na Twojej mapie do B1.'
    };
  }

  // Everything finished!
  return {
    module: MODULES[MODULES.length - 1],
    step: MODULE_STEPS[4],
    reason: 'Ukończyłeś całą mapę B1! Utrwalaj płynność powtórkami SRS i Checkpointem B1.'
  };
}

export function exportStateJson(compact = false) {
  return compact ? JSON.stringify(state) : JSON.stringify(state, null, 2);
}

export function importStateJson(rawJson) {
  const trimmed = String(rawJson || '').trim();
  if (!trimmed) {
    throw new Error('Brak danych — najpierw skopiuj postępy w Safari.');
  }

  let parsed;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    throw new Error('Nieprawidłowy kod kopii — skopiuj dane przyciskiem „Kopiuj postępy do schowka”.');
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) || !('activeModuleId' in parsed)) {
    throw new Error('To nie jest prawidłowa kopia zapasowa Kompas B1.');
  }

  const defaults = createDefaultState();
  const modId = Number(parsed.activeModuleId);

  state = {
    ...defaults,
    ...parsed,
    activeModuleId:
      Number.isFinite(modId) && modId >= 1 && modId <= MODULES.length ? modId : defaults.activeModuleId,
    moduleSteps:
      parsed.moduleSteps && typeof parsed.moduleSteps === 'object' && !Array.isArray(parsed.moduleSteps)
        ? parsed.moduleSteps
        : defaults.moduleSteps,
    srs:
      parsed.srs && typeof parsed.srs === 'object' && !Array.isArray(parsed.srs)
        ? parsed.srs
        : defaults.srs,
    activityByDay:
      parsed.activityByDay && typeof parsed.activityByDay === 'object' && !Array.isArray(parsed.activityByDay)
        ? parsed.activityByDay
        : defaults.activityByDay,
    writingDrafts:
      parsed.writingDrafts && typeof parsed.writingDrafts === 'object' && !Array.isArray(parsed.writingDrafts)
        ? parsed.writingDrafts
        : defaults.writingDrafts,
    recentWins: Array.isArray(parsed.recentWins) ? parsed.recentWins : defaults.recentWins,
    resumableSession:
      parsed.resumableSession && typeof parsed.resumableSession === 'object' && !Array.isArray(parsed.resumableSession)
        ? parsed.resumableSession
        : null
  };
  saveState();
  return state;
}

export function resetAllProgress() {
  const keepTheme = state.theme;
  const keepVoiceAccent = state.voiceAccent;
  const keepVoiceRate = state.voiceRate;
  state = {
    ...createDefaultState(),
    theme: keepTheme,
    voiceAccent: keepVoiceAccent,
    voiceRate: keepVoiceRate
  };
  saveState();
}

export function formatRelativeTime(ts) {
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'przed chwilą';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} min temu`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `${diffH} godz. temu`;
  const diffD = Math.floor(diffH / 24);
  if (diffD === 1) return 'wczoraj';
  return `${diffD} dni temu`;
}
