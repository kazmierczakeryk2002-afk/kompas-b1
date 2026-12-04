import {
  MODULES,
  getModuleById,
  getMixExtras,
  getExerciseById
} from '../data/curriculum.js';
import {
  getState,
  markModuleStepDone,
  logActivity,
  setResumableSession,
  recordMistake,
  recordCorrect,
  getActiveMistakes
} from '../engine/state.js';
import { rateCard, previewNextInterval } from '../engine/srs.js';
import { speakText, stopSpeaking } from '../engine/audio.js';
import { esc, icon, plPlural } from './icons.js';

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const KIND_LABELS = {
  quiz: 'Quiz kontekstowy',
  builder: 'Układanka zdań',
  chat: 'Mini-Czat',
  errorSpot: 'Znajdź błąd',
  reading: 'Reading B1 · PET',
  card: 'Fiszka z głowy'
};

/**
 * Builds a varied 8-step silent "Trening Miks" queue for a module:
 * 2 Quiz + 2 Builder + 2 Mini-Chat + 1 Spot-the-Error + 2 Reading B1 questions (same passage) = 9 items (~5 min).
 */
export function buildModuleMixItemIds(mod) {
  const extras = getMixExtras(mod.id);
  const quizIds = shuffle(mod.quiz.map((_, i) => `q_${mod.id}_${i}`)).slice(0, 2);
  const builderIds = shuffle(mod.builders.map((_, i) => `b_${mod.id}_${i}`)).slice(0, 2);
  const chatIds = (extras.chat || []).slice(0, 2).map((c) => c.id);
  const errIds = shuffle((extras.errorSpot || []).map((e) => e.id)).slice(0, 1);
  const readIds = (extras.reading?.questions || []).map((q) => q.id);

  // Interleave early items so every screen feels fresh, then finish with the cohesive Reading B1 mini-set
  const mixed = [];
  if (quizIds[0]) mixed.push(quizIds[0]);
  if (chatIds[0]) mixed.push(chatIds[0]);
  if (builderIds[0]) mixed.push(builderIds[0]);
  if (errIds[0]) mixed.push(errIds[0]);
  if (quizIds[1]) mixed.push(quizIds[1]);
  if (chatIds[1]) mixed.push(chatIds[1]);
  if (builderIds[1]) mixed.push(builderIds[1]);
  for (const rId of readIds) mixed.push(rId);

  return mixed;
}

/**
 * Shared interactive renderer for a single item of any kind:
 * 'quiz' | 'builder' | 'chat' | 'errorSpot' | 'reading' | 'card'
 */
function renderMixedSessionEngine(container, nav, config) {
  const {
    sessionKind, // 'mix' | 'weak' | 'sprint' | 'reading'
    titleLabel,
    items, // resolved array from getExerciseById
    startIndex = 0,
    startScore = 0,
    startMistakes = 0,
    onPersist = null,
    onFinish,
    showFixBadge = false
  } = config;

  const sessionToken = `${sessionKind}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  let index = Math.min(startIndex, Math.max(0, items.length - 1));
  let score = startScore;
  let newMistakes = startMistakes;
  let graduatedCount = 0;

  // Per-item ephemeral UI state
  let selected = null;
  let fixOutcome = null; // { tracked, graduated, fixStreak } | null
  let revealed = false; // for 'card'
  let bank = [];
  let chosen = [];
  let builderStatus = null; // 'ok' | 'wrong' | null
  let showHint = false;
  let builderFirstChecked = false;

  function initItemState() {
    stopSpeaking();
    selected = null;
    fixOutcome = null;
    revealed = false;
    builderStatus = null;
    showHint = false;
    builderFirstChecked = false;
    bank = [];
    chosen = [];

    if (index < items.length && items[index].kind === 'builder') {
      const p = items[index].data;
      bank = shuffle(p.tokens.map((word, idx) => ({ id: `${index}_${idx}`, word })));
    }
  }

  function advance() {
    index += 1;
    if (index >= items.length) {
      stopSpeaking();
      onFinish({
        total: items.length,
        score,
        newMistakes,
        graduatedCount
      });
      return;
    }
    initItemState();
    draw();
  }

  function renderFixBanner() {
    if (!showFixBadge || !fixOutcome || !fixOutcome.tracked) return '';
    if (fixOutcome.graduated) {
      return `<div class="feedback-strip ok" style="font-weight: 600;">Opanowane (2/2) — ten błąd znika z listy słabych punktów.</div>`;
    }
    if (fixOutcome.fixStreak === 1) {
      return `<div class="feedback-strip" style="background: var(--tint-soft); color: var(--tint);">Poprawiono 1/2 — wróci jeszcze raz w kolejnej sesji do pełnego utrwalenia.</div>`;
    }
    return '';
  }

  function draw() {
    if (index >= items.length) {
      onFinish({ total: items.length, score, newMistakes, graduatedCount });
      return;
    }

    if (onPersist) {
      onPersist({ index, score, newMistakes, itemIds: items.map((x) => x.id) });
    }

    const item = items[index];
    const pct = Math.round((index / items.length) * 100);
    const kindLabel = KIND_LABELS[item.kind] || 'Ćwiczenie';
    const isWork = getState().mode === 'work';

    const headerHtml = `
      <div class="back-bar">
        <button id="btn-exit" class="back-btn" type="button">${icon('chevronLeft', 20)} ${onPersist ? 'Zapisz' : 'Wróć'}</button>
        <span class="session-counter">${esc(titleLabel)} · ${index + 1}/${items.length}</span>
      </div>
      <div class="progress-track">
        <div class="progress-fill" style="width: ${pct}%"></div>
      </div>
      <div class="row-between" style="font-size: 0.78rem; color: var(--ink-tertiary);">
        <span style="font-weight: 600; color: var(--tint);">${esc(kindLabel)}</span>
        <span class="tabular">${esc(item.moduleCode)}</span>
      </div>
    `;

    // ------------------------------------------------------------------------
    // A. CHOICE-BASED ITEMS: quiz, chat, errorSpot, reading
    // ------------------------------------------------------------------------
    if (item.kind === 'quiz' || item.kind === 'chat' || item.kind === 'errorSpot' || item.kind === 'reading') {
      const qData = item.kind === 'reading' ? item.data.question : item.data;
      const options = qData.options;
      const answerIdx = qData.answer;
      const explanation = qData.explanation;

      let promptBody = '';
      if (item.kind === 'quiz') {
        promptBody = `
          <div class="group-pad">
            <p class="en-sentence" style="font-size: 1.12rem;">${esc(qData.prompt)}</p>
          </div>
        `;
      } else if (item.kind === 'chat') {
        promptBody = `
          <div class="group-pad">
            <div class="chat-sender">${esc(qData.sender)}</div>
            <div class="chat-bubble">${esc(qData.incoming)}</div>
            <p class="chat-task-hint">${esc(qData.contextPl)}</p>
          </div>
        `;
      } else if (item.kind === 'errorSpot') {
        promptBody = `
          <div class="group-pad stack-sm">
            <div style="font-size: 0.82rem; color: var(--ink-secondary);">${esc(qData.promptPl)}</div>
            <div class="error-quote">${esc(qData.buggySentence)}</div>
          </div>
        `;
      } else if (item.kind === 'reading') {
        promptBody = `
          <div class="group-pad stack-sm">
            <div class="row-between">
              <span style="font-size: 0.76rem; font-weight: 700; color: var(--tint); text-transform: uppercase; letter-spacing: 0.03em;">
                ${esc(item.data.title)}
              </span>
              <button
                id="btn-reading-speak"
                class="header-icon-btn"
                data-speak-id="reading-${item.moduleId}"
                type="button"
                aria-label="Odsłuchaj tekst"
              >${icon('volume', 16)}</button>
            </div>
            <p style="font-size: 0.92rem; color: var(--ink-primary); line-height: 1.56;">${esc(item.data.passage)}</p>
            <div class="divider-line" style="margin: 4px -16px;"></div>
            <p class="en-sentence" style="font-size: 1.04rem; margin-top: 4px;">${esc(qData.prompt)}</p>
          </div>
        `;
      }

      container.innerHTML = `
        <div class="view-enter session-shell">
          ${headerHtml}
          <div class="group">
            ${promptBody}
            <div class="divider-line"></div>
            ${options
              .map((opt, i) => {
                let cls = '';
                if (selected !== null) {
                  if (i === answerIdx) cls = 'is-correct';
                  else if (i === selected) cls = 'is-wrong';
                }
                return `
                  <button class="quiz-opt ${cls}" data-opt="${i}" type="button" ${selected !== null ? 'disabled' : ''}>
                    <span>${esc(opt)}</span>
                    ${selected !== null && i === answerIdx ? icon('check', 18) : ''}
                  </button>
                `;
              })
              .join('')}
          </div>

          ${
            selected !== null
              ? `
            <div class="feedback-strip ${selected === answerIdx ? 'ok' : 'bad'}">
              <strong>${selected === answerIdx ? 'Dobrze.' : 'Do zapamiętania:'}</strong> ${esc(explanation)}
            </div>
            ${selected !== answerIdx ? `<div style="font-size: 0.78rem; color: var(--ink-tertiary); padding: 0 4px;">Zapisano w „Słabych punktach” — wróci do szybkiej naprawy.</div>` : renderFixBanner()}
            <button id="btn-next-item" class="btn btn-full btn-primary" type="button">
              ${index + 1 < items.length ? 'Dalej' : 'Podsumowanie'}
            </button>
          `
              : ''
          }
        </div>
      `;

      container.querySelector('#btn-exit')?.addEventListener('click', () => {
        stopSpeaking();
        if (onPersist) nav.toast('Postęp zapisany');
        nav.goBack();
      });

      container.querySelector('#btn-reading-speak')?.addEventListener('click', () => {
        speakText(item.data.passage, {
          id: `reading-${item.moduleId}`,
          rate: getState().voiceRate || 0.9,
          onError: (msg) => nav.toast(msg)
        });
      });

      container.querySelectorAll('[data-opt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selected = Number(btn.dataset.opt);
          if (selected === answerIdx) {
            score += 1;
            fixOutcome = recordCorrect(item.id, sessionToken);
            if (fixOutcome.graduated) graduatedCount += 1;
          } else {
            newMistakes += 1;
            recordMistake(item.id, item.kind, item.moduleId);
            fixOutcome = null;
          }
          draw();
        });
      });

      container.querySelector('#btn-next-item')?.addEventListener('click', advance);
      return;
    }

    // ------------------------------------------------------------------------
    // B. SENTENCE BUILDER ITEM
    // ------------------------------------------------------------------------
    if (item.kind === 'builder') {
      const p = item.data;
      const usedIds = new Set(chosen.map((c) => c.id));

      container.innerHTML = `
        <div class="view-enter session-shell">
          ${headerHtml}
          <div class="group group-pad stack-md">
            <div style="font-family: var(--font-display); font-size: 1.12rem; font-weight: 600; line-height: 1.34;">
              ${esc(p.pl)}
            </div>

            <div class="builder-zone ${builderStatus === 'ok' ? 'is-correct' : builderStatus === 'wrong' ? 'is-wrong' : ''}">
              ${
                chosen.length
                  ? chosen
                      .map(
                        (it, pos) =>
                          `<button class="word-tile in-answer" data-remove="${pos}" type="button">${esc(it.word)}</button>`
                      )
                      .join('')
                  : `<span style="font-size: 0.84rem; color: var(--ink-tertiary); align-self: center;">Wybierz słowa w kolejności...</span>`
              }
            </div>

            <div class="tile-bank">
              ${bank
                .map(
                  (it) => `
                <button class="word-tile ${usedIds.has(it.id) ? 'is-used' : ''}" data-pick="${it.id}" type="button">
                  ${esc(it.word)}
                </button>
              `
                )
                .join('')}
            </div>

            ${
              showHint && !builderStatus
                ? `
              <div class="hint-box">
                <div class="explain-kicker" style="color: var(--tint); margin-bottom: 2px;">Podpowiedź · kolejność słów</div>
                <div>${esc(p.hint)}</div>
              </div>
            `
                : ''
            }

            ${
              builderStatus === 'ok'
                ? `
              <div class="feedback-strip ok row-between">
                <div><strong>Poprawnie.</strong> ${esc(p.en)}</div>
                <button id="btn-builder-speak" class="header-icon-btn" data-speak-id="mix-builder-${item.id}" type="button" aria-label="Odsłuchaj zdanie">${icon('volume', 17)}</button>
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
              ${renderFixBanner()}
              <button id="btn-next-item" class="btn btn-full btn-primary" type="button">
                ${index + 1 < items.length ? 'Dalej' : 'Podsumowanie'}
              </button>
            `
                : builderStatus === 'wrong'
                ? `
              <div class="feedback-strip bad row-between">
                <div><strong>Poprawna kolejność:</strong><br/>${esc(p.en)}</div>
                <button id="btn-builder-speak" class="header-icon-btn" data-speak-id="mix-builder-${item.id}" type="button" aria-label="Odsłuchaj zdanie">${icon('volume', 17)}</button>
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
              <div style="font-size: 0.78rem; color: var(--ink-tertiary);">Zapisano w „Słabych punktach” — wróci do naprawy.</div>
              <div class="row-gap">
                <button id="btn-retry-b" class="btn btn-secondary" style="flex: 1;" type="button">Jeszcze raz</button>
                <button id="btn-next-item" class="btn btn-primary" style="flex: 1;" type="button">Dalej</button>
              </div>
            `
                : `
              <div class="row-between">
                <button id="btn-hint-b" class="btn-plain" type="button">Podpowiedź (szyk)</button>
                <button id="btn-clear-b" class="btn-plain" style="color: var(--ink-tertiary);" type="button" ${chosen.length ? '' : 'disabled'}>Wyczyść</button>
              </div>
              <button id="btn-check-b" class="btn btn-full btn-primary" type="button" ${chosen.length < p.tokens.length ? 'disabled' : ''}>
                Sprawdź
              </button>
            `
            }
          </div>
        </div>
      `;

      container.querySelector('#btn-exit')?.addEventListener('click', () => {
        stopSpeaking();
        if (onPersist) nav.toast('Postęp zapisany');
        nav.goBack();
      });

      container.querySelector('#btn-builder-speak')?.addEventListener('click', () => {
        speakText(p.en, {
          id: `mix-builder-${item.id}`,
          onError: (msg) => nav.toast(msg)
        });
      });

      container.querySelectorAll('[data-pick]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (builderStatus) return;
          const found = bank.find((x) => x.id === btn.dataset.pick);
          if (found) {
            chosen.push(found);
            draw();
          }
        });
      });

      container.querySelectorAll('[data-remove]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (builderStatus) return;
          chosen.splice(Number(btn.dataset.remove), 1);
          draw();
        });
      });

      container.querySelector('#btn-hint-b')?.addEventListener('click', () => {
        showHint = true;
        draw();
      });

      container.querySelector('#btn-clear-b')?.addEventListener('click', () => {
        chosen = [];
        draw();
      });

      container.querySelector('#btn-check-b')?.addEventListener('click', () => {
        const built = chosen.map((c) => c.word).join(' ').trim();
        const isOk = built.toLowerCase() === p.en.trim().toLowerCase();
        builderStatus = isOk ? 'ok' : 'wrong';

        if (!builderFirstChecked) {
          builderFirstChecked = true;
          if (isOk) {
            score += 1;
            fixOutcome = recordCorrect(item.id, sessionToken);
            if (fixOutcome.graduated) graduatedCount += 1;
          } else {
            newMistakes += 1;
            recordMistake(item.id, 'builder', item.moduleId);
            fixOutcome = null;
          }
        }
        draw();
      });

      container.querySelector('#btn-retry-b')?.addEventListener('click', () => {
        chosen = [];
        builderStatus = null;
        draw();
      });

      container.querySelector('#btn-next-item')?.addEventListener('click', advance);
      return;
    }

    // ------------------------------------------------------------------------
    // C. ACTIVE-RECALL FLASHCARD ITEM (inside Weak-Points Fixer; strict no-hint pre-reveal!)
    // ------------------------------------------------------------------------
    if (item.kind === 'card') {
      const card = item.data;
      const schemaText = card.pattern || card.chunk;
      const whyText = card.why || card.tip || '';

      container.innerHTML = `
        <div class="view-enter session-shell">
          ${headerHtml}
          <div class="quiet-note ${isWork ? '' : 'hidden'}" data-quiet-note>
            ${icon('volumeOff', 14)} Przypomnij zdanie z głowy zanim odsłonisz
          </div>
          <div class="flashcard ${revealed ? 'is-revealed' : ''}">
            <div>
              <div class="row-between" style="margin-bottom: 12px; font-size: 0.78rem; color: var(--ink-tertiary);">
                <span class="tabular">${esc(card.moduleCode)}</span>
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
                    data-speak-id="weak-card-${card.id}"
                    data-speak-idle-label="Odsłuchaj"
                    type="button"
                  >
                    ${icon('volume', 16)} <span data-speak-label>Odsłuchaj</span>
                  </button>
                  <button
                    id="btn-card-speak-slow"
                    class="btn btn-sm btn-secondary"
                    data-speak-id="weak-card-slow-${card.id}"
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
              <button id="btn-reveal-card" class="btn btn-full btn-primary" type="button">
                Pokaż zdanie
              </button>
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
        nav.goBack();
      });

      container.querySelector('#btn-reveal-card')?.addEventListener('click', () => {
        revealed = true;
        draw();
        if (getState().mode === 'home') {
          speakText(card.en, {
            id: `weak-card-${card.id}`,
            onError: (msg) => nav.toast(msg)
          });
        }
      });

      container.querySelector('#btn-card-speak')?.addEventListener('click', () => {
        speakText(card.en, { id: `weak-card-${card.id}`, onError: (msg) => nav.toast(msg) });
      });

      container.querySelector('#btn-card-speak-slow')?.addEventListener('click', () => {
        speakText(card.en, { id: `weak-card-slow-${card.id}`, rate: 0.75, onError: (msg) => nav.toast(msg) });
      });

      container.querySelectorAll('[data-rate]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const r = btn.dataset.rate;
          rateCard(card.id, r);
          if (r === 'again') {
            newMistakes += 1;
            recordMistake(item.id, 'card', item.moduleId);
          } else {
            score += 1;
            const out = recordCorrect(item.id, sessionToken);
            if (out.graduated) graduatedCount += 1;
          }
          advance();
        });
      });
    }
  }

  initItemState();
  draw();
}

// ============================================================================
// 1. TRENING MIKS RUNNER (Main varied silent module step — resumable!)
// ============================================================================
export function renderMixRunner(container, nav, mod, params = {}) {
  const saved = getState().resumableSession;
  let itemIds = [];
  let startIndex = 0;
  let startScore = 0;
  let startMistakes = 0;

  if (params.resume && saved?.type === 'mix' && saved.moduleId === mod.id && Array.isArray(saved.data?.itemIds)) {
    itemIds = saved.data.itemIds;
    startIndex = saved.data.index || 0;
    startScore = saved.data.score || 0;
    startMistakes = saved.data.newMistakes || 0;
  } else {
    itemIds = buildModuleMixItemIds(mod);
  }

  const items = itemIds.map((id) => getExerciseById(id)).filter(Boolean);

  renderMixedSessionEngine(container, nav, {
    sessionKind: 'mix',
    titleLabel: `Miks · ${mod.code}`,
    items,
    startIndex,
    startScore,
    startMistakes,
    onPersist: ({ index, score, newMistakes, itemIds: ids }) => {
      setResumableSession({
        type: 'mix',
        moduleId: mod.id,
        label: `Trening Miks · ${mod.code}`,
        progressText: `Zadanie ${index + 1} z ${ids.length}`,
        data: { index, score, newMistakes, itemIds: ids }
      });
    },
    onFinish: ({ total, score, newMistakes }) => {
      setResumableSession(null);
      markModuleStepDone(mod.id, 'drill', `Trening Miks (${score}/${total}) · ${mod.code}`, 5);
      const mistakesTotal = Math.max(newMistakes, total - score);

      container.innerHTML = `
        <div class="view-enter complete-box">
          <div class="complete-circle">${icon('check', 26)}</div>
          <h1 style="font-family: var(--font-display); font-size: 1.4rem; font-weight: 700;">Miks · ${score} / ${total}</h1>
          <p style="font-size: 0.9rem; color: var(--ink-tertiary); max-width: 320px; line-height: 1.45;">
            ${
              mistakesTotal === 0
                ? `Bezbłędny przegląd ${mod.code} — quiz, szyk, czat i czytanie B1 opanowane!`
                : `Zapisano ${plPlural(mistakesTotal, 'błąd', 'błędy', 'błędów')} do kolejki „Słabe punkty”, żebyś mógł je szybko wyczyścić.`
            }
          </p>
          <div class="stack-xs" style="width: 100%; margin-top: 8px;">
            <button id="btn-mix-next-b1" class="btn btn-full btn-primary" type="button">
              Dalej: Zadanie pisemne B1 (${esc(mod.code)})
            </button>
            ${
              mistakesTotal > 0
                ? `<button id="btn-mix-fix-now" class="btn btn-full btn-tinted" type="button">Napraw słabe punkty teraz</button>`
                : ''
            }
            <button id="btn-mix-home" class="btn btn-full btn-plain" type="button">Wróć do Dziś</button>
          </div>
        </div>
      `;

      container.querySelector('#btn-mix-next-b1')?.addEventListener('click', () => {
        nav.startSession('b1task', { moduleId: mod.id });
      });
      container.querySelector('#btn-mix-fix-now')?.addEventListener('click', () => {
        nav.startSession('weak', {});
      });
      container.querySelector('#btn-mix-home')?.addEventListener('click', () => nav.goTab('today'));
    }
  });
}

// ============================================================================
// 2. WEAK-POINTS FIXER RUNNER (Adaptive local mistake queue, 2-streak graduation)
// ============================================================================
export function renderWeakPointsRunner(container, nav) {
  const activeRecords = getActiveMistakes(8);
  const items = activeRecords.map((rec) => getExerciseById(rec.id)).filter(Boolean);

  if (!items.length) {
    container.innerHTML = `
      <div class="view-enter complete-box">
        <div class="complete-circle">${icon('check', 26)}</div>
        <h1 style="font-family: var(--font-display); font-size: 1.35rem; font-weight: 700;">Czysta lista błędów</h1>
        <p style="font-size: 0.9rem; color: var(--ink-tertiary); max-width: 310px; line-height: 1.48;">
          Nie masz żadnych zaległych słabych punktów. Każda przyszła pomyłka w quizie, układance, czacie czy fiszkach trafi tu automatycznie.
        </p>
        <div class="stack-xs" style="width: 100%; margin-top: 8px;">
          <button id="btn-weak-sprint" class="btn btn-full btn-primary" type="button">Zrób Szybki Sprint Miks</button>
          <button id="btn-weak-back" class="btn btn-full btn-plain" type="button">Wróć</button>
        </div>
      </div>
    `;
    container.querySelector('#btn-weak-sprint')?.addEventListener('click', () => {
      nav.startSession('sprint', { moduleId: getState().activeModuleId });
    });
    container.querySelector('#btn-weak-back')?.addEventListener('click', () => nav.goBack());
    return;
  }

  renderMixedSessionEngine(container, nav, {
    sessionKind: 'weak',
    titleLabel: 'Naprawa błędów',
    items,
    showFixBadge: true,
    onFinish: ({ total, score, graduatedCount }) => {
      const remaining = getActiveMistakes(100).length;
      logActivity(3, `Naprawa słabych punktów (${score}/${total})`, null, true);

      container.innerHTML = `
        <div class="view-enter complete-box">
          <div class="complete-circle">${icon('check', 26)}</div>
          <h1 style="font-family: var(--font-display); font-size: 1.4rem; font-weight: 700;">Wynik ${score} / ${total}</h1>
          <p style="font-size: 0.9rem; color: var(--ink-tertiary); max-width: 320px; line-height: 1.48;">
            ${
              graduatedCount > 0
                ? `Wyczyszczono na stałe ${plPlural(graduatedCount, 'błąd', 'błędy', 'błędów')} (2× poprawnie). `
                : 'Poprawne odpowiedzi zaliczone na 1/2 — wrócą jeszcze raz, żeby utrwalić odruch. '
            }
            ${remaining > 0 ? `Pozostało na liście: ${remaining}.` : 'Lista słabych punktów jest już pusta!'}
          </p>
          <div class="stack-xs" style="width: 100%; margin-top: 8px;">
            ${
              remaining > 0
                ? `<button id="btn-weak-again" class="btn btn-full btn-primary" type="button">Kolejna runda (${Math.min(8, remaining)})</button>`
                : ''
            }
            <button id="btn-weak-home" class="btn btn-full ${remaining > 0 ? 'btn-plain' : 'btn-primary'}" type="button">Wróć do Dziś</button>
          </div>
        </div>
      `;

      container.querySelector('#btn-weak-again')?.addEventListener('click', () => renderWeakPointsRunner(container, nav));
      container.querySelector('#btn-weak-home')?.addEventListener('click', () => nav.goTab('today'));
    }
  });
}

// ============================================================================
// 3. INTERLEAVED MIXED SPRINT (6 varied items across modules <= activeModule)
// ============================================================================
export function renderMixedSprintRunner(container, nav, activeMod) {
  const poolIds = [];
  const maxModId = Math.max(activeMod.id, 3);
  for (const m of MODULES) {
    if (m.id <= maxModId) {
      m.quiz.forEach((_, idx) => poolIds.push(`q_${m.id}_${idx}`));
      const extras = getMixExtras(m.id);
      (extras.chat || []).forEach((c) => poolIds.push(c.id));
      (extras.errorSpot || []).forEach((e) => poolIds.push(e.id));
    }
  }
  const picked = shuffle(poolIds)
    .slice(0, 6)
    .map((id) => getExerciseById(id))
    .filter(Boolean);

  renderMixedSessionEngine(container, nav, {
    sessionKind: 'sprint',
    titleLabel: 'Sprint Miks',
    items: picked,
    onFinish: ({ total, score, newMistakes }) => {
      logActivity(3, `Sprint Miks (${score}/${total})`, activeMod.id, true);
      container.innerHTML = `
        <div class="view-enter complete-box">
          <div class="complete-circle">${icon('check', 26)}</div>
          <h1 style="font-family: var(--font-display); font-size: 1.4rem; font-weight: 700;">Sprint · ${score}/${total}</h1>
          <p style="font-size: 0.9rem; color: var(--ink-tertiary); max-width: 310px;">
            ${
              newMistakes > 0
                ? `Mieszanie quizu, czatu i błędów trenuje szybki refleks. ${plPlural(newMistakes, 'pomyłka trafiła', 'pomyłki trafiły', 'pomyłek trafiło')} do „Słabych punktów”.`
                : 'Świetna seria! Mieszanie formatów trenuje szybkie rozpoznawanie struktur jak w realnej rozmowie.'
            }
          </p>
          <div class="stack-xs" style="width: 100%; margin-top: 8px;">
            <button id="btn-sprint-again" class="btn btn-full btn-primary" type="button">Nowa seria 6 zadań</button>
            <button id="btn-sprint-done" class="btn btn-full btn-plain" type="button">Wróć</button>
          </div>
        </div>
      `;
      container.querySelector('#btn-sprint-again')?.addEventListener('click', () =>
        renderMixedSprintRunner(container, nav, activeMod)
      );
      container.querySelector('#btn-sprint-done')?.addEventListener('click', () => nav.goBack());
    }
  });
}

// ============================================================================
// 4. STANDALONE CAMBRIDGE PET B1 READING RUNNER
// ============================================================================
export function renderReadingRunner(container, nav, mod) {
  const extras = getMixExtras(mod.id);
  const items = (extras.reading?.questions || [])
    .map((q) => getExerciseById(q.id))
    .filter(Boolean);

  renderMixedSessionEngine(container, nav, {
    sessionKind: 'reading',
    titleLabel: `Reading · ${mod.code}`,
    items,
    onFinish: ({ total, score }) => {
      logActivity(3, `Reading B1 (${score}/${total}) · ${mod.code}`, mod.id, true);
      container.innerHTML = `
        <div class="view-enter complete-box">
          <div class="complete-circle">${icon('check', 26)}</div>
          <h1 style="font-family: var(--font-display); font-size: 1.4rem; font-weight: 700;">Reading B1 · ${score}/${total}</h1>
          <p style="font-size: 0.9rem; color: var(--ink-tertiary); max-width: 310px;">
            Krótkie teksty w stylu Cambridge PET uczą wyłapywania sensu bez tłumaczenia każdego słowa.
          </p>
          <div class="stack-xs" style="width: 100%; margin-top: 8px;">
            <button id="btn-read-next" class="btn btn-full btn-primary" type="button">
              ${mod.id < MODULES.length ? `Następny tekst (M${String(mod.id + 1).padStart(2, '0')})` : 'Wróć do Treningu'}
            </button>
            <button id="btn-read-back" class="btn btn-full btn-plain" type="button">Wróć</button>
          </div>
        </div>
      `;
      container.querySelector('#btn-read-next')?.addEventListener('click', () => {
        if (mod.id < MODULES.length) {
          nav.startSession('reading', { moduleId: mod.id + 1 });
        } else {
          nav.goTab('practice');
        }
      });
      container.querySelector('#btn-read-back')?.addEventListener('click', () => nav.goBack());
    }
  });
}
