import { PHASES, MODULES, MODULE_STEPS, getModuleById } from '../data/curriculum.js';
import {
  getState,
  updateState,
  getModuleStepState,
  getModuleCompletion,
  getWeakModuleSummary,
  getOverallProgress,
  toggleModuleStep
} from '../engine/state.js';
import { esc, icon, plPlural } from './icons.js';

export function renderRoadmapView(container, nav, selectedModuleId = null) {
  if (selectedModuleId) {
    renderModuleDetail(container, nav, Number(selectedModuleId));
    return;
  }

  const state = getState();
  const progress = getOverallProgress();
  const weak = getWeakModuleSummary();
  const weakByMod = new Map(weak.byModule.map((x) => [x.moduleId, x.count]));

  container.innerHTML = `
    <div class="view-enter">
      <h1 class="large-title">Mapa B1</h1>

      <!-- Compact Progress Summary -->
      <section class="group">
        <div class="group-pad">
          <div class="row-between" style="margin-bottom: 8px;">
            <span style="font-size: 0.92rem; font-weight: 600;">
              Gotowość B1 · ${progress.readinessPercent}%
            </span>
            <span class="tabular" style="font-size: 0.82rem; color: var(--ink-tertiary);">
              ${progress.completedModules} z ${progress.totalModules} na 100%
            </span>
          </div>
          <div class="progress-track">
            <div class="progress-fill ${progress.readinessPercent === 100 ? 'is-done' : ''}" style="width: ${progress.readinessPercent}%"></div>
          </div>
          ${
            progress.speakingBacklogCount > 0 || weak.total > 0
              ? `
            <div class="row-between" style="margin-top: 9px; font-size: 0.78rem;">
              <span style="color: ${progress.speakingBacklogCount > 0 ? 'var(--orange-ink)' : 'var(--ink-tertiary)'}; font-weight: 500;">
                ${
                  progress.speakingBacklogCount > 0
                    ? `${plPlural(progress.speakingBacklogCount, 'moduł czeka', 'moduły czekają', 'modułów czeka')} na głos (+30%)`
                    : 'Mówienie na bieżąco'
                }
              </span>
              <span style="color: ${weak.total > 0 ? 'var(--red)' : 'var(--ink-tertiary)'}; font-weight: 500;">
                ${weak.total > 0 ? `${plPlural(weak.total, 'błąd', 'błędy', 'błędów')} do naprawy` : '0 błędów'}
              </span>
            </div>
          `
              : ''
          }
        </div>
      </section>

      <!-- 4 Inset Grouped Phase Lists -->
      ${PHASES.map((phase) => {
        const phaseModules = MODULES.filter((m) => m.phaseId === phase.id);
        return `
          <div class="section-header">
            <span class="section-label">${esc(phase.kicker)} · ${esc(phase.title)}</span>
          </div>

          <section class="group" aria-label="${esc(phase.title)}">
            ${phaseModules
              .map((mod) => {
                const comp = getModuleCompletion(mod.id);
                const isCurrent = mod.id === state.activeModuleId;
                const modWeakCount = weakByMod.get(mod.id) || 0;

                let leftIndicator = `
                  <span class="tabular" style="width: 24px; text-align: center; font-size: 0.82rem; font-weight: 600; color: var(--ink-tertiary); flex-shrink: 0;">
                    ${String(mod.id).padStart(2, '0')}
                  </span>
                `;
                if (comp.isComplete) {
                  leftIndicator = `<span class="ios-check is-done" style="width: 22px; height: 22px;">${icon('check', 13)}</span>`;
                } else if (comp.waitingForSpeaking) {
                  leftIndicator = `<span class="ios-check is-warn" style="width: 22px; height: 22px;" title="Czeka na mówienie">${icon('mic', 12)}</span>`;
                } else if (isCurrent) {
                  leftIndicator = `<span class="ios-check is-next" style="width: 22px; height: 22px;"><span style="width: 8px; height: 8px; border-radius: 50%; background: var(--tint);"></span></span>`;
                }

                const statusParts = [];
                if (comp.waitingForSpeaking) {
                  statusParts.push('<span style="color: var(--orange-ink); font-weight: 600;">Czeka na głos</span>');
                } else if (isCurrent) {
                  statusParts.push('<span style="color: var(--tint); font-weight: 600;">Aktualny</span>');
                }
                statusParts.push(esc(mod.b1Tag));
                if (modWeakCount > 0) {
                  statusParts.push(`<span style="color: var(--red); font-weight: 500;">${modWeakCount} do poprawy</span>`);
                }

                return `
                  <button class="list-row indent-divider" data-open-module="${mod.id}" type="button">
                    ${leftIndicator}
                    <span class="row-main">
                      <div class="row-title ${isCurrent ? 'is-strong' : comp.isComplete ? 'is-muted' : ''}">
                        ${esc(mod.title)}
                      </div>
                      <div class="row-sub">
                        ${statusParts.join(' · ')}
                      </div>
                    </span>
                    <span class="row-trailing">
                      <span style="${comp.waitingForSpeaking ? 'color: var(--orange-ink); font-weight: 600;' : comp.isComplete ? 'color: var(--green-ink); font-weight: 600;' : ''}">${comp.percent}%</span>
                      <span class="chevron">${icon('chevronRight', 16)}</span>
                    </span>
                  </button>
                `;
              })
              .join('')}
          </section>
          <p class="section-footer">${esc(phase.goal)}</p>
        `;
      }).join('')}
    </div>
  `;

  container.querySelectorAll('[data-open-module]').forEach((btn) => {
    btn.addEventListener('click', () => nav.openModule(Number(btn.dataset.openModule)));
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
  const barClass = comp.isComplete ? 'is-done' : comp.waitingForSpeaking ? 'is-warn' : '';

  container.innerHTML = `
    <div class="view-enter">
      <div class="back-bar">
        <button id="btn-back-roadmap" class="back-btn" type="button">
          ${icon('chevronLeft', 20)} Mapa B1
        </button>
        ${
          isCurrent
            ? `<span class="meta-dot is-blue">Aktualny moduł</span>`
            : `<button id="btn-set-active" class="btn-plain" type="button">Ustaw jako aktualny</button>`
        }
      </div>

      <h1 class="large-title" style="font-size: 1.55rem; margin-bottom: 6px;">${esc(mod.title)}</h1>
      <p style="font-size: 0.9rem; color: var(--ink-tertiary); margin-bottom: 14px; line-height: 1.4;">
        ${esc(phase.kicker)} · ${esc(mod.b1Tag)} · ${esc(mod.subtitle)}
      </p>

      <div class="group">
        <div class="group-pad">
          <div class="row-between" style="font-size: 0.82rem; color: var(--ink-tertiary); margin-bottom: 7px;">
            <span>${comp.waitingForSpeaking ? 'Część cicha gotowa · czeka na głos' : 'Postęp modułu'}</span>
            <span class="tabular" style="font-weight: 600; color: ${comp.isComplete ? 'var(--green-ink)' : comp.waitingForSpeaking ? 'var(--orange-ink)' : 'var(--ink-primary)'};">
              ${comp.doneCount}/5 (${comp.percent}%)
            </span>
          </div>
          <div class="progress-track">
            <div class="progress-fill ${barClass}" style="width: ${comp.percent}%"></div>
          </div>
          <div class="row-between" style="font-size: 0.75rem; color: var(--ink-tertiary); margin-top: 7px;">
            <span>Cicho (praca): ${comp.workDoneCount}/${comp.workTotal} (do 70%)</span>
            <span>Mówienie (dom): ${comp.speakingDone ? 'gotowe (+30%)' : 'czeka (+30%)'}</span>
          </div>
        </div>
      </div>

      <!-- Work (Silent — 70% weight) Steps -->
      <div class="section-header">
        <span class="section-label">W pracy · cicho (70% modułu)</span>
      </div>
      <section class="group">
        ${workSteps
          .map((step) => {
            const done = Boolean(steps[step.key]);
            const savedDraft = step.key === 'b1task' ? String(state.writingDrafts?.[String(mod.id)] || '').trim() : '';
            const draftWords = savedDraft ? savedDraft.split(/\s+/).filter(Boolean).length : 0;
            const subLine =
              step.key === 'b1task' && draftWords > 0
                ? `Zapisany tekst (${plPlural(draftWords, 'słowo', 'słowa', 'słów')}) · kliknij, żeby sprawdzić lub poprawić`
                : step.desc;
            return `
              <div class="list-row indent-divider">
                <button class="ios-check ${done ? 'is-done' : ''}" data-toggle-step="${step.key}" type="button" aria-label="Oznacz krok ${esc(step.title)}">${icon('check', 13)}</button>
                <button class="row-main" data-run-step="${step.key}" type="button" style="text-align: left;">
                  <div class="row-title ${done ? 'is-muted' : ''}">${esc(step.title)}</div>
                  <div class="row-sub">${esc(subLine)}</div>
                </button>
                <button class="row-trailing" data-run-step="${step.key}" type="button">
                  <span>${esc(step.duration)}</span>
                  <span class="chevron">${icon('chevronRight', 16)}</span>
                </button>
              </div>
            `;
          })
          .join('')}
        <button id="btn-mod-reading" class="list-row indent-divider" type="button">
          <span style="width: 22px; text-align: center; color: var(--tint); display: inline-flex; justify-content: center;">${icon('book', 16)}</span>
          <span class="row-main">
            <div class="row-title">Czytanie B1 · Cambridge PET</div>
            <div class="row-sub">Krótki tekst egzaminacyjny + 2 pytania ze zrozumieniem</div>
          </span>
          <span class="chevron">${icon('chevronRight', 16)}</span>
        </button>
        <button id="btn-mod-builder" class="list-row indent-divider" type="button">
          <span style="width: 22px; text-align: center; color: var(--tint); display: inline-flex; justify-content: center;">${icon('layers', 16)}</span>
          <span class="row-main">
            <div class="row-title">Układanka zdań (kciukiem)</div>
            <div class="row-sub">Ćwiczenie samego szyku zdania bez pisania</div>
          </span>
          <span class="chevron">${icon('chevronRight', 16)}</span>
        </button>
      </section>

      <!-- Home (Audio + Speaking — 30% weight) Steps -->
      <div class="section-header">
        <span class="section-label">W domu · audio i mówienie (domyka ostatnie 30%)</span>
      </div>
      <section class="group">
        ${homeSteps
          .map((step) => {
            const done = Boolean(steps[step.key]);
            return `
              <div class="list-row indent-divider">
                <button class="ios-check ${done ? 'is-done' : comp.waitingForSpeaking ? 'is-warn' : ''}" data-toggle-step="${step.key}" type="button" aria-label="Oznacz krok ${esc(step.title)}">${done ? icon('check', 13) : comp.waitingForSpeaking ? icon('mic', 12) : icon('check', 13)}</button>
                <button class="row-main" data-run-step="${step.key}" type="button" style="text-align: left;">
                  <div class="row-title ${done ? 'is-muted' : comp.waitingForSpeaking ? 'is-strong' : ''}">${esc(step.title)}</div>
                  <div class="row-sub">${esc(step.desc)}</div>
                </button>
                <button class="row-trailing" data-run-step="${step.key}" type="button">
                  <span>${esc(step.duration)}</span>
                  <span class="chevron">${icon('chevronRight', 16)}</span>
                </button>
              </div>
            `;
          })
          .join('')}
        <button id="btn-mod-shadowing" class="list-row indent-divider" type="button">
          <span style="width: 22px; text-align: center; color: var(--tint); display: inline-flex; justify-content: center;">${icon('volume', 16)}</span>
          <span class="row-main">
            <div class="row-title">Shadowing Audio Lab</div>
            <div class="row-sub">Odsłuch i powtarzanie zdań z modułu za lektorem</div>
          </span>
          <span class="chevron">${icon('chevronRight', 16)}</span>
        </button>
      </section>

      <!-- External Material -->
      <div class="section-header">
        <span class="section-label">Materiał zewnętrzny</span>
      </div>
      <div class="group">
        <a href="${esc(mod.externalResource.url)}" target="_blank" rel="noopener noreferrer" class="list-row">
          <div class="row-main">
            <div class="row-title" style="color: var(--tint);">${esc(mod.externalResource.title)}</div>
            <div class="row-sub">${esc(mod.externalResource.note)}</div>
          </div>
          <span class="chevron">${icon('external', 16)}</span>
        </a>
      </div>

      <!-- Prev / Next Module -->
      <div class="row-between" style="margin-top: 20px;">
        ${
          mod.id > 1
            ? `<button id="btn-prev-mod" class="btn-plain" type="button">${icon('chevronLeft', 16)} Moduł ${mod.id - 1}</button>`
            : '<span></span>'
        }
        ${
          mod.id < MODULES.length
            ? `<button id="btn-next-mod" class="btn-plain" type="button">Moduł ${mod.id + 1} ${icon('chevronRight', 16)}</button>`
            : '<span></span>'
        }
      </div>
    </div>
  `;

  container.querySelector('#btn-back-roadmap')?.addEventListener('click', () => nav.goTab('roadmap'));

  container.querySelector('#btn-set-active')?.addEventListener('click', () => {
    updateState({ activeModuleId: mod.id });
    nav.toast(`Moduł ${mod.id} ustawiony jako aktualny`);
    renderModuleDetail(container, nav, mod.id);
  });

  container.querySelectorAll('[data-toggle-step]').forEach((btn) => {
    btn.addEventListener('click', () => {
      toggleModuleStep(mod.id, btn.dataset.toggleStep);
      renderModuleDetail(container, nav, mod.id);
    });
  });

  container.querySelectorAll('[data-run-step]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.runStep;
      if (k === 'cheat') nav.startSession('cheat', { moduleId: mod.id });
      else if (k === 'cards') nav.startSession('srs', { moduleId: mod.id });
      else if (k === 'drill') nav.startSession('mix', { moduleId: mod.id });
      else if (k === 'speaking') nav.startSession('speaking', { moduleId: mod.id });
      else if (k === 'b1task') nav.startSession('b1task', { moduleId: mod.id });
    });
  });

  container.querySelector('#btn-mod-reading')?.addEventListener('click', () => {
    nav.startSession('reading', { moduleId: mod.id });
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
