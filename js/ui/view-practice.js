import {
  MODULES,
  B1_MOCK_QUESTIONS,
  getModuleById,
  getAllCards
} from '../data/curriculum.js';
import {
  getState,
  updateState,
  markModuleStepDone,
  logActivity,
  setResumableSession,
  saveWritingDraft
} from '../engine/state.js';
import { getDueQueue, getDueCount, rateCard, previewNextInterval } from '../engine/srs.js';
import { speakText, stopSpeaking } from '../engine/audio.js';
import { esc, icon, plPlural } from './icons.js';

let activeTimerId = null;

export function cleanupPractice() {
  if (activeTimerId) {
    clearInterval(activeTimerId);
    activeTimerId = null;
  }
  stopSpeaking();
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function countWords(text) {
  const trimmed = (text || '').trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

// ============================================================================
// PRACTICE HUB ("Trening" Tab — Native iOS Inset Grouped List)
// ============================================================================
export function renderPracticeHub(container, nav, filter = 'all') {
  cleanupPractice();
  const state = getState();
  const activeMod = getModuleById(state.activeModuleId);
  const dueCount = getDueCount();

  const items = [
    {
      id: 'srs',
      mode: 'work',
      glyph: 'layers',
      color: 'orange',
      title: 'Powtórki zdań (SRS)',
      sub: 'Aktywne przypominanie · cicho, zapis po karcie',
      meta: dueCount > 0 ? `${dueCount} dziś` : 'Na bieżąco',
      action: () => nav.startSession('srs', { queueMode: dueCount > 0 ? 'due' : 'module', moduleId: activeMod.id })
    },
    {
      id: 'sprint',
      mode: 'work',
      glyph: 'compass',
      color: 'blue',
      title: 'Szybki Sprint Gramatyczny',
      sub: '6 wymieszanych pytań z przerobionych modułów',
      meta: '3 min',
      action: () => nav.startSession('sprint', { moduleId: activeMod.id })
    },
    {
      id: 'builder',
      mode: 'work',
      glyph: 'edit',
      color: 'green',
      title: 'Układanka Zdań',
      sub: `Naturalny szyk słów kciukiem (${activeMod.code})`,
      meta: '3 min',
      action: () => nav.startSession('builder', { moduleId: activeMod.id })
    },
    {
      id: 'shadowing',
      mode: 'home',
      glyph: 'headphones',
      color: 'teal',
      title: 'Shadowing Audio Lab',
      sub: `Odsłuch i powtarzanie na głos za lektorem (${activeMod.code})`,
      meta: '6 min',
      action: () => nav.startSession('shadowing', { moduleId: activeMod.id })
    },
    {
      id: 'speaking',
      mode: 'home',
      glyph: 'mic',
      color: 'blue',
      title: 'Trener Mówienia 60s',
      sub: `Timer, gotowe klocki na start i wzór (${activeMod.code})`,
      meta: '8 min',
      action: () => nav.startSession('speaking', { moduleId: activeMod.id })
    },
    {
      id: 'b1task',
      mode: 'home',
      glyph: 'book',
      color: 'charcoal',
      title: 'Pisanie i Maile B1',
      sub: `Licznik słów, check-lista i wzorzec (${activeMod.code})`,
      meta: '10 min',
      action: () => nav.startSession('b1task', { moduleId: activeMod.id })
    },
    {
      id: 'mock',
      mode: 'work',
      glyph: 'award',
      color: 'green',
      title: 'Checkpoint B1 (PET / TELC)',
      sub: '10 przekrojowych zadań: czytanie, gramatyka, maile',
      meta: state.mockBestScore !== null ? `${state.mockBestScore}/10` : '6 min',
      action: () => nav.startSession('mock', {})
    }
  ];

  const workItems = items.filter((i) => i.mode === 'work');
  const homeItems = items.filter((i) => i.mode === 'home');

  const renderGroup = (list) => `
    <div class="group">
      ${list
        .map(
          (it) => `
        <button class="list-row indent-divider" data-launch="${it.id}" type="button">
          <span class="ios-glyph ${it.color}">${icon(it.glyph, 16)}</span>
          <span class="row-main">
            <div class="row-title">${esc(it.title)}</div>
            <div class="row-sub">${esc(it.sub)}</div>
          </span>
          <span class="row-trailing">
            <span>${esc(it.meta)}</span>
            <span class="chevron">${icon('chevronRight', 16)}</span>
          </span>
        </button>
      `
        )
        .join('')}
    </div>
  `;

  container.innerHTML = `
    <div class="view-enter">
      <h1 class="large-title">Trening</h1>

      <div class="segmented" role="tablist" aria-label="Filtr trybu ćwiczeń">
        <button class="seg-btn ${filter === 'all' ? 'active' : ''}" data-filter="all" type="button">Wszystkie</button>
        <button class="seg-btn ${filter === 'work' ? 'active' : ''}" data-filter="work" type="button">W pracy</button>
        <button class="seg-btn ${filter === 'home' ? 'active' : ''}" data-filter="home" type="button">W domu</button>
      </div>

      <!-- Native Picker Row for Active Scope -->
      <div class="section-header">
        <span class="section-label">Zakres materiału</span>
      </div>
      <div class="group">
        <div class="list-row">
          <label for="practice-module-select" class="row-title">Aktywny moduł</label>
          <select id="practice-module-select" class="ios-select">
            ${MODULES.map(
              (m) =>
                `<option value="${m.id}" ${m.id === activeMod.id ? 'selected' : ''}>${esc(m.code)} · ${esc(m.title)}</option>`
            ).join('')}
          </select>
        </div>
      </div>

      ${
        filter === 'all' || filter === 'work'
          ? `
        <div class="section-header">
          <span class="section-label">W pracy · cicho i bez dźwięku</span>
        </div>
        ${renderGroup(workItems)}
      `
          : ''
      }

      ${
        filter === 'all' || filter === 'home'
          ? `
        <div class="section-header">
          <span class="section-label">W domu · audio, mówienie i pisanie</span>
        </div>
        ${renderGroup(homeItems)}
      `
          : ''
      }
    </div>
  `;

  container.querySelectorAll('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => renderPracticeHub(container, nav, btn.dataset.filter));
  });

  container.querySelector('#practice-module-select')?.addEventListener('change', (e) => {
    updateState({ activeModuleId: Number(e.target.value) });
    renderPracticeHub(container, nav, filter);
  });

  items.forEach((it) => {
    container.querySelector(`[data-launch="${it.id}"]`)?.addEventListener('click', it.action);
  });
}

// ============================================================================
// SESSION DISPATCHER
// ============================================================================
export function renderPracticeSession(container, nav, type, params = {}) {
  cleanupPractice();
  const mod = getModuleById(params.moduleId || getState().activeModuleId);

  if (type === 'cheat') return renderCheatSheetRunner(container, nav, mod);
  if (type === 'srs') return renderSrsRunner(container, nav, params);
  if (type === 'quiz') return renderQuizRunner(container, nav, mod, params);
  if (type === 'sprint') return renderSprintRunner(container, nav, mod);
  if (type === 'builder') return renderBuilderRunner(container, nav, mod, params);
  if (type === 'shadowing') return renderShadowingRunner(container, nav, mod);
  if (type === 'speaking') return renderSpeakingRunner(container, nav, mod);
  if (type === 'b1task') return renderB1TaskRunner(container, nav, mod);
  if (type === 'mock') return renderMockExamRunner(container, nav);

  renderPracticeHub(container, nav);
}

// ============================================================================
// 1. CHEAT SHEET RUNNER (2 min, Cichy)
// ============================================================================
function renderCheatSheetRunner(container, nav, mod) {
  const cs = mod.cheatSheet;

  container.innerHTML = `
    <div class="view-enter">
      <div class="back-bar">
        <button id="btn-exit" class="back-btn" type="button">${icon('chevronLeft', 20)} Wróć</button>
        <span class="session-counter">${esc(mod.code)} · Ściągawka</span>
      </div>

      <h1 class="large-title" style="font-size: 1.48rem; margin-bottom: 10px;">${esc(mod.title)}</h1>

      <div class="group">
        <div class="group-pad">
          <p style="font-size: 0.94rem; color: var(--ink-primary); line-height: 1.54;">
            ${esc(cs.coreIdea)}
          </p>
        </div>
      </div>

      <div class="section-header">
        <span class="section-label">Wzór w 30 sekund</span>
      </div>
      <div class="group">
        ${cs.formulas
          .map(
            (f) => `
          <div class="list-row" style="align-items: flex-start;">
            <div class="row-main">
              <div class="row-title is-strong" style="font-size: 0.88rem;">${esc(f.label)}</div>
              <div class="formula-pattern">${esc(f.pattern)}</div>
              <div style="font-size: 0.86rem; color: var(--ink-secondary); margin-top: 4px;">${esc(f.example)}</div>
            </div>
          </div>
        `
          )
          .join('')}
      </div>

      <div class="section-header">
        <span class="section-label">3 najczęstsze pułapki Polaków</span>
      </div>
      <div class="group">
        ${cs.polishTraps
          .map(
            (t) => `
          <div class="list-row" style="align-items: flex-start;">
            <div class="row-main">
              <div class="trap-wrong">${esc(t.wrong)}</div>
              <div class="trap-right">${esc(t.right)}</div>
              <div class="trap-why">${esc(t.why)}</div>
            </div>
          </div>
        `
          )
          .join('')}
      </div>

      <div class="section-header">
        <span class="section-label">Przykłady z życia</span>
      </div>
      <div class="group">
        ${cs.quickExamples
          .map(
            (ex, idx) => `
          <div class="list-row">
            <div class="row-main">
              <div class="row-title">${esc(ex.en)}</div>
              <div class="row-sub">${esc(ex.pl)}</div>
            </div>
            <button
              class="header-icon-btn"
              data-speak-ex="${idx}"
              data-speak-id="cheat-ex-${mod.id}-${idx}"
              type="button"
              aria-label="Odsłuchaj przykład"
            >${icon('volume', 17)}</button>
          </div>
        `
          )
          .join('')}
      </div>

      <div class="stack-xs" style="margin-top: 18px;">
        <button id="btn-done-cheat-next" class="btn btn-full btn-primary" type="button">
          Przejdź do fiszek
        </button>
        <button id="btn-done-cheat-only" class="btn btn-full btn-plain" type="button">
          Oznacz jako przeczytane i wróć
        </button>
      </div>
    </div>
  `;

  container.querySelector('#btn-exit')?.addEventListener('click', () => nav.goBack());

  container.querySelectorAll('[data-speak-ex]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.speakEx);
      const ex = cs.quickExamples[idx];
      if (ex) {
        speakText(ex.en, {
          id: `cheat-ex-${mod.id}-${idx}`,
          onError: (msg) => nav.toast(msg)
        });
      }
    });
  });

  container.querySelector('#btn-done-cheat-next')?.addEventListener('click', () => {
    markModuleStepDone(mod.id, 'cheat', `Ściągawka · ${mod.code}`, 2);
    nav.startSession('srs', { moduleId: mod.id });
  });

  container.querySelector('#btn-done-cheat-only')?.addEventListener('click', () => {
    markModuleStepDone(mod.id, 'cheat', `Ściągawka · ${mod.code}`, 2);
    nav.toast(`Zaliczono ściągawkę ${mod.code}`);
    nav.goTab('today');
  });
}

// ============================================================================
// 2. SRS FLASHCARDS RUNNER (Full-sentence active recall, resumable, iOS audio)
// ============================================================================
function renderSrsRunner(container, nav, params = {}) {
  const initialState = getState();
  let deck = [];
  let index = 0;
  let moduleScopeId = params.moduleId || null;

  if (params.resume && initialState.resumableSession?.type === 'srs') {
    const saved = initialState.resumableSession.data || {};
    const allMap = new Map(getAllCards().map((c) => [c.id, c]));
    deck = (saved.cardIds || []).map((id) => allMap.get(id)).filter(Boolean);
    index = Math.min(saved.index || 0, Math.max(0, deck.length - 1));
    moduleScopeId = saved.moduleScopeId || null;
  } else if (params.queueMode === 'due') {
    deck = getDueQueue(10);
    if (!deck.length) {
      const mod = getModuleById(initialState.activeModuleId);
      deck = mod.cards.map((c) => ({ ...c, moduleId: mod.id, moduleCode: mod.code }));
      moduleScopeId = mod.id;
    }
  } else {
    const mod = getModuleById(params.moduleId || initialState.activeModuleId);
    deck = mod.cards.map((c) => ({ ...c, moduleId: mod.id, moduleCode: mod.code }));
    moduleScopeId = mod.id;
  }

  // Fallback guard if a resumed deck became empty
  if (!deck.length) {
    setResumableSession(null);
    const mod = getModuleById(getState().activeModuleId);
    deck = mod.cards.map((c) => ({ ...c, moduleId: mod.id, moduleCode: mod.code }));
    moduleScopeId = mod.id;
    index = 0;
  }

  let revealed = false;
  let showHint = false;
  let ratedCount = 0;

  function persistDraft() {
    if (index < deck.length) {
      setResumableSession({
        type: 'srs',
        moduleId: moduleScopeId || getState().activeModuleId,
        label: moduleScopeId ? `Fiszki · M${String(moduleScopeId).padStart(2, '0')}` : 'Powtórki SRS',
        progressText: `Karta ${index + 1} z ${deck.length}`,
        data: {
          cardIds: deck.map((c) => c.id),
          index,
          moduleScopeId
        }
      });
    }
  }

  function renderCard(shouldStopSpeech = false) {
    if (shouldStopSpeech) stopSpeaking();

    if (index >= deck.length) {
      setResumableSession(null);
      if (moduleScopeId) {
        markModuleStepDone(moduleScopeId, 'cards', `Fiszki zdaniowe · M${String(moduleScopeId).padStart(2, '0')}`, 3);
      } else {
        logActivity(3, `Powtórki SRS (${ratedCount})`, null, true);
      }

      container.innerHTML = `
        <div class="view-enter complete-box">
          <div class="complete-circle">${icon('check', 26)}</div>
          <h1 style="font-family: var(--font-display); font-size: 1.35rem; font-weight: 700;">Zrobione</h1>
          <p style="font-size: 0.9rem; color: var(--ink-tertiary); max-width: 310px;">
            Oceniono ${plPlural(ratedCount, 'zdanie', 'zdania', 'zdań')}. System przypomni trudniejsze z nich we właściwym momencie.
          </p>
          <div class="stack-xs" style="width: 100%; margin-top: 8px;">
            ${
              moduleScopeId
                ? `<button id="btn-srs-next-quiz" class="btn btn-full btn-primary" type="button">Dalej: Quiz (${`M${String(moduleScopeId).padStart(2, '0')}`})</button>`
                : ''
            }
            <button id="btn-srs-home" class="btn btn-full btn-plain" type="button">Wróć do Dziś</button>
          </div>
        </div>
      `;

      container.querySelector('#btn-srs-next-quiz')?.addEventListener('click', () => {
        nav.startSession('quiz', { moduleId: moduleScopeId });
      });
      container.querySelector('#btn-srs-home')?.addEventListener('click', () => nav.goTab('today'));
      return;
    }

    persistDraft();
    const isWork = getState().mode === 'work';
    const card = deck[index];
    const pct = Math.round((index / deck.length) * 100);
    const schemaText = card.pattern || card.chunk;
    const whyText = card.why || card.tip || '';

    container.innerHTML = `
      <div class="view-enter session-shell">
        <div class="back-bar">
          <button id="btn-exit" class="back-btn" type="button">${icon('chevronLeft', 20)} Zapisz</button>
          <span class="session-counter">${index + 1} / ${deck.length}</span>
        </div>

        <div class="progress-track">
          <div class="progress-fill" style="width: ${pct}%"></div>
        </div>

        <div class="quiet-note ${isWork ? '' : 'hidden'}" data-quiet-note>
          ${icon('volumeOff', 14)} Tryb cichy · zapis automatyczny po każdej karcie
        </div>

        <div class="flashcard">
          <div>
            <div class="row-between" style="margin-bottom: 12px; font-size: 0.78rem; color: var(--ink-tertiary);">
              <span class="tabular">${esc(card.moduleCode || 'SRS')}</span>
              <span>${esc(card.context)}</span>
            </div>
            <div class="flashcard-pl">${esc(card.pl)}</div>
          </div>

          ${
            revealed
              ? `
            <div class="flashcard-reveal">
              <div class="en-sentence">${esc(card.en)}</div>
              <div class="row-gap" style="margin-top: 2px;">
                <button
                  id="btn-card-speak"
                  class="btn btn-sm btn-tinted"
                  data-speak-id="srs-card-${card.id}"
                  data-speak-idle-label="Odsłuchaj"
                  type="button"
                >
                  ${icon('volume', 16)} <span data-speak-label>Odsłuchaj</span>
                </button>
                <button
                  id="btn-card-speak-slow"
                  class="btn btn-sm btn-secondary"
                  data-speak-id="srs-card-slow-${card.id}"
                  data-speak-idle-label="0.75x"
                  type="button"
                >
                  <span data-speak-label>0.75x</span>
                </button>
              </div>

              <div class="explain-block">
                <div>
                  <div class="explain-kicker">Schemat zdania</div>
                  <div class="explain-schema">${esc(schemaText)}</div>
                </div>
                ${
                  whyText
                    ? `
                  <div>
                    <div class="explain-kicker">Dlaczego tak?</div>
                    <p class="explain-why">${esc(whyText)}</p>
                  </div>
                `
                    : ''
                }
              </div>
            </div>
          `
              : `
            <div class="stack-xs">
              ${
                showHint
                  ? `
                <div class="hint-box">
                  <div class="explain-kicker" style="color: var(--tint); margin-bottom: 2px;">Podpowiedź · jak ułożyć</div>
                  <div style="font-weight: 500;">${esc(schemaText)}</div>
                </div>
              `
                  : ''
              }
              <button id="btn-reveal-card" class="btn btn-full btn-primary" type="button">
                Pokaż zdanie
              </button>
              ${
                !showHint
                  ? `<button id="btn-card-hint" class="btn btn-full btn-plain" type="button" style="font-size: 0.86rem;">Podpowiedź (schemat zdania)</button>`
                  : ''
              }
            </div>
          `
          }
        </div>

        ${
          revealed
            ? `
          <div class="rating-grid">
            <button class="rating-btn rate-again" data-rate="again" type="button">
              <strong>Jeszcze raz</strong>
              <span>${esc(previewNextInterval(card.id, 'again'))}</span>
            </button>
            <button class="rating-btn rate-hard" data-rate="hard" type="button">
              <strong>Z wysiłkiem</strong>
              <span>${esc(previewNextInterval(card.id, 'hard'))}</span>
            </button>
            <button class="rating-btn rate-good" data-rate="good" type="button">
              <strong>Pewnie</strong>
              <span>${esc(previewNextInterval(card.id, 'good'))}</span>
            </button>
          </div>
        `
            : ''
        }
      </div>
    `;

    container.querySelector('#btn-exit')?.addEventListener('click', () => {
      stopSpeaking();
      nav.toast('Postęp zapisany');
      nav.goBack();
    });

    container.querySelector('#btn-card-hint')?.addEventListener('click', () => {
      showHint = true;
      renderCard(false);
    });

    container.querySelector('#btn-reveal-card')?.addEventListener('click', () => {
      revealed = true;
      showHint = false;
      renderCard(false);
      // In Home mode, play directly inside the click handler (never pre-cancelled!)
      if (getState().mode === 'home') {
        speakText(card.en, {
          id: `srs-card-${card.id}`,
          onError: (msg) => nav.toast(msg)
        });
      }
    });

    container.querySelector('#btn-card-speak')?.addEventListener('click', () => {
      speakText(card.en, {
        id: `srs-card-${card.id}`,
        onError: (msg) => nav.toast(msg)
      });
    });

    container.querySelector('#btn-card-speak-slow')?.addEventListener('click', () => {
      speakText(card.en, {
        id: `srs-card-slow-${card.id}`,
        rate: 0.75,
        onError: (msg) => nav.toast(msg)
      });
    });

    container.querySelectorAll('[data-rate]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rating = btn.dataset.rate;
        rateCard(card.id, rating);
        ratedCount += 1;
        if (rating === 'again' && !card._requeued) {
          deck.push({ ...card, _requeued: true });
        }
        index += 1;
        revealed = false;
        showHint = false;
        renderCard(true);
      });
    });
  }

  renderCard(false);
}

// ============================================================================
// 3. CONTEXTUAL QUIZ RUNNER (Native iOS Grouped Options)
// ============================================================================
function renderQuizRunner(container, nav, mod, params = {}) {
  const state = getState();
  const questions = mod.quiz;
  let index = 0;
  let score = 0;
  let selected = null;

  if (params.resume && state.resumableSession?.type === 'quiz' && state.resumableSession.moduleId === mod.id) {
    index = Math.min(state.resumableSession.data.index || 0, questions.length - 1);
    score = state.resumableSession.data.score || 0;
  }

  function persist() {
    if (index < questions.length) {
      setResumableSession({
        type: 'quiz',
        moduleId: mod.id,
        label: `Quiz · ${mod.code}`,
        progressText: `Pytanie ${index + 1} z ${questions.length}`,
        data: { index, score }
      });
    }
  }

  function renderQ() {
    if (index >= questions.length) {
      setResumableSession(null);
      markModuleStepDone(mod.id, 'drill', `Quiz (${score}/${questions.length}) · ${mod.code}`, 4);

      container.innerHTML = `
        <div class="view-enter complete-box">
          <div class="complete-circle">${icon('check', 26)}</div>
          <h1 style="font-family: var(--font-display); font-size: 1.4rem; font-weight: 700;">Wynik ${score} / ${questions.length}</h1>
          <p style="font-size: 0.9rem; color: var(--ink-tertiary); max-width: 310px;">
            ${score === questions.length ? 'Bezbłędnie — ta konstrukcja wchodzi już naturalnie.' : 'Każda odpowiedź z wyjaśnieniem szybko porządkuje schemat.'}
          </p>
          <div class="stack-xs" style="width: 100%; margin-top: 8px;">
            <button id="btn-to-builder" class="btn btn-full btn-primary" type="button">Dalej: Układanka zdań</button>
            <button id="btn-quiz-today" class="btn btn-full btn-plain" type="button">Wróć do Dziś</button>
          </div>
        </div>
      `;

      container.querySelector('#btn-to-builder')?.addEventListener('click', () => {
        nav.startSession('builder', { moduleId: mod.id });
      });
      container.querySelector('#btn-quiz-today')?.addEventListener('click', () => nav.goTab('today'));
      return;
    }

    persist();
    const q = questions[index];
    const pct = Math.round((index / questions.length) * 100);

    container.innerHTML = `
      <div class="view-enter session-shell">
        <div class="back-bar">
          <button id="btn-exit" class="back-btn" type="button">${icon('chevronLeft', 20)} Zapisz</button>
          <span class="session-counter">${esc(mod.code)} · ${index + 1}/${questions.length}</span>
        </div>

        <div class="progress-track">
          <div class="progress-fill" style="width: ${pct}%"></div>
        </div>

        <div class="group">
          <div class="group-pad">
            <p class="en-sentence" style="font-size: 1.14rem;">${esc(q.prompt)}</p>
          </div>
          <div class="divider-line"></div>
          ${q.options
            .map((opt, i) => {
              let cls = '';
              if (selected !== null) {
                if (i === q.answer) cls = 'is-correct';
                else if (i === selected) cls = 'is-wrong';
              }
              return `
                <button class="quiz-opt ${cls}" data-opt="${i}" type="button" ${selected !== null ? 'disabled' : ''}>
                  <span>${esc(opt)}</span>
                  ${selected !== null && i === q.answer ? icon('check', 18) : ''}
                </button>
              `;
            })
            .join('')}
        </div>

        ${
          selected !== null
            ? `
          <div class="feedback-strip ${selected === q.answer ? 'ok' : 'bad'}">
            <strong>${selected === q.answer ? 'Dobrze.' : 'Wskazówka:'}</strong> ${esc(q.explanation)}
          </div>
          <button id="btn-next-q" class="btn btn-full btn-primary" type="button">
            ${index + 1 < questions.length ? 'Dalej' : 'Zobacz wynik'}
          </button>
        `
            : ''
        }
      </div>
    `;

    container.querySelector('#btn-exit')?.addEventListener('click', () => {
      nav.toast('Postęp quizu zapisany');
      nav.goBack();
    });

    container.querySelectorAll('[data-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selected = Number(btn.dataset.opt);
        if (selected === q.answer) score += 1;
        renderQ();
      });
    });

    container.querySelector('#btn-next-q')?.addEventListener('click', () => {
      index += 1;
      selected = null;
      renderQ();
    });
  }

  renderQ();
}

// ============================================================================
// 4. INTERLEAVED GRAMMAR SPRINT
// ============================================================================
function renderSprintRunner(container, nav, activeMod) {
  const pool = [];
  for (const m of MODULES) {
    if (m.id <= Math.max(activeMod.id, 3)) {
      for (const q of m.quiz) pool.push({ ...q, modCode: m.code });
    }
  }
  const questions = shuffle(pool).slice(0, 6);
  let index = 0;
  let score = 0;
  let selected = null;

  function renderQ() {
    if (index >= questions.length) {
      logActivity(3, `Sprint gramatyczny (${score}/${questions.length})`, activeMod.id, true);
      container.innerHTML = `
        <div class="view-enter complete-box">
          <div class="complete-circle">${icon('check', 26)}</div>
          <h1 style="font-family: var(--font-display); font-size: 1.4rem; font-weight: 700;">Sprint · ${score}/${questions.length}</h1>
          <p style="font-size: 0.9rem; color: var(--ink-tertiary); max-width: 310px;">
            Mieszanie zagadnień trenuje szybkie rozpoznawanie czasu tak jak w realnej rozmowie.
          </p>
          <div class="stack-xs" style="width: 100%; margin-top: 8px;">
            <button id="btn-sprint-again" class="btn btn-full btn-primary" type="button">Nowa seria 6 pytań</button>
            <button id="btn-sprint-done" class="btn btn-full btn-plain" type="button">Wróć</button>
          </div>
        </div>
      `;
      container.querySelector('#btn-sprint-again')?.addEventListener('click', () => renderSprintRunner(container, nav, activeMod));
      container.querySelector('#btn-sprint-done')?.addEventListener('click', () => nav.goBack());
      return;
    }

    const q = questions[index];
    container.innerHTML = `
      <div class="view-enter session-shell">
        <div class="back-bar">
          <button id="btn-exit" class="back-btn" type="button">${icon('chevronLeft', 20)} Wróć</button>
          <span class="session-counter">${esc(q.modCode)} · ${index + 1}/${questions.length}</span>
        </div>

        <div class="progress-track">
          <div class="progress-fill" style="width: ${Math.round((index / questions.length) * 100)}%"></div>
        </div>

        <div class="group">
          <div class="group-pad">
            <p class="en-sentence" style="font-size: 1.12rem;">${esc(q.prompt)}</p>
          </div>
          <div class="divider-line"></div>
          ${q.options
            .map((opt, i) => {
              let cls = '';
              if (selected !== null) {
                if (i === q.answer) cls = 'is-correct';
                else if (i === selected) cls = 'is-wrong';
              }
              return `<button class="quiz-opt ${cls}" data-opt="${i}" type="button" ${selected !== null ? 'disabled' : ''}><span>${esc(opt)}</span></button>`;
            })
            .join('')}
        </div>

        ${
          selected !== null
            ? `
          <div class="feedback-strip ${selected === q.answer ? 'ok' : 'bad'}">
            <strong>${selected === q.answer ? 'Dobrze.' : 'Wyjaśnienie:'}</strong> ${esc(q.explanation)}
          </div>
          <button id="btn-next" class="btn btn-full btn-primary" type="button">
            ${index + 1 < questions.length ? 'Dalej' : 'Podsumowanie'}
          </button>
        `
            : ''
        }
      </div>
    `;

    container.querySelector('#btn-exit')?.addEventListener('click', () => nav.goBack());
    container.querySelectorAll('[data-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selected = Number(btn.dataset.opt);
        if (selected === q.answer) score += 1;
        renderQ();
      });
    });
    container.querySelector('#btn-next')?.addEventListener('click', () => {
      index += 1;
      selected = null;
      renderQ();
    });
  }

  renderQ();
}

// ============================================================================
// 5. THUMB-TAP SENTENCE BUILDER (Resumable + Audio on Check)
// ============================================================================
function renderBuilderRunner(container, nav, mod, params = {}) {
  const puzzles = mod.builders;
  let index = 0;
  let bank = [];
  let chosen = [];
  let status = null;
  let showHint = false;

  const saved = getState().resumableSession;
  if (params.resume && saved?.type === 'builder' && saved.moduleId === mod.id) {
    index = Math.min(saved.data?.index || 0, Math.max(0, puzzles.length - 1));
  }

  function persistBuilder() {
    if (index < puzzles.length) {
      setResumableSession({
        type: 'builder',
        moduleId: mod.id,
        label: `Układanka · ${mod.code}`,
        progressText: `Zdanie ${index + 1} z ${puzzles.length}`,
        data: { index }
      });
    }
  }

  function loadPuzzle() {
    stopSpeaking();
    if (index >= puzzles.length) {
      setResumableSession(null);
      markModuleStepDone(mod.id, 'drill', `Układanka zdań · ${mod.code}`, 3);
      container.innerHTML = `
        <div class="view-enter complete-box">
          <div class="complete-circle">${icon('check', 26)}</div>
          <h1 style="font-family: var(--font-display); font-size: 1.35rem; font-weight: 700;">Szyk opanowany</h1>
          <p style="font-size: 0.9rem; color: var(--ink-tertiary); max-width: 310px;">
            Ułożyłeś wszystkie ${puzzles.length} zdania z modułu ${esc(mod.code)}.
          </p>
          <button id="btn-b-home" class="btn btn-full btn-primary" style="margin-top: 8px;" type="button">Wróć do Dziś</button>
        </div>
      `;
      container.querySelector('#btn-b-home')?.addEventListener('click', () => nav.goTab('today'));
      return;
    }

    persistBuilder();
    const p = puzzles[index];
    bank = shuffle(p.tokens.map((word, idx) => ({ id: `${index}_${idx}`, word })));
    chosen = [];
    status = null;
    showHint = false;
    draw();
  }

  function draw() {
    const p = puzzles[index];
    const usedIds = new Set(chosen.map((c) => c.id));

    container.innerHTML = `
      <div class="view-enter session-shell">
        <div class="back-bar">
          <button id="btn-exit" class="back-btn" type="button">${icon('chevronLeft', 20)} Zapisz</button>
          <span class="session-counter">${esc(mod.code)} · ${index + 1}/${puzzles.length}</span>
        </div>

        <div class="progress-track">
          <div class="progress-fill" style="width: ${Math.round((index / puzzles.length) * 100)}%"></div>
        </div>

        <div class="group group-pad stack-md">
          <div style="font-family: var(--font-display); font-size: 1.12rem; font-weight: 600; line-height: 1.34;">
            ${esc(p.pl)}
          </div>

          <div class="builder-zone ${status === 'ok' ? 'is-correct' : status === 'wrong' ? 'is-wrong' : ''}">
            ${
              chosen.length
                ? chosen
                    .map(
                      (item, pos) =>
                        `<button class="word-tile in-answer" data-remove="${pos}" type="button">${esc(item.word)}</button>`
                    )
                    .join('')
                : `<span style="font-size: 0.84rem; color: var(--ink-tertiary); align-self: center;">Wybierz słowa w kolejności...</span>`
            }
          </div>

          <div class="tile-bank">
            ${bank
              .map(
                (item) => `
              <button class="word-tile ${usedIds.has(item.id) ? 'is-used' : ''}" data-pick="${item.id}" type="button">
                ${esc(item.word)}
              </button>
            `
              )
              .join('')}
          </div>

          ${
            showHint && !status
              ? `
            <div class="hint-box">
              <div class="explain-kicker" style="color: var(--tint); margin-bottom: 2px;">Podpowiedź · kolejność słów</div>
              <div>${esc(p.hint)}</div>
            </div>
          `
              : ''
          }

          ${
            status === 'ok'
              ? `
            <div class="feedback-strip ok row-between">
              <div><strong>Poprawnie.</strong> ${esc(p.en)}</div>
              <button id="btn-builder-speak" class="header-icon-btn" data-speak-id="builder-${mod.id}-${index}" type="button" aria-label="Odsłuchaj zdanie">${icon('volume', 17)}</button>
            </div>
            ${
              p.why
                ? `
              <div class="explain-block" style="margin-top: 0;">
                <div>
                  <div class="explain-kicker">Dlaczego taki szyk?</div>
                  <p class="explain-why">${esc(p.why)}</p>
                </div>
              </div>
            `
                : ''
            }
            <button id="btn-next-p" class="btn btn-full btn-primary" type="button">
              ${index + 1 < puzzles.length ? 'Następne' : 'Zakończ'}
            </button>
          `
              : status === 'wrong'
              ? `
            <div class="feedback-strip bad row-between">
              <div><strong>Poprawna kolejność:</strong><br/>${esc(p.en)}</div>
              <button id="btn-builder-speak" class="header-icon-btn" data-speak-id="builder-${mod.id}-${index}" type="button" aria-label="Odsłuchaj zdanie">${icon('volume', 17)}</button>
            </div>
            ${
              p.why
                ? `
              <div class="explain-block" style="margin-top: 0;">
                <div>
                  <div class="explain-kicker">Dlaczego taki szyk?</div>
                  <p class="explain-why">${esc(p.why)}</p>
                </div>
              </div>
            `
                : ''
            }
            <div class="row-gap">
              <button id="btn-retry-p" class="btn btn-secondary" style="flex: 1;" type="button">Jeszcze raz</button>
              <button id="btn-next-p" class="btn btn-primary" style="flex: 1;" type="button">Dalej</button>
            </div>
          `
              : `
            <div class="row-between">
              <button id="btn-hint-p" class="btn-plain" type="button">Podpowiedź (szyk)</button>
              <button id="btn-clear-p" class="btn-plain" style="color: var(--ink-tertiary);" type="button" ${chosen.length ? '' : 'disabled'}>Wyczyść</button>
            </div>
            <button id="btn-check-p" class="btn btn-full btn-primary" type="button" ${chosen.length < p.tokens.length ? 'disabled' : ''}>
              Sprawdź
            </button>
          `
          }
        </div>
      </div>
    `;

    container.querySelector('#btn-exit')?.addEventListener('click', () => {
      stopSpeaking();
      nav.toast('Postęp zapisany');
      nav.goBack();
    });

    container.querySelector('#btn-builder-speak')?.addEventListener('click', () => {
      speakText(p.en, {
        id: `builder-${mod.id}-${index}`,
        onError: (msg) => nav.toast(msg)
      });
    });

    container.querySelectorAll('[data-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (status) return;
        const item = bank.find((x) => x.id === btn.dataset.pick);
        if (item) {
          chosen.push(item);
          draw();
        }
      });
    });

    container.querySelectorAll('[data-remove]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (status) return;
        chosen.splice(Number(btn.dataset.remove), 1);
        draw();
      });
    });

    container.querySelector('#btn-hint-p')?.addEventListener('click', () => {
      showHint = true;
      draw();
    });

    container.querySelector('#btn-clear-p')?.addEventListener('click', () => {
      chosen = [];
      draw();
    });

    container.querySelector('#btn-check-p')?.addEventListener('click', () => {
      const built = chosen.map((c) => c.word).join(' ').trim();
      status = built.toLowerCase() === p.en.trim().toLowerCase() ? 'ok' : 'wrong';
      draw();
    });

    container.querySelector('#btn-retry-p')?.addEventListener('click', () => {
      chosen = [];
      status = null;
      draw();
    });

    container.querySelector('#btn-next-p')?.addEventListener('click', () => {
      index += 1;
      loadPuzzle();
    });
  }

  loadPuzzle();
}

// ============================================================================
// 6. SHADOWING AUDIO LAB (Home Mode — In-place status updates, iOS-safe)
// ============================================================================
function renderShadowingRunner(container, nav, mod) {
  const sentences = mod.cards;
  let index = 0;

  function setStatus(phase) {
    const slot = container.querySelector('#shadow-status-slot');
    if (!slot) return;
    if (phase === 'playing') {
      slot.innerHTML = `<div class="feedback-strip" style="background: var(--tint-soft); color: var(--tint);">Słuchaj rytmu i wymowy...</div>`;
    } else if (phase === 'repeat') {
      slot.innerHTML = `<div class="feedback-strip ok">Twoja kolej — powtórz to zdanie głośno dwa razy.</div>`;
    } else {
      slot.innerHTML = '';
    }
  }

  function draw() {
    const state = getState();
    const s = sentences[index];

    container.innerHTML = `
      <div class="view-enter session-shell">
        <div class="back-bar">
          <button id="btn-exit" class="back-btn" type="button">${icon('chevronLeft', 20)} Wróć</button>
          <span class="session-counter">Shadowing · ${index + 1}/${sentences.length}</span>
        </div>

        <div class="progress-track">
          <div class="progress-fill" style="width: ${Math.round(((index + 1) / sentences.length) * 100)}%"></div>
        </div>

        <div class="group group-pad stack-md">
          <p style="font-size: 0.88rem; color: var(--ink-tertiary);">${esc(s.pl)}</p>
          <p class="en-sentence" style="font-size: 1.32rem;">${esc(s.en)}</p>
          <div class="explain-block" style="margin-top: 0;">
            <div>
              <div class="explain-kicker">Schemat zdania</div>
              <div class="explain-schema">${esc(s.pattern || s.chunk)}</div>
            </div>
          </div>

          <div id="shadow-status-slot"></div>

          <div class="row-gap">
            <button
              id="btn-shadow-play"
              class="btn btn-primary"
              style="flex: 1;"
              data-speak-id="shadow-${s.id}"
              data-speak-idle-label="Odsłuchaj"
              type="button"
            >
              ${icon('play', 16)} <span data-speak-label>Odsłuchaj</span>
            </button>
            <button
              id="btn-shadow-slow"
              class="btn btn-tinted"
              data-speak-id="shadow-slow-${s.id}"
              data-speak-idle-label="0.75x"
              type="button"
            >
              <span data-speak-label>0.75x</span>
            </button>
          </div>
        </div>

        <div class="group">
          <div class="list-row">
            <span class="row-title">Akcent lektora</span>
            <div class="segmented" style="width: 132px;">
              <button class="seg-btn ${state.voiceAccent === 'en-GB' ? 'active' : ''}" data-accent="en-GB" type="button">UK</button>
              <button class="seg-btn ${state.voiceAccent === 'en-US' ? 'active' : ''}" data-accent="en-US" type="button">US</button>
            </div>
          </div>
        </div>

        <div class="row-between">
          <button id="btn-prev-s" class="btn btn-secondary btn-sm" type="button" ${index === 0 ? 'disabled' : ''}>Poprzednie</button>
          <button id="btn-next-s" class="btn btn-primary btn-sm" type="button">
            ${index + 1 < sentences.length ? 'Następne' : 'Dalej: Mówienie 60s'}
          </button>
        </div>
      </div>
    `;

    container.querySelector('#btn-exit')?.addEventListener('click', () => {
      stopSpeaking();
      nav.goBack();
    });

    const playWithRate = (customRate, speakId) => {
      // Call speakText synchronously inside click handler WITHOUT destroying DOM first!
      const started = speakText(s.en, {
        id: speakId,
        rate: customRate,
        onStart: () => setStatus('playing'),
        onEnd: () => setStatus('repeat'),
        onError: (msg) => {
          setStatus('idle');
          nav.toast(msg);
        }
      });
      if (started) {
        setStatus('playing');
      } else {
        setStatus('idle');
      }
    };

    container.querySelector('#btn-shadow-play')?.addEventListener('click', () => {
      playWithRate(getState().voiceRate || 0.9, `shadow-${s.id}`);
    });
    container.querySelector('#btn-shadow-slow')?.addEventListener('click', () => {
      playWithRate(0.75, `shadow-slow-${s.id}`);
    });

    container.querySelectorAll('[data-accent]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopSpeaking();
        updateState({ voiceAccent: btn.dataset.accent });
        draw();
      });
    });

    container.querySelector('#btn-prev-s')?.addEventListener('click', () => {
      stopSpeaking();
      index = Math.max(0, index - 1);
      draw();
    });

    container.querySelector('#btn-next-s')?.addEventListener('click', () => {
      stopSpeaking();
      if (index + 1 < sentences.length) {
        index += 1;
        draw();
      } else {
        logActivity(6, `Shadowing (${sentences.length} zdań) · ${mod.code}`, mod.id, true);
        nav.startSession('speaking', { moduleId: mod.id });
      }
    });
  }

  draw();
}

// ============================================================================
// 7. SPEAKING TRAINER (60s iOS Clock Style Timer + Starters + Model Audio)
// ============================================================================
function renderSpeakingRunner(container, nav, mod) {
  const sp = mod.speaking;
  let secondsLeft = sp.targetSeconds;
  let running = false;
  let showModel = false;
  const checked = new Set();

  function formatSec(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function updateTimerDisplay() {
    const el = container.querySelector('#speaking-timer');
    if (el) el.textContent = formatSec(secondsLeft);
  }

  function draw() {
    container.innerHTML = `
      <div class="view-enter">
        <div class="back-bar">
          <button id="btn-exit" class="back-btn" type="button">${icon('chevronLeft', 20)} Wróć</button>
          <span class="session-counter">${esc(mod.code)} · Mówienie</span>
        </div>

        <div class="group group-pad stack-md">
          <p style="font-size: 0.92rem; color: var(--ink-primary); line-height: 1.5;">
            ${esc(sp.scenario)}
          </p>

          <div style="padding: 12px 0 4px;">
            <div id="speaking-timer" class="timer-readout">${formatSec(secondsLeft)}</div>
            <div class="row-gap" style="justify-content: center; margin-top: 12px;">
              <button id="btn-timer-toggle" class="btn btn-sm btn-primary" type="button">
                ${running ? 'Pauza' : 'Start'}
              </button>
              <button id="btn-timer-reset" class="btn btn-sm btn-secondary" type="button">Reset</button>
              <button id="btn-open-shadow" class="btn btn-sm btn-tinted" type="button">Shadowing</button>
            </div>
          </div>
        </div>

        <div class="section-header">
          <span class="section-label">Klocki na start</span>
        </div>
        <div class="group">
          ${sp.starters
            .map(
              (st) => `
            <div class="list-row">
              <div class="row-main">
                <div class="row-title is-strong">${esc(st.en)}</div>
                <div class="row-sub">${esc(st.pl)}</div>
              </div>
            </div>
          `
            )
            .join('')}
        </div>

        <div class="section-header">
          <span class="section-label">Samoocena po wypowiedzi</span>
        </div>
        <div class="group">
          ${sp.checklist
            .map(
              (item, i) => `
            <label class="check-row">
              <input type="checkbox" data-sp-check="${i}" ${checked.has(i) ? 'checked' : ''} />
              <span>${esc(item)}</span>
            </label>
          `
            )
            .join('')}
        </div>

        <div class="section-header">
          <span class="section-label">Przykładowa odpowiedź B1</span>
          <button id="btn-toggle-model" class="section-action" type="button">
            ${showModel ? 'Ukryj' : 'Pokaż'}
          </button>
        </div>

        ${
          showModel
            ? `
          <div class="group group-pad stack-sm">
            <p style="font-size: 0.94rem; line-height: 1.56; color: var(--ink-primary);">${esc(sp.modelAnswer)}</p>
            <div class="row-gap">
              <button
                id="btn-speak-model"
                class="btn btn-sm btn-tinted"
                data-speak-id="speaking-model-${mod.id}"
                data-speak-idle-label="Odsłuchaj"
                type="button"
              >
                ${icon('volume', 15)} <span data-speak-label>Odsłuchaj</span>
              </button>
              <button
                id="btn-speak-model-slow"
                class="btn btn-sm btn-secondary"
                data-speak-id="speaking-model-slow-${mod.id}"
                data-speak-idle-label="0.75x"
                type="button"
              >
                <span data-speak-label>0.75x</span>
              </button>
            </div>
          </div>
        `
            : ''
        }

        <div style="margin-top: 18px;">
          <button id="btn-finish-speaking" class="btn btn-full btn-primary" type="button">
            Zalicz sesję mówienia
          </button>
        </div>
      </div>
    `;

    container.querySelector('#btn-exit')?.addEventListener('click', () => {
      cleanupPractice();
      nav.goBack();
    });

    container.querySelector('#btn-timer-toggle')?.addEventListener('click', () => {
      if (running) {
        clearInterval(activeTimerId);
        activeTimerId = null;
        running = false;
        draw();
      } else {
        if (secondsLeft <= 0) secondsLeft = sp.targetSeconds;
        running = true;
        draw();
        activeTimerId = setInterval(() => {
          secondsLeft -= 1;
          updateTimerDisplay();
          if (secondsLeft <= 0) {
            clearInterval(activeTimerId);
            activeTimerId = null;
            running = false;
            nav.toast('Czas minął — dobra robota');
            draw();
          }
        }, 1000);
      }
    });

    container.querySelector('#btn-timer-reset')?.addEventListener('click', () => {
      if (activeTimerId) clearInterval(activeTimerId);
      activeTimerId = null;
      running = false;
      secondsLeft = sp.targetSeconds;
      draw();
    });

    container.querySelector('#btn-open-shadow')?.addEventListener('click', () => {
      cleanupPractice();
      nav.startSession('shadowing', { moduleId: mod.id });
    });

    container.querySelectorAll('[data-sp-check]').forEach((cb) => {
      cb.addEventListener('change', () => {
        const idx = Number(cb.dataset.spCheck);
        if (cb.checked) checked.add(idx);
        else checked.delete(idx);
      });
    });

    container.querySelector('#btn-toggle-model')?.addEventListener('click', () => {
      showModel = !showModel;
      draw();
    });

    container.querySelector('#btn-speak-model')?.addEventListener('click', () => {
      speakText(sp.modelAnswer, {
        id: `speaking-model-${mod.id}`,
        rate: getState().voiceRate || 0.9,
        onError: (msg) => nav.toast(msg)
      });
    });
    container.querySelector('#btn-speak-model-slow')?.addEventListener('click', () => {
      speakText(sp.modelAnswer, {
        id: `speaking-model-slow-${mod.id}`,
        rate: 0.75,
        onError: (msg) => nav.toast(msg)
      });
    });

    container.querySelector('#btn-finish-speaking')?.addEventListener('click', () => {
      cleanupPractice();
      markModuleStepDone(mod.id, 'speaking', `Mówienie 60s · ${mod.code}`, 8);
      nav.toast(`Zaliczono mówienie ${mod.code}`);
      nav.goTab('today');
    });
  }

  draw();
}

// ============================================================================
// 8. B1 WRITING / EMAIL LAB
// ============================================================================
function renderB1TaskRunner(container, nav, mod) {
  const task = mod.b1Task;
  let draft = getState().writingDrafts[String(mod.id)] || '';
  let showModel = false;
  const checked = new Set();

  function getWordStatus(words) {
    if (!task.wordTarget) return `${words} słów`;
    const { min, max } = task.wordTarget;
    if (words >= min && words <= max) return `${words} słów · w celu`;
    return `${words} / ${min}–${max} słów`;
  }

  function inRange(words) {
    return task.wordTarget && words >= task.wordTarget.min && words <= task.wordTarget.max;
  }

  function draw() {
    const words = countWords(draft);

    container.innerHTML = `
      <div class="view-enter">
        <div class="back-bar">
          <button id="btn-exit" class="back-btn" type="button">${icon('chevronLeft', 20)} Wróć</button>
          <span class="session-counter">${esc(mod.code)} · Zadanie B1</span>
        </div>

        <h1 class="large-title" style="font-size: 1.38rem; margin-bottom: 10px;">${esc(task.title)}</h1>

        <div class="group group-pad">
          <div style="font-size: 0.76rem; font-weight: 600; color: var(--tint); margin-bottom: 6px;">${esc(task.badge)}</div>
          <p style="font-size: 0.88rem; color: var(--ink-secondary); white-space: pre-line; line-height: 1.5;">
            ${esc(task.instructions)}
          </p>
        </div>

        <div class="section-header">
          <label for="b1-writing-input" class="section-label">Twoja odpowiedź</label>
          <span id="word-count-badge" class="tabular" style="font-size: 0.78rem; font-weight: 500; color: ${inRange(words) ? 'var(--green-ink)' : 'var(--ink-tertiary)'};">
            ${esc(getWordStatus(words))}
          </span>
        </div>

        <textarea
          id="b1-writing-input"
          class="writing-area"
          placeholder="Napisz odpowiedź po angielsku..."
        >${esc(draft)}</textarea>

        <div class="section-header">
          <span class="section-label">Check-lista B1</span>
        </div>
        <div class="group">
          ${task.checklist
            .map(
              (item, i) => `
            <label class="check-row">
              <input type="checkbox" data-t-check="${i}" ${checked.has(i) ? 'checked' : ''} />
              <span>${esc(item)}</span>
            </label>
          `
            )
            .join('')}
        </div>

        <div class="section-header">
          <span class="section-label">Wzorzec B1</span>
          <button id="btn-toggle-sample" class="section-action" type="button">${showModel ? 'Ukryj' : 'Porównaj'}</button>
        </div>

        ${
          showModel
            ? `
          <div class="group group-pad stack-sm">
            <p style="font-size: 0.92rem; white-space: pre-line; line-height: 1.56; color: var(--ink-primary);">
              ${esc(task.modelAnswer)}
            </p>
            <div>
              <button
                id="btn-listen-sample"
                class="btn btn-sm btn-tinted"
                data-speak-id="b1task-model-${mod.id}"
                data-speak-idle-label="Odsłuchaj wzór"
                type="button"
              >
                ${icon('volume', 15)} <span data-speak-label>Odsłuchaj wzór</span>
              </button>
            </div>
          </div>
        `
            : ''
        }

        <div style="margin-top: 18px;">
          <button id="btn-complete-b1task" class="btn btn-full btn-primary" type="button">
            Zalicz zadanie B1
          </button>
        </div>
      </div>
    `;

    container.querySelector('#btn-exit')?.addEventListener('click', () => {
      stopSpeaking();
      nav.goBack();
    });

    const area = container.querySelector('#b1-writing-input');
    const badge = container.querySelector('#word-count-badge');
    area?.addEventListener('input', () => {
      draft = area.value;
      saveWritingDraft(mod.id, draft);
      const w = countWords(draft);
      if (badge) {
        badge.textContent = getWordStatus(w);
        badge.style.color = inRange(w) ? 'var(--green-ink)' : 'var(--ink-tertiary)';
      }
    });

    container.querySelectorAll('[data-t-check]').forEach((cb) => {
      cb.addEventListener('change', () => {
        const idx = Number(cb.dataset.tCheck);
        if (cb.checked) checked.add(idx);
        else checked.delete(idx);
      });
    });

    container.querySelector('#btn-toggle-sample')?.addEventListener('click', () => {
      showModel = !showModel;
      draw();
    });

    container.querySelector('#btn-listen-sample')?.addEventListener('click', () => {
      speakText(task.modelAnswer, {
        id: `b1task-model-${mod.id}`,
        rate: getState().voiceRate || 0.9,
        onError: (msg) => nav.toast(msg)
      });
    });

    container.querySelector('#btn-complete-b1task')?.addEventListener('click', () => {
      stopSpeaking();
      markModuleStepDone(mod.id, 'b1task', `Zadanie B1 · ${mod.code}`, 8);
      nav.toast(`Zadanie B1 (${mod.code}) zaliczone`);
      nav.goTab('today');
    });
  }

  draw();
}

// ============================================================================
// 9. B1 CHECKPOINT MOCK EXAM
// ============================================================================
function renderMockExamRunner(container, nav) {
  const questions = B1_MOCK_QUESTIONS;
  let index = 0;
  let score = 0;
  let selected = null;

  function draw() {
    if (index >= questions.length) {
      const pct = Math.round((score / questions.length) * 100);
      const prevBest = getState().mockBestScore;
      if (prevBest === null || score > prevBest) {
        updateState({ mockBestScore: score });
      }
      logActivity(6, `Checkpoint B1 (${score}/${questions.length})`, null, true);

      let verdict = 'Dobry punkt startowy — przerób Etap 1 i 2, a wynik szybko przekroczy 70%.';
      if (pct >= 80) verdict = 'Mocny poziom B1. Możesz śmiało podejść do próbnego arkusza Cambridge PET lub TELC.';
      else if (pct >= 60) verdict = 'Blisko progu zdawalności B1 (60–70%). Dopracuj Etap 3 i 4.';

      container.innerHTML = `
        <div class="view-enter complete-box">
          <div class="complete-circle">${icon('award', 26)}</div>
          <div style="font-size: 0.8rem; color: var(--ink-tertiary);">Checkpoint B1</div>
          <div style="font-family: var(--font-display); font-size: 2.1rem; font-weight: 700; font-variant-numeric: tabular-nums;">
            ${score}/${questions.length} (${pct}%)
          </div>
          <p style="font-size: 0.9rem; color: var(--ink-tertiary); max-width: 320px; line-height: 1.48;">
            ${esc(verdict)}
          </p>
          <div class="stack-xs" style="width: 100%; margin-top: 8px;">
            <button id="btn-mock-today" class="btn btn-full btn-primary" type="button">Wróć do Dziś</button>
            <button id="btn-mock-again" class="btn btn-full btn-plain" type="button">Powtórz test</button>
          </div>
        </div>
      `;

      container.querySelector('#btn-mock-again')?.addEventListener('click', () => renderMockExamRunner(container, nav));
      container.querySelector('#btn-mock-today')?.addEventListener('click', () => nav.goTab('today'));
      return;
    }

    const q = questions[index];
    container.innerHTML = `
      <div class="view-enter session-shell">
        <div class="back-bar">
          <button id="btn-exit" class="back-btn" type="button">${icon('chevronLeft', 20)} Wróć</button>
          <span class="session-counter">Checkpoint B1 · ${index + 1}/${questions.length}</span>
        </div>

        <div class="progress-track">
          <div class="progress-fill" style="width: ${Math.round((index / questions.length) * 100)}%"></div>
        </div>

        <div class="group">
          <div class="group-pad">
            <div style="font-size: 0.76rem; font-weight: 500; color: var(--ink-tertiary); margin-bottom: 6px;">
              ${esc(q.section)}
            </div>
            <p class="en-sentence" style="font-size: 1.08rem;">${esc(q.prompt)}</p>
          </div>
          <div class="divider-line"></div>
          ${q.options
            .map((opt, i) => {
              let cls = '';
              if (selected !== null) {
                if (i === q.answer) cls = 'is-correct';
                else if (i === selected) cls = 'is-wrong';
              }
              return `<button class="quiz-opt ${cls}" data-opt="${i}" type="button" ${selected !== null ? 'disabled' : ''}><span>${esc(opt)}</span></button>`;
            })
            .join('')}
        </div>

        ${
          selected !== null
            ? `
          <div class="feedback-strip ${selected === q.answer ? 'ok' : 'bad'}">
            <strong>${selected === q.answer ? 'Punkt dla Ciebie.' : 'Klucz B1:'}</strong> ${esc(q.explanation)}
          </div>
          <button id="btn-next-m" class="btn btn-full btn-primary" type="button">
            ${index + 1 < questions.length ? 'Dalej' : 'Zobacz wynik'}
          </button>
        `
            : ''
        }
      </div>
    `;

    container.querySelector('#btn-exit')?.addEventListener('click', () => nav.goBack());
    container.querySelectorAll('[data-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selected = Number(btn.dataset.opt);
        if (selected === q.answer) score += 1;
        draw();
      });
    });
    container.querySelector('#btn-next-m')?.addEventListener('click', () => {
      index += 1;
      selected = null;
      draw();
    });
  }

  draw();
}
