// Egzaminator AI (Google Gemini API — BYOK: klucz przechowywany WYŁĄCZNIE lokalnie na urządzeniu)
// Nigdy nie trafia do state.json ani kopii zapasowych w schowku.

const GEMINI_KEY_STORAGE = 'kompas_b1_gemini_key_v1';
const GEMINI_MODELS = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash'];

export function getGeminiApiKey() {
  try {
    return String(localStorage.getItem(GEMINI_KEY_STORAGE) || '').trim();
  } catch {
    return '';
  }
}

export function hasGeminiApiKey() {
  return getGeminiApiKey().length >= 10;
}

export function setGeminiApiKey(rawKey) {
  const cleaned = String(rawKey || '').trim();
  try {
    if (!cleaned) {
      localStorage.removeItem(GEMINI_KEY_STORAGE);
    } else {
      localStorage.setItem(GEMINI_KEY_STORAGE, cleaned);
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
  const k = String(key || '').trim();
  if (k.length < 10) return '';
  return `${k.slice(0, 6)}••••${k.slice(-4)}`;
}

function mapGeminiError(status, apiMsg = '') {
  const lower = String(apiMsg || '').toLowerCase();
  if (status === 400 && (lower.includes('api key') || lower.includes('invalid'))) {
    return 'Nieprawidłowy klucz API Gemini — sprawdź, czy skopiowałeś cały ciąg bez spacji.';
  }
  if (status === 401 || status === 403) {
    return 'Klucz API został odrzucony (brak uprawnień lub wygasły klucz). Wygeneruj nowy w Google AI Studio.';
  }
  if (status === 429) {
    return 'Przekroczono chwilowy limit darmowego planu Gemini — spróbuj ponownie za minutę.';
  }
  if (status === 404) {
    return 'Model Gemini jest chwilowo niedostępny — próbuję modelu zapasowego.';
  }
  if (status === 0) {
    return 'Brak połączenia z serwerem Google Gemini (sprawdź internet).';
  }
  return apiMsg ? `Błąd Gemini (${status}): ${apiMsg.slice(0, 120)}` : `Błąd połączenia z Gemini (kod ${status}).`;
}

async function callGeminiJson(apiKey, payload, timeoutMs = 18000) {
  let lastError = 'Nie udało się połączyć z Gemini.';
  let lastStatus = 0;

  for (const model of GEMINI_MODELS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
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
      if (!res.ok) {
        lastStatus = res.status;
        const apiMsg = data?.error?.message || '';
        lastError = mapGeminiError(res.status, apiMsg);
        // Try fallback model ONLY on 404 (model unavailable) or 429/503 (quota/overload)
        if (res.status === 404 || res.status === 429 || res.status === 503) {
          continue;
        }
        return { ok: false, status: res.status, error: lastError };
      }

      const rawText =
        data?.candidates?.[0]?.content?.parts
          ?.map((p) => p?.text || '')
          .join('')
          .trim() || '';

      if (!rawText) {
        lastError = 'Gemini zwrócił pustą odpowiedź — spróbuj ponownie.';
        continue;
      }

      const cleanedJson = rawText
        .replace(/^```json\s*/i, '')
        .replace(/^```\s*/i, '')
        .replace(/```$/i, '')
        .trim();

      const parsed = JSON.parse(cleanedJson);
      return { ok: true, model, data: parsed };
    } catch (err) {
      clearTimeout(timer);
      if (err?.name === 'AbortError') {
        lastStatus = 0;
        lastError = 'Przekroczono czas odpowiedzi Gemini — spróbuj ponownie.';
      } else {
        lastStatus = 0;
        lastError = mapGeminiError(0);
      }
      // Network abort / offline -> don't stall waiting through 3 models
      break;
    }
  }

  return { ok: false, status: lastStatus, error: lastError };
}

/**
 * Verifies a user-provided Gemini API key with a minimal request.
 */
export async function testGeminiConnection(apiKey = getGeminiApiKey()) {
  const cleaned = String(apiKey || '').trim();
  if (cleaned.length < 10) {
    return { ok: false, error: 'Wklej pełny klucz API z Google AI Studio.' };
  }

  const payload = {
    contents: [{ role: 'user', parts: [{ text: 'Return {"ok": true} as JSON.' }] }],
    generationConfig: {
      temperature: 0,
      maxOutputTokens: 32,
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          ok: { type: 'BOOLEAN' }
        },
        required: ['ok']
      }
    }
  };

  const res = await callGeminiJson(cleaned, payload, 12000);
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
    'In improvedVersion, rewrite the student’s OWN story/message into clean, natural B1 English preserving their exact ideas (do not invent a different story).'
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
      temperature: 0.2,
      maxOutputTokens: 2048,
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          verdictTitle: { type: 'STRING' },
          summaryPl: { type: 'STRING' },
          content: { type: 'INTEGER' },
          communicative: { type: 'INTEGER' },
          organisation: { type: 'INTEGER' },
          language: { type: 'INTEGER' },
          strengths: {
            type: 'ARRAY',
            items: { type: 'STRING' }
          },
          corrections: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                bad: { type: 'STRING' },
                good: { type: 'STRING' },
                whyPl: { type: 'STRING' }
              },
              required: ['bad', 'good', 'whyPl']
            }
          },
          improvedVersion: { type: 'STRING' }
        },
        required: [
          'verdictTitle',
          'summaryPl',
          'content',
          'communicative',
          'organisation',
          'language',
          'strengths',
          'corrections',
          'improvedVersion'
        ]
      }
    }
  };

  const res = await callGeminiJson(apiKey, payload, 20000);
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
