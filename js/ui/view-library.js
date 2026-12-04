import { MODULES, PHRASEBOOK, CURATED_MATERIALS } from '../data/curriculum.js';
import {
  getState,
  updateState,
  exportStateJson,
  importStateJson,
  resetAllProgress
} from '../engine/state.js';
import { speakText, stopSpeaking } from '../engine/audio.js';
import {
  getGeminiApiKey,
  getGeminiModelName,
  setGeminiApiKey,
  clearGeminiApiKey,
  hasGeminiApiKey,
  maskGeminiKey,
  testGeminiConnection
} from '../engine/gemini.js';
import { esc, icon } from './icons.js';

export function renderLibraryView(container, nav, subTab = 'grammar', searchQuery = '', resFilter = 'all') {
  const state = getState();

  container.innerHTML = `
    <div class="view-enter">
      <h1 class="large-title">Baza</h1>

      <!-- Native 4-Segment iOS Control (Always 1 crisp row) -->
      <div class="segmented" role="tablist" aria-label="Sekcje bazy">
        <button class="seg-btn ${subTab === 'grammar' ? 'active' : ''}" data-sub="grammar" type="button">Zasady</button>
        <button class="seg-btn ${subTab === 'phrases' ? 'active' : ''}" data-sub="phrases" type="button">Zwroty</button>
        <button class="seg-btn ${subTab === 'materials' ? 'active' : ''}" data-sub="materials" type="button">Materiały</button>
        <button class="seg-btn ${subTab === 'settings' ? 'active' : ''}" data-sub="settings" type="button">Opcje</button>
      </div>

      <div id="library-body" style="margin-top: 14px;"></div>
    </div>
  `;

  container.querySelectorAll('[data-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      stopSpeaking();
      renderLibraryView(container, nav, btn.dataset.sub, '', 'all');
    });
  });

  const body = container.querySelector('#library-body');
  if (subTab === 'grammar') renderGrammarSection(body, nav, searchQuery);
  else if (subTab === 'phrases') renderPhrasesSection(body, nav, searchQuery);
  else if (subTab === 'materials') renderMaterialsSection(body, nav, resFilter);
  else renderSettingsSection(body, nav, state);
}

// Keep <input> permanent in DOM so iOS Safari NEVER dismisses the keyboard while typing!
function renderGrammarSection(root, nav, initialQuery) {
  root.innerHTML = `
    <input
      id="grammar-search"
      class="ios-search"
      type="search"
      placeholder="Szukaj zasady lub czasu..."
      value="${esc(initialQuery)}"
      aria-label="Szukaj w zasadach"
    />
    <div id="grammar-results" style="margin-top: 14px;"></div>
  `;

  const input = root.querySelector('#grammar-search');
  const resultsEl = root.querySelector('#grammar-results');

  function updateResults(query) {
    const q = (query || '').trim().toLowerCase();
    const filtered = MODULES.filter((m) => {
      if (!q) return true;
      const hay = `${m.code} ${m.title} ${m.subtitle} ${m.cheatSheet.coreIdea} ${m.b1Tag}`.toLowerCase();
      return hay.includes(q);
    });

    resultsEl.innerHTML = filtered.length
      ? `
      <div class="group">
        ${filtered
          .map(
            (mod) => `
          <details class="ios-details">
            <summary>
              <span style="display: flex; align-items: baseline; gap: 10px; min-width: 0;">
                <span class="tabular" style="font-size: 0.78rem; font-weight: 600; color: var(--ink-tertiary); flex-shrink: 0;">${esc(mod.code)}</span>
                <span class="row-title" style="overflow: hidden; text-overflow: ellipsis;">${esc(mod.title)}</span>
              </span>
              <span class="chevron">${icon('chevronRight', 16)}</span>
            </summary>
            <div class="ios-details-body stack-sm">
              <p style="font-size: 0.86rem; color: var(--ink-secondary); line-height: 1.48;">
                ${esc(mod.cheatSheet.coreIdea)}
              </p>

              <div class="stack-xs">
                ${mod.cheatSheet.formulas
                  .map(
                    (f) => `
                  <div style="padding: 8px 0; border-top: 0.5px solid var(--separator);">
                    <div style="font-size: 0.78rem; font-weight: 600; color: var(--ink-primary);">${esc(f.label)}</div>
                    <div class="formula-pattern">${esc(f.pattern)}</div>
                  </div>
                `
                  )
                  .join('')}
              </div>

              <div class="stack-xs" style="padding-top: 4px; border-top: 0.5px solid var(--separator);">
                <div style="font-size: 0.74rem; font-weight: 600; text-transform: uppercase; color: var(--ink-tertiary); padding-top: 4px;">
                  Pułapki Polaków
                </div>
                ${mod.cheatSheet.polishTraps
                  .map(
                    (t) => `
                  <div style="padding: 4px 0;">
                    <div class="trap-wrong">${esc(t.wrong)}</div>
                    <div class="trap-right">${esc(t.right)}</div>
                    <div class="trap-why">${esc(t.why)}</div>
                  </div>
                `
                  )
                  .join('')}
              </div>

              <div class="row-gap" style="padding-top: 6px;">
                <button class="btn btn-sm btn-tinted" data-go-mod="${mod.id}" type="button">Moduł</button>
                <button class="btn btn-sm btn-secondary" data-go-quiz="${mod.id}" type="button">Quiz</button>
              </div>
            </div>
          </details>
        `
          )
          .join('')}
      </div>
    `
      : `<div class="group group-pad"><p style="font-size: 0.88rem; color: var(--ink-tertiary);">Brak wyników dla „${esc(query)}”.</p></div>`;

    resultsEl.querySelectorAll('[data-go-mod]').forEach((btn) => {
      btn.addEventListener('click', () => nav.openModule(Number(btn.dataset.goMod)));
    });
    resultsEl.querySelectorAll('[data-go-quiz]').forEach((btn) => {
      btn.addEventListener('click', () => nav.startSession('quiz', { moduleId: Number(btn.dataset.goQuiz) }));
    });
  }

  input?.addEventListener('input', () => updateResults(input.value));
  updateResults(initialQuery);
}

// Keep <input> permanent in DOM so iOS Safari NEVER dismisses the keyboard while typing!
function renderPhrasesSection(root, nav, initialQuery) {
  root.innerHTML = `
    <input
      id="phrase-search"
      class="ios-search"
      type="search"
      placeholder="Szukaj zwrotu..."
      value="${esc(initialQuery)}"
      aria-label="Szukaj w banku zwrotów"
    />
    <div id="phrase-results"></div>
  `;

  const input = root.querySelector('#phrase-search');
  const resultsEl = root.querySelector('#phrase-results');

  function updateResults(query) {
    const q = (query || '').trim().toLowerCase();
    let totalMatches = 0;

    const html = PHRASEBOOK.map((group) => {
      const items = group.items.filter(
        (it) => !q || `${it.en} ${it.pl} ${group.title}`.toLowerCase().includes(q)
      );
      if (!items.length) return '';
      totalMatches += items.length;
      return `
        <div class="section-header">
          <span class="section-label">${esc(group.title)}</span>
        </div>
        <div class="group">
          ${items
            .map(
              (it, idx) => `
            <div class="list-row">
              <div class="row-main">
                <div class="row-title">${esc(it.en)}</div>
                <div class="row-sub">${esc(it.pl)}</div>
              </div>
              <div class="row-gap" style="gap: 2px;">
                <button
                  class="header-icon-btn"
                  data-say="${esc(it.en)}"
                  data-speak-id="phrase-${group.id}-${idx}"
                  type="button"
                  aria-label="Odsłuchaj"
                >${icon('volume', 16)}</button>
                <button class="header-icon-btn" data-copy="${esc(it.en)}" type="button" aria-label="Kopiuj">${icon('copy', 15)}</button>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      `;
    }).join('');

    resultsEl.innerHTML =
      totalMatches > 0
        ? html
        : `<div class="group group-pad" style="margin-top: 14px;"><p style="font-size: 0.88rem; color: var(--ink-tertiary);">Brak zwrotów dla „${esc(query)}”.</p></div>`;

    resultsEl.querySelectorAll('[data-say]').forEach((btn) => {
      btn.addEventListener('click', () => {
        speakText(btn.dataset.say, {
          id: btn.dataset.speakId,
          onError: (msg) => nav.toast(msg)
        });
      });
    });

    resultsEl.querySelectorAll('[data-copy]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(btn.dataset.copy);
          nav.toast('Skopiowano');
        } catch {
          nav.toast('Zaznacz tekst, by skopiować');
        }
      });
    });
  }

  input?.addEventListener('input', () => updateResults(input.value));
  updateResults(initialQuery);
}

function renderMaterialsSection(root, nav, filter) {
  const list = CURATED_MATERIALS.filter((m) => filter === 'all' || m.category === filter);

  root.innerHTML = `
    <div class="segmented" style="margin-bottom: 14px;">
      <button class="seg-btn ${filter === 'all' ? 'active' : ''}" data-rf="all" type="button">Wszystkie</button>
      <button class="seg-btn ${filter === 'home' ? 'active' : ''}" data-rf="home" type="button">W domu</button>
      <button class="seg-btn ${filter === 'work' ? 'active' : ''}" data-rf="work" type="button">W pracy</button>
      <button class="seg-btn ${filter === 'exam' ? 'active' : ''}" data-rf="exam" type="button">Egzamin</button>
    </div>

    <div class="group">
      ${list
        .map(
          (res) => `
        <a href="${esc(res.url)}" target="_blank" rel="noopener noreferrer" class="list-row" style="align-items: flex-start;">
          <div class="row-main">
            <div style="font-size: 0.74rem; color: var(--tint); font-weight: 500; margin-bottom: 2px;">
              ${esc(res.categoryLabel)} · ${esc(res.level)} · ${esc(res.duration)}
            </div>
            <div class="row-title is-strong">${esc(res.title)}</div>
            <div class="row-sub" style="margin-top: 3px;">${esc(res.why)}</div>
            <div style="font-size: 0.78rem; color: var(--ink-secondary); margin-top: 5px;">
              <strong>Jak używać:</strong> ${esc(res.howToUse)}
            </div>
          </div>
          <span class="chevron" style="margin-top: 4px;">${icon('external', 15)}</span>
        </a>
      `
        )
        .join('')}
    </div>
  `;

  root.querySelectorAll('[data-rf]').forEach((btn) => {
    btn.addEventListener('click', () => renderMaterialsSection(root, nav, btn.dataset.rf));
  });
}

function renderSettingsSection(root, nav, state) {
  root.innerHTML = `
    <!-- iOS Settings Style: Voice -->
    <div class="section-header" style="margin-top: 4px;">
      <span class="section-label">Lektor i wymowa</span>
    </div>
    <div class="group">
      <div class="list-row">
        <span class="row-title">Akcent</span>
        <div class="segmented" style="width: 152px;">
          <button class="seg-btn ${state.voiceAccent === 'en-GB' ? 'active' : ''}" data-set-accent="en-GB" type="button">UK</button>
          <button class="seg-btn ${state.voiceAccent === 'en-US' ? 'active' : ''}" data-set-accent="en-US" type="button">US</button>
        </div>
      </div>
      <div class="list-row">
        <span class="row-title">Prędkość</span>
        <div class="segmented" style="width: 180px;">
          ${[0.75, 0.9, 1.0]
            .map(
              (r) =>
                `<button class="seg-btn ${Number(state.voiceRate) === r ? 'active' : ''}" data-set-rate="${r}" type="button">${r}x</button>`
            )
            .join('')}
        </div>
      </div>
      <button
        id="btn-test-voice"
        class="list-row"
        data-speak-id="settings-test-voice"
        data-speak-idle-label="Przetestuj głos lektora"
        type="button"
      >
        <span class="row-title" style="color: var(--tint);" data-speak-label>Przetestuj głos lektora</span>
        <span style="color: var(--tint);">${icon('volume', 17)}</span>
      </button>
    </div>
    <p class="section-footer">
      Na iPhonie syntezator mowy wymaga wyłączonego trybu cichego (przełącznik z boku telefonu) lub podłączonych słuchawek.
    </p>

    <!-- iOS Settings Style: App & Appearance -->
    <div class="section-header">
      <span class="section-label">Wygląd i iPhone</span>
    </div>
    <div class="group">
      <div class="list-row">
        <span class="row-title">Motyw</span>
        <div class="segmented" style="width: 152px;">
          <button class="seg-btn ${state.theme !== 'dark' ? 'active' : ''}" data-set-theme="light" type="button">Jasny</button>
          <button class="seg-btn ${state.theme === 'dark' ? 'active' : ''}" data-set-theme="dark" type="button">Ciemny</button>
        </div>
      </div>
      <button id="btn-settings-install" class="list-row" type="button">
        <span class="row-title">Dodaj na ekran początkowy iPhone'a</span>
        <span class="chevron">${icon('chevronRight', 16)}</span>
      </button>
      <button id="btn-force-refresh" class="list-row" type="button">
        <div class="row-main">
          <div class="row-title" style="color: var(--tint);">Sprawdź aktualizację i odśwież</div>
          <div class="row-sub">Pobiera najnowszą wersję bez utraty postępów</div>
        </div>
        <span class="chevron">${icon('chevronRight', 16)}</span>
      </button>
    </div>

    <!-- iOS Settings Style: AI Examiner (BYOK Gemini) -->
    <div class="section-header">
      <span class="section-label">Egzaminator AI (pisanie B1)</span>
    </div>
    <div class="group">
      <button id="btn-settings-gemini" class="list-row" type="button">
        <div class="row-main">
          <div class="row-title" style="color: var(--tint);">
            ${hasGeminiApiKey() ? 'Zarządzaj kluczem Google Gemini' : 'Włącz Egzaminatora AI (klucz Gemini)'}
          </div>
          <div class="row-sub">
            ${
              hasGeminiApiKey()
                ? `<span class="meta-dot is-green">Aktywny${
                    getGeminiModelName() ? ` · ${esc(getGeminiModelName())}` : ''
                  } (${esc(maskGeminiKey())})</span>`
                : 'Darmowy klucz z Google AI Studio — sprawdza sens, czasy i błędy jak egzaminator PET'
            }
          </div>
        </div>
        <span class="chevron">${icon('chevronRight', 16)}</span>
      </button>
    </div>
    <p class="section-footer">
      Klucz API zapisuje się wyłącznie lokalnie na Twoim telefonie i nigdy nie trafia do kopii zapasowych JSON. Bez klucza działa sprawdzacz zapasowy.
    </p>

    <!-- iOS Settings Style: Backup & Safari Transfer -->
    <div class="section-header">
      <span class="section-label">Kopia zapasowa i przenoszenie</span>
    </div>
    <div class="group">
      <button id="btn-export-copy" class="list-row" type="button">
        <div class="row-main">
          <div class="row-title" style="color: var(--tint);">Kopiuj postępy do schowka</div>
          <div class="row-sub">Zrób to w Safari, żeby przenieść wynik do ikony na ekranie</div>
        </div>
        <span style="color: var(--tint);">${icon('copy', 16)}</span>
      </button>
      <button id="btn-import-paste" class="list-row" type="button">
        <div class="row-main">
          <div class="row-title" style="color: var(--tint);">Wklej postępy ze schowka</div>
          <div class="row-sub">Wklej kod skopiowany wcześniej w Safari lub na innym urządzeniu</div>
        </div>
        <span style="color: var(--tint);">${icon('clipboard', 16)}</span>
      </button>
      <button id="btn-export-download" class="list-row" type="button">
        <span class="row-title" style="color: var(--tint);">Pobierz plik kopii (JSON)</span>
        <span class="chevron">${icon('download', 16)}</span>
      </button>
      <label class="list-row" style="cursor: pointer;">
        <span class="row-title" style="color: var(--tint);">Przywróć z pliku kopii</span>
        <input id="input-import-file" type="file" accept="application/json,.json" class="sr-only" />
        <span class="chevron">${icon('chevronRight', 16)}</span>
      </label>
    </div>
    <p class="section-footer">
      Na iPhonie Safari i ikona na ekranie głównym mają osobną pamięć (ograniczenie iOS). Skopiuj postępy w Safari, wklej je w aplikacji z ikony i dalej korzystaj już tylko z ikony.
    </p>

    <!-- Destructive Action -->
    <div class="section-header">
      <span class="section-label">Dane</span>
    </div>
    <div class="group">
      <button id="btn-reset-all" class="list-row" type="button" style="justify-content: center;">
        <span class="btn-danger-text">Wyzeruj wszystkie postępy</span>
      </button>
    </div>
    <p class="section-footer" style="text-align: center;">Kompas B1 · v14</p>
  `;

  root.querySelectorAll('[data-set-accent]').forEach((btn) => {
    btn.addEventListener('click', () => {
      updateState({ voiceAccent: btn.dataset.setAccent });
      renderSettingsSection(root, nav, getState());
    });
  });

  root.querySelectorAll('[data-set-rate]').forEach((btn) => {
    btn.addEventListener('click', () => {
      updateState({ voiceRate: Number(btn.dataset.setRate) });
      renderSettingsSection(root, nav, getState());
    });
  });

  root.querySelectorAll('[data-set-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      updateState({ theme: btn.dataset.setTheme });
      renderSettingsSection(root, nav, getState());
    });
  });

  root.querySelector('#btn-test-voice')?.addEventListener('click', () => {
    speakText("Hi! Let's practise clear, natural B1 English together.", {
      id: 'settings-test-voice',
      onError: (msg) => nav.toast(msg)
    });
  });

  root.querySelector('#btn-settings-install')?.addEventListener('click', () => nav.openInstallGuide());

  root.querySelector('#btn-force-refresh')?.addEventListener('click', async () => {
    nav.toast('Sprawdzam aktualizację...');
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.update().catch(() => {})));
      }
    } catch {
      // Proceed to reload regardless
    }
    window.location.reload();
  });

  root.querySelector('#btn-settings-gemini')?.addEventListener('click', () => {
    openGeminiSetupModal(nav, () => renderSettingsSection(root, nav, getState()));
  });

  root.querySelector('#btn-export-download')?.addEventListener('click', () => {
    const blob = new Blob([exportStateJson(false)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kompas-b1-kopia-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    nav.toast('Pobrano kopię zapasową');
  });

  root.querySelector('#btn-export-copy')?.addEventListener('click', async () => {
    const payload = exportStateJson(true);
    try {
      if (!navigator.clipboard?.writeText) throw new Error('no-clipboard');
      await navigator.clipboard.writeText(payload);
      nav.toast('Skopiowano! Teraz otwórz ikonę i wklej');
    } catch {
      openCopyFallbackModal(nav, payload);
    }
  });

  root.querySelector('#btn-import-paste')?.addEventListener('click', () => {
    openPasteImportModal(nav);
  });

  root.querySelector('#input-import-file')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        importStateJson(String(reader.result || ''));
        nav.toast('Przywrócono postępy');
        nav.goTab('today');
      } catch (err) {
        nav.toast(err.message || 'Nieprawidłowy plik kopii');
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  });

  root.querySelector('#btn-reset-all')?.addEventListener('click', () => {
    if (window.confirm('Wyzerować wszystkie postępy w Kompas B1?')) {
      resetAllProgress();
      nav.toast('Postępy wyzerowane');
      nav.goTab('today');
    }
  });
}

function openCopyFallbackModal(nav, payload) {
  nav.openModal(
    `
    <div class="modal-sheet stack-md" role="dialog" aria-modal="true" aria-labelledby="copy-fallback-title">
      <div class="row-between" style="padding: 0 4px;">
        <h2 id="copy-fallback-title" style="font-size: 1.06rem; font-weight: 600;">Skopiuj kod postępów</h2>
        <button id="modal-close-x" class="btn-plain" type="button">Gotowe</button>
      </div>
      <p style="font-size: 0.85rem; color: var(--ink-secondary); padding: 0 4px;">
        Zaznacz poniższy tekst, wybierz „Kopiuj”, a potem otwórz aplikację z ikony na ekranie głównym i użyj „Wklej postępy ze schowka”.
      </p>
      <textarea
        id="copy-fallback-area"
        class="writing-area"
        readonly
        style="min-height: 112px; font-family: var(--font-mono);"
      >${esc(payload)}</textarea>
      <button id="btn-select-all-copy" class="btn btn-full btn-primary" type="button">Zaznacz cały kod</button>
    </div>
  `,
    (el, close) => {
      const area = el.querySelector('#copy-fallback-area');
      el.querySelector('#modal-close-x')?.addEventListener('click', close);
      el.querySelector('#btn-select-all-copy')?.addEventListener('click', () => {
        if (!area) return;
        area.focus();
        area.select();
        area.setSelectionRange(0, area.value.length);
        try {
          if (document.execCommand('copy')) {
            nav.toast('Skopiowano! Teraz otwórz ikonę i wklej');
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

function openPasteImportModal(nav) {
  nav.openModal(
    `
    <div class="modal-sheet stack-md" role="dialog" aria-modal="true" aria-labelledby="paste-import-title">
      <div class="row-between" style="padding: 0 4px;">
        <h2 id="paste-import-title" style="font-size: 1.06rem; font-weight: 600;">Wklej postępy ze schowka</h2>
        <button id="modal-close-x" class="btn-plain" type="button">Anuluj</button>
      </div>
      <p style="font-size: 0.85rem; color: var(--ink-secondary); padding: 0 4px; line-height: 1.45;">
        Najpierw w Safari kliknij <strong>Kopiuj postępy do schowka</strong>, potem tutaj naciśnij przycisk poniżej albo wklej kod w pole.
      </p>
      <button id="btn-clipboard-auto" class="btn btn-full btn-primary" type="button">
        ${icon('clipboard', 16)} Wklej ze schowka i przywróć
      </button>
      <textarea
        id="paste-import-input"
        class="writing-area"
        style="min-height: 112px; font-family: var(--font-mono);"
        placeholder='Lub stuknij tutaj → wybierz „Wklej” (kod zaczyna się od {"version":1...)'
      ></textarea>
      <div id="paste-import-msg" class="feedback-strip bad hidden"></div>
      <button id="btn-paste-apply" class="btn btn-full btn-secondary" type="button">Przywróć z pola powyżej</button>
    </div>
  `,
    (el, close) => {
      const input = el.querySelector('#paste-import-input');
      const msgEl = el.querySelector('#paste-import-msg');

      function showMsg(text, isError = true) {
        if (!msgEl) return;
        msgEl.textContent = text;
        msgEl.classList.remove('hidden', 'ok', 'bad');
        msgEl.classList.add(isError ? 'bad' : 'ok');
      }

      function tryRestore(rawText) {
        try {
          importStateJson(rawText);
          close();
          nav.toast('Przeniesiono postępy!');
          nav.goTab('today');
        } catch (err) {
          showMsg(err.message || 'Nieprawidłowy kod kopii', true);
        }
      }

      el.querySelector('#modal-close-x')?.addEventListener('click', close);

      el.querySelector('#btn-clipboard-auto')?.addEventListener('click', async () => {
        try {
          if (!navigator.clipboard?.readText) throw new Error('unsupported');
          const text = await navigator.clipboard.readText();
          if (input && text) input.value = text;
          tryRestore(text);
        } catch {
          showMsg(
            'Stuknij w pole tekstowe poniżej, wybierz „Wklej” z menu iPhone’a, a następnie kliknij „Przywróć z pola powyżej”.',
            true
          );
          input?.focus();
        }
      });

      el.querySelector('#btn-paste-apply')?.addEventListener('click', () => {
        tryRestore(input?.value || '');
      });
    }
  );
}

export function openGeminiSetupModal(nav, onChanged = null) {
  const existing = getGeminiApiKey();

  nav.openModal(
    `
    <div class="modal-sheet stack-md" role="dialog" aria-modal="true" aria-labelledby="gemini-setup-title">
      <div class="row-between" style="padding: 0 4px;">
        <h2 id="gemini-setup-title" style="font-size: 1.06rem; font-weight: 600;">Egzaminator AI (Gemini)</h2>
        <button id="modal-close-x" class="btn-plain" type="button">Zamknij</button>
      </div>

      <div class="group">
        <div class="list-row">
          <div class="row-main">
            <div class="row-title">1. Otwórz Google AI Studio (0 zł)</div>
            <div class="row-sub">Zaloguj się kontem Google i kliknij „Create API key”.</div>
          </div>
          <a
            href="https://aistudio.google.com/apikey"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-sm btn-tinted"
            style="text-decoration: none;"
          >Otwórz ${icon('external', 13)}</a>
        </div>
        <div class="list-row">
          <div class="row-main">
            <div class="row-title">2. Wklej klucz poniżej</div>
            <div class="row-sub">Klucz zapisuje się wyłącznie lokalnie na Twoim iPhonie (nigdy nie trafia do kopii JSON).</div>
          </div>
        </div>
      </div>

      <div class="stack-xs">
        <div class="row-between" style="padding: 0 4px;">
          <label for="gemini-key-input" style="font-size: 0.78rem; font-weight: 600; color: var(--ink-tertiary); text-transform: uppercase;">
            Twój klucz API Gemini
          </label>
          <button id="btn-toggle-key-vis" class="btn-plain" style="min-height: 26px; font-size: 0.8rem;" type="button">Pokaż</button>
        </div>
        <input
          id="gemini-key-input"
          type="password"
          class="ios-search"
          style="height: 44px; background: var(--bg-surface); box-shadow: var(--card-ring);"
          placeholder="Wklej klucz z Google AI Studio..."
          value="${esc(existing)}"
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
        />
      </div>

      <div id="gemini-setup-msg" class="feedback-strip hidden"></div>

      <div class="stack-xs">
        <button id="btn-save-gemini" class="btn btn-full btn-primary" type="button">
          Zapisz i przetestuj klucz
        </button>
        ${
          existing
            ? `<button id="btn-clear-gemini" class="btn btn-full btn-plain" style="color: var(--red);" type="button">Usuń klucz z tego telefonu</button>`
            : ''
        }
      </div>
    </div>
  `,
    (el, close) => {
      const input = el.querySelector('#gemini-key-input');
      const msgEl = el.querySelector('#gemini-setup-msg');
      const saveBtn = el.querySelector('#btn-save-gemini');
      const toggleBtn = el.querySelector('#btn-toggle-key-vis');

      function showMsg(text, ok = false) {
        if (!msgEl) return;
        msgEl.textContent = text;
        msgEl.classList.remove('hidden', 'ok', 'bad');
        msgEl.classList.add(ok ? 'ok' : 'bad');
      }

      el.querySelector('#modal-close-x')?.addEventListener('click', close);

      toggleBtn?.addEventListener('click', () => {
        if (!input) return;
        const isPw = input.type === 'password';
        input.type = isPw ? 'text' : 'password';
        toggleBtn.textContent = isPw ? 'Ukryj' : 'Pokaż';
      });

      saveBtn?.addEventListener('click', async () => {
        const val = String(input?.value || '').replace(/[\s\u200B-\u200D\uFEFF]/g, '');
        if (val.length < 10) {
          showMsg('Wklej pełny klucz API z Google AI Studio (bez spacji).', false);
          return;
        }
        msgEl?.classList.add('hidden');
        saveBtn.disabled = true;
        saveBtn.textContent = 'Szukam szybkich modeli Gemini...';
        const res = await testGeminiConnection(val, {
          onStatus: (statusText) => {
            if (saveBtn) saveBtn.textContent = statusText;
          }
        });
        saveBtn.disabled = false;
        saveBtn.textContent = 'Zapisz i przetestuj klucz';

        if (res.ok) {
          setGeminiApiKey(val, res.model);
          close();
          nav.toast(res.model ? `Egzaminator AI aktywny (${res.model})!` : 'Egzaminator AI (Gemini) aktywny!');
          if (typeof onChanged === 'function') onChanged();
        } else {
          showMsg(res.error || 'Nie udało się zweryfikować klucza.', false);
        }
      });

      el.querySelector('#btn-clear-gemini')?.addEventListener('click', () => {
        clearGeminiApiKey();
        close();
        nav.toast('Usunięto klucz Gemini z telefonu');
        if (typeof onChanged === 'function') onChanged();
      });
    }
  );
}
