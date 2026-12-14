// Silnik aktywnego wpisywania dla fiszek zdaniowych SRS:
// 1. Progresywny miks sterowany przez SRS (reps = 0: odwracanie/luka, reps = 1: luka, reps >= 2: całe zdanie)
// 2. Cloze (luki na kluczowe struktury z card.chunk — 72/72 kart, tolerancja skrótów/apostrofów)
// 3. Porównanie pełnego zdania słowo po słowie (LCS diff bez karania za poprawne synonimy)

const CONTRACTION_EXPANSIONS = [
  [/\bi'm\b/g, 'i am'],
  [/\byou're\b/g, 'you are'],
  [/\bwe're\b/g, 'we are'],
  [/\bthey're\b/g, 'they are'],
  [/\bhe's\b/g, 'he is'],
  [/\bshe's\b/g, 'she is'],
  [/\bit's\b/g, 'it is'],
  [/\bthat's\b/g, 'that is'],
  [/\bthere's\b/g, 'there is'],
  [/\bwhat's\b/g, 'what is'],
  [/\bi've\b/g, 'i have'],
  [/\byou've\b/g, 'you have'],
  [/\bwe've\b/g, 'we have'],
  [/\bthey've\b/g, 'they have'],
  [/\bi'll\b/g, 'i will'],
  [/\byou'll\b/g, 'you will'],
  [/\bwe'll\b/g, 'we will'],
  [/\bthey'll\b/g, 'they will'],
  [/\bhe'll\b/g, 'he will'],
  [/\bshe'll\b/g, 'she will'],
  [/\bit'll\b/g, 'it will'],
  [/\bi'd\b/g, 'i would'],
  [/\byou'd\b/g, 'you would'],
  [/\bwe'd\b/g, 'we would'],
  [/\bthey'd\b/g, 'they would'],
  [/\bhe'd\b/g, 'he would'],
  [/\bshe'd\b/g, 'she would'],
  [/\bcan't\b/g, 'can not'],
  [/\bcannot\b/g, 'can not'],
  [/\bwon't\b/g, 'will not'],
  [/\bdon't\b/g, 'do not'],
  [/\bdoesn't\b/g, 'does not'],
  [/\bdidn't\b/g, 'did not'],
  [/\bhaven't\b/g, 'have not'],
  [/\bhasn't\b/g, 'has not'],
  [/\bhadn't\b/g, 'had not'],
  [/\bisn't\b/g, 'is not'],
  [/\baren't\b/g, 'are not'],
  [/\bwasn't\b/g, 'was not'],
  [/\bweren't\b/g, 'were not'],
  [/\bwouldn't\b/g, 'would not'],
  [/\bcouldn't\b/g, 'could not'],
  [/\bshouldn't\b/g, 'should not'],
  [/\bmustn't\b/g, 'must not']
];

const NO_APOSTROPHE_CONTRACTIONS = [
  [/\bim\b/g, 'i am'],
  [/\byoure\b/g, 'you are'],
  [/\bwere\b/g, 'were'], // keep "were" untouched — real English word!
  [/\btheyre\b/g, 'they are'],
  [/\bhes\b/g, 'he is'],
  [/\bshes\b/g, 'she is'],
  [/\bthats\b/g, 'that is'],
  [/\btheres\b/g, 'there is'],
  [/\bive\b/g, 'i have'],
  [/\byouve\b/g, 'you have'],
  [/\bweve\b/g, 'we have'],
  [/\btheyve\b/g, 'they have'],
  [/\bcant\b/g, 'can not'],
  [/\bwont\b/g, 'will not'],
  [/\bdont\b/g, 'do not'],
  [/\bdoesnt\b/g, 'does not'],
  [/\bdidnt\b/g, 'did not'],
  [/\bhavent\b/g, 'have not'],
  [/\bhasnt\b/g, 'has not'],
  [/\bhadnt\b/g, 'had not'],
  [/\bisnt\b/g, 'is not'],
  [/\barent\b/g, 'are not'],
  [/\bwasnt\b/g, 'was not'],
  [/\bwerent\b/g, 'were not'],
  [/\bwouldnt\b/g, 'would not'],
  [/\bcouldnt\b/g, 'could not'],
  [/\bshouldnt\b/g, 'should not'],
  [/\bmustnt\b/g, 'must not']
];

const NUMBER_WORDS = {
  '0': 'zero',
  '1': 'one',
  '2': 'two',
  '3': 'three',
  '4': 'four',
  '5': 'five',
  '6': 'six',
  '7': 'seven',
  '8': 'eight',
  '9': 'nine',
  '10': 'ten',
  '11': 'eleven',
  '12': 'twelve',
  '15': 'fifteen',
  '20': 'twenty'
};

const UK_US_EQUIVALENTS = {
  traveling: 'travelling',
  traveled: 'travelled',
  organizing: 'organising',
  organized: 'organised',
  realize: 'realise',
  realized: 'realised',
  practice: 'practise',
  color: 'colour',
  favorite: 'favourite',
  center: 'centre'
};

function escapeRegExp(str) {
  return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeApostrophes(str) {
  return String(str || '').replace(/[\u2018\u2019\u2032`]/g, "'");
}

function stripDiacritics(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function normalizePhrase(raw, { relaxApostrophes = false } = {}) {
  let s = stripDiacritics(normalizeApostrophes(raw)).toLowerCase();
  // Replace dashes/punctuation (except apostrophes inside words) with spaces
  s = s.replace(/[—–\-.,!?;:()"]/g, ' ');
  s = s.replace(/\s+/g, ' ').trim();

  for (const [re, rep] of CONTRACTION_EXPANSIONS) {
    s = s.replace(re, rep);
  }
  if (relaxApostrophes) {
    s = s.replace(/'/g, '');
    for (const [re, rep] of NO_APOSTROPHE_CONTRACTIONS) {
      s = s.replace(re, rep);
    }
  }

  const tokens = s
    .split(/\s+/)
    .filter(Boolean)
    .map((tok) => {
      if (NUMBER_WORDS[tok]) return NUMBER_WORDS[tok];
      if (UK_US_EQUIVALENTS[tok]) return UK_US_EQUIVALENTS[tok];
      return tok;
    });

  return tokens.join(' ');
}

function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  let prev = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    const curr = [i];
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    prev = curr;
  }
  return prev[n];
}

function isForgivableSingleTypo(userWord, targetWord) {
  if (userWord === targetWord) return true;
  if (targetWord.length < 5 || userWord.length < 4) return false;
  if (Math.abs(userWord.length - targetWord.length) > 1) return false;
  // Never forgive common grammar inflection mistakes (-s, -d, -ed)
  if (userWord === `${targetWord}s` || targetWord === `${userWord}s`) return false;
  if (userWord === `${targetWord}d` || targetWord === `${userWord}d`) return false;
  if (userWord === `${targetWord}ed` || targetWord === `${userWord}ed`) return false;
  return levenshtein(userWord, targetWord) === 1;
}

/**
 * Resolves how a flashcard should be presented:
 * - modePref === 'flip' -> always 'flip'
 * - modePref === 'type' -> 'full' when reps >= 2, else 'cloze'
 * - modePref === 'mix'  -> progressive SRS mix:
 *     - requeued missed card -> 'cloze'
 *     - reps === 0 -> alternates 'flip' & 'cloze' (gentle active start on new modules)
 *     - reps === 1 -> 'cloze' (type the 2-4 key words)
 *     - reps >= 2  -> 'full' (produce full sentence + visual diff)
 */
export function resolveCardExerciseType({ modePref = 'mix', reps = 0, cardIndex = 0, isRequeued = false } = {}) {
  if (modePref === 'flip') return 'flip';
  if (isRequeued) return 'cloze';
  if (modePref === 'type') return reps >= 2 ? 'full' : 'cloze';

  // Default: progressive SRS mix
  if (reps >= 2) return 'full';
  if (reps === 1) return 'cloze';
  return cardIndex % 2 === 0 ? 'flip' : 'cloze';
}

/**
 * Extracts 1-2 targeted cloze blanks from card.en using card.chunk.
 */
export function buildClozePrompt(card) {
  const enRaw = String(card?.en || '');
  const enNorm = normalizeApostrophes(enRaw);
  const chunkNorm = normalizeApostrophes(String(card?.chunk || ''));

  const parts = chunkNorm
    .split(/\s*\.\.\.\s*|\s*\/\s*/)
    .map((p) => p.replace(/^[\s.,!?;:—–-]+|[\s.,!?;:—–-]+$/g, '').trim())
    .filter((p) => /[A-Za-z]/.test(p));

  let cursor = 0;
  const spans = [];
  for (const part of parts) {
    const re = new RegExp(`(?<![A-Za-z'])${escapeRegExp(part)}(?![A-Za-z'])`, 'i');
    const match = enNorm.slice(cursor).match(re);
    if (!match) {
      return { ok: false, segments: [], blanks: [] };
    }
    const start = cursor + match.index;
    const end = start + match[0].length;
    spans.push({ start, end, target: enRaw.slice(start, end) });
    cursor = end;
  }

  if (!spans.length) return { ok: false, segments: [], blanks: [] };

  const segments = [];
  const blanks = [];
  let pos = 0;

  spans.forEach((sp, idx) => {
    if (sp.start > pos) {
      segments.push({ type: 'text', text: enRaw.slice(pos, sp.start) });
    }
    const wordCount = sp.target.trim().split(/\s+/).filter(Boolean).length;
    const blank = { index: idx, target: sp.target, wordCount };
    blanks.push(blank);
    segments.push({ type: 'blank', ...blank });
    pos = sp.end;
  });

  if (pos < enRaw.length) {
    segments.push({ type: 'text', text: enRaw.slice(pos) });
  }

  return { ok: true, segments, blanks };
}

/**
 * Checks user-typed cloze answers against expected chunk targets.
 * Accepts contractions (I'm == I am), case/punctuation, and flags apostrophe-only
 * omissions or a single minor non-grammar typo as 'almost' rather than harsh wrong.
 */
export function checkClozeAnswers(blanks, userInputs = []) {
  const results = blanks.map((blank, idx) => {
    const rawUser = String(userInputs[idx] || '').trim();
    const target = blank.target;

    if (!rawUser) {
      return { index: idx, user: '', target, status: 'wrong', note: 'Brak odpowiedzi' };
    }

    const normUser = normalizePhrase(rawUser, { relaxApostrophes: false });
    const normTarget = normalizePhrase(target, { relaxApostrophes: false });

    if (normUser === normTarget) {
      return { index: idx, user: rawUser, target, status: 'exact', note: '' };
    }

    // Apostrophe-only omission (e.g. "Im starting" vs "I'm starting", "doesnt work")
    const relaxedUser = normalizePhrase(rawUser, { relaxApostrophes: true });
    const relaxedTarget = normalizePhrase(target, { relaxApostrophes: true });
    if (relaxedUser === relaxedTarget) {
      return {
        index: idx,
        user: rawUser,
        target,
        status: 'almost',
        note: `Pamiętaj o apostrofie: ${target}`
      };
    }

    // Single non-grammar typo on a longer word
    const uWords = normUser.split(' ').filter(Boolean);
    const tWords = normTarget.split(' ').filter(Boolean);
    if (uWords.length === tWords.length && uWords.length > 0) {
      let typoCount = 0;
      let allClose = true;
      for (let i = 0; i < tWords.length; i++) {
        if (uWords[i] === tWords[i]) continue;
        if (isForgivableSingleTypo(uWords[i], tWords[i])) {
          typoCount += 1;
        } else {
          allClose = false;
          break;
        }
      }
      if (allClose && typoCount === 1) {
        return {
          index: idx,
          user: rawUser,
          target,
          status: 'almost',
          note: `Drobna literówka — poprawny zapis: ${target}`
        };
      }
    }

    return { index: idx, user: rawUser, target, status: 'wrong', note: '' };
  });

  const exactCount = results.filter((r) => r.status === 'exact').length;
  const almostCount = results.filter((r) => r.status === 'almost').length;
  const okCount = exactCount + almostCount;

  let status = 'wrong';
  let suggestedRating = 'again';
  let headline = 'Sprawdź wzorzec i powtórz';

  if (exactCount === results.length) {
    status = 'exact';
    suggestedRating = 'good';
    headline = 'Idealnie!';
  } else if (okCount === results.length) {
    status = 'almost';
    suggestedRating = 'good';
    headline = 'Prawie idealnie — drobny detal w zapisie';
  } else if (okCount > 0) {
    status = 'partial';
    suggestedRating = 'hard';
    headline = 'Częściowo dobrze — sprawdź drugą lukę';
  }

  return {
    status,
    suggestedRating,
    headline,
    results
  };
}

function tokenizeForDiff(rawText) {
  const rawTokens = String(rawText || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  // Expand contractions into canonical comparison units while preserving display words
  const display = [];
  const canonical = [];

  for (const raw of rawTokens) {
    const cleanDisplay = raw;
    const expanded = normalizePhrase(raw, { relaxApostrophes: true });
    const parts = expanded ? expanded.split(' ').filter(Boolean) : [];
    if (!parts.length) {
      // Standalone punctuation (like "—") does not affect word matching
      display.push({ text: cleanDisplay, unitIndices: [], isPunct: true });
      continue;
    }
    const unitIndices = [];
    for (const p of parts) {
      unitIndices.push(canonical.length);
      canonical.push(p);
    }
    display.push({ text: cleanDisplay, unitIndices, isPunct: false });
  }

  return { display, canonical };
}

function computeLcsMatches(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));

  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (a[i] === b[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const matchedA = new Set();
  const matchedB = new Set();
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      matchedA.add(i);
      matchedB.add(j);
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      i += 1;
    } else {
      j += 1;
    }
  }

  return { matchedA, matchedB, matchCount: matchedA.size };
}

/**
 * Compares a user's full English sentence against the card reference using
 * contraction-aware word LCS diff — highlighting real differences without
 * harshly auto-failing valid synonyms.
 */
export function compareFullSentence(userText, targetText) {
  const trimmedUser = String(userText || '').trim();
  const userTok = tokenizeForDiff(trimmedUser);
  const targetTok = tokenizeForDiff(targetText);

  if (!userTok.canonical.length) {
    return {
      status: 'empty',
      matchPercent: 0,
      suggestedRating: 'again',
      headline: 'Porównaj ze wzorcem',
      subnote: '',
      userTokens: [],
      targetTokens: targetTok.display.map((d) => ({ text: d.text, matched: false, isPunct: d.isPunct }))
    };
  }

  const { matchedA, matchedB, matchCount } = computeLcsMatches(userTok.canonical, targetTok.canonical);
  const denom = userTok.canonical.length + targetTok.canonical.length;
  const matchPercent = denom > 0 ? Math.round(((2 * matchCount) / denom) * 100) : 0;

  const userTokens = userTok.display.map((d) => ({
    text: d.text,
    isPunct: d.isPunct,
    matched: d.isPunct || d.unitIndices.every((idx) => matchedA.has(idx))
  }));

  const targetTokens = targetTok.display.map((d) => ({
    text: d.text,
    isPunct: d.isPunct,
    matched: d.isPunct || d.unitIndices.every((idx) => matchedB.has(idx))
  }));

  const strictExact =
    normalizePhrase(trimmedUser, { relaxApostrophes: false }) ===
    normalizePhrase(targetText, { relaxApostrophes: false });
  const relaxedExact = matchPercent === 100;

  let status = 'diff';
  let suggestedRating = 'again';
  let headline = 'Porównaj ze wzorcem i oceń szczerze';
  let subnote = 'Jeśli użyłeś poprawnego synonimu B1, śmiało oceń jako Pewnie.';

  if (strictExact) {
    status = 'exact';
    suggestedRating = 'good';
    headline = 'Idealne zdanie B1!';
    subnote = 'Pełna zgodność ze wzorcem.';
  } else if (relaxedExact) {
    status = 'almost';
    suggestedRating = 'good';
    headline = 'Świetnie! Zwróć uwagę na apostrofy/zapis';
    subnote = 'Wszystkie słowa się zgadzają — spójrz na zapis skrótów poniżej.';
  } else if (matchPercent >= 78) {
    status = 'close';
    suggestedRating = 'good';
    headline = `Bardzo blisko wzorca (${matchPercent}%)`;
    subnote = 'Podświetlone słowa różnią się od wzorca — jeśli to dobry synonim, kliknij Pewnie.';
  } else if (matchPercent >= 50) {
    status = 'partial';
    suggestedRating = 'hard';
    headline = `Częściowa zgodność (${matchPercent}%)`;
    subnote = 'Sprawdź zaznaczone różnice (czas, przyimek lub szyk) i wybierz uczciwą ocenę.';
  }

  return {
    status,
    matchPercent,
    suggestedRating,
    headline,
    subnote,
    userTokens,
    targetTokens
  };
}
