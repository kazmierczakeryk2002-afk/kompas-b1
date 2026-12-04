# Blueprint Aplikacji Edukacyjnej PWA (Wzór: Kompas B1)

Ten dokument opisuje kompletną architekturę, system nauki, wygląd (Apple iOS HIG) oraz obejścia techniczne pod iPhone’a zastosowane w aplikacji **Kompas B1**. Możesz go skopiować i wkleić w nowej rozmowie, żeby zbudować identycznej jakości aplikację PWA dla **dowolnej innej dziedziny** (np. innego języka, programowania, finansów, prawa jazdy, egzaminów zawodowych, medycyny).

---

## 1. Gotowy prompt startowy (wypełnij 5 pól i wklej razem z tym plikiem)

```text
Zbuduj mobilną aplikację webową PWA na iPhone’a (100% po polsku, hostowaną na GitHub Pages),
wzorowaną dokładnie na załączonym poniżej Blueprincie (architektura, system nauki 70/30,
algorytm SRS, Silnik Słabych Punktów 2×, Trening Miks, natywny styl Apple iOS HIG i audyt QA).

NOWA TEMATYKA:
- Nazwa aplikacji: [np. Kompas SQL / Kompas Niemiecki B1 / Kompas Finanse]
- Dziedzina i cel: [np. od podstaw do samodzielnej pracy w SQL / zdanie egzaminu X]
- Użytkownik i tryb dnia: [np. dużo krótkich 3–5 min przerw w pracy na telefonie (tryb cichy, przerywalny) + rzadziej 15 min w domu]
- Tryb cichy 70% (4 kroki w module): [np. ściągawka, fiszki koncepcyjne, Trening Miks, mini-zadanie praktyczne]
- Tryb głęboki 30% (1 krok w domu): [np. mówienie na głos / zadanie projektowe / symulacja egzaminu]
```

---

## 2. Filozofia produktu i system nauki (dlaczego to działa)

Aplikacja ma rozwiązywać **3 główne problemy samodzielnej nauki**: „mgłę w głowie” (nie wiem czego uczyć się po kolei), brak widocznego postępu oraz nudę wynikającą z bezmyślnego klikania samych fiszek.

### A. Struktura programu: 4 Etapy × 12 Modułów
- Cały materiał podzielony jest na **4 logiczne etapy** (po 3 moduły na etap = **12 modułów**).
- Każdy moduł zawiera kompletne, samowystarczalne materiały (użytkownik niczego sam nie szuka) + 1 sprawdzony link zewnętrzny na koniec.
- Proporcja treści: **~75% praktyka życiowa / robocza + ~25% format egzaminu / certyfikatu**.

### B. Wyważony system postępu 70% (Praca · cicho) / 30% (Dom · praktyka głęboka)
Każdy moduł ma **5 kroków** o jawnych wagach sumujących się do **100%**:
1. **Ściągawka w 2 minuty** (`work`, waga **15%**) — esencja zasady po polsku + 3 najczęstsze pułapki + przykłady.
2. **Fiszki SRS** (`work`, waga **15%**) — pełne kontekstowe zdania / scenariusze (nigdy wyrwane z kontekstu słówka).
3. **Trening Miks** (`work`, waga **20%**) — 9 różnorodnych mikro-zadań kciukiem (~5 min, zapis po każdym pytaniu).
4. **Zadanie praktyczne / pisemne** (`work`, waga **20%**) — krótkie zadanie z autozapisem szkicu, licznikiem celu, check-listą i wzorcem.
5. **Krok głęboki w domu (np. Mówienie / Audio / Praktyka)** (`home`, waga **30%**) — domyka moduł z `70%` na zielone **`100%`**.

**Kluczowa zasada równowagi (zero blokady, wysoka motywacja):**
- Po zrobieniu 4 cichych kroków w pracy (`70%`), tryb **W pracy** **automatycznie i płynnie przechodzi do kolejnego modułu** (nigdy nie blokuje nauki na twardo).
- Ukończony cicho moduł **nie staje się jeszcze zielony** — dostaje pomarańczowy status **`70% · Czeka na głos / krok domowy`** i wpada do **Kolejki domowej** widocznej na górze `Dziś` po przełączeniu na `W domu`.
- **Miękki bufor 3 modułów:** gdy uzbierają się **3+ moduły** czekające na krok domowy, na górze `Dziś` pojawia się spokojny pomarańczowy baner przypominający o domknięciu choć jednego modułu (nadal bez twardej blokady).

### C. Ścisły Active Recall (bez ułatwień psujących naukę)
- Na fiszkach **NIE wyświetlać żadnej podpowiedzi przed kliknięciem „Pokaż odpowiedź”** — mózg musi najpierw sam wykonać wysiłek przypomnienia.
- Dopiero **po odsłonięciu** wyświetlić czytelny, wydzielony blok wyjaśnienia z dwiema sekcjami:
  - **`SCHEMAT`** (wzór konstrukcji / reguły),
  - **`DLACZEGO TAK?`** (krótkie, ludzkie wyjaśnienie po polsku, dlaczego akurat ta forma/kolejność).

---

## 3. Cztery lokalne silniki adaptacyjne (100% offline, bez AI, bez kosztów)

1. **Algorytm powtórek interwałowych SRS (SM-2)** (`js/engine/srs.js`)
   - Dla każdej karty zapisywane są: `reps`, `intervalDays`, `ease` (start `2.3`), `dueAt`, `lastRating`.
   - 3 przyciski oceny z podglądem kolejnego terminu:
     - **Jeszcze raz (`again`)**: `reps = 0`, wraca za `10 min` + natychmiast trafia na koniec bieżącej talii + wpada do *Słabych punktów*.
     - **Z wysiłkiem (`hard`)**: `1 dzień` (lub `×1.2`), lekko obniża `ease`.
     - **Pewnie (`good`)**: `3 dni → 7 dni → interval × ease` (maks. 45 dni), lekko podnosi `ease`.
   - Kolejka `getDueQueue` priorytetowo podaje karty przeterminowane, potem nowe z aktywnego modułu.

2. **Lokalny Silnik Słabych Punktów (Error Tracker z gradacją 2×)** (`js/engine/state.js`, `js/ui/runner-mix.js`)
   - Każde ćwiczenie w całej aplikacji ma **deterministyczne, stałe ID** (`q_1_0`, `b_1_0`, `m1_chat_1`, `m1_err_1`, `m1_read_1`, `card_m1_c1`) rozwiązywane przez funkcję `getExerciseById(itemId)`.
   - Każda pomyłka w dowolnym ćwiczeniu trafia do `state.mistakes[itemId]` (`wrongCount++`, `fixStreak = 0`).
   - Poprawna odpowiedź w osobnej sesji (pilnowane przez `sessionToken`, żeby natychmiastowa poprawka po podpowiedzi nie zaliczała serii) podnosi `fixStreak` z `0 → 1 → 2`.
   - Dopiero po **2 poprawnych odpowiedziach w osobnych sesjach** błąd znika z listy jako opanowany.
   - Ekran `Dziś` i `Mapa` pokazują łączną liczbę błędów oraz moduły z największą liczbą potknięć (np. `Najwięcej: M01 (2), M03 (1)`).

3. **Zróżnicowany `Trening Miks`** (`js/ui/runner-mix.js`, `js/data/mix-content.js`)
   - Zamiast monotonnego quizu łączy **4–5 mikro-formatów** w jednej 5-minutowej sesji (9 kroków):
     1. *Quiz kontekstowy* (szybki wybór),
     2. *Układanka / kolejność elementów* (budowanie struktury kciukiem z podpowiedzią i wyjaśnieniem *Dlaczego taki szyk?*),
     3. *Mini-Czat / Symulacja sytuacji* (wiadomość w dymku iOS + wybór najbardziej naturalnej reakcji),
     4. *Znajdź i popraw błąd* (czerwony cytat z typową pułapką do naprawienia),
     5. *Krótki tekst / Case Study + 2 pytania* (format egzaminacyjny).
   - **W pełni przerywalny:** po każdym pojedynczym zadaniu zapisuje stan (`index`, `score`, `newMistakes`, `itemIds`) do `resumableSession`, więc użytkownik może zamknąć telefon w 1 sekundę i wznowić z banera na `Dziś`.

4. **Gotowość ogólna (%) i spokojny rytm 7 dni** (`js/engine/state.js`)
   - Wskaźnik gotowości łączy **ważony postęp modułów (78%)** + **opanowane fiszki SRS z interwałem ≥ 3 dni (22%)**.
   - Zamiast stresujących „streaków” (które zerują się po 1 dniu przerwy i zabijają motywację) pokazujemy spokojny wykres aktywności z ostatnich 7 dni w stylu iOS Screen Time + listę ostatnich mikro-zwycięstw (`recentWins`).

---

## 4. System wizualny: Natywny Apple iOS HIG (nie wygląda jak „apka z AI”)

### Zakazane anty-wzorce (czego NIE robić):
- **ZERO** zewnętrznych fontów Google Fonts (używamy wyłącznie systemowego **Apple San Francisco**).
- **ZERO** fioletowych/neonowych gradientów, szklanych „kart w kartach”, przesadnych cieni i spamu kolorowych pigułek/badge’y.
- **ZERO** bocznego przelewania na szerokości `375–390 px` (iPhone SE / 13 / 15 / 16).

### Obowiązkowe wzorce iOS HIG:
- **Typografia:**
  - `--font-display: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif;`
  - `--font-text: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif;`
  - `--font-mono: ui-monospace, "SF Mono", SFMono-Regular, Menlo, monospace;`
  - `font-variant-numeric: tabular-nums;` dla wszystkich liczb, liczników i timerów.
- **Komponenty:**
  - **Inset Grouped Lists** (`.group` + `.list-row` z linią podziału `0.5px`–`1px` wciętą od lewej).
  - Natywny **UISegmentedControl** (`.segmented`) dla przełączników 2–4 opcji.
  - Natywny dolny **UITabBar** (4 zakładki: `Dziś`, `Mapa`, `Trening`, `Baza` — ikona + etykieta bez pudełek w tle, szanujący `env(safe-area-inset-bottom)`).
  - Kontrastowe **Increased-Contrast** motywy (Jasny + OLED Ciemny):

| Token CSS | Jasny (Increased Contrast) | Ciemny (OLED True Black) | Zastosowanie |
|---|---|---|---|
| `--bg-page` | `#E8E8EE` | `#000000` | Tło strony |
| `--bg-surface` | `#FFFFFF` | `#1A1A1E` | Grupy / karty |
| `--bg-surface-secondary` | `#F3F4F8` | `#25252B` | Bloki wyjaśnień / dymki czatu |
| `--ink-primary` | `#0A0A0E` | `#FFFFFF` | Główny tekst |
| `--ink-secondary` | `#26262C` | `#E4E4EC` | Opisy i wyjaśnienia |
| `--ink-tertiary` | `#4B4B54` | `#B0B0BC` | Podpisy i metadane |
| `--tint` | `#0062CC` | `#4DA3FF` | Akcje główne (Apple Blue) |
| `--green` / `--green-ink` | `#248A3D` / `#14692B` | `#32D74B` / `#4BE064` | Ukończone 100% / poprawne |
| `--orange` / `--orange-ink` | `#C96A00` / `#944B00` | `#FF9F0A` / `#FFB340` | Czeka na głos (70%) / bufor |
| `--red` | `#C9241B` | `#FF5A52` | Błędy / słabe punkty |

---

## 5. Architektura plików (Zero-build Vanilla ES Modules + GitHub Pages)

Brak bundlera, brak `node_modules`, brak serwera — 100% darmowy hosting statyczny na **GitHub Pages** (wszystkie ścieżki względne `./`, żeby działały pod podkatalogiem `/<nazwa-repo>/`).

```text
├── index.html               # Szkielet PWA, meta iOS (apple-mobile-web-app-capable), header + tabbar + modal-root
├── manifest.webmanifest     # display: "standalone", relative start_url: "./"
├── sw.js                    # Service Worker (NETWORK-FIRST + offline fallback, wersjonowany CACHE_NAME)
├── icons/                   # icon.svg, icon-192.png, icon-512.png, apple-touch-icon.png, favicon-32.png
├── styles/main.css          # Cały design system Apple iOS HIG (jasny + ciemny OLED)
└── js/
    ├── app.js               # Router (4 zakładki + sesje), motyw, toast, wspólny openModal(), rejestracja SW
    ├── data/
    │   ├── curriculum.js    # PHASES, MODULE_STEPS (wagi 70/30), getExerciseById(), zasoby, Checkpoint
    │   ├── modules-part1.js # Moduły 1–6 (ściągawki, fiszki, quizy, układanki, speaking, zadania)
    │   ├── modules-part2.js # Moduły 7–12
    │   └── mix-content.js   # Dodatki do Treningu Miks (Mini-Czat, Znajdź błąd, Czytanie/Case Study)
    ├── engine/
    │   ├── state.js         # localStorage, wagi 70/30, kolejka zaległości, Silnik Słabych Punktów, import/eksport JSON
    │   ├── srs.js           # Algorytm SM-2 i kolejka powtórek
    │   └── audio.js         # (Opcjonalnie dla języków) Syntezator mowy utwardzony pod iOS Safari
    └── ui/
        ├── icons.js         # Spójne ikony SVG 1.85px + esc() + polska odmiana liczebników plPlural()
        ├── view-today.js    # Ekran główny Dziś (tryb, przerwane sesje, bufor 3 mod., kolejka, słabe punkty, moduł, 7 dni)
        ├── view-roadmap.js  # Mapa 4 etapów / 12 modułów + ekran szczegółów modułu
        ├── view-practice.js # Centrum Treningu + runnery (Ściągawka, SRS, Quiz, Układanka, Shadowing, Speaking, Pisanie, Mock)
        ├── runner-mix.js    # Zunifikowany silnik dla Treningu Miks, Naprawy Słabych Punktów, Sprintu Miks i Readingu
        └── view-library.js  # Baza wiedzy (4 segmenty: Zasady, Zwroty, Materiały, Opcje + kopia przez schowek)
```

---

## 6. Krytyczne obejścia pod iPhone / iOS Safari (już przetestowane w boju)

Zawsze wymuszaj te 6 reguł w każdej kolejnej aplikacji PWA na iPhone’a:

1. **Service Worker MUSI być `network-first` (nie `cache-first`):**
   - Przy `network-first` każda nowa wersja wypchnięta na GitHub Pages od razu pobiera się przy otwarciu ikony online, a offline płynnie przełącza na cache. Przy każdej aktualizacji podbij `CACHE_NAME` (np. `v1 → v2`).
2. **Izolacja pamięci Safari vs „Dodaj do ekranu początkowego”:**
   - iOS rozdziela `localStorage` między Safari a ikoną na ekranie głównym. Dlatego w `Opcje` zawsze dodawaj **Kopiuj postępy do schowka** (z awaryjnym modalem zaznaczania) + **Wklej postępy ze schowka** (przycisk `clipboard.readText()` + widoczne pole `<textarea>` do ręcznego wklejenia) + plik `.json`.
3. **Brak chowania klawiatury iOS podczas wyszukiwania:**
   - Pole `<input class="ios-search">` montuj raz i przy zdarzeniu `input` podmieniaj tylko kontener wyników pod nim (`#results`), nigdy całego widoku z `<input>`.
4. **Brak auto-zoomu Safari na polach tekstowych:**
   - Każdy `<input>` i `<textarea>` MUSI mieć `font-size: 16px` (mniejsze powodują irytujący zoom ekranu w iOS Safari).
5. **Przełącznik trybu w nagłówku nie może resetować aktywnej sesji:**
   - Zmiana `W pracy / W domu` podczas otwartego ćwiczenia aktualizuje tylko pasek górny i podpowiedź ciszy, bez przeładowania pytania.
6. **Web Speech API (`speechSynthesis`) na iPhone Safari (jeśli apka używa lektora):**
   - Nigdy nie wywołuj bezwarunkowo `speechSynthesis.cancel()` przed `speak()` (na iOS powoduje cichy deadlock).
   - Przypnij bieżący obiekt `SpeechSynthesisUtterance` do zmiennej modułowej (ochrona przed garbage collectorem WebKit).
   - Odblokuj audio cichym buforem `AudioContext` / 44-bajtowym WAV wewnątrz kliknięcia użytkownika.
   - Filtruj dziwne głosy systemowe (novelty / `localService === false`) i dodaj watchdog (`~950 ms`) na wypadek zawieszenia wybranego głosu.

---

## 7. Minimalny schemat danych jednego modułu (do adaptacji pod nowy temat)

```js
{
  id: 1,
  code: 'M01',
  phaseId: 1,
  title: 'Tytuł modułu po polsku',
  subtitle: 'Co konkretnie opanujesz w tym module.',
  b1Tag: 'Tag etapu / egzaminu',
  cheatSheet: {
    coreIdea: 'Kluczowa idea w 2–3 prostych zdaniach po polsku.',
    formulas: [{ label: 'Wzór', pattern: 'A + B → C', example: 'Przykład użycia' }],
    polishTraps: [{ wrong: 'Typowy błąd', right: 'Poprawna wersja', why: 'Dlaczego' }],
    quickExamples: [{ en: 'Przykład', pl: 'Tłumaczenie / opis' }]
  },
  cards: [
    { id: 'm1_c1', pl: 'Pytanie / prompt', en: 'Odpowiedź docelowa', pattern: 'Schemat', why: 'Dlaczego tak?', context: 'Kontekst' }
  ],
  quiz: [
    { prompt: 'Pytanie z luką ___', options: ['A', 'B', 'C'], answer: 1, explanation: 'Wyjaśnienie po polsku' }
  ],
  builders: [
    { pl: 'Polecenie po polsku', en: 'Poprawna kolejność', tokens: ['Poprawna', 'kolejność'], hint: 'Wskazówka szyku', why: 'Dlaczego taka kolejność?' }
  ],
  speaking: { /* krok 30% w domu: scenariusz, timer, punkty startowe, check-lista, wzorzec */ },
  b1Task: { /* krok pisemny/praktyczny: instrukcja, cel liczbowy, check-lista, wzorzec */ },
  externalResource: { title: 'Sprawdzone źródło', url: 'https://...', note: 'Po co tam wejść' }
}
```

Do tego osobny plik `mix-content.js` dopina dla każdego `moduleId`:
- `chat` (2 symulacje wiadomości/scenariuszy),
- `errorSpot` (2 zadania typu „znajdź i popraw błąd”),
- `reading` (1 krótki tekst / case study + 2 pytania egzaminacyjne).

---

## 8. Check-lista końcowego audytu QA (zawsze zlecaj na końcu budowy)

1. **Warstwa 1 (Node / logika):**
   - `node --check` na wszystkich plikach `.js` i `sw.js`.
   - Suma wag modułu = dokładnie `70%` (cicho) + `30%` (dom) = `100%`.
   - Wszystkie ID ćwiczeń (100%) rozwiązują się w `getExerciseById()` bez duplikatów i z poprawnym `answer` w zakresie opcji.
   - Test jednostkowy: bufor 3 modułów, automatyczne przejście w trybie pracy, domknięcie modułu na `100%`, gradacja błędu dokładnie po `2×` w osobnych sesjach, import starej kopii JSON.
2. **Warstwa 2 (Przeglądarka mobilna `390×844`):**
   - `0` błędów konsoli, `0` błędów strony, `0 px` przelewania w poziomie w trybie jasnym i ciemnym.
   - Przeklikanie: start `Treningu Miks` → celowy błąd → `Zapisz` w połowie → `Wznów` z `Dziś` → dokończenie → 2 rundy `Napraw słabe punkty` aż do wyczyszczenia.
   - Test transferu `Kopiuj` / `Wklej ze schowka` (w tym nieprawidłowy kod → komunikat po polsku).
   - Weryfikacja, że deploy na GitHub Pages zakończył się statusem `success` i wszystkie pliki JS są wpisane w `APP_ASSETS` w `sw.js`.
