// Silnik Oceny Pisania B1 (Realny próg zdania 70/100 jak w Cambridge B1 Preliminary)
// 1) Jeśli użytkownik wpisał swój darmowy klucz Gemini API -> pełna ocena sensu, czasów i stylu przez AI
// 2) Bez klucza / offline -> weryfikacja angielskiego + LanguageTool + lokalny Trener B1

import { hasGeminiApiKey, evaluateWritingWithGemini } from './gemini.js';

export const PASS_THRESHOLD = 70;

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

// Rdzeń popularnych słów angielskich (do pewnej weryfikacji offline, czy tekst jest po angielsku, a nie bełkotem/po polsku)
const COMMON_EN_WORDS = new Set(
  (
    'a about above actually after afternoon again ago agree all almost already also although always am an and another any anyone anything are around as ask asked at away back bad bag be because been before being believe best better between big bit book bookshop both bring busy but buy by call came can cannot car care check checked choose city clear close coffee colleague colleagues come comes coming company compare completely could course currently day days deal dear decide decided definitely delayed departure desk did didn different dinner do does doesn doing done don down drive driving during each early easier easy eat either else email emails end enjoy enjoyed english enough especially even evening ever every everyone everything exam example excited expected expensive experience extra fair far fast faster feel feeling few finally find fine finish finished first firstly five flight fly flying food for forget forgot forward four free friday fridays friend friends from front full fun future gate get getting gift give given go going gone good got great group gym had half hand happen happened happy hard has hasn have haven having he hear heard hearing heavy hello help helpful her here hey hi him his home hope hot hour hours how however i idea ideas if immediately important in include including inform information inside instead interesting interview into is isn it its job join journey just keep kind knew know laptop last late later learn learning least leave leaving left less let life lift like likely line listen listening little live lived living local long look looked looking lot love luckily lunch made main make making man many may maybe me meal mean meet meeting meetings member message met might mind minute minutes miss missed modern moment monday month months more morning most move much mug must mustn my name natural near need needed never new next nice night no nobody normal normally not note notes nothing notice now number obviously of off offer office often oh ok on once one online only open opened opinion option options or order organise organised organize other our out overall own page park part partner partners pass passed past pay people perhaps permanent person personal personally phone photo picture place plan planned planning play please point polite possible practice practise prefer preferred prepare pretty price probably problem process project projects promise quick quickly quite rain rained raining rather read reading ready real really reason recently recommend regards remember remote remotely reply report reserve rest result results return right room run running said same saturday say saying schedule school second see seeing seem seems seen send sending sent several shall she should shouldn show side silence similar simple since sir situation six slightly slow small smaller smiling so some someone something sometimes soon sorry sound sounds speak speaking special spend spent staff start started starting station stay stayed still stop stopped story stressful study studying such suddenly suggest suit suitable summer sunday sure take taking talk talking team tell ten than thank thanks that the their them then there therefore these they thing things think thinking this those though thought three through thursday ticket time times tired to today together tomorrow too took train trainers transport travel travelling tried trip try trying tuesday turn two typical typically under understand unfortunately until up update urgent us use used useful usual usually very visit visiting voucher wait waiting wake walk want wanted warm was wasn watch water way we wear weather wednesday week weekday weekend weeks well went were what when where whether which while who whole why will win window wireless with without woman won wonderful word words work worked working works workshop worth would wouldn write writing written wrong wrote year years yes yesterday yet you your'
  ).split(' ')
);

// Popularne polskie słowa (bez ogonków też!), żeby wyłapać odpowiedź napisaną po polsku
const COMMON_PL_WORDS = new Set(
  'jestem mam pracy praca dzisiaj jutro piatek poniedzialek wtorek sroda czwartek sobota niedziela bede mozemy mozesz mozna dzieki czesc hej pozdrawiam poniewaz dlatego albo ale bardzo dobrze teraz pozniej spotkanie projekt pisze napisze zrobilem zrobilam jeszcze juz nigdy zawsze trzeba musi mozecie witam prosze przepraszam niestety tutaj tam gdzie kiedy dlaczego'.split(
    ' '
  )
);

// Imiona / nazwy własne, których LanguageTool nie powinien traktować jako błędów ortograficznych
const SAFE_PROPER_NOUNS = new Set([
  'alex',
  'eryk',
  'kasia',
  'marta',
  'marek',
  'piotr',
  'anna',
  'tomek',
  'tom',
  'sara',
  'sarah',
  'chris',
  'ben',
  'claire',
  'liam',
  'julia',
  'kamil',
  'david',
  'warsaw',
  'kraków',
  'krakow',
  'gdansk',
  'gdańsk',
  'poznan',
  'poznań',
  'wroclaw',
  'wrocław',
  'poland',
  'berlin',
  'london',
  'telc',
  'cambridge',
  'pet',
  'b1',
  'kompas',
  'workspace'
]);

const POLISH_TRAPS = [
  {
    id: 'stative_ing',
    regex: /\b(am|is|are|'m|'s|'re)\s+(knowing|understanding|wanting|needing|remembering|preferring|liking)\b/i,
    badLabel: (m) => m[0],
    suggestion: 'I know / understand / need / want',
    message: 'Czasownik stanu z końcówką -ing — po angielsku używamy zwykłego Present Simple (np. „I know”, „I understand”).'
  },
  {
    id: 'didnt_past',
    regex: /\bdidn['’]?t\s+(went|saw|did|had|made|came|took|got|wrote|sent|bought|met|spoke|left|heard|felt|knew)\b/i,
    badLabel: (m) => m[0],
    suggestion: "didn't + 1. forma (np. didn't go)",
    message: 'Po „didn’t” czasownik wraca zawsze do 1. formy (np. „didn’t go / didn’t see”).'
  },
  {
    id: 'doesnt_s',
    regex: /\bdoesn['’]?t\s+(works|goes|needs|wants|likes|speaks|lives|plays|starts|finishes|has)\b/i,
    badLabel: (m) => m[0],
    suggestion: "doesn't + bez -s (np. doesn't work)",
    message: 'Po „doesn’t” czasownik wraca do czystej formy bez końcówki -s.'
  },
  {
    id: 'since_duration',
    regex: /\bsince\s+(\d+|one|two|three|four|five|six|seven|eight|nine|ten|a\s+few|several|many)\s+(day|days|week|weeks|month|months|year|years|hour|hours|minute|minutes)\b/i,
    badLabel: (m) => m[0],
    suggestion: 'for + długość czasu',
    message: 'Przed długością czasu („3 lata / kilka tygodni”) stawiamy „for”, a „since” tylko przed konkretną datą.'
  },
  {
    id: 'modal_to',
    regex: /\b(should|shouldn['’]?t|must|mustn['’]?t|can|cannot|can['’]?t|could|might|would)\s+to\s+[a-z]+\b/i,
    badLabel: (m) => m[0],
    suggestion: 'bez „to” po czasowniku modalnym',
    message: 'Po czasownikach modalnych (should, must, can, could, would) nie dodajemy „to” (np. „should talk”, nie „should to talk”).'
  },
  {
    id: 'if_will',
    regex: /\bif\s+(i|you|we|they|he|she|it)\s+will\b/i,
    badLabel: (m) => m[0],
    suggestion: 'If + Present Simple (bez „will”)',
    message: 'W 1. trybie warunkowym po „if” nie stawiamy „will” — użyj Present Simple.'
  },
  {
    id: 'if_would_be',
    regex: /\bif\s+i\s+would\s+be\b/i,
    badLabel: (m) => m[0],
    suggestion: 'If I were you',
    message: 'Zamiast „If I would be you” naturalny zwrot B1 to „If I were you, I’d...”.'
  },
  {
    id: 'look_forward_inf',
    regex: /\blook(ing)?\s+forward\s+to\s+(see|hear|meet|work|talk|visit|get|receive)\b/i,
    badLabel: (m) => m[0],
    suggestion: 'looking forward to -ing',
    message: 'Po „look forward to” czasownik zawsze dostaje końcówkę -ing (np. „hearing / seeing”).'
  },
  {
    id: 'although_but',
    regex: /\b(although|even though)\b[^.!?\n]{2,90}\bbut\b/i,
    badLabel: (m) => 'Although ... but',
    suggestion: 'użyj samego „Although” LUB „but”',
    message: 'Po „Although / Even though” nie stawiamy już w tym samym zdaniu „but”.'
  },
  {
    id: 'despite_of',
    regex: /\bdespite\s+of\b/i,
    badLabel: (m) => m[0],
    suggestion: 'despite (bez „of”)',
    message: 'Mówimy samo „despite” (bez „of”) albo „in spite of”.'
  },
  {
    id: 'on_photo',
    regex: /\bon\s+(this|the)\s+(photo|picture)\b/i,
    badLabel: (m) => m[0],
    suggestion: 'in this photo / in the picture',
    message: 'Przy opisie zdjęcia zawsze mówimy „in this photo / in the picture” (nigdy „on”).'
  },
  {
    id: 'according_to_me',
    regex: /\baccording\s+to\s+me\b/i,
    badLabel: (m) => m[0],
    suggestion: 'In my opinion / I think',
    message: 'Zamiast „according to me” naturalny angielski to „In my opinion,...”.'
  },
  {
    id: 'have_v2',
    regex: /\b(have|has|'ve)\s+(went|did|saw|wrote|spoke|ate|drove|took|gave|came)\b/i,
    badLabel: (m) => m[0],
    suggestion: 'have/has + 3. forma (gone, done, seen...)',
    message: 'W Present Perfect po „have/has” używamy 3. formy czasownika (np. „have gone / have written”).'
  },
  {
    id: 'lowercase_i',
    regex: /(?:^|[\s(])(i(?:\s|['’](?:m|ve|ll|d)\b|[,.!?]))/,
    badLabel: () => 'małe „i”',
    suggestion: 'wielkie „I” (I / I’m / I’ll)',
    message: 'Zaimek „I” (ja) po angielsku zawsze piszemy wielką literą.'
  },
  {
    id: 'thanks_of',
    regex: /\bthanks\s+of\b/i,
    badLabel: (m) => m[0],
    suggestion: 'thanks for',
    message: 'Poprawny przyimek po „thanks” to „for” („Thanks for your email”).'
  },
  {
    id: 'look_on',
    regex: /\blook(ing|s|ed)?\s+on\s+(his|her|my|the|a)\s+(phone|laptop|screen|computer|watch)\b/i,
    badLabel: (m) => m[0],
    suggestion: 'look at',
    message: '„Patrzeć na coś” po angielsku to „look at” (nie „look on”).'
  },
  {
    id: 'indirect_inversion',
    regex: /\b(could you tell me|do you know)\s+(where|when|what time|how much)\s+(is|are|does|do|will)\s+[a-z]+\b/i,
    badLabel: (m) => m[0],
    suggestion: 'szyk twierdzący po „when/where”',
    message: 'W pytaniu pośrednim po „Could you tell me / Do you know” używamy szyku twierdzącego (bez inwersji).'
  },
  {
    id: 'scary_of',
    regex: /\b(am|was|were|is|are|'m|'re)\s+(a\s+bit\s+|very\s+|really\s+|so\s+|quite\s+)?scary\s+of\b/i,
    badLabel: (m) => m[0],
    suggestion: 'was scared of (bałem się)',
    message: '„I was scary” znaczy „byłem straszny / przerażałem innych”. Gdy Ty się czegoś boisz, używaj „scared of”.'
  },
  {
    id: 'hanging_up_with',
    regex: /\bhang(ing|s)?\s+up\s+with\b/i,
    badLabel: (m) => m[0],
    suggestion: 'hanging out with (spędzać czas) / called (zadzwoniłem)',
    message: '„Hang up” oznacza rozłączyć rozmowę telefoniczną! Spotykanie się ze znajomymi to „hang out with”.'
  }
];

// Wymagania tematyczne i gramatyczne konkretnego modułu 1–12
const MODULE_CHECKS = {
  1: [
    {
      test: (t) => /\b(hi|hello|hey|dear)\b/i.test(t),
      ok: 'Naturalne otwarcie wiadomości do kolegi z zespołu.',
      missing: 'Dodaj krótkie powitanie na początku (np. „Hi Alex,”).'
    },
    {
      test: (t) => /\b(am|is|are|'m|'s|'re)\s+[a-z]{3,}ing\b/i.test(t),
      ok: 'Użyłeś Present Continuous do opisania tego tygodnia.',
      missing: 'Użyj Present Continuous do opisania bieżącego tygodnia (np. „I’m working on...”).'
    },
    {
      test: (t) => /\b(usually|normally|always|every|on fridays?|typically|often|friday|call|meeting|pm|am|morning|afternoon)\b/i.test(t),
      ok: 'Odniosłeś się do piątku / zwykłego grafiku i propozycji rozmowy.',
      missing: 'Odnieś się do piątkowego grafiku (Present Simple) i zaproponuj godzinę rozmowy.'
    }
  ],
  2: [
    {
      test: (t) => /when i opened my bag at the station/i.test(t),
      ok: 'Zacząłeś dokładnie od wymaganego zdania startowego Cambridge B1.',
      missing: 'Zacznij historię dokładnie od podanego zdania: „When I opened my bag at the station, I immediately realised something was wrong.”'
    },
    {
      test: (t) => /\b(was|were)\s+[a-z]{3,}ing\b/i.test(t),
      ok: 'Użyłeś Past Continuous do zbudowania tła historii.',
      missing: 'Dodaj zdanie tła w Past Continuous (np. „While I was running / waiting...”).'
    },
    {
      test: (t) => /\b(suddenly|then|luckily|finally|in the end|after that|later|fortunately)\b/i.test(t),
      ok: 'Świetne łączniki narracyjne (Suddenly / Then / Luckily).',
      missing: 'Dodaj łącznik narracyjny (np. „Suddenly”, „Then”, „Luckily”, „Finally”).'
    }
  ],
  3: [
    {
      test: (t) => /\b(already|just)\b/i.test(t) && /\b(have|has|'ve|'s)\b/i.test(t),
      ok: 'Użyłeś Present Perfect z „already / just”.',
      missing: 'Dodaj zdanie w Present Perfect z „already” lub „just” (np. „I’ve already finished...”).'
    },
    {
      test: (t) => /\b(haven['’]?t|hasn['’]?t|have not|has not)\b[^.!?\n]*\byet\b/i.test(t),
      ok: 'Poprawna konstrukcja „haven’t ... yet” w statusie zadań.',
      missing: 'Dodaj jedną rzecz z „haven’t ... yet” (czego jeszcze nie zdążyłeś zrobić).'
    },
    {
      test: (t) => /\b(send|finish|update|meeting|report|project|tomorrow|today|afternoon|by)\b/i.test(t),
      ok: 'Wiadomość trzyma się tematu statusu projektu.',
      missing: 'Napisz konkretnie o statusie zadań i kiedy wyślesz brakującą część.'
    }
  ],
  4: [
    {
      test: (t) => /\b(sorry|apologise|apologize|afraid)\b/i.test(t),
      ok: 'Kulturalne przeprosiny za zmianę terminu spotkania.',
      missing: 'Dodaj uprzejme przeprosiny za przełożenie rozmowy (np. „Sorry / I’m afraid...”).'
    },
    {
      test: (t) => /\b(i['’]?ll|i will)\s+[a-z]+/i.test(t),
      ok: 'Użyłeś „I’ll” do złożenia obietnicy wysłania notatek.',
      missing: 'Złóż obietnicę przez „I’ll” (np. „I’ll send you the notes earlier”).'
    },
    {
      test: (t) => /\b(let me know|works for you|would .* work|suit you|thursday|friday|wednesday|monday|tuesday|pm|am)\b/i.test(t),
      ok: 'Zaproponowałeś nowe terminy i zapytałeś o dostępność.',
      missing: 'Zaproponuj konkretne nowe terminy i zapytaj, co pasuje Sarze.'
    }
  ],
  5: [
    {
      test: (t) => /\b(mustn['’]?t|must not)\b/i.test(t),
      ok: 'Poprawnie opisałeś zakaz przez „mustn’t”.',
      missing: 'Wyjaśnij komunikat o bibliotece używając „mustn’t”.'
    },
    {
      test: (t) => /\b(don['’]?t|do not|doesn['’]?t)\s+have\s+to\b/i.test(t),
      ok: 'Poprawne użycie „don’t have to” (brak obowiązku rezerwacji).',
      missing: 'Wyjaśnij ofertę siłowni używając „don’t have to”.'
    },
    {
      test: (t) => /\bshould\b/i.test(t),
      ok: 'Naturalna rada z „should” przy informacji o locie.',
      missing: 'Wyjaśnij komunikat o locie używając „should”.'
    }
  ],
  6: [
    {
      test: (t) => /\bif\b[^.!?\n]+\b(will|'ll|won['’]?t)\b/i.test(t) || /\b(will|'ll|won['’]?t)\b[^.!?\n]+\bif\b/i.test(t),
      ok: 'Użyłeś 1. trybu warunkowego (realna konsekwencja).',
      missing: 'Dodaj 1 zdanie w 1. trybie warunkowym (np. „If you work remotely, you’ll save time”).'
    },
    {
      test: (t) => /\bif i were you\b/i.test(t) || /\bif\b[^.!?\n]+\b(would|'d)\b/i.test(t),
      ok: 'Użyłeś 2. trybu warunkowego do doradzenia Tomowi.',
      missing: 'Dodaj radę w 2. trybie warunkowym („If I were you, I’d...”).'
    },
    {
      test: (t) => /\b(remote|home|office|job|work|commute|team)\b/i.test(t),
      ok: 'Tekst odpowiada bezpośrednio na dylemat pracy zdalnej vs biura.',
      missing: 'Odnieś się wprost do dylematu Toma (praca zdalna vs biuro).'
    }
  ],
  7: [
    {
      test: (t) => /\b(although|even though)\b/i.test(t),
      ok: 'Mocny łącznik kontrastu „although / even though”.',
      missing: 'Użyj „although” lub „even though” z pełnym zdaniem.'
    },
    {
      test: (t) => /\b(however|on the other hand|to be honest|because of|overall|in addition)\b/i.test(t),
      ok: 'Użyłeś naturalnych łączników płynności B1.',
      missing: 'Dodaj łącznik typu „however”, „on the other hand”, „because of” lub „to be honest”.'
    },
    {
      test: (t) => /\b(recommend|favourite|favorite|great|love|enjoy|app|series|show|place|trip|hotel|film|movie)\b/i.test(t),
      ok: 'Wyraźne polecenie / opinia zgodna z treścią zadania.',
      missing: 'Wyraźnie poleć wybraną aplikację, serial lub miejsce.'
    }
  ],
  8: [
    {
      test: (t) => /\bnot\s+as\s+stressful\s+as\b/i.test(t),
      ok: 'Zdanie 1 poprawnie używa „not as stressful as”.',
      missing: 'Zdanie 1 powinno zawierać konstrukcję „not as stressful as”.'
    },
    {
      test: (t) => /\bwho\s+speaks\b/i.test(t),
      ok: 'Zdanie 2 poprawnie łączy opis osoby słowem „who”.',
      missing: 'Zdanie 2 powinno używać „who speaks four languages”.'
    },
    {
      test: (t) => /\bthe\s+best\s+book\b/i.test(t),
      ok: 'Zdanie 3 poprawnie używa „the best book”.',
      missing: 'Zdanie 3 powinno zawierać „the best book (that) I have ever read”.'
    }
  ],
  9: [
    {
      test: (t) => /\b(could you tell me|do you know|i['’]?d like to know|i would like to know|i was wondering)\b/i.test(t),
      ok: 'Uprzejme pytania pośrednie w stylu formalnego maila B1.',
      missing: 'Dodaj pytania pośrednie (np. „Could you tell me when...”, „I’d like to know how much...”).'
    },
    {
      test: (t) => /\b(is|are|be)\s+(sent|required|provided|held|published|available|included|given|organised|organized)\b/i.test(t),
      ok: 'Poprawne użycie strony biernej w formalnym zapytaniu.',
      missing: 'Użyj strony biernej (np. „whether the results are sent online”).'
    },
    {
      test: (t) => /\b(exam|b1|register|registration|fee|price|cost|date|results)\b/i.test(t),
      ok: 'Mail dokładnie pokrywa temat rejestracji na egzamin B1.',
      missing: 'Zapytaj konkretnie o termin, opłatę, wyniki online i rejestrację na egzamin.'
    }
  ],
  10: [
    {
      test: (t) => /\b(hi|hello|hey)\b/i.test(t),
      ok: 'Przyjazne otwarcie maila dla Cambridge PET Part 1.',
      missing: 'Zacznij maila od przyjaznego powitania (np. „Hi Chris,”).'
    },
    {
      test: (t) => /\b(train|car)\b/i.test(t) && /\b(because|since|more|easier|faster|cheaper|prefer|better)\b/i.test(t),
      ok: 'Wybrałeś transport (pociąg / auto) i podałeś uzasadnienie.',
      missing: 'Wybierz pociąg albo auto i krótko uzasadnij dlaczego.'
    },
    {
      test: (t) => /\?/.test(t),
      ok: 'Zadałeś konkretne pytanie zwrotne (punkt 4 z polecenia).',
      missing: 'Dodaj konkretne pytanie do Chrisa (z pytajnikiem „?”).'
    }
  ],
  11: [
    {
      test: (t) => /\b(mug|voucher|bookshop|dinner|meal)\b/i.test(t),
      ok: 'Odniosłeś się bezpośrednio do konkretnych opcji prezentu.',
      missing: 'Porównaj przynajmniej 2 opcje z zadania (mug / voucher / dinner).'
    },
    {
      test: (t) => /\b(on the other hand|however|although|personally|i['’]?d go with|what do you think|shall we)\b/i.test(t),
      ok: 'Świetne zwroty dyskusyjne do Speaking Part 3.',
      missing: 'Użyj zwrotu dyskusyjnego (np. „Personally, I’d go with...”, „On the other hand...”, „Shall we...?”).'
    }
  ],
  12: [
    {
      test: (t) => t.trim().split(/\n+/).filter((l) => l.trim().length > 0).length >= 2,
      ok: 'Przejrzysty podział na tytuł / akapity (wysoko oceniane w PET Part 2).',
      missing: 'Podziel artykuł na krótki tytuł i 2–3 akapity.'
    },
    {
      test: (t) => /\b(however|although|overall|in addition|because|firstly|finally|personally)\b/i.test(t),
      ok: 'Użyłeś naturalnych łączników spójności B1.',
      missing: 'Dodaj min. 2 łączniki (np. „although”, „however”, „overall”, „in addition”).'
    },
    {
      test: (t) => /\b(recommend|worth|try|should|learn|learning|english|skill|motivated|motivation)\b/i.test(t),
      ok: 'Artykuł odpowiada na pytania o naukę nowej umiejętności i polecenie metody.',
      missing: 'Odnieś się do umiejętności, motywacji i krótkiej rekomendacji dla innych.'
    }
  ]
};

const B1_CONNECTORS = [
  'because',
  'however',
  'although',
  'even though',
  'while',
  'so',
  'but',
  'therefore',
  'overall',
  'on the other hand',
  'in addition',
  'actually',
  'personally',
  'luckily',
  'suddenly',
  'then',
  'finally'
];

function extractAlphaWords(text) {
  return (String(text || '').toLowerCase().match(/[a-ząćęłńóśźż']+/gi) || [])
    .map((w) => w.replace(/^'+|'+$/g, ''))
    .filter(Boolean);
}

/**
 * Verifies offline that the text is genuinely written in English (not Polish, not gibberish, not copy-paste spam).
 */
export function verifyEnglishSanity(rawText) {
  const text = String(rawText || '').trim();
  const words = extractAlphaWords(text);
  if (words.length === 0) {
    return { ok: false, reason: 'Pole jest puste — napisz odpowiedź po angielsku.', enRatio: 0 };
  }

  // 1. Detect Polish diacritics or predominantly Polish vocabulary
  const hasPolishDiacritics = /[ąćęłńóśźż]/i.test(text);
  let plHits = 0;
  let enHits = 0;
  let gibberishHits = 0;

  for (const rawWord of words) {
    const clean = rawWord.replace(/['’](s|m|re|ve|ll|d|t)$/i, '');
    if (COMMON_PL_WORDS.has(rawWord) || COMMON_PL_WORDS.has(clean)) plHits += 1;

    const looksEnglish =
      COMMON_EN_WORDS.has(rawWord) ||
      COMMON_EN_WORDS.has(clean) ||
      SAFE_PROPER_NOUNS.has(clean) ||
      /^[a-z]{3,}(ing|ed|ly|tion|ment|ness|able|ful|less|er|est|ies|es|s)$/.test(clean);

    if (looksEnglish) enHits += 1;

    // Repeated 4+ identical letters or consonant-only mash (e.g. "asdfgh", "zzzzz", "qwrty")
    if (
      /(.)\1{3,}/.test(clean) ||
      (clean.length >= 5 && !/[aeiouy]/i.test(clean)) ||
      /^[qwertyuiopasdfghjklzxcvbnm]{14,}$/i.test(clean)
    ) {
      gibberishHits += 1;
    }
  }

  const enRatio = enHits / words.length;
  const plRatio = plHits / words.length;
  const uniqueRatio = new Set(words).size / words.length;

  // Check for mostly Polish text (allow an occasional Polish proper name like Kraków/Eryk!)
  if ((hasPolishDiacritics && enRatio < 0.45) || (plHits >= 3 && plRatio >= 0.25 && enRatio < 0.5)) {
    return {
      ok: false,
      reason: 'Wygląda na to, że tekst jest napisany po polsku — zadanie B1 wymaga odpowiedzi po angielsku.',
      enRatio
    };
  }

  if (gibberishHits >= 2 || (words.length >= 6 && enRatio < 0.38)) {
    return {
      ok: false,
      reason: 'Tekst zawiera zbyt wiele nierozpoznanych słów — napisz pełne, zrozumiałe zdania po angielsku.',
      enRatio
    };
  }

  if (words.length >= 18 && uniqueRatio < 0.38) {
    return {
      ok: false,
      reason: 'Zbyt dużo powtórzeń tych samych słów — rozwiń wypowiedź różnymi zdaniami.',
      enRatio
    };
  }

  return { ok: true, reason: null, enRatio, uniqueRatio };
}

/**
 * Optional live grammar & spelling check via public LanguageTool API (CORS-friendly, 3.5s timeout).
 * Gracefully returns { available: false, matches: [] } if offline or rate-limited.
 */
export async function checkWithLanguageTool(rawText, accent = 'en-GB') {
  const text = String(rawText || '').trim();
  if (!text || typeof fetch !== 'function') {
    return { available: false, matches: [] };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);

  try {
    const params = new URLSearchParams();
    params.set('text', text);
    params.set('language', accent === 'en-US' ? 'en-US' : 'en-GB');
    params.set('disabledRules', 'WHITESPACE_RULE,CONSECUTIVE_SPACES,OXFORD_SPELLING_Z_NOT_S');

    const res = await fetch('https://api.languagetool.org/v2/check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString(),
      signal: controller.signal
    });

    clearTimeout(timer);
    if (!res.ok) return { available: false, matches: [] };

    const data = await res.json();
    const rawMatches = Array.isArray(data?.matches) ? data.matches : [];

    // Filter out benign proper names (Polish first names, cities, greetings) so users aren't penalized for signing "Best, Eryk"
    const cleaned = [];
    for (const m of rawMatches) {
      const offset = Number(m.offset) || 0;
      const len = Number(m.length) || 0;
      const badFragment = text.slice(offset, offset + len).trim();
      const ruleId = String(m.rule?.id || '');
      const issueType = String(m.rule?.issueType || '');
      const isSpelling = ruleId.includes('MORFOLOGIK') || issueType === 'misspelling';

      if (isSpelling) {
        const lowerFrag = badFragment.toLowerCase();
        if (SAFE_PROPER_NOUNS.has(lowerFrag)) continue;
        // Skip capitalized single-word proper name immediately after greeting/sign-off (e.g. "Hi Tomek", "Best, Kasia")
        const before = text.slice(Math.max(0, offset - 20), offset);
        if (/^[A-ZĄĆĘŁŃÓŚŹŻ][a-ząćęłńóśźż]{2,}$/.test(badFragment) && /(hi|hello|hey|dear|best|regards|cheers|love|sincerely)[,\s]+$/i.test(before)) {
          continue;
        }
      }

      const topSuggestion = m.replacements?.[0]?.value || '';
      cleaned.push({
        source: isSpelling ? 'spelling' : 'grammar',
        bad: badFragment,
        suggestion: topSuggestion,
        message: m.shortMessage || m.message || 'Sprawdź poprawność tego fragmentu.'
      });
    }

    return { available: true, matches: cleaned };
  } catch {
    clearTimeout(timer);
    return { available: false, matches: [] };
  }
}

/**
 * Full B1 Evaluation (Async):
 * 1) Fast offline English sanity guard (rejects empty / Polish / gibberish before spending API calls)
 * 2) If user configured a Gemini API key in Opcje -> true Cambridge B1 AI Examiner (meaning, tenses, style, rewrite!)
 * 3) Graceful fallback -> LanguageTool spelling/grammar + local B1 Coach
 */
export async function evaluateWriting(mod, rawText, options = {}) {
  const { accent = 'en-GB', onlineCheck = true } = options;
  const text = String(rawText || '').trim();
  const wordCount = countWritingWords(text);
  const sentenceCount = countSentences(text);
  const target = mod.b1Task?.wordTarget || { min: 50, max: 100 };

  // 1. Sanity / English language check (works 100% offline!)
  const sanity = verifyEnglishSanity(text);
  if (!sanity.ok) {
    return {
      score: 0,
      passThreshold: PASS_THRESHOLD,
      passed: false,
      wordCount,
      sentenceCount,
      wordStatus: wordCount === 0 ? 'empty' : 'invalid',
      usedAiExaminer: false,
      aiFallbackNotice: '',
      usedOnlineChecker: false,
      levelBadge: 'Do poprawy — najpierw napisz tekst po angielsku',
      rubric: {
        task: { label: 'Zadanie i struktury', score: 0, max: 30 },
        language: { label: 'Poprawność angielska', score: 0, max: 30 },
        length: { label: 'Długość B1', score: 0, max: 20 },
        cohesion: { label: 'Spójność i zdania', score: 0, max: 20 }
      },
      strengths: [],
      issues: [{ source: 'language', message: sanity.reason }]
    };
  }

  // 2. Primary Path: Real Cambridge B1 AI Examiner (Google Gemini BYOK)
  let aiFallbackNotice = '';
  if (onlineCheck && hasGeminiApiKey()) {
    const aiRes = await evaluateWritingWithGemini(mod, text, { accent });
    if (aiRes.ok && aiRes.evaluation) {
      return aiRes.evaluation;
    }
    aiFallbackNotice = aiRes.error || 'Chwilowy brak połączenia z Gemini — użyto sprawdzacza zapasowego.';
  }

  // 3. Fallback Path: LanguageTool spelling/grammar + Local B1 Coach
  const lt = onlineCheck ? await checkWithLanguageTool(text, accent) : { available: false, matches: [] };

  const strengths = [];
  const issues = [];

  // --- Dimension A: Length (max 20 pkt) ---
  let lengthScore = 20;
  let wordStatus = 'ok';
  const minPassWords = Math.max(15, Math.round(target.min * 0.72));

  if (wordCount < minPassWords) {
    wordStatus = 'short';
    lengthScore = Math.max(4, Math.round((wordCount / target.min) * 14));
    issues.push({
      source: 'length',
      message: `Tekst jest jeszcze za krótki (${wordCount} słów, cel: ${target.min}–${target.max}). Dopisz ok. ${target.min - wordCount} słów, żeby rozwinąć wszystkie punkty zadania.`
    });
  } else if (wordCount < target.min) {
    wordStatus = 'slightly_short';
    lengthScore = 14;
    issues.push({
      source: 'length',
      message: `Blisko celu (${wordCount} z ${target.min}–${target.max} słów) — dopisanie 1 zdania podbije wynik długości do maksimum.`
    });
  } else if (wordCount > target.max + 35) {
    wordStatus = 'long';
    lengthScore = 16;
    strengths.push(`Bogata wypowiedź (${wordCount} słów) — świetnie, że swobodnie rozwijasz myśl.`);
    issues.push({
      source: 'length',
      message: `Na egzaminie B1 lepiej trzymać się okolic ${target.min}–${target.max} słów, żeby uniknąć niepotrzebnych potknięć.`
    });
  } else {
    strengths.push(`Idealna długość pod egzamin B1 (${wordCount} słów · cel ${target.min}–${target.max}).`);
  }

  // --- Dimension B: Module Task Achievement & Structures (max 30 pkt) ---
  const modRules = MODULE_CHECKS[mod.id] || [];
  let modHits = 0;
  for (const rule of modRules) {
    if (rule.test(text)) {
      modHits += 1;
      strengths.push(rule.ok);
    } else {
      issues.push({ source: 'module', message: rule.missing });
    }
  }
  const taskScore = modRules.length ? Math.round((modHits / modRules.length) * 30) : 25;

  // --- Dimension C: Accuracy — Polish Traps + Online LanguageTool (max 30 pkt) ---
  let languageScore = 30;
  const seenBad = new Set();

  // Polish-trap detector
  let trapCount = 0;
  const trappedSpans = [];
  for (const trap of POLISH_TRAPS) {
    const m = trap.regex.exec(text);
    if (m) {
      trapCount += 1;
      const bad = trap.badLabel(m);
      const rawMatched = String(m[0] || '').trim().toLowerCase();
      seenBad.add(bad.toLowerCase());
      if (rawMatched) {
        seenBad.add(rawMatched);
        trappedSpans.push(rawMatched);
      }
      if (trap.id === 'lowercase_i') seenBad.add('i');
      languageScore -= 7;
      issues.unshift({
        source: 'trap',
        bad,
        suggestion: trap.suggestion,
        message: trap.message
      });
    }
  }

  // Online LanguageTool matches (avoid duplicating what Polish-trap already flagged)
  let ltCount = 0;
  if (lt.available) {
    for (const lm of lt.matches) {
      const lmLower = String(lm.bad || '').trim().toLowerCase();
      if (
        lmLower &&
        (seenBad.has(lmLower) || trappedSpans.some((sp) => sp.includes(lmLower) || lmLower.includes(sp)))
      ) {
        continue;
      }
      ltCount += 1;
      languageScore -= lm.source === 'spelling' ? 4 : 6;
      if (ltCount <= 5) {
        issues.unshift({
          source: lm.source,
          bad: lm.bad,
          suggestion: lm.suggestion,
          message:
            lm.source === 'spelling'
              ? `Literówka w słowie „${lm.bad}”${lm.suggestion ? ` → sprawdź „${lm.suggestion}”` : ''}.`
              : `${lm.message}${lm.suggestion ? ` (propozycja: „${lm.suggestion}”)` : ''}`
        });
      }
    }
    if (lt.matches.length === 0 && trapCount === 0) {
      strengths.push('Korektor gramatyki i pisowni nie wykrył błędów — bardzo czysty angielski!');
    }
  } else {
    // Offline fallback slight sanity adjustment if English word ratio is mediocre
    if (sanity.enRatio < 0.55) {
      languageScore -= 10;
      issues.push({
        source: 'language',
        message: 'Kilka słów wygląda na literówki lub nienaturalne formy — sprawdź pisownię kluczowych słów.'
      });
    } else if (trapCount === 0) {
      strengths.push('Brak typowych polskich kalek gramatycznych w tym tekście.');
    }
  }
  languageScore = Math.max(0, Math.min(30, languageScore));

  // --- Dimension D: Cohesion & Sentence Structure (max 20 pkt) ---
  let cohesionScore = 0;
  const lower = text.toLowerCase();
  const usedConnectors = B1_CONNECTORS.filter((c) => new RegExp(`\\b${c}\\b`, 'i').test(lower));
  const startsUpper = /^[A-Z]/.test(text);
  const hasPunctuation = /[.!?]/.test(text);

  if (sentenceCount >= 3) cohesionScore += 8;
  else if (sentenceCount >= 2) cohesionScore += 5;
  else {
    cohesionScore += 2;
    issues.push({ source: 'cohesion', message: 'Podziel wypowiedź na min. 3 pełne zdania z kropkami lub pytajnikami.' });
  }

  if (usedConnectors.length >= 2) {
    cohesionScore += 7;
    strengths.push(`Dobra spójność i łączniki (${usedConnectors.slice(0, 3).join(', ')}).`);
  } else if (usedConnectors.length === 1) {
    cohesionScore += 4;
  } else {
    issues.push({ source: 'cohesion', message: 'Dodaj choć 1–2 łączniki (np. „because”, „but”, „so”, „however”), żeby zdania płynęły naturalnie.' });
  }

  if (startsUpper && hasPunctuation) cohesionScore += 5;
  else {
    cohesionScore += 2;
    issues.push({ source: 'cohesion', message: 'Pamiętaj o wielkiej literze na początku zdań i znakach interpunkcyjnych na końcu.' });
  }

  cohesionScore = Math.max(0, Math.min(20, cohesionScore));

  const totalScore = Math.max(0, Math.min(100, taskScore + languageScore + lengthScore + cohesionScore));

  // Hard pass criteria (real exam logic: must score >= 70/100 AND not be way too short AND not fail accuracy badly)
  const passed =
    totalScore >= PASS_THRESHOLD &&
    wordCount >= minPassWords &&
    languageScore >= 14 &&
    modHits >= Math.max(1, Math.ceil(modRules.length * 0.5));

  let levelBadge = '';
  if (passed && totalScore >= 88) {
    levelBadge = 'Świetny wynik B1 — zaliczone!';
  } else if (passed) {
    levelBadge = 'Przeszło próg B1 — zaliczone!';
  } else {
    levelBadge = 'Jeszcze chwila — popraw zaznaczone punkty';
  }

  return {
    score: totalScore,
    passThreshold: PASS_THRESHOLD,
    passed,
    wordCount,
    sentenceCount,
    wordStatus,
    usedAiExaminer: false,
    aiFallbackNotice,
    usedOnlineChecker: lt.available,
    levelBadge,
    rubric: {
      task: { label: 'Zadanie i moduł', score: taskScore, max: 30 },
      language: { label: 'Poprawność', score: languageScore, max: 30 },
      length: { label: 'Długość B1', score: lengthScore, max: 20 },
      cohesion: { label: 'Spójność', score: cohesionScore, max: 20 }
    },
    strengths: strengths.slice(0, 4),
    issues: issues.slice(0, 5)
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
