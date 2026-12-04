// Egzaminator AI (Google Gemini API — BYOK: klucz przechowywany WYŁĄCZNIE lokalnie na urządzeniu)
// Nigdy nie trafia do state.json ani kopii zapasowych w schowku.

const GEMINI_KEY_STORAGE = 'kompas_b1_gemini_key_v1';
const GEMINI_MODEL_STORAGE = 'kompas_b1_gemini_model_v1';

// Priorytet: najszybsze darmowe modele Flash-Lite (p50 ~1.1s, minimalne opóźnienie na telefonie),
// dopiero potem pełne modele Flash (które domyślnie myślą po 13-30s).
const DEFAULT_FALLBACK_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-flash-lite-latest',
  'gemini-3.1-flash-lite',
  'gemini-2.5-flash-lite',
  'gemini-3.6-flash',
  'gemini-flash-latest',
  'gemini-3.8-flash'
];

const EXCLUDED_MODEL_RE =
  /(embed|imagen|veo|tts|audio|live|aqa|vision|image|robotics|computer-use|transcribe|omni|deep-research|customtools|cyber|banana|learnlm|bison|gecko|^gemma)/i;

const PAID_OR_PRO_RE = /(argon|carbon|neon|-pro\b)/i;

function sanitizeApiKey(raw) {
  return String(raw || '').replace(/[\s\u200B-\u200D\uFEFF]/g, '');
}

export function getGeminiApiKey() {
  try {
    return sanitizeApiKey(localStorage.getItem(GEMINI_KEY_STORAGE) || '');
  } catch {
    return '';
  }
}

export function hasGeminiApiKey() {
  return getGeminiApiKey().length >= 10;
}

export function getGeminiModelName() {
  try {
    return String(localStorage.getItem(GEMINI_MODEL_STORAGE) || '').trim();
  } catch {
    return '';
  }
}

export function setGeminiModelName(modelName) {
  const cleaned = String(modelName || '').trim().replace(/^models\//i, '');
  try {
    if (!cleaned) {
      localStorage.removeItem(GEMINI_MODEL_STORAGE);
    } else {
      localStorage.setItem(GEMINI_MODEL_STORAGE, cleaned);
    }
  } catch {
    // Ignore storage quota / private mode failures
  }
  return cleaned;
}

export function setGeminiApiKey(rawKey, preferredModel = null) {
  const prev = getGeminiApiKey();
  const cleaned = sanitizeApiKey(rawKey);
  try {
    if (!cleaned) {
      localStorage.removeItem(GEMINI_KEY_STORAGE);
      localStorage.removeItem(GEMINI_MODEL_STORAGE);
    } else {
      localStorage.setItem(GEMINI_KEY_STORAGE, cleaned);
      if (preferredModel) {
        setGeminiModelName(preferredModel);
      } else if (prev !== cleaned) {
        localStorage.removeItem(GEMINI_MODEL_STORAGE);
      }
    }
  } catch {
    // Ignore storage quota / private mode failures
  }
  return cleaned;
}

export function clearGeminiApiKey() {
  setGeminiApiKey('');
}

export function maskGeminiKey(key = getGeminiApiKey()) {
  const k = sanitizeApiKey(key);
  if (k.length < 10) return '';
  return `${k.slice(0, 6)}••••${k.slice(-4)}`;
}

function isAuthStatus(status, apiMsg = '') {
  if (status === 401 || status === 403) return true;
  if (status === 400) {
    const lower = String(apiMsg || '').toLowerCase();
    return (
      lower.includes('api key') ||
      lower.includes('api_key') ||
      lower.includes('invalid key') ||
      lower.includes('permission')
    );
  }
  return false;
}

function mapGeminiError(status, apiMsg = '') {
  const lower = String(apiMsg || '').toLowerCase();
  if (status === 400 && (lower.includes('api key') || lower.includes('api_key') || lower.includes('invalid'))) {
    return 'Nieprawidłowy klucz API Gemini — sprawdź, czy skopiowałeś cały ciąg bez spacji.';
  }
  if (status === 401 || status === 403) {
    return 'Klucz API został odrzucony (brak uprawnień lub ograniczony projekt). Sprawdź klucz w Google AI Studio.';
  }
  if (status === 429) {
    return 'Przekroczono chwilowy limit darmowego planu Gemini — spróbuj ponownie za minutę.';
  }
  if (status === 404) {
    return apiMsg
      ? `Żaden z wykrytych modeli Gemini nie odpowiedział (404): ${apiMsg.slice(0, 120)}`
      : 'Nie znaleziono aktywnego modelu Gemini dla tego klucza. Wygeneruj nowy klucz w Google AI Studio.';
  }
  if (status === 503) {
    return 'Serwery Google Gemini są chwilowo przeciążone — spróbuj ponownie za chwilę.';
  }
  if (status === 0) {
    return 'Brak połączenia z serwerem Google Gemini (sprawdź internet).';
  }
  return apiMsg ? `Błąd Gemini (${status}): ${apiMsg.slice(0, 120)}` : `Błąd połączenia z Gemini (kod ${status}).`;
}

function isLiteModel(modelId) {
  return /lite/i.test(String(modelId || ''));
}

function scoreModelCandidate(rawId) {
  const id = String(rawId || '')
    .trim()
    .replace(/^models\//i, '');
  if (!id || !/^gemini-/i.test(id) || EXCLUDED_MODEL_RE.test(id)) return -1;

  const lower = id.toLowerCase();

  // Rolling aliases
  if (lower === 'gemini-flash-lite-latest') return 660;
  if (lower === 'gemini-flash-latest') return 435;

  // Paid-only / Pro models go at the very end so free-tier keys never hit 429 first
  if (PAID_OR_PRO_RE.test(lower)) return 30;

  const verMatch = lower.match(/^gemini-(\d+)(?:\.(\d+))?/);
  const major = verMatch ? Number(verMatch[1]) : 0;
  const minor = verMatch && verMatch[2] ? Number(verMatch[2]) : 0;

  const isFlash = lower.includes('flash');
  const isLite = lower.includes('lite');
  const isPreviewOrExp = /(preview|exp)/i.test(lower);
  const isDatedOrNumbered = /(-\d{3,}|-\d{2}-\d{2})/.test(lower);

  // Interactive mobile grading prioritizes ultra-fast Flash-Lite (~1.1s p50) over
  // heavier thinking Flash models (which can take 13-40s TTFB on Free Tier).
  if (major >= 3 && isFlash && isLite) {
    let score = 500 + major * 50 + minor * 5;
    if (isPreviewOrExp) score -= 15;
    if (isDatedOrNumbered) score -= 3;
    return score;
  }

  // Gemini 2.5 Flash-Lite remains active & fast (~1s)
  if (lower === 'gemini-2.5-flash-lite') return 520;
  if (lower.startsWith('gemini-2.5-flash-lite')) return 510;

  // Full Flash 3.x+ models (strong backup with LOW thinking level)
  if (major >= 3 && isFlash && !isLite) {
    let score = 250 + major * 50 + minor * 5;
    // Prefer 3.6 Flash slightly ahead of 3.8 Flash while 3.8 has high TTFB spikes
    if (lower === 'gemini-3.6-flash') score += 15;
    if (isPreviewOrExp) score -= 15;
    if (isDatedOrNumbered) score -= 3;
    return score;
  }

  // Older 2.x non-lite Flash models (deprecated for new keys)
  if (major === 2 && isFlash) return 120;

  if (isFlash) return 180;
  return 80;
}

/**
 * Filters and ranks raw Gemini model IDs so the fastest free-tier Flash-Lite
 * models are always tried first, followed by Flash models, skipping media/embedding.
 */
export function rankGeminiModels(rawModelIds = []) {
  const seen = new Set();
  const scored = [];
  for (const raw of rawModelIds) {
    const id = String(raw || '')
      .trim()
      .replace(/^models\//i, '');
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const score = scoreModelCandidate(id);
    if (score >= 0) scored.push({ id, score });
  }
  scored.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
  return scored.map((item) => item.id);
}

/**
 * Queries Google's ListModels endpoint with the user's own API key to dynamically
 * discover the exact text models enabled for their project.
 */
export async function discoverAvailableModels(apiKey, { timeoutMs = 8000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=100', {
      method: 'GET',
      headers: {
        'x-goog-api-key': apiKey
      },
      signal: controller.signal
    });
    clearTimeout(timer);

    const data = await res.json().catch(() => null);
    if (!res.ok) {
      const apiMsg = data?.error?.message || '';
      return {
        ok: false,
        status: res.status,
        authError: isAuthStatus(res.status, apiMsg),
        error: mapGeminiError(res.status, apiMsg),
        models: []
      };
    }

    const rawModels = Array.isArray(data?.models) ? data.models : [];
    const callableIds = rawModels
      .filter((m) => {
        if (!m?.name) return false;
        if (!Array.isArray(m.supportedGenerationMethods)) return true;
        return m.supportedGenerationMethods.includes('generateContent');
      })
      .map((m) => m.name);

    return {
      ok: true,
      status: res.status,
      authError: false,
      models: rankGeminiModels(callableIds)
    };
  } catch (err) {
    clearTimeout(timer);
    return {
      ok: false,
      status: 0,
      authError: false,
      error:
        err?.name === 'AbortError'
          ? 'Przekroczono czas sprawdzania listy modeli Gemini.'
          : mapGeminiError(0),
      models: []
    };
  }
}

function buildPayloadForModel(model, basePayload, { stripThinking = false } = {}) {
  const lower = String(model || '').toLowerCase();
  const needsLowThinking =
    !stripThinking &&
    !lower.includes('lite') &&
    (/^gemini-[3-9].*flash/i.test(lower) || lower === 'gemini-flash-latest');
  if (!needsLowThinking) return basePayload;

  return {
    ...basePayload,
    generationConfig: {
      ...(basePayload.generationConfig || {}),
      thinkingConfig: { thinkingLevel: 'LOW' }
    }
  };
}

function extractAnswerText(data) {
  const parts = data?.candidates?.[0]?.content?.parts || [];
  // On thinking-enabled Gemini 3.x / 2.5 models, skip internal thought parts
  const answerParts = parts.filter((p) => p && !p.thought && typeof p.text === 'string');
  const chosen = answerParts.length ? answerParts : parts;
  return chosen
    .map((p) => (typeof p?.text === 'string' ? p.text : ''))
    .join('')
    .trim();
}

function extractJsonObject(rawText) {
  const cleaned = String(rawText || '')
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  try {
    const parsed = JSON.parse(cleaned);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed;
  } catch {
    // Fallback: extract outermost JSON object if model wrapped it in prose
  }

  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start !== -1 && end > start) {
    const parsed = JSON.parse(cleaned.slice(start, end + 1));
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed;
  }

  throw new Error('invalid-json');
}

function mergeUniqueModels(...lists) {
  const out = [];
  const seen = new Set();
  for (const list of lists) {
    for (const item of list || []) {
      const id = String(item || '')
        .trim()
        .replace(/^models\//i, '');
      if (id && !seen.has(id)) {
        seen.add(id);
        out.push(id);
      }
    }
  }
  return out;
}

async function fetchGenerateContent(apiKey, model, payload, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    clearTimeout(timer);
    const data = await res.json().catch(() => null);
    return { res, data, err: null };
  } catch (err) {
    clearTimeout(timer);
    return { res: null, data: null, err };
  }
}

async function callGemini(
  apiKey,
  basePayload,
  { expectJson = true, liteTimeoutMs = 18000, fullTimeoutMs = 28000, forceDiscover = false, onStatus = null } = {}
) {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return { ok: false, status: 0, error: mapGeminiError(0) };
  }

  const notify = (msg) => {
    if (typeof onStatus === 'function') {
      try {
        onStatus(msg);
      } catch {
        // Ignore UI callback issues
      }
    }
  };

  const cachedModel = getGeminiModelName();
  let discoveredAlready = false;
  let candidates = [];
  const trace = [];

  if (forceDiscover) {
    notify('Szukam szybkich modeli Gemini...');
    const disc = await discoverAvailableModels(apiKey, { timeoutMs: 8000 });
    discoveredAlready = true;
    if (disc.authError) {
      return { ok: false, status: disc.status, error: disc.error };
    }
    if (!disc.ok) {
      trace.push(`lista: ${disc.status || 'timeout'}`);
    }
    candidates = mergeUniqueModels(disc.models, DEFAULT_FALLBACK_MODELS);
  } else {
    candidates = mergeUniqueModels(cachedModel ? [cachedModel] : [], DEFAULT_FALLBACK_MODELS);
  }

  const tried = new Set();
  let attempts = 0;
  const maxAttempts = 5;
  let lastError = 'Nie udało się połączyć z Gemini.';
  let lastStatus = 0;

  while (attempts < maxAttempts) {
    let model = candidates.find((m) => !tried.has(m));

    if (!model && !discoveredAlready) {
      const disc = await discoverAvailableModels(apiKey, { timeoutMs: 8000 });
      discoveredAlready = true;
      if (disc.authError) {
        return { ok: false, status: disc.status, error: disc.error };
      }
      candidates = mergeUniqueModels(candidates, disc.models);
      model = candidates.find((m) => !tried.has(m));
    }

    if (!model) break;

    tried.add(model);
    attempts += 1;
    notify(`Łączę z ${model}...`);

    const timeoutMs = isLiteModel(model) ? liteTimeoutMs : fullTimeoutMs;
    let payload = buildPayloadForModel(model, basePayload);
    let { res, data, err } = await fetchGenerateContent(apiKey, model, payload, timeoutMs);

    // If a model rejected thinkingConfig with HTTP 400, immediately retry once without it
    if (res && !res.ok && res.status === 400 && payload !== basePayload) {
      const msgLower = String(data?.error?.message || '').toLowerCase();
      if (msgLower.includes('thinking')) {
        payload = buildPayloadForModel(model, basePayload, { stripThinking: true });
        ({ res, data, err } = await fetchGenerateContent(apiKey, model, payload, timeoutMs));
      }
    }

    if (err) {
      if (err?.name === 'AbortError') {
        lastStatus = 0;
        trace.push(`${model}: timeout`);
        lastError = 'Przekroczono czas odpowiedzi Gemini — spróbuj ponownie.';
        continue;
      }
      lastStatus = 0;
      trace.push(`${model}: sieć`);
      lastError = mapGeminiError(0);
      break;
    }

    if (!res.ok) {
      lastStatus = res.status;
      const apiMsg = data?.error?.message || '';
      trace.push(`${model}: ${res.status}`);
      lastError = mapGeminiError(res.status, apiMsg);

      if (isAuthStatus(res.status, apiMsg)) {
        return { ok: false, status: res.status, error: lastError };
      }

      // If cached model disappeared (404), drop it and refresh from ListModels
      if (res.status === 404 && model === cachedModel && apiKey === getGeminiApiKey()) {
        setGeminiModelName('');
      }

      if ((res.status === 404 || res.status === 429 || res.status === 503) && !discoveredAlready) {
        const disc = await discoverAvailableModels(apiKey, { timeoutMs: 8000 });
        discoveredAlready = true;
        if (disc.authError) {
          return { ok: false, status: disc.status, error: disc.error };
        }
        candidates = mergeUniqueModels(disc.models, candidates);
      }

      if (res.status === 404 || res.status === 429 || res.status === 503 || res.status === 400) {
        continue;
      }
      return { ok: false, status: res.status, error: lastError };
    }

    const rawText = extractAnswerText(data);
    if (!rawText) {
      trace.push(`${model}: pusty`);
      lastError = 'Gemini zwrócił pustą odpowiedź — spróbuj ponownie.';
      continue;
    }

    if (expectJson) {
      try {
        const parsed = extractJsonObject(rawText);
        if (apiKey === getGeminiApiKey()) setGeminiModelName(model);
        return { ok: true, model, data: parsed };
      } catch {
        trace.push(`${model}: json`);
        lastError = 'Gemini zwrócił niepełną odpowiedź JSON — spróbuj ponownie.';
        continue;
      }
    }

    if (apiKey === getGeminiApiKey()) setGeminiModelName(model);
    return { ok: true, model, text: rawText };
  }

  const traceNote = trace.length ? ` (${trace.slice(0, 4).join(', ')})` : '';
  return { ok: false, status: lastStatus, error: `${lastError}${traceNote}` };
}

/**
 * Verifies a user-provided Gemini API key by discovering live models enabled for
 * that key and testing the fastest free-tier Flash-Lite model first (~1-2s).
 */
export async function testGeminiConnection(apiKey = getGeminiApiKey(), { onStatus = null } = {}) {
  const cleaned = sanitizeApiKey(apiKey);
  if (cleaned.length < 10) {
    return { ok: false, error: 'Wklej pełny klucz API z Google AI Studio.' };
  }

  const payload = {
    contents: [{ role: 'user', parts: [{ text: 'Reply with OK.' }] }]
  };

  const res = await callGemini(cleaned, payload, {
    expectJson: false,
    liteTimeoutMs: 10000,
    fullTimeoutMs: 15000,
    forceDiscover: true,
    onStatus
  });
  if (!res.ok) return { ok: false, error: res.error };
  return { ok: true, model: res.model };
}

/**
 * Evaluates a user's B1 writing task using Gemini acting as an honest, encouraging
 * Cambridge B1 Preliminary (PET) examiner.
 */
export async function evaluateWritingWithGemini(mod, rawText, { accent = 'en-GB' } = {}) {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    return { ok: false, error: 'Brak klucza API Gemini.' };
  }

  const text = String(rawText || '').trim();
  const target = mod.b1Task?.wordTarget || { min: 50, max: 100 };
  const wordCount = text ? text.split(/\s+/).filter(Boolean).length : 0;
  const variety = accent === 'en-US' ? 'American English (en-US)' : 'British English (en-GB)';

  const systemPrompt = [
    'You are an honest, supportive, realistic Cambridge B1 Preliminary (PET) English examiner teaching a Polish learner (A2+ moving to B1).',
    'Evaluate the student text realistically — do NOT flatter broken English and do NOT pass nonsense, wrong-meaning phrases (e.g. "hanging up" instead of "hanging out/calling", "I was scary" instead of "I was scared"), missing subjects, or tense collapse in a past story.',
    'At the same time, grade fairly for level B1 (NOT C1): a natural, clear B1 text with only 1-2 minor slips that fully answers the prompt should comfortably score 75-90 and PASS.',
    'Scoring rubric (4 dimensions, each integer 0-25, total 0-100):',
    '- content (0-25): Did the student answer all parts of the task and stay on topic + near the target word range?',
    '- communicative (0-25): Is the meaning clear, natural, and in the right tone for B1?',
    '- organisation (0-25): Logical flow, sentences, connectors, paragraphs/email structure.',
    '- language (0-25): Grammar accuracy, verb tenses matching the task, vocabulary meaning, spelling. Penalise wrong word meanings, tense jumps, Polish calques, and missing subjects.',
    'Pass threshold: total >= 70 AND language >= 14 AND content >= 15. If text is Polish, gibberish, or heavily broken in meaning/tenses, score below 70 and explain clearly what to fix.',
    `Preferred English variety for corrections: ${variety} (accept both UK and US spelling unless inconsistent).`,
    'Write verdictTitle, summaryPl, strengths, and whyPl in natural, concise, encouraging Polish. Keep bad, good, and improvedVersion in natural B1 English.',
    'In improvedVersion, rewrite the student’s OWN story/message into clean, natural B1 English preserving their exact ideas (do not invent a different story).',
    '',
    'Respond ONLY with a valid JSON object matching this exact structure (no markdown fences, no extra text):',
    '{',
    '  "verdictTitle": "Short Polish headline",',
    '  "summaryPl": "2-3 concise honest sentences in Polish",',
    '  "content": 0,',
    '  "communicative": 0,',
    '  "organisation": 0,',
    '  "language": 0,',
    '  "strengths": ["Short strength in Polish"],',
    '  "corrections": [',
    '    { "bad": "exact wrong phrase from student text", "good": "natural B1 English correction", "whyPl": "clear short reason in Polish" }',
    '  ],',
    '  "improvedVersion": "Clean B1 rewrite of student text"',
    '}'
  ].join('\n');

  const userPrompt = [
    `MODULE: ${mod.code} — ${mod.title}`,
    `TASK TITLE: ${mod.b1Task.title}`,
    `TASK INSTRUCTIONS:\n${mod.b1Task.instructions}`,
    `TARGET WORD COUNT: ${target.min}-${target.max} words (student wrote ${wordCount} words)`,
    `MODULE CHECKLIST:\n- ${mod.b1Task.checklist.join('\n- ')}`,
    '',
    `STUDENT TEXT:\n"""\n${text}\n"""`
  ].join('\n');

  const payload = {
    systemInstruction: {
      parts: [{ text: systemPrompt }]
    },
    contents: [
      {
        role: 'user',
        parts: [{ text: userPrompt }]
      }
    ],
    generationConfig: {
      responseMimeType: 'application/json'
    }
  };

  const res = await callGemini(apiKey, payload, {
    expectJson: true,
    liteTimeoutMs: 22000,
    fullTimeoutMs: 32000,
    forceDiscover: false
  });
  if (!res.ok) return res;

  const d = res.data || {};
  const clamp25 = (n) => Math.max(0, Math.min(25, Math.round(Number(n) || 0)));
  const content = clamp25(d.content);
  const communicative = clamp25(d.communicative);
  const organisation = clamp25(d.organisation);
  const language = clamp25(d.language);
  const totalScore = content + communicative + organisation + language;
  const passed = totalScore >= 70 && language >= 14 && content >= 15;

  const corrections = Array.isArray(d.corrections)
    ? d.corrections
        .filter((c) => c && (c.bad || c.whyPl))
        .slice(0, 8)
        .map((c) => ({
          source: 'ai',
          bad: String(c.bad || '').trim(),
          suggestion: String(c.good || '').trim(),
          message: String(c.whyPl || '').trim()
        }))
    : [];

  const strengths = Array.isArray(d.strengths)
    ? d.strengths.map((s) => String(s || '').trim()).filter(Boolean).slice(0, 4)
    : [];

  return {
    ok: true,
    model: res.model,
    evaluation: {
      score: totalScore,
      passThreshold: 70,
      passed,
      wordCount,
      sentenceCount: text.split(/[.!?]+|\n+/).map((s) => s.trim()).filter((s) => s.length >= 3).length || 1,
      wordStatus: wordCount < target.min ? 'short' : wordCount > target.max + 35 ? 'long' : 'ok',
      usedAiExaminer: true,
      aiModel: res.model,
      usedOnlineChecker: false,
      levelBadge:
        String(d.verdictTitle || '').trim() ||
        (passed ? 'Zaliczone przez Egzaminatora AI!' : 'Do poprawy — sprawdź uwagi egzaminatora'),
      summaryPl: String(d.summaryPl || '').trim(),
      improvedVersion: String(d.improvedVersion || '').trim(),
      rubric: {
        content: { label: 'Treść zadania', score: content, max: 25 },
        communicative: { label: 'Komunikacja B1', score: communicative, max: 25 },
        organisation: { label: 'Organizacja', score: organisation, max: 25 },
        language: { label: 'Język i sens', score: language, max: 25 }
      },
      strengths,
      issues: corrections
    }
  };
}
