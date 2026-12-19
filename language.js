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
        tile_theme: "Tile Theme:",
        theme_white: "White",
        theme_gray: "Gray",
        board_zoom: "Board Zoom:",
        sound_fx: "Sound Effects:",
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
        booster_hammer_desc: "Destroy one tile or hit ice/Core for 1 damage. No move used.",
        booster_swap: "Swap",
        booster_swap_desc: "Swap any two fruits, even without a match. No move used.",
        booster_moves: "+5 Moves",
        booster_moves_desc: "Add 5 moves right away.",
        booster_gained: "Booster earned",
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
        ach_daily_streak7_desc: "Play Daily 7 days in a row"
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
        tile_theme: "Kolor Kafelków:",
        theme_white: "Biały",
        theme_gray: "Szary",
        board_zoom: "Powiększenie:",
        sound_fx: "Dźwięki:",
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
        booster_hammer_desc: "Niszczy jeden kafelek albo zadaje lodowi/rdzeniowi 1 obrażenie. Bez zużycia ruchu.",
        booster_swap: "Zamiana",
        booster_swap_desc: "Zamienia dowolne dwa owoce, nawet bez dopasowania. Bez zużycia ruchu.",
        booster_moves: "+5 ruchów",
        booster_moves_desc: "Dokłada 5 ruchów od razu.",
        booster_gained: "Zdobyto booster",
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
        ach_daily_streak7_desc: "Zagraj Daily 7 dni z rzędu"
    }
};

// Funkcja zwracająca przetłumaczony tekst
function t(key) {
    if(!settings || !settings.lang) return TRANSLATIONS['en'][key] || key;
    return TRANSLATIONS[settings.lang][key] || key;
}

// Aktualizuje wszystkie elementy z atrybutem data-i18n
function updateTranslations() {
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
}