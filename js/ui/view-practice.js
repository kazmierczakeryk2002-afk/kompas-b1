import {
  MODULES,
  B1_MOCK_QUESTIONS,
  getModuleById,
  getAllCards
} from '../data/curriculum.js';
import {
  getState,
  updateState,
  getSpeakingBacklog,
  getWeakModuleSummary,
  getSavedWritings,
  markModuleStepDone,
  logActivity,
  setResumableSession,
  recordMistake,
  recordCorrect
} from '../engine/state.js';
import { getDueQueue, getDueCount, getCardRecord, rateCard, previewNextInterval } from '../engine/srs.js';
import {
  resolveCardExerciseType,
  buildClozePrompt,
  checkClozeAnswers,
  compareFullSentence
} from '../engine/flashcard-typing.js';
import { speakText, stopSpeaking } from '../engine/audio.js';
import { esc, icon, plPlural } from './icons.js';
import {
  renderMixRunner,
  renderWeakPointsRunner,
  renderMixedSprintRunner,
  renderReadingRunner
} from './runner-mix.js';
import { renderB1TaskRunner, renderMyWritingsArchive } from './runner-writing.js';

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

// ============================================================================
// PRACTICE HUB ("Trening" Tab — Native iOS Inset Grouped List)
// ============================================================================
export function renderPracticeHub(container, nav, filter = 'all') {
  cleanupPractice();
  const state = getState();
  const activeMod = getModuleById(state.activeModuleId);
  const dueCount = getDueCount();
  const weak = getWeakModuleSummary();
  const backlog = getSpeakingBacklog();
  const savedWritingsCount = getSavedWritings().length;

  const weakTopText =
    weak.total > 0
      ? `Najwięcej: ${weak.byModule
          .slice(0, 2)
          .map((x) => `${x.code} (${x.count})`)
          .join(', ')}`
      : 'Brak zaległych błędów — wszystko na czysto';

  const items = [
    {
      id: 'weak',
      mode: 'work',
      glyph: 'target',
      color: weak.total > 0 ? 'red' : 'green',
      title: 'Napraw słabe punkty',
      sub: weakTopText,
      meta: weak.total > 0 ? plPlural(weak.total, 'błąd', 'błędy', 'błędów') : 'Czysto',
      action: () => nav.startSession('weak', {})
    },
    {
      id: 'mix',
      mode: 'work',
      glyph: 'message',
      color: 'blue',
      title: `Trening Miks (${activeMod.code})`,
      sub: 'Quiz, układanka, mini-czat, błąd i Reading B1',
      meta: '5 min',
      action: () => nav.startSession('mix', { moduleId: activeMod.id })
    },
    {
      id: 'srs',
      mode: 'work',
      glyph: 'layers',
      color: 'orange',
      title: 'Powtórki zdań (SRS)',
      sub: 'Miks: odwracanie, luki i pisanie z głowy · cicho',
      meta: dueCount > 0 ? `${dueCount} dziś` : 'Na bieżąco',
      action: () => nav.startSession('srs', { queueMode: dueCount > 0 ? 'due' : 'module', moduleId: activeMod.id })
    },
    {
      id: 'b1task',
      mode: 'work',
      glyph: 'edit',
      color: 'charcoal',
      title: `Pisanie i Maile B1 (${activeMod.code})`,
      sub: 'Ciche pisanie · Trener B1, poprawki i prompt AI',
      meta: '6 min',
      action: () => nav.startSession('b1task', { moduleId: activeMod.id })
    },
    {
      id: 'writings',
      mode: 'work',
      glyph: 'book',
      color: 'charcoal',
      title: 'Moje teksty B1',
      sub: 'Wróć do napisanych maili i zadań, popraw lub sprawdź w AI',
      meta: `${savedWritingsCount}/12`,
      action: () => nav.startSession('writings', {})
    },
    {
      id: 'sprint',
      mode: 'work',
      glyph: 'compass',
      color: 'teal',
      title: 'Szybki Sprint Miks',
      sub: '6 wymieszanych zadań (quiz, czat, błędy) z modułów',
      meta: '3 min',
      action: () => nav.startSession('sprint', { moduleId: activeMod.id })
    },
    {
      id: 'reading',
      mode: 'work',
      glyph: 'book',
      color: 'blue',
      title: `Czytanie B1 · PET (${activeMod.code})`,
      sub: 'Krótki tekst egzaminacyjny + 2 pytania ze zrozumieniem',
      meta: '3 min',
      action: () => nav.startSession('reading', { moduleId: activeMod.id })
    },
    {
      id: 'builder',
      mode: 'work',
      glyph: 'layers',
      color: 'green',
      title: `Układanka Zdań (${activeMod.code})`,
      sub: 'Naturalny szyk słów kciukiem z wyjaśnieniem',
      meta: '3 min',
      action: () => nav.startSession('builder', { moduleId: activeMod.id })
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
    },
    ...(backlog.length > 0
      ? [
          {
            id: 'backlog-speak',
            mode: 'home',
            glyph: 'mic',
            color: 'orange',
            title: `Kolejka do przegadania (${backlog[0].code})`,
            sub: `Domknij ${backlog[0].code} na 100% · czeka ${plPlural(backlog.length, 'moduł', 'moduły', 'modułów')}`,
            meta: '8 min',
            action: () => nav.startSession('speaking', { moduleId: backlog[0].id })
          }
        ]
      : []),
    {
      id: 'shadowing',
      mode: 'home',
      glyph: 'headphones',
      color: 'teal',
      title: `Shadowing Audio Lab (${activeMod.code})`,
      sub: 'Odsłuch i powtarzanie zdań na głos za lektorem',
      meta: '6 min',
      action: () => nav.startSession('shadowing', { moduleId: activeMod.id })
    },
    {
      id: 'speaking',
      mode: 'home',
      glyph: 'mic',
      color: 'blue',
      title: `Trener Mówienia 60s (${activeMod.code})`,
      sub: 'Timer, klocki na start i wzór audio (warte 30% modułu)',
      meta: '8 min',
      action: () => nav.startSession('speaking', { moduleId: activeMod.id })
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
          <span class="section-label">W pracy · cicho, różnorodnie i bez dźwięku</span>
        </div>
        ${renderGroup(workItems)}
      `
          : ''
      }

      ${
        filter === 'all' || filter === 'home'
          ? `
        <div class="section-header">
          <span class="section-label">W domu · audio i mówienie (domyka moduł na 100%)</span>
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
  if (type === 'mix') return renderMixRunner(container, nav, mod, params);
  if (type === 'weak') return renderWeakPointsRunner(container, nav, params);
  if (type === 'reading') return renderReadingRunner(container, nav, mod);
  if (type === 'quiz') return renderQuizRunner(container, nav, mod, params);
  if (type === 'sprint') return renderMixedSprintRunner(container, nav, mod);
  if (type === 'builder') return renderBuilderRunner(container, nav, mod, params);
  if (type === 'shadowing') return renderShadowingRunner(container, nav, mod);
  if (type === 'speaking') return renderSpeakingRunner(container, nav, mod);
  if (type === 'b1task') return renderB1TaskRunner(container, nav, mod, params);
  if (type === 'writings') return renderMyWritingsArchive(container, nav);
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
  const srsSessionToken = `srs_${Date.now()}`;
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
  let ratedCount = 0;
  let typedResult = null; // null | { type: 'cloze' | 'full', ... }
  let clozeDrafts = [];
  let fullDraft = '';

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

  function renderTypingFeedback(card, clozePrompt) {
    if (!typedResult) return '';

    if (typedResult.type === 'cloze') {
      const boxCls =
        typedResult.status === 'exact'
          ? 'is-ok'
          : typedResult.status === 'almost' || typedResult.status === 'partial'
            ? 'is-almost'
            : 'is-bad';

      const statusByIdx = new Map(typedResult.results.map((r) => [r.index, r]));
      const annotatedPreview = clozePrompt?.ok
        ? clozePrompt.segments
            .map((seg) => {
              if (seg.type === 'text') return esc(seg.text);
              const r = statusByIdx.get(seg.index);
              const cls = r?.status === 'exact' ? 'is-ok' : r?.status === 'almost' ? 'is-almost' : 'is-bad';
              const shown = r?.user ? r.user : '—';
              return `<span class="cloze-slot ${cls}">${esc(shown)}</span>`;
            })
            .join('')
        : '';

      const fixes = typedResult.results.filter((r) => r.status !== 'exact');

      return `
        <div class="typing-result-box ${boxCls}">
          <div class="typing-result-head">${esc(typedResult.headline)}</div>
          ${annotatedPreview ? `<div style="font-size: 0.9rem; line-height: 1.5; color: var(--ink-primary);">${annotatedPreview}</div>` : ''}
          ${
            fixes.length
              ? `
            <div class="stack-xs">
              ${fixes
                .map(
                  (f) => `
                <div>
                  <div class="fix-chip-row" style="margin-bottom: 2px;">
                    <span class="fix-bad">${esc(f.user || '(pusto)')}</span>
                    <span>→</span>
                    <span class="fix-good">${esc(f.target)}</span>
                  </div>
                  ${f.note ? `<div style="font-size: 0.78rem; color: var(--ink-secondary);">${esc(f.note)}</div>` : ''}
                </div>
              `
                )
                .join('')}
            </div>
          `
              : ''
          }
        </div>
      `;
    }

    if (typedResult.type === 'full') {
      const boxCls =
        typedResult.status === 'exact'
          ? 'is-ok'
          : typedResult.status === 'almost' || typedResult.status === 'close' || typedResult.status === 'partial'
            ? 'is-almost'
            : 'is-bad';

      const showDiff = typedResult.status !== 'exact' && typedResult.userTokens.length > 0;

      return `
        <div class="typing-result-box ${boxCls}">
          <div class="typing-result-head">${esc(typedResult.headline)}</div>
          ${
            typedResult.subnote
              ? `<div style="font-size: 0.8rem; color: var(--ink-secondary); line-height: 1.4;">${esc(typedResult.subnote)}</div>`
              : ''
          }
          ${
            showDiff
              ? `
            <div class="stack-xs" style="padding-top: 2px;">
              <div>
                <div class="explain-kicker" style="margin-bottom: 3px;">Twoja wersja</div>
                <div class="diff-line">
                  ${typedResult.userTokens
                    .map(
                      (tok) =>
                        `<span class="diff-tok ${tok.matched ? 'is-match' : 'is-diff'}">${esc(tok.text)}</span>`
                    )
                    .join('')}
                </div>
              </div>
              <div>
                <div class="explain-kicker" style="margin-bottom: 3px;">Różnice we wzorcu</div>
                <div class="diff-line">
                  ${typedResult.targetTokens
                    .map(
                      (tok) =>
                        `<span class="diff-tok ${tok.matched ? 'is-match' : 'is-miss'}">${esc(tok.text)}</span>`
                    )
                    .join('')}
                </div>
              </div>
            </div>
          `
              : ''
          }
        </div>
      `;
    }

    return '';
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
                ? `<button id="btn-srs-next-mix" class="btn btn-full btn-primary" type="button">Dalej: Trening Miks (${`M${String(moduleScopeId).padStart(2, '0')}`})</button>`
                : ''
            }
            <button id="btn-srs-home" class="btn btn-full btn-plain" type="button">Wróć do Dziś</button>
          </div>
        </div>
      `;

      container.querySelector('#btn-srs-next-mix')?.addEventListener('click', () => {
        nav.startSession('mix', { moduleId: moduleScopeId });
      });
      container.querySelector('#btn-srs-home')?.addEventListener('click', () => nav.goTab('today'));
      return;
    }

    persistDraft();
    const state = getState();
    const isWork = state.mode === 'work';
    const modePref = state.flashcardMode || 'mix';
    const card = deck[index];
    const rec = getCardRecord(card.id);
    const pct = Math.round((index / deck.length) * 100);
    const schemaText = card.pattern || card.chunk;
    const whyText = card.why || card.tip || '';

    let exerciseType = resolveCardExerciseType({
      modePref,
      reps: rec.reps || 0,
      cardIndex: index,
      isRequeued: Boolean(card._requeued)
    });

    const clozePrompt =
      exerciseType === 'cloze' || typedResult?.type === 'cloze' ? buildClozePrompt(card) : null;
    if (exerciseType === 'cloze' && !clozePrompt?.ok) {
      exerciseType = 'flip';
    }

    if (exerciseType === 'cloze' && clozeDrafts.length !== clozePrompt.blanks.length) {
      clozeDrafts = clozePrompt.blanks.map((_, i) => clozeDrafts[i] || '');
    }

    const stageLabel =
      exerciseType === 'full'
        ? 'Wpisz zdanie'
        : exerciseType === 'cloze'
          ? clozePrompt.blanks.length > 1
            ? `Uzupełnij ${clozePrompt.blanks.length} luki`
            : 'Uzupełnij lukę'
          : 'Odwracanie';
    const stageCls = exerciseType === 'full' ? 'is-full' : exerciseType === 'flip' ? 'is-flip' : '';
    const suggestedRating = typedResult?.suggestedRating || null;

    const clozePreviewHtml =
      exerciseType === 'cloze'
        ? clozePrompt.segments
            .map((seg) => {
              if (seg.type === 'text') return esc(seg.text);
              const val = (clozeDrafts[seg.index] || '').trim();
              const placeholderText = clozePrompt.blanks.length > 1 ? `${seg.index + 1}. ___` : '___';
              return `<span class="cloze-slot ${val ? 'is-filled' : ''}" data-cloze-slot="${seg.index}">${esc(val || placeholderText)}</span>`;
            })
            .join('')
        : '';

    let preRevealBody = `
      <button id="btn-reveal-card" class="btn btn-full btn-primary" type="button">
        Pokaż zdanie
      </button>
    `;

    if (exerciseType === 'cloze') {
      preRevealBody = `
        <div class="stack-sm">
          <div class="cloze-preview" aria-live="polite">${clozePreviewHtml}</div>
          <div class="stack-xs">
            ${clozePrompt.blanks
              .map((b, i) => {
                const isLast = i === clozePrompt.blanks.length - 1;
                const wordHint = plPlural(b.wordCount, 'słowo', 'słowa', 'słów');
                return `
                  <div class="cloze-field">
                    ${
                      clozePrompt.blanks.length > 1
                        ? `<label class="cloze-field-label" for="cloze-input-${i}">Luka ${i + 1} (${esc(wordHint)})</label>`
                        : ''
                    }
                    <input
                      id="cloze-input-${i}"
                      class="cloze-input"
                      data-cloze-idx="${i}"
                      type="text"
                      inputmode="text"
                      autocomplete="off"
                      autocorrect="off"
                      autocapitalize="off"
                      spellcheck="false"
                      enterkeyhint="${isLast ? 'done' : 'next'}"
                      placeholder="${esc(
                        clozePrompt.blanks.length > 1
                          ? `Wpisz lukę ${i + 1}...`
                          : `Wpisz brakujący zwrot (${wordHint})...`
                      )}"
                      value="${esc(clozeDrafts[i] || '')}"
                    />
                  </div>
                `;
              })
              .join('')}
          </div>
          <div class="stack-xs">
            <button id="btn-check-typing" class="btn btn-full btn-primary" type="button">
              Sprawdź odpowiedź
            </button>
            <button id="btn-reveal-card" class="btn btn-full btn-plain" type="button" style="min-height: 36px; font-size: 0.85rem;">
              Pokaż bez wpisywania
            </button>
          </div>
        </div>
      `;
    } else if (exerciseType === 'full') {
      preRevealBody = `
        <div class="stack-sm">
          <textarea
            id="card-full-input"
            class="card-type-area"
            autocomplete="off"
            autocorrect="off"
            autocapitalize="off"
            spellcheck="false"
            enterkeyhint="done"
            placeholder="Wpisz całe zdanie po angielsku..."
          >${esc(fullDraft)}</textarea>
          <div class="stack-xs">
            <button id="btn-check-typing" class="btn btn-full btn-primary" type="button">
              Sprawdź i porównaj
            </button>
            <button id="btn-reveal-card" class="btn btn-full btn-plain" type="button" style="min-height: 36px; font-size: 0.85rem;">
              Pokaż bez wpisywania
            </button>
          </div>
        </div>
      `;
    }

    container.innerHTML = `
      <div class="view-enter session-shell">
        <div class="back-bar">
          <button id="btn-exit" class="back-btn" type="button">${icon('chevronLeft', 20)} Zapisz</button>
          <span class="session-counter">${index + 1} / ${deck.length}</span>
        </div>

        <div class="progress-track">
          <div class="progress-fill" style="width: ${pct}%"></div>
        </div>

        <div class="segmented" role="tablist" aria-label="Tryb fiszek">
          <button class="seg-btn ${modePref === 'mix' ? 'active' : ''}" data-fc-mode="mix" type="button">Miks</button>
          <button class="seg-btn ${modePref === 'flip' ? 'active' : ''}" data-fc-mode="flip" type="button">Szybkie</button>
          <button class="seg-btn ${modePref === 'type' ? 'active' : ''}" data-fc-mode="type" type="button">Pisanie</button>
        </div>

        <div class="quiet-note ${isWork ? '' : 'hidden'}" data-quiet-note>
          ${icon('volumeOff', 14)} Tryb cichy · zapis automatyczny po każdej karcie
        </div>

        <div class="flashcard ${revealed ? 'is-revealed' : ''}">
          <div>
            <div class="row-between" style="margin-bottom: 10px; font-size: 0.78rem; color: var(--ink-tertiary);">
              <span class="row-gap" style="gap: 6px;">
                <span class="tabular">${esc(card.moduleCode || 'SRS')}</span>
                <span class="card-stage-tag ${stageCls}">${esc(stageLabel)}</span>
              </span>
              <span>${esc(card.context)}</span>
            </div>
            <div class="flashcard-pl">${esc(card.pl)}</div>
          </div>

          ${
            revealed
              ? `
            <div class="flashcard-reveal">
              ${renderTypingFeedback(card, clozePrompt)}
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
              : preRevealBody
          }
        </div>

        ${
          revealed
            ? `
          <div class="rating-grid">
            <button class="rating-btn rate-again ${suggestedRating === 'again' ? 'is-suggested' : ''}" data-rate="again" type="button">
              <strong>Jeszcze raz</strong>
              <span>${esc(previewNextInterval(card.id, 'again'))}</span>
            </button>
            <button class="rating-btn rate-hard ${suggestedRating === 'hard' ? 'is-suggested' : ''}" data-rate="hard" type="button">
              <strong>Z wysiłkiem</strong>
              <span>${esc(previewNextInterval(card.id, 'hard'))}</span>
            </button>
            <button class="rating-btn rate-good ${suggestedRating === 'good' ? 'is-suggested' : ''}" data-rate="good" type="button">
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

    container.querySelectorAll('[data-fc-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextMode = btn.dataset.fcMode;
        if (nextMode === modePref) return;
        updateState({ flashcardMode: nextMode });
        if (!revealed) {
          typedResult = null;
          clozeDrafts = [];
          fullDraft = '';
        }
        renderCard(false);
      });
    });

    function submitTypedAnswer() {
      if (exerciseType === 'cloze') {
        const inputs = [...container.querySelectorAll('[data-cloze-idx]')];
        clozeDrafts = inputs.map((el) => el.value);
        if (clozeDrafts.every((v) => !v.trim())) {
          nav.toast('Wpisz odpowiedź lub stuknij „Pokaż bez wpisywania”');
          inputs[0]?.focus();
          return;
        }
        const checked = checkClozeAnswers(clozePrompt.blanks, clozeDrafts);
        typedResult = { type: 'cloze', ...checked };
      } else if (exerciseType === 'full') {
        const area = container.querySelector('#card-full-input');
        fullDraft = area ? area.value : fullDraft;
        if (!fullDraft.trim()) {
          nav.toast('Wpisz zdanie lub stuknij „Pokaż bez wpisywania”');
          area?.focus();
          return;
        }
        const compared = compareFullSentence(fullDraft, card.en);
        typedResult = { type: 'full', ...compared };
      }

      revealed = true;
      renderCard(false);
      if (getState().mode === 'home') {
        speakText(card.en, {
          id: `srs-card-${card.id}`,
          onError: (msg) => nav.toast(msg)
        });
      }
    }

    if (!revealed && exerciseType === 'cloze') {
      const inputs = [...container.querySelectorAll('[data-cloze-idx]')];
      inputs.forEach((inp, i) => {
        inp.addEventListener('input', () => {
          clozeDrafts[i] = inp.value;
          const slot = container.querySelector(`[data-cloze-slot="${i}"]`);
          if (slot) {
            const val = inp.value.trim();
            const ph = clozePrompt.blanks.length > 1 ? `${i + 1}. ___` : '___';
            slot.textContent = val || ph;
            slot.classList.toggle('is-filled', Boolean(val));
          }
        });
        inp.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            if (i < inputs.length - 1) {
              inputs[i + 1]?.focus();
            } else {
              submitTypedAnswer();
            }
          }
        });
      });
    }

    if (!revealed && exerciseType === 'full') {
      const area = container.querySelector('#card-full-input');
      area?.addEventListener('input', () => {
        fullDraft = area.value;
      });
      area?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          submitTypedAnswer();
        }
      });
    }

    container.querySelector('#btn-check-typing')?.addEventListener('click', submitTypedAnswer);

    container.querySelector('#btn-reveal-card')?.addEventListener('click', () => {
      typedResult = null;
      revealed = true;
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
        if (rating === 'again') {
          if (!card._requeued) {
            recordMistake(`card_${card.id}`, 'card', card.moduleId || moduleScopeId || 1);
            deck.push({ ...card, _requeued: true });
          }
        } else if (!card._requeued) {
          recordCorrect(`card_${card.id}`, srsSessionToken);
        }
        index += 1;
        revealed = false;
        typedResult = null;
        clozeDrafts = [];
        fullDraft = '';
        window.scrollTo({ top: 0, behavior: 'instant' });
        renderCard(true);
      });
    });
  }

  renderCard(false);
}

// ============================================================================
// 3. CONTEXTUAL QUIZ RUNNER (Native iOS Grouped Options + Mistake Tracking)
// ============================================================================
function renderQuizRunner(container, nav, mod, params = {}) {
  const state = getState();
  const questions = mod.quiz;
  const sessionToken = `quiz_${Date.now()}`;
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
            ${score === questions.length ? 'Bezbłędnie — ta konstrukcja wchodzi już naturalnie.' : 'Błędne pytania trafiły automatycznie do „Słabych punktów”.'}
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
        const itemId = `q_${mod.id}_${index}`;
        if (selected === q.answer) {
          score += 1;
          recordCorrect(itemId, sessionToken);
        } else {
          recordMistake(itemId, 'quiz', mod.id);
        }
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
// 5. THUMB-TAP SENTENCE BUILDER (Resumable + Audio on Check + Mistake Tracking)
// ============================================================================
function renderBuilderRunner(container, nav, mod, params = {}) {
  const puzzles = mod.builders;
  const sessionToken = `builder_${Date.now()}`;
  let index = 0;
  let bank = [];
  let chosen = [];
  let status = null;
  let showHint = false;
  let firstChecked = false;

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
    firstChecked = false;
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
      const isOk = built.toLowerCase() === p.en.trim().toLowerCase();
      status = isOk ? 'ok' : 'wrong';
      if (!firstChecked) {
        firstChecked = true;
        const itemId = `b_${mod.id}_${index}`;
        if (isOk) recordCorrect(itemId, sessionToken);
        else recordMistake(itemId, 'builder', mod.id);
      }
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

// (B1 Writing Lab & Moje teksty archive live in ./runner-writing.js)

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
