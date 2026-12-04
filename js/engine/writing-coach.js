// Lokalny Trener Pisania B1 (100% offline, bez API, pozytywny feedback bez czerwonego długopisu)
// Sprawdza: (1) cel słów B1, (2) użycie struktur docelowych modułu 1–12,
// (3) pewne polskie kalki językowe (zero fałszywych alarmów), (4) spójność i strukturę tekstu,
// oraz generuje gotowy 1-klik prompt egzaminatora Cambridge B1 (PET) do ChatGPT / Gemini.

export function countWritingWords(text = '') {
  const trimmed = String(text || '').trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

export function countSentences(text = '') {
  const trimmed = String(text || '').trim();
  if (!trimmed) return 0;
  const parts = trimmed
    .split(/[.!?]+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 3);
  return Math.max(parts.length, trimmed ? 1 : 0);
}

// Wysokiej pewności detektor typowych polskich kalek na poziomie A2+ → B1
const POLISH_TRAPS = [
  {
    id: 'stative_ing',
    regex: /\b(am|is|are|'m|'s|'re)\s+(knowing|understanding|wanting|needing|remembering|preferring|liking)\b/i,
    tip: 'Czasownik stanu z końcówką -ing (np. „am knowing / am understanding”). Użyj zwykłego Present Simple: I know, I understand, I need.'
  },
  {
    id: 'didnt_past',
    regex: /\bdidn['’]?t\s+(went|saw|did|had|made|came|took|got|wrote|sent|bought|met|spoke|left|heard|felt|knew)\b/i,
    tip: 'Po „didn’t” czasownik wraca zawsze do 1. formy (np. „didn’t go / didn’t see”, nigdy „didn’t went”).'
  },
  {
    id: 'doesnt_s',
    regex: /\bdoesn['’]?t\s+(works|goes|needs|wants|likes|speaks|lives|plays|starts|finishes|has)\b/i,
    tip: 'Po „doesn’t” czasownik wraca do czystej formy bez -s (np. „doesn’t work / doesn’t have”).'
  },
  {
    id: 'since_duration',
    regex: /\bsince\s+(\d+|one|two|three|four|five|six|seven|eight|nine|ten|a\s+few|several|many)\s+(day|days|week|weeks|month|months|year|years|hour|hours|minute|minutes)\b/i,
    tip: 'Przed długością czasu („3 lata / kilka tygodni”) stawiamy „for”, a „since” tylko przed konkretnym punktem startu (np. „since 2023”).'
  },
  {
    id: 'modal_to',
    regex: /\b(should|shouldn['’]?t|must|mustn['’]?t|can|cannot|can['’]?t|could|might|would)\s+to\s+[a-z]+\b/i,
    tip: 'Po czasownikach modalnych (should, must, can, could, would) nie dodajemy „to” — np. „should check”, nie „should to check”.'
  },
  {
    id: 'if_will',
    regex: /\bif\s+(i|you|we|they|he|she|it)\s+will\b/i,
    tip: 'W 1. trybie warunkowym po „if” nie stawiamy „will” — użyj Present Simple (np. „If I finish early, I’ll...”).'
  },
  {
    id: 'if_would_be',
    regex: /\bif\s+i\s+would\s+be\b/i,
    tip: 'Zamiast „If I would be you” naturalny zwrot B1 to „If I were you, I’d...”.'
  },
  {
    id: 'look_forward_inf',
    regex: /\blook(ing)?\s+forward\s+to\s+(see|hear|meet|work|talk|visit|get|receive)\b/i,
    tip: 'Po „look forward to” czasownik dostaje końcówkę -ing (np. „looking forward to hearing / seeing”).'
  },
  {
    id: 'although_but',
    regex: /\b(although|even though)\b[^.!?\n]{2,90}\bbut\b/i,
    tip: 'Po „Although / Even though” nie dodajemy już w tym samym zdaniu słowa „but” — wybierz jeden z tych dwóch łączników.'
  },
  {
    id: 'despite_of',
    regex: /\bdespite\s+of\b/i,
    tip: 'Mówimy samo „despite” (bez „of”) albo „in spite of”.'
  },
  {
    id: 'on_photo',
    regex: /\bon\s+(this|the)\s+(photo|picture)\b/i,
    tip: 'Przy opisie zdjęcia zawsze używamy „in this photo / in the picture” (nigdy „on”).'
  },
  {
    id: 'according_to_me',
    regex: /\baccording\s+to\s+me\b/i,
    tip: 'Zamiast „according to me” naturalnie brzmi „In my opinion,...” albo „Personally, I think...”.'
  },
  {
    id: 'have_v2',
    regex: /\b(have|has|'ve)\s+(went|did|saw|wrote|spoke|ate|drove|took|gave|came)\b/i,
    tip: 'W Present Perfect po „have/has” stawiamy 3. formę czasownika (np. „have gone / have done / have written / have seen”).'
  },
  {
    id: 'lowercase_i',
    regex: /(?:^|[\s(])i(?:\s|['’](?:m|ve|ll|d)\b|[,.!?])/,
    tip: 'Zaimek „I” (ja) po angielsku zawsze piszemy wielką literą — np. „I”, „I’m”, „I’ll”.'
  },
  {
    id: 'thanks_of',
    regex: /\bthanks\s+of\b/i,
    tip: 'Poprawny przyimek po „thanks” to „for” („Thanks for your email / message”).'
  },
  {
    id: 'look_on',
    regex: /\blook(ing|s|ed)?\s+on\s+(his|her|my|the|a)\s+(phone|laptop|screen|computer|watch)\b/i,
    tip: '„Patrzeć na coś” po angielsku to „look at” (nie „look on”).'
  },
  {
    id: 'indirect_inversion',
    regex: /\b(could you tell me|do you know)\s+(where|when|what time|how much)\s+(is|are|does|do|will)\s+[a-z]+\b/i,
    tip: 'W pytaniu pośrednim po „Could you tell me / Do you know” wracamy do szyku twierdzącego (np. „when the exam is”, bez inwersji).'
  }
];

// Kontrole specyficzne dla każdego z 12 modułów (chwalą użycie struktur docelowych, łagodnie podpowiadają braki)
const MODULE_CHECKS = {
  1: [
    {
      test: (t) => /\b(hi|hello|hey|dear)\b/i.test(t),
      ok: 'Naturalne otwarcie wiadomości do kolegi z zespołu.',
      missing: 'Dodaj krótkie powitanie na początku (np. „Hi Alex,”).'
    },
    {
      test: (t) => /\b(am|is|are|'m|'s|'re)\s+[a-z]{3,}ing\b/i.test(t),
      ok: 'Użyłeś Present Continuous do opisania bieżącego tygodnia.',
      missing: 'Dorzuć choć jedno zdanie w Present Continuous o tym tygodniu (np. „I’m working on...”).'
    },
    {
      test: (t) => /\b(usually|normally|always|every|on fridays?|typically|often)\b/i.test(t),
      ok: 'Widać opis rutyny (Present Simple) — świetnie kontrastuje z tym tygodniem.',
      missing: 'Dodaj słowo sygnalizujące zwykłą rutynę (np. „usually / normally / on Fridays”).'
    }
  ],
  2: [
    {
      test: (t) => /when i opened my bag at the station/i.test(t),
      ok: 'Zacząłeś dokładnie od wymaganego zdania startowego Cambridge B1.',
      missing: 'Na egzaminie B1 Story zacznij dokładnie od podanego zdania: „When I opened my bag at the station...”'
    },
    {
      test: (t) => /\b(was|were)\s+[a-z]{3,}ing\b/i.test(t),
      ok: 'Użyłeś Past Continuous do zbudowania tła historii.',
      missing: 'Dodaj 1 zdanie tła w Past Continuous (np. „While I was running / waiting...”).'
    },
    {
      test: (t) => /\b(suddenly|then|luckily|finally|in the end|after that|later)\b/i.test(t),
      ok: 'Świetne łączniki narracyjne (Suddenly / Then / Luckily) — historia dobrze płynie.',
      missing: 'Użyj łączników narracyjnych (np. „Suddenly”, „Then”, „Luckily”, „Finally”).'
    }
  ],
  3: [
    {
      test: (t) => /\b(have|has|'ve|'s)\s+(already|just)\s+[a-z]+/i.test(t) || /\b(already|just)\b/i.test(t),
      ok: 'Użyłeś „already / just” do podkreślenia świeżego postępu.',
      missing: 'Dodaj „already” albo „just” w Present Perfect (np. „I’ve already finished...”).'
    },
    {
      test: (t) => /\b(haven['’]?t|hasn['’]?t|have not|has not)\b[^.!?\n]*\byet\b/i.test(t),
      ok: 'Poprawna konstrukcja „haven’t ... yet” — kluczowa w statusach projektowych.',
      missing: 'Dodaj jedną rzecz z „haven’t ... yet” (np. „I haven’t checked the final numbers yet”).'
    }
  ],
  4: [
    {
      test: (t) => /\b(sorry|apologise|apologize|afraid)\b/i.test(t),
      ok: 'Kulturalne, naturalne przeprosiny za zmianę terminu.',
      missing: 'Zacznij od uprzejmych przeprosin (np. „Sorry for the short notice / I’m afraid I need to reschedule”).'
    },
    {
      test: (t) => /\b(i['’]?ll|i will)\s+[a-z]+/i.test(t),
      ok: 'Użyłeś „I’ll” do złożenia konkretnej obietnicy (wysłania notatek / potwierdzenia).',
      missing: 'Złóż szybką obietnicę z „I’ll” (np. „I’ll send you the notes beforehand”).'
    },
    {
      test: (t) => /\b(let me know|works for you|would .* work|suit you)\b/i.test(t),
      ok: 'Naturalne otwarte zakończenie ułatwiające wybór nowego terminu.',
      missing: 'Zamknij maila pytaniem o dostępność (np. „Let me know what works best for you”).'
    }
  ],
  5: [
    {
      test: (t) => /\b(mustn['’]?t|must not)\b/i.test(t),
      ok: 'Poprawnie rozpoznałeś zakaz przez „mustn’t”.',
      missing: 'W komunikacie o bibliotece użyj „mustn’t” (zakaz jedzenia i picia).'
    },
    {
      test: (t) => /\b(don['’]?t|do not|doesn['’]?t)\s+have\s+to\b/i.test(t),
      ok: 'Świetne użycie „don’t have to” na brak obowiązku rezerwacji.',
      missing: 'Przy ofercie siłowni pokaż brak obowiązku przez „don’t have to” (nie trzeba rezerwować).'
    },
    {
      test: (t) => /\bshould\b/i.test(t),
      ok: 'Naturalna rada z „should” przy informacji o locie.',
      missing: 'W punkcie o bramce na lotnisku użyj „should” (warto przyjść wcześnie).'
    }
  ],
  6: [
    {
      test: (t) => /\bif\b[^.!?\n]+\b(will|'ll|won['’]?t)\b/i.test(t) || /\b(will|'ll|won['’]?t)\b[^.!?\n]+\bif\b/i.test(t),
      ok: 'Użyłeś 1. trybu warunkowego do pokazania realnych konsekwencji.',
      missing: 'Dodaj 1 zdanie w 1. trybie warunkowym (np. „If you work from home, you’ll save time”).'
    },
    {
      test: (t) => /\bif i were you\b/i.test(t) || /\bif\b[^.!?\n]+\b(would|'d)\b/i.test(t),
      ok: 'Użyłeś 2. trybu warunkowego (świetny zwrot doradczy na B1!).',
      missing: 'Dorzuć zdanie doradcze z 2. trybu: „If I were you, I’d...”.'
    }
  ],
  7: [
    {
      test: (t) => /\b(although|even though)\b/i.test(t),
      ok: 'Mocny łącznik kontrastu „although / even though” — od razu podnosi poziom na B1.',
      missing: 'Dodaj „although” albo „even though” z pełnym zdaniem.'
    },
    {
      test: (t) => /\b(however|on the other hand|to be honest|because of|overall|in addition)\b/i.test(t),
      ok: 'Użyłeś naturalnych łączników płynności — tekst brzmi jak pełne B1.',
      missing: 'Dorzuć łącznik typu „however”, „on the other hand” lub „to be honest”.'
    }
  ],
  8: [
    {
      test: (t) => /\bnot\s+as\s+stressful\s+as\b/i.test(t),
      ok: 'Zdanie 1 bezbłędnie używa struktury „not as stressful as”.',
      missing: 'Sprawdź zdanie 1: powinno zawierać konstrukcję „not as stressful as”.'
    },
    {
      test: (t) => /\bwho\s+speaks\b/i.test(t),
      ok: 'Zdanie 2 poprawnie łączy opis osoby słowem „who”.',
      missing: 'Sprawdź zdanie 2: połącz opis osoby za pomocą „who speaks four languages”.'
    },
    {
      test: (t) => /\bthe\s+best\s+book\b/i.test(t),
      ok: 'Zdanie 3 poprawnie używa stopnia najwyższego „the best book”.',
      missing: 'Sprawdź zdanie 3: użyj „the best book (that) I have ever read”.'
    }
  ],
  9: [
    {
      test: (t) => /\b(could you tell me|do you know|i['’]?d like to know|i would like to know|i was wondering)\b/i.test(t),
      ok: 'Profesjonalne, uprzejme pytania pośrednie — dokładnie jak na egzaminie B1.',
      missing: 'Użyj pytania pośredniego (np. „Could you tell me when... / I’d like to know how much...”).'
    },
    {
      test: (t) => /\b(is|are|be)\s+(sent|required|provided|held|published|available|included|given|organised|organized)\b/i.test(t),
      ok: 'Naturalne użycie strony biernej w formalnym zapytaniu.',
      missing: 'Spróbuj dodać jedną formę strony biernej (np. „whether the results are sent online”).'
    }
  ],
  10: [
    {
      test: (t) => /\b(hi|hello|hey)\s+chris\b/i.test(t) || /\b(hi|hello|hey)\b/i.test(t),
      ok: 'Przyjazne otwarcie maila — odpowiedni ton dla Cambridge PET Writing Part 1.',
      missing: 'Zacznij naturalnie od powitania (np. „Hi Chris,”).'
    },
    {
      test: (t) => /\b(train|car)\b/i.test(t) && /\b(because|since|more|easier|faster|cheaper|prefer)\b/i.test(t),
      ok: 'Wybrałeś środek transportu i dodałeś konkretne uzasadnienie.',
      missing: 'Upewnij się, że wybrałeś pociąg albo auto i uzasadniłeś wybór (np. „because...”).'
    },
    {
      test: (t) => /\?/.test(t),
      ok: 'Zadałeś konkretne pytanie zwrotne (punkt 4 z polecenia PET!).',
      missing: 'Pamiętaj o punkcie 4: zadaj Chrisowi konkretne pytanie (z pytajnikiem „?”).'
    }
  ],
  11: [
    {
      test: (t) => /\b(mug|voucher|bookshop|dinner|meal)\b/i.test(t),
      ok: 'Odniosłeś się bezpośrednio do konkretnych opcji z zadania dyskusyjnego.',
      missing: 'Wymień wprost przynajmniej 2 opcje (mug / voucher / dinner) i porównaj je.'
    },
    {
      test: (t) => /\b(on the other hand|however|although|personally|i['’]?d go with|what do you think|shall we)\b/i.test(t),
      ok: 'Świetne zwroty interakcyjne do Speaking Part 3 — brzmisz naturalnie w dyskusji.',
      missing: 'Dodaj zwrot dyskusyjny (np. „Personally, I’d go with...”, „On the other hand...”, „Shall we...?”).'
    }
  ],
  12: [
    {
      test: (t) => t.trim().split(/\n+/).filter((l) => l.trim().length > 0).length >= 2,
      ok: 'Tekst jest podzielony na czytelne akapity / tytuł — egzaminatorzy PET bardzo to punktują.',
      missing: 'Rozbij artykuł na krótki tytuł i 2–3 przejrzyste akapity (Enter między akapitami).'
    },
    {
      test: (t) => /\b(however|although|overall|in addition|because|firstly|finally|personally)\b/i.test(t),
      ok: 'Użyłeś łączników B1 — tekst ma świetny rytm i spójność.',
      missing: 'Dodaj min. 2 łączniki (np. „although”, „however”, „overall”, „in addition”).'
    },
    {
      test: (t) => /\b(recommend|worth|try|should)\b/i.test(t),
      ok: 'Zawiera jasną rekomendację dla czytelnika (ostatnie pytanie z polecenia).',
      missing: 'Dodaj na końcu krótką rekomendację dla innych uczących się (np. „I’d definitely recommend...”).'
    }
  ]
};

const B1_CONNECTORS = [
  'because',
  'however',
  'although',
  'even though',
  'while',
  'so that',
  'therefore',
  'overall',
  'on the other hand',
  'in addition',
  'actually',
  'personally',
  'luckily',
  'suddenly'
];

export function analyzeWriting(mod, rawText) {
  const text = String(rawText || '').trim();
  const wordCount = countWritingWords(text);
  const sentenceCount = countSentences(text);
  const target = mod.b1Task?.wordTarget || { min: 50, max: 100 };

  const strengths = [];
  const tips = [];

  if (wordCount === 0) {
    return {
      wordCount: 0,
      sentenceCount: 0,
      wordStatus: 'empty',
      levelBadge: 'Napisz najpierw choć kilka zdań',
      strengths: [],
      tips: ['Zacznij od 2–3 prostych zdań po angielsku — nie musi być idealnie od pierwszej próby.']
    };
  }

  // 1. Word count evaluation
  let wordStatus = 'ok';
  if (wordCount < target.min) {
    wordStatus = 'short';
    const diff = target.min - wordCount;
    tips.push(`Tekst ma ${wordCount} słów (cel zadania: ${target.min}–${target.max}). Dopisz jeszcze ok. ${diff} słów, np. jedno krótkie uzasadnienie z „because”.`);
  } else if (wordCount > target.max + 25) {
    wordStatus = 'long';
    strengths.push(`Bogata wypowiedź (${wordCount} słów) — świetnie, że masz tyle do powiedzenia!`);
    tips.push(`Na egzaminie B1 warto trzymać się okolic ${target.min}–${target.max} słów, żeby ograniczyć ryzyko drobnych potknięć.`);
  } else {
    strengths.push(`Idealna długość pod B1 (${wordCount} słów · cel ${target.min}–${target.max}).`);
  }

  // 2. Module-specific target structure checks
  const modRules = MODULE_CHECKS[mod.id] || [];
  let modHits = 0;
  for (const rule of modRules) {
    if (rule.test(text)) {
      modHits += 1;
      strengths.push(rule.ok);
    } else if (tips.length < 4) {
      tips.push(rule.missing);
    }
  }

  // 3. Polish-trap high-confidence checks
  const trapHits = [];
  for (const trap of POLISH_TRAPS) {
    if (trap.regex.test(text)) {
      trapHits.push(trap.tip);
    }
  }
  for (const t of trapHits.slice(0, 3)) {
    tips.unshift(t); // Put real grammar catches near the top of tips
  }

  // 4. Positive cohesion / sentence variety praise
  const lower = text.toLowerCase();
  const usedConnectors = B1_CONNECTORS.filter((c) => new RegExp(`\\b${c}\\b`, 'i').test(lower));
  if (usedConnectors.length >= 2 && strengths.length < 4) {
    strengths.push(`Naturalna spójność tekstu (użyłeś m.in.: ${usedConnectors.slice(0, 3).join(', ')}).`);
  }
  if (sentenceCount >= 4 && trapHits.length === 0 && strengths.length < 4) {
    strengths.push('Brak typowych polskich kalek gramatycznych w tym tekście.');
  }

  // Keep lists crisp and motivating (max 4 strengths, max 4 tips)
  const finalStrengths = strengths.slice(0, 4);
  const finalTips = tips.slice(0, 4);

  let levelBadge = 'Dobra robota — masz solidny tekst!';
  if (wordStatus === 'ok' && trapHits.length === 0 && modHits >= Math.max(1, modRules.length - 1)) {
    levelBadge = 'Mocny poziom B1 — gotowe do zaliczenia!';
  } else if (wordStatus === 'short') {
    levelBadge = 'Dobry start — dorzuć jeszcze kilka zdań';
  }

  return {
    wordCount,
    sentenceCount,
    wordStatus,
    levelBadge,
    strengths: finalStrengths.length ? finalStrengths : ['Świetnie, że piszesz własne zdania po angielsku — to buduje aktywną płynność!'],
    tips: finalTips
  };
}

/**
 * Generates a ready-to-paste Cambridge B1 Preliminary (PET) examiner prompt for ChatGPT / Gemini.
 */
export function buildAiReviewPrompt(mod, userText) {
  const words = countWritingWords(userText);
  return [
    'Jesteś życzliwym egzaminatorem Cambridge B1 Preliminary (PET). Oceń moją odpowiedź pisemną po polsku.',
    '',
    `ZADANIE (${mod.code} — ${mod.b1Task.title}):`,
    mod.b1Task.instructions,
    '',
    `MÓJ TEKST (${words} słów):`,
    '"""',
    String(userText || '').trim(),
    '"""',
    '',
    'Poproszę krótko i konkretnie po polsku:',
    '1. Co już wyszło dobrze (2 konkretne rzeczy).',
    '2. Poprawki literówek i błędów gramatycznych (mój fragment → poprawna wersja + krótkie „dlaczego”).',
    '3. Moja wersja podrasowana na pewne B1 (zachowując mój sens i naturalny styl).',
    '4. Szacowana ocena Cambridge B1 (Content, Communicative Achievement, Organisation, Language w skali 0–5).'
  ].join('\n');
}
