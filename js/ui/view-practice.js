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
import { esc, icon } from './icons.js';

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
// PRACTICE HUB ("Trening" Tab)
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
      badge: dueCount > 0 ? `${dueCount} do powtórki` : 'Na bieżąco',
      badgeClass: dueCount > 0 ? 'tag-work' : 'tag-success',
      duration: '3–5 min · Cichy',
      title: 'Powtórki zdań (SRS)',
      desc: 'Aktywne przypominanie pełnych zdań z inteligentnymi odstępami czasu. Działa po cichu, zapisuje po każdej karcie.',
      cta: dueCount > 0 ? `Powtórz teraz (${dueCount})` : `Ćwicz zdania z ${activeMod.code}`,
      action: () => nav.startSession('srs', { queueMode: dueCount > 0 ? 'due' : 'module', moduleId: activeMod.id })
    },
    {
      id: 'sprint',
      mode: 'work',
      badge: 'Cichy · Interleaving',
      badgeClass: 'tag-work',
      duration: '3 min · 6 pytań',
      title: 'Szybki Sprint Gramatyczny',
      desc: 'Mieszanka 6 praktycznych pytań z Twojego aktualnego i poprzednich modułów — utrwala refleks w przerwie w pracy.',
      cta: 'Start sprintu',
      action: () => nav.startSession('sprint', { moduleId: activeMod.id })
    },
    {
      id: 'builder',
      mode: 'work',
      badge: 'Cichy · Kciukiem',
      badgeClass: 'tag-work',
      duration: '3 min · Bez pisania',
      title: 'Układanka Zdań (Szyk zdania)',
      desc: `Klikaj kafelki słów w naturalnej kolejności (Moduł ${activeMod.id}: ${activeMod.code}). Idealne w pracy bez klawiatury.`,
      cta: `Ułóż zdania (${activeMod.code})`,
      action: () => nav.startSession('builder', { moduleId: activeMod.id })
    },
    {
      id: 'shadowing',
      mode: 'home',
      badge: 'W domu · Lektor',
      badgeClass: 'tag-home',
      duration: '6–10 min · Audio',
      title: 'Shadowing Audio Lab',
      desc: 'Słuchasz naturalnego zdania po angielsku (UK/US, 0.75x–1.0x) i od razu powtarzasz na głos. Najskuteczniejsza metoda na płynność.',
      cta: `Otwórz studio (${activeMod.code})`,
      action: () => nav.startSession('shadowing', { moduleId: activeMod.id })
    },
    {
      id: 'speaking',
      mode: 'home',
      badge: 'W domu · Mówienie',
      badgeClass: 'tag-home',
      duration: '5–8 min · Timer 60s',
      title: 'Trener Mówienia (Przełamanie blokady)',
      desc: 'Scenariusz z życia lub B1, 4 gotowe klocki na start (zero pustki w głowie), timer i wzorcowa odpowiedź do odsłuchania.',
      cta: `Ćwicz mówienie (${activeMod.code})`,
      action: () => nav.startSession('speaking', { moduleId: activeMod.id })
    },
    {
      id: 'b1task',
      mode: 'home',
      badge: 'W domu · Pisanie B1',
      badgeClass: 'tag-home',
      duration: '8–12 min · Check-lista',
      title: 'Laboratorium Maili i Pisania B1',
      desc: 'Napisz krótkiego maila lub tekst z żywym licznikiem słów (cel B1), 4-punktową check-listą i gotowym wzorcem.',
      cta: `Otwórz zadanie (${activeMod.code})`,
      action: () => nav.startSession('b1task', { moduleId: activeMod.id })
    },
    {
      id: 'mock',
      mode: 'work',
      badge: state.mockBestScore !== null ? `Najlepszy: ${state.mockBestScore}/10` : 'PET / TELC',
      badgeClass: 'tag-accent',
      duration: '6 min · 10 pytań · Cichy',
      title: 'Checkpoint B1 (Mini-Egzamin)',
      desc: 'Przekrojowy sprawdzian B1: komunikaty i parafrazy (Reading), gramatyka w kontekście i naturalne reakcje mailowe.',
      cta: 'Sprawdź gotowość B1',
      action: () => nav.startSession('mock', {})
    }
  ];

  const visible = items.filter((item) => filter === 'all' || item.mode === filter);

  container.innerHTML = `
    <div class="view-enter stack-md">
      <div>
        <h1 class="page-title">Trening umiejętności</h1>
        <p class="page-lead">Krótkie, konkretne narzędzia dopasowane do tego, czy masz teraz ciszę w pracy, czy warunki w domu.</p>
      </div>

      <div class="pill-strip" role="tablist" aria-label="Filtr trybu ćwiczeń">
        <button class="filter-pill ${filter === 'all' ? 'active' : ''}" data-filter="all" type="button">Wszystkie</button>
        <button class="filter-pill ${filter === 'work' ? 'active' : ''}" data-filter="work" type="button">W pracy (ciche)</button>
        <button class="filter-pill ${filter === 'home' ? 'active' : ''}" data-filter="home" type="button">W domu (audio)</button>
      </div>

      <!-- Active Module Selector for Practice -->
      <div class="card" style="padding: 13px 15px; background: var(--bg-surface-subtle);">
        <div class="row-between" style="gap: 10px;">
          <label for="practice-module-select" style="font-size: 0.78rem; font-weight: 700; color: var(--ink-secondary); white-space: nowrap;">
            Zakres ćwiczeń:
          </label>
          <select id="practice-module-select" style="flex: 1; min-width: 0; background: var(--bg-surface); border: 1px solid var(--border-strong); border-radius: 8px; padding: 6px 10px; font-size: 0.84rem; font-weight: 600;">
            ${MODULES.map(
              (m) =>
                `<option value="${m.id}" ${m.id === activeMod.id ? 'selected' : ''}>${esc(m.code)}: ${esc(m.title)}</option>`
            ).join('')}
          </select>
        </div>
      </div>

      <div class="stack-sm">
        ${visible
          .map(
            (item) => `
          <article class="card">
            <div class="row-between" style="margin-bottom: 7px;">
              <span class="tag ${item.badgeClass}">${esc(item.badge)}</span>
              <span class="tag tag-mono">${esc(item.duration)}</span>
            </div>
            <h2 style="font-size: 1rem; font-weight: 800; letter-spacing: -0.015em;">${esc(item.title)}</h2>
            <p style="font-size: 0.84rem; color: var(--ink-secondary); margin: 5px 0 13px; line-height: 1.48;">
              ${esc(item.desc)}
            </p>
            <button class="btn btn-sm ${item.mode === 'home' ? 'btn-home' : 'btn-primary'}" data-launch="${item.id}" type="button">
              ${esc(item.cta)} ${icon('arrowRight', 15)}
            </button>
          </article>
        `
          )
          .join('')}
      </div>
    </div>
  `;

  container.querySelectorAll('.filter-pill[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      renderPracticeHub(container, nav, btn.dataset.filter);
    });
  });

  container.querySelector('#practice-module-select')?.addEventListener('change', (e) => {
    updateState({ activeModuleId: Number(e.target.value) });
    nav.toast(`Przełączono zakres na Moduł ${e.target.value}`);
    renderPracticeHub(container, nav, filter);
  });

  visible.forEach((item) => {
    container.querySelector(`[data-launch="${item.id}"]`)?.addEventListener('click', item.action);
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
  if (type === 'builder') return renderBuilderRunner(container, nav, mod);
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
  const isWork = getState().mode === 'work';

  container.innerHTML = `
    <div class="view-enter session-shell">
      <div class="back-bar">
        <button id="btn-exit" class="back-btn" type="button">${icon('arrowLeft', 18)} Wróć</button>
        <span class="tag tag-work">Cichy · 2 min · ${esc(mod.code)}</span>
      </div>

      <section class="card">
        <span class="tag tag-accent" style="margin-bottom: 8px;">Ściągawka bez żargonu</span>
        <h1 class="page-title" style="font-size: 1.24rem;">${esc(mod.title)}</h1>
        <p style="font-size: 0.92rem; color: var(--ink-primary); margin-top: 10px; line-height: 1.6;">
          ${esc(cs.coreIdea)}
        </p>
      </section>

      <section class="card">
        <h2 style="font-size: 0.92rem; font-weight: 800; margin-bottom: 10px;">Wzór w 30 sekund</h2>
        <div class="formula-list">
          ${cs.formulas
            .map(
              (f) => `
            <div class="formula-item">
              <div class="formula-label">${esc(f.label)}</div>
              <div class="formula-pattern">${esc(f.pattern)}</div>
              <div class="formula-example">${esc(f.example)}</div>
            </div>
          `
            )
            .join('')}
        </div>
      </section>

      <section class="card">
        <h2 style="font-size: 0.92rem; font-weight: 800; margin-bottom: 10px;">3 najczęstsze pułapki Polaków</h2>
        <div class="stack-sm">
          ${cs.polishTraps
            .map(
              (t) => `
            <div class="trap-card">
              <div class="trap-wrong">✗ ${esc(t.wrong)}</div>
              <div class="trap-right">✓ ${esc(t.right)}</div>
              <div class="trap-why">${esc(t.why)}</div>
            </div>
          `
            )
            .join('')}
        </div>
      </section>

      <section class="card">
        <div class="row-between" style="margin-bottom: 10px;">
          <h2 style="font-size: 0.92rem; font-weight: 800;">Przykłady z życia</h2>
          ${isWork ? `<span class="tag tag-work">Dźwięk wyciszony</span>` : `<span class="tag tag-home">Kliknij, by odsłuchać</span>`}
        </div>
        <div class="stack-sm">
          ${cs.quickExamples
            .map(
              (ex, idx) => `
            <div class="phrase-row">
              <div>
                <div class="phrase-en">${esc(ex.en)}</div>
                <div class="phrase-pl">${esc(ex.pl)}</div>
              </div>
              <button class="icon-btn" data-speak-ex="${idx}" type="button" aria-label="Odsłuchaj przykład">${icon('volume', 16)}</button>
            </div>
          `
            )
            .join('')}
        </div>
      </section>

      <div class="stack-sm">
        <button id="btn-done-cheat-next" class="btn btn-full btn-primary" type="button">
          Rozumiem — przejdź do fiszek ${icon('arrowRight', 18)}
        </button>
        <button id="btn-done-cheat-only" class="btn btn-full btn-secondary" type="button">
          Oznacz ściągawkę jako przeczytaną i wróć
        </button>
      </div>
    </div>
  `;

  container.querySelector('#btn-exit')?.addEventListener('click', () => nav.goBack());

  container.querySelectorAll('[data-speak-ex]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ex = cs.quickExamples[Number(btn.dataset.speakEx)];
      if (ex) speakText(ex.en);
    });
  });

  container.querySelector('#btn-done-cheat-next')?.addEventListener('click', () => {
    markModuleStepDone(mod.id, 'cheat', `Przerobiono ściągawkę · ${mod.code}`, 2);
    nav.toast(`Zaliczono ściągawkę ${mod.code}!`);
    nav.startSession('srs', { moduleId: mod.id });
  });

  container.querySelector('#btn-done-cheat-only')?.addEventListener('click', () => {
    markModuleStepDone(mod.id, 'cheat', `Przerobiono ściągawkę · ${mod.code}`, 2);
    nav.toast(`Zaliczono ściągawkę ${mod.code}!`);
    nav.goTab('today');
  });
}

// ============================================================================
// 2. SRS FLASHCARDS RUNNER (Full-sentence active recall, resumable!)
// ============================================================================
function renderSrsRunner(container, nav, params = {}) {
  const state = getState();
  const isWork = state.mode === 'work';
  let deck = [];
  let index = 0;
  let moduleScopeId = params.moduleId || null;

  if (params.resume && state.resumableSession?.type === 'srs') {
    const saved = state.resumableSession.data;
    const allMap = new Map(getAllCards().map((c) => [c.id, c]));
    deck = (saved.cardIds || []).map((id) => allMap.get(id)).filter(Boolean);
    index = Math.min(saved.index || 0, Math.max(0, deck.length - 1));
    moduleScopeId = saved.moduleScopeId || null;
  } else if (params.queueMode === 'due') {
    deck = getDueQueue(10);
    if (!deck.length) {
      const mod = getModuleById(state.activeModuleId);
      deck = mod.cards.map((c) => ({ ...c, moduleId: mod.id, moduleCode: mod.code }));
      moduleScopeId = mod.id;
    }
  } else {
    const mod = getModuleById(params.moduleId || state.activeModuleId);
    deck = mod.cards.map((c) => ({ ...c, moduleId: mod.id, moduleCode: mod.code }));
    moduleScopeId = mod.id;
  }

  let revealed = false;
  let ratedCount = 0;

  function persistDraft() {
    if (index < deck.length) {
      setResumableSession({
        type: 'srs',
        moduleId: moduleScopeId || state.activeModuleId,
        label: moduleScopeId ? `Fiszki SRS · M${String(moduleScopeId).padStart(2, '0')}` : 'Powtórki dzienne SRS',
        progressText: `Karta ${index + 1} z ${deck.length}`,
        data: {
          cardIds: deck.map((c) => c.id),
          index,
          moduleScopeId
        }
      });
    }
  }

  function renderCard() {
    stopSpeaking();

    if (index >= deck.length) {
      setResumableSession(null);
      if (moduleScopeId) {
        markModuleStepDone(
          moduleScopeId,
          'cards',
          `Przerobiono fiszki zdaniowe · M${String(moduleScopeId).padStart(2, '0')}`,
          3
        );
      } else {
        logActivity(3, `Powtórzono ${ratedCount} zdań w SRS`, null, true);
      }

      container.innerHTML = `
        <div class="view-enter card complete-card">
          <div class="complete-badge">${icon('check', 28)}</div>
          <h1 class="page-title" style="font-size: 1.3rem;">Świetna robota!</h1>
          <p style="font-size: 0.9rem; color: var(--ink-secondary); max-width: 340px;">
            Oceniono <strong>${ratedCount}</strong> pełnych zdań. System sam podpowie, które z nich odświeżyć jutro lub za kilka dni.
          </p>
          <div class="stack-sm" style="width: 100%; margin-top: 8px;">
            ${
              moduleScopeId
                ? `<button id="btn-srs-next-quiz" class="btn btn-full btn-primary" type="button">Dalej: Szybki Quiz (3 min) ${icon('arrowRight', 17)}</button>`
                : ''
            }
            <button id="btn-srs-home" class="btn btn-full btn-secondary" type="button">Wróć do Planu na dziś</button>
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
    const card = deck[index];
    const pct = Math.round((index / deck.length) * 100);

    container.innerHTML = `
      <div class="view-enter session-shell">
        <div class="back-bar">
          <button id="btn-exit" class="back-btn" type="button">${icon('arrowLeft', 18)} Zapisz i wyjdź</button>
          <span class="session-counter">${index + 1} / ${deck.length}</span>
        </div>

        <div class="progress-track">
          <div class="progress-fill ${isWork ? 'is-work' : ''}" style="width: ${pct}%"></div>
        </div>

        ${
          isWork
            ? `<div class="silent-strip">${icon('volumeOff', 14)} Tryb cichy · auto-zapis po każdej karcie — możesz zamknąć w dowolnej chwili</div>`
            : ''
        }

        <div class="flashcard">
          <div>
            <div class="row-between" style="margin-bottom: 14px;">
              <span class="tag tag-mono">${esc(card.moduleCode || 'SRS')}</span>
              <span class="tag tag-accent">${esc(card.context)}</span>
            </div>
            <div style="font-size: 0.74rem; font-weight: 700; color: var(--ink-tertiary); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 6px;">
              Powiedz w myślach (lub na głos) po angielsku:
            </div>
            <div class="flashcard-prompt">${esc(card.pl)}</div>
          </div>

          ${
            revealed
              ? `
            <div class="flashcard-answer">
              <div class="row-between" style="align-items: flex-start;">
                <div class="en-quote">${esc(card.en)}</div>
                <button id="btn-card-speak" class="icon-btn" type="button" aria-label="Odsłuchaj zdanie" title="Odsłuchaj wymowę">
                  ${icon('volume', 17)}
                </button>
              </div>
              <div>
                <span class="en-highlight" style="font-size: 0.78rem;">Klucz: ${esc(card.chunk)}</span>
              </div>
              <p style="font-size: 0.8rem; color: var(--ink-secondary);">${esc(card.tip)}</p>
            </div>
          `
              : `
            <div style="padding-top: 8px;">
              <button id="btn-reveal-card" class="btn btn-full btn-primary" type="button">
                Sprawdź zdanie
              </button>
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
      nav.toast('Postęp fiszek zapisany — wrócisz dokładnie tu');
      nav.goBack();
    });

    container.querySelector('#btn-reveal-card')?.addEventListener('click', () => {
      revealed = true;
      renderCard();
      if (!isWork) {
        speakText(card.en);
      }
    });

    container.querySelector('#btn-card-speak')?.addEventListener('click', () => {
      speakText(card.en);
    });

    container.querySelectorAll('[data-rate]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rating = btn.dataset.rate;
        rateCard(card.id, rating);
        ratedCount += 1;
        // If "again", gently re-queue at the end of current session if not already repeated once
        if (rating === 'again' && !card._requeued) {
          deck.push({ ...card, _requeued: true });
        }
        index += 1;
        revealed = false;
        renderCard();
      });
    });
  }

  renderCard();
}

// ============================================================================
// 3. CONTEXTUAL QUIZ RUNNER (Silent, interruptible, instant Polish feedback)
// ============================================================================
function renderQuizRunner(container, nav, mod, params = {}) {
  const state = getState();
  let questions = mod.quiz;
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
      markModuleStepDone(mod.id, 'drill', `Ukończono Quiz (${score}/${questions.length}) · ${mod.code}`, 4);

      container.innerHTML = `
        <div class="view-enter card complete-card">
          <div class="complete-badge">${icon('award', 28)}</div>
          <span class="tag tag-success">Wynik: ${score} / ${questions.length}</span>
          <h1 class="page-title" style="font-size: 1.3rem;">Quiz zaliczony!</h1>
          <p style="font-size: 0.9rem; color: var(--ink-secondary); max-width: 340px;">
            ${
              score === questions.length
                ? 'Bezbłędnie! Struktura wchodzi już automatycznie.'
                : 'Dobra robota — każda pomyłka z wyjaśnieniem utrwala poprawny wzór szybciej niż bierne czytanie.'
            }
          </p>
          <div class="stack-sm" style="width: 100%; margin-top: 8px;">
            <button id="btn-to-builder" class="btn btn-full btn-primary" type="button">
              Utrwal w Układance Zdań (2 min · cicho) ${icon('arrowRight', 17)}
            </button>
            <button id="btn-quiz-today" class="btn btn-full btn-secondary" type="button">Wróć do Planu na dziś</button>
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
          <button id="btn-exit" class="back-btn" type="button">${icon('arrowLeft', 18)} Zapisz i wyjdź</button>
          <span class="session-counter">${esc(mod.code)} · ${index + 1}/${questions.length}</span>
        </div>

        <div class="progress-track">
          <div class="progress-fill is-work" style="width: ${pct}%"></div>
        </div>

        <section class="card">
          <span class="tag tag-work" style="margin-bottom: 10px;">Cichy quiz w kontekście</span>
          <p class="en-quote" style="font-size: 1.1rem;">${esc(q.prompt)}</p>

          <div class="stack-sm" style="margin-top: 16px;">
            ${q.options
              .map((opt, i) => {
                let cls = '';
                if (selected !== null) {
                  if (i === q.answer) cls = 'is-correct';
                  else if (i === selected) cls = 'is-wrong';
                }
                return `
                  <button class="quiz-option ${cls}" data-opt="${i}" type="button" ${selected !== null ? 'disabled' : ''}>
                    <span>${esc(opt)}</span>
                    ${
                      selected !== null && i === q.answer
                        ? icon('check', 18)
                        : ''
                    }
                  </button>
                `;
              })
              .join('')}
          </div>

          ${
            selected !== null
              ? `
            <div class="feedback-box ${selected === q.answer ? 'ok' : 'bad'}" style="margin-top: 14px;">
              <strong>${selected === q.answer ? 'Dobrze!' : 'Zwróć uwagę:'}</strong> ${esc(q.explanation)}
            </div>
            <button id="btn-next-q" class="btn btn-full btn-primary" style="margin-top: 12px;" type="button">
              ${index + 1 < questions.length ? 'Następne pytanie' : 'Zobacz wynik'} ${icon('arrowRight', 17)}
            </button>
          `
              : ''
          }
        </section>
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
// 4. INTERLEAVED GRAMMAR SPRINT (6 mixed questions from modules <= active)
// ============================================================================
function renderSprintRunner(container, nav, activeMod) {
  const pool = [];
  for (const m of MODULES) {
    if (m.id <= Math.max(activeMod.id, 3)) {
      for (const q of m.quiz) {
        pool.push({ ...q, modCode: m.code });
      }
    }
  }
  const questions = shuffle(pool).slice(0, 6);
  let index = 0;
  let score = 0;
  let selected = null;

  function renderQ() {
    if (index >= questions.length) {
      logActivity(3, `Sprint gramatyczny: ${score}/${questions.length}`, activeMod.id, true);
      container.innerHTML = `
        <div class="view-enter card complete-card">
          <div class="complete-badge">${icon('award', 28)}</div>
          <span class="tag tag-accent">Sprint zakończony · ${score}/${questions.length}</span>
          <h1 class="page-title" style="font-size: 1.28rem;">Mieszanka utrwalona!</h1>
          <p style="font-size: 0.88rem; color: var(--ink-secondary); max-width: 340px;">
            Mieszanie tematów (interleaving) zmusza mózg do rozpoznawania struktury dokładnie tak, jak w prawdziwej rozmowie.
          </p>
          <div class="stack-sm" style="width: 100%; margin-top: 8px;">
            <button id="btn-sprint-again" class="btn btn-full btn-primary" type="button">Nowa mieszanka 6 pytań</button>
            <button id="btn-sprint-done" class="btn btn-full btn-secondary" type="button">Wróć</button>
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
          <button id="btn-exit" class="back-btn" type="button">${icon('arrowLeft', 18)} Wyjdź</button>
          <span class="session-counter">Sprint · ${index + 1}/${questions.length}</span>
        </div>

        <div class="progress-track">
          <div class="progress-fill" style="width: ${Math.round((index / questions.length) * 100)}%"></div>
        </div>

        <section class="card">
          <span class="tag tag-mono" style="margin-bottom: 10px;">${esc(q.modCode)} · Mieszanka</span>
          <p class="en-quote" style="font-size: 1.08rem;">${esc(q.prompt)}</p>

          <div class="stack-sm" style="margin-top: 16px;">
            ${q.options
              .map((opt, i) => {
                let cls = '';
                if (selected !== null) {
                  if (i === q.answer) cls = 'is-correct';
                  else if (i === selected) cls = 'is-wrong';
                }
                return `<button class="quiz-option ${cls}" data-opt="${i}" type="button" ${selected !== null ? 'disabled' : ''}><span>${esc(opt)}</span></button>`;
              })
              .join('')}
          </div>

          ${
            selected !== null
              ? `
            <div class="feedback-box ${selected === q.answer ? 'ok' : 'bad'}" style="margin-top: 14px;">
              <strong>${selected === q.answer ? 'Świetnie!' : 'Wyjaśnienie:'}</strong> ${esc(q.explanation)}
            </div>
            <button id="btn-next" class="btn btn-full btn-primary" style="margin-top: 12px;" type="button">
              ${index + 1 < questions.length ? 'Dalej' : 'Podsumowanie'} ${icon('arrowRight', 17)}
            </button>
          `
              : ''
          }
        </section>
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
// 5. THUMB-TAP SENTENCE BUILDER (Silent, zero keyboard typing!)
// ============================================================================
function renderBuilderRunner(container, nav, mod) {
  const puzzles = mod.builders;
  let index = 0;
  let bank = [];
  let chosen = [];
  let status = null; // null | 'ok' | 'wrong'
  let showHint = false;

  function loadPuzzle() {
    if (index >= puzzles.length) {
      markModuleStepDone(mod.id, 'drill', `Ukończono Układankę Zdań · ${mod.code}`, 3);
      container.innerHTML = `
        <div class="view-enter card complete-card">
          <div class="complete-badge">${icon('check', 28)}</div>
          <h1 class="page-title" style="font-size: 1.28rem;">Szyk zdania opanowany!</h1>
          <p style="font-size: 0.88rem; color: var(--ink-secondary); max-width: 340px;">
            Ułożyłeś wszystkie ${puzzles.length} zdania z modułu ${esc(mod.code)}. Krok „Quiz + Układanka” jest zaliczony.
          </p>
          <div class="stack-sm" style="width: 100%; margin-top: 8px;">
            <button id="btn-b-home" class="btn btn-full btn-primary" type="button">Wróć do Planu na dziś</button>
          </div>
        </div>
      `;
      container.querySelector('#btn-b-home')?.addEventListener('click', () => nav.goTab('today'));
      return;
    }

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
          <button id="btn-exit" class="back-btn" type="button">${icon('arrowLeft', 18)} Wyjdź</button>
          <span class="session-counter">Układanka · ${index + 1}/${puzzles.length}</span>
        </div>

        <div class="progress-track">
          <div class="progress-fill is-work" style="width: ${Math.round((index / puzzles.length) * 100)}%"></div>
        </div>

        <section class="card stack-md">
          <div>
            <span class="tag tag-work" style="margin-bottom: 8px;">Ułóż zdanie kciukiem (cicho)</span>
            <div style="font-size: 1.08rem; font-weight: 700; line-height: 1.38;">${esc(p.pl)}</div>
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
                : `<span style="font-size: 0.84rem; color: var(--ink-tertiary); align-self: center;">Klikaj poniższe słowa po kolei...</span>`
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
            showHint
              ? `<p style="font-size: 0.8rem; color: var(--accent-ink); background: var(--accent-soft); padding: 9px 12px; border-radius: 10px;">Podpowiedź: ${esc(p.hint)}</p>`
              : ''
          }

          ${
            status === 'ok'
              ? `
            <div class="feedback-box ok"><strong>Idealnie!</strong> ${esc(p.en)}</div>
            <button id="btn-next-p" class="btn btn-full btn-primary" type="button">
              ${index + 1 < puzzles.length ? 'Następne zdanie' : 'Zakończ'} ${icon('arrowRight', 17)}
            </button>
          `
              : status === 'wrong'
              ? `
            <div class="feedback-box bad">
              <strong>Prawie! Poprawny szyk to:</strong><br/>${esc(p.en)}
            </div>
            <div class="row-gap">
              <button id="btn-retry-p" class="btn btn-secondary" style="flex: 1;" type="button">Spróbuj jeszcze raz</button>
              <button id="btn-next-p" class="btn btn-primary" style="flex: 1;" type="button">Dalej</button>
            </div>
          `
              : `
            <div class="row-between">
              <button id="btn-hint-p" class="btn btn-sm btn-ghost" type="button">Podpowiedź</button>
              <button id="btn-clear-p" class="btn btn-sm btn-ghost" type="button" ${chosen.length ? '' : 'disabled'}>Wyczyść</button>
            </div>
            <button id="btn-check-p" class="btn btn-full btn-primary" type="button" ${chosen.length < p.tokens.length ? 'disabled' : ''}>
              Sprawdź szyk
            </button>
          `
          }
        </section>
      </div>
    `;

    container.querySelector('#btn-exit')?.addEventListener('click', () => nav.goBack());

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
// 6. SHADOWING AUDIO LAB (Home Mode — Listen + Repeat Aloud)
// ============================================================================
function renderShadowingRunner(container, nav, mod) {
  const sentences = mod.cards;
  let index = 0;
  let phase = 'idle'; // 'idle' | 'playing' | 'repeat'

  function draw() {
    const state = getState();
    const s = sentences[index];

    container.innerHTML = `
      <div class="view-enter session-shell">
        <div class="back-bar">
          <button id="btn-exit" class="back-btn" type="button">${icon('arrowLeft', 18)} Wyjdź</button>
          <span class="session-counter">Shadowing · ${index + 1}/${sentences.length}</span>
        </div>

        <div class="progress-track">
          <div class="progress-fill is-home" style="width: ${Math.round(((index + 1) / sentences.length) * 100)}%"></div>
        </div>

        <section class="card stack-md">
          <div class="row-between">
            <span class="tag tag-home">${icon('headphones', 13)} W domu · Powtarzaj na głos</span>
            <span class="tag tag-mono">${esc(state.voiceAccent)} · ${state.voiceRate}x</span>
          </div>

          <div>
            <p style="font-size: 0.86rem; color: var(--ink-secondary); margin-bottom: 8px;">${esc(s.pl)}</p>
            <p class="en-quote" style="font-size: 1.3rem;">${esc(s.en)}</p>
            <div style="margin-top: 10px;">
              <span class="en-highlight" style="font-size: 0.8rem;">Frazowanie: ${esc(s.chunk)}</span>
            </div>
          </div>

          ${
            phase === 'playing'
              ? `<div class="shadow-pulse"><span>${icon('volume', 16)} Słuchaj rytmu i intonacji...</span></div>`
              : phase === 'repeat'
              ? `<div class="shadow-pulse" style="background: var(--success-soft); color: var(--success);"><span>${icon('mic', 16)} Twoja kolej! Powtórz to zdanie głośno 2 razy.</span></div>`
              : ''
          }

          <div class="audio-controls">
            <button id="btn-shadow-play" class="btn btn-home" style="flex: 1;" type="button">
              ${icon('play', 17)} Odsłuchaj i powtórz
            </button>
            <button id="btn-shadow-slow" class="btn btn-secondary" type="button" title="Wolniej 0.75x">
              0.75x
            </button>
          </div>

          <div class="row-between" style="padding-top: 6px; border-top: 1px solid var(--border-subtle);">
            <div class="row-gap">
              <button class="btn btn-sm ${state.voiceAccent === 'en-GB' ? 'btn-primary' : 'btn-secondary'}" data-accent="en-GB" type="button">UK</button>
              <button class="btn btn-sm ${state.voiceAccent === 'en-US' ? 'btn-primary' : 'btn-secondary'}" data-accent="en-US" type="button">US</button>
            </div>
            <div class="row-gap">
              <button id="btn-prev-s" class="btn btn-sm btn-secondary" type="button" ${index === 0 ? 'disabled' : ''}>Poprzednie</button>
              <button id="btn-next-s" class="btn btn-sm btn-primary" type="button">
                ${index + 1 < sentences.length ? 'Następne' : 'Zakończ sesję'}
              </button>
            </div>
          </div>
        </section>

        <p style="font-size: 0.78rem; color: var(--ink-tertiary); text-align: center;">
          Wskazówka: Nie tłumacz w głowie — kopiuj melodię głosu jak piosenkę. Po 5 minutach mówienie przychodzi lekko.
        </p>
      </div>
    `;

    container.querySelector('#btn-exit')?.addEventListener('click', () => {
      stopSpeaking();
      nav.goBack();
    });

    const playWithRate = (customRate) => {
      phase = 'playing';
      draw();
      const ok = speakText(s.en, {
        rate: customRate,
        onEnd: () => {
          phase = 'repeat';
          draw();
        },
        onError: () => {
          phase = 'idle';
          draw();
          nav.toast('Sprawdź, czy telefon nie ma wyciszonego dźwięku');
        }
      });
      if (!ok) {
        phase = 'idle';
        draw();
      }
    };

    container.querySelector('#btn-shadow-play')?.addEventListener('click', () => {
      playWithRate(getState().voiceRate || 0.9);
    });

    container.querySelector('#btn-shadow-slow')?.addEventListener('click', () => {
      playWithRate(0.75);
    });

    container.querySelectorAll('[data-accent]').forEach((btn) => {
      btn.addEventListener('click', () => {
        updateState({ voiceAccent: btn.dataset.accent });
        draw();
      });
    });

    container.querySelector('#btn-prev-s')?.addEventListener('click', () => {
      stopSpeaking();
      index = Math.max(0, index - 1);
      phase = 'idle';
      draw();
    });

    container.querySelector('#btn-next-s')?.addEventListener('click', () => {
      stopSpeaking();
      if (index + 1 < sentences.length) {
        index += 1;
        phase = 'idle';
        draw();
      } else {
        logActivity(6, `Sesja Shadowing (${sentences.length} zdań) · ${mod.code}`, mod.id, true);
        nav.toast('Zaliczono sesję Shadowing! Przejdź do mówienia 60s.');
        nav.startSession('speaking', { moduleId: mod.id });
      }
    });
  }

  draw();
}

// ============================================================================
// 7. SPEAKING TRAINER (60s Timer + Starters + Model Audio Playback)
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
      <div class="view-enter session-shell">
        <div class="back-bar">
          <button id="btn-exit" class="back-btn" type="button">${icon('arrowLeft', 18)} Wyjdź</button>
          <span class="tag tag-home">W domu · Mówienie · ${esc(mod.code)}</span>
        </div>

        <section class="card stack-md">
          <div>
            <span class="tag tag-accent" style="margin-bottom: 8px;">Przełamanie blokady (${sp.targetSeconds}s)</span>
            <h1 class="page-title" style="font-size: 1.15rem;">Mów głośno bez zatrzymywania się</h1>
            <p style="font-size: 0.88rem; color: var(--ink-secondary); margin-top: 8px; line-height: 1.55;">
              ${esc(sp.scenario)}
            </p>
          </div>

          <div style="padding: 14px; border-radius: var(--radius-md); background: var(--home-soft); text-align: center;">
            <div id="speaking-timer" class="timer-display">${formatSec(secondsLeft)}</div>
            <div class="row-gap" style="justify-content: center; margin-top: 10px;">
              <button id="btn-timer-toggle" class="btn btn-sm btn-home" type="button">
                ${running ? `${icon('pause', 15)} Pauza` : `${icon('play', 15)} Start timera`}
              </button>
              <button id="btn-timer-reset" class="btn btn-sm btn-secondary" type="button">
                ${icon('rotate', 15)} Reset
              </button>
              <button id="btn-open-shadow" class="btn btn-sm btn-secondary" type="button">
                ${icon('volume', 15)} Rozgrzewka Shadowing
              </button>
            </div>
          </div>

          <div>
            <h2 style="font-size: 0.84rem; font-weight: 800; color: var(--ink-tertiary); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 8px;">
              Gotowe klocki na start (patrz podczas mówienia)
            </h2>
            <div class="stack-sm">
              ${sp.starters
                .map(
                  (st) => `
                <div class="starter-chip">
                  <span class="starter-en">${esc(st.en)}</span>
                  <span class="starter-pl">${esc(st.pl)}</span>
                </div>
              `
                )
                .join('')}
            </div>
          </div>
        </section>

        <!-- Self-check & Model Answer -->
        <section class="card stack-sm">
          <h2 style="font-size: 0.92rem; font-weight: 800;">Szybka samoocena po wypowiedzi</h2>
          ${sp.checklist
            .map(
              (item, i) => `
            <label class="check-item">
              <input type="checkbox" data-sp-check="${i}" ${checked.has(i) ? 'checked' : ''} />
              <span>${esc(item)}</span>
            </label>
          `
            )
            .join('')}

          <div style="margin-top: 6px;">
            <button id="btn-toggle-model" class="btn btn-sm btn-secondary" type="button">
              ${showModel ? 'Ukryj wzór B1' : 'Pokaż i odsłuchaj wzorową odpowiedź B1'}
            </button>
          </div>

          ${
            showModel
              ? `
            <div style="margin-top: 8px; padding: 14px; border-radius: var(--radius-md); background: var(--bg-surface-subtle); border: 1px solid var(--border-subtle);">
              <p class="en-quote" style="font-size: 0.98rem; line-height: 1.58;">${esc(sp.modelAnswer)}</p>
              <div class="row-gap" style="margin-top: 12px;">
                <button id="btn-speak-model" class="btn btn-sm btn-home" type="button">${icon('volume', 15)} Odsłuchaj (0.9x)</button>
                <button id="btn-speak-model-slow" class="btn btn-sm btn-secondary" type="button">Wolniej (0.75x)</button>
                <button id="btn-speak-stop" class="btn btn-sm btn-ghost" type="button">Stop</button>
              </div>
            </div>
          `
              : ''
          }
        </section>

        <button id="btn-finish-speaking" class="btn btn-full btn-primary" type="button">
          ${icon('check', 18)} Zalicz sesję mówienia (${esc(mod.code)})
        </button>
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
            nav.toast('Czas minął! Świetnie, że mówiłeś do końca!');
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

    container.querySelector('#btn-speak-model')?.addEventListener('click', () => speakText(sp.modelAnswer, { rate: 0.9 }));
    container.querySelector('#btn-speak-model-slow')?.addEventListener('click', () => speakText(sp.modelAnswer, { rate: 0.75 }));
    container.querySelector('#btn-speak-stop')?.addEventListener('click', () => stopSpeaking());

    container.querySelector('#btn-finish-speaking')?.addEventListener('click', () => {
      cleanupPractice();
      markModuleStepDone(mod.id, 'speaking', `Sesja mówienia i shadowingu · ${mod.code}`, 8);
      nav.toast(`Zaliczono mówienie ${mod.code}!`);
      nav.goTab('today');
    });
  }

  draw();
}

// ============================================================================
// 8. B1 WRITING / EMAIL / EXAM TASK LAB (Auto-saved draft + live word count)
// ============================================================================
function renderB1TaskRunner(container, nav, mod) {
  const task = mod.b1Task;
  let draft = getState().writingDrafts[String(mod.id)] || '';
  let showModel = false;
  const checked = new Set();

  function getWordBadge(words) {
    if (!task.wordTarget) return `${words} słów`;
    const { min, max } = task.wordTarget;
    if (words >= min && words <= max) return `${words} słów · Idealny zakres B1!`;
    if (words < min) return `${words} słów (cel: ${min}–${max})`;
    return `${words} słów (trochę długie, cel: ${min}–${max})`;
  }

  function isInRange(words) {
    return task.wordTarget && words >= task.wordTarget.min && words <= task.wordTarget.max;
  }

  function draw() {
    const words = countWords(draft);

    container.innerHTML = `
      <div class="view-enter session-shell">
        <div class="back-bar">
          <button id="btn-exit" class="back-btn" type="button">${icon('arrowLeft', 18)} Wyjdź</button>
          <span class="tag tag-home">${esc(mod.code)} · Zadanie B1</span>
        </div>

        <section class="card stack-sm">
          <span class="tag tag-accent" style="align-self: flex-start;">${esc(task.badge)}</span>
          <h1 class="page-title" style="font-size: 1.18rem;">${esc(task.title)}</h1>
          <p style="font-size: 0.88rem; color: var(--ink-secondary); white-space: pre-line; line-height: 1.55;">
            ${esc(task.instructions)}
          </p>
        </section>

        <section class="card stack-sm">
          <div class="row-between">
            <label for="b1-writing-input" style="font-size: 0.84rem; font-weight: 800;">Twoja odpowiedź (auto-zapis)</label>
            <span id="word-count-badge" class="tag tag-mono ${isInRange(words) ? 'tag-success' : ''}">
              ${esc(getWordBadge(words))}
            </span>
          </div>

          <textarea
            id="b1-writing-input"
            class="writing-area"
            placeholder="Napisz odpowiedź po angielsku... Tekst zapisuje się automatycznie po każdej literze."
          >${esc(draft)}</textarea>

          <h2 style="font-size: 0.84rem; font-weight: 800; margin-top: 6px;">Check-lista egzaminacyjna B1</h2>
          ${task.checklist
            .map(
              (item, i) => `
            <label class="check-item">
              <input type="checkbox" data-t-check="${i}" ${checked.has(i) ? 'checked' : ''} />
              <span>${esc(item)}</span>
            </label>
          `
            )
            .join('')}

          <div class="row-gap" style="margin-top: 6px; flex-wrap: wrap;">
            <button id="btn-toggle-sample" class="btn btn-sm btn-secondary" type="button">
              ${showModel ? 'Ukryj wzorzec B1' : 'Porównaj ze wzorcem B1'}
            </button>
          </div>

          ${
            showModel
              ? `
            <div style="margin-top: 6px; padding: 14px; border-radius: var(--radius-md); background: var(--bg-surface-subtle); border: 1px solid var(--border-subtle);">
              <div class="row-between" style="margin-bottom: 8px;">
                <span class="tag tag-success">Wzorcowa odpowiedź B1</span>
                <button id="btn-listen-sample" class="btn btn-sm btn-home" type="button">${icon('volume', 14)} Odsłuchaj</button>
              </div>
              <p style="font-family: var(--font-serif); font-size: 0.96rem; white-space: pre-line; line-height: 1.6; color: var(--ink-primary);">
                ${esc(task.modelAnswer)}
              </p>
            </div>
          `
              : ''
          }
        </section>

        <button id="btn-complete-b1task" class="btn btn-full btn-primary" type="button">
          ${icon('check', 18)} Zalicz zadanie B1 (${esc(mod.code)})
        </button>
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
        badge.textContent = getWordBadge(w);
        badge.classList.toggle('tag-success', isInRange(w));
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
      speakText(task.modelAnswer, { rate: 0.9 });
    });

    container.querySelector('#btn-complete-b1task')?.addEventListener('click', () => {
      stopSpeaking();
      markModuleStepDone(mod.id, 'b1task', `Ukończono zadanie B1 · ${mod.code}`, 8);
      nav.toast(`Moduł ${mod.code}: zadanie B1 zaliczone!`);
      nav.goTab('today');
    });
  }

  draw();
}

// ============================================================================
// 9. B1 CHECKPOINT MOCK EXAM (10 realistic PET / TELC items)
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
      logActivity(6, `Checkpoint B1: ${score}/${questions.length} (${pct}%)`, null, true);

      let verdict =
        'Dobry punkt startowy — przerób spokojnie Etap 1 i 2, a wynik szybko wskoczy powyżej 70%.';
      if (pct >= 80) {
        verdict = 'Mocny poziom B1! Z takim wynikiem możesz śmiało sięgać po oficjalny arkusz Cambridge PET lub TELC B1.';
      } else if (pct >= 60) {
        verdict = 'Jesteś już w okolicach progu zdawalności B1 (60–70%)! Dopracuj luki w Etapie 3 i 4.';
      }

      container.innerHTML = `
        <div class="view-enter card complete-card">
          <div class="complete-badge">${icon('award', 28)}</div>
          <span class="tag tag-accent">Wynik Checkpointu B1</span>
          <div style="font-family: var(--font-mono); font-size: 2.3rem; font-weight: 600; color: var(--accent);">
            ${score}/${questions.length} (${pct}%)
          </div>
          <p style="font-size: 0.9rem; color: var(--ink-secondary); max-width: 350px; line-height: 1.55;">
            ${esc(verdict)}
          </p>
          <div class="stack-sm" style="width: 100%; margin-top: 8px;">
            <button id="btn-mock-again" class="btn btn-full btn-secondary" type="button">Powtórz Checkpoint B1</button>
            <button id="btn-mock-today" class="btn btn-full btn-primary" type="button">Wróć do Planu na dziś</button>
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
          <button id="btn-exit" class="back-btn" type="button">${icon('arrowLeft', 18)} Wyjdź</button>
          <span class="session-counter">Checkpoint B1 · ${index + 1}/${questions.length}</span>
        </div>

        <div class="progress-track">
          <div class="progress-fill" style="width: ${Math.round((index / questions.length) * 100)}%"></div>
        </div>

        <section class="card">
          <span class="tag tag-accent" style="margin-bottom: 10px;">${esc(q.section)}</span>
          <p class="en-quote" style="font-size: 1.04rem;">${esc(q.prompt)}</p>

          <div class="stack-sm" style="margin-top: 16px;">
            ${q.options
              .map((opt, i) => {
                let cls = '';
                if (selected !== null) {
                  if (i === q.answer) cls = 'is-correct';
                  else if (i === selected) cls = 'is-wrong';
                }
                return `<button class="quiz-option ${cls}" data-opt="${i}" type="button" ${selected !== null ? 'disabled' : ''}><span>${esc(opt)}</span></button>`;
              })
              .join('')}
          </div>

          ${
            selected !== null
              ? `
            <div class="feedback-box ${selected === q.answer ? 'ok' : 'bad'}" style="margin-top: 14px;">
              <strong>${selected === q.answer ? 'Punkt dla Ciebie!' : 'Klucz B1:'}</strong> ${esc(q.explanation)}
            </div>
            <button id="btn-next-m" class="btn btn-full btn-primary" style="margin-top: 12px;" type="button">
              ${index + 1 < questions.length ? 'Następne zadanie' : 'Pokaż ocenę gotowości B1'} ${icon('arrowRight', 17)}
            </button>
          `
              : ''
          }
        </section>
      </div>
    `;

    container.querySelector('#btn-exit')?.addEventListener('click', () => nav.goBack());
    container.querySelectorAll('[data-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selected = Number(btn.dataset.opt);
        if (selected === q.answer) score += 1;
        renderMockExamRunnerState();
      });
    });

    function renderMockExamRunnerState() {
      draw();
    }

    container.querySelector('#btn-next-m')?.addEventListener('click', () => {
      index += 1;
      selected = null;
      draw();
    });
  }

  draw();
}
