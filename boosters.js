// boosters.js — boostery, osiągnięcia, seria Daily i udostępnianie
//
// v2.0 etap 1: bez ekwipunku. W Story i Arcade każda runda zaczyna z jednym
// młotkiem, jedną zamianą i jednym +5 ruchów; użycie zużywa booster tylko
// na tę rundę (ulga na trudne późniejsze poziomy). Osiągnięcia zostają jako
// odznaki bez nagród boosterowych. W Daily i Relax pasek jest niedostępny
// (ranking Daily ma być uczciwy).

const BOOSTER_TYPES = ['hammer', 'swap', 'moves'];
const BOOSTER_ICONS = { hammer: '🔨', swap: '🔄', moves: '⏩' };
const BOOSTER_STATE_KEY = 'gemvirus_boosters_v1';
const ACHIEVEMENT_STATE_KEY = 'gemvirus_achievements_v1';

let activeBooster = null;
let boosterSwapFirstTile = null;
let boostersUsedThisGame = { hammer: false, swap: false, moves: false };
let boosterMetaEnsuring = false;

// ── Stan trwały ─────────────────────────────────────────────────────

function defaultAchievementState() {
    return {
        unlocked: {},
        counters: { iceDestroyed: 0, coresDestroyed: 0, bestCombo: 0 },
        dailyStreak: { lastDate: null, streak: 0, bestStreak: 0 }
    };
}

function loadAchievementStateRaw() {
    try {
        const raw = localStorage.getItem(ACHIEVEMENT_STATE_KEY);
        const parsed = raw ? JSON.parse(raw) : null;
        return parsed && typeof parsed === 'object' ? parsed : null;
    } catch (e) { return null; }
}

function saveAchievementState(state) {
    try { localStorage.setItem(ACHIEVEMENT_STATE_KEY, JSON.stringify(state)); }
    catch (e) { /* jak wyżej */ }
}

function normalizeAchievementState(state) {
    const base = defaultAchievementState();
    if (!state.unlocked || typeof state.unlocked !== 'object') state.unlocked = {};
    if (!state.counters || typeof state.counters !== 'object') state.counters = base.counters;
    ['iceDestroyed', 'coresDestroyed', 'bestCombo'].forEach(key => {
        const n = parseInt(state.counters[key]);
        state.counters[key] = Number.isFinite(n) && n > 0 ? n : 0;
    });
    if (!state.dailyStreak || typeof state.dailyStreak !== 'object'
        || Array.isArray(state.dailyStreak)) {
        state.dailyStreak = base.dailyStreak;
    }
    ['streak', 'bestStreak'].forEach(key => {
        const n = Number(state.dailyStreak[key]);
        state.dailyStreak[key] = Number.isFinite(n)
            ? Math.min(10000, Math.max(0, Math.floor(n))) : 0;
    });
    if (typeof state.dailyStreak.lastDate !== 'string'
        || !/^\d{4}-\d{2}-\d{2}$/.test(state.dailyStreak.lastDate)) {
        state.dailyStreak.lastDate = null;
    }
    if (Array.isArray(state.unlocked)) state.unlocked = {};
    return state;
}

// Migracja v2.0: stary ekwipunek boosterów (gemvirus_boosters_v1) jest
// usuwany bez wpływu na postęp, gwiazdki i osiągnięcia. Osiągnięcia
// migrują jak dotychczas (seria Daily z v1.5), po cichu i dokładnie raz.
function ensureBoosterMeta() {
    if (boosterMetaEnsuring) return;
    boosterMetaEnsuring = true;
    try {
        try { localStorage.removeItem(BOOSTER_STATE_KEY); } catch (e) { /* prywatny */ }
        let achievements = loadAchievementStateRaw();
        const achievementsFresh = !achievements;
        if (achievementsFresh) {
            achievements = defaultAchievementState();
            if (typeof hasDailyBeenPlayed === 'function' && hasDailyBeenPlayed()) {
                achievements.dailyStreak = {
                    lastDate: getDailyDateKey(), streak: 1, bestStreak: 1
                };
            }
            saveAchievementState(achievements);
        } else {
            achievements = normalizeAchievementState(achievements);
            saveAchievementState(achievements);
        }
        if (achievementsFresh) checkAchievements({ silent: true });
    } finally {
        boosterMetaEnsuring = false;
    }
}

function getAchievementState() {
    ensureBoosterMeta();
    return normalizeAchievementState(loadAchievementStateRaw() || defaultAchievementState());
}

// ── Toasty ──────────────────────────────────────────────────────────

function showToast(message) {
    try {
        const container = document.getElementById('toast-container');
        if (!container || typeof document.createElement !== 'function') return;
        const el = document.createElement('div');
        el.className = 'toast';
        el.innerText = message;
        container.appendChild(el);
        setTimeout(() => { if (el.remove) el.remove(); }, 2800);
    } catch (e) { /* toast to tylko ozdoba */ }
}

function boosterName(type) {
    return t('booster_' + type);
}

// ── Osiągnięcia ─────────────────────────────────────────────────────

const ACHIEVEMENTS = [
    { id: 'first_core', icon: '🦠' },
    { id: 'ice100', icon: '🧊' },
    { id: 'ice500', icon: '❄️' },
    { id: 'combo5', icon: '🔥' },
    { id: 'stars30', icon: '⭐' },
    { id: 'stars90', icon: '🌟' },
    { id: 'chapter3', icon: '🏆' },
    { id: 'daily_first', icon: '📅' },
    { id: 'daily_streak3', icon: '📆' },
    { id: 'daily_streak7', icon: '🗓️' }
];

function achievementContext(state) {
    const progress = typeof getLevelProgress === 'function' ? getLevelProgress() : {};
    const stats = typeof getStats === 'function' ? getStats() : {};
    return {
        iceDestroyed: state.counters.iceDestroyed,
        coresDestroyed: state.counters.coresDestroyed,
        bestCombo: state.counters.bestCombo,
        totalStars: typeof getTotalStars === 'function' ? getTotalStars() : 0,
        chapter3Done: !!(progress[30] && progress[30].completed),
        dailyGames: stats.dailyGames || 0,
        dailyStreak: state.dailyStreak.streak || 0,
        bestDailyStreak: state.dailyStreak.bestStreak || 0
    };
}

function isAchievementMet(id, ctx) {
    switch (id) {
        case 'first_core': return ctx.coresDestroyed >= 1;
        case 'ice100': return ctx.iceDestroyed >= 100;
        case 'ice500': return ctx.iceDestroyed >= 500;
        case 'combo5': return ctx.bestCombo >= 5;
        case 'stars30': return ctx.totalStars >= 30;
        case 'stars90': return ctx.totalStars >= 90;
        case 'chapter3': return ctx.chapter3Done;
        case 'daily_first': return ctx.dailyGames >= 1 || ctx.dailyStreak >= 1;
        case 'daily_streak3': return ctx.bestDailyStreak >= 3;
        case 'daily_streak7': return ctx.bestDailyStreak >= 7;
        default: return false;
    }
}

// Odblokowuje spełnione osiągnięcia (każde raz) — od v2.0 tylko odznaki,
// bez nagród boosterowych.
function checkAchievements(options = {}) {
    const state = getAchievementState();
    const ctx = achievementContext(state);
    const newly = [];
    ACHIEVEMENTS.forEach(def => {
        if (state.unlocked[def.id]) return;
        if (!isAchievementMet(def.id, ctx)) return;
        state.unlocked[def.id] = getDailyDateKey();
        newly.push(def);
    });
    if (newly.length === 0) return newly;
    saveAchievementState(state);
    newly.forEach(def => {
        if (!options.silent) {
            showToast(`${def.icon} ${t('achievement_unlocked')}: ${t('ach_' + def.id + '_name')}`);
            playSound('match', 3);
        }
    });
    return newly;
}

function recordIceDestroyed(count = 1) {
    const state = getAchievementState();
    state.counters.iceDestroyed += count;
    saveAchievementState(state);
    checkAchievements();
}

function recordCoreDestroyed() {
    const state = getAchievementState();
    state.counters.coresDestroyed += 1;
    saveAchievementState(state);
    checkAchievements();
}

function recordCombo(multiplier) {
    if (!multiplier || multiplier < 2) return;
    const state = getAchievementState();
    if (multiplier <= state.counters.bestCombo) return;
    state.counters.bestCombo = multiplier;
    saveAchievementState(state);
    checkAchievements();
}

// ── Seria Daily ─────────────────────────────────────────────────────

function previousDateKey(dateKey) {
    const d = new Date(dateKey + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() - 1);
    return d.toISOString().slice(0, 10);
}

// Wołane przy ukończeniu Daily. Ten sam dzień nic nie zmienia, dzień po
// dniu wydłuża serię, przerwa dłuższa niż dzień resetuje do 1.
function recordDailyCompletion(dateKey) {
    const key = dateKey || getDailyDateKey();
    const state = getAchievementState();
    const streak = state.dailyStreak;
    if (streak.lastDate === key) return streak.streak;
    streak.streak = streak.lastDate === previousDateKey(key)
        ? (streak.streak || 0) + 1
        : 1;
    streak.lastDate = key;
    streak.bestStreak = Math.max(streak.bestStreak || 0, streak.streak);
    saveAchievementState(state);
    return streak.streak;
}

function getDailyStreak() {
    const state = getAchievementState();
    const streak = state.dailyStreak;
    if (!streak.lastDate) return 0;
    const today = getDailyDateKey();
    // Seria jest „żywa”, jeśli ostatnie Daily było dziś albo wczoraj.
    if (streak.lastDate === today || streak.lastDate === previousDateKey(today)) {
        return streak.streak || 0;
    }
    return 0;
}

// Jedno miejsce na konsekwencje ukończenia Daily: seria i osiągnięcia
// (bez nagrody boosterowej od v2.0). Zwraca długość serii po aktualizacji.
function onDailyCompleted(dateKey) {
    const key = dateKey || (typeof dailySessionDate !== 'undefined' && dailySessionDate)
        || getDailyDateKey();
    const streak = recordDailyCompletion(key);
    checkAchievements();
    return streak;
}

// ── Udostępnianie wyniku Daily ──────────────────────────────────────

function buildDailyShareText(dateKey, scoreValue, streak, lang) {
    const key = dateKey || getDailyDateKey();
    const value = typeof formatScore === 'function'
        ? formatScore(scoreValue)
        : Number(scoreValue || 0).toLocaleString();
    const useLang = lang || (typeof settings !== 'undefined' && settings ? settings.lang : 'en');
    if (useLang === 'pl') {
        return `GemVirus Daily ${key} 🦠 Wynik: ${value} • Seria: ${streak} dni 🔥 Zagraj: https://anonbotpl.github.io/GemVirus/`;
    }
    return `GemVirus Daily ${key} 🦠 Score: ${value} • Streak: ${streak} days 🔥 Play: https://anonbotpl.github.io/GemVirus/`;
}

async function shareDailyResult() {
    const scoreValue = typeof getDailyScore === 'function' ? getDailyScore() : null;
    if (scoreValue === null || scoreValue === undefined) return null;
    const shareDate = (typeof dailySessionDate !== 'undefined' && dailySessionDate)
        || getDailyDateKey();
    const text = buildDailyShareText(shareDate, scoreValue, getDailyStreak());
    try {
        if (typeof navigator !== 'undefined' && navigator.share) {
            await navigator.share({ text });
            return text;
        }
    } catch (e) {
        // Anulowanie systemowego udostępniania to nie błąd — nie kopiujemy
        // wtedy po cichu, gracz świadomie zrezygnował.
        if (e && e.name === 'AbortError') return text;
    }
    try {
        if (typeof navigator !== 'undefined' && navigator.clipboard
            && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
            showToast(t('share_copied'));
            return text;
        }
    } catch (e) { /* schowek niedostępny — pokażemy tekst w toaście */ }
    showToast(text);
    return text;
}

// ── Pasek boosterów i użycie w grze ─────────────────────────────────

function boostersAvailableInMode(mode) {
    return mode === 'story' || mode === 'arcade';
}

function resetBoostersForGame(mode) {
    activeBooster = null;
    boosterSwapFirstTile = null;
    boostersUsedThisGame = { hammer: false, swap: false, moves: false };
    renderBoosterBar();
}

function cancelActiveBooster() {
    activeBooster = null;
    boosterSwapFirstTile = null;
    if (typeof clearHighlights === 'function') clearHighlights();
    renderBoosterBar();
}

function renderBoosterBar() {
    const bar = typeof document !== 'undefined'
        ? document.getElementById('booster-bar') : null;
    if (!bar) return;
    const available = boostersAvailableInMode(gameMode);
    bar.classList.toggle('hidden', !available);
    // Bez paska boosterow plansza rosnie (CSS body.no-boosters).
    if (document.body && document.body.classList) {
        document.body.classList.toggle('no-boosters', !available);
    }
    if (!available) return;
    BOOSTER_TYPES.forEach(type => {
        const btn = document.getElementById('booster-' + type);
        if (!btn) return;
        const used = !!boostersUsedThisGame[type];
        const count = used ? 0 : 1; // jeden na rundę (v2.0), bez ekwipunku
        btn.innerHTML = `${BOOSTER_ICONS[type]}<span class="booster-count">${count}</span>`;
        btn.disabled = used || isGameOver;
        btn.classList.toggle('booster-active', activeBooster === type);
        btn.classList.toggle('booster-used', used);
        btn.title = `${boosterName(type)} — ${t('booster_' + type + '_desc')}`;
        if (btn.setAttribute) btn.setAttribute('aria-label', btn.title);
    });
    const label = document.getElementById('booster-label');
    if (label) label.innerText = t('boosters_label');
}

function canUseBooster(type) {
    if (!BOOSTER_TYPES.includes(type)) return false;
    if (!boostersAvailableInMode(gameMode)) return false;
    if (isGameOver || isProcessingSwap || endgameDetonationActive) return false;
    return !boostersUsedThisGame[type];
}

function consumeBooster(type) {
    if (!canUseBooster(type)) return false;
    boostersUsedThisGame[type] = true; // tylko ta runda, bez ekwipunku
    renderBoosterBar();
    return true;
}

function selectBooster(type) {
    initAudio();
    if (activeBooster === type) {
        cancelActiveBooster();
        playSound('click');
        return;
    }
    if (!canUseBooster(type)) {
        playSound('error');
        return;
    }
    if (type === 'moves') {
        useMovesBooster();
        return;
    }
    activeBooster = type;
    boosterSwapFirstTile = null;
    selectedTile = null;
    if (typeof clearHighlights === 'function') clearHighlights();
    playSound('booster');
    renderBoosterBar();
}

function useMovesBooster() {
    if (!canUseBooster('moves')) return false;
    if (!consumeBooster('moves')) return false;
    movesLeft += 5;
    activeBooster = null;
    updateScoreUI(1);
    createFloatingText(3, 3, '+5', 'booster-text');
    playSound('moves');
    if (typeof updateMusicMode === 'function') updateMusicMode();
    renderBoosterBar();
    return true;
}

// Po użyciu młotka na przeszkodzie plansza może mieć nowe dopasowanie
// (odsłonięty klejnot spod rdzenia) albo spełniony cel poziomu.
function settleAfterBooster() {
    const matches = findMatchGroups();
    if (matches.length > 0) {
        // Kaskada po boosterze nie rozprzestrzenia wirusa ani nie odlicza
        // rdzenia — booster nie jest ruchem gracza.
        iceBrokenThisTurn = 1;
        pendingCoreTick = false;
        processDestruction(matches, 1);
        return;
    }
    checkWinLossConditions();
    if (!isGameOver) checkDeadlockAndShuffle();
}

function useHammerBooster(r, c) {
    if (!canUseBooster('hammer')) return false;
    if (!consumeBooster('hammer')) return false;
    activeBooster = null;
    selectedTile = null;
    if (typeof clearHighlights === 'function') clearHighlights();
    isProcessingSwap = true;
    iceBrokenThisTurn = 1; // bez auto-spreadu po boosterze
    pendingCoreTick = false; // bez odliczania rdzenia
    playSound('hammer');
    if (isObstacleCell(r, c)) {
        damageObstacle(r, c, 1);
        updateScoreUI(1);
        renderBoosterBar();
        gameSetTimeout(() => settleAfterBooster(), animDelay(300));
    } else {
        // Owoc (też power-up: wybuchnie jak przy normalnym zniszczeniu),
        // ale sąsiednie przeszkody nie dostają obrażeń — młotek trafia
        // dokładnie jeden kafelek.
        processDestruction(
            [{ color: 'hammer', coords: [{ r, c }], isHammerTrigger: true }], 1);
        renderBoosterBar();
    }
    return true;
}

function useSwapBooster(tile1, tile2) {
    if (!canUseBooster('swap')) return false;
    if (!consumeBooster('swap')) return false;
    activeBooster = null;
    boosterSwapFirstTile = null;
    selectedTile = null;
    if (typeof clearHighlights === 'function') clearHighlights();
    playSound('swap');
    // Darmowa zamiana: bez ruchu, bez odliczania rdzenia, bez auto-spreadu,
    // a bez dopasowania zamiana zostaje (nie cofa się jak zwykły ruch).
    executeSwapAnimation(tile1, tile2, { freeSwap: true });
    renderBoosterBar();
    return true;
}

// Zwraca true, jeśli kliknięcie obsłużył aktywny booster (wtedy normalna
// logika klikania nie powinna go już widzieć).
function handleBoosterTileClick(r, c) {
    if (!activeBooster) return false;
    if (isProcessingSwap || isGameOver) return true;

    if (activeBooster === 'hammer') {
        useHammerBooster(r, c);
        return true;
    }

    if (activeBooster === 'swap') {
        if (isObstacleCell(r, c) || board[r][c] === null) {
            playSound('error');
            const dom = domBoard[r] ? domBoard[r][c] : null;
            if (dom) {
                dom.classList.add('shake');
                gameSetTimeout(() => dom.classList.remove('shake'), 300);
            }
            return true; // wybór boostera zostaje aktywny
        }
        if (!boosterSwapFirstTile) {
            boosterSwapFirstTile = { row: r, col: c };
            selectedTile = boosterSwapFirstTile;
            if (typeof highlightSelectedTile === 'function') highlightSelectedTile();
            playSound('click');
            return true;
        }
        if (boosterSwapFirstTile.row === r && boosterSwapFirstTile.col === c) {
            boosterSwapFirstTile = null;
            selectedTile = null;
            if (typeof clearHighlights === 'function') clearHighlights();
            playSound('click');
            return true;
        }
        useSwapBooster(boosterSwapFirstTile, { row: r, col: c });
        return true;
    }
    return false;
}

// ── Render osiągnięć w oknie statystyk ──────────────────────────────

function renderAchievementsHTML() {
    const state = getAchievementState();
    const ctx = achievementContext(state);
    const cards = ACHIEVEMENTS.map(def => {
        const unlocked = !!state.unlocked[def.id];
        return `<div class="achievement-card${unlocked ? ' unlocked' : ' locked'}">`
            + `<div class="achievement-icon">${def.icon}</div>`
            + `<div class="achievement-name">${t('ach_' + def.id + '_name')}</div>`
            + `<div class="achievement-desc">${t('ach_' + def.id + '_desc')}</div>`
            + `</div>`;
    }).join('');
    const streak = getDailyStreak();
    return `<h3 class="achievements-title">${t('achievements_title')}</h3>`
        + `<p class="daily-streak-line">📅 ${t('daily_streak')}: ${streak}</p>`
        + `<div class="achievements-grid">${cards}</div>`;
}

// Inicjalizacja po załadowaniu strony: migracja po cichu, pasek w menu
// ukryty (gameMode = 'menu'), przycisk udostępniania wg stanu Daily.
if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('DOMContentLoaded', () => {
        ensureBoosterMeta();
        renderBoosterBar();
        if (typeof updateDailyStatus === 'function') updateDailyStatus();
    });
}
