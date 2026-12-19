<div align="center">
  <h1>💎 GemVirus</h1>
  <p>Wysoko dopracowana gra logiczna Match-3 stworzona całkowicie w czystym (Vanilla) JavaScript. Posiada mechanikę rozrastającego się wirusa, epickie kombinacje Power-Upów oraz wbudowany syntezator dźwięków Web Audio API.</p>

  <a href="https://AnonBOTpl.github.io/GemVirus/">
    <img src="https://img.shields.io/badge/🎮%20ZAGRAJ%20TERAZ-Kliknij%20Tutaj-2ecc71?style=for-the-badge" alt="Play the Game" />
  </a>
  <br><br>
  
  <p>
    <a href="README.md">🇬🇧 Read in English (Wersja Angielska)</a>
  </p>
</div>

---

## 🌟 Główne Funkcje

- **Brak Zależności (Zero Dependencies):** Zbudowane w 100% z użyciem HTML5, CSS3 i Vanilla JS. Brak frameworków oraz zewnętrznych plików graficznych.
- **Mechanika Wirusa (Ice Blocks):** Zamrożone kafelki to przeszkody. Jeśli w swojej turze nie rozbijesz lodu, wirus rozprzestrzeni się na sąsiednie owoce!
- **Epickie Combosy i Power-Upy:**
  - Dopasuj 4 ➡️ **Bomba** (eksplozja 3x3)
  - Dopasuj w kształt T lub L ➡️ **Bomba Krzyżowa** (niszczy cały rząd i kolumnę)
  - Dopasuj 5 w linii ➡️ **Błyskawica** (niszczy wszystkie owoce danego koloru)
  - **Łącz Power-Upy!** Zamień dwa specjalne owoce miejscami, aby wywołać reakcję łańcuchową (np. Armagedon niszczący całą planszę).
- **Grafiki SVG i cząsteczki:** Owoce, power-upy, lód i rdzeń wirusa to ikony wektorowe rysowane kodem; wybuchy, fale uderzeniowe i trzęsienie planszy też są czystym kodem — nadal zero zewnętrznych assetów.
- **Proceduralne Audio i Muzyka:** Warstwowe efekty dźwiękowe i 16-taktowa pętla muzyczna w trzech nastrojach (spokojna / napięcie przy kończących się ruchach / finał), generowane w czasie rzeczywistym przez **Web Audio API** (osobny przełącznik muzyki).
- **4 Tryby Gry:**
  - **📖 Tryb Fabularny (Story):** Kampania z **30 poziomami** i rosnącym poziomem trudności.
- **🗺️ Mapa Poziomów i Gwiazdki:** Wybieraj dowolny odblokowany poziom, zdobywaj 1–3 gwiazdki (za zapas ruchów i nadwyżkę punktów) i poprawiaj rekord każdego poziomu. Suma: ⭐ /90.
  - **⏱️ Tryb Arcade:** Klasyczne 30 ruchów, walka o High Score z zapisem rekordu.
  - **📅 Wyzwanie Dnia:** Jedna unikalna plansza każdego dnia — taka sama dla wszystkich graczy. Rywalizuj w dziennym rankingu!
  - **☕ Tryb Relaks:** Nieskończona rozgrywka, bez limitu ruchów i bez wirusa.
- **🏆 Globalny Ranking:** Wyniki z Arcade i Wyzwania Dnia zapisywane online. Sprawdź swoje miejsce wśród innych graczy.
- **🔨 Boostery:** Młotek, Zamiana i +5 ruchów — po jednym na każdą rundę w Fabule i Arcade, bez ekwipunku i mikropłatności. Daily zostaje bez boosterów, żeby ranking był uczciwy.
- **🏅 Osiągnięcia i seria Daily:** 10 odznak do odblokowania (pierwszy rdzeń, 500 rozbitych lodów, combo ×5, 90 gwiazdek, seria Daily 7 dni…), widoczne w panelu statystyk.
- **📤 Udostępnianie wyniku Daily:** Wyślij znajomym dzisiejszy wynik i serię jednym kliknięciem.
- **📊 Statystyki Gracza:** Śledź liczbę rozgrywek, rekordy, średni wynik, ukończone poziomy i ulubiony tryb.
- **🎉 Konfetti:** Świętuj nowe rekordy i ukończone poziomy z efektem konfetti.
- **📱 Wsparcie PWA:** Zainstaluj GemVirus na telefonie lub komputerze jak prawdziwą aplikację — działa też offline.
- **🖱️ Przesuwanie, Klikanie lub Klawiatura:** Przeciągnij owoc w stronę sąsiada, użyj klik-klik albo graj strzałkami + Enter. Działa myszką, palcem i rysikiem.
- **❓ Pomoc w Grze:** Panel „Jak grać” wyjaśnia dopasowania, power-upy, lód, rdzeń wirusa, boostery, tryby i gwiazdki (PL/EN).
- **💾 Zapisywana Kampania:** Postęp w trybie Fabularnym jest zapisywany — zamknij kartę i wróć tam, gdzie skończyłeś. Reset dostępny w menu.
- **Inteligentny Silnik:** System detekcji "Deadlocka" oraz System Podpowiedzi (wskazuje ruch po 5 sekundach bezczynności).
- **Ustawienia (Quality of Life):** Lokalizacja EN/PL, ciemny wygląd „mrocznego laboratorium” i jeden responsywny rozmiar planszy, który zawsze mieści się na ekranie (telefon, landscape, komputer), licznik poziomu w trybie Story (np. Poziom 4/30).

## 🕹️ Jak Grać

1. **Przesuń** owoc w stronę sąsiada, z którym chcesz go zamienić — albo **kliknij** owoc, a potem kliknij sąsiada.
2. **Ułóż linię 3** (lub więcej) takich samych owoców, aby zniknęły.
3. **Rozbij Lód!** Układaj dopasowania tuż obok zamrożonych bloków, aby skruszyć lód. Nie ignoruj go, inaczej wirus zaleje planszę. W rozdziale 3 **gruby lód** wymaga dwóch trafień (albo jednego power-upa), a **rdzeń wirusa** co kilka ruchów zaraża sąsiada, dopóki go nie zniszczysz.
4. **Utknąłeś? Użyj boostera** z paska pod planszą (Fabuła i Arcade): 🔨 Młotek niszczy jeden kafelek albo trafia lód/rdzeń, 🔄 Zamiana wymienia dowolne dwa owoce, ⏩ dokłada 5 ruchów. Każdy booster działa raz na grę i nie zużywa ruchu.
5. Gdy skończą się ruchy, pozostałe Power-Upy wybuchają automatycznie. Nie chcesz czekać? Kliknij **⏩ Przyspiesz** — wynik będzie dokładnie taki sam.

## 🛠️ Uruchomienie Lokalne

Aby zagrać lokalnie, nie potrzebujesz serwera ani instalacji. Wystarczy przeglądarka internetowa!

1. Sklonuj repozytorium:
   ```bash
   git clone https://github.com/AnonBOTpl/GemVirus.git
   ```
2. Otwórz folder i kliknij dwukrotnie plik `index.html`.
3. Gotowe!

## 📋 Historia Zmian (Changelog)

### v2.0.3
- Potwierdzenia własnym modalem gry zamiast natywnego confirm() (blokowanego w iframe, np. itch.io, co uniemożliwiało wyjście do menu).

### v2.0.2
- Ikony PNG PWA (192/512/maskable), dzięki którym Chrome oferuje instalację; przycisk instalacji pojawia się na PC i Androidzie.

### v2.0.1
- **Stabilny HUD na telefonach:** mnożnik combo rośnie transformem zamiast większą czcionką, a pasek statystyk ma stałą wysokość i zarezerwowane miejsce na liczby — cała gra nie zmienia już wysokości, gdy zmienia się combo
- **Przycisk instalacji:** Chrome (PC/Android) pokazuje w menu głównym „📲 Zainstaluj grę”, gdy przeglądarka pozwala zainstalować PWA; na iPhonie/iPadzie przycisk pokazuje instrukcję Udostępnij → Dodaj do ekranu początkowego. Po instalacji przycisk znika
- **Odporniejszy ranking:** pobieranie wyników ponawia się raz automatycznie, czeka do 12 s, a komunikat błędu zawiera małą diagnostykę (kod HTTP / timeout / network), żeby odróżnić blokadę połączenia od awarii serwera

### v2.0.0 — Wersja Ostateczna
- **Boostery po jednym na rundę:** Fabuła i Arcade zaczynają każdą rundę z Młotkiem, Zamianą i +5 ruchami. Globalny ekwipunek i nagrody boosterowe zniknęły (osiągnięcia zostają jako odznaki) — lekka ulga na trudniejszych późniejszych poziomach
- **Izolacja sesji:** restart albo powrót do menu w trakcie animacji nie pozwala już starej partii działać w nowej
- **Płynniejsza wydajność:** kafelki poruszają się przez `transform` zamiast `top/left`, cząsteczki mają sufit, poświaty są tańsze — ten sam wygląd mrocznego laboratorium, mniej klatkowania
- **Bezpieczeństwo rankingu:** nieudane pobranie nie może już skasować rankingu, wpisy są sanityzowane i łączone, a panel pokazuje błąd połączenia zamiast pustej listy
- **Poprawione Daily:** dokładnie jedna próba dziennie, podpowiedź nie zmienia seedowanej planszy, a dzień liczy się w Twojej strefie czasowej
- **Balans:** cele punktowe ścian trudności (poziomy 13, 15, 17, 19, 20, 27–30) obniżone do uczciwego tempa, rozdział 2 wygładzony; bossowie nadal najtrudniejsi w rozdziałach
- **Pomoc, klawiatura i dostępność:** instrukcja „Jak grać” w grze (PL/EN), czytelny banner celu poziomu, zmiana nicka, dialogi z Esc i pułapką focusa, pełna gra z klawiatury (strzałki + Enter), komunikaty dla czytników ekranu, lepsze kontrasty i odświeżone menu główne z akcentami per tryb
- **Małe ekrany i tłumaczenia:** HUD zawija się zamiast przepełniać, Daily pokazuje prawdziwy cel, plansza rośnie bez paska boosterów, język startuje z przeglądarki (PL/EN), a pozostałe teksty są przetłumaczone
- **Pod maską:** scheduler muzyki z wyprzedzeniem (równiejsze tempo), konfetti respektuje `prefers-reduced-motion`, uszkodzony zapis nie wywraca kampanii, gruby lód dostaje pełne obrażenia od bomby, odświeżone ikony/manifest PWA

### v1.9.0 — Nowe dźwięki i muzyka w tle
- **Bogatsze efekty syntezatora, nadal bez zewnętrznych plików:** warstwowe dopasowania i combo rosnące z mnożnikiem, głębokie wybuchy bomby i krzyża, trzeszcząca błyskawica, pękający i rozbijany lód, trafienia, alarm i zniszczenie rdzenia wirusa, szerzenie się wirusa, boostery, młotek, +5 ruchów, konwersja ruchów na bomby, tasowanie, gwiazdki oraz jingle wygranej i przegranej. Kompresor i odrobina pogłosu pilnują, żeby nakładające się kaskady nie zamieniły się w kakofonię
- **Muzyka w tle w trzech nastrojach:** progresja 16 taktów (Am–F–C–G …) gra spokojnie podczas rozgrywki, przyspiesza z napięciem, gdy zostaje Ci 5 ruchów lub mniej (i uspokaja się po boosterze +5), a podczas konwersji ruchów i detonacji końcowej przełącza się na szybki finał. Zatrzymuje się na ekranie końca gry i po powrocie do menu
- **Osobny przełącznik Muzyka** w ustawieniach obok Dźwięków (domyślnie włączona, także dla obecnych graczy); wyłączenie zatrzymuje pętlę od razu

### v1.8.0 — Grafiki SVG i cząsteczki
- **Owoce rysowane jako SVG:** jabłka, klejnoty, winogrona, cytryny i wiśnie to teraz ikony wektorowe rysowane kodem (gradienty i połysk, styl mrocznego laboratorium) zamiast emoji — wyglądają tak samo na każdym systemie i są ostre przy każdej wielkości planszy. Bomba i krzyż to odznaki w rogu kafelka, więc kolor owocu pod spodem nadal widać; błyskawica zastępuje owoc. Lód to półprzezroczysta warstwa z pęknięciami nad owocem, gruby lód ma grubszą ramkę i więcej pęknięć, a rdzeń wirusa to zielony wirus z kolcami i licznikiem
- **Cząsteczki i efekty:** zniszczony owoc rozpryskuje się cząsteczkami w swoim kolorze, bomba i krzyż wybuchają z falą uderzeniową i subtelnym trzęsieniem planszy, błyskawica błyska, lód pęka na odłamki, rdzeń pulsuje i wybucha po zniszczeniu, a combo rozchodzi się pierścieniem od środka. Wszystkie efekty to czysty kod (bez zewnętrznych assetów), szanują `prefers-reduced-motion` i przyspieszają razem z przyciskiem „Przyspiesz”, nie wpływając na logikę gry
- Dźwięki bez zmian — osobna dyskusja

### v1.7.1
- **Detonacja na koniec poziomu w Fabule:** gdy spełnisz cel poziomu z zapasem ruchów, pozostałe bomby/power-upy na planszy najpierw detonują (jeden po drugim, z kaskadami), a dopiero potem pokazuje się ekran wygranej — ich punkty wliczają się do wyniku, gwiazdek i rekordu poziomu. Wcześniej wystrzeliwały tylko po wyczerpaniu ruchów. Arcade/Daily bez zmian, a tasowanie przy braku ruchów nie przerywa już końcowej detonacji
- **Pozostałe ruchy zamieniają się w bomby:** w Fabule niewykorzystane ruchy nie przepadają — po spełnieniu celu odliczają się w HUD i każdy zamienia losowy owoc w bombę (maks. 12; każdy kolejny ruch to +100 pkt), a potem wszystko detonuje. Gwiazdki i rekord zapasu ruchów nadal liczą się od ruchów, które Ci zostały

### v1.7.0 — Mroczne laboratorium
- **Nowy wygląd:** jeden ciemny styl „mrocznego laboratorium” wszędzie — ciemna plansza z subtelną szachownicą, zaokrąglone kafelki z neonową obwódką, świecące zaznaczenie, spójne przyciski/modale/HUD i zaokrąglona czcionka systemowa. Ustawienie koloru kafelków (jasny/szary) zniknęło
- **Jeden responsywny rozmiar planszy:** ustawienie Normal/Large/Huge zniknęło. Plansza sama dopasowuje się do ekranu (szerokość *i* wysokość), więc pasek statystyk, boostery i przyciski zawsze mieszczą się bez przewijania — na telefonie, w landscape (HUD ląduje obok planszy) i na komputerze
- **Owoce skalują się z kafelkami:** klejnoty, rdzeń wirusa, jego licznik, oznaczenia power-upów i unoszące się punkty rosną razem z planszą zamiast mieć stały rozmiar, więc na dużym ekranie są duże i czytelne
- Widoczny focus klawiatury i wsparcie `prefers-reduced-motion`; stare ustawienia motywu/zoomu są ignorowane, postęp/boostery/osiągnięcia bez zmian

### v1.6.0
- Dodano **boostery** — 🔨 Młotek (niszczy jeden kafelek albo zadaje lodowi/rdzeniowi 1 obrażenie), 🔄 Zamiana (wymienia dowolne dwa owoce, nawet bez dopasowania) i ⏩ +5 ruchów; żaden nie zużywa ruchu, nie odlicza rdzenia ani nie rozprzestrzenia wirusa, a każdy działa **raz na grę**
- Boostery **zdobywa się w grze**, nigdy nie kupuje: pakiet startowy po jednym (też dla obecnych graczy), kamienie milowe co 10 ⭐ (liczone wstecznie), jeden za ukończenie Wyzwania Dnia i kilka z osiągnięć
- Boostery działają tylko w **Fabule i Arcade** — Daily zostaje bez boosterów, żeby ranking był uczciwy, a Relaks ich nie potrzebuje
- Dodano **10 osiągnięć** w panelu statystyk (pierwszy zniszczony rdzeń, 100/500 rozbitych lodów, combo ×5, 30/90 gwiazdek, ukończony rozdział 3, serie Daily…), z powiadomieniem przy odblokowaniu; te już spełnione odblokowują się same przy pierwszym uruchomieniu
- Dodano licznik **serii Daily** i przycisk **Udostępnij wynik** po Wyzwaniu Dnia (systemowe udostępnianie na telefonie, schowek na komputerze)

### v1.5.0
- **Rozdział 3** — 10 nowych poziomów Fabuły (21–30), 3 rozdziały na mapie poziomów, suma gwiazdek ⭐ /90; ukończenie poziomu 20 odblokowuje 21, także graczom, którzy przeszli dawny finał w v1.4
- Dodano **gruby lód (2 HP)** — ciemniejszy, z grubszą ramką; pierwsze trafienie go pęka (+25), drugie niszczy (+50), a jeden wybuch power-upa niszczy go od razu
- Dodano **rdzeń wirusa** — pulsujący kafelek z widocznym licznikiem, który co kilka ruchów zaraża losowego sąsiada lodem (z ostrzeżeniem przy liczniku 1); ma 2 HP, a na poziomach z rdzeniem zwykły lód nie rozprzestrzenia się już sam
- Poziomy z rdzeniem wygrywa się, niszcząc rdzeń/rdzenie i osiągając cel punktowy — pozostały lód nie musi zniknąć; poziom 30 to boss z **dwoma rdzeniami** o przesuniętych licznikach
- Nowe przeszkody tylko w rozdziale 3 Fabuły — Arcade, Daily, Relaks i poziomy 1–20 działają dokładnie jak wcześniej

### v1.4.0
- Dodano **mapę poziomów** — kafelek Fabuły otwiera mapę 20 poziomów (2 rozdziały, bossowie oznaczeni 🔥), z przyciskiem Kontynuuj i blokadą poziomów jeszcze nieodblokowanych
- Dodano **gwiazdki 1–3** za ukończenie poziomu: ★ za ukończenie, ★★ za co najmniej 25% ruchów w zapasie lub 150% celu punktowego, ★★★ za 40% zapasu (lub 25% zapasu i 150% celu)
- Dodano **rekord każdego poziomu** (najlepszy wynik i gwiazdki) — powtarzanie poziomu może tylko poprawić rekord, nigdy go nie cofa
- Suma gwiazdek (⭐ /60) widoczna w menu i na mapie; gwiazdki i rekord pokazywane też na ekranie ukończenia poziomu, z przyciskami Zagraj Ponownie i Mapa
- Gracze sprzed v1.4: wcześniej ukończone poziomy oznaczane są automatycznie jako ukończone z 1 gwiazdką
- Reset kampanii kasuje też gwiazdki i rekordy poziomów (rekord poziomu nadal zostaje)

### v1.3.0
- Dodano **sterowanie przesuwaniem** — przeciągnij owoc w stronę sąsiada, aby zamienić je miejscami. Działa myszką, palcem i rysikiem, obok dotychczasowego klikania
- Dodano przycisk **⏩ Przyspiesz** podczas końcowej detonacji Power-Upów — skraca same animacje, wynik pozostaje bez zmian
- Dodano przycisk **resetu kampanii** na kafelku trybu Fabularnego (rekord zostaje zachowany)
- **Postęp kampanii jest teraz zapisywany** — powrót do menu ani zamknięcie strony nie cofa już do poziomu 1
- Naprawiono okno końcowe pozostające otwarte po kliknięciu **Zagraj Ponownie**, przez co nowa plansza była zasłonięta
- Naprawiono **aktualizacje nie docierające do graczy**: service worker zapisywał pliki pod stałą nazwą i w nieskończoność podawał starą wersję. Teraz wersjonowany i pobierający najpierw z sieci, więc odświeżenie zawsze pokazuje aktualną grę (offline nadal działa)
- Nicki graczy są teraz **zabezpieczane przed wyświetleniem** — spreparowany nick mógł wcześniej uruchomić kod w przeglądarkach innych graczy
- Zastąpiono **klucz główny** JSONBin kluczem o ograniczonych uprawnieniach, dzięki czemu rankingu nie da się już usunąć z poziomu kodu strony
- Uzupełniono **polską lokalizację** — ranking, Wyzwanie Dnia, panel statystyk i nagłówki tabel były częściowo po angielsku

### v1.2.0
- Dodano tryb **Wyzwanie Dnia** — unikalna plansza każdego dnia, wspólny ranking
- Rozszerzono **Tryb Fabularny** z 10 do **20 poziomów**
- Dodano **Globalny Ranking** z filtrami Arcade i Wyzwanie Dnia
- Dodano panel **Statystyk Gracza** (rozgrywki, rekordy, średni wynik, ulubiony tryb)
- Dodano **animację konfetti** przy nowych rekordach i ukończeniu poziomu
- Dodano **wsparcie PWA** — instalacja jako aplikacja, tryb offline
- Dodano **licznik poziomu** (np. Poziom 4/20) w HUD trybu Story
- Poprawiono pełną lokalizację polską dla wszystkich nowych przycisków

### v1.1.0
- Dodano system **nicku gracza** dla rankingu
- Naprawiono błąd `STARTING_MOVES` w trybie Arcade
- Naprawiono okno game-over nie zamykające się po "Zagraj Ponownie"

### v1.0.0
- Pierwsze wydanie

## 🔒 Prywatność

Postęp, ustawienia, statystyki i nick są zapisywane lokalnie w Twojej przeglądarce (`localStorage`). Z urządzenia wychodzą tylko wyniki rankingu: po ukończeniu gry Arcade lub Daily Twój **nick, wynik, tryb i data** są wysyłane do bina JSONBin, żeby inni gracze widzieli ranking. Bez kont, śledzenia i reklam.

## 📜 Licencja i Autor

Stworzone przez **AnonBOTpl**. Udostępnione na licencji [MIT](LICENSE) — zachęcam do modyfikowania i uczenia się z kodu!
