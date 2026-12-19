// daily.js — Daily Challenge & Player Stats

// ── DAILY CHALLENGE ────────────────────────────────────────────────
// Data sesji Daily liczona w strefie LOKALNEJ gracza (v2.0 etap 1), nie UTC:
// plansza zmienia sie o polnocy czasu gracza. Sesja pamieta date startu,
// wiec gra rozpoczeto przed polnoca i ukonczona po niej liczy sie do dnia
// startu (wynik, seria, ranking).
function getDailyDateKey(date) {
    const d = date || new Date();
    const pad = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

let dailySessionDate = null; // data biezacej sesji Daily (ustawiana przy starcie)

function getDailySeed(dateKey) {
    const key = dateKey || dailySessionDate || getDailyDateKey();
    let hash = 0;
    for (let i = 0; i < key.length; i++) {
        hash = ((hash << 5) - hash) + key.charCodeAt(i);
        hash |= 0;
    }
    return Math.abs(hash);
}

// Simple seeded RNG (zwraca [0,1) — nigdy dokladnie 1.0)
function seededRandom(seed) {
    let s = seed;
    return function() {
        s = (s * 1664525 + 1013904223) & 0xffffffff;
        return (s >>> 0) / 0x100000000;
    };
}

let dailyRng = null;

function initDailyRng(dateKey) {
    dailySessionDate = dateKey || getDailyDateKey();
    dailyRng = seededRandom(getDailySeed(dailySessionDate));
}

function getDailyRandom() {
    if (!dailyRng) initDailyRng();
    return dailyRng();
}

// Jedna proba dziennie egzekwowana przy STARCIE (v2.0 etap 1): rozpoczecie
// Daily zapisuje probe, wiec restart / Play Again / wyjscie do menu i ponowny
// start tego samego dnia nie omijaja limitu. Ukonczenie zapisuje wynik.
function hasDailyAttemptToday() {
    try {
        return localStorage.getItem('gemvirus_daily_attempt_date') === getDailyDateKey()
            || hasDailyBeenPlayed();
    } catch (e) { return hasDailyBeenPlayed(); }
}

function beginDailyAttempt() {
    dailySessionDate = getDailyDateKey();
    try { localStorage.setItem('gemvirus_daily_attempt_date', dailySessionDate); }
    catch (e) { /* tryb prywatny */ }
    initDailyRng(dailySessionDate);
    return dailySessionDate;
}

function hasDailyBeenPlayed() {
    try {
        return localStorage.getItem('gemvirus_daily_date') === getDailyDateKey();
    } catch (e) { return false; }
}

function markDailyPlayed(score) {
    const key = dailySessionDate || getDailyDateKey();
    const value = Math.max(0, Math.floor(Number(score) || 0));
    try {
        localStorage.setItem('gemvirus_daily_date', key);
        localStorage.setItem('gemvirus_daily_score', value);
        localStorage.setItem('gemvirus_daily_attempt_date', key);
    } catch (e) { /* tryb prywatny */ }
}

function getDailyScore() {
    // Wynik dzisiejszego Daily albo wynik sesji zakonczonej po polnocy.
    try {
        const storedDate = localStorage.getItem('gemvirus_daily_date');
        if (storedDate === getDailyDateKey() || storedDate === dailySessionDate) {
            const n = Number(localStorage.getItem('gemvirus_daily_score'));
            return Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0;
        }
    } catch (e) { /* nizej null */ }
    return null;
}

// ── PLAYER STATS ───────────────────────────────────────────────────
const STATS_KEYS = ['gamesPlayed', 'totalScore', 'bestArcade', 'bestDaily',
    'arcadeGames', 'storyGames', 'relaxGames', 'dailyGames', 'levelsCompleted'];

function normalizeStats(raw) {
    const stats = {};
    const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    STATS_KEYS.forEach(key => {
        const n = Number(src[key]);
        stats[key] = Number.isFinite(n) ? Math.min(100000000, Math.max(0, Math.floor(n))) : 0;
    });
    return stats;
}

function getStats() {
    try {
        return normalizeStats(JSON.parse(localStorage.getItem('gemvirus_stats')));
    } catch (e) {
        return normalizeStats(null);
    }
}

function saveStats(stats) {
    try { localStorage.setItem('gemvirus_stats', JSON.stringify(normalizeStats(stats))); }
    catch (e) { /* tryb prywatny */ }
}

function recordGameStat(mode, score, levelCompleted = false) {
    const stats = getStats();
    stats.gamesPlayed++;
    stats.totalScore += Math.max(0, Math.floor(Number(score) || 0));
    if (mode === 'arcade') { stats.arcadeGames++; if (score > stats.bestArcade) stats.bestArcade = score; }
    else if (mode === 'story') { stats.storyGames++; if (levelCompleted) stats.levelsCompleted++; }
    else if (mode === 'relax') { stats.relaxGames++; }
    else if (mode === 'daily') { stats.dailyGames++; if (score > stats.bestDaily) stats.bestDaily = score; }
    saveStats(stats);
}

function getFavoriteMode(stats) {
    const modes = { arcade: stats.arcadeGames, story: stats.storyGames, relax: stats.relaxGames, daily: stats.dailyGames };
    return Object.entries(modes).sort((a,b) => b[1]-a[1])[0][0];
}

function showStatsModal() {
    const stats = getStats();
    const avg = stats.gamesPlayed > 0 ? Math.round(stats.totalScore / stats.gamesPlayed) : 0;
    const fav = getFavoriteMode(stats);
    const favLabel = t('fav_' + fav);

    if (typeof openModal === 'function') openModal('stats-modal');
    else document.getElementById('stats-modal').classList.remove('hidden');
    document.getElementById('stats-content').innerHTML = `
        <div class="stats-grid">
            <div class="stat-card"><div class="stat-val">${stats.gamesPlayed}</div><div class="stat-lbl">${t('stat_games')}</div></div>
            <div class="stat-card"><div class="stat-val">${stats.bestArcade.toLocaleString()}</div><div class="stat-lbl">${t('stat_best_arcade')}</div></div>
            <div class="stat-card"><div class="stat-val">${avg.toLocaleString()}</div><div class="stat-lbl">${t('stat_avg')}</div></div>
            <div class="stat-card"><div class="stat-val">${stats.bestDaily.toLocaleString()}</div><div class="stat-lbl">${t('stat_best_daily')}</div></div>
            <div class="stat-card"><div class="stat-val">${stats.levelsCompleted}</div><div class="stat-lbl">${t('stat_levels')}</div></div>
            <div class="stat-card"><div class="stat-val">${favLabel}</div><div class="stat-lbl">${t('stat_fav')}</div></div>
        </div>
    ` + (typeof renderAchievementsHTML === 'function' ? renderAchievementsHTML() : '');
}

function closeStatsModal() {
    if (typeof closeModal === 'function') closeModal('stats-modal');
    else document.getElementById('stats-modal').classList.add('hidden');
}
