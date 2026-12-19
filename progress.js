// progress.js — mapa poziomów, gwiazdki i rekordy kampanii (v1.4)
//
// Postęp per poziom trzymamy osobno od odblokowania kampanii:
//   gemvirus_level_progress_v1 = { "1": { stars, bestScore, bestMovesLeft, completed } }
// Dzięki temu powtarzanie starego poziomu może tylko poprawić wynik —
// nigdy nie cofa odblokowania ani nie kasuje lepszych gwiazdek.

const LEVEL_PROGRESS_KEY = 'gemvirus_level_progress_v1';

// Gwiazdki liczymy z zapasu ruchów i nadwyżki punktów, bo wygrana następuje
// od razu po spełnieniu celu — sam wynik zwykle jest tylko trochę ponad cel.
//   ★   ukończenie poziomu
//   ★★  co najmniej 25% ruchów w zapasie LUB 150% celu punktowego
//   ★★★ co najmniej 40% ruchów w zapasie
//       LUB 25% zapasu i jednocześnie 150% celu punktowego
function calculateStars(level, finalScore, movesRemaining) {
    if (!level) return 0;
    const totalMoves = Math.max(1, level.moves || 1);
    const movesRatio = Math.max(0, movesRemaining || 0) / totalMoves;
    const scoreRatio = level.targetScore > 0 ? (finalScore || 0) / level.targetScore : 1;

    if (movesRatio >= 0.4 || (movesRatio >= 0.25 && scoreRatio >= 1.5)) return 3;
    if (movesRatio >= 0.25 || scoreRatio >= 1.5) return 2;
    return 1;
}

// Normalizacja zapisu postępu (v2.0 etap 1): gwiazdki zawsze liczbą 0-3,
// rekordy liczbami >= 0, tylko poziomy 1-30. Uszkodzone dane (np. gwiazdki
// jako tekst) nie wywracają mapy, sumy gwiazdek ani showGameOver.
function normalizeLevelProgress(raw) {
    const progress = {};
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return progress;
    Object.keys(raw).forEach(key => {
        const id = Math.floor(Number(key));
        if (!Number.isFinite(id) || id < 1 || id > 30) return;
        const rec = raw[key];
        if (!rec || typeof rec !== 'object' || Array.isArray(rec)) return;
        const num = (v, max) => {
            const n = Number(v);
            return Number.isFinite(n) ? Math.min(max, Math.max(0, Math.floor(n))) : 0;
        };
        progress[id] = {
            stars: num(rec.stars, 3),
            bestScore: num(rec.bestScore, 100000000),
            bestMovesLeft: num(rec.bestMovesLeft, 1000),
            completed: !!rec.completed
        };
        if (rec.migrated) progress[id].migrated = true;
    });
    return progress;
}

function loadLevelProgress() {
    try {
        const raw = localStorage.getItem(LEVEL_PROGRESS_KEY);
        return normalizeLevelProgress(raw ? JSON.parse(raw) : {});
    } catch (e) {
        return {};
    }
}

function saveLevelProgress(progress) {
    try {
        localStorage.setItem(LEVEL_PROGRESS_KEY, JSON.stringify(progress));
    } catch (e) { /* brak miejsca / tryb prywatny — gra działa dalej bez zapisu */ }
}

// Migracja graczy sprzed v1.4: poziomy przed odblokowanym były ukończone,
// ale nie znamy ich wyników. Oznaczamy je jako ukończone z 1 gwiazdką,
// żeby mapa nie wyglądała na pustą; rekord można poprawić powtarzając poziom.
function migrateLevelProgress(progress) {
    let changed = false;
    const unlocked = Math.min(30, Math.max(1, Math.floor(Number(unlockedLevel)) || 1));
    for (let id = 1; id < unlocked; id++) {
        if (!progress[id]) {
            progress[id] = { stars: 1, bestScore: 0, bestMovesLeft: 0, completed: true, migrated: true };
            changed = true;
        }
    }
    // v1.5: w v1.4 ukonczenie ostatniego poziomu (20) nie podnosilo
    // unlockedLevel, bo nie bylo nastepnego. Jesli biezacy odblokowany
    // poziom jest juz ukonczony, odblokuj kolejny (do 30 wlacznie) -
    // inaczej gracz po finale rozdzialu 2 nie wszedlby do rozdzialu 3.
    if (typeof STORY_LEVELS !== 'undefined' && typeof unlockedLevel === 'number') {
        let advanced = false;
        while (unlockedLevel < STORY_LEVELS.length
               && progress[unlockedLevel] && progress[unlockedLevel].completed) {
            unlockedLevel++;
            advanced = true;
        }
        if (unlockedLevel > STORY_LEVELS.length) {
            unlockedLevel = STORY_LEVELS.length;
            advanced = true;
        }
        if (advanced) {
            if (unlockedLevel > maxLevelReached) maxLevelReached = unlockedLevel;
            if (typeof saveCampaignProgress === 'function') saveCampaignProgress();
        }
    }
    if (changed) saveLevelProgress(progress);
    return progress;
}

function getLevelProgress() {
    return migrateLevelProgress(loadLevelProgress());
}

function getLevelRecord(levelId) {
    return getLevelProgress()[levelId] || null;
}

function getTotalStars() {
    const progress = getLevelProgress();
    return Object.values(progress).reduce(
        (sum, rec) => sum + Math.min(3, Math.max(0, Math.floor(Number(rec.stars)) || 0)), 0);
}

// Zapisuje wynik ukończonego poziomu. Zwraca { stars, isNewBest, record },
// gdzie stars to gwiazdki za TĘ próbę (rekord może być wyższy).
function recordLevelResult(level, finalScore, movesRemaining) {
    const stars = calculateStars(level, finalScore, movesRemaining);
    const progress = getLevelProgress();
    const prev = progress[level.id] || { stars: 0, bestScore: 0, bestMovesLeft: 0, completed: false };
    const isNewBest = (Math.floor(Number(finalScore)) || 0) > (prev.bestScore || 0);

    const safeScore = Math.max(0, Math.floor(Number(finalScore)) || 0);
    const record = {
        stars: Math.min(3, Math.max(prev.stars || 0, stars)),
        bestScore: Math.max(prev.bestScore || 0, safeScore),
        bestMovesLeft: Math.max(prev.bestMovesLeft || 0,
            Math.max(0, Math.floor(Number(movesRemaining)) || 0)),
        completed: true
    };
    progress[level.id] = record;
    saveLevelProgress(progress);
    return { stars, isNewBest, record };
}

function clearLevelProgress() {
    try { localStorage.removeItem(LEVEL_PROGRESS_KEY); } catch (e) { /* ignoruj */ }
}

function starsText(stars) {
    const n = Math.max(0, Math.min(3, stars || 0));
    return '★'.repeat(n) + '☆'.repeat(3 - n);
}

// Eksport tylko do testów w Node; w przeglądarce `module` nie istnieje.
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { calculateStars, starsText };
}
