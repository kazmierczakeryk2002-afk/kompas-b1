import { getState, updateState, subscribe, getActiveMistakes } from './engine/state.js';
import { getDueCount } from './engine/srs.js';
import { getModuleById } from './data/curriculum.js';
import { subscribeAudio, getAudioStatus } from './engine/audio.js';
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
let toastTimer = null;

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', theme === 'dark' ? '#000000' : '#E8E8EE');
  }
  const appleBar = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
  if (appleBar) {
    appleBar.setAttribute('content', theme === 'dark' ? 'black-translucent' : 'default');
  }
  if (themeIconSlot) {
    themeIconSlot.innerHTML = icon(theme === 'dark' ? 'sun' : 'moon', 18);
  }
  // Keep Settings theme segmented control in sync if currently mounted
  document.querySelectorAll('[data-set-theme]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.setTheme === theme);
  });
}

function syncAudioButtons(status = getAudioStatus()) {
  document.querySelectorAll('[data-speak-id]').forEach((btn) => {
    const isThis = Boolean(status.speaking && status.activeId && btn.dataset.speakId === status.activeId);
    btn.classList.toggle('is-speaking', isThis);
    const labelEl = btn.querySelector('[data-speak-label]');
    if (labelEl) {
      labelEl.textContent = isThis ? 'Stop' : btn.dataset.speakIdleLabel || 'Odsłuchaj';
    }
  });
}

function syncChrome() {
  const state = getState();
  applyTheme(state.theme || 'light');

  if (modeLabelEl) {
    modeLabelEl.textContent = state.mode === 'work' ? 'W pracy' : 'W domu';
  }

  const mod = getModuleById(state.activeModuleId);
  if (headerContextEl) {
    headerContextEl.textContent = `${mod.code}/12`;
  }

  document.querySelectorAll('.nav-item[data-tab]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === route.tab);
  });

  const due = getDueCount();
  const weakCount = getActiveMistakes(50).length;
  const totalReview = due + weakCount;
  if (srsBadgeEl) {
    if (totalReview > 0) {
      srsBadgeEl.textContent = totalReview > 9 ? '9+' : String(totalReview);
      srsBadgeEl.classList.remove('hidden');
    } else {
      srsBadgeEl.classList.add('hidden');
    }
  }
}

function showToast(msg) {
  if (!toastRootEl) return;
  if (toastTimer) clearTimeout(toastTimer);
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  toastRootEl.innerHTML = '';
  toastRootEl.appendChild(el);
  toastTimer = setTimeout(() => {
    if (el.parentNode === toastRootEl) {
      el.remove();
    }
    toastTimer = null;
  }, 2800);
}

let closeActiveModal = null;

function openModal(html, onMount) {
  if (!modalRootEl) return null;
  if (closeActiveModal) closeActiveModal();

  modalRootEl.classList.remove('hidden');
  modalRootEl.setAttribute('aria-hidden', 'false');
  modalRootEl.innerHTML = html;

  const onBackdropClick = (e) => {
    if (e.target === modalRootEl) close();
  };
  const onKeyDown = (e) => {
    if (e.key === 'Escape') close();
  };

  function close() {
    modalRootEl.removeEventListener('click', onBackdropClick);
    window.removeEventListener('keydown', onKeyDown);
    modalRootEl.classList.add('hidden');
    modalRootEl.setAttribute('aria-hidden', 'true');
    modalRootEl.innerHTML = '';
    if (closeActiveModal === close) closeActiveModal = null;
  }

  closeActiveModal = close;
  modalRootEl.addEventListener('click', onBackdropClick);
  window.addEventListener('keydown', onKeyDown);

  if (typeof onMount === 'function') {
    onMount(modalRootEl, close);
  }
  return close;
}

function openInstallGuide() {
  openModal(
    `
    <div class="modal-sheet stack-md" role="dialog" aria-modal="true" aria-labelledby="install-title">
      <div class="row-between" style="padding: 0 4px;">
        <h2 id="install-title" style="font-size: 1.08rem; font-weight: 600;">Dodaj na ekran iPhone'a</h2>
        <button id="modal-close-x" class="btn-plain" type="button">Gotowe</button>
      </div>
      <div class="group">
        <div class="list-row">
          <div class="row-main">
            <div class="row-title">1. Otwórz w Safari</div>
            <div class="row-sub">Wejdź na stronę Kompas B1 w systemowej przeglądarce Safari.</div>
          </div>
        </div>
        <div class="list-row">
          <div class="row-main">
            <div class="row-title">2. Kliknij Udostępnij</div>
            <div class="row-sub">Ikona kwadratu ze strzałką w górę na dolnym pasku Safari.</div>
          </div>
        </div>
        <div class="list-row">
          <div class="row-main">
            <div class="row-title">3. Dodaj do ekranu początkowego</div>
            <div class="row-sub">Aplikacja otworzy się na pełnym ekranie i zadziała bez internetu.</div>
          </div>
        </div>
        <div class="list-row">
          <div class="row-main">
            <div class="row-title">Masz już postępy w Safari?</div>
            <div class="row-sub">iOS trzyma dane Safari i ikony osobno. Wejdź w Baza → Opcje, kliknij „Kopiuj postępy do schowka” w Safari, a potem „Wklej postępy ze schowka” w ikonie.</div>
          </div>
        </div>
      </div>
      <button id="modal-close-btn" class="btn btn-full btn-primary" type="button">Zamknij</button>
    </div>
  `,
    (el, close) => {
      el.querySelector('#modal-close-x')?.addEventListener('click', close);
      el.querySelector('#modal-close-btn')?.addEventListener('click', close);
    }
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
    showToast(mode === 'work' ? 'Tryb: W pracy (cichy)' : 'Tryb: W domu (audio)');
    // Do NOT restart an active exercise session if user flips Work/Home in the top header!
    if (route.session) {
      syncChrome();
      const quietNote = mainEl.querySelector('[data-quiet-note]');
      if (quietNote) {
        quietNote.classList.toggle('hidden', mode !== 'work');
      }
      return;
    }
    render();
  },
  toast: showToast,
  openModal,
  openInstallGuide
};

function render() {
  syncChrome();
  window.scrollTo({ top: 0, behavior: 'instant' });

  if (route.session) {
    renderPracticeSession(mainEl, nav, route.session.type, route.session.params);
    syncAudioButtons();
    return;
  }

  if (route.tab === 'today') {
    renderTodayView(mainEl, nav);
  } else if (route.tab === 'roadmap') {
    renderRoadmapView(mainEl, nav, route.moduleId);
  } else if (route.tab === 'practice') {
    renderPracticeHub(mainEl, nav, 'all');
  } else if (route.tab === 'library') {
    renderLibraryView(mainEl, nav);
  }
  syncAudioButtons();
}

// Inject bottom nav icons
document.querySelectorAll('.nav-icon[data-icon]').forEach((slot) => {
  slot.innerHTML = icon(slot.dataset.icon, 22);
});

document.querySelectorAll('.nav-item[data-tab]').forEach((btn) => {
  btn.addEventListener('click', () => {
    nav.goTab(btn.dataset.tab);
  });
});

document.getElementById('brand-btn')?.addEventListener('click', () => nav.goTab('today'));

modePillEl?.addEventListener('click', () => {
  const next = getState().mode === 'work' ? 'home' : 'work';
  nav.setMode(next);
});

themeBtnEl?.addEventListener('click', () => {
  const next = getState().theme === 'dark' ? 'light' : 'dark';
  updateState({ theme: next });
  applyTheme(next);
});

subscribe(() => {
  syncChrome();
});

subscribeAudio((status) => {
  syncAudioButtons(status);
});

if ('serviceWorker' in navigator) {
  let reloadingForSwUpdate = false;
  const hadController = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloadingForSwUpdate) return;
    reloadingForSwUpdate = true;
    window.location.reload();
  });

  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js', { updateViaCache: 'none' })
      .then((reg) => {
        reg.update().catch(() => {});
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') {
            reg.update().catch(() => {});
          }
        });
      })
      .catch(() => {});
  });
}

render();
