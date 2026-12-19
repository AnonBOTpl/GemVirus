// game.js
// --- MENEDZER MODALI (v2.0 etap 2): Esc, focus-trap, powrot focusa ---
// Stos otwartych modali; Esc zamyka najwyzszy (poza krytycznymi:
// game-over i nick wymagany do startu — nick obsluguje wlasny cancel).
const modalStack = [];
let modalReturnFocus = null;
const MODAL_ESC_BLOCKED = { 'game-over-modal': true };

function modalFocusable(modal) {
    if (!modal || !modal.querySelectorAll) return [];
    return Array.from(modal.querySelectorAll(
        'button:not(:disabled), input, select, [tabindex]:not([tabindex="-1"])'))
        .filter(el => !el.classList || !el.classList.contains('hidden'));
}
function openModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    if (!modalStack.includes(id)) {
        if (modalStack.length === 0 && typeof document !== 'undefined') {
            modalReturnFocus = document.activeElement || null;
        }
        modalStack.push(id);
    }
    modal.classList.remove('hidden');
    const focusables = modalFocusable(modal);
    const target = focusables.find(el => el.tagName === 'INPUT') || focusables[0];
    if (target && target.focus) { try { target.focus(); } catch (e) {} }
}
function closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.add('hidden');
    const i = modalStack.indexOf(id);
    if (i >= 0) modalStack.splice(i, 1);
    if (modalStack.length === 0 && modalReturnFocus && modalReturnFocus.focus) {
        try { modalReturnFocus.focus(); } catch (e) {}
        modalReturnFocus = null;
    }
}
function topModal() { return modalStack.length ? modalStack[modalStack.length - 1] : null; }
function closeTopModal() {
    const id = topModal();
    if (!id || MODAL_ESC_BLOCKED[id]) return false;
    if (id === 'nick-modal' && typeof cancelNickModal === 'function') {
        cancelNickModal(); return true;
    }
    closeModal(id);
    return true;
}
function handleModalKeydown(ev) {
    const id = topModal();
    if (!id) return false;
    if (ev.key === 'Escape') {
        if (closeTopModal()) { ev.preventDefault(); return true; }
        return false;
    }
    if (ev.key === 'Tab') {
        const modal = document.getElementById(id);
        const focusables = modalFocusable(modal);
        if (!focusables.length) return false;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = typeof document !== 'undefined' ? document.activeElement : null;
        if (ev.shiftKey && (active === first || !focusables.includes(active))) {
            ev.preventDefault(); if (last.focus) last.focus(); return true;
        }
        if (!ev.shiftKey && (active === last || !focusables.includes(active))) {
            ev.preventDefault(); if (first.focus) first.focus(); return true;
        }
    }
    return false;
}

// --- POMOC W GRZE (v2.0 etap 2) ---
function renderHelp() {
    const box = document.getElementById('help-sections');
    if (!box) return;
    const lang = (typeof settings !== 'undefined' && settings.lang === 'pl') ? 'pl' : 'en';
    const sections = (typeof HELP_CONTENT !== 'undefined' && HELP_CONTENT[lang]) || [];
    box.innerHTML = sections.map(sec =>
        `<div class="help-section">`
        + `<svg class="help-icon" aria-hidden="true" focusable="false"><use href="#${sec.icon}"></use></svg>`
        + `<div><h3>${sec.title}</h3><p>${sec.body}</p></div></div>`).join('');
}
function openHelp() { initAudio(); renderHelp(); openModal('help-modal'); }
function closeHelp() { closeModal('help-modal'); }

// Komunikaty dla czytnikow ekranu (aria-live).
function announce(text) {
    const el = document.getElementById('aria-live');
    if (el) el.textContent = text;
}

// --- KLAWIATURA NA PLANSZY (v2.0 etap 2) ---
// Strzalki/WASD przesuwaja kursor, Enter/Spacja dziala jak klikniecie
// kafelka pod kursorem (zaznacz / zamien z zaznaczonym sasiadem).
let kbCursor = { row: 3, col: 3 };
function renderKbCursor() {
    document.querySelectorAll('.tile.kb-focus')
        .forEach(el => el.classList.remove('kb-focus'));
    const dom = domBoard[kbCursor.row] && domBoard[kbCursor.row][kbCursor.col];
    if (dom) dom.classList.add('kb-focus');
}
function moveKbCursor(dr, dc) {
    kbCursor.row = Math.min(BOARD_SIZE - 1, Math.max(0, kbCursor.row + dr));
    kbCursor.col = Math.min(BOARD_SIZE - 1, Math.max(0, kbCursor.col + dc));
    renderKbCursor();
}
function handleBoardKeydown(ev) {
    const gameplay = document.getElementById('gameplay-area');
    if (!gameplay || gameplay.classList.contains('hidden')) return false;
    if (gameMode === 'menu' || isGameOver) return false;
    const key = ev.key;
    const dirs = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1],
                   ArrowRight: [0, 1], w: [-1, 0], s: [1, 0], a: [0, -1], d: [0, 1],
                   W: [-1, 0], S: [1, 0], A: [0, -1], D: [0, 1] };
    if (dirs[key]) {
        ev.preventDefault();
        moveKbCursor(dirs[key][0], dirs[key][1]);
        return true;
    }
    if (key === 'Enter' || key === ' ') {
        // Nie przechwytuj Enter/Spacji na przyciskach HUD.
        const tag = ev.target && ev.target.tagName;
        if (tag === 'BUTTON' || tag === 'SELECT' || tag === 'INPUT') return false;
        ev.preventDefault();
        const dom = domBoard[kbCursor.row] && domBoard[kbCursor.row][kbCursor.col];
        if (dom) handleTileClick(dom);
        return true;
    }
    if (key === 'Escape') {
        if (typeof activeBooster !== 'undefined' && activeBooster
            && typeof cancelActiveBooster === 'function') {
            cancelActiveBooster(); return true;
        }
        if (selectedTile) { selectedTile = null; clearHighlights(); return true; }
    }
    return false;
}
function updateDailyStatus() {
    const el = document.getElementById('daily-status-text');
    if (!el) return;
    const shareBtn = document.getElementById('daily-share-btn');
    if (hasDailyBeenPlayed()
        || (typeof hasDailyAttemptToday === 'function' && hasDailyAttemptToday())) {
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
    // Jedna proba dziennie: rozpoczecie Daily zuzywa probe (v2.0 etap 1).
    if (typeof hasDailyAttemptToday === 'function' && hasDailyAttemptToday()) {
        showLeaderboard('daily');
        return;
    }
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
    if (mode === 'daily') {
        if (!getNick()) {
            openNickModal(() => startGameMode(mode, levelId));
            return;
        }
        // Restart / Play Again / powrot z menu nie omijaja jednej proby.
        if (typeof hasDailyAttemptToday === 'function' && hasDailyAttemptToday()) {
            showLeaderboard('daily');
            return;
        }
        if (typeof beginDailyAttempt === 'function') beginDailyAttempt();
    }
    // Nowa sesja: timery poprzedniej partii staja sie no-op (v2.0 etap 1).
    if (typeof beginGameSession === 'function') beginGameSession();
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
    hideLevelBanner();
    kbCursor = { row: 3, col: 3 };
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
        
        showLevelBanner(descText, currentLevelData);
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

// Banner opisu poziomu na starcie Story (v2.0 etap 2): czytelny dluzej
// niz floating text, znika sam po 4,5 s albo po kliknieciu.
function showLevelBanner(descText, level) {
    const banner = document.getElementById('level-banner');
    if (!banner) return;
    let goal = '';
    if (level) {
        goal = `${t('level_goal')}: ${level.targetScore}`;
        if ((level.coreCount || 0) > 0) goal += ` + 🦠×${level.coreCount}`;
        else if (level.targetIce > 0) goal += ` + 🧊×${level.targetIce}`;
    }
    banner.innerHTML = '';
    const desc = document.createElement('span');
    desc.textContent = descText || '';
    banner.appendChild(desc);
    if (goal) {
        const g = document.createElement('span');
        g.className = 'banner-goal';
        g.textContent = goal;
        banner.appendChild(g);
    }
    banner.classList.remove('hidden');
    banner.onclick = () => banner.classList.add('hidden');
    gameSetTimeout(() => banner.classList.add('hidden'), 4500);
    announce(`${descText || ''} ${goal}`);
}
function hideLevelBanner() {
    const banner = document.getElementById('level-banner');
    if (banner) banner.classList.add('hidden');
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
        gameSetTimeout(() => clickedDomElement.classList.remove('shake'), 300);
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
        gameSetTimeout(() => start.tile.classList.remove('shake'), 300);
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
        hintTimer = gameSetTimeout(showHint, 5000);
    }
}

function showHint() {
    if (isProcessingSwap || isGameOver || selectedTile !== null) {
        resetHintTimer(); // Try again later if busy
        return;
    }
    
    const validMoves = getAvailableMoves(); // from logic.js
    if (validMoves.length > 0) {
        // Podpowiedz poza seedowanym RNG Daily: plansza nie zalezy od hintu.
        const move = validMoves[Math.floor(Math.random() * validMoves.length)];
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

// Potwierdzenie wlasnym modalem gry (v2.0.3). Natywne confirm() jest
// blokowane w iframe bez allow-modals (np. itch.io) i zwraca false,
// przez co nie dalo sie wyjsc do menu ani zresetowac kampanii.
let confirmCallback = null;
function askConfirm(message, onYes) {
    const textEl = document.getElementById('confirm-modal-text');
    if (!textEl) { if (onYes) onYes(); return; }
    textEl.textContent = message;
    confirmCallback = onYes || null;
    openModal('confirm-modal');
}
function answerConfirm(yes) {
    closeModal('confirm-modal');
    const cb = confirmCallback;
    confirmCallback = null;
    if (yes && cb) cb();
}

function returnToMenu(force) {
    initAudio();
    if (hintTimer) clearTimeout(hintTimer);
    
    // Ostrzegamy tylko o utracie TRWAJACEJ partii - postep kampanii jest juz
    // zapisywany, wiec powrot do menu go nie kasuje.
    let shouldWarn = !force && !isGameOver && (gameMode === 'story' || gameMode === 'arcade');

    if (shouldWarn) {
        askConfirm(t('confirm_quit'), () => returnToMenu(true));
        return;
    }

    // Koniec sesji: timery partii nie dzialaja w menu (v2.0 etap 1).
    if (typeof endGameSession === 'function') endGameSession();
    if (typeof stopMusic === 'function') stopMusic();
    gameMode = 'menu';
    isProcessingSwap = false;
    endgameDetonationActive = false;
    endgameDetonationScheduled = false;
    endgameConversionActive = false;
    document.getElementById('main-menu').classList.remove('hidden');
    document.getElementById('gameplay-area').classList.add('hidden');
    closeModal('game-over-modal');
    hideLevelBanner();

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
    askConfirm(t('confirm_reset'), () => {
        resetCampaignProgress();
        if (typeof clearLevelProgress === 'function') clearLevelProgress();
        updateCampaignUI();
    });
}

// --- SETTINGS LOGIC ---
function openSettings() {
    initAudio();
    openModal('settings-modal');
    const nickBtn = document.getElementById('setting-nick-btn');
    if (nickBtn) nickBtn.textContent = (typeof getNick === 'function' && getNick()) || '—';
    
    document.getElementById('setting-sound').value = settings.sound.toString();
    document.getElementById('setting-music').value = settings.music.toString();
    document.getElementById('setting-lang').value = settings.lang;
}

function closeSettings() {
    closeModal('settings-modal');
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


// --- INSTALACJA PWA (v2.0.1) ---
// Chrome (PC/Android): beforeinstallprompt -> wlasny przycisk w menu.
// iOS Safari nie ma tego zdarzenia: przycisk pokazuje instrukcje.
// W trybie standalone (zainstalowana) przycisk jest ukryty.
let deferredInstallPrompt = null;

function isStandaloneApp() {
    try {
        if (typeof window !== 'undefined' && typeof window.matchMedia === 'function'
            && window.matchMedia('(display-mode: standalone)').matches) return true;
    } catch (e) {}
    return typeof navigator !== 'undefined' && navigator.standalone === true;
}

function isIosDevice() {
    if (typeof navigator === 'undefined') return false;
    const ua = navigator.userAgent || '';
    return /iPhone|iPad|iPod/i.test(ua)
        || (navigator.platform === 'MacIntel' && (navigator.maxTouchPoints || 0) > 1);
}

function updateInstallButton() {
    const btn = document.getElementById('install-btn');
    if (!btn) return;
    const show = !isStandaloneApp() && (!!deferredInstallPrompt || isIosDevice());
    btn.classList.toggle('hidden', !show);
}

function handleBeforeInstallPrompt(event) {
    if (event && event.preventDefault) event.preventDefault();
    deferredInstallPrompt = event || null;
    updateInstallButton();
}

async function installGame() {
    if (deferredInstallPrompt) {
        const promptEvent = deferredInstallPrompt;
        deferredInstallPrompt = null;
        updateInstallButton();
        try {
            await promptEvent.prompt();
            if (promptEvent.userChoice) await promptEvent.userChoice;
        } catch (e) {}
        updateInstallButton();
        return;
    }
    if (isIosDevice() && !isStandaloneApp()) {
        if (typeof openModal === 'function') openModal('install-modal');
        else document.getElementById('install-modal').classList.remove('hidden');
    }
}

function closeInstallHelp() {
    if (typeof closeModal === 'function') closeModal('install-modal');
    else document.getElementById('install-modal').classList.add('hidden');
}

if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', () => {
        deferredInstallPrompt = null;
        updateInstallButton();
    });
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
document.addEventListener('keydown', (ev) => {
    if (handleModalKeydown(ev)) return;
    handleBoardKeydown(ev);
});
document.getElementById('restart-btn').addEventListener('click', () => { closeModal('game-over-modal'); startGameMode(gameMode, currentLevelData?.id); });
document.getElementById('play-again-btn').addEventListener('click', () => { closeModal('game-over-modal'); startGameMode(gameMode, currentLevelData?.id); });
document.getElementById('next-level-btn').addEventListener('click', () => {
    closeModal('game-over-modal');
    startGameMode('story', currentLevelData.id + 1);
});
document.getElementById('menu-btn').addEventListener('click', () => returnToMenu());
document.getElementById('menu-return-btn').addEventListener('click', () => returnToMenu());

document.addEventListener('DOMContentLoaded', () => {
    applySettings(); // Boot initial settings
    updateInstallButton();
    updateCampaignUI(); // Pokaz zapisany postep i ewentualny przycisk resetu
});
// --- MAPA POZIOMÓW (v1.4) ---
function openLevelMap() {
    initAudio();
    renderLevelMap();
    openModal('level-map-modal');
}

function closeLevelMap() {
    closeModal('level-map-modal');
}

function continueCampaign() {
    closeLevelMap();
    startGameMode('story', unlockedLevel);
}

function startLevelFromMap(levelId) {
    if (levelId > unlockedLevel) return; // zablokowany
    closeLevelMap();
    closeModal('game-over-modal');
    startGameMode('story', levelId);
}

// Z ekranu końca poziomu: wracamy do menu i od razu pokazujemy mapę.
function openLevelMapFromGameOver() {
    if (typeof endGameSession === 'function') endGameSession();
    if (typeof stopMusic === 'function') stopMusic();
    gameMode = 'menu';
    closeModal('game-over-modal');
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
