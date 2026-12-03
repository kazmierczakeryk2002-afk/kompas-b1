import { getState, updateState, subscribe } from './engine/state.js';
import { getDueCount } from './engine/srs.js';
import { getModuleById } from './data/curriculum.js';
import { icon } from './ui/icons.js';
import { renderTodayView } from './ui/view-today.js';
import { renderRoadmapView } from './ui/view-roadmap.js';
import { renderPracticeHub, renderPracticeSession, cleanupPractice } from './ui/view-practice.js';
import { renderLibraryView } from './ui/view-library.js';

const mainEl = document.getElementById('app-main');
const modePillEl = document.getElementById('mode-quick-pill');
const modeLabelEl = document.getElementById('mode-quick-label');
const headerContextEl = document.getElementById('header-context');
const themeBtnEl = document.getElementById('theme-toggle-btn');
const themeIconSlot = document.getElementById('theme-icon-slot');
const srsBadgeEl = document.getElementById('nav-srs-badge');
const toastRootEl = document.getElementById('toast-root');
const modalRootEl = document.getElementById('modal-root');

let route = { tab: 'today', moduleId: null, session: null };
let prevRoute = { tab: 'today', moduleId: null, session: null };

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', theme === 'dark' ? '#11151A' : '#165E57');
  }
  if (themeIconSlot) {
    themeIconSlot.innerHTML = icon(theme === 'dark' ? 'sun' : 'moon', 17);
  }
}

function syncChrome() {
  const state = getState();
  applyTheme(state.theme || 'light');

  // Update header quick mode pill (crisp single-line on 375px iPhones)
  if (modePillEl && modeLabelEl) {
    modePillEl.setAttribute('data-mode', state.mode);
    modeLabelEl.textContent = state.mode === 'work' ? 'W pracy' : 'W domu';
  }

  // Update active module indicator under brand
  const mod = getModuleById(state.activeModuleId);
  if (headerContextEl) {
    headerContextEl.textContent = `${mod.code}/12 · A2+ → B1`;
  }

  // Update bottom nav active state
  document.querySelectorAll('.nav-item[data-tab]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === route.tab);
  });

  // Update SRS due badge
  const due = getDueCount();
  if (srsBadgeEl) {
    if (due > 0) {
      srsBadgeEl.textContent = due > 9 ? '9+' : String(due);
      srsBadgeEl.classList.remove('hidden');
    } else {
      srsBadgeEl.classList.add('hidden');
    }
  }
}

function showToast(msg) {
  if (!toastRootEl) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  toastRootEl.innerHTML = '';
  toastRootEl.appendChild(el);
  setTimeout(() => {
    if (el.parentNode === toastRootEl) {
      el.remove();
    }
  }, 2600);
}

function openInstallGuide() {
  if (!modalRootEl) return;
  modalRootEl.classList.remove('hidden');
  modalRootEl.setAttribute('aria-hidden', 'false');
  modalRootEl.innerHTML = `
    <div class="modal-sheet stack-md" role="dialog" aria-modal="true" aria-labelledby="install-title">
      <div class="row-between">
        <h2 id="install-title" style="font-size: 1.08rem; font-weight: 800;">Dodaj Kompas B1 na ekran iPhone'a</h2>
        <button id="modal-close-x" class="icon-btn" type="button" aria-label="Zamknij">×</button>
      </div>
      <p style="font-size: 0.85rem; color: var(--ink-secondary); line-height: 1.5;">
        Dzięki temu aplikacja otworzy się jak natywna apka na pełnym ekranie, z ikoną na pulpicie i dostępem nawet bez internetu:
      </p>
      <div class="stack-sm">
        <div class="formula-item">
          <div class="formula-label">Krok 1</div>
          <div class="formula-example">Otwórz link tej aplikacji w przeglądarce <strong>Safari</strong> na iPhonie.</div>
        </div>
        <div class="formula-item">
          <div class="formula-label">Krok 2</div>
          <div class="formula-example">Kliknij ikonę <strong>Udostępnij</strong> (kwadrat ze strzałką w górę na dole ekranu).</div>
        </div>
        <div class="formula-item">
          <div class="formula-label">Krok 3</div>
          <div class="formula-example">Przewiń w dół i wybierz <strong>Dodaj do ekranu początkowego</strong> → <strong>Dodaj</strong>.</div>
        </div>
      </div>
      <button id="modal-close-btn" class="btn btn-full btn-primary" type="button">Jasne, gotowe</button>
    </div>
  `;

  const close = () => {
    modalRootEl.classList.add('hidden');
    modalRootEl.setAttribute('aria-hidden', 'true');
    modalRootEl.innerHTML = '';
  };

  modalRootEl.querySelector('#modal-close-x')?.addEventListener('click', close);
  modalRootEl.querySelector('#modal-close-btn')?.addEventListener('click', close);
  modalRootEl.addEventListener(
    'click',
    (e) => {
      if (e.target === modalRootEl) close();
    },
    { once: true }
  );
}

const nav = {
  goTab(tab) {
    cleanupPractice();
    prevRoute = { ...route };
    route = { tab, moduleId: null, session: null };
    render();
  },
  openModule(moduleId) {
    cleanupPractice();
    prevRoute = { ...route };
    route = { tab: 'roadmap', moduleId: Number(moduleId), session: null };
    render();
  },
  startSession(type, params = {}) {
    cleanupPractice();
    prevRoute = { ...route };
    route = { tab: 'practice', moduleId: params.moduleId || null, session: { type, params } };
    render();
  },
  goBack() {
    cleanupPractice();
    if (prevRoute && !prevRoute.session) {
      route = { ...prevRoute };
    } else {
      route = { tab: 'today', moduleId: null, session: null };
    }
    render();
  },
  setMode(mode) {
    updateState({ mode });
    showToast(mode === 'work' ? 'Tryb W pracy: cicho i przerywalnie' : 'Tryb W domu: lektor, mówienie i zadania B1');
    render();
  },
  toast: showToast,
  openInstallGuide
};

function render() {
  syncChrome();
  window.scrollTo({ top: 0, behavior: 'instant' });

  if (route.session) {
    renderPracticeSession(mainEl, nav, route.session.type, route.session.params);
    return;
  }

  if (route.tab === 'today') {
    renderTodayView(mainEl, nav);
  } else if (route.tab === 'roadmap') {
    renderRoadmapView(mainEl, nav, route.moduleId);
  } else if (route.tab === 'practice') {
    const state = getState();
    renderPracticeHub(mainEl, nav, state.mode === 'work' ? 'all' : 'all');
  } else if (route.tab === 'library') {
    renderLibraryView(mainEl, nav);
  }
}

// Inject bottom nav icons
document.querySelectorAll('.nav-icon[data-icon]').forEach((slot) => {
  slot.innerHTML = icon(slot.dataset.icon, 21);
});

// Wire bottom nav
document.querySelectorAll('.nav-item[data-tab]').forEach((btn) => {
  btn.addEventListener('click', () => {
    nav.goTab(btn.dataset.tab);
  });
});

// Wire header brand, mode pill, and theme button
document.getElementById('brand-btn')?.addEventListener('click', () => nav.goTab('today'));

modePillEl?.addEventListener('click', () => {
  const next = getState().mode === 'work' ? 'home' : 'work';
  nav.setMode(next);
});

themeBtnEl?.addEventListener('click', () => {
  const next = getState().theme === 'dark' ? 'light' : 'dark';
  updateState({ theme: next });
  applyTheme(next);
  showToast(next === 'dark' ? 'Włączono tryb wieczorny' : 'Włączono jasny motyw papierowy');
});

// Sync chrome automatically whenever state updates
subscribe(() => {
  syncChrome();
});

// Register offline PWA Service Worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // ignore on non-HTTPS local preview if restricted
    });
  });
}

// Initial render
render();
