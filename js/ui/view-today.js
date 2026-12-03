import { PHASES, MODULE_STEPS, getModuleById } from '../data/curriculum.js';
import {
  getState,
  updateState,
  getModuleStepState,
  getModuleCompletion,
  getOverallProgress,
  getLast7DaysRhythm,
  getRecommendedAction,
  setResumableSession,
  formatRelativeTime
} from '../engine/state.js';
import { getDueCount } from '../engine/srs.js';
import { esc, icon, plPlural } from './icons.js';

function isRunningStandalone() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
}

export function renderTodayView(container, nav) {
  const state = getState();
  const mode = state.mode;
  const activeMod = getModuleById(state.activeModuleId);
  const activePhase = PHASES.find((p) => p.id === activeMod.phaseId) || PHASES[0];
  const stepStates = getModuleStepState(activeMod.id);
  const modComp = getModuleCompletion(activeMod.id);
  const rec = getRecommendedAction(mode);
  const progress = getOverallProgress();
  const dueCount = getDueCount();
  const rhythm = getLast7DaysRhythm();
  const maxDayMin = Math.max(15, ...rhythm.map((d) => d.minutes));
  const todayMin = rhythm[rhythm.length - 1]?.minutes || 0;

  const isNextDifferentModule = rec.module.id !== activeMod.id;
  const primaryBtnClass = mode === 'work' ? 'btn-work' : 'btn-home';
  const primaryLabel = isNextDifferentModule
    ? `Dalej (M${String(rec.module.id).padStart(2, '0')}): ${rec.step.short}`
    : `Zacznij teraz: ${rec.step.title}`;

  const showInstallHint = !state.installDismissed && !isRunningStandalone();

  container.innerHTML = `
    <div class="view-enter stack-md">
      <!-- Page Heading + Mode Switcher -->
      <div>
        <h1 class="page-title">Plan na teraz</h1>
        <p class="page-lead">Wybierz gdzie jesteś — aplikacja dobierze jeden konkretny krok bez zgadywania.</p>
      </div>

      <div class="mode-switch" role="radiogroup" aria-label="Tryb nauki">
        <button id="switch-mode-work" class="mode-option ${mode === 'work' ? 'active' : ''}" data-mode="work" type="button" role="radio" aria-checked="${mode === 'work'}">
          <span class="mode-option-top">${icon('briefcase', 16)} W pracy · Cichy</span>
          <span class="mode-option-sub">5–10 min · bez audio · przerwiesz w sekundzie</span>
        </button>
        <button id="switch-mode-home" class="mode-option ${mode === 'home' ? 'active' : ''}" data-mode="home" type="button" role="radio" aria-checked="${mode === 'home'}">
          <span class="mode-option-top">${icon('headphones', 16)} W domu · Focus</span>
          <span class="mode-option-sub">15–20 min · lektor, mówienie i zadania B1</span>
        </button>
      </div>

      ${
        state.resumableSession
          ? `
        <div class="resume-banner" id="resume-banner">
          <div class="resume-banner-text">
            <span class="resume-banner-title">Masz zapisane przerwane ćwiczenie</span>
            <span class="resume-banner-sub">${esc(state.resumableSession.label)} · ${esc(state.resumableSession.progressText)}</span>
          </div>
          <div class="row-gap">
            <button id="btn-resume-session" class="btn btn-sm btn-work" type="button">Wznów</button>
            <button id="btn-discard-session" class="btn btn-sm btn-ghost" type="button" aria-label="Porzuć zapisane ćwiczenie">×</button>
          </div>
        </div>
      `
          : ''
      }

      <!-- Hero Action Card -->
      <section class="card-hero" data-mode="${mode}" aria-label="Aktualny moduł i następny krok">
        <div class="card-hero-accent-bar"></div>

        <div class="row-between" style="margin-bottom: 10px;">
          <span class="tag tag-mono ${mode === 'work' ? 'tag-work' : 'tag-home'}">
            ${esc(activePhase.kicker)} · MODUŁ ${activeMod.id}/12
          </span>
          <span class="tag">${esc(activeMod.b1Tag)}</span>
        </div>

        <h2 style="font-size: 1.15rem; font-weight: 800; letter-spacing: -0.02em; line-height: 1.3;">
          ${esc(activeMod.title)}
        </h2>
        <p style="font-size: 0.85rem; color: var(--ink-secondary); margin-top: 5px;">
          ${esc(activeMod.subtitle)}
        </p>

        <div style="margin-top: 12px;">
          <div class="row-between" style="margin-bottom: 5px; font-size: 0.76rem; color: var(--ink-tertiary); font-weight: 700;">
            <span>Postęp tego modułu</span>
            <span style="font-family: var(--font-mono);">${modComp.doneCount}/5 kroków (${modComp.percent}%)</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill ${modComp.isComplete ? 'is-success' : mode === 'work' ? 'is-work' : 'is-home'}" style="width: ${modComp.percent}%"></div>
          </div>
        </div>

        <div class="step-checklist">
          ${MODULE_STEPS.map((step) => {
            const done = Boolean(stepStates[step.key]);
            const isRecommended = rec.module.id === activeMod.id && rec.step.key === step.key;
            const stepTag = step.mode === 'work' ? 'Cichy' : 'Dom';
            return `
              <button
                class="step-row ${done ? 'is-done' : ''} ${isRecommended ? 'is-next' : ''}"
                data-step-key="${step.key}"
                data-step-mode="${step.mode}"
                type="button"
              >
                <span class="step-check">${icon('check', 13)}</span>
                <span class="step-info">
                  <div class="step-title">${esc(step.title)}</div>
                  <div class="step-meta">${esc(stepTag)} · ${esc(step.duration)} · ${esc(step.desc)}</div>
                </span>
                <span style="color: var(--ink-tertiary); display: inline-flex;">${icon('chevronRight', 16)}</span>
              </button>
            `;
          }).join('')}
        </div>

        <p style="font-size: 0.78rem; color: var(--ink-secondary); margin-bottom: 11px;">
          ${esc(rec.reason)}
        </p>

        <button id="btn-primary-next" class="btn btn-full ${primaryBtnClass}" type="button">
          <span>${esc(primaryLabel)}</span>
          ${icon('arrowRight', 18)}
        </button>

        <div class="row-between" style="margin-top: 10px;">
          <button id="btn-open-active-mod" class="btn btn-sm btn-ghost" type="button">Pełny widok modułu</button>
          <button id="btn-change-module" class="btn btn-sm btn-ghost" type="button">Zmień etap / moduł</button>
        </div>
      </section>

      <!-- 2 Clean Companion Cards -->
      <div class="metric-grid">
        <button id="tile-srs" class="metric-card card-interactive" type="button">
          <span class="metric-label">Powtórki zdań (SRS)</span>
          <span class="metric-value">${dueCount > 0 ? dueCount : '0'}</span>
          <span class="metric-sub">${dueCount > 0 ? 'do odświeżenia dziś · 3 min' : 'na dziś wszystko gotowe'}</span>
        </button>

        <button id="tile-readiness" class="metric-card card-interactive" type="button">
          <span class="metric-label">Gotowość do B1</span>
          <span class="metric-value">${progress.readinessPercent}%</span>
          <span class="metric-sub">Za Tobą ${progress.completedModules}/12 modułów · ${plPlural(progress.masteredCards, 'zdanie', 'zdania', 'zdań')}</span>
        </button>
      </div>

      <!-- 7-Day Calm Rhythm -->
      <section class="card" aria-label="Twój rytm ostatnich 7 dni">
        <div class="row-between">
          <div>
            <h2 style="font-size: 0.96rem; font-weight: 800; letter-spacing: -0.015em;">Spokojny rytm (7 dni)</h2>
            <p style="font-size: 0.78rem; color: var(--ink-secondary); margin-top: 2px;">
              Dziś: <strong>${todayMin} min</strong> · Łącznie za Tobą: <strong>${state.totalMinutes || 0} min</strong> (${plPlural(state.totalSessions || 0, 'sesja', 'sesje', 'sesji')})
            </p>
          </div>
          <span class="tag tag-accent">${progress.completedSteps}/${progress.totalSteps} kroków</span>
        </div>

        <div class="rhythm-days" role="img" aria-label="Aktywność z ostatnich 7 dni">
          ${rhythm
            .map((day) => {
              const hPct = day.minutes > 0 ? Math.max(18, Math.min(100, Math.round((day.minutes / maxDayMin) * 100))) : 0;
              return `
                <div class="rhythm-day ${day.isToday ? 'is-today' : ''}" title="${day.label}: ${day.minutes} min">
                  <div class="rhythm-bar-wrap">
                    <div class="rhythm-bar" style="height: ${hPct}%"></div>
                  </div>
                  <span class="rhythm-label">${day.label}</span>
                </div>
              `;
            })
            .join('')}
        </div>
      </section>

      <!-- Recent Completed Wins (Concrete Proof of Progress) -->
      <section class="card" aria-label="Co już za Tobą">
        <div class="row-between" style="margin-bottom: 10px;">
          <h2 style="font-size: 0.96rem; font-weight: 800; letter-spacing: -0.015em;">Co już za Tobą</h2>
          ${state.mockBestScore !== null ? `<span class="tag tag-success">Checkpoint B1: ${state.mockBestScore}/10</span>` : ''}
        </div>

        ${
          state.recentWins.length
            ? `
          <div class="win-list">
            ${state.recentWins
              .slice(0, 4)
              .map(
                (w) => `
              <div class="win-item">
                <span class="win-item-dot"></span>
                <span class="win-item-text">${esc(w.text)}</span>
                <span class="win-item-time">${esc(formatRelativeTime(w.ts))}</span>
              </div>
            `
              )
              .join('')}
          </div>
        `
            : `
          <p style="font-size: 0.84rem; color: var(--ink-secondary); line-height: 1.5;">
            Tu pojawią się Twoje konkretne zaliczone kroki — bez mgły i domysłów. Kliknij <strong>${esc(primaryLabel)}</strong> powyżej, żeby zrobić pierwsze 2 minuty już teraz.
          </p>
        `
        }
      </section>

      ${
        showInstallHint
          ? `
        <section class="card" style="background: var(--bg-surface-subtle);">
          <div class="row-between" style="align-items: flex-start;">
            <div class="row-gap" style="align-items: flex-start;">
              <span style="color: var(--accent); margin-top: 2px;">${icon('smartphone', 20)}</span>
              <div>
                <div style="font-size: 0.88rem; font-weight: 700;">Używasz na iPhone? Dodaj jako aplikację</div>
                <p style="font-size: 0.78rem; color: var(--ink-secondary); margin-top: 2px;">
                  W Safari kliknij <strong>Udostępnij → Dodaj do ekranu głównego</strong>. Zadziała pełnoekranowo i offline.
                </p>
              </div>
            </div>
            <button id="btn-dismiss-install" class="btn btn-sm btn-ghost" type="button" aria-label="Ukryj wskazówkę">×</button>
          </div>
          <div style="margin-top: 10px;">
            <button id="btn-open-install-guide" class="btn btn-sm btn-secondary" type="button">Zobacz 3 kroki instrukcji</button>
          </div>
        </section>
      `
          : ''
      }
    </div>
  `;

  // Wire interactions
  container.querySelector('#switch-mode-work')?.addEventListener('click', () => nav.setMode('work'));
  container.querySelector('#switch-mode-home')?.addEventListener('click', () => nav.setMode('home'));

  container.querySelector('#btn-resume-session')?.addEventListener('click', () => {
    const s = getState().resumableSession;
    if (s) {
      nav.startSession(s.type, { moduleId: s.moduleId, resume: true });
    }
  });

  container.querySelector('#btn-discard-session')?.addEventListener('click', () => {
    setResumableSession(null);
    nav.toast('Usunięto zapisaną sesję');
    renderTodayView(container, nav);
  });

  const launchStep = (moduleId, stepKey) => {
    if (stepKey === 'cheat') nav.startSession('cheat', { moduleId });
    else if (stepKey === 'cards') nav.startSession('srs', { moduleId });
    else if (stepKey === 'drill') nav.startSession('quiz', { moduleId });
    else if (stepKey === 'speaking') nav.startSession('speaking', { moduleId });
    else if (stepKey === 'b1task') nav.startSession('b1task', { moduleId });
  };

  container.querySelector('#btn-primary-next')?.addEventListener('click', () => {
    launchStep(rec.module.id, rec.step.key);
  });

  container.querySelectorAll('.step-row[data-step-key]').forEach((btn) => {
    btn.addEventListener('click', () => {
      launchStep(activeMod.id, btn.dataset.stepKey);
    });
  });

  container.querySelector('#btn-open-active-mod')?.addEventListener('click', () => {
    nav.openModule(activeMod.id);
  });

  container.querySelector('#btn-change-module')?.addEventListener('click', () => {
    nav.goTab('roadmap');
  });

  container.querySelector('#tile-srs')?.addEventListener('click', () => {
    nav.startSession('srs', { queueMode: 'due' });
  });

  container.querySelector('#tile-readiness')?.addEventListener('click', () => {
    nav.goTab('roadmap');
  });

  container.querySelector('#btn-dismiss-install')?.addEventListener('click', () => {
    updateState({ installDismissed: true });
    renderTodayView(container, nav);
  });

  container.querySelector('#btn-open-install-guide')?.addEventListener('click', () => {
    nav.openInstallGuide();
  });
}
