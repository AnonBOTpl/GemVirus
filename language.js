// language.js
// Słownik tłumaczeń dla gry

const TRANSLATIONS = {
    en: {
        title_main: "GEM",
        title_sub: "VIRUS",
        select_mode: "Select Game Mode",
        story_mode: "📖 Story Mode",
        arcade_mode: "⏱️ Arcade Mode",
        relax_mode: "☕ Relax Mode",
        arcade_desc: "30 Moves - High Score",
        relax_desc: "Endless - No pressure",
        settings_btn: "⚙️ Settings",
        
        settings_title: "Settings",
        sound_fx: "Sound Effects:",
        music_fx: "Music:",
        sound_on: "ON",
        sound_off: "OFF",
        language: "Language:",
        close_btn: "Close",
        
        menu_btn: "⬅ Menu",
        restart_btn: "Restart",
        
        score: "Score:",
        best: "Best:",
        combo: "Combo:",
        moves: "Moves:",
        goal: "Goal:",
        
        out_of_moves: "Out of Moves!",
        level_complete: "Level Complete!",
        level_failed: "Level Failed",
        final_score: "Your Final Score:",
        new_record: "New Record! 🎉",
        awesome_job: "Awesome job!",
        you_beat: "YOU BEAT THE GAME!",
        ran_out: "You ran out of moves.",
        
        play_again: "Play Again",
        next_level: "Next Level ➡",
        main_menu: "Main Menu",
        
        virus_text: "VIRUS!",
        lvl_text: "Level",
        shuffling: "NO MOVES! SHUFFLING...",
        max_level: "Record: Level",
        leaderboard_btn: "🏆 Leaderboard",
        stats_btn: "📊 My Stats",
        daily_btn: "📅 Daily Challenge",
        daily_play: "Play today's challenge!",
        level_progress: "Level",
        reset_campaign: "↺ Reset",
        skip_endgame: "⏩ Speed up",
        loading: "⏳ Loading...",
        no_scores: "No scores yet!",
        no_scores_daily: "No scores yet today. Be the first!",
        leaderboard_error: "⚠️ Could not load scores. Check your connection and try again.",
        daily_done: "✅ Done! Your score:",
        stat_games: "Games Played",
        stat_best_arcade: "Best Arcade",
        stat_avg: "Avg Score",
        stat_best_daily: "Best Daily",
        stat_levels: "Lvls Completed",
        stat_fav: "Fav Mode",
        th_rank: "#",
        th_nick: "Nick",
        th_score: "Score",
        th_date: "Date",
        enter_nick: "👤 Enter Your Nick",
        confirm_yes: "Yes",
        confirm_quit: "Are you sure? The current game will be lost.",
        confirm_reset: "Reset campaign progress, stars and level records, and start from level 1?\n\nYour record level stays untouched.",
        level_map: "🗺️ Level Map",
        map_btn: "🗺️ Map",
        continue_level: "▶ Continue: Level",
        chapter: "Chapter",
        level_locked: "Locked",
        level_best: "Best",
        stars_legend: "★ finish · ★★ 25% moves left or 150% of goal · ★★★ 40% moves left (or 25% + 150%)",
        core_warning: "The Core is about to infect!",
        core_destroyed: "CORE DESTROYED!",
        boosters_label: "Boosters",
        booster_hammer: "Hammer",
        booster_hammer_desc: "Destroy one tile or hit ice/Core for 1 damage. Once per round, no move used.",
        booster_swap: "Swap",
        booster_swap_desc: "Swap any two fruits, even without a match. Once per round, no move used.",
        booster_moves: "+5 Moves",
        booster_moves_desc: "Add 5 moves right away. Once per round.",
        achievements_title: "🏅 Achievements",
        achievement_unlocked: "Achievement unlocked",
        daily_streak: "Daily streak",
        share_daily: "📤 Share result",
        share_copied: "Copied!",
        daily_complete: "📅 Daily Complete!",
        daily_complete_sub: "Daily challenge finished!",
        ach_first_core_name: "Core Breaker",
        ach_first_core_desc: "Destroy your first Virus Core",
        ach_ice100_name: "Ice Breaker",
        ach_ice100_desc: "Break 100 ice blocks in total",
        ach_ice500_name: "Deep Freeze",
        ach_ice500_desc: "Break 500 ice blocks in total",
        ach_combo5_name: "Combo Master",
        ach_combo5_desc: "Reach a x5 combo",
        ach_stars30_name: "Star Collector",
        ach_stars30_desc: "Collect 30 stars",
        ach_stars90_name: "Perfect Campaign",
        ach_stars90_desc: "Collect all 90 stars",
        ach_chapter3_name: "Virus Slayer",
        ach_chapter3_desc: "Finish Chapter 3 (level 30)",
        ach_daily_first_name: "Daily Debut",
        ach_daily_first_desc: "Finish your first Daily Challenge",
        ach_daily_streak3_name: "On a Roll",
        ach_daily_streak3_desc: "Play Daily 3 days in a row",
        ach_daily_streak7_name: "Weekly Ritual",
        ach_daily_streak7_desc: "Play Daily 7 days in a row",
        help_btn: "❓ How to Play",
        install_game: "📲 Install game",
        install_ios_title: "📲 Install game",
        install_ios_text: "Tap Share ⬆️, then \u201cAdd to Home Screen\u201d. GemVirus will open like an app, also offline.",
        help_title: "❓ How to Play",
        nick_hint: "Used for the leaderboard. Max 20 characters.",
        nick_placeholder: "Your nick...",
        nick_confirm: "✅ Confirm",
        nick_cancel: "Cancel",
        change_nick: "👤 Change nick",
        leaderboard_title: "🏆 Arcade Leaderboard",
        stats_title: "📊 My Stats",
        created_by: "Created by",
        github_repo: "GitHub Repository",
        settings_gear: "Settings",
        board_label: "Game board. Arrow keys move the cursor, Enter selects or swaps.",
        level_goal: "Goal",
        announce_score: "Score",
        announce_moves: "Moves left",
        fav_arcade: "⏱️ Arcade",
        fav_story: "📖 Story",
        fav_relax: "☕ Relax",
        fav_daily: "📅 Daily",
    },
    pl: {
        title_main: "GEM",
        title_sub: "WIRUS",
        select_mode: "Wybierz Tryb Gry",
        story_mode: "📖 Fabuła",
        arcade_mode: "⏱️ Na Punkty",
        relax_mode: "☕ Relaks",
        arcade_desc: "30 Ruchów - Rekord",
        relax_desc: "Nieskończoność - Bez stresu",
        settings_btn: "⚙️ Ustawienia",
        
        settings_title: "Ustawienia",
        sound_fx: "Dźwięki:",
        music_fx: "Muzyka:",
        sound_on: "WŁ",
        sound_off: "WYŁ",
        language: "Język:",
        close_btn: "Zamknij",
        
        menu_btn: "⬅ Menu",
        restart_btn: "Od Nowa",
        
        score: "Wynik:",
        best: "Rekord:",
        combo: "Mnożnik:",
        moves: "Ruchy:",
        goal: "Cel:",
        
        out_of_moves: "Koniec Ruchów!",
        level_complete: "Poziom Ukończony!",
        level_failed: "Poziom Przegrany",
        final_score: "Twój Wynik:",
        new_record: "Nowy Rekord! 🎉",
        awesome_job: "Świetna robota!",
        you_beat: "PRZESZEDŁEŚ GRĘ!",
        ran_out: "Skończyły Ci się ruchy.",
        
        play_again: "Zagraj Ponownie",
        next_level: "Następny Poziom ➡",
        main_menu: "Menu Główne",
        
        virus_text: "WIRUS!",
        lvl_text: "Poziom",
        shuffling: "BRAK RUCHÓW! TASOWANIE...",
        max_level: "Rekord: Poziom",
        leaderboard_btn: "🏆 Ranking",
        stats_btn: "📊 Moje Statystyki",
        daily_btn: "📅 Wyzwanie Dnia",
        daily_play: "Zagraj dzisiejsze wyzwanie!",
        level_progress: "Poziom",
        reset_campaign: "↺ Reset",
        skip_endgame: "⏩ Przyspiesz",
        loading: "⏳ Ładowanie...",
        no_scores: "Brak wyników!",
        no_scores_daily: "Brak wyników na dziś. Bądź pierwszy!",
        leaderboard_error: "⚠️ Nie udało się pobrać wyników. Sprawdź połączenie i spróbuj ponownie.",
        daily_done: "✅ Ukończone! Twój wynik:",
        stat_games: "Rozegrane Gry",
        stat_best_arcade: "Rekord Arcade",
        stat_avg: "Średni Wynik",
        stat_best_daily: "Rekord Dnia",
        stat_levels: "Ukończone Poziomy",
        stat_fav: "Ulubiony Tryb",
        th_rank: "#",
        th_nick: "Nick",
        th_score: "Wynik",
        th_date: "Data",
        enter_nick: "👤 Podaj Swój Nick",
        confirm_yes: "Tak",
        confirm_quit: "Jesteś pewien? Bieżąca gra zostanie utracona.",
        confirm_reset: "Zresetować postęp kampanii, gwiazdki i rekordy poziomów i zacząć od poziomu 1?\n\nTwój rekord poziomu pozostanie nienaruszony.",
        level_map: "🗺️ Mapa Poziomów",
        map_btn: "🗺️ Mapa",
        continue_level: "▶ Kontynuuj: Poziom",
        chapter: "Rozdział",
        level_locked: "Zablokowany",
        level_best: "Rekord",
        stars_legend: "★ ukończenie · ★★ 25% ruchów w zapasie lub 150% celu · ★★★ 40% zapasu (lub 25% + 150%)",
        core_warning: "Rdzeń zaraz zaraża!",
        core_destroyed: "RDZEŃ ZNISZCZONY!",
        boosters_label: "Boostery",
        booster_hammer: "Młotek",
        booster_hammer_desc: "Niszczy jeden kafelek albo zadaje lodowi/rdzeniowi 1 obrażenie. Raz na rundę, bez zużycia ruchu.",
        booster_swap: "Zamiana",
        booster_swap_desc: "Zamienia dowolne dwa owoce, nawet bez dopasowania. Raz na rundę, bez zużycia ruchu.",
        booster_moves: "+5 ruchów",
        booster_moves_desc: "Dokłada 5 ruchów od razu. Raz na rundę.",
        achievements_title: "🏅 Osiągnięcia",
        achievement_unlocked: "Odblokowano osiągnięcie",
        daily_streak: "Seria Daily",
        share_daily: "📤 Udostępnij wynik",
        share_copied: "Skopiowano!",
        daily_complete: "📅 Daily ukończone!",
        daily_complete_sub: "Wyzwanie dnia zakończone!",
        ach_first_core_name: "Pogromca rdzeni",
        ach_first_core_desc: "Zniszcz pierwszy rdzeń wirusa",
        ach_ice100_name: "Łamacz lodów",
        ach_ice100_desc: "Rozbij łącznie 100 lodów",
        ach_ice500_name: "Głębokie mrożenie",
        ach_ice500_desc: "Rozbij łącznie 500 lodów",
        ach_combo5_name: "Mistrz combo",
        ach_combo5_desc: "Osiągnij combo ×5",
        ach_stars30_name: "Kolekcjoner gwiazdek",
        ach_stars30_desc: "Zbierz 30 gwiazdek",
        ach_stars90_name: "Perfekcyjna kampania",
        ach_stars90_desc: "Zbierz wszystkie 90 gwiazdek",
        ach_chapter3_name: "Pogromca wirusa",
        ach_chapter3_desc: "Ukończ rozdział 3 (poziom 30)",
        ach_daily_first_name: "Debiut Daily",
        ach_daily_first_desc: "Ukończ pierwsze Wyzwanie Dnia",
        ach_daily_streak3_name: "Dobra passa",
        ach_daily_streak3_desc: "Zagraj Daily 3 dni z rzędu",
        ach_daily_streak7_name: "Tygodniowy rytuał",
        ach_daily_streak7_desc: "Zagraj Daily 7 dni z rzędu",
        help_btn: "❓ Jak grać",
        install_game: "📲 Zainstaluj grę",
        install_ios_title: "📲 Zainstaluj grę",
        install_ios_text: "Dotknij Udostępnij ⬆️, a potem \u201eDodaj do ekranu początkowego\u201d. GemVirus otworzy się jak aplikacja, także offline.",
        help_title: "❓ Jak grać",
        nick_hint: "Używany w rankingu. Maks. 20 znaków.",
        nick_placeholder: "Twój nick...",
        nick_confirm: "✅ Potwierdź",
        nick_cancel: "Anuluj",
        change_nick: "👤 Zmień nick",
        leaderboard_title: "🏆 Ranking Arcade",
        stats_title: "📊 Moje Statystyki",
        created_by: "Autor:",
        github_repo: "Repozytorium GitHub",
        settings_gear: "Ustawienia",
        board_label: "Plansza gry. Strzałki przesuwają kursor, Enter wybiera lub zamienia.",
        level_goal: "Cel",
        announce_score: "Wynik",
        announce_moves: "Pozostałe ruchy",
        fav_arcade: "⏱️ Arcade",
        fav_story: "📖 Fabuła",
        fav_relax: "☕ Relaks",
        fav_daily: "📅 Daily",
    }
};

// Tresc pomocy w grze (v2.0 etap 2). Ikony to symbole SVG z index.html.
const HELP_CONTENT = {
    en: [
        { icon: 'icon-apple', title: 'Match 3 or more',
          body: 'Swap neighbouring fruits (click-click, swipe, or arrow keys + Enter) to line up at least 3 of a kind. Matches clear, fruits fall, and cascades build your combo multiplier.' },
        { icon: 'icon-bomb', title: 'Power-ups',
          body: 'Match 4 to create a Bomb (clears 3x3), an L/T shape for a Cross (whole row + column), and 5 in a line for Lightning (clears every fruit of one colour). Swap two power-ups together for an even bigger blast. Leftover power-ups detonate at the end of the level, and spare moves turn into bombs.' },
        { icon: 'icon-ice', title: 'Virus ice',
          body: 'The virus spreads ice over the board. Break ice by matching next to it or hitting it with a power-up. Thick ice (darker, thicker frame) takes 2 hits — a Bomb or Lightning breaks it at once.' },
        { icon: 'icon-core', title: 'Virus Core',
          body: 'In Chapter 3 the Core infects a neighbouring tile every few moves — the counter shows when. Hit it twice (matches next to it or power-ups) to destroy it. Destroy every Core and reach the score goal to finish the level.' },
        { icon: 'icon-bolt', title: 'Boosters',
          body: 'In Story and Arcade you get one of each booster every round: Hammer (destroy one tile or damage ice/Core), Swap (swap any two fruits) and +5 Moves. They do not use up a move.' },
        { icon: 'icon-gem', title: 'Modes and stars',
          body: 'Story: 30 levels in 3 chapters. Arcade: 30 moves, chase the high score. Daily: one seeded board per day, one attempt. Relax: endless, no pressure. Finish a level for 1 star, keep 25% of your moves (or 150% of the goal) for 2, and 40% of moves for 3.' }
    ],
    pl: [
        { icon: 'icon-apple', title: 'Dopasuj 3 lub więcej',
          body: 'Zamieniaj sąsiednie owoce (klik-klik, przesunięcie palcem albo strzałki + Enter), aby ustawić co najmniej 3 takie same w linii. Dopasowania znikają, owoce spadają, a kaskady podbijają mnożnik combo.' },
        { icon: 'icon-bomb', title: 'Power-upy',
          body: 'Dopasowanie 4 tworzy Bombę (niszczy 3x3), kształt L/T daje Krzyż (cały wiersz + kolumna), a 5 w linii to Błyskawica (niszczy wszystkie owoce jednego koloru). Zamiana dwóch power-upów ze sobą daje jeszcze większy wybuch. Pozostałe power-upy detonują na końcu poziomu, a zapasowe ruchy zamieniają się w bomby.' },
        { icon: 'icon-ice', title: 'Lód wirusa',
          body: 'Wirus zarasta planszę lodem. Rozbijaj lód dopasowaniami obok niego albo power-upami. Gruby lód (ciemniejszy, grubsza ramka) wymaga 2 trafień — Bomba lub Błyskawica niszczy go od razu.' },
        { icon: 'icon-core', title: 'Rdzeń wirusa',
          body: 'W rozdziale 3 Rdzeń co kilka ruchów zaraża sąsiednie pole — licznik pokazuje, kiedy. Traf go dwa razy (dopasowania obok albo power-upy), aby go zniszczyć. Zniszcz wszystkie rdzenie i osiągnij cel punktowy, aby ukończyć poziom.' },
        { icon: 'icon-bolt', title: 'Boostery',
          body: 'W Fabule i Arcade co rundę dostajesz po jednym boosterze: Młotek (niszczy kafelek albo zadaje obrażenie lodowi/rdzeniowi), Zamiana (dowolne dwa owoce) i +5 ruchów. Nie zużywają ruchu.' },
        { icon: 'icon-gem', title: 'Tryby i gwiazdki',
          body: 'Fabuła: 30 poziomów w 3 rozdziałach. Arcade: 30 ruchów i walka o rekord. Daily: jedna plansza dziennie, jedna próba. Relaks: bez końca i bez presji. Ukończenie poziomu to 1 gwiazdka, 25% ruchów w zapasie (albo 150% celu) to 2, a 40% zapasu to 3.' }
    ]
};

// Funkcja zwracająca przetłumaczony tekst
function t(key) {
    // Fallback: jezyk gracza -> angielski -> sam klucz (v2.0 etap 2).
    const lang = (typeof settings !== 'undefined' && settings && settings.lang) || 'en';
    const dict = TRANSLATIONS[lang] || TRANSLATIONS.en;
    if (dict[key] !== undefined) return dict[key];
    if (TRANSLATIONS.en[key] !== undefined) return TRANSLATIONS.en[key];
    return key;
}

// Aktualizuje wszystkie elementy z atrybutem data-i18n
function updateTranslations() {
    if (document.documentElement) {
        document.documentElement.lang =
            (typeof settings !== 'undefined' && settings.lang === 'pl') ? 'pl' : 'en';
    }
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (key === 'title') {
            el.innerHTML = t('title_main') + '<span>' + t('title_sub') + '</span>';
        } else {
            el.innerText = t(key);
        }
    });
    
    // Update dynamic text if in menu
    const lvlText = document.getElementById('level-progress-text');
    if (lvlText) {
        lvlText.innerText = `${t('lvl_text')} ${unlockedLevel}`;
    }

    // Statystyki i status Daily sa rysowane z JS, wiec po zmianie jezyka
    // trzeba je przerysowac - inaczej zostana w poprzednim jezyku.
    if (typeof updateDailyStatus === 'function') updateDailyStatus();
    if (typeof updateCampaignUI === 'function') updateCampaignUI();
    const mapModal = document.getElementById('level-map-modal');
    if (mapModal && !mapModal.classList.contains('hidden')
        && typeof renderLevelMap === 'function') {
        renderLevelMap();
    }
    const statsModal = document.getElementById('stats-modal');
    if (statsModal && !statsModal.classList.contains('hidden')
        && typeof showStatsModal === 'function') {
        showStatsModal();
    }
    if (typeof renderBoosterBar === 'function') renderBoosterBar();
    const nickInput = document.getElementById('nick-input');
    if (nickInput) nickInput.placeholder = t('nick_placeholder');
    const helpModal = document.getElementById('help-modal');
    if (helpModal && !helpModal.classList.contains('hidden')
        && typeof renderHelp === 'function') renderHelp();
    const boardEl = document.getElementById('game-board');
    if (boardEl && boardEl.setAttribute) boardEl.setAttribute('aria-label', t('board_label'));
}