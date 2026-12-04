import { PHASES, MODULE_STEPS, getModuleById } from '../data/curriculum.js';
import {
  getState,
  updateState,
  getModuleStepState,
  getModuleCompletion,
  getSpeakingBacklog,
  getWeakModuleSummary,
  getSavedWritings,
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
  const backlog = getSpeakingBacklog();
  const weak = getWeakModuleSummary();
  const savedWritingsCount = getSavedWritings().length;
  const rhythm = getLast7DaysRhythm();
  const maxDayMin = Math.max(15, ...rhythm.map((d) => d.minutes));
  const todayMin = rhythm[rhythm.length - 1]?.minutes || 0;

  const isNextDifferentModule = rec.module.id !== activeMod.id;
  let primaryLabel = `Zacznij: ${rec.step.title}`;
  if (mode === 'home' && rec.isBacklog) {
    primaryLabel = `Przegadaj na głos: ${rec.module.code} (+30% → 100%)`;
  } else if (isNextDifferentModule) {
    primaryLabel = `Dalej: ${rec.step.short} (${rec.module.code})`;
  }

  const showInstallHint = !state.installDismissed && !isRunningStandalone();
  const showSoftGuardrail = mode === 'work' && backlog.length >= 3;
  const modBarClass = modComp.isComplete ? 'is-done' : modComp.waitingForSpeaking ? 'is-warn' : '';

  const weakSummaryLine = weak.byModule
    .slice(0, 2)
    .map((m) => `${m.code} (${m.count})`)
    .join(', ');

  container.innerHTML = `
    <div class="view-enter">
      <h1 class="large-title">Dziś</h1>

      <!-- Native iOS Segmented Control -->
      <div class="segmented" role="radiogroup" aria-label="Tryb nauki">
        <button id="switch-mode-work" class="seg-btn ${mode === 'work' ? 'active' : ''}" type="button" role="radio" aria-checked="${mode === 'work'}">
          W pracy · cicho
        </button>
        <button id="switch-mode-home" class="seg-btn ${mode === 'home' ? 'active' : ''}" type="button" role="radio" aria-checked="${mode === 'home'}">
          W domu · audio
        </button>
      </div>

      ${
        state.resumableSession
          ? `
        <div class="section-header">
          <span class="section-label">Przerwane ćwiczenie</span>
        </div>
        <div class="group" id="resume-banner">
          <div class="list-row">
            <span class="meta-dot is-orange" aria-hidden="true"></span>
            <div class="row-main">
              <div class="row-title is-strong">${esc(state.resumableSession.label)}</div>
              <div class="row-sub">${esc(state.resumableSession.progressText)} · zapisano automatycznie</div>
            </div>
            <div class="row-gap">
              <button id="btn-resume-session" class="btn btn-sm btn-tinted" type="button">Wznów</button>
              <button id="btn-discard-session" class="btn-plain" style="color: var(--ink-tertiary);" type="button" aria-label="Odrzuć">×</button>
            </div>
          </div>
        </div>
      `
          : ''
      }

      ${
        showSoftGuardrail
          ? `
        <div class="section-header">
          <span class="section-label">Równowaga nauki</span>
        </div>
        <div class="guardrail-box" id="speaking-guardrail">
          <div class="guardrail-title">
            ${icon('mic', 16)} Masz ${plPlural(backlog.length, 'moduł gotowy', 'moduły gotowe', 'modułów gotowych')} do przegadania
          </div>
          <p class="guardrail-body">
            Część cicha (${esc(backlog.map((m) => m.code).join(', '))}) jest za Tobą, ale dopiero 8 min na głos uruchamia mówienie i dopina zielone 100%. Możesz iść dalej w pracy, ale domknij choć jeden w domu lub w słuchawkach.
          </p>
          <div>
            <button id="btn-guardrail-speak" class="btn btn-sm btn-primary" type="button">
              Przegadaj ${esc(backlog[0].code)} (8 min)
            </button>
          </div>
        </div>
      `
          : ''
      }

      ${
        mode === 'home' && backlog.length > 0
          ? `
        <div class="section-header">
          <span class="section-label">Kolejka do przegadania (${backlog.length})</span>
        </div>
        <section class="group" id="home-backlog-group" aria-label="Moduły czekające na mówienie">
          ${backlog
            .map(
              (bMod) => `
            <button class="list-row indent-divider" data-speak-mod="${bMod.id}" type="button">
              <span class="ios-check is-warn">${icon('mic', 12)}</span>
              <span class="row-main">
                <div class="row-title is-strong">${esc(bMod.code)} · ${esc(bMod.title)}</div>
                <div class="row-sub">Część cicha gotowa (70%) · 8 min na głos → 100%</div>
              </span>
              <span class="row-trailing">
                <span style="color: var(--orange-ink); font-weight: 600;">+30%</span>
                <span class="chevron">${icon('chevronRight', 16)}</span>
              </span>
            </button>
          `
            )
            .join('')}
        </section>
      `
          : ''
      }

      ${
        weak.total > 0
          ? `
        <div class="section-header">
          <span class="section-label">Słabe punkty · inteligentna powtórka</span>
        </div>
        <section class="group" id="weak-points-card">
          <button id="btn-start-weak" class="list-row indent-divider" type="button">
            <span class="ios-glyph red">${icon('target', 16)}</span>
            <span class="row-main">
              <div class="row-title is-strong">Napraw słabe punkty (${weak.total})</div>
              <div class="row-sub">Najwięcej: ${esc(weakSummaryLine)} · 2–3 min (cicho)</div>
            </span>
            <span class="row-trailing">
              <span style="color: var(--tint); font-weight: 600;">Start</span>
              <span class="chevron">${icon('chevronRight', 16)}</span>
            </span>
          </button>
        </section>
      `
          : ''
      }

      <!-- Active Module Inset Grouped Section -->
      <div class="section-header">
        <span class="section-label">${esc(activePhase.kicker)} · Moduł ${activeMod.id} z 12</span>
        <button id="btn-change-module" class="section-action" type="button">Zmień</button>
      </div>

      <section class="group" aria-label="Aktualny moduł">
        <div class="group-pad">
          <div class="row-between" style="align-items: flex-start;">
            <h2 style="font-family: var(--font-display); font-size: 1.12rem; font-weight: 600; letter-spacing: -0.02em; line-height: 1.28;">
              ${esc(activeMod.title)}
            </h2>
            <span class="tabular" style="font-size: 0.82rem; font-weight: 600; color: ${modComp.isComplete ? 'var(--green-ink)' : modComp.waitingForSpeaking ? 'var(--orange-ink)' : 'var(--ink-tertiary)'}; white-space: nowrap;">
              ${modComp.percent}% · ${modComp.doneCount}/5
            </span>
          </div>
          <p style="font-size: 0.84rem; color: var(--ink-tertiary); margin-top: 4px; line-height: 1.38;">
            ${esc(activeMod.subtitle)}
          </p>
          <div class="progress-track" style="margin-top: 12px;">
            <div class="progress-fill ${modBarClass}" style="width: ${modComp.percent}%"></div>
          </div>
          <div class="row-between" style="margin-top: 7px; font-size: 0.74rem; color: var(--ink-tertiary);">
            <span>Cicho (praca): ${modComp.workDoneCount}/${modComp.workTotal}</span>
            <span>Mówienie (dom): ${modComp.speakingDone ? 'gotowe' : 'czeka (+30%)'}</span>
          </div>
        </div>

        <div class="divider-line"></div>

        <!-- Flat iOS Checklist Rows -->
        ${MODULE_STEPS.map((step) => {
          const done = Boolean(stepStates[step.key]);
          const isNext = rec.module.id === activeMod.id && rec.step.key === step.key;
          const placeLabel = step.mode === 'work' ? 'Cicho' : 'Dom · +30%';
          return `
            <button
              class="list-row indent-divider"
              data-step-key="${step.key}"
              type="button"
            >
              <span class="ios-check ${done ? 'is-done' : isNext ? 'is-next' : ''}">${icon('check', 13)}</span>
              <span class="row-main">
                <div class="row-title ${isNext ? 'is-strong' : done ? 'is-muted' : ''}">${esc(step.title)}</div>
                <div class="row-sub">${esc(placeLabel)} · ${esc(step.duration)}</div>
              </span>
              <span class="chevron">${icon('chevronRight', 16)}</span>
            </button>
          `;
        }).join('')}

        <div class="divider-line"></div>

        <div class="group-pad" style="padding-top: 13px; padding-bottom: 13px;">
          <button id="btn-primary-next" class="btn btn-full btn-primary" type="button">
            ${esc(primaryLabel)}
          </button>
        </div>
      </section>
      <p class="section-footer">
        ${
          mode === 'work'
            ? 'W pracy robisz 4 ciche kroki (70% modułu) i płynnie idziesz dalej. Mówienie (+30%) czeka w kolejce domowej.'
            : 'W domu domykasz zaległe moduły na głos (+30%), zamieniając je na pełne zielone 100%.'
        }
      </p>

      ${
        mode === 'work' && backlog.length > 0 && backlog.length < 3
          ? `
        <div class="section-header">
          <span class="section-label">Czeka na dom / słuchawki</span>
        </div>
        <div class="group" id="work-backlog-strip">
          <button id="btn-work-backlog-peek" class="list-row indent-divider" type="button">
            <span class="ios-check is-warn">${icon('mic', 12)}</span>
            <span class="row-main">
              <div class="row-title">Do przegadania: ${esc(backlog.map((m) => m.code).join(', '))}</div>
              <div class="row-sub">Część cicha gotowa (70%) · 8 min na głos domknie na 100%</div>
            </span>
            <span class="chevron">${icon('chevronRight', 16)}</span>
          </button>
        </div>
      `
          : ''
      }

      <!-- Unified Split Stats Bar -->
      <div class="section-header">
        <span class="section-label">Postęp</span>
        <button id="btn-open-active-mod" class="section-action" type="button">Szczegóły modułu</button>
      </div>

      <div class="stat-split">
        <button id="tile-srs" class="stat-cell" type="button">
          <div class="stat-kicker">Powtórki SRS</div>
          <div class="stat-num">${dueCount}</div>
          <div class="stat-note">${dueCount > 0 ? 'na dziś · 3 min' : 'na bieżąco'}</div>
        </button>

        <button id="tile-readiness" class="stat-cell" type="button">
          <div class="stat-kicker">Gotowość B1</div>
          <div class="stat-num">${progress.readinessPercent}%</div>
          <div class="stat-note">
            ${progress.completedModules}/12 na 100%${
              progress.speakingBacklogCount > 0
                ? ` · ${progress.speakingBacklogCount} na głos`
                : ` · ${plPlural(progress.masteredCards, 'zdanie', 'zdania', 'zdań')}`
            }
          </div>
        </button>
      </div>

      ${
        savedWritingsCount > 0
          ? `
        <div class="group" style="margin-top: 10px;">
          <button id="btn-today-writings" class="list-row" type="button">
            <span class="ios-glyph charcoal">${icon('edit', 15)}</span>
            <span class="row-main">
              <div class="row-title">Moje teksty B1 (${savedWritingsCount})</div>
              <div class="row-sub">Wróć do napisanych maili, sprawdź wskazówki lub popraw</div>
            </span>
            <span class="chevron">${icon('chevronRight', 16)}</span>
          </button>
        </div>
      `
          : ''
      }

      <!-- 7-Day Activity & Completed Wins -->
      <div class="section-header">
        <span class="section-label">Ostatnie 7 dni</span>
        <span class="tabular" style="font-size: 0.78rem; color: var(--ink-tertiary);">
          Dziś ${todayMin} min · Razem ${state.totalMinutes || 0} min
        </span>
      </div>

      <section class="group" aria-label="Aktywność z ostatnich 7 dni">
        <div class="group-pad">
          <div class="row-between" style="font-size: 0.82rem; color: var(--ink-tertiary);">
            <span>${plPlural(state.totalSessions || 0, 'ukończona sesja', 'ukończone sesje', 'ukończonych sesji')}</span>
            <span class="tabular">${progress.completedSteps}/${progress.totalSteps} kroków</span>
          </div>
          <div class="rhythm-days" role="img" aria-label="Wykres aktywności z ostatnich 7 dni">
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
        </div>

        ${
          state.recentWins.length
            ? `
          <div class="divider-line"></div>
          ${state.recentWins
            .slice(0, 4)
            .map(
              (w) => `
            <div class="list-row" style="min-height: 42px; padding-top: 9px; padding-bottom: 9px;">
              <div class="row-main">
                <div style="font-size: 0.86rem; color: var(--ink-primary);">${esc(w.text)}</div>
              </div>
              <span class="row-trailing" style="font-size: 0.76rem;">${esc(formatRelativeTime(w.ts))}</span>
            </div>
          `
            )
            .join('')}
        `
            : ''
        }
      </section>

      ${
        showInstallHint
          ? `
        <div class="section-header">
          <span class="section-label">Na iPhone</span>
        </div>
        <div class="group">
          <div class="list-row">
            <button id="btn-open-install-guide" class="row-main" type="button" style="text-align: left;">
              <div class="row-title">Dodaj do ekranu początkowego</div>
              <div class="row-sub">Safari → Udostępnij → Dodaj do ekranu początkowego</div>
            </button>
            <button id="btn-dismiss-install" class="btn-plain" style="color: var(--ink-tertiary);" type="button" aria-label="Ukryj">×</button>
          </div>
        </div>
      `
          : ''
      }
    </div>
  `;

  container.querySelector('#switch-mode-work')?.addEventListener('click', () => nav.setMode('work'));
  container.querySelector('#switch-mode-home')?.addEventListener('click', () => nav.setMode('home'));

  container.querySelector('#btn-resume-session')?.addEventListener('click', () => {
    const s = getState().resumableSession;
    if (s) nav.startSession(s.type, { moduleId: s.moduleId, resume: true });
  });

  container.querySelector('#btn-discard-session')?.addEventListener('click', () => {
    setResumableSession(null);
    renderTodayView(container, nav);
  });

  container.querySelector('#btn-start-weak')?.addEventListener('click', () => {
    nav.startSession('weak', {});
  });

  container.querySelector('#btn-guardrail-speak')?.addEventListener('click', () => {
    if (backlog[0]) nav.startSession('speaking', { moduleId: backlog[0].id });
  });

  container.querySelector('#btn-work-backlog-peek')?.addEventListener('click', () => {
    if (backlog[0]) nav.startSession('speaking', { moduleId: backlog[0].id });
  });

  container.querySelectorAll('[data-speak-mod]').forEach((btn) => {
    btn.addEventListener('click', () => {
      nav.startSession('speaking', { moduleId: Number(btn.dataset.speakMod) });
    });
  });

  const launchStep = (moduleId, stepKey) => {
    if (stepKey === 'cheat') nav.startSession('cheat', { moduleId });
    else if (stepKey === 'cards') nav.startSession('srs', { moduleId });
    else if (stepKey === 'drill') nav.startSession('mix', { moduleId });
    else if (stepKey === 'speaking') nav.startSession('speaking', { moduleId });
    else if (stepKey === 'b1task') nav.startSession('b1task', { moduleId });
  };

  container.querySelector('#btn-primary-next')?.addEventListener('click', () => {
    launchStep(rec.module.id, rec.step.key);
  });

  container.querySelectorAll('[data-step-key]').forEach((btn) => {
    btn.addEventListener('click', () => launchStep(activeMod.id, btn.dataset.stepKey));
  });

  container.querySelector('#btn-open-active-mod')?.addEventListener('click', () => nav.openModule(activeMod.id));
  container.querySelector('#btn-change-module')?.addEventListener('click', () => nav.goTab('roadmap'));
  container.querySelector('#tile-srs')?.addEventListener('click', () => nav.startSession('srs', { queueMode: 'due' }));
  container.querySelector('#tile-readiness')?.addEventListener('click', () => nav.goTab('roadmap'));
  container.querySelector('#btn-today-writings')?.addEventListener('click', () => nav.startSession('writings', {}));

  container.querySelector('#btn-dismiss-install')?.addEventListener('click', () => {
    updateState({ installDismissed: true });
    renderTodayView(container, nav);
  });
  container.querySelector('#btn-open-install-guide')?.addEventListener('click', () => nav.openInstallGuide());
}
