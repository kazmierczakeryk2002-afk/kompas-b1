import { MODULES } from '../data/curriculum.js';
import {
  getState,
  getModuleStepState,
  getModuleCompletion,
  markModuleStepDone,
  saveWritingDraft,
  getSavedWritings,
  formatRelativeTime
} from '../engine/state.js';
import {
  countWritingWords,
  analyzeWriting,
  buildAiReviewPrompt
} from '../engine/writing-coach.js';
import { speakText, stopSpeaking } from '../engine/audio.js';
import { esc, icon, plPlural } from './icons.js';

function openPromptCopyFallbackModal(nav, promptText) {
  if (!nav.openModal) {
    nav.toast('Nie udało się skopiować automatycznie');
    return;
  }
  nav.openModal(
    `
    <div class="modal-sheet stack-md" role="dialog" aria-modal="true" aria-labelledby="ai-prompt-copy-title">
      <div class="row-between" style="padding: 0 4px;">
        <h2 id="ai-prompt-copy-title" style="font-size: 1.06rem; font-weight: 600;">Prompt do oceny AI</h2>
        <button id="modal-close-x" class="btn-plain" type="button">Gotowe</button>
      </div>
      <p style="font-size: 0.85rem; color: var(--ink-secondary); padding: 0 4px; line-height: 1.45;">
        Zaznacz poniższy tekst, wybierz „Kopiuj” i wklej w ChatGPT lub Gemini, żeby dostać pełną ocenę Cambridge B1.
      </p>
      <textarea
        id="ai-prompt-area"
        class="writing-area"
        readonly
        style="min-height: 150px;"
      >${esc(promptText)}</textarea>
      <button id="btn-select-ai-prompt" class="btn btn-full btn-primary" type="button">Zaznacz cały prompt</button>
    </div>
  `,
    (el, close) => {
      const area = el.querySelector('#ai-prompt-area');
      el.querySelector('#modal-close-x')?.addEventListener('click', close);
      el.querySelector('#btn-select-ai-prompt')?.addEventListener('click', () => {
        if (!area) return;
        area.focus();
        area.select();
        area.setSelectionRange(0, area.value.length);
        try {
          if (document.execCommand('copy')) {
            nav.toast('Skopiowano! Wklej teraz w ChatGPT lub Gemini');
            close();
            return;
          }
        } catch {
          // User can tap native iOS Copy pill on selected text
        }
        nav.toast('Zaznaczono — stuknij „Kopiuj”');
      });
    }
  );
}

// ============================================================================
// B1 WRITING LAB (2-Stage Flow: Edit <-> Review + Local B1 Coach + 1-Tap AI Prompt)
// ============================================================================
export function renderB1TaskRunner(container, nav, mod, params = {}) {
  const task = mod.b1Task;
  let draft = getState().writingDrafts[String(mod.id)] || '';
  const alreadyDone = Boolean(getModuleStepState(mod.id).b1task);
  let stage =
    params.view === 'review' || (!params.view && alreadyDone && draft.trim().length > 0)
      ? 'review'
      : 'edit';
  let showModel = false;
  let justCompleted = false;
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

  function drawEdit() {
    const words = countWritingWords(draft);
    const savedCount = getSavedWritings().length;

    container.innerHTML = `
      <div class="view-enter">
        <div class="back-bar">
          <button id="btn-exit" class="back-btn" type="button">${icon('chevronLeft', 20)} Wróć</button>
          ${
            savedCount > 0
              ? `<button id="btn-open-archive" class="btn-plain" type="button">Moje teksty (${savedCount})</button>`
              : `<span class="session-counter">${esc(mod.code)} · Zadanie B1</span>`
          }
        </div>

        <h1 class="large-title" style="font-size: 1.38rem; margin-bottom: 10px;">${esc(task.title)}</h1>

        <div class="group group-pad">
          <div style="font-size: 0.76rem; font-weight: 600; color: var(--tint); margin-bottom: 6px;">${esc(task.badge)}</div>
          <p style="font-size: 0.88rem; color: var(--ink-secondary); white-space: pre-line; line-height: 1.5;">${esc(task.instructions.trim())}</p>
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
          placeholder="Napisz odpowiedź po angielsku (zapisuje się automatycznie po każdej literze)..."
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
          <button id="btn-toggle-sample" class="section-action" type="button">${showModel ? 'Ukryj' : 'Podgląd'}</button>
        </div>

        ${
          showModel
            ? `
          <div class="group group-pad stack-sm">
            <p style="font-size: 0.92rem; white-space: pre-line; line-height: 1.56; color: var(--ink-primary);">${esc(task.modelAnswer.trim())}</p>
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

        <div class="stack-xs" style="margin-top: 18px;">
          <button id="btn-review-writing" class="btn btn-full btn-primary" type="button">
            Sprawdź mój tekst
          </button>
          <p style="font-size: 0.78rem; color: var(--ink-tertiary); text-align: center; margin-top: 2px;">
            Najpierw zobaczysz swój tekst i wskazówki Trenera B1 — dopiero potem zaliczysz zadanie.
          </p>
        </div>
      </div>
    `;

    container.querySelector('#btn-exit')?.addEventListener('click', () => {
      stopSpeaking();
      nav.goBack();
    });

    container.querySelector('#btn-open-archive')?.addEventListener('click', () => {
      stopSpeaking();
      nav.startSession('writings', {});
    });

    const area = container.querySelector('#b1-writing-input');
    const badge = container.querySelector('#word-count-badge');
    area?.addEventListener('input', () => {
      draft = area.value;
      saveWritingDraft(mod.id, draft);
      const w = countWritingWords(draft);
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
      drawEdit();
    });

    container.querySelector('#btn-listen-sample')?.addEventListener('click', () => {
      speakText(task.modelAnswer, {
        id: `b1task-model-${mod.id}`,
        rate: getState().voiceRate || 0.9,
        onError: (msg) => nav.toast(msg)
      });
    });

    container.querySelector('#btn-review-writing')?.addEventListener('click', () => {
      stopSpeaking();
      saveWritingDraft(mod.id, draft);
      if (countWritingWords(draft) === 0) {
        nav.toast('Napisz najpierw choć kilka zdań powyżej');
        area?.focus();
        return;
      }
      stage = 'review';
      window.scrollTo({ top: 0, behavior: 'instant' });
      drawReview();
    });
  }

  function drawReview() {
    const analysis = analyzeWriting(mod, draft);
    const isDone = Boolean(getModuleStepState(mod.id).b1task);
    const comp = getModuleCompletion(mod.id);
    const savedCount = getSavedWritings().length;

    container.innerHTML = `
      <div class="view-enter">
        <div class="back-bar">
          <button id="btn-back-to-edit" class="back-btn" type="button">${icon('chevronLeft', 20)} Popraw tekst</button>
          <span class="session-counter">${esc(mod.code)} · Przegląd</span>
        </div>

        <h1 class="large-title" style="font-size: 1.38rem; margin-bottom: 6px;">${esc(analysis.levelBadge)}</h1>
        <p style="font-size: 0.85rem; color: var(--ink-tertiary); margin-bottom: 12px;">
          ${esc(task.title)} · <span class="tabular">${plPlural(analysis.wordCount, 'słowo', 'słowa', 'słów')}</span> · ${plPlural(analysis.sentenceCount, 'zdanie', 'zdania', 'zdań')}
        </p>

        ${
          isDone
            ? `
          <div class="feedback-strip ok" style="margin-bottom: 12px;">
            <strong>${justCompleted ? 'Zapisano i zaliczono!' : 'Zadanie B1 zaliczone.'}</strong>
            ${
              comp.waitingForSpeaking
                ? ` Część cicha ${mod.code} gotowa (70%) — mówienie czeka w kolejce domowej. Zawsze możesz tu wrócić w „Moje teksty B1”.`
                : ' Twój tekst jest bezpiecznie zapisany w „Moje teksty B1” — możesz go kiedykolwiek poprawić.'
            }
          </div>
        `
            : ''
        }

        <!-- 1. User's Written Text (Preserved in full!) -->
        <div class="section-header" style="margin-top: 6px;">
          <span class="section-label">Twój napisany tekst</span>
          <button id="btn-inline-edit" class="section-action" type="button">Edytuj</button>
        </div>
        <div class="group group-pad stack-sm">
          <p id="review-user-text" style="font-size: 0.96rem; white-space: pre-line; line-height: 1.58; color: var(--ink-primary);">${esc(draft.trim())}</p>
          <div class="row-gap" style="margin-top: 4px;">
            <button
              id="btn-speak-own"
              class="btn btn-sm btn-tinted"
              data-speak-id="b1task-own-${mod.id}"
              data-speak-idle-label="Odsłuchaj swój tekst"
              type="button"
            >
              ${icon('volume', 15)} <span data-speak-label>Odsłuchaj swój tekst</span>
            </button>
          </div>
        </div>

        <!-- 2. Local B1 Coach Feedback (Positive-First!) -->
        <div class="section-header">
          <span class="section-label">Co już działa dobrze</span>
        </div>
        <div class="group">
          ${analysis.strengths
            .map(
              (s) => `
            <div class="list-row" style="align-items: flex-start;">
              <span class="ios-check is-done" style="width: 20px; height: 20px; margin-top: 1px;">${icon('check', 12)}</span>
              <div class="row-main">
                <div style="font-size: 0.88rem; color: var(--ink-primary); line-height: 1.42;">${esc(s)}</div>
              </div>
            </div>
          `
            )
            .join('')}
        </div>

        <div class="section-header">
          <span class="section-label">Wskazówki na poziom B1</span>
        </div>
        <div class="group">
          ${
            analysis.tips.length
              ? analysis.tips
                  .map(
                    (tip) => `
              <div class="list-row" style="align-items: flex-start;">
                <span class="ios-check is-warn" style="width: 20px; height: 20px; margin-top: 1px;">${icon('alert', 12)}</span>
                <div class="row-main">
                  <div style="font-size: 0.87rem; color: var(--ink-secondary); line-height: 1.44;">${esc(tip)}</div>
                </div>
              </div>
            `
                  )
                  .join('')
              : `
            <div class="list-row">
              <div class="row-main">
                <div style="font-size: 0.88rem; color: var(--green-ink); font-weight: 500;">
                  Lokalny trener nie znalazł typowych polskich kalek ani braków w tym tekście!
                </div>
              </div>
            </div>
          `
          }
        </div>

        <!-- 3. 1-Tap Deep AI Examiner Prompt Copy -->
        <div class="section-header">
          <span class="section-label">Głębsza korekta (literówki i ocena PET)</span>
        </div>
        <div class="group">
          <button id="btn-copy-ai-prompt" class="list-row" type="button">
            <span class="ios-glyph blue">${icon('copy', 16)}</span>
            <span class="row-main">
              <div class="row-title is-strong" style="color: var(--tint);">Sprawdź głębiej w AI (ChatGPT / Gemini)</div>
              <div class="row-sub">Kopiuje Twój tekst + gotowy prompt egzaminatora Cambridge B1</div>
            </span>
            <span class="chevron">${icon('chevronRight', 16)}</span>
          </button>
        </div>

        <!-- 4. Model Answer Comparison -->
        <div class="section-header">
          <span class="section-label">Wzorzec B1 do porównania</span>
          <button id="btn-toggle-sample" class="section-action" type="button">${showModel ? 'Ukryj' : 'Pokaż wzór'}</button>
        </div>
        ${
          showModel
            ? `
          <div class="group group-pad stack-sm">
            <p style="font-size: 0.92rem; white-space: pre-line; line-height: 1.56; color: var(--ink-primary);">${esc(task.modelAnswer.trim())}</p>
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

        <!-- Bottom Actions: Never forcibly ejects user! -->
        <div class="stack-xs" style="margin-top: 20px;">
          ${
            !isDone
              ? `
            <button id="btn-complete-b1task" class="btn btn-full btn-primary" type="button">
              Zapisz i zalicz zadanie B1
            </button>
            <button id="btn-edit-again" class="btn btn-full btn-secondary" type="button">
              Popraw jeszcze tekst
            </button>
          `
              : `
            <button id="btn-go-today" class="btn btn-full btn-primary" type="button">
              Przejdź do Dziś
            </button>
            <div class="row-gap">
              <button id="btn-edit-again" class="btn btn-secondary" style="flex: 1;" type="button">Popraw tekst</button>
              <button id="btn-open-archive" class="btn btn-tinted" style="flex: 1;" type="button">Moje teksty (${savedCount})</button>
            </div>
          `
          }
        </div>
      </div>
    `;

    const goEdit = () => {
      stopSpeaking();
      stage = 'edit';
      window.scrollTo({ top: 0, behavior: 'instant' });
      drawEdit();
    };

    container.querySelector('#btn-back-to-edit')?.addEventListener('click', goEdit);
    container.querySelector('#btn-inline-edit')?.addEventListener('click', goEdit);
    container.querySelector('#btn-edit-again')?.addEventListener('click', goEdit);

    container.querySelector('#btn-speak-own')?.addEventListener('click', () => {
      speakText(draft.trim(), {
        id: `b1task-own-${mod.id}`,
        rate: getState().voiceRate || 0.9,
        onError: (msg) => nav.toast(msg)
      });
    });

    container.querySelector('#btn-copy-ai-prompt')?.addEventListener('click', async () => {
      const prompt = buildAiReviewPrompt(mod, draft);
      try {
        if (!navigator.clipboard?.writeText) throw new Error('no-clipboard');
        await navigator.clipboard.writeText(prompt);
        nav.toast('Skopiowano! Wklej w ChatGPT lub Gemini');
      } catch {
        openPromptCopyFallbackModal(nav, prompt);
      }
    });

    container.querySelector('#btn-toggle-sample')?.addEventListener('click', () => {
      showModel = !showModel;
      drawReview();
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
      saveWritingDraft(mod.id, draft);
      markModuleStepDone(mod.id, 'b1task', `Zadanie B1 · ${mod.code}`, 6);
      justCompleted = true;
      const updatedComp = getModuleCompletion(mod.id);
      if (updatedComp.waitingForSpeaking) {
        nav.toast(`Cicha część ${mod.code} gotowa! Mówienie czeka w domu`);
      } else {
        nav.toast(`Zadanie B1 (${mod.code}) zapisane i zaliczone`);
      }
      window.scrollTo({ top: 0, behavior: 'instant' });
      drawReview();
    });

    container.querySelector('#btn-go-today')?.addEventListener('click', () => {
      stopSpeaking();
      nav.goTab('today');
    });

    container.querySelector('#btn-open-archive')?.addEventListener('click', () => {
      stopSpeaking();
      nav.startSession('writings', {});
    });
  }

  if (stage === 'review') drawReview();
  else drawEdit();
}

// ============================================================================
// ARCHIVE: "Moje teksty B1" (Quick return to any written draft / completed email)
// ============================================================================
export function renderMyWritingsArchive(container, nav) {
  const saved = getSavedWritings();
  const savedIds = new Set(saved.map((s) => s.module.id));
  const remaining = MODULES.filter((m) => !savedIds.has(m.id));

  container.innerHTML = `
    <div class="view-enter">
      <div class="back-bar">
        <button id="btn-exit" class="back-btn" type="button">${icon('chevronLeft', 20)} Wróć</button>
        <span class="session-counter">${saved.length} / ${MODULES.length}</span>
      </div>

      <h1 class="large-title" style="font-size: 1.52rem; margin-bottom: 6px;">Moje teksty B1</h1>
      <p style="font-size: 0.86rem; color: var(--ink-tertiary); margin-bottom: 14px; line-height: 1.42;">
        Tutaj wrócisz do wszystkiego, co napisałeś. Porównuj teksty po kilku tygodniach — najlepiej widać wtedy postęp.
      </p>

      <div class="section-header" style="margin-top: 6px;">
        <span class="section-label">Napisane i szkice (${saved.length})</span>
      </div>
      ${
        saved.length
          ? `
        <div class="group">
          ${saved
            .map((item) => {
              const preview = item.text
                ? item.text.replace(/\s+/g, ' ').slice(0, 96) + (item.text.length > 96 ? '…' : '')
                : 'Zaliczone bez zapisanego tekstu — kliknij, żeby dopisać.';
              const timeStr = item.updatedAt ? ` · ${formatRelativeTime(item.updatedAt)}` : '';
              return `
                <button class="list-row indent-divider" data-open-writing="${item.module.id}" data-open-view="${item.text ? 'review' : 'edit'}" type="button">
                  <span class="ios-check ${item.done ? 'is-done' : 'is-warn'}">${item.done ? icon('check', 13) : icon('edit', 12)}</span>
                  <span class="row-main">
                    <div class="row-title is-strong">${esc(item.module.code)} · ${esc(item.module.b1Task.title)}</div>
                    <div class="row-sub" style="margin-top: 3px; color: var(--ink-secondary);">${esc(preview)}</div>
                    <div class="row-sub" style="margin-top: 3px;">
                      <span style="color: ${item.done ? 'var(--green-ink)' : 'var(--orange-ink)'}; font-weight: 600;">
                        ${item.done ? 'Zaliczone' : 'Szkic'}
                      </span>
                      · ${plPlural(item.wordCount, 'słowo', 'słowa', 'słów')}${esc(timeStr)}
                    </div>
                  </span>
                  <span class="chevron">${icon('chevronRight', 16)}</span>
                </button>
              `;
            })
            .join('')}
        </div>
      `
          : `
        <div class="group group-pad">
          <p style="font-size: 0.88rem; color: var(--ink-tertiary); line-height: 1.48;">
            Nie masz jeszcze żadnego zapisanego tekstu. Wybierz dowolny moduł poniżej i napisz pierwszą krótką wiadomość B1!
          </p>
        </div>
      `
      }

      ${
        remaining.length
          ? `
        <div class="section-header">
          <span class="section-label">Kolejne zadania do napisania (${remaining.length})</span>
        </div>
        <div class="group">
          ${remaining
            .map(
              (m) => `
            <button class="list-row indent-divider" data-open-writing="${m.id}" data-open-view="edit" type="button">
              <span class="tabular" style="width: 24px; text-align: center; font-size: 0.82rem; font-weight: 600; color: var(--ink-tertiary); flex-shrink: 0;">
                ${String(m.id).padStart(2, '0')}
              </span>
              <span class="row-main">
                <div class="row-title">${esc(m.b1Task.title)}</div>
                <div class="row-sub">${esc(m.code)} · ${esc(m.b1Task.badge)}</div>
              </span>
              <span class="chevron">${icon('chevronRight', 16)}</span>
            </button>
          `
            )
            .join('')}
        </div>
      `
          : ''
      }
    </div>
  `;

  container.querySelector('#btn-exit')?.addEventListener('click', () => nav.goBack());

  container.querySelectorAll('[data-open-writing]').forEach((btn) => {
    btn.addEventListener('click', () => {
      nav.startSession('b1task', {
        moduleId: Number(btn.dataset.openWriting),
        view: btn.dataset.openView || 'edit'
      });
    });
  });
}
