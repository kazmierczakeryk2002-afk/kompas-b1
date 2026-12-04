// Dodatkowe ciche formaty do "Treningu Miks" dla każdego z 12 modułów:
// - chat: symulacja wiadomości / krótkiej rozmowy (2 na moduł)
// - errorSpot: wyłapywanie polskich kalek (2 na moduł)
// - reading: krótkie czytanie B1 w stylu Cambridge PET (1 tekst + 2 pytania na moduł)

export const MIX_EXTRAS_BY_MODULE = {
  // =========================================================================
  // MODUŁ 1: Present Simple vs Continuous
  // =========================================================================
  1: {
    chat: [
      {
        id: 'm1_chat_1',
        sender: 'Alex · Zespół',
        incoming: 'Hey! Are you free for a quick 5-minute call right now?',
        contextPl: 'Właśnie prowadzisz spotkanie — odmów naturalnie i zaproponuj rozmowę za chwilę.',
        options: [
          "Sorry, I can't talk right now — I'm running a meeting. Can I call you in ten minutes?",
          "Sorry, I can't talk right now — I run a meeting. Can I call you in ten minutes?",
          "Sorry, I'm not knowing when I finish — I run a meeting now."
        ],
        answer: 0,
        explanation: 'Czynność dziejąca się w tej konkretnej sekundzie wymaga Present Continuous („I’m running a meeting”), a „know” nie przyjmuje -ing.'
      },
      {
        id: 'm1_chat_2',
        sender: 'Marta · Koleżanka',
        incoming: 'You look busy lately! Do you always work this late?',
        contextPl: 'Powiedz, że zazwyczaj kończysz o 17:00, ale w tym tygodniu masz ważny projekt.',
        options: [
          "No, I'm usually finishing at 5, but I work on an urgent project this week.",
          "No, I usually finish at 5, but I'm working on an urgent project this week.",
          'No, I finish usually at 5, but I work on an urgent project at the moment.'
        ],
        answer: 1,
        explanation: 'Stała rutyna = Present Simple („usually finish” z przysłówkiem przed czasownikiem), tymczasowy tydzień = Present Continuous („I’m working”).'
      }
    ],
    errorSpot: [
      {
        id: 'm1_err_1',
        buggySentence: "I am understanding your point, but I'm needing more details.",
        promptPl: 'W zdaniu są 2 polskie kalki z -ing. Wybierz poprawną wersję:',
        options: [
          'I understand your point, but I need more details.',
          'I understand your point, but I am needing more details.',
          'I am understanding your point, but I need more details.'
        ],
        answer: 0,
        explanation: 'Zarówno „understand”, jak i „need” to czasowniki stanu — nie używamy ich w formie z -ing.'
      },
      {
        id: 'm1_err_2',
        buggySentence: 'Does your manager works from the office every day?',
        promptPl: 'Znajdź błąd w pytaniu i wybierz naturalne zdanie:',
        options: [
          'Is your manager work from the office every day?',
          'Does your manager work from the office every day?',
          'Do your manager works from the office every day?'
        ],
        answer: 1,
        explanation: 'Po „Does” czasownik zawsze wraca do czystej formy bez końcówki -s („Does ... work?”).'
      }
    ],
    reading: {
      id: 'm1_read',
      title: 'Nowy tryb pracy w biurze',
      tag: 'Reading B1 · PET',
      passage:
        'At our company, most employees normally work from the office three days a week and stay at home on Mondays and Fridays. However, the IT team is currently upgrading the main server, so everyone is working remotely this week. Our manager understands that some people prefer a quiet office, so the meeting rooms remain open for anyone who needs them.',
      questions: [
        {
          id: 'm1_read_1',
          prompt: 'Why is everyone working from home this week?',
          options: [
            'Because the company closed the office permanently.',
            'Because the IT team is upgrading the main server.',
            'Because employees prefer working remotely every day.'
          ],
          answer: 1,
          explanation: 'W tekście: „the IT team is currently upgrading the main server, so everyone is working remotely this week.”'
        },
        {
          id: 'm1_read_2',
          prompt: 'What is still possible during this week?',
          options: [
            'Using the meeting rooms if someone needs a quiet place.',
            'Coming to the office only on Mondays and Fridays.',
            'Asking the IT team to fix personal laptops.'
          ],
          answer: 0,
          explanation: 'Ostatnie zdanie mówi wprost: „the meeting rooms remain open for anyone who needs them.”'
        }
      ]
    }
  },

  // =========================================================================
  // MODUŁ 2: Past Simple vs Past Continuous
  // =========================================================================
  2: {
    chat: [
      {
        id: 'm2_chat_1',
        sender: 'Tom · Projekt',
        incoming: 'Did you get my message yesterday evening? You did not reply.',
        contextPl: 'Przeproś i wyjaśnij, że jechałeś wtedy samochodem, więc nie słyszałeś telefonu.',
        options: [
          "Sorry! I drove home when you texted, so I wasn't hearing my phone.",
          "Sorry! I was driving home when you texted, so I didn't hear my phone.",
          "Sorry! I was driving home while you were text, so I didn't heard my phone."
        ],
        answer: 1,
        explanation: 'Dłuższe tło = Past Continuous („was driving”), nagłe zdarzenie i fakt = Past Simple („texted”, „didn’t hear”).'
      },
      {
        id: 'm2_chat_2',
        sender: 'Sara · Kawa',
        incoming: 'How was your weekend? Did you do anything fun?',
        contextPl: 'Powiedz, że w sobotę pojechałeś w góry, ale w niedzielę cały dzień padało, więc zostałeś w domu.',
        options: [
          'Yes! On Saturday we went to the mountains, but on Sunday it rained all day so we stayed at home.',
          'Yes! On Saturday we go to the mountains, but on Sunday it was rain all day so we stay at home.',
          'Yes! On Saturday we have gone to the mountains, but on Sunday it did rained all day.'
        ],
        answer: 0,
        explanation: 'Zakończony weekend („on Saturday / on Sunday”) zawsze opisujemy w Past Simple: went, rained, stayed.'
      }
    ],
    errorSpot: [
      {
        id: 'm2_err_1',
        buggySentence: "I didn't went to the gym yesterday because I was too tired.",
        promptPl: 'Błąd w przeczeniu w czasie przeszłym — wybierz poprawną formę:',
        options: [
          "I didn't go to the gym yesterday because I was too tired.",
          "I wasn't go to the gym yesterday because I was too tired.",
          "I didn't gone to the gym yesterday because I was too tired."
        ],
        answer: 0,
        explanation: 'Po „didn’t” czasownik wraca zawsze do podstawowej formy (1. kolumna): „didn’t go”, nigdy „didn’t went”.'
      },
      {
        id: 'm2_err_2',
        buggySentence: 'When I was arriving at the station, the train already left.',
        promptPl: 'Krótkie zdarzenie („dotarłem na stację”) vs tło — wybierz naturalną wersję:',
        options: [
          'When I arrived at the station, the train was leaving.',
          'When I was arriving at the station, the train was leave.',
          'When I arrive at the station, the train was leaving yesterday.'
        ],
        answer: 0,
        explanation: 'Moment przybycia to krótki punkt (Past Simple: arrived), a odjeżdżający w tym momencie pociąg to tło (Past Continuous: was leaving).'
      }
    ],
    reading: {
      id: 'm2_read',
      title: 'Zaskakująca awaria w pociągu',
      tag: 'Reading B1 · PET',
      passage:
        'Last Friday I was travelling to Kraków for a weekend break. While I was reading a book and drinking coffee, the train suddenly stopped in the middle of a field. Nobody knew what was happening at first. Ten minutes later, the conductor announced that there was a minor technical issue. Luckily, they fixed it quickly, so we only arrived twenty minutes late.',
      questions: [
        {
          id: 'm2_read_1',
          prompt: 'What was the writer doing when the train stopped?',
          options: [
            'Talking to the conductor.',
            'Reading a book and drinking coffee.',
            'Looking for a seat in another carriage.'
          ],
          answer: 1,
          explanation: 'W tekście: „While I was reading a book and drinking coffee, the train suddenly stopped.”'
        },
        {
          id: 'm2_read_2',
          prompt: 'How did the journey end?',
          options: [
            'The passengers had to take a replacement bus.',
            'The train arrived on time.',
            'The train reached Kraków twenty minutes later than planned.'
          ],
          answer: 2,
          explanation: 'Końcówka tekstu: „Luckily, they fixed it quickly, so we only arrived twenty minutes late.”'
        }
      ]
    }
  },

  // =========================================================================
  // MODUŁ 3: Present Perfect vs Past Simple
  // =========================================================================
  3: {
    chat: [
      {
        id: 'm3_chat_1',
        sender: 'Kasia · Biuro',
        incoming: 'Have you sent the updated report to the client yet?',
        contextPl: 'Odpowiedz, że właśnie go wysłałeś 5 minut temu.',
        options: [
          "Yes, I've just sent it — actually I sent it five minutes ago.",
          "Yes, I just send it — actually I've sent it five minutes ago.",
          'Yes, I have sent it five minutes ago.'
        ],
        answer: 0,
        explanation: '„Just” (właśnie) łączy się z Present Perfect („I’ve just sent”), ale konkretny czas w przeszłości („five minutes ago”) wymaga już Past Simple („I sent”).'
      },
      {
        id: 'm3_chat_2',
        sender: 'Liam · Nowy kolega',
        incoming: 'How long have you lived in this city?',
        contextPl: 'Powiedz, że mieszkasz tu od trzech lat i bardzo ci się podoba.',
        options: [
          'I live here since three years and I really like it.',
          "I've lived here for three years and I really like it.",
          "I've lived here since three years and I really like it."
        ],
        answer: 1,
        explanation: 'Coś trwa od przeszłości do teraz → Present Perfect („I’ve lived”). Przed długością czasu („three years”) stawiamy „for”, a nie „since”.'
      }
    ],
    errorSpot: [
      {
        id: 'm3_err_1',
        buggySentence: 'I work in this company since 2022.',
        promptPl: 'Typowa polska kalka („pracuję tu od 2022”) — wybierz poprawny angielski:',
        options: [
          'I worked in this company since 2022.',
          'I have worked in this company since 2022.',
          'I have worked in this company for 2022.'
        ],
        answer: 1,
        explanation: 'Stan trwający od 2022 aż do dziś wymaga Present Perfect + „since” (konkretny punkt startu).'
      },
      {
        id: 'm3_err_2',
        buggySentence: 'Have you ever been in London last year?',
        promptPl: 'Popraw błąd połączenia Present Perfect z konkretną datą:',
        options: [
          'Did you go to London last year?',
          'Have you went to London last year?',
          'Did you ever been to London last year?'
        ],
        answer: 0,
        explanation: 'Gdy podajemy zamknięty czas („last year”), używamy Past Simple („Did you go?”). Dodatkowo po „been” mówimy „to”, nie „in”.'
      }
    ],
    reading: {
      id: 'm3_read',
      title: 'Krótka notatka o zmianie nawyków',
      tag: 'Reading B1 · PET',
      passage:
        'I have tried to improve my English several times in the past, but I always stopped after a few weeks. Two months ago, I changed my approach completely. Instead of studying for two hours on Sunday, I started doing ten minutes every single day. I have already finished three modules and I have noticed that understanding work emails feels much easier now.',
      questions: [
        {
          id: 'm3_read_1',
          prompt: 'What did the writer change two months ago?',
          options: [
            'They joined an expensive weekend course.',
            'They switched to short daily practice sessions.',
            'They stopped reading emails at work.'
          ],
          answer: 1,
          explanation: 'W tekście: „Instead of studying for two hours on Sunday, I started doing ten minutes every single day.”'
        },
        {
          id: 'm3_read_2',
          prompt: 'What result has the writer noticed so far?',
          options: [
            'Work emails are easier to understand now.',
            'They have already passed the B1 exam.',
            'They no longer make any grammar mistakes.'
          ],
          answer: 0,
          explanation: 'Ostatnie zdanie: „I have noticed that understanding work emails feels much easier now.”'
        }
      ]
    }
  },

  // =========================================================================
  // MODUŁ 4: Przyszłość (will / going to / Present Continuous)
  // =========================================================================
  4: {
    chat: [
      {
        id: 'm4_chat_1',
        sender: 'Anna · Klientka',
        incoming: 'Oh no, the attachment is missing from the email you just sent.',
        contextPl: 'Zareaguj natychmiast (decyzja w tej chwili) — obiecaj, że zaraz wyślesz plik.',
        options: [
          "Sorry about that! I'll send it to you right now.",
          "Sorry about that! I'm going to send it to you right now.",
          "Sorry about that! I'm sending it to you yesterday."
        ],
        answer: 0,
        explanation: 'Spontaniczna decyzja i szybka obietnica w momencie rozmowy to zawsze „will” („I’ll send it right now”).'
      },
      {
        id: 'm4_chat_2',
        sender: 'Marek · Znajomy',
        incoming: 'Want to grab dinner on Thursday at 7?',
        contextPl: 'Powiedz, że masz już umówioną wizytę u dentysty o 18:30 (sztywny termin w kalendarzu).',
        options: [
          "I'm afraid I can't — I will see my dentist at 6:30.",
          "I'm afraid I can't — I'm seeing my dentist at 6:30.",
          "I'm afraid I can't — I see my dentist at 6:30."
        ],
        answer: 1,
        explanation: 'Konkretne umówione spotkanie w kalendarzu (z godziną i inną osobą) najnaturalniej wyrażamy przez Present Continuous („I’m seeing”).'
      }
    ],
    errorSpot: [
      {
        id: 'm4_err_1',
        buggySentence: 'I have already decided: I will buy a new laptop next month.',
        promptPl: 'Skoro decyzja zapadła już wcześniej („already decided”), co brzmi naturalniej?',
        options: [
          "I have already decided: I'm going to buy a new laptop next month.",
          'I have already decided: I buy a new laptop next month.',
          "I have already decided: I'm going buy a new laptop next month."
        ],
        answer: 0,
        explanation: 'Wcześniejszy plan i intencja = „be going to + bezokolicznik” („I’m going to buy”).'
      },
      {
        id: 'm4_err_2',
        buggySentence: "Don't worry, I am helping you with those bags!",
        promptPl: 'Spontaniczna propozycja pomocy w tej sekundzie — wybierz poprawny angielski:',
        options: [
          "Don't worry, I'll help you with those bags!",
          "Don't worry, I going to help you with those bags!",
          "Don't worry, I help you with those bags!"
        ],
        answer: 0,
        explanation: 'Gdy spontanicznie proponujesz pomoc tu i teraz, po angielsku zawsze używasz „I’ll...” („I’ll help you”).'
      }
    ],
    reading: {
      id: 'm4_read',
      title: 'Plan wyjazdu służbowego',
      tag: 'Reading B1 · PET',
      passage:
        'Hi team, just a quick update before next week. I am flying to Berlin on Tuesday morning and meeting our new partners at 2 p.m. On Wednesday I am going to visit the main warehouse to check the delivery process. I think the trip will be very useful for our autumn plans. If anything urgent comes up while I am away, send me a message and I will call you back as soon as possible.',
      questions: [
        {
          id: 'm4_read_1',
          prompt: 'Which plan already has a fixed time arranged?',
          options: [
            'Visiting the main warehouse.',
            'Meeting the new partners on Tuesday.',
            'Calling the team back on Wednesday.'
          ],
          answer: 1,
          explanation: 'W tekście: „meeting our new partners at 2 p.m.” (konkretny umówiony termin w Present Continuous).'
        },
        {
          id: 'm4_read_2',
          prompt: 'What should the team do if an urgent problem happens?',
          options: [
            'Wait until the writer returns from Berlin.',
            'Contact the warehouse directly.',
            'Send a message so the writer can call back.'
          ],
          answer: 2,
          explanation: 'Ostatnie zdanie: „send me a message and I will call you back as soon as possible.”'
        }
      ]
    }
  },

  // =========================================================================
  // MODUŁ 5: Czasowniki modalne (uprzejmość, rady, obowiązki)
  // =========================================================================
  5: {
    chat: [
      {
        id: 'm5_chat_1',
        sender: 'Recepcja · Hotel',
        incoming: 'Welcome! How can I help you today?',
        contextPl: 'Poproś uprzejmie o cichy pokój z dala od windy.',
        options: [
          'Give me a quiet room far from the lift.',
          'Could I have a quiet room away from the lift, please?',
          'Should I to have a quiet room away from the lift?'
        ],
        answer: 1,
        explanation: '„Could I have..., please?” to złoty standard uprzejmej prośby po angielsku. Po czasownikach modalnych nigdy nie stawiamy „to”.'
      },
      {
        id: 'm5_chat_2',
        sender: 'David · Współpracownik',
        incoming: 'Do we have to wear a suit to Friday’s workshop?',
        contextPl: 'Wyjaśnij, że nie trzeba (nie ma takiego obowiązku), wystarczy styl casual.',
        options: [
          "No, you mustn't wear a suit — casual clothes are fine.",
          "No, you don't have to wear a suit — casual clothes are fine.",
          "No, you shouldn't to wear a suit — casual clothes are fine."
        ],
        answer: 1,
        explanation: 'Brak obowiązku („nie musisz”) to ZAWSZE „don’t have to”. „Mustn’t” oznacza ostry zakaz („nie wolno ci”)!'
      }
    ],
    errorSpot: [
      {
        id: 'm5_err_1',
        buggySentence: 'You should to check this email before you send it.',
        promptPl: 'Znajdź błąd przy czasowniku modalnym „should”:',
        options: [
          'You should check this email before you send it.',
          'You should checking this email before you send it.',
          'You should checks this email before you send it.'
        ],
        answer: 0,
        explanation: 'Po modalnych (can, could, should, must, might) zawsze idzie czysty bezokolicznik BEZ „to” i BEZ końcówek.'
      },
      {
        id: 'm5_err_2',
        buggySentence: "It's Sunday tomorrow, so I mustn't wake up early.",
        promptPl: 'Zdanie brzmi jak „nie wolno mi wcześnie wstać” — popraw na „nie muszę”:',
        options: [
          "It's Sunday tomorrow, so I don't have to wake up early.",
          "It's Sunday tomorrow, so I haven't to wake up early.",
          "It's Sunday tomorrow, so I don't must wake up early."
        ],
        answer: 0,
        explanation: '„Nie muszę” (brak przymusu) = „I don’t have to”. Nigdy nie łączymy „don’t” z „must”.'
      }
    ],
    reading: {
      id: 'm5_read',
      title: 'Zasady korzystania ze strefy coworkingowej',
      tag: 'Reading B1 · PET',
      passage:
        'Welcome to WorkSpace Central. Members can use the main desks from 7 a.m. to 9 p.m. You do not have to book a standard desk in advance, but you must reserve a phone booth if you want to take a long call. Please remember that visitors must not bring hot food into the quiet zone. If you need extra monitors, you should ask at the front desk.',
      questions: [
        {
          id: 'm5_read_1',
          prompt: 'Which thing is required in advance?',
          options: [
            'Booking a standard desk.',
            'Reserving a phone booth for a long call.',
            'Ordering coffee at the front desk.'
          ],
          answer: 1,
          explanation: 'W tekście: „You do not have to book a standard desk in advance, but you must reserve a phone booth if you want to take a long call.”'
        },
        {
          id: 'm5_read_2',
          prompt: 'What is strictly not allowed in the quiet zone?',
          options: [
            'Bringing hot food.',
            'Using an extra monitor.',
            'Working after 7 p.m.'
          ],
          answer: 0,
          explanation: '„must not” = ścisły zakaz: „visitors must not bring hot food into the quiet zone.”'
        }
      ]
    }
  },

  // =========================================================================
  // MODUŁ 6: Tryby warunkowe 0, 1 i 2
  // =========================================================================
  6: {
    chat: [
      {
        id: 'm6_chat_1',
        sender: 'Piotr · Zespół',
        incoming: 'Are we still having the outdoor team lunch tomorrow?',
        contextPl: 'Powiedz: jeśli jutro będzie padać, zarezerwujemy stolik w środku (realny warunek).',
        options: [
          'If it will rain tomorrow, we book a table inside.',
          "If it rains tomorrow, we'll book a table inside.",
          'If it rained tomorrow, we will book a table inside.'
        ],
        answer: 1,
        explanation: '1. tryb warunkowy (realna przyszłość): po „If” ZAWSZE Present Simple („If it rains”), a „will” wchodzi dopiero do drugiej części.'
      },
      {
        id: 'm6_chat_2',
        sender: 'Egzaminator · Speaking B1',
        incoming: 'What would you do if you had an extra free day every week?',
        contextPl: 'Odpowiedz hipotetycznie (2. tryb): gdybyś miał wolny dzień, uczyłbyś się angielskiego i chodził na siłownię.',
        options: [
          'If I had an extra free day, I would practise English and go to the gym.',
          'If I have an extra free day, I would practise English and go to the gym.',
          'If I would have an extra free day, I practised English and went to the gym.'
        ],
        answer: 0,
        explanation: '2. tryb warunkowy (gdybanie): „If + Past Simple (had)”, w drugiej części „would + bezokolicznik (would practise)”. Nigdy nie wstawiaj „would” po „If”!'
      }
    ],
    errorSpot: [
      {
        id: 'm6_err_1',
        buggySentence: "If I will finish early today, I'll call you.",
        promptPl: 'Błąd nr 1 Polaków w trybie warunkowym — wybierz poprawną wersję:',
        options: [
          "If I finish early today, I'll call you.",
          "If I finished early today, I'll call you.",
          'If I will finish early today, I call you.'
        ],
        answer: 0,
        explanation: 'Po słowie „If” w 1. trybie warunkowym nigdy nie stawiamy „will” — zawsze Present Simple („If I finish”).'
      },
      {
        id: 'm6_err_2',
        buggySentence: 'If I would be you, I would take that job offer.',
        promptPl: 'Popraw polską kalkę „gdybym był tobą”:',
        options: [
          'If I am you, I would take that job offer.',
          'If I were you, I would take that job offer.',
          'If I will be you, I would take that job offer.'
        ],
        answer: 1,
        explanation: 'Gotowy zwrot na B1 do dawania rad to zawsze „If I were you, I would...” (bez „would” po „If”).'
      }
    ],
    reading: {
      id: 'm6_read',
      title: 'Praca z czterodniowym tygodniem',
      tag: 'Reading B1 · PET',
      passage:
        'A local design studio recently asked its employees what would happen if the company introduced a four-day week. Most staff said that if they had Fridays off, they would feel less stressed and come back to work with better ideas. Management replied that if the team maintains the same productivity during a three-month trial, the new schedule will become permanent next year.',
      questions: [
        {
          id: 'm6_read_1',
          prompt: 'How did most employees react to the idea of Fridays off?',
          options: [
            'They worried they would earn less money.',
            'They thought they would be less stressed and more creative.',
            'They preferred working shorter hours every day instead.'
          ],
          answer: 1,
          explanation: 'W tekście: „they would feel less stressed and come back to work with better ideas.”'
        },
        {
          id: 'm6_read_2',
          prompt: 'What is needed for the four-day week to become permanent?',
          options: [
            'Hiring more designers before next year.',
            'Keeping the same productivity during a three-month trial.',
            'Working longer hours on Mondays and Tuesdays.'
          ],
          answer: 1,
          explanation: 'Ostatnie zdanie (1. tryb warunkowy): „if the team maintains the same productivity during a three-month trial, the new schedule will become permanent.”'
        }
      ]
    }
  },

  // =========================================================================
  // MODUŁ 7: Łączniki płynności i „kupowanie czasu”
  // =========================================================================
  7: {
    chat: [
      {
        id: 'm7_chat_1',
        sender: 'Julia · Rozmowa',
        incoming: 'Do you think remote work is better than working in an office?',
        contextPl: 'Zacznij odpowiedź jak na B1: pokaż obie strony (zaletę i małe „ale”).',
        options: [
          'On the one hand, remote work saves time; on the other hand, it can feel a bit lonely.',
          'In one hand, remote work saves time; in second hand, it can feel lonely.',
          'Because remote work saves time, however it can feel lonely.'
        ],
        answer: 0,
        explanation: 'Naturalna para łączników to zawsze „On the one hand ... on the other hand” (z przedimkiem „the” i „on”).'
      },
      {
        id: 'm7_chat_2',
        sender: 'Klient · Spotkanie',
        incoming: 'So, why did you choose the smaller hotel in the city centre?',
        contextPl: 'Użyj naturalnego kontrastu: mimo że był mniejszy, lokalizacja była świetna.',
        options: [
          'Although it was smaller, but the location was ideal.',
          'Although it was smaller, the location was ideal.',
          'Despite it was smaller, the location was ideal.'
        ],
        answer: 1,
        explanation: 'Po „Although” NIE stawiamy już „but” (w przeciwieństwie do polskiego „chociaż..., ale...”). Po „Despite” musiałby być rzeczownik lub -ing.'
      }
    ],
    errorSpot: [
      {
        id: 'm7_err_1',
        buggySentence: 'Although I was very tired, but I finished the report on time.',
        promptPl: 'Usuń nadmiarowy łącznik z polskiej kalki („chociaż..., ale...”):',
        options: [
          'Although I was very tired, I finished the report on time.',
          'Although of being tired, I finished the report on time.',
          'Despite I was very tired, I finished the report on time.'
        ],
        answer: 0,
        explanation: 'W angielskim używamy ALBO „Although ...”, ALBO „..., but ...” — nigdy obu w tym samym zdaniu.'
      },
      {
        id: 'm7_err_2',
        buggySentence: 'Despite it rained heavily, we still enjoyed the concert.',
        promptPl: 'Po „Despite” nie może stać całe zdanie („it rained”). Popraw:',
        options: [
          'Despite the heavy rain, we still enjoyed the concert.',
          'Despite of the heavy rain, we still enjoyed the concert.',
          'However the heavy rain, we still enjoyed the concert.'
        ],
        answer: 0,
        explanation: '„Despite” łączy się bezpośrednio z rzeczownikiem („Despite the heavy rain”) lub czasownikiem -ing — i nigdy nie ma po nim „of”!'
      }
    ],
    reading: {
      id: 'm7_read',
      title: 'Krótka recenzja aplikacji do podcastów',
      tag: 'Reading B1 · PET',
      passage:
        'I have used several podcast apps, and overall this one is my favourite. Although the free version includes short adverts, the sound quality is excellent. In addition, you can slow down the audio to 0.8x, which is very helpful for English learners. However, the offline download feature sometimes stops if your phone battery is low, so I recommend downloading episodes before you leave home.',
      questions: [
        {
          id: 'm7_read_1',
          prompt: 'Why is the app especially useful for people learning English?',
          options: [
            'Because the free version has no adverts at all.',
            'Because listeners can slow down the playback speed.',
            'Because it translates every episode into Polish.'
          ],
          answer: 1,
          explanation: 'W tekście: „you can slow down the audio to 0.8x, which is very helpful for English learners.”'
        },
        {
          id: 'm7_read_2',
          prompt: 'What problem does the reviewer mention?',
          options: [
            'The sound quality is poor on older phones.',
            'Offline downloads can stop when the battery is low.',
            'It is impossible to listen without Wi-Fi.'
          ],
          answer: 1,
          explanation: 'Po „However” pada konkretny minus: „the offline download feature sometimes stops if your phone battery is low.”'
        }
      ]
    }
  },

  // =========================================================================
  // MODUŁ 8: Zdania złożone (who / which / where) i porównania
  // =========================================================================
  8: {
    chat: [
      {
        id: 'm8_chat_1',
        sender: 'Kolega · Kawiarnia',
        incoming: 'Sorry, what is the name of that thing you use to charge your phone without a wall socket?',
        contextPl: 'Użyj opisu ze słowem „which” (ratunek, gdy ucieknie słowo na B1!).',
        options: [
          "It's a small device who you carry in your bag to charge your phone.",
          "It's a small device which you carry in your bag to charge your phone — a power bank!",
          "It's a small device where you carry in your bag to charge your phone."
        ],
        answer: 1,
        explanation: 'Do rzeczy i urządzeń używamy „which” (lub „that”), do osób „who”, a do miejsc „where”.'
      },
      {
        id: 'm8_chat_2',
        sender: 'Kamil · Zakupy',
        incoming: 'Is the new phone model much faster than the old one?',
        contextPl: 'Powiedz, że nowy model nie jest tak drogi jak myślałeś i działa szybciej niż stary.',
        options: [
          "Actually, it isn't as expensive as I thought, and it's faster than the old one.",
          "Actually, it isn't so expensive than I thought, and it's more fast than the old one.",
          "Actually, it isn't as expensive than I thought, and it's faster that the old one."
        ],
        answer: 0,
        explanation: 'Równe porównanie to zawsze „as ... as” (nie „as ... than”), a stopień wyższy to „faster than” (krótkie przymiotniki dostają -er).'
      }
    ],
    errorSpot: [
      {
        id: 'm8_err_1',
        buggySentence: 'This is the café which I met my English teacher.',
        promptPl: 'Mówimy o miejscu, W KTÓRYM coś się stało — popraw zaimek:',
        options: [
          'This is the café where I met my English teacher.',
          'This is the café who I met my English teacher.',
          'This is the café what I met my English teacher.'
        ],
        answer: 0,
        explanation: '„Gdzie / w którym miejscu” to „where”. („Which” wymagałoby przyimka: „which I met him in”.)'
      },
      {
        id: 'm8_err_2',
        buggySentence: 'Speaking English is not as difficult than I expected.',
        promptPl: 'Popraw błąd w konstrukcji „tak ... jak”:',
        options: [
          'Speaking English is not as difficult as I expected.',
          'Speaking English is not more difficult as I expected.',
          'Speaking English is not so difficult like I expected.'
        ],
        answer: 0,
        explanation: 'Konstrukcja porównawcza to zawsze para „as + przymiotnik + as” („not as difficult as”).'
      }
    ],
    reading: {
      id: 'm8_read',
      title: 'Porównanie dwóch kursów językowych',
      tag: 'Reading B1 · PET',
      passage:
        'Last month I compared two English courses before choosing one. The evening class, which takes place in a school near the station, is slightly cheaper than the online course. However, the online teacher, who has taught B1 students for ten years, gives much more speaking time to each person. In the end, I picked the online option because commuting to the school was not as convenient as studying from home.',
      questions: [
        {
          id: 'm8_read_1',
          prompt: 'What is the main advantage of the evening class near the station?',
          options: [
            'The teacher has more experience.',
            'It costs a bit less than the online course.',
            'Students get more speaking time.'
          ],
          answer: 1,
          explanation: 'W tekście: „The evening class ... is slightly cheaper than the online course.”'
        },
        {
          id: 'm8_read_2',
          prompt: 'Why did the writer choose the online course?',
          options: [
            'Because it was more convenient than travelling to the school.',
            'Because the evening class was already full.',
            'Because the online course was free.'
          ],
          answer: 0,
          explanation: 'Ostatnie zdanie: „commuting to the school was not as convenient as studying from home.”'
        }
      ]
    }
  },

  // =========================================================================
  // MODUŁ 9: Strona bierna i pytania pośrednie
  // =========================================================================
  9: {
    chat: [
      {
        id: 'm9_chat_1',
        sender: 'Obsługa klienta · Mail',
        incoming: 'Hello, please let us know if you have any questions about your parcel.',
        contextPl: 'Zapytaj bardzo uprzejmie (pytanie pośrednie), kiedy paczka zostanie dostarczona.',
        options: [
          'Could you tell me when will the parcel be delivered?',
          'Could you tell me when the parcel will be delivered?',
          'Could you tell me when does the parcel delivered?'
        ],
        answer: 1,
        explanation: 'W pytaniu pośrednim po „Could you tell me when...” wracamy do szyku zdania twierdzącego: „the parcel will be delivered” (bez inwersji!).'
      },
      {
        id: 'm9_chat_2',
        sender: 'HR · Wiadomość',
        incoming: 'Hi! Are all candidates interviewed in English?',
        contextPl: 'Potwierdź stroną bierną: tak, wszystkie rozmowy są prowadzone po angielsku.',
        options: [
          'Yes, all interviews are held in English.',
          'Yes, all interviews held in English.',
          'Yes, all interviews are hold in English.'
        ],
        answer: 0,
        explanation: 'Strona bierna = „be + 3. forma czasownika” („are held”, bo hold – held – held).'
      }
    ],
    errorSpot: [
      {
        id: 'm9_err_1',
        buggySentence: 'Do you know what time does the train leave?',
        promptPl: 'Usuń podwójną inwersję z pytania pośredniego:',
        options: [
          'Do you know what time the train leaves?',
          'Do you know what time leaves the train?',
          'Do you know what time is the train leave?'
        ],
        answer: 0,
        explanation: 'Skoro początek („Do you know...”) jest już pytaniem, druga część ma normalny szyk twierdzący: „the train leaves” (bez „does”).'
      },
      {
        id: 'm9_err_2',
        buggySentence: 'The report was write by our team last week.',
        promptPl: 'Popraw stronę bierną w czasie przeszłym:',
        options: [
          'The report was written by our team last week.',
          'The report was wrote by our team last week.',
          'The report written by our team last week.'
        ],
        answer: 0,
        explanation: 'W stronie biernej ZAWSZE używamy 3. formy czasownika (Past Participle): write – wrote – written → „was written”.'
      }
    ],
    reading: {
      id: 'm9_read',
      title: 'Komunikat na lotnisku',
      tag: 'Reading B1 · PET',
      passage:
        'Attention passengers: Flight LO342 to London has been delayed by forty minutes due to heavy fog. Fresh updates are displayed on the departure boards every ten minutes. Passengers who have connecting flights are asked to speak to a member of staff at Gate 14. Please note that complimentary water bottles are provided near the boarding desk.',
      questions: [
        {
          id: 'm9_read_1',
          prompt: 'Why is Flight LO342 delayed?',
          options: [
            'Because of a technical problem at Gate 14.',
            'Because of heavy fog.',
            'Because connecting passengers are late.'
          ],
          answer: 1,
          explanation: 'W pierwszym zdaniu (strona bierna Present Perfect): „has been delayed by forty minutes due to heavy fog.”'
        },
        {
          id: 'm9_read_2',
          prompt: 'Who should speak to staff at Gate 14?',
          options: [
            'All passengers on Flight LO342.',
            'Passengers who want free water.',
            'Passengers with connecting flights.'
          ],
          answer: 2,
          explanation: 'W tekście: „Passengers who have connecting flights are asked to speak to a member of staff at Gate 14.”'
        }
      ]
    }
  },

  // =========================================================================
  // MODUŁ 10: Maile i wiadomości — B1 Writing Part 1 (PET / TELC)
  // =========================================================================
  10: {
    chat: [
      {
        id: 'm10_chat_1',
        sender: 'Ben · Email od kolegi (PET)',
        incoming: 'Hey! Would you prefer to meet on Saturday morning or Sunday afternoon for our cycling trip?',
        contextPl: 'Odpowiedz naturalnie w stylu B1 Writing Part 1 — wybierz termin i krótko uzasadnij.',
        options: [
          'Sunday afternoon works much better for me because I have to visit my parents on Saturday.',
          'I prefer Sunday afternoon. Saturday no.',
          'I am writing to inform you Sir that Sunday afternoon is acceptable.'
        ],
        answer: 0,
        explanation: 'W mailu do znajomego ton ma być przyjazny i naturalny („works much better for me because...”), bez zbytniej sztywności („inform you Sir”).'
      },
      {
        id: 'm10_chat_2',
        sender: 'Zakończenie maila B1',
        incoming: 'Potrzebujesz naturalnie zamknąć nieformalny mail do znajomego z prośbą o odpowiedź.',
        contextPl: 'Które zakończenie daje najwyższe punkty na Cambridge PET?',
        options: [
          'Let me know what you think! Looking forward to hearing from you. Best, Eryk',
          'Answer me quickly. Goodbye, Eryk',
          'I look forward to hear from you. Yours faithfully, Eryk'
        ],
        answer: 0,
        explanation: 'Po „Looking forward to” zawsze dajemy końcówkę -ing („hearing”), a „Best,” idealnie pasuje do naturalnego maila.'
      }
    ],
    errorSpot: [
      {
        id: 'm10_err_1',
        buggySentence: 'I am looking forward to see you next weekend!',
        promptPl: 'Klasyczny błąd w końcówce maila — wybierz jedyną poprawną formę:',
        options: [
          'I am looking forward to seeing you next weekend!',
          'I am looking forward for seeing you next weekend!',
          'I look forward see you next weekend!'
        ],
        answer: 0,
        explanation: 'W zwrocie „look forward to” słowo „to” jest przyimkiem, więc po nim ZAWSZE stawiamy czasownik z końcówką -ing („seeing”).'
      },
      {
        id: 'm10_err_2',
        buggySentence: 'Thanks for your email. I write to tell you about my plans.',
        promptPl: 'Popraw czas w typowym otwarciu maila:',
        options: [
          "Thanks for your email. I'm writing to tell you about my plans.",
          'Thanks for your email. I wrote to tell you about my plans.',
          'Thanks of your email. I am writing to tell you about my plans.'
        ],
        answer: 0,
        explanation: 'Piszesz maila właśnie w tej chwili → zawsze Present Continuous: „I’m writing to...”, a po „Thanks” zawsze „for”.'
      }
    ],
    reading: {
      id: 'm10_read',
      title: 'Mail od koleżanki (styl PET Writing Part 1)',
      tag: 'Reading B1 · PET',
      passage:
        'Hi! Thanks for offering to help me prepare for the charity run next month. I know you have run a 10 km race before, so I would love some advice on training. Should we meet in the park on Tuesday evening or Thursday evening? Also, let me know if I need to buy special running shoes right away, or if my current trainers are fine for now. Speak soon, Claire',
      questions: [
        {
          id: 'm10_read_1',
          prompt: 'How many things does Claire want you to answer in your reply?',
          options: [
            'Only which day to meet.',
            'Training advice, the best day to meet, and whether to buy new shoes.',
            'How much the charity run costs and where it starts.'
          ],
          answer: 1,
          explanation: 'Na egzaminie B1 PET kluczowe jest odhaczenie WSZYSTKICH punktów z maila — tu Claire prosi o 3 konkretne rzeczy.'
        },
        {
          id: 'm10_read_2',
          prompt: 'What tone should your reply to Claire have?',
          options: [
            'Very formal, starting with „Dear Madam”.',
            'Friendly and informal, starting with „Hi Claire,”.',
            'Short bullet points with no greeting.'
          ],
          answer: 1,
          explanation: 'Claire pisze ciepło i bezpośrednio („Hi! ... Speak soon”), więc naturalna odpowiedź B1 również powinna być przyjazna i nieformalna.'
        }
      ]
    }
  },

  // =========================================================================
  // MODUŁ 11: Mówienie B1 — Opis zdjęcia i Dyskusja
  // =========================================================================
  11: {
    chat: [
      {
        id: 'm11_chat_1',
        sender: 'Partner · Speaking Part 3 (PET)',
        incoming: 'I think buying him a book is a bit boring. What do you think about a smartwatch?',
        contextPl: 'Zareaguj naturalnie jak w dyskusji B1: częściowo się zgódź, dodaj swój argument i oddaj głos partnerowi.',
        options: [
          "That's a fair point! A smartwatch is practical, although it might be expensive. What about wireless headphones?",
          'No, smartwatch is bad. Headphones.',
          'I completely am agreeing, headphones is better than smartwatch.'
        ],
        answer: 0,
        explanation: 'Na Speaking Part 3 punkty daje właśnie interakcja: reakcja („That’s a fair point”), argument („although...”) i pytanie zwrotne („What about...?”).'
      },
      {
        id: 'm11_chat_2',
        sender: 'Egzaminator · Speaking Part 2',
        incoming: 'Please describe what you can see in this photo.',
        contextPl: 'Wybierz najbardziej naturalne i poprawne zdanie otwierające opis zdjęcia B1:',
        options: [
          'On this photo I see two people who talk in the cafe.',
          'In this photo, I can see two colleagues chatting in a bright café.',
          'In this photo there is two people talking on background.'
        ],
        answer: 1,
        explanation: 'Zawsze mówimy „IN this photo” (nigdy „on”) oraz opisujemy to, co ludzie robią na zdjęciu, w Present Continuous („chatting”).'
      }
    ],
    errorSpot: [
      {
        id: 'm11_err_1',
        buggySentence: 'On the picture, a man drinks coffee and looks on his laptop.',
        promptPl: 'Popraw 3 typowe polskie błędy przy opisie zdjęcia:',
        options: [
          'In the picture, a man is drinking coffee and looking at his laptop.',
          'In the picture, a man drinks coffee and is looking on his laptop.',
          'At the picture, a man is drinking coffee and looking at his laptop.'
        ],
        answer: 0,
        explanation: '1) „IN the picture”, 2) akcja na zdjęciu w Present Continuous („is drinking / looking”), 3) „look AT” (nigdy „look on”).'
      },
      {
        id: 'm11_err_2',
        buggySentence: 'In my opinion, I think this gift is the best choice.',
        promptPl: 'Usuń zduplikowane „moim zdaniem myślę”:',
        options: [
          'In my opinion, this gift is the best choice.',
          'For my opinion, this gift is the best choice.',
          'According to me, I think this gift is the best choice.'
        ],
        answer: 0,
        explanation: 'Używamy ALBO „In my opinion,...”, ALBO „I think...” — nigdy obu naraz. (I nigdy „According to me”!).'
      }
    ],
    reading: {
      id: 'm11_read',
      title: 'Jak egzaminatorzy oceniają Speaking B1',
      tag: 'Reading B1 · PET',
      passage:
        'Many candidates think they need rare vocabulary to pass the B1 Speaking test. In fact, examiners mainly check whether you can keep the conversation going naturally. If you forget a specific word, you do not lose marks for explaining it in a simple way. Listening to your partner and reacting to their ideas is also much better than giving a long, memorised speech.',
      questions: [
        {
          id: 'm11_read_1',
          prompt: 'What should you do if you forget a word during the exam?',
          options: [
            'Stop speaking and wait for the examiner to say it.',
            'Describe the idea using simpler English words.',
            'Say the word in Polish instead.'
          ],
          answer: 1,
          explanation: 'W tekście: „you do not lose marks for explaining it in a simple way.” (parafraza = kluczowa strategia B1).'
        },
        {
          id: 'm11_read_2',
          prompt: 'What impresses examiners more in Part 3?',
          options: [
            'Reacting naturally to your partner’s ideas.',
            'Reciting a memorised speech.',
            'Using complicated words even if the sentence is unclear.'
          ],
          answer: 0,
          explanation: 'Ostatnie zdanie: „Listening to your partner and reacting to their ideas is also much better than giving a long, memorised speech.”'
        }
      ]
    }
  },

  // =========================================================================
  // MODUŁ 12: Checkpoint B1 — Strategia i przegląd całości
  // =========================================================================
  12: {
    chat: [
      {
        id: 'm12_chat_1',
        sender: 'Kolega · Egzamin B1',
        incoming: 'How are you feeling before the B1 exam next week?',
        contextPl: 'Odpowiedz naturalnie łącząc Present Perfect i plan na przyszłość.',
        options: [
          "I've practised a lot over the last few months, so I feel ready — tomorrow I'm going to do one last mock test.",
          "I practise a lot since few months, so I'm feeling ready — tomorrow I do one last mock test.",
          "I've practised a lot last month, so I feel ready — tomorrow I will going to do a test."
        ],
        answer: 0,
        explanation: 'Świetna konstrukcja B1: „I’ve practised ... over the last few months” (Present Perfect) + konkretny zamiar „I’m going to do”.'
      },
      {
        id: 'm12_chat_2',
        sender: 'Klient zagraniczny · Call',
        incoming: 'Sorry, could you repeat that last part? The connection broke up for a second.',
        contextPl: 'Zareaguj spokojnie i profesjonalnie — powtórz główną myśl prostymi słowami.',
        options: [
          "Of course! Basically, I was saying that if we confirm the dates today, we'll be ready by Friday.",
          'Yes! I say that if we will confirm the dates today, we are ready until Friday.',
          'Sure! I said that we are confirming yesterday so it will ready on Friday.'
        ],
        answer: 0,
        explanation: 'Naturalny łącznik („Basically”), tło w Past Continuous („I was saying”) i bezbłędny 1. tryb warunkowy („if we confirm ..., we’ll be ready”).'
      }
    ],
    errorSpot: [
      {
        id: 'm12_err_1',
        buggySentence: 'I have passed my driving test two years ago, and I drive since then.',
        promptPl: 'Połącz poprawnie Past Simple (konkretna data) z Present Perfect (od tamtej pory):',
        options: [
          "I passed my driving test two years ago, and I've driven since then.",
          "I've passed my driving test two years ago, and I've driven since then.",
          'I passed my driving test two years ago, and I drove since then.'
        ],
        answer: 0,
        explanation: '„Two years ago” = zakończona data → Past Simple („passed”). „Since then” (od tamtej pory do dziś) → Present Perfect („I’ve driven”).'
      },
      {
        id: 'm12_err_2',
        buggySentence: 'Could you tell me where is the exam room and if we mustn’t bring a pen?',
        promptPl: 'Popraw oba błędy (pytanie pośrednie + „czy musimy” zamiast zakazu):',
        options: [
          'Could you tell me where the exam room is and whether we need to bring a pen?',
          'Could you tell me where is the exam room and whether we need bring a pen?',
          'Could you tell me where the exam room is and if we mustn’t to bring a pen?'
        ],
        answer: 0,
        explanation: 'Pytanie pośrednie bez inwersji („where the exam room is”) oraz pytanie o konieczność („whether we need to bring”).'
      }
    ],
    reading: {
      id: 'm12_read',
      title: 'Dzień egzaminu — ostatnia wskazówka (PET / TELC)',
      tag: 'Reading B1 · PET',
      passage:
        'Before a B1 exam, many students try to memorise new grammar rules late at night, which usually makes them tired and stressed. A far smarter strategy is to review familiar sentence patterns and get a full night of sleep. During the reading test, do not panic if you see an unknown word: read the whole sentence around it first, because the context almost always gives you the meaning you need.',
      questions: [
        {
          id: 'm12_read_1',
          prompt: 'What does the text advise against doing the night before the exam?',
          options: [
            'Reviewing familiar sentence patterns.',
            'Trying to learn brand-new grammar rules late at night.',
            'Getting a full night of sleep.'
          ],
          answer: 1,
          explanation: 'Pierwsze zdanie: „many students try to memorise new grammar rules late at night, which usually makes them tired and stressed.”'
        },
        {
          id: 'm12_read_2',
          prompt: 'How should you handle an unknown word in the reading section?',
          options: [
            'Guess the answer without reading the paragraph.',
            'Read the surrounding sentence to understand it from context.',
            'Spend five minutes thinking about every single letter.'
          ],
          answer: 1,
          explanation: 'Ostatnie zdanie: „read the whole sentence around it first, because the context almost always gives you the meaning you need.”'
        }
      ]
    }
  }
};

export function getMixExtras(moduleId) {
  return MIX_EXTRAS_BY_MODULE[Number(moduleId)] || MIX_EXTRAS_BY_MODULE[1];
}
