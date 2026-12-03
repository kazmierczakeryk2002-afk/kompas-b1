// Etap 1 (Moduły 1–3) i Etap 2 (Moduły 4–6) — Kompletny program A2+ → B1

export const MODULES_PART_1 = [
  // =========================================================================
  // MODUŁ 1
  // =========================================================================
  {
    id: 1,
    code: 'M01',
    phaseId: 1,
    title: 'Present Simple vs Continuous bez wahania',
    subtitle: 'Odróżnisz rutynę od tego, co dzieje się teraz, i unikniesz błędu z czasownikami stanu.',
    b1Tag: 'Fundament B1',
    workMinutes: '5 min',
    homeMinutes: '15 min',
    cheatSheet: {
      coreIdea:
        'W polskim mówimy „pracuję” zarówno o stałej pracy, jak i o tej sekundzie. Angielski rozdziela to ostro: stałe nawyki i fakty = Present Simple; rzeczy dziejące się teraz albo tymczasowo w tym tygodniu = Present Continuous.',
      formulas: [
        {
          label: 'Present Simple (nawyki, fakty, praca)',
          pattern: 'I/you/we/they + czasownik  |  he/she/it + czasownik + -s',
          example: 'I usually start work at 8, and my boss checks emails early.'
        },
        {
          label: 'Present Continuous (teraz / tymczasowo)',
          pattern: 'am / is / are + czasownik-ing',
          example: "I'm working on a new project this week, so I'm quite busy."
        },
        {
          label: 'Pytania i przeczenia',
          pattern: 'Do / Does + bezokolicznik  |  Am / Is / Are + -ing',
          example: 'Do you live near here? / Are you waiting for someone?'
        }
      ],
      polishTraps: [
        {
          wrong: 'I am knowing what you mean.',
          right: 'I know what you mean.',
          why: 'Czasowniki stanu (know, want, need, understand, remember, like, prefer) prawie nigdy nie przyjmują końcówki -ing.'
        },
        {
          wrong: 'I work from home today.',
          right: "I'm working from home today.",
          why: 'Skoro to sytuacja tymczasowa („dziś”), po angielsku naturalny jest Present Continuous.'
        },
        {
          wrong: 'Does she works in Warsaw?',
          right: 'Does she work in Warsaw?',
          why: 'Po „does” czasownik wraca do czystej formy — nie dodajemy drugiego -s.'
        }
      ],
      quickExamples: [
        { en: 'I usually commute by tram, but today I am driving.', pl: 'Zwykle dojeżdżam tramwajem, ale dziś jadę autem.' },
        { en: 'She understands English well, but she needs more speaking practice.', pl: 'Ona dobrze rozumie angielski, ale potrzebuje więcej mówienia.' },
        { en: 'What are you working on at the moment?', pl: 'Nad czym teraz pracujesz?' }
      ]
    },
    cards: [
      {
        id: 'm1_c1',
        pl: 'Zwykle zaczynam pracę o ósmej, ale w tym tygodniu zaczynam później.',
        en: "I usually start work at eight, but I'm starting later this week.",
        chunk: "usually start ... I'm starting",
        pattern: 'Present Simple (stały nawyk) + but + Present Continuous (wyjątek)',
        context: 'Rozmowa',
        why: 'Pierwsza część to stała rutyna („usually”), więc Present Simple (start). Druga to tymczasowy wyjątek („this week”), dlatego przechodzimy na Present Continuous (I’m starting). Przysłówek „usually” stoi PRZED czasownikiem.'
      },
      {
        id: 'm1_c2',
        pl: 'Rozumiem, o co ci chodzi, ale potrzebuję jeszcze chwili do namysłu.',
        en: 'I understand what you mean, but I need a moment to think.',
        chunk: 'understand ... need',
        pattern: 'Czasowniki stanu (understand / need) → zawsze Present Simple',
        context: 'Rozmowa',
        why: 'Mimo że mówisz o tej chwili, „understand” i „need” opisują stan umysłu/potrzebę, a nie widoczną czynność — w angielskim nie dodajemy do nich -ing (nigdy „I’m understanding” ani „I’m needing”).'
      },
      {
        id: 'm1_c3',
        pl: 'Obecnie pracuję nad swoim angielskim, bo chcę zdać egzamin B1.',
        en: "I'm currently working on my English because I want to pass the B1 exam.",
        chunk: "currently working on ... want to pass",
        pattern: 'Present Continuous (projekt teraz) + because + want to (stan)',
        context: 'Egzamin B1',
        why: '„Obecnie pracuję nad projektem” trwa tymczasowo w tym okresie → Present Continuous (I’m currently working on). Natomiast „want” to czasownik stanu, więc zostaje w Present Simple (I want, nie I’m wanting).'
      },
      {
        id: 'm1_c4',
        pl: 'Czy często podróżujesz służbowo?',
        en: 'Do you often travel for work?',
        chunk: 'Do you often travel',
        pattern: 'Do + osoba + przysłówek (often) + czasownik (Present Simple)',
        context: 'Praca / Mail',
        why: 'Pytasz o powtarzający się nawyk („często”), więc pytanie otwierasz przez „Do” (nie „Are”). Słowo „often” wstawiamy zawsze PRZED głównym czasownikiem (often travel, nie travel often).'
      },
      {
        id: 'm1_c5',
        pl: 'Przepraszam, teraz nie mogę rozmawiać — prowadzę spotkanie.',
        en: "Sorry, I can't talk right now — I'm running a meeting.",
        chunk: "I'm running a meeting",
        pattern: "can't + bezokolicznik  |  am/is/are + -ing (w tej sekundzie)",
        context: 'Praca / Mail',
        why: 'Spotkanie trwa dokładnie w tej sekundzie („right now”), więc obowiązkowo Present Continuous (I’m running). W naturalnym angielskim spotkania się „run” (prowadzi), a nie dosłownie „lead”.'
      },
      {
        id: 'm1_c6',
        pl: 'Ten system nie działa tak dobrze, jak powinien.',
        en: "This system doesn't work as well as it should.",
        chunk: "doesn't work",
        pattern: "rzecz w l.poj. (it) + doesn't + czysta forma czasownika",
        context: 'Praca / Mail',
        why: '„This system” to 3. osoba liczby pojedynczej (= it), więc przeczenie w Present Simple tworzymy przez „doesn’t” + czystą formę bez -s (doesn’t work, nigdy don’t work ani doesn’t works).'
      }
    ],
    quiz: [
      {
        prompt: 'A: Where is Tom? B: He ___ a quick phone call in the corridor.',
        options: ['makes', 'is making', 'make'],
        answer: 1,
        explanation: 'Dzieje się to w tej konkretnej chwili — wybieramy Present Continuous (is making).'
      },
      {
        prompt: 'I ___ this grammar rule much better now.',
        options: ['am understanding', 'understands', 'understand'],
        answer: 2,
        explanation: '„Understand” to czasownik stanu — nie używamy go z -ing nawet ze słowem „now”.'
      },
      {
        prompt: '___ your colleague speak German or only English?',
        options: ['Does', 'Is', 'Do'],
        answer: 0,
        explanation: 'Pytamy o stałą umiejętność (3. os. lp. he/she), więc potrzebujemy „Does”.'
      },
      {
        prompt: 'Normally I take the bus, but this month I ___ to the office by bike.',
        options: ['go', 'am going', 'goes'],
        answer: 1,
        explanation: 'Tymczasowa zmiana nawyku („this month”) wymaga Present Continuous.'
      },
      {
        prompt: 'Which sentence sounds completely natural?',
        options: [
          'She is wanting to move abroad next year.',
          'She wants to move abroad next year.',
          'She want to move abroad next year.'
        ],
        answer: 1,
        explanation: '„Want” jest czasownikiem stanu i w 3. osobie dostaje -s: „She wants”.'
      }
    ],
    builders: [
      {
        pl: 'W tym tygodniu pracuję zdalnie.',
        en: "I'm working from home this week.",
        tokens: ["I'm", 'working', 'from', 'home', 'this', 'week.'],
        hint: 'Szyk: 1. Kto + co robi (I’m working) → 2. Skąd (from home) → 3. Kiedy (this week).',
        why: 'W angielskim czas (this week) stawiamy najczęściej na samym końcu zdania, a nie na początku jak po polsku. Ponieważ to sytuacja tymczasowa, używamy Present Continuous (I’m working).'
      },
      {
        pl: 'Czy często rozmawiasz po angielsku w pracy?',
        en: 'Do you often speak English at work?',
        tokens: ['Do', 'you', 'often', 'speak', 'English', 'at', 'work?'],
        hint: 'Szyk pytania: Do + osoba + przysłówek (often) + czasownik + co + gdzie.',
        why: 'Pytanie o rutynę zawsze zaczyna się od „Do + you”. Przysłówek „often” wchodzi PRZED czasownik „speak”, a miejsce („at work”) ląduje na końcu zdania.'
      },
      {
        pl: 'Ona nie potrzebuje teraz naszej pomocy.',
        en: "She doesn't need our help right now.",
        tokens: ['She', "doesn't", 'need', 'our', 'help', 'right', 'now.'],
        hint: 'Szyk: Osoba + doesn’t + czasownik (need) + dopełnienie + czas (right now).',
        why: '„Need” to czasownik stanu (bez -ing), więc przeczenie dla „she” to „doesn’t need”. Określenie czasu „right now” naturalnie zamyka zdanie.'
      }
    ],
    speaking: {
      scenario:
        'Wyobraź sobie pytanie z rozmowy B1 (Speaking Part 1): „Tell me about your typical weekday and what you are focusing on at the moment.” Opowiedz przez 60 sekund o swoim zwykłym dniu i jednej rzeczy, nad którą pracujesz w tym miesiącu.',
      targetSeconds: 60,
      starters: [
        { en: 'On a typical weekday, I usually...', pl: 'W zwykły dzień roboczy zazwyczaj...' },
        { en: 'In the afternoons, I tend to...', pl: 'Popołudniami mam w zwyczaju...' },
        { en: "At the moment, I'm trying to...", pl: 'Obecnie próbuję...' },
        { en: 'I know it takes time, so I...', pl: 'Wiem, że to wymaga czasu, więc...' }
      ],
      checklist: [
        'Użyłeś Present Simple do opisu rutyny (usually / every day).',
        'Użyłeś Present Continuous do tego, czym zajmujesz się tymczasowo (at the moment / this month).',
        'Nie dodałeś „-ing” do czasowników typu know, want, need.'
      ],
      modelAnswer:
        "On a typical weekday, I usually wake up around seven and start work at eight. Most days are quite busy, so I don't have much free time during the afternoon. However, at the moment, I'm trying to build a simple daily routine for learning English. I'm practising for ten minutes at work and another twenty minutes at home. I know it takes patience, but I really want to feel confident when I speak."
    },
    b1Task: {
      type: 'email',
      badge: 'Krótka wiadomość · Praca / B1',
      title: 'Odpisz koledze z zagranicznego zespołu',
      instructions:
        'Kolega (Alex) pyta: „Hi! How is your week going? What are you working on right now, and do you have time for a short call on Friday?” Napisz krótką, naturalną odpowiedź (50–80 słów), używając Present Simple i Present Continuous.',
      wordTarget: { min: 45, max: 90 },
      checklist: [
        'Przywitałeś się naturalnie (np. Hi Alex, Thanks for your message).',
        'Opisałeś, nad czym pracujesz w tym tygodniu (Present Continuous).',
        'Napisałeś o swoim zwykłym piątkowym grafiku (Present Simple).',
        'Zaproponowałeś konkretną godzinę rozmowy i pożegnałeś się.'
      ],
      modelAnswer:
        "Hi Alex,\n\nThanks for your message! My week is going well, although it's quite busy. At the moment, I'm finishing an important report and helping a new colleague settle in.\n\nI usually have fewer meetings on Fridays, so Friday morning works really well for me. Are you free around 10 a.m.? Let me know what suits you best.\n\nBest,\nEryk"
    },
    externalResource: {
      title: 'BBC Learning English — Present Simple vs Present Continuous (6 Minute Grammar)',
      url: 'https://www.bbc.co.uk/learningenglish/english/course/lower-intermediate/unit-2/session-2',
      note: 'Krótka lekcja audio + mini-quiz idealna na 6 minut w domu.'
    }
  },

  // =========================================================================
  // MODUŁ 2
  // =========================================================================
  {
    id: 2,
    code: 'M02',
    phaseId: 1,
    title: 'Past Simple vs Past Continuous — historie bez zacinania',
    subtitle: 'Opowiesz o weekendzie, sytuacji w pracy i zbudujesz tło historii na egzamin B1.',
    b1Tag: 'Speaking + Story B1',
    workMinutes: '6 min',
    homeMinutes: '18 min',
    cheatSheet: {
      coreIdea:
        'Wyobraź sobie film: Past Continuous (was/were + -ing) to tło — coś dłuższego, co trwało. Past Simple (2. forma / -ed) to konkretne zdarzenie, które weszło w kadr i przerwało tło albo popchnęło akcję dalej.',
      formulas: [
        {
          label: 'Past Simple (zamknięte zdarzenie w przeszłości)',
          pattern: 'czasownik-ed / 2. forma  |  Pytanie: Did + bezokolicznik',
          example: 'I sent the email yesterday, and they replied an hour later.'
        },
        {
          label: 'Past Continuous (tło, czynność w trakcie)',
          pattern: 'was / were + czasownik-ing',
          example: 'I was walking to the station when it suddenly started to rain.'
        },
        {
          label: 'Połączenie when / while',
          pattern: 'Past Continuous + WHEN + Past Simple  |  WHILE + Past Continuous',
          example: 'While we were having lunch, my manager called me.'
        }
      ],
      polishTraps: [
        {
          wrong: 'Did you went to the meeting?',
          right: 'Did you go to the meeting?',
          why: '„Did” już niesie czas przeszły — po nim zawsze stawiamy czystą 1. formę (go, see, buy).'
        },
        {
          wrong: 'I didn’t saw his message.',
          right: "I didn't see his message.",
          why: 'Dokładnie tak samo jak w pytaniu: po „didn’t” wracamy do podstawowej formy czasownika.'
        },
        {
          wrong: 'We were talk about the trip.',
          right: 'We were talking about the trip.',
          why: 'Po was/were w czasie ciągłym zawsze musi być końcówka -ing.'
        }
      ],
      quickExamples: [
        { en: 'I forgot my charger, so I had to borrow one.', pl: 'Zapomniałem ładowarki, więc musiałem pożyczyć.' },
        { en: 'While I was driving home, I listened to a podcast.', pl: 'Gdy wracałem autem do domu, słuchałem podcastu.' },
        { en: 'What did you do over the weekend?', pl: 'Co robiłeś w weekend?' }
      ]
    },
    cards: [
      {
        id: 'm2_c1',
        pl: 'Kiedy jechałem do pracy, utknąłem w dużym korku.',
        en: 'While I was driving to work, I got stuck in heavy traffic.',
        chunk: 'was driving ... got stuck',
        pattern: 'While + Past Continuous (tło), osoba + Past Simple (zdarzenie)',
        context: 'Rozmowa',
        why: 'Jazda była dłuższym tłem → po „While” dajemy Past Continuous (was driving). Utknąłem w jednym momencie → Past Simple (got stuck). „Heavy traffic” to naturalna kolokacja (nie „big traffic”).'
      },
      {
        id: 'm2_c2',
        pl: 'Nie widziałem Twojej wiadomości, bo byłem na spotkaniu.',
        en: "I didn't see your message because I was in a meeting.",
        chunk: "didn't see ... was",
        pattern: "didn't + 1. forma (see)  |  byłem = I was",
        context: 'Praca / Mail',
        why: 'Operator „didn’t” przejmuje cały czas przeszły, więc czasownik wraca do 1. formy: „didn’t see” (nigdy „didn’t saw”!). Dla „być” w przeszłości używamy bezpośrednio „I was”.'
      },
      {
        id: 'm2_c3',
        pl: 'Rozmawialiśmy o budżecie, kiedy nagle padł internet.',
        en: 'We were talking about the budget when the internet suddenly went down.',
        chunk: 'were talking ... went down',
        pattern: 'Past Continuous (tło) + when + Past Simple (nagłe przerwanie)',
        context: 'Praca / Mail',
        why: 'Rozmowa trwała w tle (were talking), a awaria nagle ją przerwała (when ... went down). Zapamiętaj schemat: dłuższe tło (were + -ing), potem „when” + krótkie wydarzenie (2. forma).'
      },
      {
        id: 'm2_c4',
        pl: 'O której wczoraj wyszedłeś z biura?',
        en: 'What time did you leave the office yesterday?',
        chunk: 'What time did you leave',
        pattern: 'What time + did + osoba + 1. forma (leave) + kiedy (na końcu)',
        context: 'Rozmowa',
        why: 'Pytanie o konkretny moment w przeszłości budujemy przez „did + 1. forma” (leave, nie left). Słowo „yesterday” po angielsku ląduje naturalnie na samym końcu zdania.'
      },
      {
        id: 'm2_c5',
        pl: 'W sobotę spotkałem się ze znajomymi i poszliśmy na kolację.',
        en: 'On Saturday, I met up with some friends and we went out for dinner.',
        chunk: 'met up with ... went out',
        pattern: 'Dwa zdarzenia po kolei → oba w Past Simple (2. forma)',
        context: 'Rozmowa',
        why: 'Zdarzenia następują jedno po drugim w zamkniętym czasie (On Saturday), więc oba dostają 2. formę (meet → met, go → went). Z dniami tygodnia zawsze używamy przyimka „On” (On Saturday).'
      },
      {
        id: 'm2_c6',
        pl: 'Na początku byłem trochę zdenerwowany, ale wszystko poszło gładko.',
        en: 'At first I was a bit nervous, but everything went smoothly.',
        chunk: 'At first ... went smoothly',
        pattern: 'Opis stanu (was) + but + rezultat (Past Simple: went)',
        context: 'Egzamin B1',
        why: '„At first” wprowadza kontrast z początkiem sytuacji, a „everything” łączy się z czasownikiem w liczbie pojedynczej (went). Przysłówek „smoothly” opisuje, JAK coś poszło (nie przymiotnik „smooth”).'
      }
    ],
    quiz: [
      {
        prompt: 'I ___ my phone while I was getting off the train.',
        options: ['was dropping', 'dropped', 'drop'],
        answer: 1,
        explanation: 'Krótkie, nagłe zdarzenie przerywające tło (was getting off) = Past Simple (dropped).'
      },
      {
        prompt: 'Did you ___ the document before you left?',
        options: ['saved', 'saving', 'save'],
        answer: 2,
        explanation: 'Po „Did” zawsze wstawiamy podstawową formę czasownika (save).'
      },
      {
        prompt: 'At 9 p.m. last night, I ___ dinner and watching a film.',
        options: ['was cooking', 'cooked', 'were cooking'],
        answer: 0,
        explanation: 'Konkretny moment w przeszłości, w którym czynność trwała w tle = Past Continuous (was cooking).'
      },
      {
        prompt: 'We ___ go to the cinema because tickets were sold out.',
        options: ["weren't", "didn't", "don't"],
        answer: 1,
        explanation: 'Przeczenie w Past Simple dla zwykłego czasownika („go”) tworzymy przez „didn’t”.'
      },
      {
        prompt: 'When she entered the room, everyone ___ quietly.',
        options: ['worked', 'was working', 'is working'],
        answer: 1,
        explanation: 'Czynność w tle w momencie wejścia (entered) = Past Continuous (everyone + was working).'
      }
    ],
    builders: [
      {
        pl: 'Kiedy wracałem do domu, zadzwonił mój brat.',
        en: 'While I was walking home, my brother called me.',
        tokens: ['While', 'I', 'was', 'walking', 'home,', 'my', 'brother', 'called', 'me.'],
        hint: 'Szyk: While + tło (I was walking home), + kto przerwał (my brother called me).',
        why: 'Po „While” stawiamy dłuższą czynność w tle (was walking). Druga część musi zaczynać się od osoby, która wykonała akcję (my brother called me — po angielsku podmiot zawsze stoi przed czasownikiem, nigdy „called my brother”).'
      },
      {
        pl: 'Nie rozumiałem pierwszego pytania.',
        en: "I didn't understand the first question.",
        tokens: ['I', "didn't", 'understand', 'the', 'first', 'question.'],
        hint: 'Szyk: Osoba + didn’t + 1. forma (understand) + dopełnienie.',
        why: 'Po „didn’t” czasownik wraca do podstawowej formy (understand). Przed liczebnikiem porządkowym („pierwsze”) zawsze stawiamy przedimek „the” (the first question).'
      },
      {
        pl: 'Gdzie kupiłeś tę kurtkę?',
        en: 'Where did you buy that jacket?',
        tokens: ['Where', 'did', 'you', 'buy', 'that', 'jacket?'],
        hint: 'Szyk pytania: Słowo pytające (Where) + did + osoba + 1. forma + rzecz.',
        why: 'Angielskie pytania szczegółowe trzymają żelazny szyk: Where → did → you → buy (1. forma po did!).'
      }
    ],
    speaking: {
      scenario:
        'Opowiedz przez 60 sekund o ostatniej drobnej nieoczekiwanej sytuacji (np. spóźnienie, zmiana planów, miłe spotkanie albo ciekawy weekend). Połącz tło (Past Continuous) z wydarzeniami (Past Simple).',
      targetSeconds: 60,
      starters: [
        { en: 'Last weekend, I decided to...', pl: 'W zeszły weekend postanowiłem...' },
        { en: 'While I was waiting / walking / driving...', pl: 'Podczas gdy czekałem / szedłem / jechałem...' },
        { en: 'Suddenly, I realised that...', pl: 'Nagle zdałem sobie sprawę, że...' },
        { en: 'In the end, everything turned out...', pl: 'Koniec końców wszystko okazało się...' }
      ],
      checklist: [
        'Użyłeś co najmniej raz tła (was/were + -ing) z „while” lub „when”.',
        'Poprawnie użyłeś 2–3 czasowników nieregularnych (went, saw, took, got, had).',
        'Zakończyłeś historię krótkim podsumowaniem (In the end...).'
      ],
      modelAnswer:
        "Last Friday, I decided to go for a walk after work because the weather looked nice. While I was walking through the park, the sky suddenly turned dark and it started raining heavily. Unfortunately, I didn't have an umbrella with me, so I ran into a small café nearby. While I was waiting for the rain to stop, I bumped into an old friend from school. We had coffee together, and in the end, it turned out to be a really great evening."
    },
    b1Task: {
      type: 'story',
      badge: 'B1 Writing · Krótka historia',
      title: 'Dokończ początek historii (styl Cambridge B1)',
      instructions:
        'Twoja historia musi zacząć się od zdania: „When I opened my bag at the station, I immediately realised something was wrong.” Napisz 70–100 słów, używając Past Simple i Past Continuous.',
      wordTarget: { min: 65, max: 110 },
      checklist: [
        'Zacząłeś dokładnie od podanego zdania.',
        'Opisałeś tło (co robiłeś przed chwilą — Past Continuous).',
        'Wskazałeś problem i jak go rozwiązałeś (Past Simple).',
        'Użyłeś prostych łączników czasu (Suddenly, Then, Luckily, Finally).'
      ],
      modelAnswer:
        "When I opened my bag at the station, I immediately realised something was wrong. My wallet wasn't there! While I was packing my things in the morning, I was talking on the phone and clearly left it on the kitchen table. Luckily, I still had my phone, so I paid for the train ticket with Apple Pay. Then I called my flatmate, who checked the table and found my wallet straight away. I felt so relieved and finally enjoyed my trip."
    },
    externalResource: {
      title: 'British Council LearnEnglish — Past Continuous and Past Simple',
      url: 'https://learnenglish.britishcouncil.org/grammar/a1-a2-grammar/past-continuous-past-simple',
      note: 'Przejrzyste przykłady i 2 krótkie interaktywne ćwiczenia sprawdzające.'
    }
  },

  // =========================================================================
  // MODUŁ 3
  // =========================================================================
  {
    id: 3,
    code: 'M03',
    phaseId: 1,
    title: 'Present Perfect — koniec zgadywania „have done” vs „did”',
    subtitle: 'Opanujesz most między przeszłością a teraźniejszością: doświadczenia, „już/jeszcze” i „od kiedy”.',
    b1Tag: 'Klucz do B1',
    workMinutes: '6 min',
    homeMinutes: '20 min',
    cheatSheet: {
      coreIdea:
        'Zapamiętaj jedną prostą zasadę: jeśli podajesz KIEDY coś się stało (yesterday, last week, in 2022) → ZAWSZE Past Simple. Jeśli czas jest nieważny, bo liczy się EFEKT TERAZ, doświadczenie z życia („kiedykolwiek”) albo coś trwa do dziś („od 3 lat”) → Present Perfect.',
      formulas: [
        {
          label: 'Budowa',
          pattern: 'have / has + 3. forma (done, seen, worked, been)',
          example: "I've already sent the file. / She hasn't replied yet."
        },
        {
          label: 'Słowa-klucze Present Perfect',
          pattern: 'just (właśnie) · already (już) · yet (jeszcze) · ever/never · for / since',
          example: "Have you ever been to London? / I've lived here for five years."
        },
        {
          label: 'FOR vs SINCE',
          pattern: 'FOR + odcinek czasu (for 2 weeks)  |  SINCE + punkt startu (since 2021)',
          example: "I've worked here since March. / I've known him for ten years."
        }
      ],
      polishTraps: [
        {
          wrong: 'I live here since 2020.',
          right: "I've lived here since 2020.",
          why: 'Po polsku mówimy w teraźniejszym („mieszkam od 2020”), ale po angielsku czynność zaczęta w przeszłości i trwająca do dziś wymaga Present Perfect.'
        },
        {
          wrong: 'I have seen him yesterday.',
          right: 'I saw him yesterday.',
          why: '„Yesterday” zamyka czas w przeszłości — w takim zdaniu Present Perfect jest zabroniony.'
        },
        {
          wrong: 'I have been in Spain two times.',
          right: "I've been to Spain twice.",
          why: 'Mówimy „been TO a place” (nie „in”) oraz „twice” zamiast „two times”.'
        }
      ],
      quickExamples: [
        { en: "I've just finished the report — I'll send it over now.", pl: 'Właśnie skończyłem raport — zaraz go wyślę.' },
        { en: "Have you heard from the client yet?", pl: 'Czy miałeś już odpowiedź od klienta?' },
        { en: "I've never taken an English exam before.", pl: 'Nigdy wcześniej nie zdawałem egzaminu z angielskiego.' }
      ]
    },
    cards: [
      {
        id: 'm3_c1',
        pl: 'Właśnie sprawdziłem maila i widzę Twoją wiadomość.',
        en: "I've just checked my inbox and I can see your message.",
        chunk: "I've just checked",
        pattern: "have + just + 3. forma (świeży efekt teraz)",
        context: 'Praca / Mail',
        why: 'Coś stało się dosłownie przed chwilą i efekt jest widoczny teraz („widzę wiadomość”) → Present Perfect. Słowo „just” wchodzi zawsze między „have” a 3. formę (I’ve just checked).'
      },
      {
        id: 'm3_c2',
        pl: 'Mieszkam w tym mieście od pięciu lat.',
        en: "I've lived in this city for five years.",
        chunk: "I've lived ... for five years",
        pattern: 'Present Perfect + FOR + długość okresu (five years)',
        context: 'Rozmowa',
        why: 'Zaczęło się w przeszłości i trwa do dziś — po polsku mówimy „mieszkam”, ale po angielsku NIE wolno użyć „I live” z „for/since”. Dla odcinka czasu („pięć lat”) wybieramy „for”, nie „since”.'
      },
      {
        id: 'm3_c3',
        pl: 'Czy kiedykolwiek próbowałeś uczyć się metodą shadowingu?',
        en: 'Have you ever tried learning with the shadowing method?',
        chunk: 'Have you ever tried',
        pattern: 'Have + osoba + ever + 3. forma (doświadczenie życiowe)',
        context: 'Rozmowa',
        why: 'Pytanie o doświadczenie z całego życia bez konkretnej daty („kiedykolwiek”) wymaga Present Perfect. Po „try” w znaczeniu „spróbować czegoś jako eksperyment” naturalnie stawiamy -ing (tried learning).'
      },
      {
        id: 'm3_c4',
        pl: 'Jeszcze nie podjąłem ostatecznej decyzji.',
        en: "I haven't made a final decision yet.",
        chunk: "haven't made ... yet",
        pattern: "haven't + 3. forma + ... + yet (na samym końcu)",
        context: 'Praca / Mail',
        why: 'Brak rezultatu do teraz („jeszcze nie”) → Present Perfect z „yet” ZAWSZE na końcu zdania. Po angielsku decyzję się „make” (make a decision), nigdy „do”.'
      },
      {
        id: 'm3_c5',
        pl: 'Pracuję w tej firmie od zeszłego września.',
        en: "I've worked for this company since last September.",
        chunk: "I've worked ... since",
        pattern: 'Present Perfect + SINCE + konkretny punkt startu',
        context: 'Praca / Mail',
        why: 'Praca zaczęła się w przeszłości i nadal trwa → Present Perfect (I’ve worked). Ponieważ podajesz dokładny moment startu („zeszły wrzesień”), używasz „since” (nie „for” ani „from”).'
      },
      {
        id: 'm3_c6',
        pl: 'Już wysłałem im zaktualizowaną ofertę.',
        en: "I've already sent them the updated offer.",
        chunk: "I've already sent",
        pattern: 'have + already + 3. forma (liczy się efekt, nie godzina)',
        context: 'Praca / Mail',
        why: 'Nie podajesz dokładnej godziny ani dnia — ważne, że oferta jest już u nich teraz → Present Perfect. „Already” stoi między „have” a 3. formą (I’ve already sent).'
      }
    ],
    quiz: [
      {
        prompt: 'I ___ my keys! I cannot find them anywhere.',
        options: ['lost', 'have lost', 'am losing'],
        answer: 1,
        explanation: 'Liczy się efekt widoczny teraz (nie mam kluczy) bez podania konkretnego czasu = Present Perfect.'
      },
      {
        prompt: 'She ___ to Berlin last summer for a conference.',
        options: ['has gone', 'went', 'has been'],
        answer: 1,
        explanation: 'Mamy konkretny zamknięty czas „last summer”, więc wyłącznie Past Simple (went).'
      },
      {
        prompt: "We've known each other ___ university.",
        options: ['for', 'from', 'since'],
        answer: 2,
        explanation: '„University” to punkt początkowy w czasie — używamy „since”.'
      },
      {
        prompt: 'Have you finished your presentation ___?',
        options: ['already', 'just', 'yet'],
        answer: 2,
        explanation: 'W pytaniach i przeczeniach na końcu zdania („już / jeszcze”) stawiamy „yet”.'
      },
      {
        prompt: 'I ___ to Italy twice, and I really loved the food there.',
        options: ['have been', 'was being', 'have gone'],
        answer: 0,
        explanation: '„Have been to” oznacza, że byłeś i wróciłeś („have gone” znaczy, że nadal tam jesteś).'
      }
    ],
    builders: [
      {
        pl: 'Jeszcze nie rozmawiałem z moim szefem.',
        en: "I haven't spoken to my boss yet.",
        tokens: ['I', "haven't", 'spoken', 'to', 'my', 'boss', 'yet.'],
        hint: 'Szyk: Osoba + haven’t + 3. forma (spoken) + z kim (to...) + yet (na końcu).',
        why: 'W polskim „jeszcze” stoi na początku, ale w angielskim „yet” idzie zawsze na sam koniec przeczenia. Mówimy też „speak TO someone” (nie „with” w tym podstawowym szyku).'
      },
      {
        pl: 'Czy kiedykolwiek byłeś w Szkocji?',
        en: 'Have you ever been to Scotland?',
        tokens: ['Have', 'you', 'ever', 'been', 'to', 'Scotland?'],
        hint: 'Szyk: Have + osoba + ever + been + to + miejsce.',
        why: 'W pytaniu o doświadczenia „ever” wchodzi między osobę a 3. formę (Have you ever been). Z „been” łączymy przyimek „to” (kierunek wizyty), nie „in”.'
      },
      {
        pl: 'Znam go od trzech lat.',
        en: "I've known him for three years.",
        tokens: ["I've", 'known', 'him', 'for', 'three', 'years.'],
        hint: 'Szyk: I’ve + 3. forma (known) + kogo + for + okres czasu.',
        why: 'Znajomość trwa od przeszłości do dziś → Present Perfect (I’ve known). „Three years” to długość okresu, dlatego stawiamy „for”, a nie „since”.'
      }
    ],
    speaking: {
      scenario:
        'Odpowiedz przez 60 sekund: „What new skills or habits have you tried recently, and what haven’t you done yet that you’d like to try?” Połącz Present Perfect z jednym konkretnym szczegółem w Past Simple.',
      targetSeconds: 60,
      starters: [
        { en: "Recently, I've started...", pl: 'Ostatnio zacząłem...' },
        { en: "I've been interested in it since...", pl: 'Interesuję się tym od...' },
        { en: "I haven't tried ... yet, because...", pl: 'Jeszcze nie próbowałem ..., ponieważ...' },
        { en: 'Last month, I actually...', pl: 'W zeszłym miesiącu właściwie...' }
      ],
      checklist: [
        'Użyłeś Present Perfect (have/has + 3. forma) dla doświadczeń bez daty.',
        'Użyłeś „for” lub „since” poprawnie.',
        'Przy podaniu konkretnego czasu (last month / yesterday) przeszedłeś na Past Simple.'
      ],
      modelAnswer:
        "Recently, I've started taking my English much more seriously. I've wanted to reach a solid B1 level for a couple of years, but I never had a clear system before. Last week, I changed my approach and started doing short daily sessions instead of long, stressful ones. I've already noticed that it's easier to remember full sentences. I haven't booked the official exam yet, because I want to feel truly comfortable in everyday conversations first."
    },
    b1Task: {
      type: 'email',
      badge: 'B1 Writing · Update w pracy',
      title: 'Krótki status projektu (already / just / yet)',
      instructions:
        'Napisz krótkiego maila do kolegi (60–90 słów) z aktualizacją zadań przed spotkaniem: (1) co już zrobiłeś, (2) co właśnie skończyłeś, (3) czego jeszcze nie zdążyłeś zrobić i (4) kiedy to wyślesz.',
      wordTarget: { min: 55, max: 100 },
      checklist: [
        'Użyłeś „already” lub „just” w Present Perfect.',
        'Użyłeś „haven’t ... yet”.',
        'Wiadomość jest zwięzła, uprzejma i naturalna.',
        'Zakończyłeś konkretnym następnym krokiem.'
      ],
      modelAnswer:
        "Hi Mark,\n\nJust a quick update before tomorrow's meeting. I've already reviewed the client's feedback and I've just updated the slides with the new numbers.\n\nI haven't checked the final pricing table yet, because I'm still waiting for one detail from Anna. As soon as she replies, I'll add it and send you the full version by 4 p.m. today.\n\nTalk soon,\nEryk"
    },
    externalResource: {
      title: 'BBC Learning English — Present Perfect vs Past Simple',
      url: 'https://www.bbc.co.uk/learningenglish/english/course/lower-intermediate/unit-26/session-2',
      note: 'Świetne zestawienie różnic z krótkimi dialogami do odsłuchu.'
    }
  },

  // =========================================================================
  // MODUŁ 4
  // =========================================================================
  {
    id: 4,
    code: 'M04',
    phaseId: 2,
    title: 'Przyszłość bez zgadywania: will, going to i Present Continuous',
    subtitle: 'Naturalnie powiesz o planach, umówisz spotkanie i złożysz szybką obietnicę.',
    b1Tag: 'Komunikacja + B1',
    workMinutes: '5 min',
    homeMinutes: '16 min',
    cheatSheet: {
      coreIdea:
        'Angielski nie ma jednego „będę”. Wybierasz formę zależnie od tego, KIEDY podjąłeś decyzję: spontanicznie w tej sekundzie / obietnica = WILL; masz już zamiar / plan = GOING TO; masz konkretny termin w kalendarzu z kimś = Present Continuous.',
      formulas: [
        {
          label: 'WILL (decyzja teraz, obietnica, oferta pomocy)',
          pattern: "I'll + czasownik  |  Przeczenie: won't",
          example: "Don't worry, I'll send you the link in a second."
        },
        {
          label: 'BE GOING TO (zamiar, plan podjęty wcześniej)',
          pattern: 'am / is / are + going to + czasownik',
          example: "I'm going to take the B1 exam next year."
        },
        {
          label: 'Present Continuous (konkretne spotkanie w kalendarzu)',
          pattern: 'am / is / are + -ing + czas',
          example: "I'm meeting my dentist at 4 p.m. tomorrow."
        }
      ],
      polishTraps: [
        {
          wrong: 'Tomorrow I will meet my friend at 6 (gdy już się umówiliście).',
          right: "Tomorrow I'm meeting my friend at 6.",
          why: 'Umówione terminy w kalendarzu brzmią po angielsku naturalnie w Present Continuous (albo going to).'
        },
        {
          wrong: "I'm going to help you with that bag! (spontaniczna reakcja)",
          right: "I'll help you with that bag!",
          why: 'Gdy reagujesz na bieżąco i oferujesz pomoc, zawsze używamy „I’ll”.'
        },
        {
          wrong: 'I will call you when I will arrive.',
          right: "I'll call you when I arrive.",
          why: 'Po „when / if / as soon as” w zdaniu o przyszłości NIE dajemy drugiego „will” — używamy Present Simple!'
        }
      ],
      quickExamples: [
        { en: "I'll get back to you by the end of the day.", pl: 'Odezwę się do Ciebie do końca dnia.' },
        { en: "We're going to spend a few days in the mountains.", pl: 'Zamierzamy spędzić kilka dni w górach.' },
        { en: "I'm seeing a client on Thursday morning.", pl: 'W czwartek rano widzę się z klientem.' }
      ]
    },
    cards: [
      {
        id: 'm4_c1',
        pl: 'Nie martw się, sprawdzę to i zaraz się odezwę.',
        en: "Don't worry, I'll check it and get back to you shortly.",
        chunk: "I'll check ... get back to you",
        pattern: "Obietnica / reakcja teraz → I'll + 1. forma",
        context: 'Praca / Mail',
        why: 'Składasz szybką obietnicę w trakcie rozmowy → „I’ll” (nie „going to”). Jedno „I’ll” obsługuje oba czasowniki połączone przez „and” (check and get back).'
      },
      {
        id: 'm4_c2',
        pl: 'W przyszłym roku zamierzam podejść do egzaminu B1.',
        en: "I'm going to take the B1 exam next year.",
        chunk: "I'm going to take",
        pattern: 'Zamiar podjęty wcześniej → am/is/are + going to + czasownik',
        context: 'Egzamin B1',
        why: 'To nie spontaniczny pomysł z tej sekundy, tylko wcześniej przemyślany zamiar → „going to”. Uwaga na czasownik: „take an exam” = podejść do egzaminu, „pass” = zdać.'
      },
      {
        id: 'm4_c3',
        pl: 'W piątek po południu spotykam się ze znajomymi na kolacji.',
        en: "I'm meeting some friends for dinner on Friday evening.",
        chunk: "I'm meeting ... on Friday",
        pattern: 'Umówiony termin w kalendarzu → Present Continuous + czas',
        context: 'Rozmowa',
        why: 'Skoro spotkanie jest już ustalone na konkretny dzień, angielski brzmi najbardziej naturalnie w Present Continuous (I’m meeting), a nie sztywnym „I will meet”.'
      },
      {
        id: 'm4_c4',
        pl: 'Dam Ci znać, jak tylko dostanę potwierdzenie.',
        en: "I'll let you know as soon as I get confirmation.",
        chunk: "I'll let you know as soon as I get",
        pattern: "I'll + czasownik + as soon as + Present Simple (BEZ will!)",
        context: 'Praca / Mail',
        why: 'Złota reguła angielskiego: po spójnikach czasu (as soon as, when, until) NIGDY nie wstawiamy „will”, mimo że mówimy o przyszłości — dajemy Present Simple („I get”, nie „I will get”).'
      },
      {
        id: 'm4_c5',
        pl: 'Myślę, że ta zmiana bardzo nam pomoże.',
        en: 'I think this change will really help us.',
        chunk: 'I think ... will',
        pattern: 'Opinia / przewidywanie (I think) + will + czasownik',
        context: 'Rozmowa',
        why: 'Gdy wyrażasz własną prognozę lub przeczucie po „I think / I’m sure / probably”, zawsze wybierasz „will”. Słowo „really” wzmacnia czasownik i stoi tuż przed „help”.'
      },
      {
        id: 'm4_c6',
        pl: 'To nie zajmie długo — maksymalnie dziesięć minut.',
        en: "It won't take long — ten minutes at most.",
        chunk: "It won't take long",
        pattern: "Przeczenie od will → won't + 1. forma",
        context: 'Rozmowa',
        why: 'Obietnica/zapewnienie na przyszłość w przeczeniu to zawsze „won’t” (= will not) + czysta forma (take). Wymowa: [wəʊnt] — ostrożnie, żeby nie brzmiało jak „want”.'
      }
    ],
    quiz: [
      {
        prompt: 'A: Oh no, I forgot to attach the file! B: No problem, ___ it again.',
        options: ["I'm sending", "I'll send", 'I send'],
        answer: 1,
        explanation: 'Spontaniczna decyzja podjęta w trakcie rozmowy = „I’ll send”.'
      },
      {
        prompt: "I can't join you at 5 p.m. — I ___ my doctor at that time.",
        options: ['will see', 'am seeing', 'see'],
        answer: 1,
        explanation: 'Wizyta umówiona w kalendarzu = Present Continuous (am seeing).'
      },
      {
        prompt: "I'll text you as soon as I ___ at the airport.",
        options: ['will arrive', 'am arriving', 'arrive'],
        answer: 2,
        explanation: 'Po „as soon as” mówimy w Present Simple („arrive”), bez „will”.'
      },
      {
        prompt: "Look at those dark clouds! It ___ rain any minute.",
        options: ['is going to', 'will', 'is'],
        answer: 0,
        explanation: 'Przewidywanie oparte na tym, co widać teraz (ciemne chmury) = „is going to”.'
      },
      {
        prompt: 'What ___ do after you finish this course?',
        options: ['are you going to', 'do you', 'will you going to'],
        answer: 0,
        explanation: 'Pytanie o plany/zamiary na przyszłość = „are you going to”.'
      }
    ],
    builders: [
      {
        pl: 'Odezwę się do Ciebie, jak tylko skończę.',
        en: "I'll get back to you as soon as I finish.",
        tokens: ["I'll", 'get', 'back', 'to', 'you', 'as', 'soon', 'as', 'I', 'finish.'],
        hint: 'Szyk: Obietnica (I’ll get back to you) + spójnik (as soon as) + Present Simple (I finish).',
        why: 'Pierwsza część to obietnica („I’ll”), a po „as soon as” angielski zakazuje „will”, więc na końcu stoi proste „I finish”.'
      },
      {
        pl: 'W sobotę rano jedziemy nad jezioro.',
        en: "We're going to the lake on Saturday morning.",
        tokens: ["We're", 'going', 'to', 'the', 'lake', 'on', 'Saturday', 'morning.'],
        hint: 'Szyk: Kto + plan (We’re going) → dokąd (to the lake) → kiedy (on Saturday morning).',
        why: 'Ustalony plan wyjazdu wyrażamy przez Present Continuous (We’re going), a określenie czasu („on Saturday morning”) wędruje na koniec zdania.'
      },
      {
        pl: 'To nie będzie łatwe, ale damy radę.',
        en: "It won't be easy, but we'll manage.",
        tokens: ['It', "won't", 'be', 'easy,', 'but', "we'll", 'manage.'],
        hint: 'Szyk: It + won’t + be + przymiotnik, but + we’ll + czasownik.',
        why: 'Po „won’t” zawsze musi pojawić się bezokolicznik — tutaj czasownik „be” (won’t be easy), bo „easy” jest przymiotnikiem.'
      }
    ],
    speaking: {
      scenario:
        'Opowiedz przez 60 sekund o swoich planach na najbliższy weekend oraz jednym większym planie na nadchodzące miesiące (np. angielski, praca, wyjazd). Rozróżnij plany umówione od zamiarów.',
      targetSeconds: 60,
      starters: [
        { en: "This weekend, I'm planning to...", pl: 'W ten weekend planuję...' },
        { en: "On Saturday, I'm meeting / going...", pl: 'W sobotę spotykam się / jadę...' },
        { en: "Over the next few months, I'm going to...", pl: 'Przez najbliższe miesiące zamierzam...' },
        { en: "I think it will help me...", pl: 'Myślę, że to pomoże mi...' }
      ],
      checklist: [
        'Użyłeś „going to” dla ogólnego zamiaru.',
        'Użyłeś Present Continuous dla konkretnego planu na weekend.',
        'Użyłeś „will” przy przewidywaniu lub spontanicznej opinii (I think it will...).'
      ],
      modelAnswer:
        "This weekend is going to be fairly relaxed. On Saturday afternoon, I'm meeting a couple of friends for coffee, and on Sunday I'm going to catch up on some rest and do a bit of sport. Looking further ahead, over the next few months, I'm going to focus on improving my spoken English. I'm sure it will make a big difference at work and help me feel ready for a B1 certificate."
    },
    b1Task: {
      type: 'email',
      badge: 'B1 Writing · Umawianie spotkania',
      title: 'Przełóż spotkanie i zaproponuj nowy termin',
      instructions:
        'Masz jutro rozmowę z Sarą o 11:00, ale wypadło Ci inne spotkanie. Napisz krótkiego maila (60–90 słów): przeproś, wyjaśnij powód, zaproponuj dwa nowe terminy i obiecaj, że wyślesz notatki wcześniej.',
      wordTarget: { min: 55, max: 100 },
      checklist: [
        'Uprzejmie przeprosiłeś za zmianę planów.',
        'Zaproponowałeś 2 konkretne alternatywne terminy.',
        'Użyłeś „I’ll” do złożenia obietnicy (I’ll send you the notes...).',
        'Zakończyłeś otwartym pytaniem (Let me know what works for you).'
      ],
      modelAnswer:
        "Hi Sarah,\n\nI'm really sorry, but I have to reschedule our call tomorrow at 11 a.m. Something urgent has come up at work, and I'm meeting a client at that time.\n\nWould Thursday at 2 p.m. or Friday at 10 a.m. work for you instead? Either way, I'll send you my short notes beforehand so we can save time during the call.\n\nSorry for the inconvenience, and let me know what suits you best.\n\nBest,\nEryk"
    },
    externalResource: {
      title: 'British Council — Future Forms (will, be going to, present continuous)',
      url: 'https://learnenglish.britishcouncil.org/grammar/b1-b2-grammar/future-forms-will-be-going-present-continuous',
      note: 'Dokładnie poziom B1 z zadaniami na żywe sytuacje.'
    }
  },

  // =========================================================================
  // MODUŁ 5
  // =========================================================================
  {
    id: 5,
    code: 'M05',
    phaseId: 2,
    title: 'Czasowniki modalne: uprzejmość, rady i obowiązki',
    subtitle: 'Zabrzmisz naturalnie i kulturalnie zamiast sztywno — klucz w pracy i w Speaking B1.',
    b1Tag: 'Kultura + B1',
    workMinutes: '6 min',
    homeMinutes: '16 min',
    cheatSheet: {
      coreIdea:
        'Polacy często brzmią po angielsku zbyt bezpośrednio („Give me...”, „You must...”). Czasowniki modalne działają jak regulator tonu: „Could you...?” brzmi uprzejmie, „should” daje dobrą radę, „might” wyraża przypuszczenie, a „don’t have to” oznacza „nie musisz” (w odróżnieniu od zakazu „mustn’t”!).',
      formulas: [
        {
          label: 'Rada i sugestia',
          pattern: "should / shouldn't + bezokolicznik (bez 'to'!)",
          example: 'You should definitely try shadowing for five minutes a day.'
        },
        {
          label: 'Obowiązek vs brak obowiązku (UWAGA!)',
          pattern: "mustn't = ZAKAZ  |  don't have to = NIE MUSISZ",
          example: "You don't have to reply today. / You mustn't share your password."
        },
        {
          label: 'Uprzejme prośby i przypuszczenia',
          pattern: 'Could you...? / Would you mind + -ing?  |  might / may (może)',
          example: 'Could you send me that file? / I might be five minutes late.'
        }
      ],
      polishTraps: [
        {
          wrong: 'You mustn’t come if you are busy. (mając na myśli „nie musisz”)',
          right: "You don't have to come if you're busy.",
          why: '„Mustn’t” to twardy zakaz („nie wolno Ci!”). Gdy coś nie jest konieczne, ZAWSZE używaj „don’t have to”.'
        },
        {
          wrong: 'I must to finish this today.',
          right: 'I have to finish this today. / I must finish this today.',
          why: 'Po can, could, should, must, might NIGDY nie stawiamy „to”!'
        },
        {
          wrong: 'Can you give me the report? (do klienta / przełożonego)',
          right: 'Could you please send me the report?',
          why: '„Could you...” natychmiast podnosi poziom uprzejmości i brzmi na solidne B1.'
        }
      ],
      quickExamples: [
        { en: "You don't have to rush — tomorrow is fine.", pl: 'Nie musisz się spieszyć — jutro będzie w porządku.' },
        { en: 'It might rain later, so you should take a jacket.', pl: 'Później może padać, więc powinieneś wziąć kurtkę.' },
        { en: 'Could you repeat that a bit more slowly, please?', pl: 'Czy mógłbyś to powtórzyć trochę wolniej?' }
      ]
    },
    cards: [
      {
        id: 'm5_c1',
        pl: 'Nie musisz odpisywać dziś — jutro rano w zupełności wystarczy.',
        en: "You don't have to reply today — tomorrow morning is completely fine.",
        chunk: "don't have to reply",
        pattern: "Brak obowiązku → don't have to + bezokolicznik",
        context: 'Praca / Mail',
        why: '„Nie musisz” to zawsze „don’t have to”. Gdybyś użył „mustn’t”, brzmiałoby to jak surowy zakaz („nie wolno Ci dziś odpisać!”).'
      },
      {
        id: 'm5_c2',
        pl: 'Czy mógłbyś mi to wyjaśnić jeszcze raz na prostym przykładzie?',
        en: 'Could you explain that to me again with a simple example?',
        chunk: 'Could you explain that to me',
        pattern: 'Uprzejma prośba → Could you + 1. forma (explain + co + to me)',
        context: 'Rozmowa',
        why: '„Could you...” brzmi dużo uprzejmiej niż „Can you...”. Uwaga na szyk po „explain”: ZAWSZE „explain SOMETHING to ME” (nigdy „explain me something”!).'
      },
      {
        id: 'm5_c3',
        pl: 'Mogę się spóźnić pięć minut przez ruch na drodze.',
        en: 'I might be five minutes late because of the traffic.',
        chunk: 'I might be ... late',
        pattern: 'Przypuszczenie → might + be + przymiotnik (BEZ „to”)',
        context: 'Praca / Mail',
        why: '„Might” oznacza „możliwe, że / może” i łączy się bezpośrednio z czasownikiem „be” (I might be late). Brzmi naturalniej niż szkolne „Maybe I will be late”.'
      },
      {
        id: 'm5_c4',
        pl: 'Nie wolno tu robić zdjęć podczas egzaminu.',
        en: "You mustn't take photos during the exam.",
        chunk: "You mustn't take photos",
        pattern: "Zakaz / przepis → mustn't + 1. forma (BEZ „to”)",
        context: 'Egzamin B1',
        why: 'Gdy czegoś zabrania regulamin („nie wolno”), używamy „mustn’t”. Zdjęcia po angielsku zawsze się „take” (take photos, nigdy „do” ani „make”).'
      },
      {
        id: 'm5_c5',
        pl: 'Moim zdaniem powinieneś najpierw skupić się na mówieniu.',
        en: 'In my opinion, you should focus on speaking first.',
        chunk: 'you should focus on',
        pattern: 'Rada → should + 1. forma (BEZ „to”) + focus ON + -ing',
        context: 'Egzamin B1',
        why: 'Po czasowniku modalnym „should” nie ma „to” (should focus). Ponadto po przyimku „on” (focus on) czynność zawsze dostaje końcówkę -ing (speaking).'
      },
      {
        id: 'm5_c6',
        pl: 'Czy miałbyś coś przeciwko, gdybym otworzył okno?',
        en: 'Would you mind if I opened the window?',
        chunk: 'Would you mind if I...',
        pattern: 'Bardzo uprzejma prośba → Would you mind if I + 2. forma (opened)',
        context: 'Rozmowa',
        why: 'Po „Would you mind if I...” używamy 2. formy czasownika (opened), bo to grzecznościowe „gdybym”. Uwaga: odpowiedź „nie mam nic przeciwko” to „No, not at all!” (nie „Yes”).'
      }
    ],
    quiz: [
      {
        prompt: 'Entrance to the museum is free on Sundays — you ___ buy a ticket.',
        options: ["mustn't", "don't have to", "shouldn't"],
        answer: 1,
        explanation: 'Wstęp jest darmowy, więc nie ma obowiązku (don’t have to), a nie zakaz.'
      },
      {
        prompt: 'You ___ use your phone while driving — it is illegal.',
        options: ["don't have to", "mustn't", "might not"],
        answer: 1,
        explanation: 'Skoro to nielegalne (zakaz), używamy „mustn’t”.'
      },
      {
        prompt: 'She ___ join us later, depending on when her meeting finishes.',
        options: ['might', 'must', 'should to'],
        answer: 0,
        explanation: 'Niepewność / możliwość („może do nas dołączy”) = „might”.'
      },
      {
        prompt: 'Which sentence is grammatically correct?',
        options: [
          'You should to practise every day.',
          'You should practise every day.',
          'You should practising every day.'
        ],
        answer: 1,
        explanation: 'Po modalnym „should” zawsze stoi czysty bezokolicznik bez „to”.'
      },
      {
        prompt: 'Sign at a train station: „Passengers ___ cross the tracks.”',
        options: ["mustn't", "don't have to", 'might'],
        answer: 0,
        explanation: 'Klasyczny znak z B1 Reading Part 1: surowy zakaz = „mustn’t”.'
      }
    ],
    builders: [
      {
        pl: 'Nie musisz przynosić niczego na spotkanie.',
        en: "You don't have to bring anything to the meeting.",
        tokens: ['You', "don't", 'have', 'to', 'bring', 'anything', 'to', 'the', 'meeting.'],
        hint: 'Szyk: You + don’t have to + czasownik + anything + dokąd.',
        why: 'Brak obowiązku wyrażamy przez „don’t have to”. W przeczeniu w angielskim nie stosujemy podwójnego przeczenia — zamiast „nothing” wstawiamy „anything”.'
      },
      {
        pl: 'Czy mógłbyś wysłać mi link jeszcze raz?',
        en: 'Could you send me the link again?',
        tokens: ['Could', 'you', 'send', 'me', 'the', 'link', 'again?'],
        hint: 'Szyk: Could + you + send + komu (me) + co (the link) + again.',
        why: 'Uprzejme pytanie zaczyna się od inwersji „Could you”, a po „send” najkrótszy naturalny szyk to: komu (me) → co (the link) → kiedy/ile razy (again).'
      },
      {
        pl: 'Później może padać, więc weź parasol.',
        en: 'It might rain later, so take an umbrella.',
        tokens: ['It', 'might', 'rain', 'later,', 'so', 'take', 'an', 'umbrella.'],
        hint: 'Szyk: It + might + rain + later, so + tryb rozkazujący (take...).',
        why: 'W zdaniach o pogodzie angielski wymaga podmiotu „It” (It might rain). Po „might” nie dajemy „to”, a przed samogłoską w „umbrella” stawiamy „an”.'
      }
    ],
    speaking: {
      scenario:
        'Twój znajomy chce zacząć regularnie biegać albo uczyć się języka, ale szybko traci motywację. Udziel mu przez 60 sekund 3–4 praktycznych rad używając: should, shouldn’t, don’t have to, might.',
      targetSeconds: 60,
      starters: [
        { en: 'First of all, I think you should...', pl: 'Przede wszystkim myślę, że powinieneś...' },
        { en: "You definitely shouldn't try to...", pl: 'Zdecydowanie nie powinieneś próbować...' },
        { en: "Remember, you don't have to...", pl: 'Pamiętaj, że nie musisz...' },
        { en: 'At first, it might feel..., but...', pl: 'Na początku może wydawać się..., ale...' }
      ],
      checklist: [
        'Użyłeś „should” i „shouldn’t” bez słowa „to”.',
        'Użyłeś „don’t have to” (nie musisz), żeby zdjąć presję.',
        'Użyłeś „might” do pokazania możliwego efektu.'
      ],
      modelAnswer:
        "If you want to stay motivated, first of all, you should start much smaller than you think. You don't have to study for an hour every single day — even ten minutes counts. You definitely shouldn't try to learn everything at once, because you'll quickly feel overwhelmed. At first, it might feel a bit slow, but if you track your small wins, you'll see real progress after just a few weeks."
    },
    b1Task: {
      type: 'reading',
      badge: 'B1 Reading Part 1 · Znaki i ogłoszenia',
      title: 'Zrozum sens ogłoszeń (modalne w praktyce)',
      instructions:
        'Przeczytaj 3 krótkie komunikaty w stylu egzaminu Cambridge B1 i zapisz własnymi słowami (po angielsku, 1–2 zdania na punkt), co dokładnie oznaczają, używając: don’t have to / mustn’t / should:\n1) „Library Notice: Silence please. Food and drinks are not permitted inside.”\n2) „Gym Offer: Bring a friend for free this Friday — no booking needed!”\n3) „Flight Update: Gate closes 25 minutes before departure. Arrive early.”',
      wordTarget: { min: 35, max: 90 },
      checklist: [
        'Punkt 1 wyjaśniłeś używając „mustn’t” (zakaz jedzenia/picia).',
        'Punkt 2 wyjaśniłeś używając „don’t have to” (nie trzeba rezerwować).',
        'Punkt 3 wyjaśniłeś używając „should” (warto/powinno się przyjść wcześnie).',
        'Nie dodałeś „to” po mustn’t ani should.'
      ],
      modelAnswer:
        "1) You mustn't eat or drink inside the library, and you have to stay quiet.\n2) You don't have to book in advance if you want to bring a friend to the gym on Friday.\n3) Passengers should arrive at the gate early because it closes 25 minutes before the flight."
    },
    externalResource: {
      title: 'BBC Learning English — Modals of Obligation (must, have to, should)',
      url: 'https://www.bbc.co.uk/learningenglish/english/course/lower-intermediate/unit-17/session-2',
      note: 'Świetna sesja audio tłumacząca różnicę mustn’t vs don’t have to.'
    }
  },

  // =========================================================================
  // MODUŁ 6
  // =========================================================================
  {
    id: 6,
    code: 'M06',
    phaseId: 2,
    title: 'Tryby warunkowe 0, 1 i 2 (If... — plany i opinie)',
    subtitle: 'Swobodnie odpowiesz na pytania „co jeśli...” i „co byś zrobił gdyby...”.',
    b1Tag: 'Must-have na B1',
    workMinutes: '6 min',
    homeMinutes: '18 min',
    cheatSheet: {
      coreIdea:
        'Na poziomie B1 potrzebujesz przede wszystkim 1. trybu (realne plany na przyszłość) i 2. trybu (gdybanie: „gdybym miał czas, to bym...”). Najważniejsza reguła świata: w części z „IF” NIGDY nie ma „will” ani „would”!',
      formulas: [
        {
          label: '1. tryb (Realna przyszłość: jeśli X, to Y)',
          pattern: 'If + Present Simple, ... WILL / CAN + czasownik',
          example: "If I practise every day, I'll pass the B1 exam."
        },
        {
          label: '2. tryb (Gdybanie teraz: gdyby X, to bym Y)',
          pattern: 'If + Past Simple, ... WOULD / COULD + czasownik',
          example: 'If I had more free time, I would travel more often.'
        },
        {
          label: 'Gotowiec do rad (B1 złoto!)',
          pattern: 'If I were you, I would...',
          example: "If I were you, I'd book the morning train."
        }
      ],
      polishTraps: [
        {
          wrong: 'If it will rain, we will stay at home.',
          right: "If it rains, we'll stay at home.",
          why: 'Po „if” nigdy nie stawiamy „will” — wrzucamy Present Simple!'
        },
        {
          wrong: 'If I would have more money, I would buy a new car.',
          right: 'If I had more money, I would buy a new car.',
          why: 'W polskim „gdybym miał” kusi podwójnym „would”. Po „if” dajemy Past Simple (had), a „would” tylko w drugiej części.'
        },
        {
          wrong: 'If I was you... (nie jest błędem w mowie, ale na egzaminie lepiej:)',
          right: 'If I were you, I would...',
          why: '„If I were you” brzmi elegancko i daje punkty za poprawną strukturę B1.'
        }
      ],
      quickExamples: [
        { en: "If you need any help, just let me know.", pl: 'Jeśli będziesz potrzebować pomocy, po prostu daj znać.' },
        { en: "I'd feel much more confident if I spoke English every day.", pl: 'Czułbym się dużo pewniej, gdybym mówił po angielsku codziennie.' },
        { en: 'What would you do if you could work from anywhere?', pl: 'Co byś zrobił, gdybyś mógł pracować z dowolnego miejsca?' }
      ]
    },
    cards: [
      {
        id: 'm6_c1',
        pl: 'Jeśli skończę wcześniej, zadzwonię do Ciebie po południu.',
        en: "If I finish early, I'll call you in the afternoon.",
        chunk: "If I finish ... I'll call",
        pattern: '1. tryb (realna przyszłość): If + Present Simple, ... will',
        context: 'Rozmowa',
        why: 'To realny plan na dziś, więc używamy 1. trybu warunkowego. Najważniejsza zasada: w części z „If” NIE ma „will” — mówimy „If I finish” (nie „If I will finish”), a „I’ll” stawiamy dopiero w drugiej części.'
      },
      {
        id: 'm6_c2',
        pl: 'Na Twoim miejscu zapisałbym się na egzamin na wiosnę.',
        en: "If I were you, I'd sign up for the exam in spring.",
        chunk: "If I were you, I'd...",
        pattern: "2. tryb (rada): If I were you, I'd + 1. forma",
        context: 'Egzamin B1',
        why: 'Stała konstrukcja do dawania rad: „If I were you” (z „were” zamiast „was” brzmi elegancko na B1) + „I’d” (= I would). Czasownik frazowy „sign up for” znaczy „zapisać się na”.'
      },
      {
        id: 'm6_c3',
        pl: 'Gdybym miał więcej wolnego czasu, częściej chodziłbym na siłownię.',
        en: 'If I had more free time, I would go to the gym more often.',
        chunk: 'If I had ... I would go',
        pattern: '2. tryb (gdybanie): If + Past Simple (had), ... would + 1. forma',
        context: 'Rozmowa',
        why: 'To sytuacja wyobrażona („gdybym miał — ale teraz nie mam”), więc 2. tryb: po „If” dajemy 2. formę („had”, NIGDY „would have”), a „would” trafia dopiero do drugiej części zdania.'
      },
      {
        id: 'm6_c4',
        pl: 'Jeśli coś się zmieni, od razu dam Ci znać.',
        en: "If anything changes, I'll let you know right away.",
        chunk: "If anything changes, I'll...",
        pattern: "1. tryb: If + anything + czasownik-s, ... I'll + 1. forma",
        context: 'Praca / Mail',
        why: 'W zdaniach warunkowych z „if” zamiast „something” naturalniej brzmi „anything” („cokolwiek”). Ponieważ „anything” to 3. osoba lp., dodajemy -s („changes”), bez „will”.'
      },
      {
        id: 'm6_c5',
        pl: 'Gdybym mógł pracować z każdego miejsca, wybrałbym Hiszpanię.',
        en: 'If I could work from anywhere, I would choose Spain.',
        chunk: 'If I could ... I would choose',
        pattern: '2. tryb: If + could (2. forma od can), ... would + 1. forma',
        context: 'Egzamin B1',
        why: 'W 2. trybie warunkowym „could” zastępuje „can” (działa jako jego forma przeszła). Dlatego nie dodajemy już „would” w części z „If”, tylko dopiero przed „choose”.'
      },
      {
        id: 'm6_c6',
        pl: 'Jeśli nie zarezerwujemy stolika, nie będzie wolnych miejsc.',
        en: "Unless we book a table, there won't be any free seats.",
        chunk: 'Unless we book',
        pattern: 'Unless (= if not) + zdanie twierdzące, ... won’t',
        context: 'Egzamin B1',
        why: '„Unless” już zawiera w sobie przeczenie („jeśli nie”), dlatego po nim dajemy zwykłe zdanie twierdzące („Unless we book”, nigdy „Unless we don’t book”).'
      }
    ],
    quiz: [
      {
        prompt: "If the train ___ late, we'll miss the start of the show.",
        options: ['will be', 'is', 'would be'],
        answer: 1,
        explanation: '1. tryb warunkowy: w części z „if” używamy Present Simple (is).'
      },
      {
        prompt: 'If I ___ a better laptop, I would edit videos faster.',
        options: ['would have', 'have', 'had'],
        answer: 2,
        explanation: '2. tryb warunkowy (gdybanie): If + Past Simple (had), ... would + czasownik.'
      },
      {
        prompt: "If I were you, I ___ tell him the truth immediately.",
        options: ['will', 'would', 'did'],
        answer: 1,
        explanation: 'Stała konstrukcja udzielania rad: „If I were you, I would...”.'
      },
      {
        prompt: "We won't finish on time ___ everyone helps.",
        options: ['if', 'unless', 'when'],
        answer: 1,
        explanation: '„Unless” oznacza „jeśli nie” — nie skończymy na czas, jeśli każdy nie pomoże.'
      },
      {
        prompt: 'What would you buy first if you ___ the lottery?',
        options: ['win', 'will win', 'won'],
        answer: 2,
        explanation: 'Mamy „would buy”, więc po „if” potrzebujemy 2. formy czasownika (won).'
      }
    ],
    builders: [
      {
        pl: 'Na Twoim miejscu zaakceptowałbym tę ofertę.',
        en: 'If I were you, I would accept that offer.',
        tokens: ['If', 'I', 'were', 'you,', 'I', 'would', 'accept', 'that', 'offer.'],
        hint: 'Szyk: Warunek (If I were you,) + rezultat (I would + 1. forma + dopełnienie).',
        why: 'Zaczynamy od stałego zwrotu „If I were you,” (po którym stawiamy przecinek), a w drugiej części „would” stoi bezpośrednio przed „accept”.'
      },
      {
        pl: 'Jeśli jutro będzie padać, zostaniemy w domu.',
        en: "If it rains tomorrow, we'll stay at home.",
        tokens: ['If', 'it', 'rains', 'tomorrow,', "we'll", 'stay', 'at', 'home.'],
        hint: 'Szyk: If + it + rains + tomorrow, + we’ll + stay + at home.',
        why: 'W 1. trybie po „If” używamy Present Simple („it rains”, bez „will”), bo warunek otwiera zdanie, a przyszłość („we’ll”) pojawia się dopiero po przecinku.'
      },
      {
        pl: 'Gdybym mówił płynnie, szukałbym pracy za granicą.',
        en: 'If I spoke fluently, I would look for a job abroad.',
        tokens: ['If', 'I', 'spoke', 'fluently,', 'I', 'would', 'look', 'for', 'a', 'job', 'abroad.'],
        hint: 'Szyk: If + 2. forma (spoke) + jak (fluently), + I would + look for + co + gdzie.',
        why: 'Po „If” stoi Past Simple (speak → spoke), bez „would”. „Look for” (= szukać) trzyma się razem jako jeden czasownik, a miejsce „abroad” zamyka zdanie.'
      }
    ],
    speaking: {
      scenario:
        'Pytanie w stylu B1 Speaking Part 4: „If you could take a month off work with full pay, how would you spend it? And if you pass your B1 exam this year, how will it change things for you?” Odpowiedz przez 60 sekund.',
      targetSeconds: 60,
      starters: [
        { en: 'If I had a whole month off, I would...', pl: 'Gdybym miał cały miesiąc wolnego, to bym...' },
        { en: 'I would probably spend half of it...', pl: 'Prawdopodobnie spędziłbym połowę na...' },
        { en: 'And if I pass the B1 exam, I will...', pl: 'A jeśli zdam egzamin B1, to...' },
        { en: 'If I were able to speak more freely, it would...', pl: 'Gdybym mógł mówić swobodniej, to by...' }
      ],
      checklist: [
        'Użyłeś poprawnie 2. trybu (If I had/could..., I would...).',
        'Użyłeś poprawnie 1. trybu (If I pass..., I will...).',
        'Nie wstawiłeś „will” ani „would” bezpośrednio po „if”.'
      ],
      modelAnswer:
        "If I had a whole month off work, I would definitely travel somewhere warm for at least two weeks. I'd love to visit Portugal or Spain and practise speaking English with people from different countries. I would also use the rest of the time to slow down and recharge. As for my English, if I pass the B1 exam, I'll feel much more confident at work and it will open up better career opportunities for me."
    },
    b1Task: {
      type: 'email',
      badge: 'B1 Writing · Rada dla znajomego',
      title: 'Doradź znajomemu w mailu (tryby warunkowe)',
      instructions:
        'Twój znajomy Tom zastanawia się, czy zmienić pracę na zdalną, czy zostać w biurze. Napisz mu krótkiego maila (70–100 słów), używając przynajmniej jednego zdania z 1. trybu (If you...) i jednego z 2. trybu (If I were you, I’d...).',
      wordTarget: { min: 65, max: 110 },
      checklist: [
        'Odniosłeś się do dylematu Toma.',
        'Użyłeś 1. trybu warunkowego (realna konsekwencja).',
        'Użyłeś 2. trybu warunkowego (If I were you, I’d...).',
        'Zakończyłeś przyjaznym pytaniem lub życzeniem powodzenia.'
      ],
      modelAnswer:
        "Hi Tom,\n\nThanks for asking! That's a big decision, so I understand why you're unsure.\n\nIf you choose the remote job, you'll save a lot of time on commuting every day. On the other hand, working from home can feel a bit lonely if you don't meet people regularly.\n\nIf I were you, I'd ask if a hybrid option is possible — maybe two days in the office and three at home. Let me know what you decide, and good luck!\n\nBest,\nEryk"
    },
    externalResource: {
      title: 'British Council LearnEnglish — Conditionals (Zero, First and Second)',
      url: 'https://learnenglish.britishcouncil.org/grammar/b1-b2-grammar/conditionals-zero-first-second',
      note: 'Przejrzyste podsumowanie 0/1/2 trybu z ćwiczeniami na poziomie B1.'
    }
  }
];
