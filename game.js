// game.js
function updateDailyStatus() {
    const el = document.getElementById('daily-status-text');
    if (!el) return;
    const shareBtn = document.getElementById('daily-share-btn');
    if (hasDailyBeenPlayed()) {
        const s = getDailyScore();
        el.innerText = `${t('daily_done')} ${s ? formatScore(s) : '?'}`;
        el.style.color = '#2ecc71';
        if (shareBtn) shareBtn.classList.remove('hidden');
    } else {
        el.innerText = t('daily_play');
        el.style.color = '';
        if (shareBtn) shareBtn.classList.add('hidden');
    }
}

function startDailyChallenge() {
    if (!getNick()) {
        openNickModal(() => startDailyChallenge());
        return;
    }
    if (hasDailyBeenPlayed()) {
        showLeaderboard('daily');
        return;
    }
    initDailyRng();
    startGameMode('daily');
}

// Przyspiesza koncowa detonacje power-upow. NIE pomija wybuchow - one nadal
// zachodza po kolei i naliczaja punkty tak samo, tylko animacje leca szybciej.
// Dzieki temu koncowy wynik jest identyczny, jakby gracz obejrzal calosc.
function skipEndgameAnimation() {
    animSpeed = 8;
    const btn = document.getElementById('skip-endgame-btn');
    if (btn) btn.classList.add('hidden');
}

function startGameMode(mode, levelId = null) {
    if (mode === 'arcade' && !getNick()) {
        openNickModal(() => startGameMode(mode, levelId));
        return;
    }
    initAudio();
    resetAnimSpeed(); // wracamy do normalnego tempa animacji i chowamy "Przyspiesz"
    gameMode = mode;
    score = 0;
    iceRemaining = 0;
    coresRemaining = 0;
    coresTotal = 0;
    pendingCoreTick = false;
    isGameOver = false;
    isProcessingSwap = false;
    endgameDetonationActive = false;
    endgameDetonationScheduled = false;
    endgameConversionActive = false;
    endgameConversionDone = false;
    movesBeforeEndgameConversion = null;
    selectedTile = null;
    // Boostery: limit raz na grę resetuje się przy każdym starcie,
    // pasek pokazuje się tylko w Fabule i Arcade (v1.6).
    if (typeof resetBoostersForGame === 'function') resetBoostersForGame(mode);

    document.getElementById('main-menu').classList.add('hidden');
    const mapModal = document.getElementById('level-map-modal');
    if (mapModal) mapModal.classList.add('hidden');
    document.getElementById('gameplay-area').classList.remove('hidden');
    document.getElementById('best-container').classList.add('hidden');
    document.getElementById('goal-container').classList.add('hidden');
    document.getElementById('level-counter-container').classList.add('hidden');
    
    let iceToSpawn = 0;

    if (mode === 'arcade') {
        movesLeft = STARTING_MOVES;
        iceToSpawn = 8; 
        document.getElementById('best-container').classList.remove('hidden');
        document.getElementById('best-display').innerText = bestScore;
    } 
    else if (mode === 'relax') {
        movesLeft = Infinity;
        iceToSpawn = 0; 
    }
    else if (mode === 'daily') {
        movesLeft = STARTING_MOVES;
        iceToSpawn = 10;
        currentLevelData = { id: 0, targetScore: 5000, targetIce: 10, virusSpawned: 0 };
        document.getElementById('goal-container').classList.remove('hidden');
    } 
    else if (mode === 'story') {
        const lvl = levelId || unlockedLevel;
        currentLevelData = STORY_LEVELS.find(l => l.id === lvl);
        if(!currentLevelData) currentLevelData = STORY_LEVELS[STORY_LEVELS.length-1]; 
        
        currentLevelData.virusSpawned = 0;
        
        movesLeft = currentLevelData.moves;
        iceToSpawn = currentLevelData.iceCount;
        coresTotal = currentLevelData.coreCount || 0;
        coresRemaining = coresTotal;
        
        document.getElementById('goal-container').classList.remove('hidden');
        document.getElementById('level-counter-container').classList.remove('hidden');
        document.getElementById('level-counter-display').innerText = `${currentLevelData.id}/${STORY_LEVELS.length}`;
        
        // Dynamically get the language specific description
        const descKey = `desc_${settings.lang}`;
        const descText = currentLevelData[descKey] || currentLevelData['desc_en'];
        
        setTimeout(() => createFloatingText(3, 3, descText, "ice-text"), 1000);
    }

    updateScoreUI(1);
    // Gruby lod i rdzenie istnieja tylko w Fabule (poziomy 21-30);
    // pozostale tryby dostaja zera i graja dokladnie jak wczesniej.
    const thickToSpawn = mode === 'story' ? (currentLevelData.thickIceCount || 0) : 0;
    const coresToSpawn = mode === 'story' ? (currentLevelData.coreCount || 0) : 0;
    const coreInterval = mode === 'story' ? (currentLevelData.coreInterval || 3) : 3;
    const coreStarts = mode === 'story' ? (currentLevelData.coreStartCounters || null) : null;
    generateBoard(iceToSpawn, thickToSpawn, coresToSpawn, coreInterval, coreStarts);
    while (findMatchGroups().length > 0 || getAvailableMoves().length === 0) {
        generateBoard(iceToSpawn, thickToSpawn, coresToSpawn, coreInterval, coreStarts);
    }
    
    createDOMBoard();
    resetHintTimer();
    if (typeof startMusicForGame === 'function') startMusicForGame();
}

function generateBoard(iceCount, thickIceCount = 0, coreCount = 0, coreInterval = 3, coreStartCounters = null) {
    board = [];
    iceBoard = [];
    thickIceBoard = [];
    coreBoard = [];
    iceRemaining = iceCount + thickIceCount;
    coresTotal = coreCount;
    coresRemaining = coreCount;

    for (let r = 0; r < BOARD_SIZE; r++) {
        let row = []; let iceRow = []; let thickRow = []; let coreRow = [];
        for (let c = 0; c < BOARD_SIZE; c++) {
            row.push(getRandomGem());
            iceRow.push(0);
            thickRow.push(false);
            coreRow.push(null);
        }
        board.push(row); iceBoard.push(iceRow);
        thickIceBoard.push(thickRow); coreBoard.push(coreRow);
    }

    // Tasowanie Fisher-Yates na kopii listy - przeszkody wybieramy bez
    // powtorzen, wiec zawsze powstaje dokladnie tyle, ile liczy cel poziomu
    // (losowanie ze zwracaniem mogloby przy pechu umiescic mniej lodu,
    // niz wynosi iceRemaining, i poziom bylby nie do wygrania).
    const shuffled = (cells) => {
        const arr = [...cells];
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(getRand() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    };

    // Rdzenie najpierw: z dala od krawedzi (latwiej trafic dopasowaniem
    // obok i zawsze maja sasiadow do zarazenia), a przy dwoch rdzeniach
    // trzymamy je z dala od siebie, zeby boss nie byl jedna zbita plama.
    const interior = [];
    for (let r = 1; r < BOARD_SIZE - 1; r++)
        for (let c = 1; c < BOARD_SIZE - 1; c++) interior.push({ r, c });
    const coreCandidates = shuffled(interior);
    const placedCores = [];
    for (let minDist = 4; minDist >= 1 && placedCores.length < coreCount; minDist--) {
        for (const cell of coreCandidates) {
            if (placedCores.length >= coreCount) break;
            if (coreBoard[cell.r][cell.c]) continue;
            if (placedCores.some(p => Math.abs(p.r - cell.r) + Math.abs(p.c - cell.c) < minDist)) continue;
            const startCounter = (coreStartCounters && coreStartCounters[placedCores.length])
                ? coreStartCounters[placedCores.length] : coreInterval;
            coreBoard[cell.r][cell.c] = { hp: 2, counter: startCounter, interval: coreInterval };
            placedCores.push(cell);
        }
    }

    // Gruby lod (2 HP), potem zwykly (1 HP) - pola sie nie nakladaja
    // ani na siebie, ani na rdzenie.
    const freeCells = [];
    for (let r = 0; r < BOARD_SIZE; r++)
        for (let c = 0; c < BOARD_SIZE; c++)
            if (!coreBoard[r][c]) freeCells.push({ r, c });
    const obstacleCells = shuffled(freeCells);
    obstacleCells.slice(0, thickIceCount).forEach(({ r, c }) => {
        iceBoard[r][c] = 2;
        thickIceBoard[r][c] = true;
    });
    obstacleCells.slice(thickIceCount, thickIceCount + iceCount).forEach(({ r, c }) => {
        iceBoard[r][c] = 1;
    });
}

function getRandomGem() {
    return GEM_TYPES[Math.floor(getRand() * GEM_TYPES.length)];
}

function handleTileClick(clickedDomElement) {
    initAudio(); 
    resetHintTimer(); // User interacted, delay the hint
    if (isProcessingSwap || isGameOver) return; 

    const r = parseInt(clickedDomElement.dataset.row);
    const c = parseInt(clickedDomElement.dataset.col);
    const clickedTileCoords = { row: r, col: c };

    // Aktywny booster przejmuje kliknięcie (młotek może celować też
    // w lód i rdzeń, których normalny ruch nie rusza).
    if (typeof handleBoosterTileClick === 'function'
        && handleBoosterTileClick(r, c)) {
        return;
    }

    if (isObstacleCell(r, c)) {
        playSound('error');
        clickedDomElement.classList.add('shake');
        setTimeout(() => clickedDomElement.classList.remove('shake'), 300);
        return;
    }

    if (!selectedTile) {
        selectedTile = clickedTileCoords;
        highlightSelectedTile();
        playSound('select'); 
    } else {
        if (selectedTile.row === r && selectedTile.col === c) {
            selectedTile = null;
            clearHighlights();
            playSound('select'); 
        } else if (areAdjacent(selectedTile, clickedTileCoords)) {
            clearHighlights();
            playSound('swap'); 
            executeSwapAnimation(selectedTile, clickedTileCoords);
            selectedTile = null; 
        } else {
            selectedTile = clickedTileCoords;
            highlightSelectedTile();
            playSound('select');
        }
    }
}

// --- STEROWANIE PRZESUNIECIEM PALCA / MYSZA (swipe) ---
// Dziala OBOK dotychczasowego klikania - klik-klik nadal dziala tak samo.
// Zasada: zapamietujemy punkt startu, a po puszczeniu sprawdzamy, w ktora
// strone gracz pociagnal i zamieniamy klejnot z sasiadem w tym kierunku.
let swipeStart = null;
let swipeJustHappened = false; // blokuje klik doklejany przez przegladarke po gescie
const SWIPE_MIN_PX = 20; // ponizej tego traktujemy gest jako zwykly klik

function getSwipePoint(ev) {
    const p = (ev.changedTouches && ev.changedTouches[0]) || ev;
    return { x: p.clientX, y: p.clientY };
}

function onSwipeStart(ev, domTile) {
    if (isProcessingSwap || isGameOver) return;
    // Przy aktywnym boosterze gest nie wykonuje ruchu — gracz klika
    // kafelki, a klik po puszczeniu obsłuży handleTileClick.
    if (typeof activeBooster !== 'undefined' && activeBooster) return;
    const p = getSwipePoint(ev);
    swipeStart = { x: p.x, y: p.y, tile: domTile };

    // Wizualne "zlapanie" klejnotu - obwodka pojawia sie od razu.
    const r = parseInt(domTile.dataset.row);
    const c = parseInt(domTile.dataset.col);
    if (!isObstacleCell(r, c)) domTile.classList.add('grabbed');
}

// Podglad kierunku w trakcie ciagniecia: slabsza obwodka na sasiedzie,
// w ktorego strone gracz aktualnie ciagnie.
function onSwipeMove(ev) {
    if (!swipeStart) return;
    const p = getSwipePoint(ev);
    const dx = p.x - swipeStart.x;
    const dy = p.y - swipeStart.y;

    clearSwipeTargetHighlight();
    if (Math.abs(dx) < SWIPE_MIN_PX && Math.abs(dy) < SWIPE_MIN_PX) return;

    const t = getSwipeTarget(swipeStart.tile, dx, dy);
    if (!t) return;
    const dom = document.querySelector(`.tile[data-row="${t.row}"][data-col="${t.col}"]`);
    if (dom) dom.classList.add('swipe-target');
}

// Wspolne dla podgladu i wykonania ruchu: sasiad w dominujacym kierunku.
function getSwipeTarget(startTile, dx, dy) {
    const r = parseInt(startTile.dataset.row);
    const c = parseInt(startTile.dataset.col);
    let target;
    if (Math.abs(dx) > Math.abs(dy)) {
        target = { row: r, col: c + (dx > 0 ? 1 : -1) };
    } else {
        target = { row: r + (dy > 0 ? 1 : -1), col: c };
    }
    if (target.row < 0 || target.row >= BOARD_SIZE) return null;
    if (target.col < 0 || target.col >= BOARD_SIZE) return null;
    if (isObstacleCell(target.row, target.col)) return null;
    return target;
}

function clearSwipeTargetHighlight() {
    document.querySelectorAll('.tile.swipe-target')
        .forEach(el => el.classList.remove('swipe-target'));
}

// Sprzata obie obwodki gestu (chwyt + podglad celu).
function clearSwipeHighlights() {
    document.querySelectorAll('.tile.grabbed')
        .forEach(el => el.classList.remove('grabbed'));
    clearSwipeTargetHighlight();
}

function onSwipeEnd(ev) {
    if (!swipeStart) return;
    const start = swipeStart;
    swipeStart = null;
    clearSwipeHighlights(); // obwodki znikaja z chwila puszczenia

    if (isProcessingSwap || isGameOver) return;

    const p = getSwipePoint(ev);
    const dx = p.x - start.x;
    const dy = p.y - start.y;

    // Za krotki ruch = to byl klik, obsluzy go handleTileClick.
    if (Math.abs(dx) < SWIPE_MIN_PX && Math.abs(dy) < SWIPE_MIN_PX) return;

    const r = parseInt(start.tile.dataset.row);
    const c = parseInt(start.tile.dataset.col);
    if (isObstacleCell(r, c)) {
        playSound('error');
        start.tile.classList.add('shake');
        setTimeout(() => start.tile.classList.remove('shake'), 300);
        return;
    }

    const target = getSwipeTarget(start.tile, dx, dy);
    if (!target) {
        playSound('error');
        return;
    }

    // Gest zastepuje ewentualne wczesniejsze zaznaczenie.
    swipeJustHappened = true;
    selectedTile = null;
    clearHighlights();
    resetHintTimer();
    playSound('swap');
    executeSwapAnimation({ row: r, col: c }, target);
}

// Podpinane do kazdego kafelka przy tworzeniu planszy.
function attachTileControls(tile) {
    tile.addEventListener('click', function() {
        // Po przesunieciu przegladarka i tak wysyla klik - ignorujemy go,
        // zeby gest nie zaznaczyl przy okazji kolejnego klejnotu.
        if (swipeJustHappened) { swipeJustHappened = false; return; }
        handleTileClick(this);
    });
    tile.addEventListener('pointerdown', function(ev) { onSwipeStart(ev, this); });
    tile.addEventListener('pointerup', onSwipeEnd);
    tile.addEventListener('pointercancel', () => { swipeStart = null; clearSwipeHighlights(); });
}

// --- OPTION 2: HINT SYSTEM ---
function resetHintTimer() {
    if (hintTimer) clearTimeout(hintTimer);
    
    // Remove any active hint visual
    document.querySelectorAll('.hint-active').forEach(el => el.classList.remove('hint-active'));
    
    // Set new timer for 5 seconds
    if (!isGameOver) {
        hintTimer = setTimeout(showHint, 5000);
    }
}

function showHint() {
    if (isProcessingSwap || isGameOver || selectedTile !== null) {
        resetHintTimer(); // Try again later if busy
        return;
    }
    
    const validMoves = getAvailableMoves(); // from logic.js
    if (validMoves.length > 0) {
        // Pick a random valid move to hint
        const move = validMoves[Math.floor(getRand() * validMoves.length)];
        const dom1 = domBoard[move[0].r][move[0].c];
        const dom2 = domBoard[move[1].r][move[1].c];
        
        if (dom1) dom1.classList.add('hint-active');
        if (dom2) dom2.classList.add('hint-active');
    }
}

function areAdjacent(tile1, tile2) {
    const rowDiff = Math.abs(tile1.row - tile2.row);
    const colDiff = Math.abs(tile1.col - tile2.col);
    return (rowDiff + colDiff) === 1;
}

function clearHighlights() {
    document.querySelectorAll('.tile.selected').forEach(t => t.classList.remove('selected'));
}

function highlightSelectedTile() {
    clearHighlights();
    if (selectedTile) {
        const domTile = domBoard[selectedTile.row][selectedTile.col];
        if (domTile) domTile.classList.add('selected');
    }
}

function returnToMenu() {
    initAudio();
    if (hintTimer) clearTimeout(hintTimer);
    
    // Ostrzegamy tylko o utracie TRWAJACEJ partii - postep kampanii jest juz
    // zapisywany, wiec powrot do menu go nie kasuje.
    let shouldWarn = !isGameOver && (gameMode === 'story' || gameMode === 'arcade');

    if (shouldWarn) {
        const confirmExit = confirm(t('confirm_quit'));
        if (!confirmExit) return;
    }

    if (typeof stopMusic === 'function') stopMusic();
    document.getElementById('main-menu').classList.remove('hidden');
    document.getElementById('gameplay-area').classList.add('hidden');
    document.getElementById('game-over-modal').classList.add('hidden');

    if (typeof cancelActiveBooster === 'function') cancelActiveBooster();
    updateCampaignUI();
    updateDailyStatus();
}

// Odswieza teksty i widocznosc przycisku resetu na kafelku kampanii.
function updateCampaignUI() {
    document.getElementById('level-progress-text').innerText = `${t('lvl_text')} ${unlockedLevel}`;
    document.getElementById('max-level-text').innerText = `${t('max_level')} ${maxLevelReached}`;
    const starsEl = document.getElementById('total-stars-text');
    if (starsEl && typeof getTotalStars === 'function') {
        starsEl.innerText = `⭐ ${getTotalStars()}/${STORY_LEVELS.length * 3}`;
    }

    // Reset ma sens tylko wtedy, gdy jest co resetowac.
    const resetBtn = document.getElementById('reset-campaign-btn');
    if (resetBtn) resetBtn.classList.toggle('hidden', unlockedLevel <= 1);
}

// Reset kampanii z potwierdzeniem (przycisk w kafelku Story Mode).
function confirmResetCampaign(event) {
    // Kafelek jest przyciskiem startujacym gre - nie pozwalamy, zeby klikniecie
    // resetu odpalilo takze rozgrywke.
    if (event) event.stopPropagation();
    initAudio();
    if (confirm(t('confirm_reset'))) {
        resetCampaignProgress();
        if (typeof clearLevelProgress === 'function') clearLevelProgress();
        updateCampaignUI();
    }
}

// --- SETTINGS LOGIC ---
function openSettings() {
    initAudio();
    document.getElementById('settings-modal').classList.remove('hidden');
    
    document.getElementById('setting-sound').value = settings.sound.toString();
    document.getElementById('setting-music').value = settings.music.toString();
    document.getElementById('setting-lang').value = settings.lang;
}

function closeSettings() {
    document.getElementById('settings-modal').classList.add('hidden');
}

function changeSetting(key, value) {
    settings[key] = value;
    if ((key === 'sound' || key === 'music') && value) initAudio();
    saveSettings();
    applySettings();
}

function applySettings() {
    // v1.7: wyglad i rozmiar planszy sa stale (CSS), ustawienia to tylko
    // dzwiek, muzyka (v1.9) i jezyk. Wylaczenie muzyki zatrzymuje petle
    // od razu; wlaczenie wznawia ja, jesli trwa rozgrywka.
    updateTranslations();
    if (typeof updateMusicMode === 'function') updateMusicMode();
}

// Boot up listeners
document.body.addEventListener('click', initAudio, { once: true });
// Dzwiek przyciskow menu i modali (v1.9) - kafelki i boostery maja wlasne.
document.body.addEventListener('click', (ev) => {
    const btn = ev.target && ev.target.closest ? ev.target.closest('.btn') : null;
    if (btn) playSound('click');
});
// Puszczenie przycisku/palca poza plansza konczy gest - inaczej zostalby
// "zawieszony" i mieszal przy kolejnym ruchu.
document.addEventListener('pointerup', onSwipeEnd);
// Podglad kierunku - sledzimy globalnie, bo kursor w trakcie ciagniecia
// wychodzi poza kafelek, na ktorym gest sie zaczal.
document.addEventListener('pointermove', onSwipeMove);
document.getElementById('restart-btn').addEventListener('click', () => { document.getElementById('game-over-modal').classList.add('hidden'); startGameMode(gameMode, currentLevelData?.id); });
document.getElementById('play-again-btn').addEventListener('click', () => { document.getElementById('game-over-modal').classList.add('hidden'); startGameMode(gameMode, currentLevelData?.id); });
document.getElementById('next-level-btn').addEventListener('click', () => {
    document.getElementById('game-over-modal').classList.add('hidden');
    startGameMode('story', currentLevelData.id + 1);
});
document.getElementById('menu-btn').addEventListener('click', returnToMenu);
document.getElementById('menu-return-btn').addEventListener('click', returnToMenu);

document.addEventListener('DOMContentLoaded', () => {
    applySettings(); // Boot initial settings
    updateCampaignUI(); // Pokaz zapisany postep i ewentualny przycisk resetu
});
// --- MAPA POZIOMÓW (v1.4) ---
function openLevelMap() {
    initAudio();
    renderLevelMap();
    document.getElementById('level-map-modal').classList.remove('hidden');
}

function closeLevelMap() {
    document.getElementById('level-map-modal').classList.add('hidden');
}

function continueCampaign() {
    closeLevelMap();
    startGameMode('story', unlockedLevel);
}

function startLevelFromMap(levelId) {
    if (levelId > unlockedLevel) return; // zablokowany
    closeLevelMap();
    document.getElementById('game-over-modal').classList.add('hidden');
    startGameMode('story', levelId);
}

// Z ekranu końca poziomu: wracamy do menu i od razu pokazujemy mapę.
function openLevelMapFromGameOver() {
    document.getElementById('game-over-modal').classList.add('hidden');
    document.getElementById('gameplay-area').classList.add('hidden');
    document.getElementById('main-menu').classList.remove('hidden');
    updateCampaignUI();
    openLevelMap();
}

function renderLevelMap() {
    const grid = document.getElementById('level-map-grid');
    if (!grid) return;
    const progress = getLevelProgress();
    const totalStars = getTotalStars();
    const maxStars = STORY_LEVELS.length * 3;

    document.getElementById('level-map-summary').innerText = `⭐ ${totalStars}/${maxStars}`;
    document.getElementById('level-map-continue').innerText =
        `${t('continue_level')} ${unlockedLevel}`;

    grid.innerHTML = '';
    STORY_LEVELS.forEach(level => {
        // Nagłówki rozdziałów: 1-10 i 11-20.
        if ((level.id - 1) % 10 === 0) {
            const heading = document.createElement('div');
            heading.className = 'level-map-chapter';
            heading.innerText = `${t('chapter')} ${Math.floor((level.id - 1) / 10) + 1}`;
            grid.appendChild(heading);
        }

        const record = progress[level.id];
        const locked = level.id > unlockedLevel;
        const isBoss = level.id % 10 === 0;

        const btn = document.createElement('button');
        btn.className = 'level-node'
            + (locked ? ' locked' : '')
            + (record && record.completed ? ' completed' : '')
            + (level.id === unlockedLevel ? ' current' : '')
            + (isBoss ? ' boss' : '');
        btn.disabled = locked;
        btn.setAttribute('aria-label', locked
            ? `${t('lvl_text')} ${level.id}: ${t('level_locked')}`
            : `${t('lvl_text')} ${level.id}`);

        const best = record && record.bestScore > 0
            ? `<span class="level-node-best">${record.bestScore}</span>` : '';
        btn.innerHTML = locked
            ? `<span class="level-node-num">🔒</span><span class="level-node-stars">${level.id}</span>`
            : `<span class="level-node-num">${isBoss ? '🔥' : ''}${level.id}</span>`
              + `<span class="level-node-stars">${starsText(record ? record.stars : 0)}</span>${best}`;
        btn.title = locked ? t('level_locked')
            : (record && record.bestScore > 0 ? `${t('level_best')}: ${record.bestScore}` : '');
        btn.addEventListener('click', () => startLevelFromMap(level.id));
        grid.appendChild(btn);
    });
}
