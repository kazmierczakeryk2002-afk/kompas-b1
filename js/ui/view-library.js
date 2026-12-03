import { MODULES, PHRASEBOOK, CURATED_MATERIALS } from '../data/curriculum.js';
import {
  getState,
  updateState,
  exportStateJson,
  importStateJson,
  resetAllProgress
} from '../engine/state.js';
import { speakText } from '../engine/audio.js';
import { esc, icon } from './icons.js';

export function renderLibraryView(container, nav, subTab = 'grammar', searchQuery = '', resFilter = 'all') {
  const state = getState();

  container.innerHTML = `
    <div class="view-enter stack-md">
      <div>
        <h1 class="page-title">Baza i gotowe materiały</h1>
        <p class="page-lead">Wszystkie ściągawki, zwroty do rozmów i maili oraz wyselekcjonowane źródła w jednym miejscu — zero szukania.</p>
      </div>

      <div class="pill-strip" role="tablist" aria-label="Sekcje bazy wiedzy">
        <button class="filter-pill ${subTab === 'grammar' ? 'active' : ''}" data-sub="grammar" type="button">Ściągawki</button>
        <button class="filter-pill ${subTab === 'phrases' ? 'active' : ''}" data-sub="phrases" type="button">Zwroty</button>
        <button class="filter-pill ${subTab === 'materials' ? 'active' : ''}" data-sub="materials" type="button">Materiały</button>
        <button class="filter-pill ${subTab === 'settings' ? 'active' : ''}" data-sub="settings" type="button">Ustawienia</button>
      </div>

      <div id="library-body" class="stack-sm"></div>
    </div>
  `;

  container.querySelectorAll('[data-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      renderLibraryView(container, nav, btn.dataset.sub, '', 'all');
    });
  });

  const body = container.querySelector('#library-body');
  if (subTab === 'grammar') renderGrammarSection(body, nav, searchQuery);
  else if (subTab === 'phrases') renderPhrasesSection(body, nav, searchQuery);
  else if (subTab === 'materials') renderMaterialsSection(body, nav, resFilter);
  else renderSettingsSection(body, nav, state);
}

function renderGrammarSection(root, nav, query) {
  const q = (query || '').trim().toLowerCase();
  const filtered = MODULES.filter((m) => {
    if (!q) return true;
    const hay = `${m.code} ${m.title} ${m.subtitle} ${m.cheatSheet.coreIdea} ${m.b1Tag}`.toLowerCase();
    return hay.includes(q);
  });

  root.innerHTML = `
    <input
      id="grammar-search"
      class="search-input"
      type="search"
      placeholder="Szukaj zasady (np. Present Perfect, mustn't, since, email)..."
      value="${esc(query)}"
      aria-label="Szukaj w ściągawkach gramatycznych"
    />

    <div class="stack-sm">
      ${
        filtered.length
          ? filtered
              .map(
                (mod) => `
          <details class="detail-box">
            <summary class="detail-summary">
              <span style="display: flex; align-items: center; gap: 8px; min-width: 0;">
                <span class="tag tag-mono">${esc(mod.code)}</span>
                <span style="overflow: hidden; text-overflow: ellipsis;">${esc(mod.title)}</span>
              </span>
              <span style="color: var(--ink-tertiary); flex-shrink: 0;">${icon('chevronRight', 16)}</span>
            </summary>
            <div class="detail-body stack-sm">
              <p style="font-size: 0.86rem; color: var(--ink-secondary); line-height: 1.55;">
                ${esc(mod.cheatSheet.coreIdea)}
              </p>

              <div class="formula-list">
                ${mod.cheatSheet.formulas
                  .map(
                    (f) => `
                  <div class="formula-item">
                    <div class="formula-label">${esc(f.label)}</div>
                    <div class="formula-pattern">${esc(f.pattern)}</div>
                  </div>
                `
                  )
                  .join('')}
              </div>

              <div>
                <div style="font-size: 0.74rem; font-weight: 800; color: var(--ink-tertiary); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 6px;">
                  Pułapki Polaków
                </div>
                <div class="stack-sm">
                  ${mod.cheatSheet.polishTraps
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
              </div>

              <div class="row-gap" style="margin-top: 4px;">
                <button class="btn btn-sm btn-primary" data-go-mod="${mod.id}" type="button">Otwórz moduł</button>
                <button class="btn btn-sm btn-secondary" data-go-quiz="${mod.id}" type="button">Szybki quiz</button>
              </div>
            </div>
          </details>
        `
              )
              .join('')
          : `<div class="card"><p style="font-size: 0.88rem; color: var(--ink-secondary);">Brak wyników dla „${esc(query)}”.</p></div>`
      }
    </div>
  `;

  const input = root.querySelector('#grammar-search');
  input?.addEventListener('input', () => {
    const val = input.value;
    const pos = input.selectionStart;
    renderGrammarSection(root, nav, val);
    const nextInput = root.querySelector('#grammar-search');
    if (nextInput) {
      nextInput.focus();
      nextInput.setSelectionRange(pos, pos);
    }
  });

  root.querySelectorAll('[data-go-mod]').forEach((btn) => {
    btn.addEventListener('click', () => nav.openModule(Number(btn.dataset.goMod)));
  });
  root.querySelectorAll('[data-go-quiz]').forEach((btn) => {
    btn.addEventListener('click', () => nav.startSession('quiz', { moduleId: Number(btn.dataset.goQuiz) }));
  });
}

function renderPhrasesSection(root, nav, query) {
  const q = (query || '').trim().toLowerCase();

  root.innerHTML = `
    <input
      id="phrase-search"
      class="search-input"
      type="search"
      placeholder="Szukaj zwrotu (np. mail, zdjęcie, opinia, sorry)..."
      value="${esc(query)}"
      aria-label="Szukaj w banku zwrotów"
    />

    <div class="stack-md">
      ${PHRASEBOOK.map((group) => {
        const items = group.items.filter(
          (it) => !q || `${it.en} ${it.pl} ${group.title}`.toLowerCase().includes(q)
        );
        if (!items.length) return '';
        return `
          <section class="card stack-sm">
            <div class="row-between">
              <h2 style="font-size: 0.96rem; font-weight: 800;">${esc(group.title)}</h2>
              <span class="tag tag-accent">${esc(group.badge)}</span>
            </div>
            <div class="stack-sm">
              ${items
                .map(
                  (it, idx) => `
                <div class="phrase-row">
                  <div style="flex: 1; min-width: 0;">
                    <div class="phrase-en">${esc(it.en)}</div>
                    <div class="phrase-pl">${esc(it.pl)}</div>
                  </div>
                  <div class="row-gap" style="flex-shrink: 0;">
                    <button class="icon-btn" data-say="${esc(it.en)}" type="button" aria-label="Odsłuchaj zwrot" title="Odsłuchaj">${icon('volume', 15)}</button>
                    <button class="icon-btn" data-copy="${esc(it.en)}" type="button" aria-label="Kopiuj zwrot" title="Kopiuj">${icon('copy', 15)}</button>
                  </div>
                </div>
              `
                )
                .join('')}
            </div>
          </section>
        `;
      }).join('')}
    </div>
  `;

  const input = root.querySelector('#phrase-search');
  input?.addEventListener('input', () => {
    const val = input.value;
    const pos = input.selectionStart;
    renderPhrasesSection(root, nav, val);
    const nextInput = root.querySelector('#phrase-search');
    if (nextInput) {
      nextInput.focus();
      nextInput.setSelectionRange(pos, pos);
    }
  });

  root.querySelectorAll('[data-say]').forEach((btn) => {
    btn.addEventListener('click', () => speakText(btn.dataset.say));
  });

  root.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        nav.toast('Skopiowano zwrot do schowka');
      } catch {
        nav.toast('Skopiuj ręcznie zaznaczając tekst');
      }
    });
  });
}

function renderMaterialsSection(root, nav, filter) {
  const list = CURATED_MATERIALS.filter((m) => filter === 'all' || m.category === filter);

  root.innerHTML = `
    <div class="pill-strip">
      <button class="filter-pill ${filter === 'all' ? 'active' : ''}" data-rf="all" type="button">Wszystkie</button>
      <button class="filter-pill ${filter === 'home' ? 'active' : ''}" data-rf="home" type="button">W domu (Audio)</button>
      <button class="filter-pill ${filter === 'work' ? 'active' : ''}" data-rf="work" type="button">W pracy (Cicho)</button>
      <button class="filter-pill ${filter === 'exam' ? 'active' : ''}" data-rf="exam" type="button">Egzamin B1</button>
    </div>

    <div class="stack-sm">
      ${list
        .map(
          (res) => `
        <article class="card stack-sm">
          <div class="row-between">
            <span class="tag ${res.category === 'work' ? 'tag-work' : res.category === 'home' ? 'tag-home' : 'tag-accent'}">
              ${esc(res.categoryLabel)}
            </span>
            <span class="tag tag-mono">${esc(res.level)} · ${esc(res.duration)}</span>
          </div>
          <h2 style="font-size: 0.98rem; font-weight: 800;">${esc(res.title)}</h2>
          <p style="font-size: 0.84rem; color: var(--ink-secondary); line-height: 1.5;">${esc(res.why)}</p>
          <p style="font-size: 0.8rem; color: var(--ink-primary); background: var(--bg-surface-subtle); padding: 9px 11px; border-radius: 10px;">
            <strong>Jak używać:</strong> ${esc(res.howToUse)}
          </p>
          <div>
            <a href="${esc(res.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-primary">
              Otwórz gotowy materiał ${icon('external', 14)}
            </a>
          </div>
        </article>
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
    <section class="card stack-md">
      <h2 style="font-size: 0.96rem; font-weight: 800;">Lektor i wymowa (Tryb W domu)</h2>

      <div>
        <div style="font-size: 0.78rem; font-weight: 700; color: var(--ink-secondary); margin-bottom: 6px;">Akcent angielski</div>
        <div class="row-gap" style="flex-wrap: wrap;">
          <button class="btn btn-sm ${state.voiceAccent === 'en-GB' ? 'btn-primary' : 'btn-secondary'}" data-set-accent="en-GB" type="button">Brytyjski · UK</button>
          <button class="btn btn-sm ${state.voiceAccent === 'en-US' ? 'btn-primary' : 'btn-secondary'}" data-set-accent="en-US" type="button">Amerykański · US</button>
        </div>
      </div>

      <div>
        <div style="font-size: 0.78rem; font-weight: 700; color: var(--ink-secondary); margin-bottom: 6px;">Domyślna prędkość lektora</div>
        <div class="row-gap" style="flex-wrap: wrap;">
          ${[0.75, 0.9, 1.0]
            .map(
              (r) =>
                `<button class="btn btn-sm ${Number(state.voiceRate) === r ? 'btn-primary' : 'btn-secondary'}" data-set-rate="${r}" type="button">${r}x</button>`
            )
            .join('')}
          <button id="btn-test-voice" class="btn btn-sm btn-home" type="button">${icon('volume', 15)} Test głosu</button>
        </div>
      </div>
    </section>

    <section class="card stack-sm">
      <h2 style="font-size: 0.96rem; font-weight: 800;">Aplikacja na ekranie głównym iPhone'a</h2>
      <p style="font-size: 0.84rem; color: var(--ink-secondary); line-height: 1.5;">
        Kompas B1 działa jako aplikacja PWA offline. Postępy zapisują się bezpośrednio w pamięci Twojego telefonu — bez zakładania konta i bez logowania.
      </p>
      <div>
        <button id="btn-settings-install" class="btn btn-sm btn-secondary" type="button">${icon('smartphone', 15)} Instrukcja dla iPhone Safari</button>
      </div>
    </section>

    <section class="card stack-sm">
      <h2 style="font-size: 0.96rem; font-weight: 800;">Kopia zapasowa postępów (JSON)</h2>
      <p style="font-size: 0.82rem; color: var(--ink-secondary); line-height: 1.5;">
        Raz na jakiś czas możesz skopiować lub pobrać kopię swoich postępów — przyda się przy zmianie telefonu lub wyczyszczeniu danych Safari.
      </p>
      <div class="row-gap" style="flex-wrap: wrap;">
        <button id="btn-export-download" class="btn btn-sm btn-primary" type="button">${icon('download', 15)} Pobierz plik kopii</button>
        <button id="btn-export-copy" class="btn btn-sm btn-secondary" type="button">${icon('copy', 15)} Kopiuj JSON</button>
        <label class="btn btn-sm btn-secondary" style="cursor: pointer;">
          Wczytaj plik kopii
          <input id="input-import-file" type="file" accept="application/json,.json" class="sr-only" />
        </label>
      </div>
    </section>

    <section class="card stack-sm">
      <h2 style="font-size: 0.96rem; font-weight: 800; color: var(--danger);">Reset postępów</h2>
      <p style="font-size: 0.82rem; color: var(--ink-secondary);">
        Zeruje zaliczone kroki, powtórki SRS i historię aktywności (zostawia motyw i ustawienia lektora).
      </p>
      <div>
        <button id="btn-reset-all" class="btn btn-sm btn-danger-soft" type="button">Wyzeruj wszystkie postępy</button>
      </div>
    </section>
  `;

  root.querySelectorAll('[data-set-accent]').forEach((btn) => {
    btn.addEventListener('click', () => {
      updateState({ voiceAccent: btn.dataset.setAccent });
      nav.toast(`Ustawiono akcent: ${btn.dataset.setAccent}`);
      renderSettingsSection(root, nav, getState());
    });
  });

  root.querySelectorAll('[data-set-rate]').forEach((btn) => {
    btn.addEventListener('click', () => {
      updateState({ voiceRate: Number(btn.dataset.setRate) });
      nav.toast(`Prędkość lektora: ${btn.dataset.setRate}x`);
      renderSettingsSection(root, nav, getState());
    });
  });

  root.querySelector('#btn-test-voice')?.addEventListener('click', () => {
    speakText("Hi! I'm ready to help you reach a confident B1 level in English.");
  });

  root.querySelector('#btn-settings-install')?.addEventListener('click', () => {
    nav.openInstallGuide();
  });

  root.querySelector('#btn-export-download')?.addEventListener('click', () => {
    const blob = new Blob([exportStateJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kompas-b1-kopia-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    nav.toast('Pobrano kopię zapasową postępów');
  });

  root.querySelector('#btn-export-copy')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(exportStateJson());
      nav.toast('Skopiowano kopię JSON do schowka');
    } catch {
      nav.toast('Użyj przycisku „Pobierz plik kopii”');
    }
  });

  root.querySelector('#input-import-file')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        importStateJson(String(reader.result || ''));
        nav.toast('Przywrócono postępy z kopii zapasowej!');
        nav.goTab('today');
      } catch (err) {
        nav.toast(err.message || 'Nie udało się odczytać pliku');
      }
    };
    reader.readAsText(file);
  });

  root.querySelector('#btn-reset-all')?.addEventListener('click', () => {
    const ok = window.confirm('Czy na pewno chcesz wyzerować wszystkie postępy w Kompas B1?');
    if (ok) {
      resetAllProgress();
      nav.toast('Postępy zostały wyzerowane');
      nav.goTab('today');
    }
  });
}
