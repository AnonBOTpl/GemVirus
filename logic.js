// logic.js
//
// UWAGA DLA MODYFIKUJACEGO findMatchGroups():
// Licznik `matchLen` startuje od 1 i jest zwiekszany, gdy BIEZACY klejnot jest
// taki sam jak NASTEPNY. Oznacza to, ze w chwili domkniecia serii `matchLen`
// zawiera juz poprawna dlugosc, a wspolrzedne cofamy o `c - i` / `r - i`
// (biezaca pozycja jest ostatnim elementem serii).
// Ten uklad jest poprawny, ale latwo go zepsuc o jeden przy przepisywaniu -
// jesli zmieniasz warunek lub start licznika, sprawdz rownoczesnie oba
// przebiegi (poziomy i pionowy) oraz progi 3 / 4 / 5 nadajace power-upy.
function findMatchGroups() {
    // Klejnot pod rdzeniem jest niewidoczny (kafelek pokazuje rdzen),
    // wiec nie moze tworzyc dopasowan - inaczej gracz przegrywalby
    // z kolorem, ktorego nie widzi. Lod jest przezroczysty, tam klejnot
    // nadal sie liczy, jak dotychczas.
    const matchBase = (r, c) => (coreBoard[r] && coreBoard[r][c]) ? null : getBase(board[r][c]);
    let horizontalLines = []; let verticalLines = [];
    for (let r = 0; r < BOARD_SIZE; r++) {
        let matchLen = 1;
        for (let c = 0; c < BOARD_SIZE; c++) {
            let current = matchBase(r, c);
            let next = c < BOARD_SIZE - 1 ? matchBase(r, c+1) : null;
            if (current !== null && current === next && getPower(board[r][c]) !== 'color') { matchLen++; } 
            else {
                if (matchLen >= 3) {
                    let coords = []; for(let i=0; i<matchLen; i++) coords.push({r, c: c - i});
                    horizontalLines.push({ color: current, coords: coords, isHorizontal: true, isVertical: false });
                }
                matchLen = 1;
            }
        }
    }
    for (let c = 0; c < BOARD_SIZE; c++) {
        let matchLen = 1;
        for (let r = 0; r < BOARD_SIZE; r++) {
            let current = matchBase(r, c);
            let next = r < BOARD_SIZE - 1 ? matchBase(r+1, c) : null;
            if (current !== null && current === next && getPower(board[r][c]) !== 'color') { matchLen++; } 
            else {
                if (matchLen >= 3) {
                    let coords = []; for(let i=0; i<matchLen; i++) coords.push({r: r - i, c});
                    verticalLines.push({ color: current, coords: coords, isHorizontal: false, isVertical: true });
                }
                matchLen = 1;
            }
        }
    }

    let lines = [...horizontalLines, ...verticalLines];
    let groups = [];
    while(lines.length > 0) {
        let currentLine = lines.pop();
        let merged = true; let isIntersection = false;
        currentLine.maxStraightLine = currentLine.coords.length;

        while(merged) {
            merged = false;
            for(let i = 0; i < lines.length; i++) {
                if(lines[i].color === currentLine.color && currentLine.coords.some(c1 => lines[i].coords.some(c2 => c1.r===c2.r && c1.c===c2.c))) {
                    if ((currentLine.isHorizontal && lines[i].isVertical) || (currentLine.isVertical && lines[i].isHorizontal) || isIntersection) isIntersection = true;
                    if (lines[i].coords.length > currentLine.maxStraightLine) currentLine.maxStraightLine = lines[i].coords.length;
                    currentLine.coords = [...currentLine.coords, ...lines[i].coords];
                    lines.splice(i, 1);
                    merged = true; break;
                }
            }
        }
        currentLine.coords = currentLine.coords.filter((v, i, a) => a.findIndex(t => (t.r === v.r && t.c === v.c)) === i);
        currentLine.powerToSpawn = null;
        if (currentLine.maxStraightLine >= 5) currentLine.powerToSpawn = 'color'; 
        else if (isIntersection) currentLine.powerToSpawn = 'cross'; 
        else if (currentLine.maxStraightLine === 4) currentLine.powerToSpawn = 'bomb';  
        groups.push(currentLine);
    }
    return groups;
}

function executeSwapAnimation(tile1, tile2, options = {}) {
    // freeSwap (booster Zamiana, v1.6): bez zużycia ruchu, bez odliczania
    // rdzenia i bez auto-spreadu, a bez dopasowania zamiana zostaje.
    const freeSwap = !!options.freeSwap;
    isProcessingSwap = true;
    iceBrokenThisTurn = freeSwap ? 1 : 0;
    if (freeSwap) pendingCoreTick = false;

    const gem1 = board[tile1.row][tile1.col];
    const gem2 = board[tile2.row][tile2.col];
    board[tile1.row][tile1.col] = gem2; board[tile2.row][tile2.col] = gem1;
    const dom1 = domBoard[tile1.row][tile1.col]; const dom2 = domBoard[tile2.row][tile2.col];
    domBoard[tile1.row][tile1.col] = dom2; domBoard[tile2.row][tile2.col] = dom1;
    updateTilePosition(dom1, tile2.row, tile2.col); updateTilePosition(dom2, tile1.row, tile1.col);

    gameSetTimeout(() => {
        let p1 = getPower(gem1); let p2 = getPower(gem2);
        const groups = findMatchGroups();

        if (p1 !== 'none' && p2 !== 'none') {
            if(gameMode !== 'relax' && !freeSwap) movesLeft--;
            pendingCoreTick = !freeSwap;
            updateScoreUI(1); handleEpicCombo(tile1, tile2, gem1, gem2); return;
        }

        let isColorBombSwap = false; let targetColor = null; let bombCoord = null;
        if (p2 === 'color' && getBase(gem1) !== null) { isColorBombSwap = true; targetColor = getBase(gem1); bombCoord = tile1; } 
        else if (p1 === 'color' && getBase(gem2) !== null) { isColorBombSwap = true; targetColor = getBase(gem2); bombCoord = tile2; }

        if (groups.length > 0 || isColorBombSwap) {
            if(gameMode !== 'relax' && !freeSwap) movesLeft--;
            pendingCoreTick = !freeSwap;
            updateScoreUI(1);
            if (isColorBombSwap) {
                playSound('bolt'); let colorCoords = [];
                for(let r=0; r<BOARD_SIZE; r++) for(let c=0; c<BOARD_SIZE; c++) {
                    if (!coreBoard[r][c] && (getBase(board[r][c]) === targetColor || (r===bombCoord.row && c===bombCoord.col))) colorCoords.push({r,c});
                }
                groups.push({ color: 'color_bomb', coords: colorCoords, isColorBombTrigger: true });
                // Fix: Color Bomb double destruction bug. Temporarily turn the Color Bomb into a regular gem
                // so processDestruction doesn't independently trigger it again.
                board[bombCoord.row][bombCoord.col] = targetColor;
            }
            processDestruction(groups, 1, [tile1, tile2]);
        } else if (freeSwap) {
            // Booster Zamiana: brak dopasowania to nie błąd, zamiana zostaje.
            isProcessingSwap = false;
            checkDeadlockAndShuffle();
        } else {
            playSound('error');
            board[tile1.row][tile1.col] = gem1; board[tile2.row][tile2.col] = gem2;
            domBoard[tile1.row][tile1.col] = dom1; domBoard[tile2.row][tile2.col] = dom2;
            updateTilePosition(dom1, tile1.row, tile1.col); updateTilePosition(dom2, tile2.row, tile2.col);
            dom1.classList.add('shake'); dom2.classList.add('shake');
            gameSetTimeout(() => { dom1.classList.remove('shake'); dom2.classList.remove('shake'); isProcessingSwap = false; }, 300); 
        }
    }, 300);
}

function handleEpicCombo(tile1, tile2, gem1, gem2) {
    playSound('bolt'); 
    let p1 = getPower(gem1); let p2 = getPower(gem2);
    let group = { color: 'epic', coords: [], isEpicTrigger: true };

    if (p1 === 'color' && p2 === 'color') {
        for(let r=0; r<BOARD_SIZE; r++) for(let c=0; c<BOARD_SIZE; c++) group.coords.push({r,c});
        createFloatingText(tile2.row, tile2.col, "ARMAGEDDON!");
    } 
    else if ((p1 === 'color' && (p2 === 'bomb' || p2 === 'cross')) || (p2 === 'color' && (p1 === 'bomb' || p1 === 'cross'))) {
        let counts = {};
        for(let r=0; r<BOARD_SIZE; r++) for(let c=0; c<BOARD_SIZE; c++) { let b = getBase(board[r][c]); if (b && !coreBoard[r][c] && getPower(board[r][c]) === 'none') counts[b] = (counts[b]||0)+1; }
        let targetColor = Object.keys(counts).reduce((a, b) => counts[a] > counts[b] ? a : b, GEM_TYPES[0]);
        let powerupToSpawn = p1 === 'color' ? p2 : p1; 
        group.coords.push({r: tile1.row, c: tile1.col}, {r: tile2.row, c: tile2.col});
        for(let r=0; r<BOARD_SIZE; r++) for(let c=0; c<BOARD_SIZE; c++) {
            if (!coreBoard[r][c] && getBase(board[r][c]) === targetColor) { board[r][c] = `${targetColor}-${powerupToSpawn}`; applyGemVisuals(domBoard[r][c], r, c); group.coords.push({r,c}); }
        }
        createFloatingText(tile2.row, tile2.col, "INFECTION!");
    }
    else if (p1 === 'bomb' && p2 === 'bomb') {
        for(let r=tile2.row-2; r<=tile2.row+2; r++) for(let c=tile2.col-2; c<=tile2.col+2; c++) group.coords.push({r,c});
        createFloatingText(tile2.row, tile2.col, "BIG BOMB!");
    }
    else if (p1 === 'cross' && p2 === 'cross') {
        for(let i=0; i<BOARD_SIZE; i++) {
            group.coords.push({r: tile2.row, c: i}); group.coords.push({r: i, c: tile2.col});
            if (tile2.row - 1 >= 0) group.coords.push({r: tile2.row - 1, c: i}); if (tile2.row + 1 < BOARD_SIZE) group.coords.push({r: tile2.row + 1, c: i});
            if (tile2.col - 1 >= 0) group.coords.push({r: i, c: tile2.col - 1}); if (tile2.col + 1 < BOARD_SIZE) group.coords.push({r: i, c: tile2.col + 1});
        }
        createFloatingText(tile2.row, tile2.col, "MEGA CROSS!");
    }
    else if ((p1 === 'bomb' && p2 === 'cross') || (p1 === 'cross' && p2 === 'bomb')) {
        for(let i=0; i<BOARD_SIZE; i++) {
            group.coords.push({r: tile2.row, c: i}); group.coords.push({r: i, c: tile2.col});
            if (tile2.row - 1 >= 0) group.coords.push({r: tile2.row - 1, c: i}); if (tile2.row + 1 < BOARD_SIZE) group.coords.push({r: tile2.row + 1, c: i});
            if (tile2.col - 1 >= 0) group.coords.push({r: i, c: tile2.col - 1}); if (tile2.col + 1 < BOARD_SIZE) group.coords.push({r: i, c: tile2.col + 1});
        }
        createFloatingText(tile2.row, tile2.col, "COMBO BOMB!");
    }
    gameSetTimeout(() => { processDestruction([group], 1, []); }, animDelay(400));
}

function processDestruction(groups, comboMultiplier, swapCoords = []) {
    if (typeof recordCombo === 'function') recordCombo(comboMultiplier);
    let pendingSpawns = []; let initialDestroyCoords = [];
    // Obrazenia przeszkod w tej kaskadzie: klucz "r,c" -> maks. obrazenia.
    // Dopasowanie obok = 1, power-up (wybuch bomby, linia krzyza, blyskawica,
    // epic combo) = 2, wiec gruby lod i rdzen (2 HP) padaja od jednego
    // power-upa, a od dopasowan potrzebuja dwoch osobnych trafien.
    // Kilka dopasowan w jednej kaskadzie liczy sie jako jedno trafienie.
    let obstacleDamage = new Map();
    const addObstacleDamage = (r, c, dmg) => {
        if (r < 0 || r >= BOARD_SIZE || c < 0 || c >= BOARD_SIZE) return;
        if (!isObstacleCell(r, c)) return;
        const key = `${r},${c}`;
        obstacleDamage.set(key, Math.max(obstacleDamage.get(key) || 0, dmg));
    };

    groups.forEach(group => {
        // Młotek (v1.6) trafia dokładnie jeden kafelek — sąsiednie
        // przeszkody nie dostają obrażeń jak przy dopasowaniu obok.
        if (group.isHammerTrigger) return;
        group.coords.forEach(coord => {
            const neighbors = [{r: coord.r-1, c: coord.c}, {r: coord.r+1, c: coord.c}, {r: coord.r, c: coord.c-1}, {r: coord.r, c: coord.c+1}];
            neighbors.forEach(n => addObstacleDamage(n.r, n.c, 1));
        });
    });

    groups.forEach(group => {
        let spawnCoord = group.coords[0];
        if (swapCoords.length > 0) {
            const intersection = group.coords.find(c => (c.r === swapCoords[0].row && c.c === swapCoords[0].col) || (c.r === swapCoords[1].row && c.c === swapCoords[1].col));
            if (intersection) spawnCoord = intersection;
        }
        if (!group.isColorBombTrigger && !group.isEpicTrigger && group.powerToSpawn) {
             pendingSpawns.push({ r: spawnCoord.r, c: spawnCoord.c, gem: group.powerToSpawn === 'color' ? '⚡-color' : `${group.color}-${group.powerToSpawn}` });
        }
        // Bezposrednie trafienie power-upem (blyskawica / epic combo)
        // zadaje przeszkodzie 2 obrazenia; zwykle dopasowanie 1.
        const directDmg = (group.isColorBombTrigger || group.isEpicTrigger) ? 2 : 1;
        group.coords.forEach(coord => {
            initialDestroyCoords.push({ r: coord.r, c: coord.c, dmg: directDmg });
        });
    });

    let queue = [...initialDestroyCoords]; let destroyedSet = new Set(); let finalDestroyList = [];

    while(queue.length > 0) {
        let current = queue.shift();
        if (current.r < 0 || current.r >= BOARD_SIZE || current.c < 0 || current.c >= BOARD_SIZE) continue;
        let key = `${current.r},${current.c}`;
        if (isObstacleCell(current.r, current.c)) {
            // Przeszkoda moze dostac najpierw dmg=1 (sasiedztwo dopasowania),
            // a potem dmg=2 (wybuch bomby w tej samej kaskadzie) — mapa
            // obrazen trzyma max, wiec nie blokujemy ponownych trafien
            // destroyedSet (v2.0 etap 1: gruby lod pada od bomby).
            addObstacleDamage(current.r, current.c, current.dmg || 1);
            destroyedSet.add(key); continue;
        }
        if (destroyedSet.has(key)) continue;
        if (board[current.r][current.c] === null) continue;

        destroyedSet.add(key); finalDestroyList.push(current);
        let power = getPower(board[current.r][current.c]);

        // Rozszerzenie wybuchu power-upa zawsze zadaje 2 obrazenia lodowi
        // i rdzeniom, ktore obejmie.
        if (power === 'bomb') { playSound('bomb'); for(let rr = current.r - 1; rr <= current.r + 1; rr++) for(let cc = current.c - 1; cc <= current.c + 1; cc++) queue.push({r: rr, c: cc, dmg: 2}); }
        else if (power === 'cross') { playSound('cross'); for(let i = 0; i < BOARD_SIZE; i++) { queue.push({r: current.r, c: i, dmg: 2}); queue.push({r: i, c: current.c, dmg: 2}); } }
        else if (power === 'color') { playSound('bolt'); let randomColor = GEM_TYPES[Math.floor(getRand() * GEM_TYPES.length)]; for(let r=0; r<BOARD_SIZE; r++) for(let c=0; c<BOARD_SIZE; c++) if (!coreBoard[r][c] && getBase(board[r][c]) === randomColor) queue.push({r,c, dmg: 2}); }
    }

    if (obstacleDamage.size > 0) {
        // Trafienie przeszkody (nawet samo pekniecie grubego lodu) liczy
        // sie jako walka z wirusem - stary auto-spread wtedy nie dziala.
        iceBrokenThisTurn += obstacleDamage.size;
        obstacleDamage.forEach((dmg, key) => {
            let r = parseInt(key.split(',')[0]); let c = parseInt(key.split(',')[1]);
            damageObstacle(r, c, dmg);
        });
    }

    const pointsEarned = finalDestroyList.length * 10 * comboMultiplier; score += pointsEarned;
    updateScoreUI(comboMultiplier); playSound('match', comboMultiplier);
    if (finalDestroyList.length > 0 && pointsEarned > 0) {
        let centerR = Math.floor(finalDestroyList.reduce((acc, val) => acc + val.r, 0) / finalDestroyList.length); let centerC = Math.floor(finalDestroyList.reduce((acc, val) => acc + val.c, 0) / finalDestroyList.length);
        createFloatingText(centerR, centerC, `+${pointsEarned}`);
    }

    // Czasteczki/fale (v1.8) — czysto wizualne, przed wyzerowaniem planszy,
    // zeby znac kolory i power-upy niszczonych owocow.
    if (typeof spawnDestructionEffects === 'function') {
        spawnDestructionEffects(
            finalDestroyList.map(coord => ({ r: coord.r, c: coord.c, gem: board[coord.r][coord.c] })),
            comboMultiplier);
    }

    finalDestroyList.forEach(coord => {
        board[coord.r][coord.c] = null;
        const domTile = domBoard[coord.r][coord.c];
        if (domTile) { domTile.classList.add('fade-out'); gameSetTimeout(() => { domTile.remove(); }, animDelay(300)); }
        domBoard[coord.r][coord.c] = null;
    });

    pendingSpawns.forEach(spawn => {
        board[spawn.r][spawn.c] = spawn.gem; 
        const tile = document.createElement('div'); applyGemVisuals(tile, spawn.r, spawn.c); 
        attachTileControls(tile);
        document.getElementById('game-board').appendChild(tile); domBoard[spawn.r][spawn.c] = tile;
        updateTilePosition(tile, spawn.r, spawn.c); tile.classList.add('spawn-pop');
        gameSetTimeout(() => tile.classList.remove('spawn-pop'), animDelay(380));
    });

    gameSetTimeout(() => { applyGravity(); gameSetTimeout(() => { spawnNewGems();
        gameSetTimeout(() => {
            const cascadeGroups = findMatchGroups();
            if (cascadeGroups.length > 0) {
                processDestruction(cascadeGroups, comboMultiplier + 1);
            } else {
                gameSetTimeout(() => {
                    updateScoreUI(1);
                    // Kaskada (tez detonacji koncowej) dobiegla konca - dopiero
                    // teraz checkWinLossConditions moze zaplanowac kolejna
                    // detonacje albo zakonczyc gre.
                    endgameDetonationScheduled = false;
                    if (endgameDetonationActive) {
                        // W trakcie detonacji koncowej wirus juz nie zaraza:
                        // cel jest spelniony albo ruchy sie skonczyly, a nowy
                        // lod moglby cofnac spelniony cel poziomu.
                    } else if (isCoreLevel()) {
                        // Poziom z rdzeniem: zwykly lod sam sie nie
                        // rozprzestrzenia - zaraza tylko rdzen, raz na
                        // zaliczony ruch gracza.
                        if (pendingCoreTick) {
                            pendingCoreTick = false;
                            tickVirusCores();
                            updateScoreUI(1);
                        }
                    } else if (gameMode !== 'relax' && iceBrokenThisTurn === 0 && iceRemaining > 0) {
                        spreadVirusIce();
                        updateScoreUI(1);
                    }
                    checkWinLossConditions();
                    
                    // Option 1: Check for deadlock after everything settles (only if game isn't over)
                    if (!isGameOver) {
                        checkDeadlockAndShuffle();
                    }
                }, animDelay(500)); 
            }
        }, animDelay(350)); 
    }, animDelay(350)); }, animDelay(300));
}


// Zadaje obrazenia lodowi albo rdzeniowi na polu (r,c).
// Lod: pekniecie grubego (2 -> 1 HP) = +25, zniszczenie = +50.
// Rdzen: trafienie = +25, zniszczenie = +100.
function damageObstacle(r, c, dmg) {
    const domTile = domBoard[r] ? domBoard[r][c] : null;
    if (coreBoard[r] && coreBoard[r][c]) {
        const core = coreBoard[r][c];
        core.hp -= dmg;
        if (core.hp <= 0) {
            coreBoard[r][c] = null;
            coresRemaining = Math.max(0, coresRemaining - 1);
            score += 100;
            if (typeof recordCoreDestroyed === 'function') recordCoreDestroyed();
            createFloatingText(r, c, t('core_destroyed'), "core-text");
            if (typeof spawnObstacleEffects === 'function') spawnObstacleEffects(r, c, 'core', true);
            playSound('coreDestroy');
            if (domTile) {
                domTile.classList.add('ice-break');
                gameSetTimeout(() => { domTile.classList.remove('ice-break'); applyGemVisuals(domTile, r, c); }, animDelay(300));
            }
        } else {
            score += 25;
            createFloatingText(r, c, "+25", "core-text");
            if (typeof spawnObstacleEffects === 'function') spawnObstacleEffects(r, c, 'core', false);
            playSound('coreHit');
            if (domTile) {
                applyGemVisuals(domTile, r, c);
                domTile.classList.add('ice-crack-hit');
                gameSetTimeout(() => domTile.classList.remove('ice-crack-hit'), animDelay(300));
            }
        }
        return;
    }
    if (!iceBoard[r] || iceBoard[r][c] <= 0) return;
    iceBoard[r][c] -= dmg;
    if (iceBoard[r][c] <= 0) {
        iceBoard[r][c] = 0;
        thickIceBoard[r][c] = false;
        iceRemaining--;
        score += 50;
        if (typeof recordIceDestroyed === 'function') recordIceDestroyed(1);
        createFloatingText(r, c, "+50", "ice-text");
        if (typeof spawnObstacleEffects === 'function') spawnObstacleEffects(r, c, 'ice', true);
        playSound('iceBreak');
        if (domTile) {
            domTile.classList.add('ice-break');
            gameSetTimeout(() => { domTile.classList.remove('ice-break'); applyGemVisuals(domTile, r, c); }, animDelay(300));
        }
    } else {
        // Gruby lod pekl, ale jeszcze trzyma.
        score += 25;
        createFloatingText(r, c, "+25", "ice-text");
        if (typeof spawnObstacleEffects === 'function') spawnObstacleEffects(r, c, 'ice', false);
        playSound('iceCrack');
        if (domTile) {
            applyGemVisuals(domTile, r, c);
            domTile.classList.add('ice-crack-hit');
            gameSetTimeout(() => domTile.classList.remove('ice-crack-hit'), animDelay(300));
        }
    }
}

// Odliczanie rdzeni po ruchu gracza. Licznik na zero = zarazenie losowego
// sasiada zwyklym lodem i powrot licznika do wartosci startowej poziomu.
// Przy liczniku 1 ostrzegamy gracza, zeby mogl swiadomie zareagowac.
function tickVirusCores() {
    let warn = false;
    for (let r = 0; r < BOARD_SIZE; r++) {
        for (let c = 0; c < BOARD_SIZE; c++) {
            const core = coreBoard[r] ? coreBoard[r][c] : null;
            if (!core) continue;
            core.counter--;
            if (core.counter <= 0) {
                infectFromCore(r, c);
                core.counter = core.interval;
            }
            if (core.counter === 1) warn = true;
            const domTile = domBoard[r] ? domBoard[r][c] : null;
            if (domTile) applyGemVisuals(domTile, r, c);
        }
    }
    if (warn) {
        playSound('coreWarn');
        createFloatingText(3, 3, t('core_warning'), "core-warning-text");
    }
}

function infectFromCore(r, c) {
    const neighbors = [{r: r-1, c}, {r: r+1, c}, {r, c: c-1}, {r, c: c+1}];
    const candidates = neighbors.filter(n =>
        n.r >= 0 && n.r < BOARD_SIZE && n.c >= 0 && n.c < BOARD_SIZE
        && !isObstacleCell(n.r, n.c) && board[n.r][n.c] !== null);
    if (candidates.length === 0) return;
    const target = candidates[Math.floor(getRand() * candidates.length)];
    iceBoard[target.r][target.c] = 1;
    iceRemaining++;
    if (currentLevelData) {
        if (!currentLevelData.virusSpawned) currentLevelData.virusSpawned = 0;
        currentLevelData.virusSpawned++;
    }
    playSound('virus');
    const domTile = domBoard[target.r] ? domBoard[target.r][target.c] : null;
    if (domTile) {
        applyGemVisuals(domTile, target.r, target.c);
        domTile.classList.add('shake');
        gameSetTimeout(() => domTile.classList.remove('shake'), 300);
    }
    createFloatingText(target.r, target.c, t('virus_text'), "ice-text");
}

function spreadVirusIce() {
    let candidates = [];
    for(let r=0; r<BOARD_SIZE; r++) {
        for(let c=0; c<BOARD_SIZE; c++) {
            if (iceBoard[r][c] > 0) {
                const neighbors = [{r: r-1, c}, {r: r+1, c}, {r, c: c-1}, {r, c: c+1}];
                neighbors.forEach(n => {
                    if(n.r>=0 && n.r<BOARD_SIZE && n.c>=0 && n.c<BOARD_SIZE && !isObstacleCell(n.r, n.c) && board[n.r][n.c] !== null) {
                        candidates.push(n);
                    }
                });
            }
        }
    }
    if (candidates.length > 0) {
        let target = candidates[Math.floor(getRand() * candidates.length)];
        iceBoard[target.r][target.c] = 1;
        iceRemaining++;
        
        if (gameMode === 'story' && currentLevelData && currentLevelData.targetIce > 0) {
            if (!currentLevelData.virusSpawned) currentLevelData.virusSpawned = 0;
            currentLevelData.virusSpawned++;
        }

        playSound('virus'); 
        const domTile = domBoard[target.r][target.c];
        applyGemVisuals(domTile, target.r, target.c);
        domTile.classList.add('shake');
        createFloatingText(target.r, target.c, t('virus_text'), "ice-text");
    }
}

// Cel poziomu Fabuly spelniony? (punkty + lod/rdzenie wg regul poziomu)
// Poziom z rdzeniem: celem jest zniszczenie rdzeni + punkty, pozostaly
// zwykly lod nie musi zniknac.
function isStoryGoalMet() {
    if (gameMode !== 'story' || !currentLevelData) return false;
    let scoreMet = score >= currentLevelData.targetScore;
    let objectiveMet = isCoreLevel()
        ? coresRemaining === 0
        : (currentLevelData.targetIce === 0 || iceRemaining === 0);
    return scoreMet && objectiveMet;
}

// Konwersja pozostalych ruchow na bomby po wygranej w Fabule (v1.7.1).
// Kazdy zapasowy ruch zamienia losowy zwykly owoc (nie pod lodem/rdzeniem,
// nie istniejacy power-up) w bombe o tym samym kolorze; licznik ruchow
// w HUD odlicza sie do 0. Limit 12 bomb - nadwyzka ruchow (albo brak
// zwyklych owocow) daje +100 pkt za ruch, zeby plansza nie zamienila sie
// w pole minowe. Po konwersji wraca checkWinLossConditions i detonuje
// wszystkie power-upy jak dotychczas. Gwiazdki/bestMovesLeft licza sie
// z zapasu sprzed konwersji (movesBeforeEndgameConversion).
const ENDGAME_MAX_CONVERTED_BOMBS = 12;
const ENDGAME_MOVE_BONUS_POINTS = 100;
let endgameBombsConverted = 0;

function startEndgameMovesConversion() {
    if (typeof setMusicFinale === 'function') setMusicFinale();
    endgameConversionActive = true;
    endgameConversionDone = true;
    endgameDetonationActive = true; // blokuje tasowanie jak detonacja
    isProcessingSwap = true; // wejscie gracza i boostery zablokowane
    movesBeforeEndgameConversion = movesLeft;
    endgameBombsConverted = 0;

    // Przycisk "Przyspiesz" takze podczas konwersji, gdy elementow
    // (ruchy do skonwertowania + power-upy) jest wiecej niz 1.
    let powerups = 0;
    for (let r = 0; r < BOARD_SIZE; r++)
        for (let c = 0; c < BOARD_SIZE; c++)
            if (board[r][c] !== null && getPower(board[r][c]) !== 'none') powerups++;
    const skipBtn = document.getElementById('skip-endgame-btn');
    if (skipBtn && movesLeft + powerups > 1 && animSpeed === 1) {
        skipBtn.classList.remove('hidden');
    }

    gameSetTimeout(convertNextEndgameMove, animDelay(350));
}

function convertNextEndgameMove() {
    if (isGameOver) { endgameConversionActive = false; return; }
    if (movesLeft <= 0) {
        endgameConversionActive = false;
        checkWinLossConditions(); // detonacja power-upow / ekran wygranej
        return;
    }

    movesLeft--;
    let converted = false;
    if (endgameBombsConverted < ENDGAME_MAX_CONVERTED_BOMBS) {
        const candidates = [];
        for (let r = 0; r < BOARD_SIZE; r++)
            for (let c = 0; c < BOARD_SIZE; c++)
                if (board[r][c] !== null && getPower(board[r][c]) === 'none'
                    && !isObstacleCell(r, c)) candidates.push({ r, c });
        if (candidates.length > 0) {
            const target = candidates[Math.floor(getRand() * candidates.length)];
            board[target.r][target.c] = getBase(board[target.r][target.c]) + '-bomb';
            endgameBombsConverted++;
            converted = true;
            const domTile = domBoard[target.r] ? domBoard[target.r][target.c] : null;
            if (domTile) {
                applyGemVisuals(domTile, target.r, target.c);
                domTile.classList.add('bomb-spawn');
                gameSetTimeout(() => domTile.classList.remove('bomb-spawn'), animDelay(450));
            }
            createFloatingText(target.r, target.c, '💣', 'bomb-text');
            playSound('spawn');
        }
    }
    if (!converted) {
        // Nadwyzka ponad limit bomb albo brak zwyklych owocow.
        score += ENDGAME_MOVE_BONUS_POINTS;
        createFloatingText(3, 3, '+' + ENDGAME_MOVE_BONUS_POINTS, 'bomb-text');
        playSound('match', 2);
    }
    updateScoreUI(1); // HUD: ruchy odliczaja sie do 0, punkty rosna

    gameSetTimeout(convertNextEndgameMove, animDelay(280));
}

function checkWinLossConditions() {
    let win = false;
    let lose = false;

    if (isGameOver) return;
    // Trwa konwersja ruchow na bomby - jej koniec sam wywola to sprawdzenie.
    if (endgameConversionActive) return;

    // Wygrana w Fabule z zapasem ruchow: najpierw konwersja ruchow na
    // bomby (v1.7.1), potem detonacja ponizej. Tylko raz na gre.
    if (isStoryGoalMet() && movesLeft > 0 && !endgameConversionDone) {
        startEndgameMovesConversion();
        return;
    }

    // End-of-Game Powerup Detonation. Detonuje nie tylko po wyczerpaniu
    // ruchow, ale tez od razu po spelnieniu celu poziomu w Fabule (v1.7.1) -
    // wczesniej wygrana z zapasem ruchow pokazywala modal od razu i bomby
    // zostawaly na planszy. Punkty z detonacji wliczaja sie do wyniku,
    // gwiazdek i rekordu, bo showGameOver (i recordLevelResult) jest dopiero
    // po wyczerpaniu power-upow, takze tych powstalych w kaskadach detonacji.
    if (gameMode !== 'relax' && (movesLeft <= 0 || isStoryGoalMet())) {
        let powerupsToDetonate = [];
        for (let r = 0; r < BOARD_SIZE; r++) {
            for (let c = 0; c < BOARD_SIZE; c++) {
                if (board[r][c] !== null && getPower(board[r][c]) !== 'none') {
                    powerupsToDetonate.push({r, c});
                }
            }
        }

        if (powerupsToDetonate.length > 0) {
            // Detonacja juz zaplanowana albo jej kaskada jeszcze trwa -
            // nie odpalaj drugiej rownolegle; settle kaskady wywola
            // checkWinLossConditions ponownie po zwolnieniu guarda.
            if (endgameDetonationScheduled) return;
            if (typeof setMusicFinale === 'function') setMusicFinale();
            endgameDetonationActive = true;
            endgameDetonationScheduled = true;
            isProcessingSwap = true;
            // Found powerups! Detonate the first one we find and wait for cascade to finish.
            // When processDestruction finishes, it will call checkWinLossConditions again.
            let firstPowerup = powerupsToDetonate[0];
            let pType = getPower(board[firstPowerup.r][firstPowerup.c]);
            let group = { color: 'endgame', coords: [firstPowerup], isColorBombTrigger: false };

            if (pType === 'color') {
                group.isColorBombTrigger = true;
                let targetColor = getBase(board[firstPowerup.r][firstPowerup.c]);
                if (!targetColor) {
                    targetColor = GEM_TYPES[Math.floor(getRand() * GEM_TYPES.length)];
                }
                for(let rr=0; rr<BOARD_SIZE; rr++) {
                    for(let cc=0; cc<BOARD_SIZE; cc++) {
                        if (!coreBoard[rr][cc] && getBase(board[rr][cc]) === targetColor) {
                            group.coords.push({r: rr, c: cc});
                        }
                    }
                }
                board[firstPowerup.r][firstPowerup.c] = targetColor;
            }

            // Pokazujemy przycisk "Pomin", gdy zostalo wiecej niz jeden power-up
            // do zdetonowania - to wtedy czekanie robi sie zauwazalne.
            const skipBtn = document.getElementById('skip-endgame-btn');
            if (skipBtn && powerupsToDetonate.length > 1 && animSpeed === 1) {
                skipBtn.classList.remove('hidden');
            }

            gameSetTimeout(() => {
                processDestruction([group], 1, []);
            }, animDelay(300));
            return; // Stop checking win/loss until this cascade finishes
        }
    }

    if (gameMode === 'story' && currentLevelData) {
        if (isStoryGoalMet()) win = true;
        else if (movesLeft <= 0) lose = true;
    }
    else if (gameMode === 'arcade' || gameMode === 'daily') {
        if (movesLeft <= 0) lose = true;
    }

    if (win) showGameOver(true);
    else if (lose) showGameOver(false);
    else isProcessingSwap = false; 
}

function applyGravity() {
    for (let c = 0; c < BOARD_SIZE; c++) {
        for (let r = BOARD_SIZE - 1; r >= 0; r--) {
            if (board[r][c] === null && !isObstacleCell(r, c)) {
                for (let rAbove = r - 1; rAbove >= 0; rAbove--) {
                    if (board[rAbove][c] !== null && !isObstacleCell(rAbove, c)) {
                        board[r][c] = board[rAbove][c]; board[rAbove][c] = null;
                        const fallingDom = domBoard[rAbove][c]; domBoard[r][c] = fallingDom; domBoard[rAbove][c] = null;
                        updateTilePosition(fallingDom, r, c); break;
                    }
                }
            }
        }
    }
}

function spawnNewGems() {
    const boardElement = document.getElementById('game-board');
    for (let c = 0; c < BOARD_SIZE; c++) {
        for (let r = 0; r < BOARD_SIZE; r++) {
            if (board[r][c] === null && !isObstacleCell(r, c)) {
                const newGem = getRandomGem(); board[r][c] = newGem;
                const tile = document.createElement('div'); applyGemVisuals(tile, r, c);
                attachTileControls(tile);
                // Start nad plansza bez transition, potem spadanie transformem
                // (bez forced reflow przez offsetHeight).
                tile.style.transition = 'none';
                updateTilePosition(tile, r - BOARD_SIZE, c);
                boardElement.appendChild(tile); domBoard[r][c] = tile;
                const drop = () => { tile.style.transition = ''; updateTilePosition(tile, r, c); };
                if (typeof requestAnimationFrame === 'function') {
                    requestAnimationFrame(() => requestAnimationFrame(drop));
                } else {
                    gameSetTimeout(drop, 16);
                }
            }
        }
    }
}

// --- OPTION 1 & 2: HINTS AND SHUFFLING LOGIC ---

// Clones the board to simulate a swap without touching real data
function simulateSwapAndCheckMatch(r1, c1, r2, c2) {
    if (r1 < 0 || r1 >= BOARD_SIZE || c1 < 0 || c1 >= BOARD_SIZE ||
        r2 < 0 || r2 >= BOARD_SIZE || c2 < 0 || c2 >= BOARD_SIZE) return false;
    
    // Cannot swap ice
    if (isObstacleCell(r1, c1) || isObstacleCell(r2, c2)) return false;
    
    let gem1 = board[r1][c1];
    let gem2 = board[r2][c2];
    
    // Any powerup direct swap is a valid move (Epic Combo)
    if (getPower(gem1) !== 'none' && getPower(gem2) !== 'none') return true;
    
    // Color bomb swap is always valid if the other is a base gem
    if ((getPower(gem1) === 'color' && getBase(gem2) !== null) || (getPower(gem2) === 'color' && getBase(gem1) !== null)) return true;

    // Temporarily swap
    board[r1][c1] = gem2;
    board[r2][c2] = gem1;
    
    // Check if matches exist
    let groups = findMatchGroups();
    
    // Revert swap
    board[r1][c1] = gem1;
    board[r2][c2] = gem2;
    
    return groups.length > 0;
}

// Finds all valid moves currently on the board
function getAvailableMoves() {
    let validMoves = [];
    for (let r = 0; r < BOARD_SIZE; r++) {
        for (let c = 0; c < BOARD_SIZE; c++) {
            // Check right neighbor
            if (c < BOARD_SIZE - 1 && simulateSwapAndCheckMatch(r, c, r, c+1)) {
                validMoves.push([{r,c}, {r, c: c+1}]);
            }
            // Check bottom neighbor
            if (r < BOARD_SIZE - 1 && simulateSwapAndCheckMatch(r, c, r+1, c)) {
                validMoves.push([{r,c}, {r: r+1, c}]);
            }
        }
    }
    return validMoves;
}

function checkDeadlockAndShuffle() {
    // Podczas detonacji koncowej (i oczekiwania na nia) nie tasujemy -
    // tasowanie w srodku kaskady detonacji odpalalo rownolegle
    // processDestruction i gra mogla sie zakonczyc z bombami na planszy.
    // Tak samo, gdy gra ma sie wlasnie skonczyc (koniec ruchow / cel Fabuly).
    if (isGameOver || endgameDetonationActive) return;
    if (gameMode !== 'relax' && (movesLeft <= 0 || isStoryGoalMet())) return;
    let moves = getAvailableMoves();
    if (moves.length === 0) {
        // No moves left! Shuffle the board!
        isProcessingSwap = true;
        createFloatingText(3, 3, t('shuffling'), "combo-active");
        playSound('shuffle');
        
        gameSetTimeout(() => {
            shuffleBoard();
        }, 1000);
    }
}

function shuffleBoard() {
    // Timer tasowania mogl zostac zaplanowany, zanim gra weszla w detonacje
    // koncowa - wtedy zamiast tasowac wracamy do sprawdzenia konca gry.
    if (isGameOver) return;
    if (endgameDetonationActive
        || (gameMode !== 'relax' && (movesLeft <= 0 || isStoryGoalMet()))) {
        checkWinLossConditions();
        return;
    }
    // Collect all movable gems
    let movableGems = [];
    for (let r = 0; r < BOARD_SIZE; r++) {
        for (let c = 0; c < BOARD_SIZE; c++) {
            if (!isObstacleCell(r, c) && board[r][c] !== null) {
                movableGems.push(board[r][c]);
            }
        }
    }
    
    // Fisher-Yates shuffle
    for (let i = movableGems.length - 1; i > 0; i--) {
        const j = Math.floor(getRand() * (i + 1));
        [movableGems[i], movableGems[j]] = [movableGems[j], movableGems[i]];
    }
    
    // Put them back
    let i = 0;
    for (let r = 0; r < BOARD_SIZE; r++) {
        for (let c = 0; c < BOARD_SIZE; c++) {
            if (!isObstacleCell(r, c) && board[r][c] !== null) {
                board[r][c] = movableGems[i++];
            }
        }
    }
    
    // Re-render and re-position visually
    createDOMBoard(); 
    
    // Treat shuffle as an ice-breaking action to prevent immediate virus spread
    iceBrokenThisTurn = 1;

    // If the shuffle created matches or STILL has no moves, resolve it
    const matches = findMatchGroups();
    if (matches.length > 0) {
        // Automatically destroy the matches created by shuffle
        gameSetTimeout(() => { processDestruction(matches, 1); }, 500);
    } else {
        // If still no moves after shuffle (very rare), shuffle again
        if (getAvailableMoves().length === 0) {
             gameSetTimeout(shuffleBoard, 500);
        } else if (gameMode !== 'relax' && (movesLeft <= 0 || isStoryGoalMet())) {
             // Po tasowaniu przy koncu gry nie odblokowujemy wejscia gracza
             // bez sprawdzenia konca gry (detonacja / modal).
             checkWinLossConditions();
        } else {
             isProcessingSwap = false;
        }
    }
}