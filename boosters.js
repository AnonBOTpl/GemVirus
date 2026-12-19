// boosters.js — boostery, osiągnięcia, seria Daily i udostępnianie (v1.6)
//
// Boostery są zaworem bezpieczeństwa po trudniejszym rozdziale 3, więc
// ekonomia jest celowo skromna: pakiet startowy, kamienie milowe gwiazdek,
// jedno Daily dziennie i kilka osiągnięć. Każdy booster działa raz na grę,
// a w Daily i Relax pasek jest niedostępny (ranking Daily ma być uczciwy).

const BOOSTER_TYPES = ['hammer', 'swap', 'moves'];
const BOOSTER_ICONS = { hammer: '🔨', swap: '🔄', moves: '⏩' };
const BOOSTER_STATE_KEY = 'gemvirus_boosters_v1';
const ACHIEVEMENT_STATE_KEY = 'gemvirus_achievements_v1';

let activeBooster = null;
let boosterSwapFirstTile = null;
let boostersUsedThisGame = { hammer: false, swap: false, moves: false };
let boosterMetaEnsuring = false;

// ── Stan trwały ─────────────────────────────────────────────────────

function defaultBoosterState() {
    return {
        inventory: { hammer: 1, swap: 1, moves: 1 },
        starterGranted: true,
        starMilestonesClaimed: [],
        dailyRewardDate: null,
        dailyRewardCount: 0
    };
}

function loadBoosterStateRaw() {
    try {
        const raw = localStorage.getItem(BOOSTER_STATE_KEY);
        const parsed = raw ? JSON.parse(raw) : null;
        return parsed && typeof parsed === 'object' ? parsed : null;
    } catch (e) { return null; }
}

function saveBoosterState(state) {
    try { localStorage.setItem(BOOSTER_STATE_KEY, JSON.stringify(state)); }
    catch (e) { /* tryb prywatny — gra działa dalej bez zapisu */ }
}

function normalizeBoosterState(state) {
    const base = defaultBoosterState();
    if (!state.inventory || typeof state.inventory !== 'object') state.inventory = base.inventory;
    BOOSTER_TYPES.forEach(type => {
        const n = parseInt(state.inventory[type]);
        state.inventory[type] = Number.isFinite(n) && n > 0 ? n : 0;
    });
    if (!Array.isArray(state.starMilestonesClaimed)) state.starMilestonesClaimed = [];
    if (typeof state.dailyRewardCount !== 'number') state.dailyRewardCount = 0;
    return state;
}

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
    if (!state.dailyStreak || typeof state.dailyStreak !== 'object') {
        state.dailyStreak = base.dailyStreak;
    }
    return state;
}

// Pierwsze uruchomienie v1.6 (nowy i obecny gracz): pakiet startowy,
// wsteczne kamienie milowe gwiazdek i migracyjne osiągnięcia. Wszystko
// po cichu, bez toastów — gracz zobaczy boostery i odznaki w UI, a nagrody
// przyznajemy dokładnie raz, bo zapisujemy je od razu w stanie.
function ensureBoosterMeta() {
    if (boosterMetaEnsuring) return;
    boosterMetaEnsuring = true;
    try {
        let boosters = loadBoosterStateRaw();
        const boostersFresh = !boosters;
        if (boostersFresh) {
            boosters = defaultBoosterState();
            saveBoosterState(boosters);
        } else {
            boosters = normalizeBoosterState(boosters);
            saveBoosterState(boosters);
        }

        let achievements = loadAchievementStateRaw();
        const achievementsFresh = !achievements;
        if (achievementsFresh) {
            achievements = defaultAchievementState();
            // Migracja serii Daily: dzisiejsze Daily już zagrane w v1.5
            // liczy się jako dzień 1 serii.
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

        if (boostersFresh) claimStarMilestones({ silent: true });
        if (achievementsFresh) checkAchievements({ silent: true });
    } finally {
        boosterMetaEnsuring = false;
    }
}

function getBoosterState() {
    ensureBoosterMeta();
    return normalizeBoosterState(loadBoosterStateRaw() || defaultBoosterState());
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

function grantBooster(type, options = {}) {
    if (!BOOSTER_TYPES.includes(type)) return null;
    const state = getBoosterState();
    state.inventory[type] = (state.inventory[type] || 0) + 1;
    saveBoosterState(state);
    if (!options.silent) {
        showToast(`${BOOSTER_ICONS[type]} ${t('booster_gained')}: ${boosterName(type)}`);
        playSound('match', 2);
    }
    renderBoosterBar();
    return type;
}

// Kamienie milowe co 10 gwiazdek, każdy raz, nagroda rotacyjnie
// młotek -> zamiana -> +5 ruchów. Działa wstecznie dla obecnych graczy.
function claimStarMilestones(options = {}) {
    const totalStars = typeof getTotalStars === 'function' ? getTotalStars() : 0;
    const state = getBoosterState();
    const granted = [];
    for (let milestone = 10; milestone <= 90; milestone += 10) {
        if (totalStars < milestone) break;
        if (state.starMilestonesClaimed.includes(milestone)) continue;
        state.starMilestonesClaimed.push(milestone);
        const type = BOOSTER_TYPES[(milestone / 10 - 1) % BOOSTER_TYPES.length];
        state.inventory[type] = (state.inventory[type] || 0) + 1;
        granted.push({ milestone, type });
    }
    if (granted.length > 0) {
        saveBoosterState(state);
        if (!options.silent) {
            granted.forEach(({ milestone, type }) => {
                showToast(`⭐ ${milestone} — ${BOOSTER_ICONS[type]} ${t('booster_gained')}: ${boosterName(type)}`);
            });
            playSound('match', 2);
        }
        renderBoosterBar();
    }
    return granted;
}

// Nagroda za pierwsze ukończenie Daily danego dnia, rotacyjnie.
function grantDailyBoosterReward(dateKey) {
    const key = dateKey || getDailyDateKey();
    const state = getBoosterState();
    if (state.dailyRewardDate === key) return null;
    const type = BOOSTER_TYPES[state.dailyRewardCount % BOOSTER_TYPES.length];
    state.dailyRewardDate = key;
    state.dailyRewardCount++;
    state.inventory[type] = (state.inventory[type] || 0) + 1;
    saveBoosterState(state);
    showToast(`${BOOSTER_ICONS[type]} ${t('booster_gained')}: ${boosterName(type)}`);
    renderBoosterBar();
    return type;
}

// ── Osiągnięcia ─────────────────────────────────────────────────────

const ACHIEVEMENTS = [
    { id: 'first_core', icon: '🦠' },
    { id: 'ice100', icon: '🧊', reward: 'hammer' },
    { id: 'ice500', icon: '❄️' },
    { id: 'combo5', icon: '🔥', reward: 'swap' },
    { id: 'stars30', icon: '⭐' },
    { id: 'stars90', icon: '🌟' },
    { id: 'chapter3', icon: '🏆' },
    { id: 'daily_first', icon: '📅' },
    { id: 'daily_streak3', icon: '📆', reward: 'moves' },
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

// Odblokowuje spełnione osiągnięcia (każde raz). Nagroda-booster leci
// razem z odblokowaniem, więc też dokładnie raz.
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
        if (def.reward) grantBooster(def.reward, { silent: !!options.silent });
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

// Jedno miejsce na konsekwencje ukończenia Daily: seria, nagroda-booster
// i osiągnięcia. Zwraca długość serii po aktualizacji.
function onDailyCompleted(dateKey) {
    const key = dateKey || getDailyDateKey();
    const streak = recordDailyCompletion(key);
    grantDailyBoosterReward(key);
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
    const text = buildDailyShareText(getDailyDateKey(), scoreValue, getDailyStreak());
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
    if (!available) return;
    const state = getBoosterState();
    BOOSTER_TYPES.forEach(type => {
        const btn = document.getElementById('booster-' + type);
        if (!btn) return;
        const count = state.inventory[type] || 0;
        const used = !!boostersUsedThisGame[type];
        btn.innerHTML = `${BOOSTER_ICONS[type]}<span class="booster-count">${count}</span>`;
        btn.disabled = count <= 0 || used || isGameOver;
        btn.classList.toggle('booster-active', activeBooster === type);
        btn.classList.toggle('booster-used', used);
        btn.title = `${boosterName(type)} — ${t('booster_' + type + '_desc')}`;
        if (btn.setAttribute) btn.setAttribute('aria-label', btn.title);
    });
    const label = document.getElementById('booster-label');
    if (label) label.innerText = t('boosters_label');
}

function canUseBooster(type) {
    if (!boostersAvailableInMode(gameMode)) return false;
    if (isGameOver || isProcessingSwap || endgameDetonationActive) return false;
    if (boostersUsedThisGame[type]) return false;
    return (getBoosterState().inventory[type] || 0) > 0;
}

function consumeBooster(type) {
    const state = getBoosterState();
    if ((state.inventory[type] || 0) <= 0) return false;
    state.inventory[type]--;
    saveBoosterState(state);
    boostersUsedThisGame[type] = true;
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
        setTimeout(() => settleAfterBooster(), animDelay(300));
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
                setTimeout(() => dom.classList.remove('shake'), 300);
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
        const reward = def.reward
            ? `<div class="achievement-reward">${BOOSTER_ICONS[def.reward]} ${boosterName(def.reward)}</div>`
            : '';
        return `<div class="achievement-card${unlocked ? ' unlocked' : ' locked'}">`
            + `<div class="achievement-icon">${def.icon}</div>`
            + `<div class="achievement-name">${t('ach_' + def.id + '_name')}</div>`
            + `<div class="achievement-desc">${t('ach_' + def.id + '_desc')}</div>`
            + reward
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
