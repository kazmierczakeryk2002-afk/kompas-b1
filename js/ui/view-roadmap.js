import { PHASES, MODULES, MODULE_STEPS, getModuleById } from '../data/curriculum.js';
import {
  getState,
  updateState,
  getModuleStepState,
  getModuleCompletion,
  getOverallProgress,
  toggleModuleStep
} from '../engine/state.js';
import { esc, icon } from './icons.js';

export function renderRoadmapView(container, nav, selectedModuleId = null) {
  if (selectedModuleId) {
    renderModuleDetail(container, nav, Number(selectedModuleId));
    return;
  }

  const state = getState();
  const progress = getOverallProgress();

  // Identify "next" module (first incomplete after active)
  const nextModule = MODULES.find(
    (m) => m.id > state.activeModuleId && !getModuleCompletion(m.id).isComplete
  );

  container.innerHTML = `
    <div class="view-enter stack-md">
      <div>
        <h1 class="page-title">Mapa drogi A2+ → B1</h1>
        <p class="page-lead">4 przejrzyste etapy i 12 modułów. Zawsze widzisz, co za Tobą, gdzie jesteś i co dokładnie jest następne.</p>
      </div>

      <!-- Overall Readiness Summary -->
      <section class="card">
        <div class="row-between" style="margin-bottom: 8px;">
          <div>
            <span class="tag tag-accent">Twój postęp całkowity</span>
            <div style="font-size: 1.02rem; font-weight: 800; margin-top: 6px;">
              Ukończone moduły: ${progress.completedModules} z ${progress.totalModules}
            </div>
          </div>
          <div style="text-align: right;">
            <span style="font-family: var(--font-mono); font-size: 1.5rem; font-weight: 600; color: var(--accent);">
              ${progress.readinessPercent}%
            </span>
            <div style="font-size: 0.72rem; color: var(--ink-tertiary);">Gotowość B1</div>
          </div>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width: ${progress.readinessPercent}%"></div>
        </div>
        <div class="row-between" style="margin-top: 8px; font-size: 0.76rem; color: var(--ink-secondary);">
          <span>Zaliczone kroki: <strong>${progress.completedSteps}/${progress.totalSteps}</strong></span>
          <span>Opanowane zdania SRS: <strong>${progress.masteredCards}/${progress.totalCards}</strong></span>
        </div>
      </section>

      <!-- 4 Phases -->
      ${PHASES.map((phase) => {
        const phaseModules = MODULES.filter((m) => m.phaseId === phase.id);
        const phaseDone = phaseModules.filter((m) => getModuleCompletion(m.id).isComplete).length;

        return `
          <section class="phase-block" aria-label="${esc(phase.title)}">
            <div class="phase-header" style="margin-top: 8px;">
              <div>
                <div class="phase-kicker">${esc(phase.kicker)} · ${phaseDone}/${phaseModules.length} ukończone</div>
                <h2 class="phase-title">${esc(phase.title)}</h2>
                <p style="font-size: 0.8rem; color: var(--ink-secondary); margin-top: 2px;">${esc(phase.goal)}</p>
              </div>
            </div>

            ${phaseModules
              .map((mod) => {
                const comp = getModuleCompletion(mod.id);
                const steps = getModuleStepState(mod.id);
                const isCurrent = mod.id === state.activeModuleId;
                const isNext = nextModule && nextModule.id === mod.id;

                let statusBadge = `<span class="tag">Przed Tobą</span>`;
                if (comp.isComplete) {
                  statusBadge = `<span class="tag tag-success">${icon('check', 12)} Za Tobą</span>`;
                } else if (isCurrent) {
                  statusBadge = `<span class="tag tag-accent">Teraz tu jesteś</span>`;
                } else if (isNext) {
                  statusBadge = `<span class="tag tag-work">Następny</span>`;
                } else if (comp.doneCount > 0) {
                  statusBadge = `<span class="tag tag-home">W trakcie (${comp.doneCount}/5)</span>`;
                }

                return `
                  <button
                    class="module-card ${isCurrent ? 'is-current' : ''} ${comp.isComplete ? 'is-completed' : ''}"
                    data-open-module="${mod.id}"
                    type="button"
                  >
                    <div class="module-top">
                      <div style="flex: 1; min-width: 0;">
                        <div class="row-gap" style="margin-bottom: 5px; flex-wrap: wrap;">
                          <span class="tag tag-mono">${esc(mod.code)}</span>
                          ${statusBadge}
                          <span class="tag">${esc(mod.b1Tag)}</span>
                        </div>
                        <div class="module-title">${esc(mod.title)}</div>
                        <div class="module-sub">${esc(mod.subtitle)}</div>
                      </div>
                      <span style="color: var(--ink-tertiary); margin-top: 4px;">${icon('chevronRight', 18)}</span>
                    </div>

                    <div class="module-dots" aria-label="Postęp modułu: ${comp.doneCount} z 5 kroków">
                      ${MODULE_STEPS.map((s) => {
                        const done = Boolean(steps[s.key]);
                        return `<span class="module-dot ${done ? 'done' : isCurrent ? 'active' : ''}" style="${!done && isCurrent ? 'opacity: 0.28;' : ''}"></span>`;
                      }).join('')}
                    </div>

                    <div class="row-between" style="font-size: 0.74rem; color: var(--ink-tertiary);">
                      <span>W pracy: ${esc(mod.workMinutes)} · W domu: ${esc(mod.homeMinutes)}</span>
                      <span style="font-family: var(--font-mono); font-weight: 600;">${comp.doneCount}/5</span>
                    </div>
                  </button>
                `;
              })
              .join('')}
          </section>
        `;
      }).join('')}
    </div>
  `;

  container.querySelectorAll('[data-open-module]').forEach((btn) => {
    btn.addEventListener('click', () => {
      nav.openModule(Number(btn.dataset.openModule));
    });
  });
}

function renderModuleDetail(container, nav, moduleId) {
  const state = getState();
  const mod = getModuleById(moduleId);
  const phase = PHASES.find((p) => p.id === mod.phaseId) || PHASES[0];
  const steps = getModuleStepState(mod.id);
  const comp = getModuleCompletion(mod.id);
  const isCurrent = state.activeModuleId === mod.id;

  const workSteps = MODULE_STEPS.filter((s) => s.mode === 'work');
  const homeSteps = MODULE_STEPS.filter((s) => s.mode === 'home');

  container.innerHTML = `
    <div class="view-enter stack-md">
      <div class="back-bar">
        <button id="btn-back-roadmap" class="back-btn" type="button">
          ${icon('arrowLeft', 18)} Mapa B1
        </button>
        <div class="row-gap">
          <span class="tag tag-mono">${esc(mod.code)} / 12</span>
          ${
            isCurrent
              ? `<span class="tag tag-accent">Aktywny moduł</span>`
              : `<button id="btn-set-active" class="btn btn-sm btn-secondary" type="button">Ustaw jako aktualny</button>`
          }
        </div>
      </div>

      <!-- Module Header Card -->
      <section class="card">
        <div class="row-gap" style="margin-bottom: 8px; flex-wrap: wrap;">
          <span class="tag tag-accent">${esc(phase.kicker)}</span>
          <span class="tag">${esc(mod.b1Tag)}</span>
          ${comp.isComplete ? `<span class="tag tag-success">${icon('check', 12)} Ukończony</span>` : ''}
        </div>
        <h1 class="page-title" style="font-size: 1.28rem;">${esc(mod.title)}</h1>
        <p class="page-lead">${esc(mod.subtitle)}</p>

        <div style="margin-top: 14px;">
          <div class="row-between" style="font-size: 0.76rem; color: var(--ink-tertiary); font-weight: 700; margin-bottom: 5px;">
            <span>Opanowanie modułu</span>
            <span style="font-family: var(--font-mono);">${comp.doneCount}/5 (${comp.percent}%)</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill ${comp.isComplete ? 'is-success' : ''}" style="width: ${comp.percent}%"></div>
          </div>
        </div>
      </section>

      <!-- Block 1: W pracy (Silent) -->
      <section class="card">
        <div class="row-between" style="margin-bottom: 10px;">
          <div class="row-gap">
            <span style="color: var(--work);">${icon('briefcase', 18)}</span>
            <h2 style="font-size: 0.96rem; font-weight: 800;">W pracy · Cicho i bez dźwięku</h2>
          </div>
          <span class="tag tag-work">${esc(mod.workMinutes)}</span>
        </div>

        <div class="stack-sm">
          ${workSteps
            .map((step) => {
              const done = Boolean(steps[step.key]);
              return `
                <div class="step-row ${done ? 'is-done' : ''}" style="padding-right: 8px;">
                  <button class="step-check" data-toggle-step="${step.key}" type="button" title="Oznacz lub odznacz ręcznie" aria-label="Oznacz krok ${esc(step.title)}">${icon('check', 13)}</button>
                  <button class="step-info" data-run-step="${step.key}" type="button" style="text-align: left;">
                    <div class="step-title">${esc(step.title)}</div>
                    <div class="step-meta">${esc(step.duration)} · ${esc(step.desc)}</div>
                  </button>
                  <button class="btn btn-sm btn-secondary" data-run-step="${step.key}" type="button">Otwórz</button>
                </div>
              `;
            })
            .join('')}
          <button id="btn-mod-builder" class="btn btn-sm btn-ghost" type="button" style="justify-content: flex-start;">
            ${icon('layers', 15)} Otwórz samą Układankę Zdań (kciukiem · 2 min)
          </button>
        </div>
      </section>

      <!-- Block 2: W domu (Audio + Speaking + B1) -->
      <section class="card">
        <div class="row-between" style="margin-bottom: 10px;">
          <div class="row-gap">
            <span style="color: var(--home);">${icon('headphones', 18)}</span>
            <h2 style="font-size: 0.96rem; font-weight: 800;">W domu · Audio, mówienie i B1</h2>
          </div>
          <span class="tag tag-home">${esc(mod.homeMinutes)}</span>
        </div>

        <div class="stack-sm">
          ${homeSteps
            .map((step) => {
              const done = Boolean(steps[step.key]);
              return `
                <div class="step-row ${done ? 'is-done' : ''}" style="padding-right: 8px;">
                  <button class="step-check" data-toggle-step="${step.key}" type="button" title="Oznacz lub odznacz ręcznie" aria-label="Oznacz krok ${esc(step.title)}">${icon('check', 13)}</button>
                  <button class="step-info" data-run-step="${step.key}" type="button" style="text-align: left;">
                    <div class="step-title">${esc(step.title)}</div>
                    <div class="step-meta">${esc(step.duration)} · ${esc(step.desc)}</div>
                  </button>
                  <button class="btn btn-sm btn-home" data-run-step="${step.key}" type="button">Start</button>
                </div>
              `;
            })
            .join('')}
          <button id="btn-mod-shadowing" class="btn btn-sm btn-ghost" type="button" style="justify-content: flex-start;">
            ${icon('volume', 15)} Otwórz Shadowing Audio Lab (powtarzaj zdania za lektorem)
          </button>
        </div>
      </section>

      <!-- Attached Curated External Resource (Zero searching!) -->
      <section class="card" style="background: var(--bg-surface-subtle);">
        <div class="row-between" style="margin-bottom: 6px;">
          <span class="tag tag-accent">Gotowy materiał dodatkowy</span>
          <span style="color: var(--ink-tertiary);">${icon('external', 15)}</span>
        </div>
        <div style="font-size: 0.92rem; font-weight: 700;">${esc(mod.externalResource.title)}</div>
        <p style="font-size: 0.8rem; color: var(--ink-secondary); margin-top: 4px;">
          ${esc(mod.externalResource.note)}
        </p>
        <div style="margin-top: 10px;">
          <a href="${esc(mod.externalResource.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-secondary">
            Otwórz materiał zewnętrzny ${icon('external', 14)}
          </a>
        </div>
      </section>

      <!-- Quick Next/Prev Module Navigation -->
      <div class="row-between">
        ${
          mod.id > 1
            ? `<button id="btn-prev-mod" class="btn btn-sm btn-secondary" type="button">${icon('arrowLeft', 15)} Moduł ${mod.id - 1}</button>`
            : '<span></span>'
        }
        ${
          mod.id < MODULES.length
            ? `<button id="btn-next-mod" class="btn btn-sm btn-primary" type="button">Moduł ${mod.id + 1} ${icon('arrowRight', 15)}</button>`
            : '<span></span>'
        }
      </div>
    </div>
  `;

  container.querySelector('#btn-back-roadmap')?.addEventListener('click', () => {
    nav.goTab('roadmap');
  });

  container.querySelector('#btn-set-active')?.addEventListener('click', () => {
    updateState({ activeModuleId: mod.id });
    nav.toast(`Ustawiono Moduł ${mod.id} jako Twój aktualny cel`);
    renderModuleDetail(container, nav, mod.id);
  });

  container.querySelectorAll('[data-toggle-step]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const done = toggleModuleStep(mod.id, btn.dataset.toggleStep);
      nav.toast(done ? 'Oznaczono krok jako zrobiony' : 'Cofnięto oznaczenie kroku');
      renderModuleDetail(container, nav, mod.id);
    });
  });

  container.querySelectorAll('[data-run-step]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.runStep;
      if (k === 'cheat') nav.startSession('cheat', { moduleId: mod.id });
      else if (k === 'cards') nav.startSession('srs', { moduleId: mod.id });
      else if (k === 'drill') nav.startSession('quiz', { moduleId: mod.id });
      else if (k === 'speaking') nav.startSession('speaking', { moduleId: mod.id });
      else if (k === 'b1task') nav.startSession('b1task', { moduleId: mod.id });
    });
  });

  container.querySelector('#btn-mod-builder')?.addEventListener('click', () => {
    nav.startSession('builder', { moduleId: mod.id });
  });

  container.querySelector('#btn-mod-shadowing')?.addEventListener('click', () => {
    nav.startSession('shadowing', { moduleId: mod.id });
  });

  container.querySelector('#btn-prev-mod')?.addEventListener('click', () => nav.openModule(mod.id - 1));
  container.querySelector('#btn-next-mod')?.addEventListener('click', () => nav.openModule(mod.id + 1));
}
