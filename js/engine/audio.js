import { getState } from './state.js';

let cachedVoices = [];

function refreshVoices() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  cachedVoices = window.speechSynthesis.getVoices() || [];
  return cachedVoices;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  refreshVoices();
  window.speechSynthesis.onvoiceschanged = refreshVoices;
}

export function isAudioSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

function pickVoice(accent) {
  const voices = cachedVoices.length ? cachedVoices : refreshVoices();
  if (!voices.length) return null;

  const target = (accent || 'en-GB').toLowerCase();
  const short = target.split('-')[0];

  // Prefer natural/enhanced/Siri/Google/Daniel/Samantha voices for crisp iOS & Chrome speech
  const exact = voices.filter((v) => v.lang && v.lang.toLowerCase().replace('_', '-').startsWith(target));
  const preferredExact = exact.find((v) => /daniel|samantha|serena|kate|martha|karen|google|enhanced|premium/i.test(v.name));
  if (preferredExact) return preferredExact;
  if (exact.length) return exact[0];

  const anyEn = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith(short));
  return anyEn[0] || null;
}

export function stopSpeaking() {
  if (!isAudioSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}

export function speakText(text, options = {}) {
  if (!isAudioSupported()) {
    if (options.onError) options.onError('Twoja przeglądarka nie obsługuje syntezatora mowy.');
    return false;
  }

  const state = getState();
  const accent = options.accent || state.voiceAccent || 'en-GB';
  const rate = options.rate ?? state.voiceRate ?? 0.9;

  stopSpeaking();

  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = accent;
  utter.rate = rate;
  utter.pitch = 1.0;

  const voice = pickVoice(accent);
  if (voice) {
    utter.voice = voice;
  }

  utter.onstart = () => {
    if (options.onStart) options.onStart();
  };
  utter.onend = () => {
    if (options.onEnd) options.onEnd();
  };
  utter.onerror = (e) => {
    if (options.onError) options.onError(e);
  };

  try {
    window.speechSynthesis.speak(utter);
    return true;
  } catch (err) {
    if (options.onError) options.onError(err);
    return false;
  }
}
