import { MODULES_PART_1 } from './modules-part1.js';
import { MODULES_PART_2 } from './modules-part2.js';
import { MIX_EXTRAS_BY_MODULE, getMixExtras } from './mix-content.js';

export { MIX_EXTRAS_BY_MODULE, getMixExtras };

export const PHASES = [
  {
    id: 1,
    kicker: 'Etap 1 z 4',
    title: 'Porządek w czasach',
    goal: 'Koniec z mgłą między teraźniejszością, przeszłością a Present Perfect.'
  },
  {
    id: 2,
    kicker: 'Etap 2 z 4',
    title: 'Przyszłość, decyzje i naturalny ton',
    goal: 'Plany, uprzejme prośby, rady i tryby warunkowe bez zgadywania.'
  },
  {
    id: 3,
    kicker: 'Etap 3 z 4',
    title: 'Płynność i przełamanie blokady',
    goal: 'Łączniki, zdania złożone, opisywanie słów i profesjonalne pytania.'
  },
  {
    id: 4,
    kicker: 'Etap 4 z 4',
    title: 'Gotowość do egzaminu B1',
    goal: 'Wzory maili ~100 słów, formuła Speaking Part 2/3 i strategia PET / TELC.'
  }
];

export const MODULES = [...MODULES_PART_1, ...MODULES_PART_2];

// 70% cichej pracy (4 kroki) + 30% mówienia na głos (domyka moduł na 100%)
export const MODULE_STEPS = [
  {
    key: 'cheat',
    title: 'Ściągawka w 2 minuty',
    short: 'Ściągawka',
    mode: 'work',
    weight: 15,
    duration: '2 min',
    desc: 'Zasada po polsku + 3 pułapki Polaków'
  },
  {
    key: 'cards',
    title: 'Fiszki zdaniowe (SRS)',
    short: 'Fiszki',
    mode: 'work',
    weight: 15,
    duration: '3 min',
    desc: 'Pełne życiowe zdania — zapis po każdej karcie'
  },
  {
    key: 'drill',
    title: 'Trening Miks (Quiz, Szyk, Czat, Reading)',
    short: 'Trening Miks',
    mode: 'work',
    weight: 20,
    duration: '5 min',
    desc: 'Różnorodny trening kciukiem bez nudy — przerywalny w każdej sekundzie'
  },
  {
    key: 'b1task',
    title: 'Zadanie pisemne B1',
    short: 'Zadanie B1',
    mode: 'work',
    weight: 20,
    duration: '6 min',
    desc: 'Krótki mail / wypowiedź na telefonie — szkic zapisuje się automatycznie'
  },
  {
    key: 'speaking',
    title: 'Shadowing i mówienie 60s',
    short: 'Mówienie',
    mode: 'home',
    weight: 30,
    duration: '8 min',
    desc: 'Odsłuch i mówienie na głos — domyka moduł na zielone 100%'
  }
];

export function getModuleById(id) {
  return MODULES.find((m) => m.id === Number(id)) || MODULES[0];
}

export function getAllCards() {
  const list = [];
  for (const mod of MODULES) {
    for (const card of mod.cards) {
      list.push({
        ...card,
        moduleId: mod.id,
        moduleCode: mod.code,
        moduleTitle: mod.title
      });
    }
  }
  return list;
}

/**
 * Resolves any stable exercise ID (used by the Weak-Points Error Tracker) back into a
 * ready-to-render item object so mistakes persist reliably across reloads and backups.
 */
export function getExerciseById(itemId) {
  if (!itemId || typeof itemId !== 'string') return null;

  // 1. Flashcards: card_<cardId>
  if (itemId.startsWith('card_')) {
    const rawId = itemId.slice(5);
    for (const mod of MODULES) {
      const card = mod.cards.find((c) => c.id === rawId);
      if (card) {
        return {
          id: itemId,
          kind: 'card',
          moduleId: mod.id,
          moduleCode: mod.code,
          data: { ...card, moduleId: mod.id, moduleCode: mod.code }
        };
      }
    }
    return null;
  }

  // 2. Module Quiz: q_<modId>_<idx>
  const qMatch = /^q_(\d+)_(\d+)$/.exec(itemId);
  if (qMatch) {
    const mod = MODULES.find((m) => m.id === Number(qMatch[1]));
    const q = mod?.quiz?.[Number(qMatch[2])];
    if (mod && q) {
      return { id: itemId, kind: 'quiz', moduleId: mod.id, moduleCode: mod.code, data: q };
    }
    return null;
  }

  // 3. Sentence Builder: b_<modId>_<idx>
  const bMatch = /^b_(\d+)_(\d+)$/.exec(itemId);
  if (bMatch) {
    const mod = MODULES.find((m) => m.id === Number(bMatch[1]));
    const puzzle = mod?.builders?.[Number(bMatch[2])];
    if (mod && puzzle) {
      return { id: itemId, kind: 'builder', moduleId: mod.id, moduleCode: mod.code, data: puzzle };
    }
    return null;
  }

  // 4. Mix extras: chat, errorSpot, reading
  for (const mod of MODULES) {
    const extras = MIX_EXTRAS_BY_MODULE[mod.id];
    if (!extras) continue;

    const chatItem = extras.chat?.find((c) => c.id === itemId);
    if (chatItem) {
      return { id: itemId, kind: 'chat', moduleId: mod.id, moduleCode: mod.code, data: chatItem };
    }

    const errItem = extras.errorSpot?.find((e) => e.id === itemId);
    if (errItem) {
      return { id: itemId, kind: 'errorSpot', moduleId: mod.id, moduleCode: mod.code, data: errItem };
    }

    if (extras.reading?.questions) {
      const rq = extras.reading.questions.find((q) => q.id === itemId);
      if (rq) {
        return {
          id: itemId,
          kind: 'reading',
          moduleId: mod.id,
          moduleCode: mod.code,
          data: {
            title: extras.reading.title,
            tag: extras.reading.tag,
            passage: extras.reading.passage,
            question: rq
          }
        };
      }
    }
  }

  return null;
}

export const PHRASEBOOK = [
  {
    id: 'fillers',
    title: 'Kupowanie czasu w rozmowie (zamiast „yyy...”)',
    badge: 'Mówienie',
    items: [
      { en: "That's a good question — let me think for a second.", pl: 'To dobre pytanie — daj mi sekundę do namysłu.' },
      { en: 'To be honest, I have mixed feelings about it.', pl: 'Szczerze mówiąc, mam mieszane uczucia.' },
      { en: 'Well, basically, what I mean is...', pl: 'Cóż, zasadniczo chodzi mi o to, że...' },
      { en: 'Actually, come to think of it...', pl: 'Właściwie, jak tak teraz o tym myślę...' },
      { en: "I'm not 100% sure, but I'd say that...", pl: 'Nie jestem na 100% pewien, ale powiedziałbym, że...' },
      { en: 'How should I put this...?', pl: 'Jak by to ująć...?' }
    ]
  },
  {
    id: 'opinions',
    title: 'Opinie i dyskusja (B1 Speaking Part 3 & 4)',
    badge: 'Egzamin B1',
    items: [
      { en: 'From my point of view, the biggest advantage is...', pl: 'Z mojego punktu widzenia największą zaletą jest...' },
      { en: "That's a fair point, although...", pl: 'To słuszna uwaga, chociaż...' },
      { en: 'I completely agree, especially because...', pl: 'Całkowicie się zgadzam, szczególnie dlatego że...' },
      { en: 'I see what you mean, but on the other hand...', pl: 'Rozumiem, o co Ci chodzi, ale z drugiej strony...' },
      { en: 'What do you reckon? Shall we go with this one?', pl: 'Jak sądzisz? Wybieramy tę opcję?' },
      { en: "It's a kind of thing you use for...", pl: 'To taki rodzaj rzeczy, której używa się do... (ratunek bez słowa)' }
    ]
  },
  {
    id: 'photo',
    title: 'Formuła na opis zdjęcia (B1 Speaking Part 2)',
    badge: 'Egzamin B1',
    items: [
      { en: 'In this photo, I can see...', pl: 'Na tym zdjęciu widzę... (ZAWSZE „in”, nigdy „on”)' },
      { en: 'In the foreground / on the left-hand side...', pl: 'Na pierwszym planie / po lewej stronie...' },
      { en: 'In the background, there seems to be...', pl: 'W tle wydaje się być...' },
      { en: 'They are smiling and seem to be enjoying themselves.', pl: 'Uśmiechają się i wyglądają, jakby świetnie się bawili.' },
      { en: 'Judging by their clothes, it might be autumn.', pl: 'Sądząc po ich ubraniach, może być jesień.' },
      { en: 'Overall, the atmosphere looks really warm and friendly.', pl: 'Ogólnie atmosfera wygląda na bardzo ciepłą i przyjazną.' }
    ]
  },
  {
    id: 'emails',
    title: 'Maile i wiadomości (Praca + B1 Writing Part 1)',
    badge: 'Praca / Mail',
    items: [
      { en: 'Thanks for getting back to me so quickly.', pl: 'Dzięki za tak szybką odpowiedź.' },
      { en: 'Just a quick update on...', pl: 'Tylko krótka aktualizacja w sprawie...' },
      { en: "I'm afraid I won't be able to make it on Thursday.", pl: 'Obawiam się, że nie dam rady w czwartek.' },
      { en: 'Would Friday morning work for you instead?', pl: 'Czy piątek rano pasowałby Ci zamiast tego?' },
      { en: 'Could you please confirm if everything looks good?', pl: 'Czy mógłbyś potwierdzić, czy wszystko wygląda dobrze?' },
      { en: 'I look forward to hearing from you. Best regards,', pl: 'Czekam na odpowiedź. Pozdrawiam serdecznie,' }
    ]
  }
];

export const CURATED_MATERIALS = [
  {
    id: 'res_bbc_6min',
    category: 'home',
    categoryLabel: 'W domu · Odsłuch',
    title: 'BBC Learning English — 6 Minute English',
    level: 'A2+ → B1',
    duration: '6 min / odcinek',
    why: 'Złoty standard do słuchania w domu: wyraźny angielski, aktualne tematy, gotowa transkrypcja i lista słówek pod każdym odcinkiem.',
    howToUse: 'Odsłuchaj raz bez tekstu, drugi raz z transkrypcją, a na końcu zatrzymuj co zdanie i powtarzaj 1 minutę na głos.',
    url: 'https://www.bbc.co.uk/learningenglish/english/features/6-minute-english'
  },
  {
    id: 'res_bc_listen',
    category: 'home',
    categoryLabel: 'W domu · Odsłuch',
    title: 'British Council LearnEnglish — B1 Listening',
    level: 'B1',
    duration: '10–15 min',
    why: 'Krótkie rozmowy z życia i pracy (spotkania, wywiady, zakupy) dopasowane dokładnie do poziomu B1 z interaktywnymi pytaniami.',
    howToUse: 'Wybierz 1 lekcję w domu 2–3 razy w tygodniu i zrób zadania „Check your understanding”.',
    url: 'https://learnenglish.britishcouncil.org/skills/listening/b1-listening'
  },
  {
    id: 'res_elllo',
    category: 'home',
    categoryLabel: 'W domu · Odsłuch',
    title: 'ELLLO — Naturalne dialogi (Level 3–4)',
    level: 'A2+ / B1',
    duration: '3–5 min',
    why: 'Autentyczne, krótkie rozmowy ludzi z różnych krajów (UK, USA, Australia, Europa) z pełnym tekstem i quizem.',
    howToUse: 'Świetne do oswojenia się z różnymi akcentami — dokładnie jak na egzaminie B1.',
    url: 'https://www.elllo.org/english/levels/index.htm'
  },
  {
    id: 'res_youglish',
    category: 'home',
    categoryLabel: 'W domu · Wymowa',
    title: 'YouGlish — Wymowa fraz w prawdziwych filmach',
    level: 'Dowolny',
    duration: '1–2 min',
    why: 'Wpisujesz dowolną frazę (np. „as soon as” albo „depends on”) i słyszysz ją od razu w dziesiątkach naturalnych wypowiedzi.',
    howToUse: 'Używaj, gdy chcesz usłyszeć melodię i rytm trudniejszego zwrotu z fiszek.',
    url: 'https://youglish.com/'
  },
  {
    id: 'res_bc_read',
    category: 'work',
    categoryLabel: 'W pracy · Cicho',
    title: 'British Council LearnEnglish — B1 Reading',
    level: 'B1',
    duration: '5–8 min',
    why: 'Krótkie teksty, maile i artykuły dokładnie na poziomie B1 z klikanymi zadaniami sprawdzającymi — całkowicie po cichu.',
    howToUse: 'Idealne na 5-minutową przerwę na iPhonie bez włączania dźwięku.',
    url: 'https://learnenglish.britishcouncil.org/skills/reading/b1-reading'
  },
  {
    id: 'res_nil',
    category: 'work',
    categoryLabel: 'W pracy · Cicho',
    title: 'News in Levels (Poziom 2 i 3)',
    level: 'A2+ → B1',
    duration: '2–3 min',
    why: 'Króciutkie wiadomości ze świata napisane w 3 stopniach trudności. Czytasz bez szukania w słowniku co 5 sekund.',
    howToUse: 'Czytaj najpierw Level 2 (płynnie), a gdy jest łatwy — przełącz na Level 3.',
    url: 'https://www.newsinlevels.com/'
  },
  {
    id: 'res_cambridge_pet',
    category: 'exam',
    categoryLabel: 'Pod egzamin B1',
    title: 'Cambridge English — B1 Preliminary (Oficjalne arkusze)',
    level: 'B1 (PET)',
    duration: 'Arkusze PDF + Audio',
    why: 'Oficjalne, w 100% darmowe testy próbne i oficjalna lista słówek B1 Preliminary prosto od Cambridge.',
    howToUse: 'Sięgnij po pierwszy próbny arkusz po ukończeniu Etapu 3 (Modułu 9), żeby zobaczyć realny format egzaminu.',
    url: 'https://www.cambridgeenglish.org/exams-and-tests/preliminary/preparation/'
  },
  {
    id: 'res_telc_b1',
    category: 'exam',
    categoryLabel: 'Pod egzamin B1',
    title: 'TELC English B1 — Oficjalny arkusz próbny',
    level: 'B1 (TELC)',
    duration: 'Mock Test PDF',
    why: 'Jeśli rozważasz certyfikat TELC B1 (często honorowany na studiach i w urzędach w Europie), tu zobaczysz dokładny format zadań.',
    howToUse: 'Przejrzyj sekcję „Language Elements” i „Writing” po ukończeniu Modułu 10.',
    url: 'https://www.telc.net/en/language-examinations/certificate-exams/english/telc-english-b1/'
  }
];

// Realistyczny 10-pytaniowy Checkpoint B1 (miks: Reading Signs, Grammar-in-Use, Communication)
export const B1_MOCK_QUESTIONS = [
  {
    section: 'Reading · Znak / Komunikat',
    prompt: 'Notice in a café: „Free Wi-Fi for customers only. Ask at the counter for today’s code.” Co jest prawdą?',
    options: [
      'Anyone passing by can use the Wi-Fi without asking.',
      'You need to buy something and ask staff to get the password.',
      'The Wi-Fi password never changes.'
    ],
    answer: 1,
    explanation: '„For customers only” = dla klientów, „today’s code” = hasło zmienia się codziennie i dostajesz je przy ladzie.'
  },
  {
    section: 'Grammar · Czasy',
    prompt: "I've worked in this department ___ nearly three years.",
    options: ['since', 'for', 'from'],
    answer: 1,
    explanation: '„Nearly three years” to odcinek czasu, więc używamy „for” z Present Perfect.'
  },
  {
    section: 'Grammar · Czasowniki stanu',
    prompt: 'Sorry, I ___ what you are trying to say — could you give an example?',
    options: ["am not understanding", "don't understand", "didn't understood"],
    answer: 1,
    explanation: '„Understand” to czasownik stanu — nie występuje w Present Continuous.'
  },
  {
    section: 'Grammar · Modalne',
    prompt: 'Parking at the mall is free after 6 p.m., so we ___ pay anything tonight.',
    options: ["mustn't", "don't have to", "shouldn't"],
    answer: 1,
    explanation: 'Brak obowiązku („nie musimy płacić”) to zawsze „don’t have to”.'
  },
  {
    section: 'Grammar · Tryby warunkowe',
    prompt: 'If I ___ closer to the office, I would walk to work every day.',
    options: ['lived', 'would live', 'live'],
    answer: 0,
    explanation: '2. tryb warunkowy (gdybanie): If + Past Simple (lived), ... would + bezokolicznik.'
  },
  {
    section: 'Grammar · Łączniki',
    prompt: '___ the heavy rain, over two hundred people attended the outdoor concert.',
    options: ['Although', 'Despite', 'However'],
    answer: 1,
    explanation: 'Przed grupą rzeczownikową („the heavy rain”) używamy „Despite”.'
  },
  {
    section: 'Grammar · Pytania pośrednie',
    prompt: 'Excuse me, could you tell me what time ___?',
    options: ['does the museum close', 'closes the museum', 'the museum closes'],
    answer: 2,
    explanation: 'W pytaniu pośrednim po „what time” wraca zwykły szyk twierdzący: „the museum closes”.'
  },
  {
    section: 'Grammar · Strona bierna',
    prompt: 'Over fifty emails ___ by our support team before lunchtime yesterday.',
    options: ['answered', 'were answered', 'are answered'],
    answer: 1,
    explanation: 'Maile zostały obsłużone wczoraj — strona bierna w Past Simple: „were answered”.'
  },
  {
    section: 'Communication · Maile B1',
    prompt: 'Your friend invites you to dinner, but you are busy. Which reply is most natural?',
    options: [
      "I'm afraid I can't make it on Friday. How about meeting next week instead?",
      'I cannot come. I suggest to meet next week.',
      'I look forward to see you next week, maybe.'
    ],
    answer: 0,
    explanation: '„I’m afraid I can’t make it” + „How about + -ing” to naturalna, bezbłędna odpowiedź B1.'
  },
  {
    section: 'Reading · Parafraza B1',
    prompt: 'Email snippet: „Please confirm your attendance by Wednesday at the latest, otherwise we will give your seat to someone on the waiting list.”',
    options: [
      'You can decide on Thursday whether you want to come.',
      'If you do not reply by Wednesday, you may lose your place.',
      'There are plenty of empty seats available.'
    ],
    answer: 1,
    explanation: '„By Wednesday at the latest” = najpóźniej do środy; „otherwise” = w przeciwnym razie stracisz miejsce.'
  }
];
