// globals.js
const BOARD_SIZE = 8;
const STARTING_MOVES = 30;
const GEM_TYPES = ['\uD83C\uDF4E', '\uD83D\uDC8E', '\uD83C\uDF47', '\uD83C\uDF4B', '\uD83C\uDF52']; 

let board = [];
// iceBoard trzyma HP lodu: 0 = brak, 1 = zwykly lod (albo pekniety gruby),
// 2 = gruby lod w pelni sil (v1.5). thickIceBoard pamieta, ktore pola byly
// grube, zeby pekniety gruby lod (HP 1) wygladal inaczej niz zwykly.
let iceBoard = [];
let thickIceBoard = [];
// coreBoard: null albo { hp, counter, interval } - rdzen wirusa (v1.5).
let coreBoard = [];
let domBoard = [];

let selectedTile = null;
let isProcessingSwap = false; 
let isGameOver = false; 
// Detonacja koncowa power-upow (v1.7.1): aktywna od chwili, gdy gra ma sie
// skonczyc (koniec ruchow albo spelniony cel poziomu w Fabule), az do
// showGameOver. Blokuje tasowanie deadlocka w srodku kaskady detonacji.
// endgameDetonationScheduled = detonacja juz zaplanowana / kaskada w toku,
// zeby rownolegle checkWinLossConditions nie odpalilo drugiej detonacji.
let endgameDetonationActive = false;
let endgameDetonationScheduled = false;
// Konwersja pozostalych ruchow na bomby po wygranej w Fabule (v1.7.1):
// endgameConversionActive = trwa zamiana ruchow na bomby/punkty (przed
// detonacja), endgameConversionDone = konwersja juz sie odbyla w tej grze
// (nie powtarzamy jej przy kolejnych kaskadach detonacji).
// movesBeforeEndgameConversion = zapas ruchow sprzed konwersji - to on
// liczy sie do gwiazdek i bestMovesLeft, mimo ze HUD zejdzie do 0.
let endgameConversionActive = false;
let endgameConversionDone = false;
let movesBeforeEndgameConversion = null;

let gameMode = 'menu';
// Token sesji gry (v2.0 etap 1): kazdy start partii i powrot do menu
// zwieksza licznik. Timery logiki planowane przez gameSetTimeout pamietaja
// token z chwili zaplanowania; callback ze starej partii jest no-op, wiec
// restart/menu/Play Again w trakcie animacji, konwersji, detonacji albo
// tasowania nie pozwala starej partii dzialac w nowej ani w menu.
let gameSessionId = 0;
function beginGameSession() { return ++gameSessionId; }
function endGameSession() { return ++gameSessionId; }
function isCurrentGameSession(id) { return id === gameSessionId; }
function gameSetTimeout(fn, delay) {
    const session = gameSessionId;
    return setTimeout(() => { if (session === gameSessionId) fn(); }, delay);
}
// Bezpieczny odczyt liczb z localStorage: uszkodzone/nietypowe wartosci
// (tekst, NaN, ujemne, absurdalnie duze) nie wywracaja gry ani kampanii.
function storageNumber(key, fallback, min, max) {
    try {
        const n = Number(localStorage.getItem(key));
        if (!Number.isFinite(n)) return fallback;
        return Math.min(max, Math.max(min, Math.floor(n)));
    } catch (e) { return fallback; }
}
function storageSet(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* tryb prywatny */ }
}

let score = 0;
let movesLeft = 0;

let bestScore = storageNumber('match3_bestScore', 0, 0, 100000000); 
// Postep kampanii jest teraz TRWALY - zapisywany w localStorage, zeby powrot do
// menu ani zamkniecie strony go nie kasowaly.
// Migracja: gracze sprzed tej zmiany maja zapisany tylko 'match3_maxLevel'
// (rekord) - traktujemy go jako punkt startowy, zeby nikt nie stracil postepu.
let maxLevelReached = storageNumber('match3_maxLevel', 1, 1, 30);
let unlockedLevel = storageNumber('match3_unlockedLevel', maxLevelReached, 1, 30);
if (unlockedLevel > maxLevelReached) maxLevelReached = unlockedLevel;

function saveCampaignProgress() {
    unlockedLevel = Math.min(30, Math.max(1, Math.floor(unlockedLevel) || 1));
    maxLevelReached = Math.min(30, Math.max(unlockedLevel, Math.floor(maxLevelReached) || 1));
    storageSet('match3_unlockedLevel', unlockedLevel);
    storageSet('match3_maxLevel', maxLevelReached);
}

// Reset kampanii - gracz zaczyna fabule od poczatku.
// Rekord (maxLevelReached) celowo ZOSTAJE, to pamiatka osiagniecia.
function resetCampaignProgress() {
    unlockedLevel = 1;
    storageSet('match3_unlockedLevel', 1);
}
let currentLevelData = null;

let iceBrokenThisTurn = 0;
let iceRemaining = 0;
let coresRemaining = 0;
let coresTotal = 0;
// Ustawiane przy kazdym zaliczonym ruchu gracza; po zakonczeniu kaskad
// rdzenie odliczaja dokladnie raz (detonacja koncowa i tasowanie nie licza
// sie jako ruch gracza).
let pendingCoreTick = false;

// Pole zablokowane przez lod albo rdzen: nie da sie go zamienic, klejnot
// pod nim nie spada i nie bierze udzialu w tasowaniu.
function isObstacleCell(r, c) {
    return (iceBoard[r] && iceBoard[r][c] > 0)
        || (coreBoard[r] && !!coreBoard[r][c]);
}

// Poziom z rdzeniem (tylko Fabula 23-30): zwykly lod sam sie nie
// rozprzestrzenia, zaraza wylacznie rdzen.
function isCoreLevel() {
    return gameMode === 'story' && !!currentLevelData
        && (currentLevelData.coreCount || 0) > 0;
}

let hintTimer = null; // Timer for Hint System

// --- PRZYSPIESZANIE ANIMACJI (przycisk "Pomin" przy detonacji koncowej) ---
// animSpeed = 1 to normalne tempo gry. Gdy gracz wcisnie "Pomin", ustawiamy
// wieksza wartosc, przez co wszystkie opoznienia animacji sa krotsze.
// UWAGA: to zmienia TYLKO szybkosc animacji. Wybuchy i naliczanie punktow
// przebiegaja dokladnie tak samo, wiec koncowy wynik jest identyczny.
let animSpeed = 1;

// Kazde opoznienie animacji przepuszczamy przez ta funkcje.
function animDelay(ms) {
    return Math.max(1, Math.round(ms / animSpeed));
}

// Wywolywane przy starcie kazdej rozgrywki - wracamy do normalnego tempa.
function resetAnimSpeed() {
    animSpeed = 1;
    const btn = document.getElementById('skip-endgame-btn');
    if (btn) btn.classList.add('hidden');
}

// Zapis i odczyt ustawień
// v1.7: jeden styl i jeden responsywny rozmiar planszy — stare ustawienia
// theme/zoom z poprzednich wersji sa ignorowane (i usuwane przy zapisie).
let settings = (() => {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem('match3_settings')) || {}; } catch (e) { saved = {}; }
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) saved = {};
    return {
        sound: saved.sound !== false,
        music: saved.music !== false, // v1.9: brak pola = muzyka wlaczona
        // Wybor gracza ma pierwszenstwo; bez zapisu start z jezyka
        // przegladarki (pl -> PL, inaczej EN) — v2.0 etap 2.
        lang: (saved.lang === 'pl' || saved.lang === 'en') ? saved.lang
            : ((typeof navigator !== 'undefined' && navigator.language
                && String(navigator.language).toLowerCase().startsWith('pl')) ? 'pl' : 'en')
    };
})();

function saveSettings() {
    storageSet('match3_settings', JSON.stringify(settings));
}

function getRand() {
    if (gameMode === 'daily' && typeof getDailyRandom === 'function') {
        return getDailyRandom();
    }
    return Math.random();
}
