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
    mode: 'work', // 'work' (cichy, przerywalny) | 'home' (audio, mówienie)
    flashcardMode: 'mix', // 'mix' (progresywny SRS) | 'flip' (szybkie) | 'type' (pisanie)
    theme: 'light',
    voiceAccent: 'en-GB',
    voiceRate: 0.9,
    activeModuleId: 1,
    moduleSteps: {}, // { "1": { cheat: true, cards: false, ... } }
    srs: {}, // { cardId: { reps, intervalDays, ease, dueAt, lastRating } }
    mistakes: {}, // { itemId: { id, kind, moduleId, wrongCount, fixStreak, lastWrongAt, lastFixedAt, lastSessionId } }
    activityByDay: {}, // { "YYYY-MM-DD": { minutes: number, sessions: number } }
    recentWins: [], // [{ text, ts, moduleId }]
    writingDrafts: {}, // { "1": "..." }
    writingMeta: {}, // { "1": { updatedAt, wordCount, completedAt } }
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
      ...parsed,
      mistakes:
        parsed.mistakes && typeof parsed.mistakes === 'object' && !Array.isArray(parsed.mistakes)
          ? parsed.mistakes
          : {},
      writingMeta:
        parsed.writingMeta && typeof parsed.writingMeta === 'object' && !Array.isArray(parsed.writingMeta)
          ? parsed.writingMeta
          : {}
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
    b1task: false,
    speaking: false,
    ...(state.moduleSteps[key] || {})
  };
}

export function getModuleCompletion(moduleId) {
  const steps = getModuleStepState(moduleId);
  const workSteps = MODULE_STEPS.filter((s) => s.mode === 'work');
  const doneCount = MODULE_STEPS.filter((s) => Boolean(steps[s.key])).length;
  const total = MODULE_STEPS.length;
  const workDoneCount = workSteps.filter((s) => Boolean(steps[s.key])).length;
  const workTotal = workSteps.length;
  const workComplete = workDoneCount === workTotal;
  const speakingDone = Boolean(steps.speaking);
  const waitingForSpeaking = workComplete && !speakingDone;

  // 70% silent work (15+15+20+20) + 30% speaking = 100%
  const totalWeight = MODULE_STEPS.reduce((sum, s) => sum + (s.weight || 20), 0);
  const earnedWeight = MODULE_STEPS.reduce((sum, s) => sum + (steps[s.key] ? s.weight || 20 : 0), 0);
  const weightedPercent = totalWeight ? Math.round((earnedWeight / totalWeight) * 100) : 0;

  return {
    doneCount,
    total,
    workDoneCount,
    workTotal,
    workComplete,
    speakingDone,
    waitingForSpeaking,
    percent: weightedPercent,
    weightedPercent,
    isComplete: doneCount === total
  };
}

/**
 * Returns modules ready to be spoken aloud in Home / headphones mode:
 * - all modules whose silent 4/4 part is done (waitingForSpeaking), plus
 * - any earlier module (< activeModuleId) that has started progress but no speaking yet.
 */
export function getSpeakingBacklog() {
  const list = [];
  for (const mod of MODULES) {
    const comp = getModuleCompletion(mod.id);
    if (comp.speakingDone) continue;
    if (comp.waitingForSpeaking || (mod.id < state.activeModuleId && comp.doneCount > 0)) {
      list.push(mod);
    }
  }
  return list;
}

export function markModuleStepDone(moduleId, stepKey, winLabel, minutes = 3) {
  const key = String(moduleId);
  const prev = getModuleStepState(moduleId);
  const wasDone = Boolean(prev[stepKey]);

  const nextWritingMeta =
    stepKey === 'b1task'
      ? {
          ...(state.writingMeta || {}),
          [key]: {
            ...(state.writingMeta?.[key] || {}),
            completedAt: Date.now(),
            updatedAt: Date.now()
          }
        }
      : state.writingMeta || {};

  state = {
    ...state,
    moduleSteps: {
      ...state.moduleSteps,
      [key]: {
        ...prev,
        [stepKey]: true
      }
    },
    writingMeta: nextWritingMeta
  };

  // Auto-advance activeModuleId:
  // 1) If current module reached full 5/5 -> advance to next incomplete module.
  // 2) If user just closed the 4/4 silent work part of the current module -> advance
  //    smoothly to the next module with pending silent work (while this module enters
  //    the "Do przegadania" queue until its 30% speaking step is completed).
  if (Number(moduleId) === Number(state.activeModuleId)) {
    const comp = getModuleCompletion(moduleId);
    const stepMeta = MODULE_STEPS.find((s) => s.key === stepKey);
    if (comp.isComplete) {
      const nextMod = MODULES.find((m) => m.id > Number(moduleId) && !getModuleCompletion(m.id).isComplete);
      if (nextMod) {
        state = { ...state, activeModuleId: nextMod.id };
      }
    } else if (stepMeta?.mode === 'work' && comp.workComplete) {
      const nextWorkMod =
        MODULES.find((m) => m.id > Number(moduleId) && !getModuleCompletion(m.id).workComplete) ||
        MODULES.find((m) => m.id !== Number(moduleId) && !getModuleCompletion(m.id).workComplete);
      if (nextWorkMod) {
        state = { ...state, activeModuleId: nextWorkMod.id };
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
  const key = String(moduleId);
  const trimmed = String(text || '').trim();
  const wordCount = trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
  const prevMeta = state.writingMeta?.[key] || {};
  state = {
    ...state,
    writingDrafts: {
      ...state.writingDrafts,
      [key]: text
    },
    writingMeta: {
      ...(state.writingMeta || {}),
      [key]: {
        ...prevMeta,
        wordCount,
        updatedAt: Date.now()
      }
    }
  };
  saveState();
}

export function saveWritingEvaluation(moduleId, score, passed) {
  const key = String(moduleId);
  const prevMeta = state.writingMeta?.[key] || {};
  const bestScore =
    typeof prevMeta.bestScore === 'number' ? Math.max(prevMeta.bestScore, score) : score;
  state = {
    ...state,
    writingMeta: {
      ...(state.writingMeta || {}),
      [key]: {
        ...prevMeta,
        lastScore: score,
        bestScore,
        lastPassed: Boolean(passed),
        checkedAt: Date.now(),
        updatedAt: prevMeta.updatedAt || Date.now()
      }
    }
  };
  saveState();
}

export function getSavedWritings() {
  const list = [];
  for (const mod of MODULES) {
    const key = String(mod.id);
    const text = String(state.writingDrafts?.[key] || '').trim();
    const done = Boolean(getModuleStepState(mod.id).b1task);
    if (!text && !done) continue;
    const meta = state.writingMeta?.[key] || {};
    const wordCount = text ? text.split(/\s+/).filter(Boolean).length : 0;
    list.push({
      module: mod,
      text,
      wordCount,
      done,
      lastScore: typeof meta.lastScore === 'number' ? meta.lastScore : null,
      bestScore: typeof meta.bestScore === 'number' ? meta.bestScore : null,
      updatedAt: meta.updatedAt || meta.completedAt || 0,
      completedAt: meta.completedAt || 0
    });
  }
  list.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0) || a.module.id - b.module.id);
  return list;
}

export function getOverallProgress() {
  const totalSteps = MODULES.length * MODULE_STEPS.length;
  let completedSteps = 0;
  let completedModules = 0;
  let silentDoneModules = 0;
  let speakingDoneModules = 0;
  let weightedSum = 0;

  for (const mod of MODULES) {
    const comp = getModuleCompletion(mod.id);
    completedSteps += comp.doneCount;
    weightedSum += comp.weightedPercent;
    if (comp.isComplete) completedModules += 1;
    if (comp.workComplete) silentDoneModules += 1;
    if (comp.speakingDone) speakingDoneModules += 1;
  }

  const allCards = getAllCards();
  let masteredCards = 0;
  let startedCards = 0;
  for (const c of allCards) {
    const rec = state.srs[c.id];
    if (rec && rec.reps >= 1) startedCards += 1;
    if (rec && rec.intervalDays >= 3) masteredCards += 1;
  }

  // B1 readiness blends weighted curriculum progress (70% silent / 30% speaking) + mastered SRS phrases
  const weightedRatio = MODULES.length ? weightedSum / (MODULES.length * 100) : 0;
  const srsRatio = allCards.length ? masteredCards / allCards.length : 0;
  const readinessPercent = Math.min(100, Math.round((weightedRatio * 0.78 + srsRatio * 0.22) * 100));

  return {
    completedSteps,
    totalSteps,
    completedModules,
    silentDoneModules,
    speakingDoneModules,
    speakingBacklogCount: getSpeakingBacklog().length,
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
  const workSteps = MODULE_STEPS.filter((s) => s.mode === 'work');
  const speakingStep = MODULE_STEPS.find((s) => s.key === 'speaking') || MODULE_STEPS[MODULE_STEPS.length - 1];

  if (mode === 'home') {
    // In Home mode, prioritize the oldest module waiting in the Speaking Backlog first!
    const backlog = getSpeakingBacklog();
    if (backlog.length > 0) {
      return {
        module: backlog[0],
        step: speakingStep,
        isBacklog: true,
        reason: `Część cicha ${backlog[0].code} jest już gotowa — 8 min na głos domknie ten moduł na zielone 100%.`
      };
    }

    if (!steps.speaking) {
      return {
        module: activeMod,
        step: speakingStep,
        isBacklog: false,
        reason: 'Sesja domowa z odsłuchem i mówieniem na głos — warta 30% całego modułu.'
      };
    }

    const nextNeedSpeak = MODULES.find((m) => !getModuleStepState(m.id).speaking);
    if (nextNeedSpeak) {
      return {
        module: nextNeedSpeak,
        step: speakingStep,
        isBacklog: false,
        reason: `Następny moduł do przegadania na głos (${nextNeedSpeak.code}).`
      };
    }
  } else {
    // Work (silent) mode: never hard-block on Home speaking — advance smoothly through silent steps
    const nextWorkInActive = workSteps.find((s) => !steps[s.key]);
    if (nextWorkInActive) {
      return {
        module: activeMod,
        step: nextWorkInActive,
        isBacklog: false,
        reason: 'Cichy krok do zrobienia w pracy · zapis po każdym kliknięciu.'
      };
    }

    // Active module's silent work is 4/4 done -> pick next module with pending silent work
    const nextWorkMod =
      MODULES.find((m) => m.id > activeMod.id && !getModuleCompletion(m.id).workComplete) ||
      MODULES.find((m) => !getModuleCompletion(m.id).workComplete);

    if (nextWorkMod) {
      const nSteps = getModuleStepState(nextWorkMod.id);
      const nStep = workSteps.find((s) => !nSteps[s.key]) || workSteps[0];
      return {
        module: nextWorkMod,
        step: nStep,
        isBacklog: false,
        reason: `Cicha część ${activeMod.code} gotowa — idź dalej w ciszy, a mówienie czeka w kolejce domowej.`
      };
    }
  }

  // Fallback: any incomplete step anywhere
  const firstOpen = MODULES.find((m) => !getModuleCompletion(m.id).isComplete);
  if (firstOpen) {
    const fSteps = getModuleStepState(firstOpen.id);
    const fStep = MODULE_STEPS.find((s) => s.mode === mode && !fSteps[s.key]) || MODULE_STEPS.find((s) => !fSteps[s.key]);
    return {
      module: firstOpen,
      step: fStep,
      isBacklog: fStep.key === 'speaking',
      reason: 'Ostatni brakujący element na Twojej mapie do B1.'
    };
  }

  // Everything finished!
  return {
    module: MODULES[MODULES.length - 1],
    step: speakingStep,
    isBacklog: false,
    reason: 'Ukończyłeś całą mapę B1! Utrwalaj płynność powtórkami SRS, słabymi punktami i Checkpointem B1.'
  };
}

// ============================================================================
// WEAK-POINTS ERROR TRACKER (100% local adaptive practice, 2-streak graduation)
// ============================================================================
export function recordMistake(itemId, kind, moduleId) {
  if (!itemId) return;
  const prev = state.mistakes?.[itemId];
  state = {
    ...state,
    mistakes: {
      ...(state.mistakes || {}),
      [itemId]: {
        id: itemId,
        kind: kind || prev?.kind || 'quiz',
        moduleId: Number(moduleId) || prev?.moduleId || 1,
        wrongCount: (prev?.wrongCount || 0) + 1,
        fixStreak: 0,
        lastWrongAt: Date.now(),
        lastFixedAt: prev?.lastFixedAt || 0,
        lastSessionId: null
      }
    }
  };
  saveState();
}

/**
 * Records a correct answer for a tracked mistake.
 * Requires 2 correct answers in SEPARATE sessions/attempts to graduate and leave the queue.
 */
export function recordCorrect(itemId, sessionToken = null) {
  if (!itemId || !state.mistakes?.[itemId]) {
    return { tracked: false, graduated: false, fixStreak: 0 };
  }
  const prev = state.mistakes[itemId];
  // Prevent retrying inside the exact same attempt from counting twice
  if (sessionToken && prev.lastSessionId === sessionToken) {
    return { tracked: true, graduated: false, fixStreak: prev.fixStreak };
  }

  const nextStreak = (prev.fixStreak || 0) + 1;
  const nextMistakes = { ...state.mistakes };

  if (nextStreak >= 2) {
    delete nextMistakes[itemId];
    state = { ...state, mistakes: nextMistakes };
    saveState();
    return { tracked: true, graduated: true, fixStreak: 2 };
  }

  nextMistakes[itemId] = {
    ...prev,
    fixStreak: nextStreak,
    lastFixedAt: Date.now(),
    lastSessionId: sessionToken || `s_${Date.now()}`
  };
  state = { ...state, mistakes: nextMistakes };
  saveState();
  return { tracked: true, graduated: false, fixStreak: nextStreak };
}

export function getActiveMistakes(limit = 50) {
  const entries = Object.values(state.mistakes || {});
  entries.sort((a, b) => {
    // Unfixed errors (fixStreak 0) come before 1/2-fixed errors
    if ((a.fixStreak || 0) !== (b.fixStreak || 0)) {
      return (a.fixStreak || 0) - (b.fixStreak || 0);
    }
    // Higher repeat-mistake count comes first
    if ((b.wrongCount || 0) !== (a.wrongCount || 0)) {
      return (b.wrongCount || 0) - (a.wrongCount || 0);
    }
    // Oldest untouched comes first
    return (a.lastFixedAt || a.lastWrongAt || 0) - (b.lastFixedAt || b.lastWrongAt || 0);
  });
  return entries.slice(0, limit);
}

export function getWeakModuleSummary() {
  const active = getActiveMistakes(200);
  const counts = new Map();
  for (const m of active) {
    counts.set(m.moduleId, (counts.get(m.moduleId) || 0) + 1);
  }
  const byModule = [...counts.entries()]
    .map(([modId, count]) => {
      const mod = getModuleById(modId);
      return { moduleId: mod.id, code: mod.code, title: mod.title, count };
    })
    .sort((a, b) => b.count - a.count || a.moduleId - b.moduleId);

  return {
    total: active.length,
    byModule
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
    mistakes:
      parsed.mistakes && typeof parsed.mistakes === 'object' && !Array.isArray(parsed.mistakes)
        ? parsed.mistakes
        : defaults.mistakes,
    activityByDay:
      parsed.activityByDay && typeof parsed.activityByDay === 'object' && !Array.isArray(parsed.activityByDay)
        ? parsed.activityByDay
        : defaults.activityByDay,
    writingDrafts:
      parsed.writingDrafts && typeof parsed.writingDrafts === 'object' && !Array.isArray(parsed.writingDrafts)
        ? parsed.writingDrafts
        : defaults.writingDrafts,
    writingMeta:
      parsed.writingMeta && typeof parsed.writingMeta === 'object' && !Array.isArray(parsed.writingMeta)
        ? parsed.writingMeta
        : defaults.writingMeta,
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
