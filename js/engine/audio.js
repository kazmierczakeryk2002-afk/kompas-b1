import { getState } from './state.js';

const NOVELTY_VOICE_RE =
  /albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley/i;

const PREFERRED_UK_RE = /^(daniel|serena|martha|arthur|kate|oliver|stephanie|google uk english)/i;
const PREFERRED_US_RE = /^(samantha|alex|nicky|aaron|ava|allison|google us english)/i;

let cachedVoices = [];
let activeUtterance = null; // Module-level ref prevents iOS WebKit / Chrome GC bug
let activeId = null;
let speakingState = false;
let watchdogTimer = null;
let cancelDelayTimer = null;
let audioCtx = null;

const audioListeners = new Set();

function notifyAudio() {
  audioListeners.forEach((fn) => {
    try {
      fn({ activeId, speaking: speakingState });
    } catch {
      // ignore listener errors
    }
  });
}

export function subscribeAudio(fn) {
  audioListeners.add(fn);
  return () => audioListeners.delete(fn);
}

export function getAudioStatus() {
  return { activeId, speaking: speakingState };
}

function refreshVoices() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  try {
    const list = window.speechSynthesis.getVoices() || [];
    if (list.length) cachedVoices = list;
    return cachedVoices;
  } catch {
    return cachedVoices;
  }
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  refreshVoices();
  try {
    window.speechSynthesis.onvoiceschanged = refreshVoices;
  } catch {
    // ignore
  }
}

export function isAudioSupported() {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  );
}

let silentAudioEl = null;
// 44-byte minimal silent WAV data URI — primes iOS media playback session on user tap
const SILENT_WAV_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

/**
 * Unlocks iOS Safari audio pipeline inside a user gesture by resuming/recreating AudioContext
 * and priming a tiny silent HTML5 Audio element (helps switch iOS into active playback).
 */
function unlockIOSAudioSession() {
  try {
    if (!silentAudioEl && typeof Audio !== 'undefined') {
      silentAudioEl = new Audio(SILENT_WAV_URI);
      silentAudioEl.setAttribute('playsinline', '');
      silentAudioEl.volume = 0.01;
    }
    if (silentAudioEl) {
      const p = silentAudioEl.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    }
  } catch {
    // non-fatal
  }

  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx || audioCtx.state === 'closed') {
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    const buf = audioCtx.createBuffer(1, 1, 22050);
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    src.connect(audioCtx.destination);
    src.start(0);
  } catch {
    // non-fatal
  }
}

function pickSafeVoice(accent) {
  const voices = refreshVoices();
  if (!voices.length) return null;

  const target = (accent || 'en-GB').toLowerCase();
  const normLang = (v) => (v.lang || '').toLowerCase().replace('_', '-');

  // Filter out novelty voices and prefer on-device localService voices for reliable iOS playback
  const safeAll = voices.filter((v) => v && v.name && !NOVELTY_VOICE_RE.test(v.name));
  const localExact = safeAll.filter((v) => v.localService !== false && normLang(v).startsWith(target));
  const anyExact = safeAll.filter((v) => normLang(v).startsWith(target));

  const preferredRe = target.startsWith('en-gb') ? PREFERRED_UK_RE : PREFERRED_US_RE;

  const pickFrom = (pool) => {
    if (!pool.length) return null;
    // Avoid picking undownloaded "Enhanced/Premium" entries on iOS when a standard local voice exists
    const standard = pool.filter((v) => !/enhanced|premium|siri/i.test(v.name));
    const prefStandard = standard.find((v) => preferredRe.test(v.name));
    if (prefStandard) return prefStandard;
    const prefAny = pool.find((v) => preferredRe.test(v.name));
    if (prefAny) return prefAny;
    return standard[0] || pool[0];
  };

  const chosen = pickFrom(localExact) || pickFrom(anyExact);
  if (chosen) return chosen;

  const localAnyEn = safeAll.filter((v) => v.localService !== false && normLang(v).startsWith('en'));
  return pickFrom(localAnyEn) || null;
}

function clearTimers() {
  if (watchdogTimer) {
    clearTimeout(watchdogTimer);
    watchdogTimer = null;
  }
  if (cancelDelayTimer) {
    clearTimeout(cancelDelayTimer);
    cancelDelayTimer = null;
  }
}

/**
 * Stops active speech ONLY if speechSynthesis is actually speaking or pending.
 * Never calls cancel() unnecessarily (avoids the iOS Safari stuck-engine bug!).
 */
export function stopSpeaking() {
  clearTimers();
  activeUtterance = null;
  const wasActive = speakingState || activeId !== null;
  activeId = null;
  speakingState = false;

  if (isAudioSupported()) {
    try {
      const synth = window.speechSynthesis;
      if (synth.speaking || synth.pending) {
        synth.cancel();
      }
    } catch {
      // ignore
    }
  }

  if (wasActive) notifyAudio();
}

export function speakText(text, options = {}) {
  const cleanText = String(text || '').trim();
  if (!cleanText) return false;

  if (!isAudioSupported()) {
    if (options.onError) options.onError('Ta przeglądarka nie obsługuje syntezatora mowy.');
    return false;
  }

  const synth = window.speechSynthesis;
  const reqId = options.id || null;

  // Toggle behavior: tapping the same currently-speaking button stops it cleanly
  if (reqId && activeId === reqId && (speakingState || synth.speaking)) {
    stopSpeaking();
    return false;
  }

  unlockIOSAudioSession();
  clearTimers();

  const state = getState();
  const accent = options.accent || state.voiceAccent || 'en-GB';
  const rate = Math.max(0.5, Math.min(1.5, Number(options.rate ?? state.voiceRate ?? 0.9)));

  const startUtterance = (forceDefaultVoice) => {
    try {
      if (synth.paused) {
        synth.resume();
      }
    } catch {
      // ignore
    }

    const utter = new SpeechSynthesisUtterance(cleanText);
    utter.lang = accent;
    utter.rate = rate;
    utter.pitch = 1.0;
    utter.volume = 1.0;

    let usedVoice = null;
    if (!forceDefaultVoice) {
      usedVoice = pickSafeVoice(accent);
      if (usedVoice) {
        utter.voice = usedVoice;
      }
    }

    let started = false;
    let settled = false;

    activeUtterance = utter;
    activeId = reqId;
    speakingState = true;
    notifyAudio();

    const finish = (cb) => {
      if (settled) return;
      settled = true;
      clearTimers();
      if (activeUtterance === utter) {
        activeUtterance = null;
        activeId = null;
        speakingState = false;
        notifyAudio();
      }
      if (cb) cb();
    };

    utter.onstart = () => {
      started = true;
      clearTimers();
      if (options.onStart) options.onStart();
    };

    utter.onend = () => {
      finish(options.onEnd);
    };

    utter.onerror = (ev) => {
      const errCode = ev?.error || '';
      // Ignore intentional cancel/interrupted events
      if (errCode === 'canceled' || errCode === 'interrupted') {
        finish();
        return;
      }
      // If a specific voice failed, retry once with pure utter.lang (no voice object)
      if (!forceDefaultVoice && usedVoice && !started) {
        clearTimers();
        startUtterance(true);
        return;
      }
      finish(() => {
        if (options.onError) {
          options.onError('Nie udało się odtworzyć głosu. Sprawdź wyciszenie i głośność telefonu.');
        }
      });
    };

    try {
      synth.speak(utter);
      // iOS Safari resume kick in case queue was paused
      if (synth.paused) synth.resume();
    } catch {
      finish(() => {
        if (options.onError) options.onError('Błąd syntezatora mowy.');
      });
      return false;
    }

    // Watchdog: if iOS Safari silently refuses a specific voice, auto-retry with default voice
    watchdogTimer = setTimeout(() => {
      if (settled || started || activeUtterance !== utter) return;
      if (synth.speaking) {
        // Some browsers speak without firing onstart promptly — keep going
        started = true;
        return;
      }
      if (!forceDefaultVoice && usedVoice) {
        try {
          if (synth.speaking || synth.pending) synth.cancel();
        } catch {
          // ignore
        }
        startUtterance(true);
      } else {
        finish(() => {
          if (options.onError) {
            options.onError('Brak dźwięku — sprawdź przełącznik wyciszenia z boku iPhone’a i głośność.');
          }
        });
      }
    }, forceDefaultVoice ? 1400 : 950);

    return true;
  };

  // Critical iOS fix: NEVER call cancel() when idle! Only cancel if actively speaking/pending.
  const isBusy = Boolean(synth.speaking || synth.pending);
  if (isBusy) {
    try {
      synth.cancel();
      if (synth.paused) synth.resume();
    } catch {
      // ignore
    }
    activeId = reqId;
    speakingState = true;
    notifyAudio();
    cancelDelayTimer = setTimeout(() => {
      startUtterance(false);
    }, 65);
    return true;
  }

  return startUtterance(false);
}
