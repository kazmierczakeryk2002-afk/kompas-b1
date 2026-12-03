// Etap 3 (Moduły 7–9) i Etap 4 (Moduły 10–12) — Płynność komunikacyjna i gotowość B1

export const MODULES_PART_2 = [
  // =========================================================================
  // MODUŁ 7
  // =========================================================================
  {
    id: 7,
    code: 'M07',
    phaseId: 3,
    title: 'Łączniki płynności i „kupowanie czasu” w mówieniu',
    subtitle: 'Zastąpisz ciszę i „yyy” naturalnymi łącznikami, które od razu brzmią na mocne B1.',
    b1Tag: 'Płynność + Speaking',
    workMinutes: '5 min',
    homeMinutes: '16 min',
    cheatSheet: {
      coreIdea:
        'Dlaczego zacinamy się podczas mówienia? Bo próbujemy ułożyć całe zdanie w ciszy. Native speakerzy kupują sobie 2 sekundy naturalnymi wtrąceniami („Well, to be honest...”, „Actually...”) i łączą myśli prostymi mostkami („although”, „however”, „so that”).',
      formulas: [
        {
          label: 'Kupowanie czasu (zamiast „yyy...”)',
          pattern: 'Actually... · To be honest... · Let me think... · Basically...',
          example: "That's a good question — to be honest, I've never thought about it."
        },
        {
          label: 'Kontrast (mimo że / jednak / z drugiej strony)',
          pattern: 'Although / Even though + ZDANIE  |  Despite / In spite of + RZECZOWNIK/-ing',
          example: 'Although I was tired, I finished the lesson. / Despite the rain, we went out.'
        },
        {
          label: 'Powód i skutek (ponieważ / dlatego / żeby)',
          pattern: 'Because + ZDANIE  |  Because of + RZECZOWNIK  |  So / Therefore',
          example: 'We stayed indoors because of the weather. / I practise daily so that I feel ready.'
        }
      ],
      polishTraps: [
        {
          wrong: 'Actually I live in Krakow. (mając na myśli „aktualnie / obecnie”)',
          right: 'Currently, I live in Krakow. („Actually” = właściwie / tak naprawdę!)',
          why: 'Najpopularniejszy fałszywy przyjaciel Polaków! „Actually” oznacza „właściwie/prawdę mówiąc”, a „obecnie” to „currently” lub „at the moment”.'
        },
        {
          wrong: 'Despite it rained, we walked.',
          right: 'Despite the rain, we walked. / Although it rained, we walked.',
          why: 'Po „despite” stawiamy rzeczownik lub -ing (nigdy pełne zdanie z podmiotem i orzeczeniem).'
        },
        {
          wrong: 'Because of I was late...',
          right: 'Because I was late... / Because of the traffic...',
          why: '„Because” + zdanie; „because of” + rzeczownik.'
        }
      ],
      quickExamples: [
        { en: 'To be honest, I prefer short daily sessions over long weekend classes.', pl: 'Szczerze mówiąc, wolę krótkie codzienne sesje niż długie zajęcia w weekend.' },
        { en: 'Even though English spelling is tricky, the grammar is quite logical.', pl: 'Mimo że angielska pisownia jest podchwytliwa, gramatyka jest całkiem logiczna.' },
        { en: 'On the one hand it is cheaper, on the other hand it takes longer.', pl: 'Z jednej strony to tańsze, z drugiej strony zajmuje więcej czasu.' }
      ]
    },
    cards: [
      {
        id: 'm7_c1',
        pl: 'Szczerze mówiąc, na początku trochę się tego obawiałem.',
        en: 'To be honest, I was a bit worried about it at first.',
        chunk: 'To be honest, ...',
        pattern: 'Wtrącenie (To be honest,) + osoba + was worried about + at first',
        context: 'Rozmowa',
        why: '„To be honest,” otwiera zdanie przed przecinkiem i daje Ci sekundę na zebranie myśli. „Worried” zawsze łączy się z przyimkiem „about” (worried about it), a „at first” naturalnie zamyka zdanie.'
      },
      {
        id: 'm7_c2',
        pl: 'Mimo że byłem zmęczony, zrobiłem krótką dziesięciominutową powtórkę.',
        en: 'Even though I was tired, I did a quick ten-minute review.',
        chunk: 'Even though I was tired',
        pattern: 'Even though + PEŁNE ZDANIE (I was tired), + druga część',
        context: 'Egzamin B1',
        why: 'Ponieważ po „mimo że” stoi pełne zdanie z podmiotem i czasownikiem („I was tired”), MUSISZ użyć „Even though” lub „Although” — tutaj „Despite” byłoby błędem!'
      },
      {
        id: 'm7_c3',
        pl: 'Spotkanie zostało przełożone z powodu problemów technicznych.',
        en: 'The meeting was postponed because of technical issues.',
        chunk: 'because of technical issues',
        pattern: 'because of + RZECZOWNIK (nie pełne zdanie!)',
        context: 'Praca / Mail',
        why: '„Technical issues” to sam rzeczownik bez czasownika, więc potrzebujesz „because of” (z „of”!). Samo „because” wymagałoby pełnego zdania, np. „because we had technical issues”.'
      },
      {
        id: 'm7_c4',
        pl: 'Z jednej strony praca zdalna oszczędza czas, ale z drugiej bywa samotna.',
        en: 'On the one hand, remote work saves time, but on the other hand, it can feel lonely.',
        chunk: 'On the one hand ... on the other hand',
        pattern: 'On the one hand, + zaleta, but on the other hand, + wada',
        context: 'Egzamin B1',
        why: 'W obu częściach stoi „the” („on THE one hand”, „on THE other hand”). W pierwszej części „remote work” = it, więc „saves” dostaje końcówkę -s.'
      },
      {
        id: 'm7_c5',
        pl: 'Mimo deszczu świetnie się bawiliśmy.',
        en: 'Despite the rain, we had a great time.',
        chunk: 'Despite the rain',
        pattern: 'Despite + RZECZOWNIK (BEZ „of”!) , + Past Simple',
        context: 'Egzamin B1',
        why: '„The rain” to rzeczownik (brak czasownika), więc używamy „Despite” (nie „Although”). Zapamiętaj: mówimy „Despite X” (bez „of”) ALBO „In spite of X” — nigdy „Despite of”.'
      },
      {
        id: 'm7_c6',
        pl: 'Właściwie, to bardzo dobre pytanie — pomyślmy przez chwilę.',
        en: "Actually, that's a really good question — let me think for a second.",
        chunk: "Actually, ... let me think",
        pattern: 'Actually (właściwie) + let + me + 1. forma (BEZ „to”)',
        context: 'Rozmowa',
        why: '„Actually” oznacza „właściwie / szczerze” (NIE „obecnie”!). Po „let me” zawsze stawiamy czysty bezokolicznik bez „to” („let me think”, nigdy „let me to think”).'
      }
    ],
    quiz: [
      {
        prompt: '___ I study every morning, I still forget irregular verbs sometimes.',
        options: ['Despite', 'Although', 'Because of'],
        answer: 1,
        explanation: 'Mamy pełne zdanie („I study...”) z kontrastem — pasuje „Although”.'
      },
      {
        prompt: 'We arrived late ___ the heavy traffic on the motorway.',
        options: ['because', 'because of', 'although'],
        answer: 1,
        explanation: 'Po „because of” stawiamy rzeczownik („the heavy traffic”).'
      },
      {
        prompt: '___ feeling a bit nervous, she gave a fantastic presentation.',
        options: ['Despite', 'Although', 'However'],
        answer: 0,
        explanation: 'Przed czasownikiem z końcówką -ing („feeling”) używamy „Despite”.'
      },
      {
        prompt: 'Which word means „obecnie / w tym momencie”?',
        options: ['Actually', 'Currently', 'Eventually'],
        answer: 1,
        explanation: '„Currently” = obecnie. „Actually” = właściwie / tak naprawdę; „eventually” = w końcu.'
      },
      {
        prompt: 'I loved the hotel. ___, the breakfast could have been better.',
        options: ['However', 'Despite', 'Although'],
        answer: 0,
        explanation: '„However,” stoi na początku nowego zdania przed przecinkiem i wprowadza kontrast.'
      }
    ],
    builders: [
      {
        pl: 'Mimo że było zimno, poszliśmy na spacer.',
        en: 'Although it was cold, we went for a walk.',
        tokens: ['Although', 'it', 'was', 'cold,', 'we', 'went', 'for', 'a', 'walk.'],
        hint: 'Szyk: Although + pełne zdanie (it was cold,) + co zrobiliśmy (we went for a walk).',
        why: 'Ponieważ opisujemy pogodę pełnym zdaniem („it was cold”), używamy „Although” (nie „Despite”). Po angielsku „iść na spacer” to stały zwrot „go for a walk”.'
      },
      {
        pl: 'Szczerze mówiąc, wolę uczyć się rano.',
        en: 'To be honest, I prefer studying in the morning.',
        tokens: ['To', 'be', 'honest,', 'I', 'prefer', 'studying', 'in', 'the', 'morning.'],
        hint: 'Szyk: Wtrącenie (To be honest,) + I prefer + czynność (-ing) + pora dnia.',
        why: 'Wtrącenie „To be honest,” otwiera zdanie. Po „prefer” dla ogólnych preferencji stawiamy formę -ing (studying), a pora dnia („in the morning”) kończy zdanie.'
      },
      {
        pl: 'Lot został opóźniony z powodu mgły.',
        en: 'The flight was delayed because of the fog.',
        tokens: ['The', 'flight', 'was', 'delayed', 'because', 'of', 'the', 'fog.'],
        hint: 'Szyk: Co (The flight) + strona bierna (was delayed) + because of + rzeczownik.',
        why: 'Przed samym rzeczownikiem („the fog”) zawsze stoi „because of”. „Was delayed” to strona bierna („został opóźniony”).'
      }
    ],
    speaking: {
      scenario:
        'Pytanie dyskusyjne B1: „Is it better to learn English alone with an app or in a traditional group class?” Porównaj obie strony przez 60 sekund, używając łączników kontrastu i wtrąceń płynności.',
      targetSeconds: 60,
      starters: [
        { en: "That's an interesting question — to be honest...", pl: 'To ciekawe pytanie — szczerze mówiąc...' },
        { en: 'On the one hand, learning alone is...', pl: 'Z jednej strony nauka samodzielna jest...' },
        { en: 'On the other hand, a group class...', pl: 'Z drugiej strony zajęcia w grupie...' },
        { en: 'Personally, even though..., I prefer...', pl: 'Osobiście, mimo że..., wolę...' }
      ],
      checklist: [
        'Użyłeś naturalnego otwarcia (To be honest / Actually / Well...).',
        'Pokazałeś dwie strony (On the one hand ... on the other hand / However).',
        'Użyłeś „although / even though” albo „despite” poprawnie.'
      ],
      modelAnswer:
        "That's a really good question. To be honest, both options have clear advantages. On the one hand, learning on your own with a clear plan is super flexible, because you can study for five minutes during a break at work. On the other hand, a group class forces you to speak with real people. However, even though group lessons are helpful, they can sometimes feel too slow. Personally, I prefer combining a structured daily app with regular speaking practice."
    },
    b1Task: {
      type: 'email',
      badge: 'B1 Writing · Opinia i rekomendacja',
      title: 'Krótka recenzja / opinia z łącznikami (B1)',
      instructions:
        'Napisz krótką wiadomość do znajomej (70–100 słów) polecając ulubioną aplikację, miejsce na wakacje albo serial. Użyj minimum 3 łączników z modułu: although/even though, however, because of, to be honest.',
      wordTarget: { min: 65, max: 110 },
      checklist: [
        'Użyłeś „although” lub „even though” z pełnym zdaniem.',
        'Użyłeś „however” lub „on the other hand” dla pokazania drobnego minusa.',
        'Wiadomość płynie gładko bez urywanych krótkich zdań.',
        'Mieścisz się w przedziale 70–100 słów.'
      ],
      modelAnswer:
        "Hi Kate,\n\nI wanted to recommend a great podcast called 6 Minute English. To be honest, I used to struggle with listening because of fast native accents. However, this podcast is really clear and covers interesting everyday topics.\n\nEven though each episode is only six minutes long, you learn useful vocabulary in context. On the one hand, it's short enough to listen to on the way home; on the other hand, it's packed with practical phrases. You should definitely give it a try!\n\nBest,\nEryk"
    },
    externalResource: {
      title: 'BBC 6 Minute English — naturalne łączniki w prawdziwej rozmowie',
      url: 'https://www.bbc.co.uk/learningenglish/english/features/6-minute-english',
      note: 'Posłuchaj 1 odcinka w domu i wyłap, jak prowadzący używają „Actually”, „Well”, „However”.'
    }
  },

  // =========================================================================
  // MODUŁ 8
  // =========================================================================
  {
    id: 8,
    code: 'M08',
    phaseId: 3,
    title: 'Zdania złożone i porównania (who / which / where + as...as)',
    subtitle: 'Wytłumaczysz każde brakujące słowo opisowo i płynnie porównasz opcje.',
    b1Tag: 'Speaking Part 2',
    workMinutes: '6 min',
    homeMinutes: '18 min',
    cheatSheet: {
      coreIdea:
        'Sekret płynności na poziomie B1? Kiedy zapomnisz słowa (np. „ładowarka”), NIE milkniesz — opisujesz je zdaniem względnym: „It’s the thing WHICH you use to charge your phone”. Do tego dokładne porównania („much easier than”, „not as expensive as”) robią z prostych zdań elegancki angielski.',
      formulas: [
        {
          label: 'Zdania względne (opisywanie rzeczy, ludzi, miejsc)',
          pattern: 'WHO (osoby) · WHICH / THAT (rzeczy) · WHERE (miejsca) · WHOSE (czyj)',
          example: "He's the colleague who helped me. / That's the café where we met."
        },
        {
          label: 'Porównania z wyczuciem (stopniowanie)',
          pattern: 'much / a bit + przymiotnik-er / more ... than  |  not as + przymiotnik + as',
          example: "Today's task is much easier than yesterday's. / It's not as hard as I thought."
        },
        {
          label: 'Najwyższy stopień + Present Perfect (klasyk B1)',
          pattern: 'the best / the most interesting ... I have ever + 3. forma',
          example: "That's the most useful course I've ever taken."
        }
      ],
      polishTraps: [
        {
          wrong: 'The man which called me yesterday...',
          right: 'The man who (albo that) called me yesterday...',
          why: 'Dla ludzi używamy „who” (lub „that”), nigdy „which”!'
        },
        {
          wrong: 'This laptop is more fast than my old one.',
          right: 'This laptop is faster (albo much faster) than my old one.',
          why: 'Krótkie przymiotniki (fast, cheap, easy, big) dostają końcówkę -er (faster, easier), nie „more”.'
        },
        {
          wrong: 'This is the place where I visited last year.',
          right: 'This is the place that/which I visited last year. (albo: where I stayed)',
          why: '„Where” używamy, gdy mówimy „GDZIE coś się działo” (in that place). Jeśli czasownik łączy się bez przyimka („visit a place”), używamy which/that.'
        }
      ],
      quickExamples: [
        { en: "It's an app that helps me stay consistent every day.", pl: 'To aplikacja, która pomaga mi utrzymać regularność każdego dnia.' },
        { en: "Speaking English isn't as scary as it used to be.", pl: 'Mówienie po angielsku nie jest już tak straszne jak kiedyś.' },
        { en: 'Could you recommend a quiet place where we can talk?', pl: 'Czy możesz polecić ciche miejsce, gdzie możemy porozmawiać?' }
      ]
    },
    cards: [
      {
        id: 'm8_c1',
        pl: 'To kolega, który pokazał mi, jak działa ten system.',
        en: "He's the colleague who showed me how this system works.",
        chunk: 'the colleague who showed me',
        pattern: 'Osoba + WHO + czynność  |  how + podmiot + czasownik (szyk twierdzący)',
        context: 'Praca / Mail',
        why: 'Dla ludzi ZAWSZE „who” (nigdy „which”). Zwróć też uwagę na końcówkę zdania: „how this system works” ma szyk twierdzący (bez „does”), bo nie jest to osobne pytanie.'
      },
      {
        id: 'm8_c2',
        pl: 'To wcale nie jest takie trudne, jak na początku myślałem.',
        en: "It's not as difficult as I thought at first.",
        chunk: 'not as difficult as',
        pattern: 'not as + ZWYKŁY przymiotnik + as (porównanie „nie tak... jak”)',
        context: 'Rozmowa',
        why: 'W konstrukcji „not as ... as” w środku ZAWSZE stoi podstawowa forma przymiotnika („difficult”, nigdy „more difficult”). To najbardziej naturalny sposób powiedzenia „nie tak X jak Y”.'
      },
      {
        id: 'm8_c3',
        pl: 'To ta kawiarnia, gdzie zazwyczaj spotykamy się w piątki.',
        en: "That's the café where we usually meet on Fridays.",
        chunk: 'the café where we...',
        pattern: 'Miejsce + WHERE + co tam robimy (we usually meet)',
        context: 'Rozmowa',
        why: '„Where” oznacza „w tym miejscu” (in that café), więc nie powtarzamy już przyimka na końcu. Dla powtarzających się dni tygodnia używamy „on” + liczby mnogiej („on Fridays”).'
      },
      {
        id: 'm8_c4',
        pl: 'Podróż pociągiem jest dużo wygodniejsza niż jazda samochodem w godzinach szczytu.',
        en: 'Travelling by train is much more comfortable than driving during rush hour.',
        chunk: 'much more comfortable than',
        pattern: 'much + stopień wyższy (more comfortable) + than',
        context: 'Egzamin B1',
        why: 'Długie przymiotniki stopniujemy przez „more” (more comfortable), a wzmocnienie „dużo” przed stopniem wyższym to ZAWSZE „much” (nigdy „very more comfortable”!).'
      },
      {
        id: 'm8_c5',
        pl: 'To urządzenie, które służy do robienia kopii zapasowej danych.',
        en: "It's a device which you use to back up your data.",
        chunk: "a device which you use to...",
        pattern: 'Rzecz + WHICH/THAT + you use to + 1. forma (cel)',
        context: 'Rozmowa',
        why: 'Dla rzeczy wybieramy „which” lub „that” (nie „who”). Cel wyrażamy przez „to + czasownik” („to back up”), a nie „for back up”. Ten schemat ratuje Cię, gdy zapomnisz konkretnego słowa!'
      },
      {
        id: 'm8_c6',
        pl: 'To najlepszy film, jaki kiedykolwiek widziałem.',
        en: "That's the best film I've ever seen.",
        chunk: "the best ... I've ever seen",
        pattern: 'the + stopień najwyższy + Present Perfect (I’ve ever + 3. forma)',
        context: 'Egzamin B1',
        why: 'Po stopniu najwyższym („the best / the most...”) z doświadczeniem z całego życia („kiedykolwiek”) po angielsku naturalnie wchodzi Present Perfect (I’ve ever seen, nie „I ever saw”).'
      }
    ],
    quiz: [
      {
        prompt: 'She is the manager ___ runs our Warsaw office.',
        options: ['which', 'who', 'where'],
        answer: 1,
        explanation: 'Mówimy o osobie („the manager”), więc używamy „who”.'
      },
      {
        prompt: 'The new version of the app is ___ faster than the previous one.',
        options: ['more', 'much', 'very'],
        answer: 1,
        explanation: 'Stopień wyższy („faster”) wzmacniamy słowem „much” lub „a lot” (nigdy „very faster”!).'
      },
      {
        prompt: 'This hotel is not ___ quiet as the one we stayed in last year.',
        options: ['so', 'more', 'as'],
        answer: 2,
        explanation: 'Konstrukcja porównawcza: „not as + przymiotnik + as”.'
      },
      {
        prompt: 'That is the town ___ my grandparents grew up.',
        options: ['which', 'where', 'who'],
        answer: 1,
        explanation: 'W tym miasteczku dorastali („in that town”), więc używamy „where”.'
      },
      {
        prompt: 'What is the most interesting place you ___?',
        options: ['ever visited', 'have ever visited', 'are ever visiting'],
        answer: 1,
        explanation: 'Po stopniu najwyższym („the most interesting”) z „ever” używamy Present Perfect.'
      }
    ],
    builders: [
      {
        pl: 'To nie jest tak drogie, jak się wydaje.',
        en: "It's not as expensive as it looks.",
        tokens: ["It's", 'not', 'as', 'expensive', 'as', 'it', 'looks.'],
        hint: 'Szyk: It’s not + as + przymiotnik (expensive) + as + it looks.',
        why: 'Konstrukcja „not as ... as” zamyka przymiotnik w środku jak w klamrze, a druga część „it looks” wymaga podmiotu „it” (w polskim „wydaje się” nie ma podmiotu, w angielskim zawsze musi być!).'
      },
      {
        pl: 'Szukam hotelu, który jest blisko dworca.',
        en: "I'm looking for a hotel which is close to the station.",
        tokens: ["I'm", 'looking', 'for', 'a', 'hotel', 'which', 'is', 'close', 'to', 'the', 'station.'],
        hint: 'Szyk: I’m looking for + rzecz + which is + close to + miejsce.',
        why: 'Mimo że hotel to miejsce, opisujemy go jako rzecz („KTÓRY jest blisko”), więc używamy „which” (a nie „where”). Po „close” zawsze idzie „to” (close to the station).'
      },
      {
        pl: 'Znam osobę, która może nam pomóc.',
        en: 'I know someone who can help us.',
        tokens: ['I', 'know', 'someone', 'who', 'can', 'help', 'us.'],
        hint: 'Szyk: I know + osoba (someone) + who + can + 1. forma + komu.',
        why: '„Know” to czasownik stanu (bez -ing), a „someone” to człowiek, więc łączymy je przez „who” (nie „which”). Po „can” czysty bezokolicznik „help”.'
      }
    ],
    speaking: {
      scenario:
        'Ćwiczenie na przełamanie blokady (Parafraza + Porównanie): Przez 60 sekund opisz (1) jedno narzędzie/aplikację, której używasz codziennie (używając which/that), oraz (2) porównaj życie w dużym mieście z życiem w mniejszym miasteczku (używając much ... than oraz not as ... as).',
      targetSeconds: 60,
      starters: [
        { en: 'One thing that I use every single day is...', pl: 'Jedną rzeczą, której używam codziennie, jest...' },
        { en: "It's a tool which helps me...", pl: 'To narzędzie, które pomaga mi...' },
        { en: 'Living in a big city is much more ... than...', pl: 'Życie w dużym mieście jest dużo bardziej ... niż...' },
        { en: "However, it's not as peaceful as...", pl: 'Jednak nie jest tak spokojne jak...' }
      ],
      checklist: [
        'Użyłeś zdania z „which” lub „that” do opisania rzeczy.',
        'Użyłeś „much + stopień wyższy + than”.',
        'Użyłeś „not as ... as” do naturalnego porównania.'
      ],
      modelAnswer:
        "One thing that I use every single day is my phone's calendar, which helps me keep track of work and study sessions. Speaking of lifestyle, living in a big city is much more convenient than living in a small town, because you have better public transport and more job opportunities. However, a big city is not as peaceful or affordable as a smaller town, where people usually know their neighbours and life feels slower."
    },
    b1Task: {
      type: 'reading',
      badge: 'B1 Grammar-in-Use · Transformacje zdań',
      title: 'Przepisz zdania inaczej, zachowując sens (styl egzaminacyjny)',
      instructions:
        'Przepisz poniższe 3 zdania po angielsku używając podanego słowa w nawiasie (świetny trening elastyczności na B1):\n1) Driving is more stressful than taking the train. → Taking the train is ___ driving. (AS)\n2) I met a woman. She speaks four languages. → I met a woman ___ four languages. (WHO)\n3) I have never read a better book than this one. → This is ___ I have ever read. (THE)',
      wordTarget: { min: 25, max: 70 },
      checklist: [
        'Zdanie 1 używa „not as stressful as”.',
        'Zdanie 2 łączy oba zdania słowem „who”.',
        'Zdanie 3 używa „the best book”.',
        'Wszystkie zdania zachowują dokładnie ten sam sens.'
      ],
      modelAnswer:
        "1) Taking the train is not as stressful as driving.\n2) I met a woman who speaks four languages.\n3) This is the best book I have ever read."
    },
    externalResource: {
      title: 'British Council — Relative Clauses (who, which, that, where)',
      url: 'https://learnenglish.britishcouncil.org/grammar/b1-b2-grammar/relative-clauses-defining-relative-clauses',
      note: 'Zwięzłe przykłady i interaktywny test poziomu B1.'
    }
  },

  // =========================================================================
  // MODUŁ 9
  // =========================================================================
  {
    id: 9,
    code: 'M09',
    phaseId: 3,
    title: 'Strona bierna i pytania pośrednie (profesjonalny ton)',
    subtitle: 'Zadasz bardzo kulturalne pytania w pracy i zrozumiesz formalne komunikaty B1.',
    b1Tag: 'Maile + B1 Reading',
    workMinutes: '6 min',
    homeMinutes: '16 min',
    cheatSheet: {
      coreIdea:
        'Dwie struktury, które natychmiast podnoszą Twój angielski z A2 na pełne B1: (1) Strona bierna (be + 3. forma), gdy ważniejszy jest fakt niż wykonawca („The invoice was paid”), oraz (2) Pytania pośrednie („Could you tell me where the station is?”) — uwaga na szyk twierdzący w drugiej części!',
      formulas: [
        {
          label: 'Strona bierna (Passive Voice)',
          pattern: 'am/is/are + 3. forma (teraźn.)  |  was/were + 3. forma (przeszłość)',
          example: 'English is spoken here. / The meeting was moved to Friday.'
        },
        {
          label: 'Pytania pośrednie (Polite / Indirect Questions)',
          pattern: 'Could you tell me / Do you know + słowo pytające + PODMIOT + CZASOWNIK',
          example: 'Could you tell me what time the train leaves? (NIE: does the train leave!)'
        },
        {
          label: 'Pytania pośrednie „czy...”',
          pattern: 'Do you know + IF / WHETHER + podmiot + czasownik',
          example: 'Do you know if the office is open on Saturday?'
        }
      ],
      polishTraps: [
        {
          wrong: 'Could you tell me where is the station?',
          right: 'Could you tell me where the station is?',
          why: 'W pytaniu pośrednim inwersja dzieje się TYLKO raz (w „Could you tell me”). Druga część ma zwykły szyk zdania twierdzącego!'
        },
        {
          wrong: 'Do you know what time does it start?',
          right: 'Do you know what time it starts?',
          why: 'Po „Do you know” wyrzucamy „do/does/did” i odmieniamy normalnie czasownik („it starts”).'
        },
        {
          wrong: 'The email was send yesterday.',
          right: 'The email was sent yesterday.',
          why: 'W stronie biernej ZAWSZE używamy 3. formy (sent, made, written, paid).'
        }
      ],
      quickExamples: [
        { en: 'The report will be sent by Friday afternoon.', pl: 'Raport zostanie wysłany do piątku po południu.' },
        { en: 'Could you let me know if this time works for you?', pl: 'Czy mógłbyś dać mi znać, czy ta godzina Ci pasuje?' },
        { en: 'This bridge was built over a hundred years ago.', pl: 'Ten most został zbudowany ponad sto lat temu.' }
      ]
    },
    cards: [
      {
        id: 'm9_c1',
        pl: 'Czy mógłbyś mi powiedzieć, o której zaczyna się spotkanie?',
        en: 'Could you tell me what time the meeting starts?',
        chunk: 'what time the meeting starts',
        pattern: 'Could you tell me + what time + PODMIOT + czasownik-s (BEZ does!)',
        context: 'Praca / Mail',
        why: 'Pytanie jest już w pierwszej części („Could you...?”), więc w drugiej wraca normalny szyk zdania twierdzącego: „the meeting starts” (nigdy „does the meeting start”).'
      },
      {
        id: 'm9_c2',
        pl: 'Czy wiesz może, czy faktura została już opłacona?',
        en: 'Do you happen to know if the invoice has been paid yet?',
        chunk: 'if the invoice has been paid',
        pattern: 'Do you know + IF + podmiot + has been + 3. forma (strona bierna)',
        context: 'Praca / Mail',
        why: '„Czy” w pytaniu pośrednim to „if”. Faktura została opłacona (nie sama się opłaciła!) i efekt liczy się teraz → strona bierna w Present Perfect („has been paid”), w szyku twierdzącym!'
      },
      {
        id: 'm9_c3',
        pl: 'Nasza rozmowa została przełożona na przyszły wtorek.',
        en: 'Our call was moved to next Tuesday.',
        chunk: 'was moved to',
        pattern: 'Strona bierna w przeszłości: was / were + 3. forma',
        context: 'Praca / Mail',
        why: 'Nie wskazujesz, kto przełożył rozmowę — liczy się sam fakt z przeszłości → „was moved” (strona bierna). Z „next Tuesday” nie dajemy przyimka „on” (po prostu „to next Tuesday”).'
      },
      {
        id: 'm9_c4',
        pl: 'Czy możesz dać mi znać, ile kosztuje ten kurs?',
        en: 'Could you let me know how much the course costs?',
        chunk: 'how much the course costs',
        pattern: 'Could you let me know + how much + podmiot + czasownik-s',
        context: 'Egzamin B1',
        why: 'Znowu pytanie pośrednie: inwersja jest tylko w „Could you”, więc w drugiej części nie ma „does” — mówimy normalnie „the course costs” z końcówką -s.'
      },
      {
        id: 'm9_c5',
        pl: 'Wszystkie materiały są wliczone w cenę.',
        en: 'All materials are included in the price.',
        chunk: 'are included in the price',
        pattern: 'Strona bierna (teraz): are + 3. forma (included) + in',
        context: 'Egzamin B1',
        why: 'Materiały są wliczane (liczba mnoga → „are” + 3. forma „included”). W angielskim zawsze „included IN the price” (nie „into”).'
      },
      {
        id: 'm9_c6',
        pl: 'Zastanawiam się, czy mógłbyś rzucić okiem na ten dokument.',
        en: 'I was wondering if you could take a quick look at this document.',
        chunk: 'I was wondering if you could...',
        pattern: 'I was wondering + if + podmiot + could + 1. forma',
        context: 'Praca / Mail',
        why: 'Past Continuous „I was wondering” brzmi w angielskim dużo miękcej i uprzejmiej niż „I want you to”. Po „if” wraca normalny szyk: „you could” (nie „could you”).'
      }
    ],
    quiz: [
      {
        prompt: 'Could you tell me where ___?',
        options: ['is the nearest ATM', 'the nearest ATM is', 'does the nearest ATM be'],
        answer: 1,
        explanation: 'Pytanie pośrednie: po „where” wraca normalny szyk (podmiot + is).'
      },
      {
        prompt: 'The old factory ___ into modern offices in 2019.',
        options: ['turned', 'was turned', 'is turning'],
        answer: 1,
        explanation: 'Fabryka sama się nie przerobiła — została przerobiona w 2019 (Past Simple Passive: was turned).'
      },
      {
        prompt: 'Do you know ___ the museum is open on Mondays?',
        options: ['that', 'if', 'does'],
        answer: 1,
        explanation: 'W pytaniu pośrednim typu „czy...” używamy „if” lub „whether”.'
      },
      {
        prompt: 'Lunch ___ at 1 p.m. every day during the conference.',
        options: ['serves', 'is served', 'was serve'],
        answer: 1,
        explanation: 'Stała rutyna w stronie biernej („jest serwowany”) = is served.'
      },
      {
        prompt: 'Could you let me know what time ___?',
        options: ['does the bus leave', 'the bus leaves', 'leaves the bus'],
        answer: 1,
        explanation: 'W drugiej części pytania pośredniego bez „does” — normalny szyk „the bus leaves”.'
      }
    ],
    builders: [
      {
        pl: 'Czy mógłbyś mi powiedzieć, gdzie jest dworzec?',
        en: 'Could you tell me where the station is?',
        tokens: ['Could', 'you', 'tell', 'me', 'where', 'the', 'station', 'is?'],
        hint: 'Szyk: Could you tell me + where + PODMIOT (the station) + czasownik (is) na końcu!',
        why: 'Najczęstszy błąd to „where is the station”. Ponieważ „Could you” już otwiera pytanie, druga część musi mieć szyk zdania twierdzącego: „the station is”!'
      },
      {
        pl: 'Ten budynek został otwarty w zeszłym roku.',
        en: 'This building was opened last year.',
        tokens: ['This', 'building', 'was', 'opened', 'last', 'year.'],
        hint: 'Szyk: Podmiot (This building) + was + 3. forma (opened) + kiedy (last year).',
        why: 'Budynek „został otwarty” w zamkniętej przeszłości („last year”) → strona bierna Past Simple: „was + 3. forma”, a określenie czasu kończy zdanie.'
      },
      {
        pl: 'Czy wiesz, czy jutro biuro jest otwarte?',
        en: 'Do you know if the office is open tomorrow?',
        tokens: ['Do', 'you', 'know', 'if', 'the', 'office', 'is', 'open', 'tomorrow?'],
        hint: 'Szyk: Do you know + if + podmiot (the office) + is open + kiedy (tomorrow).',
        why: 'W pytaniu pośrednim „czy” tłumaczymy jako „if”, a po nim stawiamy normalny szyk (the office is open — nigdy „is the office open”). Czas „tomorrow” stoi na końcu.'
      }
    ],
    speaking: {
      scenario:
        'Scenka w podróży / szkole językowej (B1 Roleplay): Dzwonisz do szkoły językowej lub hotelu. Przez 45–60 sekund zadaj 4 uprzejme pytania pośrednie (o cenę, godziny, czy materiały/śniadanie są wliczone w cenę i jak się zapisać).',
      targetSeconds: 60,
      starters: [
        { en: "Hello, I'm calling to ask about...", pl: 'Dzień dobry, dzwonię zapytać o...' },
        { en: 'First, could you tell me how much...?', pl: 'Po pierwsze, czy może mi Pan/Pani powiedzieć ile...?' },
        { en: 'Do you know if ... is included in the price?', pl: 'Czy wie Pan/Pani, czy ... jest wliczone w cenę?' },
        { en: 'Also, I was wondering what time...', pl: 'Ponadto zastanawiałem się, o której...' }
      ],
      checklist: [
        'Zadałeś przynajmniej 3 pytania pośrednie z poprawnym szykiem (bez do/does w środku).',
        'Użyłeś formy biernej („is included” / „are provided”).',
        'Brzmiało to uprzejmie i spokojnie, jak naturalna rozmowa.'
      ],
      modelAnswer:
        "Hello, I'm calling to ask a few questions about your evening B1 English course. First, could you tell me when the next group starts and how much the course costs? Also, do you know if all study materials are included in the price? Finally, I was wondering if it's possible to take a short level test before signing up. Thank you very much for your help!"
    },
    b1Task: {
      type: 'email',
      badge: 'B1 Writing · Zapytanie (TELC / Praca)',
      title: 'Zapytanie mailowe z pytaniami pośrednimi',
      instructions:
        'Chcesz zapisać się na egzamin B1 w centrum egzaminacyjnym. Napisz uprzejmego maila (70–100 słów) z pytaniami: (1) kiedy jest najbliższy termin, (2) ile wynosi opłata, (3) czy wyniki są wysyłane online i (4) jak się zarejestrować.',
      wordTarget: { min: 65, max: 110 },
      checklist: [
        'Użyłeś formalnego/półformalnego otwarcia (Dear Sir/Madam lub Hello + nazwa).',
        'Zadałeś minimum 2 pytania pośrednie z poprawnym szykiem.',
        'Użyłeś strony biernej (np. are sent / is required).',
        'Zakończyłeś naturalnie (I look forward to hearing from you / Kind regards).'
      ],
      modelAnswer:
        "Hello,\n\nI am writing to ask for some details about the upcoming B1 English exam at your centre.\n\nFirst, could you tell me when the next available exam date is and how much the registration fee costs? I would also like to know if the results are sent online and how long it usually takes to receive the certificate. Finally, could you let me know what documents are needed to register?\n\nI look forward to hearing from you.\n\nKind regards,\nEryk"
    },
    externalResource: {
      title: 'BBC Learning English — Indirect Questions & Passive Voice',
      url: 'https://www.bbc.co.uk/learningenglish/english/course/lower-intermediate/unit-22/session-2',
      note: 'Świetna powtórka strony biernej z krótkim nagraniem.'
    }
  },

  // =========================================================================
  // MODUŁ 10
  // =========================================================================
  {
    id: 10,
    code: 'M10',
    phaseId: 4,
    title: 'Maile i wiadomości — wzór na B1 Writing Part 1 (PET / TELC)',
    subtitle: 'Opanujesz gotowy szkielet maila ~100 słów, żeby pisać szybko, naturalnie i na pełną pulę punktów.',
    b1Tag: 'Egzamin B1 · Writing',
    workMinutes: '5 min',
    homeMinutes: '20 min',
    cheatSheet: {
      coreIdea:
        'Na egzaminie Cambridge B1 Preliminary (Writing Part 1) i TELC B1 dostajesz maila z 4 krótkimi notatkami na marginesie (np. „Say yes!”, „Explain why”, „Suggest a time”, „Ask about...”). Złota zasada: 1 notatka = 1 krótki akapit / 1–2 konkretne zdania. Razem ok. 100 słów. Zero lania wody!',
      formulas: [
        {
          label: 'Otwarcie (przyjacielskie vs półformalne)',
          pattern: 'Hi [Name], Thanks for your email! / Great to hear from you.',
          example: 'Hi Sam, Thanks for your email — it was great to hear from you!'
        },
        {
          label: 'Propozycja, odmowa i przeprosiny (złote klocki)',
          pattern: 'How about + -ing? · Why don’t we...? · I’m afraid I can’t... · Sorry I couldn’t...',
          example: "I'd love to come! How about meeting at 6 p.m. near the station?"
        },
        {
          label: 'Zakończenie',
          pattern: 'Let me know what you think! / Speak soon, / Best wishes, / Kind regards,',
          example: 'Let me know if that works for you. Speak soon, Eryk'
        }
      ],
      polishTraps: [
        {
          wrong: 'I suggest to go to the cinema.',
          right: 'I suggest going to the cinema. / How about going to the cinema?',
          why: 'Po „suggest” i „How about” stawiamy czasownik z końcówką -ing (nigdy „suggest to do”)!'
        },
        {
          wrong: 'I look forward to hear from you.',
          right: 'I look forward to hearing from you.',
          why: 'W tym zwrocie „to” jest przyimkiem, więc wymaga -ing („hearing”).'
        },
        {
          wrong: 'Pominięcie jednego z 4 punktów polecenia na egzaminie.',
          right: 'Odhacz wszystkie 4 notatki przed wysłaniem!',
          why: 'Na egzaminie B1 pominięcie choćby 1 z 4 punktów natychmiast obcina ocenę za Content.'
        }
      ],
      quickExamples: [
        { en: "Thanks for getting back to me so quickly.", pl: 'Dzięki za tak szybką odpowiedź.' },
        { en: "I'm afraid I won't be able to make it on Tuesday.", pl: 'Obawiam się, że nie dam rady dotrzeć we wtorek.' },
        { en: 'How about grabbing coffee before the workshop?', pl: 'A może wyskoczymy na kawę przed warsztatami?' }
      ]
    },
    cards: [
      {
        id: 'm10_c1',
        pl: 'Dzięki za wiadomość — miło słyszeć, co u Ciebie!',
        en: 'Thanks for your email — it was great to hear from you!',
        chunk: 'great to hear from you',
        pattern: 'Thanks for + rzeczownik  |  it was great + to + 1. forma',
        context: 'Egzamin B1',
        why: 'Po przymiotniku („great / nice / good”) w angielskim stawiamy „to + bezokolicznik” (great to hear). Czas przeszły „it was” odnosi się do momentu przeczytania wiadomości — brzmi najbardziej naturalnie.'
      },
      {
        id: 'm10_c2',
        pl: 'Obawiam się, że w czwartek nie dam rady się spotkać.',
        en: "I'm afraid I won't be able to make it on Thursday.",
        chunk: "I'm afraid I won't be able to make it",
        pattern: "I'm afraid (łagodzi odmowę) + won't be able to + 1. forma",
        context: 'Praca / Mail',
        why: '„I’m afraid” zmiękcza odmowę, żeby nie brzmiała szorstko. „Can” nie ma formy przyszłej („will can” nie istnieje!), więc w przyszłości używamy „won’t be able to”. „Make it” = dać radę przyjść.'
      },
      {
        id: 'm10_c3',
        pl: 'A może spotkalibyśmy się w sobotę rano zamiast w piątek?',
        en: 'How about meeting on Saturday morning instead of Friday?',
        chunk: 'How about meeting',
        pattern: 'Propozycja: How about + czasownik-ing (NIGDY „to meet”!)',
        context: 'Egzamin B1',
        why: '„About” jest przyimkiem, a po przyimku w angielskim czasownik ZAWSZE dostaje końcówkę -ing („How about meeting?”). Dni tygodnia łączą się z „on” (on Saturday morning).'
      },
      {
        id: 'm10_c4',
        pl: 'Daj znać, czy ten plan Ci odpowiada.',
        en: 'Let me know if that plan works for you.',
        chunk: 'works for you',
        pattern: 'Let me know + if + podmiot + czasownik-s',
        context: 'Praca / Mail',
        why: 'Po „let me” nie ma „to” (let me know). „Works for you” to idiom z codziennej pracy i maili („pasuje Ci”), znacznie naturalniejszy niż dosłowne „suits/fits you”.'
      },
      {
        id: 'm10_c5',
        pl: 'Proponuję zarezerwować bilety wcześniej, żeby uniknąć kolejek.',
        en: 'I suggest booking the tickets in advance to avoid queues.',
        chunk: 'I suggest booking',
        pattern: 'suggest + czasownik-ing (BEZ „to”!) + to + cel (to avoid)',
        context: 'Egzamin B1',
        why: 'Czasownik „suggest” ZAWSZE łączy się z formą -ing („suggest booking”, NIGDY „suggest to book”!). Natomiast cel („żeby uniknąć”) wyrażamy przez „to + 1. forma” („to avoid”).'
      },
      {
        id: 'm10_c6',
        pl: 'Czekam na Twoją odpowiedź i do usłyszenia wkrótce.',
        en: 'I look forward to hearing from you — speak soon!',
        chunk: 'look forward to hearing',
        pattern: 'look forward to + czasownik-ing (hearing)',
        context: 'Praca / Mail',
        why: 'W wyrażeniu „look forward to” słówko „to” jest przyimkiem (a nie częścią bezokolicznika), dlatego ZAWSZE stawiamy po nim -ing: „to hearing”, nigdy „to hear”!'
      }
    ],
    quiz: [
      {
        prompt: 'How about ___ a quick lunch after the workshop?',
        options: ['to have', 'having', 'have'],
        answer: 1,
        explanation: 'Po „How about” zawsze stawiamy czasownik z końcówką -ing (having).'
      },
      {
        prompt: 'I suggest ___ the earlier train so we arrive relaxed.',
        options: ['taking', 'to take', 'take'],
        answer: 0,
        explanation: 'Po „suggest” nigdy nie dajemy „to” — używamy formy -ing („taking”).'
      },
      {
        prompt: 'I look forward to ___ from you next week.',
        options: ['hear', 'hearing', 'heard'],
        answer: 1,
        explanation: 'Stała konstrukcja: „look forward to + -ing” (hearing).'
      },
      {
        prompt: 'Which phrase is the most natural way to say „nie dam rady przyjść”?',
        options: [
          "I'm afraid I can't make it.",
          "I'm fear I cannot do it.",
          'I afraid I will not come.'
        ],
        answer: 0,
        explanation: '„I’m afraid I can’t make it” to wzorcowy, naturalny zwrot na B1.'
      },
      {
        prompt: 'What is the target word count for Cambridge B1 Preliminary Writing Part 1?',
        options: ['About 35–45 words', 'About 100 words', 'About 250 words'],
        answer: 1,
        explanation: 'W Cambridge B1 Preliminary piszesz ok. 100 słów (bezpieczny zakres 90–120 słów) i realizujesz wszystkie 4 notatki.'
      }
    ],
    builders: [
      {
        pl: 'A może spotkalibyśmy się przed dworcem?',
        en: 'How about meeting in front of the station?',
        tokens: ['How', 'about', 'meeting', 'in', 'front', 'of', 'the', 'station?'],
        hint: 'Szyk: How about + -ing (meeting) + gdzie (in front of the station).',
        why: 'Po przyimku „about” czasownik musi mieć formę -ing (meeting), a „przed” w sensie miejsca to zawsze trzy słowa „in front of”.'
      },
      {
        pl: 'Obawiam się, że jutro nie dam rady przyjść.',
        en: "I'm afraid I can't make it tomorrow.",
        tokens: ["I'm", 'afraid', 'I', "can't", 'make', 'it', 'tomorrow.'],
        hint: 'Szyk: I’m afraid + I can’t make it + kiedy (tomorrow).',
        why: 'Zamiast dosłownego „come”, w naturalnym angielskim mówimy „make it” (= dotrzeć/dać radę), a określenie czasu „tomorrow” zamyka zdanie.'
      },
      {
        pl: 'Proponuję zacząć trochę wcześniej.',
        en: 'I suggest starting a bit earlier.',
        tokens: ['I', 'suggest', 'starting', 'a', 'bit', 'earlier.'],
        hint: 'Szyk: I suggest + czasownik-ing (starting) + a bit earlier.',
        why: 'Po „suggest” od razu wchodzi forma -ing („starting”, bez „to”), a „trochę wcześniej” to kolokacja „a bit earlier”.'
      }
    ],
    speaking: {
      scenario:
        'Rozgrzewka przed pisaniem maili: Wypowiedz na głos (45 sekund) krótką wiadomość głosową do znajomego z zagranicy — zaproś go na weekend do swojego miasta, zasugeruj 2 aktywności i zapytaj, kiedy przylatuje.',
      targetSeconds: 45,
      starters: [
        { en: 'Hey! I was thinking — how about visiting...?', pl: 'Hej! Pomyślałem — może wpadniesz...?' },
        { en: 'We could easily spend Saturday...', pl: 'Spokojnie moglibyśmy spędzić sobotę...' },
        { en: 'I suggest staying somewhere near...', pl: 'Proponuję zatrzymać się gdzieś blisko...' },
        { en: 'Let me know what dates work best for you!', pl: 'Daj znać, jakie daty najbardziej Ci pasują!' }
      ],
      checklist: [
        'Użyłeś „How about + -ing” lub „I suggest + -ing”.',
        'Zaproponowałeś 2 konkretne pomysły.',
        'Brzmiało swobodnie jak prawdziwa wiadomość głosowa.'
      ],
      modelAnswer:
        "Hey Chris! I was just thinking — how about visiting me here next month for a long weekend? It would be awesome to catch up properly. On Saturday, we could explore the old town and try some great local food, and on Sunday I suggest going for a short hike outside the city if the weather is good. You don't have to book a hotel, because you can stay at my place. Let me know which weekend works best for you!"
    },
    b1Task: {
      type: 'email',
      badge: 'Egzamin Cambridge B1 · Writing Part 1',
      title: 'Pełny mail egzaminacyjny (~100 słów, 4 punkty)',
      instructions:
        'Mail od kolegi (Chris): „Hi! I’m planning to organise a small group trip to the mountains next Saturday. Would you like to join us? [1. Powiedz, że chętnie!] We can either go by train or rent a car — what do you prefer? [2. Wybierz i uzasadnij] Also, do you know anyone else who might want to come? [3. Odpowiedz] Let me know if you have any questions! [4. Zadaj pytanie o sprzęt lub godzinę]” — Napisz ok. 100 słów.',
      wordTarget: { min: 85, max: 125 },
      checklist: [
        'Punkt 1: Entuzjastycznie przyjąłeś zaproszenie.',
        'Punkt 2: Wybrałeś pociąg LUB auto i krótko uzasadniłeś (because / much more...).',
        'Punkt 3: Odpowiedziałeś na pytanie o znajomych.',
        'Punkt 4: Zadałeś konkretne pytanie (najlepiej pośrednie: Could you tell me...?).'
      ],
      modelAnswer:
        "Hi Chris,\n\nThanks for your email — I'd love to join you on the trip next Saturday! A day in the mountains sounds like a great way to relax.\n\nPersonally, I'd prefer going by train because it's much less stressful than driving, and we won't have to worry about parking. My friend Lukas loves hiking too, so I'll ask him if he's free to come along.\n\nCould you tell me what time we're planning to leave and if we need to bring our own lunch?\n\nSpeak soon,\nEryk"
    },
    externalResource: {
      title: 'Cambridge English — B1 Preliminary Official Writing Sample & Tips',
      url: 'https://www.cambridgeenglish.org/exams-and-tests/preliminary/preparation/',
      note: 'Oficjalne darmowe arkusze przykładowe Cambridge B1 Preliminary (PET).'
    }
  },

  // =========================================================================
  // MODUŁ 11
  // =========================================================================
  {
    id: 11,
    code: 'M11',
    phaseId: 4,
    title: 'Mówienie B1: Opis zdjęcia (1 min) i Dyskusja z partnerem',
    subtitle: 'Dostaniesz żelazną 4-krokową formułę na opis zdjęcia i dyskusję — zero pustki w głowie.',
    b1Tag: 'Egzamin B1 · Speaking',
    workMinutes: '5 min',
    homeMinutes: '20 min',
    cheatSheet: {
      coreIdea:
        'Na egzaminie B1 (Cambridge PET Speaking Part 2 i 3 oraz TELC) najgorsze to zacząć chaotycznie i urwać po 15 sekundach. Zamiast tego jedziesz według stałego schematu 4 kroków: (1) Ogólny obrazek → (2) Kto i co robi (Present Continuous!) → (3) Tło i detale → (4) Domysły i nastrój (They look / might be).',
      formulas: [
        {
          label: 'Opis zdjęcia — 4 niezawodne kroki (1 minuta)',
          pattern: '1. In this photo, I can see...  2. On the left / In the foreground, they are -ing  3. In the background...  4. They look happy / It might be...',
          example: 'In the foreground, a young woman is working on a laptop in a bright café.'
        },
        {
          label: 'Dyskusja z partnerem (Speaking Part 3 — wspólny wybór)',
          pattern: 'What do you think about...? · That’s a good point, however... · Shall we go with...?',
          example: "That's a good point, although I think option B would be more practical. What do you think?"
        },
        {
          label: 'Gdy braknie słowa na egzaminie (Parafraza)',
          pattern: "I can't remember the exact word, but it's a kind of... / something you use for...",
          example: "He's holding something you use for fixing bikes."
        }
      ],
      polishTraps: [
        {
          wrong: 'On the photo, a man sits on a chair.',
          right: 'IN the photo, a man IS SITTING on a chair.',
          why: 'Zawsze „IN the photo” (nie „on”) i do opisywania akcji na zdjęciu ZAWSZE Present Continuous (is sitting, are talking)!'
        },
        {
          wrong: 'I agree with you. (i cisza)',
          right: "I totally agree, especially because... What about the next one?",
          why: 'Na egzaminie B1 egzaminator ocenia podtrzymywanie rozmowy — zawsze dodaj 1 powód i oddaj piłkę pytaniem!'
        },
        {
          wrong: 'Mówienie „maybe he is happy” pięć razy z rzędu.',
          right: 'He looks quite relaxed / He seems to be enjoying it / They might be friends.',
          why: '„Look / seem / might be” robi ogromne wrażenie na ocenie z zakresu leksykalnego B1.'
        }
      ],
      quickExamples: [
        { en: 'In the background, there are a few shelves full of books.', pl: 'W tle widać kilka półek pełnych książek.' },
        { en: 'They both seem really focused on what they are doing.', pl: 'Oboje wydają się bardzo skupieni na tym, co robią.' },
        { en: 'So, shall we agree on the coffee shop as the best option?', pl: 'To co, zgadzamy się, że kawiarnia to najlepsza opcja?' }
      ]
    },
    cards: [
      {
        id: 'm11_c1',
        pl: 'Na pierwszym planie widzę dwie osoby, które rozmawiają przy stole.',
        en: 'In the foreground, I can see two people who are talking at a table.',
        chunk: 'In the foreground ... are talking',
        pattern: 'In the foreground + I can see + osoby + WHO + Present Continuous',
        context: 'Egzamin B1',
        why: 'Czynności zamrożone na zdjęciu ZAWSZE opisujemy w Present Continuous („are talking”, nie „talk”). Dla ludzi używamy „who”, a miejsce pierwszego planu to „In the foreground”.'
      },
      {
        id: 'm11_c2',
        pl: 'W tle widać duże okno i kilka zielonych roślin.',
        en: 'In the background, there is a large window and some green plants.',
        chunk: 'In the background, there is...',
        pattern: 'In the background + there is (bo pierwszy element jest w l.poj.)',
        context: 'Egzamin B1',
        why: 'Gdy opisujesz, co znajduje się w tle, używasz „there is / there are”. Tutaj pierwszy rzeczownik to „a large window” (l. poj.), dlatego naturalnie mówimy „there is”.'
      },
      {
        id: 'm11_c3',
        pl: 'Wyglądają na zrelaksowanych — być może świętują coś razem.',
        en: 'They look quite relaxed — they might be celebrating something together.',
        chunk: 'They look ... they might be',
        pattern: 'look + przymiotnik (relaxed)  |  might be + -ing (domysł o czynności)',
        context: 'Egzamin B1',
        why: 'Po „look” w znaczeniu „wyglądać na” dajemy przymiotnik (relaxed — bez „like”!). „Might be celebrating” to spekulacja o tym, co właśnie robią na zdjęciu — świetnie punktowane na B1.'
      },
      {
        id: 'm11_c4',
        pl: 'To dobra uwaga, ale myślę, że druga opcja byłaby praktyczniejsza.',
        en: "That's a good point, but I think the second option would be more practical.",
        chunk: "That's a good point, but...",
        pattern: 'Zgoda częściowa + but + I think + would be + stopień wyższy',
        context: 'Egzamin B1',
        why: 'W dyskusji (Speaking Part 3) najpierw doceniasz pomysł partnera („That’s a good point”), a potem używasz „would be” (tryb przypuszczający: „byłaby”), co brzmi kulturalnie i naturalnie.'
      },
      {
        id: 'm11_c5',
        pl: 'Co myślisz o tym pomyśle? Myślisz, że większości ludzi by się spodobał?',
        en: 'What do you think about this idea? Do you think most people would enjoy it?',
        chunk: 'What do you think about...?',
        pattern: 'What do you think about + rzecz?  |  Do you think + podmiot + would...?',
        context: 'Egzamin B1',
        why: 'Pytanie „What do you think ABOUT...” (nie „of” przy opinii w rozmowie) włącza partnera do rozmowy. Zauważ: „most people” piszemy bez „the” i bez „of”!'
      },
      {
        id: 'm11_c6',
        pl: 'Nie pamiętam dokładnego słowa, ale to taki rodzaj torby na laptopa.',
        en: "I can't remember the exact word, but it's a kind of bag for a laptop.",
        chunk: "it's a kind of...",
        pattern: "Parafraza: it's a kind of + ogólne słowo + for + zastosowanie",
        context: 'Rozmowa',
        why: 'Kiedy brakuje Ci słówka, „a kind of + ogólna nazwa” pozwala nie przerywać zdania. „Remember” po „can’t” stoi w 1. formie i nie ma końcówki -ing.'
      }
    ],
    quiz: [
      {
        prompt: '___ the photo, a group of colleagues are sitting around a table.',
        options: ['On', 'In', 'At'],
        answer: 1,
        explanation: 'Po angielsku zawsze mówimy „IN the photo / IN the picture”.'
      },
      {
        prompt: 'When describing what people are doing in a photo, which tense should you use?',
        options: ['Present Simple (she smiles)', 'Present Continuous (she is smiling)', 'Past Simple (she smiled)'],
        answer: 1,
        explanation: 'Akcję zamrożoną na zdjęciu zawsze opisujemy w Present Continuous (is smiling, are wearing).'
      },
      {
        prompt: 'They ___ very enthusiastic about the project.',
        options: ['are looking', 'seem', 'seeming'],
        answer: 1,
        explanation: '„Seem” (wydawać się) to czasownik stanu — nie używamy go z -ing.'
      },
      {
        prompt: 'How do you politely move to a final decision in B1 Speaking Part 3?',
        options: [
          'I choose this, finish.',
          'So, shall we go with this option then?',
          'We must take it now.'
        ],
        answer: 1,
        explanation: '„So, shall we go with...?” brzmi naturalnie, uprzejmie i egzaminacyjnie.'
      },
      {
        prompt: 'On the left-hand ___, there is a man wearing a blue jacket.',
        options: ['part', 'side', 'corner'],
        answer: 1,
        explanation: 'Naturalna kolokacja: „on the left-hand side” / „on the right” / „in the top corner”.'
      }
    ],
    builders: [
      {
        pl: 'Na pierwszym planie kobieta pracuje na laptopie.',
        en: 'In the foreground, a woman is working on a laptop.',
        tokens: ['In', 'the', 'foreground,', 'a', 'woman', 'is', 'working', 'on', 'a', 'laptop.'],
        hint: 'Szyk: Gdzie (In the foreground,) + kto (a woman) + Present Continuous (is working) + on a laptop.',
        why: 'Lokalizacja na zdjęciu („In the foreground,”) otwiera zdanie, po czym opisujemy akcję na zdjęciu w Present Continuous („is working”) z przyimkiem „on” przed „laptop”.'
      },
      {
        pl: 'To dobra uwaga, ale to może być za drogie.',
        en: "That's a good point, but it might be too expensive.",
        tokens: ["That's", 'a', 'good', 'point,', 'but', 'it', 'might', 'be', 'too', 'expensive.'],
        hint: 'Szyk: That’s a good point, but + it + might be + too + przymiotnik.',
        why: 'Zaczynasz od docenienia rozmówcy, a „może być” wyrażasz przez „might be” (bez „to”). „Za” przed przymiotnikiem to zawsze „too” (too expensive).'
      },
      {
        pl: 'Wydają się bardzo dobrze bawić.',
        en: 'They seem to be having a great time.',
        tokens: ['They', 'seem', 'to', 'be', 'having', 'a', 'great', 'time.'],
        hint: 'Szyk: They + seem + to be + -ing (having) + a great time.',
        why: '„Seem” to czasownik stanu (nigdy „are seeming”), a gdy dotyczy trwającej na zdjęciu czynności, łączymy go z „to be + -ing” (seem to be having).'
      }
    ],
    speaking: {
      scenario:
        'Symulacja B1 Speaking Part 2 (60 sekund): Wyobraź sobie typowe zdjęcie egzaminacyjne — dwie osoby w jasnej kuchni gotują razem obiad; na blacie leżą świeże warzywa, w tle przez okno widać słońce, oboje się uśmiechają. Opisz to zdjęcie przez pełne 60 sekund według 4 kroków!',
      targetSeconds: 60,
      starters: [
        { en: 'In this photo, I can see two people who are...', pl: '1. Ogólny widok...' },
        { en: 'On the left / In the foreground, there are...', pl: '2. Pierwszy plan i czynności...' },
        { en: 'In the background, it looks like...', pl: '3. Tło, ubrania, światło...' },
        { en: 'They seem really relaxed, so they might be...', pl: '4. Nastrój i domysły...' }
      ],
      checklist: [
        'Mówiłeś ciągiem przez blisko 60 sekund bez długiej ciszy.',
        'Użyłeś „In the photo” oraz Present Continuous (are cooking, are smiling).',
        'Opisałeś zarówno pierwszy plan, jak i tło (foreground / background).',
        'Dodałeś przypuszczenie na koniec (look / seem / might be).'
      ],
      modelAnswer:
        "In this photo, I can see two young people, probably a couple or close friends, cooking a meal together in a bright, modern kitchen. In the foreground, they are standing next to the counter and chopping fresh vegetables like tomatoes and peppers. The woman on the left is wearing a casual sweater and smiling, while the man next to her seems to be explaining something or tasting the food. In the background, there is a big window with plenty of sunlight coming in, so it looks like a sunny weekend afternoon. Overall, the atmosphere feels very warm and relaxed — they might be preparing dinner for friends."
    },
    b1Task: {
      type: 'dialogue',
      badge: 'B1 Speaking Part 3 · Scenariusz dyskusji',
      title: 'Przygotuj argumenty do dyskusji o prezencie pożegnalnym',
      instructions:
        'Scenariusz jak w Cambridge PET Part 3: Kolega z pracy zmienia firmę. Macie wybrać 1 prezent spośród: (A) elegancki kubek termiczny, (B) voucher do księgarni, (C) wspólna kolacja pożegnalna. Zapisz krótką wypowiedź (60–90 słów), w której oceniasz 2 opcje, podajesz za/przeciw i proponujesz finałowy wybór.',
      wordTarget: { min: 55, max: 100 },
      checklist: [
        'Oceniłeś przynajmniej 2 opcje używając porównań lub kontrastu (however / on the other hand).',
        'Użyłeś zwrotu dyskusyjnego (What do you think / Personally, I’d go with...).',
        'Uzasadniłeś końcowy wybór jednym konkretnym argumentem.',
        'Zaproponowałeś domknięcie decyzji (Shall we choose...?).'
      ],
      modelAnswer:
        "What do you think about getting him a travel mug? It's practical, although he might already have one at home. A bookshop voucher is a safe choice too, especially because he can pick whatever he likes. However, personally, I think a farewell dinner together would be the most memorable option, because everyone can join and wish him luck properly. What do you think — shall we go with the dinner and maybe add a signed card?"
    },
    externalResource: {
      title: 'Cambridge English — B1 Preliminary Speaking Test (Oficjalne wideo z komentarzem)',
      url: 'https://www.youtube.com/results?search_query=Cambridge+English+B1+Preliminary+Speaking+test+official',
      note: 'Obejrzyj w domu 1 nagranie prawdziwego egzaminu ustnego B1 — stres od razu spada o połowę!'
    }
  },

  // =========================================================================
  // MODUŁ 12
  // =========================================================================
  {
    id: 12,
    code: 'M12',
    phaseId: 4,
    title: 'Checkpoint B1: Strategia egzaminacyjna i przegląd całości',
    subtitle: 'Sprawdzisz wszystkie umiejętności razem, poznasz pułapki PET/TELC i ocenisz swoją gotowość.',
    b1Tag: 'Finał · Mini-Egzamin B1',
    workMinutes: '8 min',
    homeMinutes: '25 min',
    cheatSheet: {
      coreIdea:
        'Egzamin B1 (Cambridge PET i TELC B1) NIE wymaga perfekcyjnego angielskiego ani braku akcentu! Żeby zdać, potrzebujesz ok. 60–70% punktów i pokazania, że radzisz sobie w typowych życiowych sytuacjach: rozumiesz główny sens, piszesz czytelnego maila na temat i potrafisz podtrzymać rozmowę nawet przy drobnych błędach.',
      formulas: [
        {
          label: 'Struktura Cambridge B1 Preliminary (PET)',
          pattern: 'Reading (45m) · Writing (45m: Email + Article/Story) · Listening (30m) · Speaking (12m w parze)',
          example: 'Próg zdawalności: ok. 70% (Grade C = 140 pkt na skali Cambridge).'
        },
        {
          label: 'Struktura TELC English B1',
          pattern: 'Reading + Language Elements (90m) · Listening (30m) · Writing Email (30m) · Speaking (15m)',
          example: 'Próg zdawalności: 60% z części pisemnej i 60% z ustnej osobno.'
        },
        {
          label: '3 złote zasady w dniu egzaminu',
          pattern: '1. Nie zatrzymuj się na 1 trudnym słowie  2. Odhacz wszystkie punkty w Writing  3. Mów dalej zamiast przepraszać',
          example: 'W Reading i Listening szukaj synonimów (np. „free” = „you don’t have to pay”).'
        }
      ],
      polishTraps: [
        {
          wrong: 'Szukanie identycznego słowa z pytania w tekście (Reading/Listening).',
          right: 'Szukanie PARAFRAZY (innego sposobu powiedzenia tego samego).',
          why: 'Egzaminy B1 celowo używają pułapek ze słowami identycznymi jak w tekście — poprawna odpowiedź jest prawie zawsze sparafrazowana!'
        },
        {
          wrong: 'Zacinanie się i cofanie, żeby poprawiać każdą końcówkę podczas Speaking.',
          right: 'Płynne mówienie dalej z użyciem łączników i parafrazy.',
          why: 'Płynność i komunikatywność dają na B1 znacznie więcej punktów niż wolne, przestraszone recytowanie bez błędów.'
        },
        {
          wrong: 'Zostawienie pustego pola w teście zamkniętym.',
          right: 'Zawsze zaznacz najbardziej logiczną opcję — nie ma punktów ujemnych!',
          why: 'Zarówno na PET, jak i na TELC nie ma ujemnych punktów za błędne odpowiedzi.'
        }
      ],
      quickExamples: [
        { en: '„No entry after 6 p.m.” = You must arrive before 6 p.m.', pl: 'Przykład typowej parafrazy w B1 Reading.' },
        { en: '„I used to commute by car, but now I take the train.”', pl: '„Used to” świetnie pokazuje dawne nawyki na poziomie B1.' },
        { en: 'Could you say that again, please? I missed the last part.', pl: 'Naturalna prośba o powtórzenie w Speaking — NIE obniża oceny!' }
      ]
    },
    cards: [
      {
        id: 'm12_c1',
        pl: 'Kiedyś uczyłem się chaotycznie, ale teraz mam jasny system.',
        en: 'I used to study randomly, but now I have a clear system.',
        chunk: 'I used to study',
        pattern: 'Dawny nawyk, który już nie trwa → used to + 1. forma',
        context: 'Egzamin B1',
        why: '„Used to + bezokolicznik” wyraża coś, co kiedyś robiłeś regularnie, ale już tego nie robisz (kontrast: „but now I have...”). To jeden z najbardziej lubianych wzorów na egzaminie B1.'
      },
      {
        id: 'm12_c2',
        pl: 'Czy mógłby Pan powtórzyć pytanie? Nie dosłyszałem końcówki.',
        en: 'Could you repeat the question, please? I missed the last part.',
        chunk: 'Could you repeat ... I missed',
        pattern: 'Could you + 1. forma  |  Past Simple (I missed = przed chwilą)',
        context: 'Egzamin B1',
        why: 'Uprzejma prośba „Could you repeat...” i krótkie wyjaśnienie w Past Simple („I missed” — umknęło mi to w konkretnej chwili). Na egzaminie ustnym B1 prośba o powtórzenie NIE obniża oceny.'
      },
      {
        id: 'm12_c3',
        pl: 'W porównaniu z zeszłym rokiem czuję się znacznie pewniej podczas mówienia.',
        en: 'Compared to last year, I feel much more confident when speaking.',
        chunk: 'Compared to ... much more confident',
        pattern: 'Compared to + punkt odniesienia, + much more + przymiotnik',
        context: 'Rozmowa',
        why: '„Compared to” (zawsze z „to” lub „with”) otwiera porównanie, a przed stopniem wyższym („more confident”) wzmacniaczem jest „much”, nie „very”.'
      },
      {
        id: 'm12_c4',
        pl: 'Zdecydowanie warto poświęcić piętnaście minut dziennie zamiast trzech godzin raz w miesiącu.',
        en: "It's definitely worth spending fifteen minutes a day instead of three hours once a month.",
        chunk: "worth spending",
        pattern: "It's worth + czasownik-ing (NIGDY „worth to spend”!)",
        context: 'Egzamin B1',
        why: 'Po słowie „worth” („warto”) w angielskim ZAWSZE stoi czasownik z końcówką -ing („worth spending / visiting”). „A day” = dziennie, „once a month” = raz w miesiącu.'
      },
      {
        id: 'm12_c5',
        pl: 'Wszystko zależy od tego, ile mam czasu w danym tygodniu.',
        en: 'It all depends on how much time I have in a given week.',
        chunk: 'depends on how much time I have',
        pattern: 'depend ON + how much + podmiot + czasownik (szyk twierdzący)',
        context: 'Rozmowa',
        why: 'Dwie pułapki naraz: (1) zawsze mówimy „depend ON” (nigdy „from” ani „of”!), (2) po „how much time” wraca szyk twierdzący („I have”, bez „do”). „Time” jest niepoliczalne, więc „how much”.'
      },
      {
        id: 'm12_c6',
        pl: 'Podsumowując, uważam, że to był bardzo dobrze wykorzystany czas.',
        en: 'Overall, I think it was time really well spent.',
        chunk: 'Overall, I think...',
        pattern: 'Overall, (podsumowując) + I think + it was + rzeczownik + 3. forma',
        context: 'Egzamin B1',
        why: '„Overall,” to krótkie, naturalne słowo zamykające wypowiedź ustną lub artykuł. „Time well spent” to gotowa kolokacja (= dobrze spędzony czas) z 3. formą „spent”.'
      }
    ],
    quiz: [
      {
        prompt: 'Whether we go hiking this Sunday depends ___ the weather.',
        options: ['from', 'of', 'on'],
        answer: 2,
        explanation: 'Zawsze „depend ON” (nigdy from ani of!).'
      },
      {
        prompt: 'This exhibition is definitely worth ___ if you are in the city.',
        options: ['to visit', 'visiting', 'visit'],
        answer: 1,
        explanation: 'Po „worth” zawsze używamy formy z -ing („worth visiting”).'
      },
      {
        prompt: 'I ___ live in a small village, but three years ago I moved to a bigger city.',
        options: ['use to', 'used to', 'am used to'],
        answer: 1,
        explanation: 'Dawny stan/nawyk w przeszłości, który się skończył = „used to + bezokolicznik”.'
      },
      {
        prompt: 'Notice: „Refunds are only given if you bring your receipt within 14 days.” What does it mean?',
        options: [
          'You can get your money back at any time.',
          'You must show proof of purchase within two weeks to get a refund.',
          'The shop does not offer refunds.'
        ],
        answer: 1,
        explanation: 'Klasyczna parafraza B1: „receipt” = proof of purchase, „14 days” = two weeks.'
      },
      {
        prompt: 'Choose the sentence with NO errors (full B1 mix!):',
        options: [
          'Despite it was raining, I enjoyed the concert.',
          'Could you tell me what time does the exam start?',
          "If I had more time, I'd travel across Europe."
        ],
        answer: 2,
        explanation: 'Opcja 1 myli Despite ze zdaniem, opcja 2 ma błąd szyku („does start”), a opcja 3 poprawnie używa 2. trybu warunkowego.'
      }
    ],
    builders: [
      {
        pl: 'To zależy od tego, o której skończę pracę.',
        en: 'It depends on what time I finish work.',
        tokens: ['It', 'depends', 'on', 'what', 'time', 'I', 'finish', 'work.'],
        hint: 'Szyk: It depends on + what time + PODMIOT (I) + czasownik (finish work).',
        why: '„Depend” łączy się zawsze z „on” (depends on), a w zdaniu zależnym po „what time” stosujemy szyk twierdzący: „I finish work” (bez „do”).'
      },
      {
        pl: 'Kiedyś nie lubiłem mówić po angielsku.',
        en: "I didn't use to enjoy speaking English.",
        tokens: ['I', "didn't", 'use', 'to', 'enjoy', 'speaking', 'English.'],
        hint: 'Szyk: I didn’t + use to (bez -d!) + enjoy + czasownik-ing (speaking).',
        why: 'Po „didn’t” czasownik wraca do 1. formy, więc „used” traci literkę -d („didn’t use to”). Ponadto po „enjoy” ZAWSZE stawiamy formę -ing (enjoy speaking).'
      },
      {
        pl: 'Zdecydowanie warto odwiedzić to muzeum.',
        en: "It's definitely worth visiting that museum.",
        tokens: ["It's", 'definitely', 'worth', 'visiting', 'that', 'museum.'],
        hint: 'Szyk: It’s + definitely + worth + czasownik-ing (visiting) + co.',
        why: 'Przysłówek „definitely” wchodzi po „is” (It’s definitely), a po „worth” zawsze używamy formy -ing („worth visiting”, nigdy „worth to visit”).'
      }
    ],
    speaking: {
      scenario:
        'Finałowy test płynności B1 (90 sekund): Odpowiedz spójnie na 3 połączone pytania egzaminatora: (1) Jak wyglądała Twoja nauka angielskiego kiedyś vs teraz? (2) Co sprawia Ci największą satysfakcję lub trudność? (3) Do czego wykorzystasz angielski, gdy już zdasz B1?',
      targetSeconds: 90,
      starters: [
        { en: 'In the past, I used to..., because...', pl: 'W przeszłości zwykłem..., ponieważ...' },
        { en: "Recently, I've changed my approach, and...", pl: 'Ostatnio zmieniłem podejście i...' },
        { en: 'Even though ... can still be challenging, I feel...', pl: 'Mimo że ... bywa jeszcze wyzwaniem, czuję...' },
        { en: "Once I pass the B1 exam, I'll definitely...", pl: 'Gdy już zdam egzamin B1, na pewno...' }
      ],
      checklist: [
        'Użyłeś „used to” dla przeszłości + Present Perfect dla niedawnej zmiany.',
        'Użyłeś min. 2 łączników (even though, however, on the other hand, overall).',
        'Mówiłeś płynnie przez 60–90 sekund bez zatrzymywania się w połowie zdania.'
      ],
      modelAnswer:
        "In the past, I used to learn English quite randomly, so I often felt lost and quickly lost motivation. Recently, however, I've built a much clearer routine with short daily practice at work and focused audio sessions at home. Even though speaking spontaneously can still feel challenging sometimes, I've noticed that I hesitate much less than I used to. Overall, it's definitely worth staying consistent — once I pass the B1 exam, I'll feel much more confident using English both at work and when travelling."
    },
    b1Task: {
      type: 'exam',
      badge: 'Checkpoint B1 · Mini-Egzamin Pisemny',
      title: 'Artykuł B1 (~100 słów): „Learning something new”',
      instructions:
        'Zadanie w stylu Cambridge B1 Writing Part 2 (Article): „Tell us about a skill you are learning at the moment! Why did you decide to learn it? What helps you stay motivated? Would you recommend this method to others?” — Napisz ok. 95–120 słów w 3 krótkich akapitach.',
      wordTarget: { min: 85, max: 130 },
      checklist: [
        'Masz krótki, chwytliwy tytuł (np. Small steps beat perfection).',
        'Odpowiedziałeś na wszystkie 3 pytania z polecenia.',
        'Użyłeś przynajmniej 3 różnych czasów/struktur (np. Present Continuous, Present Perfect, modalne lub tryb warunkowy).',
        'Użyłeś min. 2 łączników (however, although, overall, in addition).'
      ],
      modelAnswer:
        "Small Steps Beat Perfection\n\nAt the moment, I'm learning to speak English more fluently so that I can pass the B1 exam. I decided to focus on it because I want to feel comfortable in everyday conversations and communicate smoothly at work.\n\nIn the past, I used to lose motivation quickly because I didn't know what to study next. However, breaking my learning into short, clear daily steps has completely changed that. Even on busy days, five minutes of silent practice keeps my momentum going.\n\nIf you struggle to stay consistent, I'd definitely recommend trying a structured daily plan. It's worth starting small!"
    },
    externalResource: {
      title: 'Cambridge English — Official B1 Preliminary Practice Tests (Darmowe PDF + Audio)',
      url: 'https://www.cambridgeenglish.org/exams-and-tests/preliminary/preparation/',
      note: 'Gdy ukończysz Moduły 1–12, pobierz stąd pełny oficjalny arkusz B1 i zrób pierwszą próbę!'
    }
  }
];
