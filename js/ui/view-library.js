import { MODULES, PHRASEBOOK, CURATED_MATERIALS } from '../data/curriculum.js';
import {
  getState,
  updateState,
  exportStateJson,
  importStateJson,
  resetAllProgress
} from '../engine/state.js';
import { speakText, stopSpeaking } from '../engine/audio.js';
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
    </div>

    <!-- iOS Settings Style: Backup -->
    <div class="section-header">
      <span class="section-label">Kopia zapasowa postępów</span>
    </div>
    <div class="group">
      <button id="btn-export-download" class="list-row" type="button">
        <span class="row-title" style="color: var(--tint);">Pobierz plik kopii (JSON)</span>
        <span class="chevron">${icon('download', 16)}</span>
      </button>
      <button id="btn-export-copy" class="list-row" type="button">
        <span class="row-title" style="color: var(--tint);">Kopiuj dane do schowka</span>
        <span class="chevron">${icon('copy', 15)}</span>
      </button>
      <label class="list-row" style="cursor: pointer;">
        <span class="row-title" style="color: var(--tint);">Przywróć z pliku kopii</span>
        <input id="input-import-file" type="file" accept="application/json,.json" class="sr-only" />
        <span class="chevron">${icon('chevronRight', 16)}</span>
      </label>
    </div>
    <p class="section-footer">
      Wszystkie postępy zapisują się lokalnie na telefonie bez zakładania konta.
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

  root.querySelector('#btn-export-download')?.addEventListener('click', () => {
    const blob = new Blob([exportStateJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kompas-b1-kopia-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    nav.toast('Pobrano kopię zapasową');
  });

  root.querySelector('#btn-export-copy')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(exportStateJson());
      nav.toast('Skopiowano JSON');
    } catch {
      nav.toast('Użyj opcji „Pobierz plik kopii”');
    }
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
