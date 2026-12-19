// visuals.js
function createFloatingText(r, c, text, colorClass = '') {
    const boardElement = document.getElementById('game-board');
    const floatEl = document.createElement('div');
    floatEl.classList.add('floating-text');
    if (colorClass) floatEl.classList.add(colorClass);
    floatEl.innerText = text;
    floatEl.style.top = `${(r * 12.5) + 6.25}%`; 
    floatEl.style.left = `${(c * 12.5) + 6.25}%`;
    boardElement.appendChild(floatEl);
    gameSetTimeout(() => floatEl.remove(), 1200);
}

function getBase(gemStr) { return gemStr ? gemStr.split('-')[0] : null; }
function getPower(gemStr) { return gemStr && gemStr.includes('-') ? gemStr.split('-')[1] : 'none'; }

// ── GRAFIKI SVG PLANSZY (v1.8) ─────────────────────────────────────────────
// Logika gry trzyma te same stringi (emoji z GEM_TYPES + sufiks power-upa);
// zmienia sie tylko renderowanie: owoc to ikona SVG ze sprite'a w index.html,
// bomba/krzyz to odznaka w rogu na tle owocu (kolor nadal widoczny),
// blyskawica zastepuje owoc, lod to polprzezroczysta warstwa nad owocem.
const GEM_ICONS = {
    '🍎': 'icon-apple', '💎': 'icon-gem', '🍇': 'icon-grapes',
    '🍋': 'icon-lemon', '🍒': 'icon-cherry'
};
const GEM_NAMES = {
    en: { '🍎': 'apple', '💎': 'gem', '🍇': 'grapes', '🍋': 'lemon', '🍒': 'cherries',
          bomb: 'bomb', cross: 'cross bomb', color: 'lightning',
          ice: 'in ice', thickIce: 'in thick ice', core: 'Virus Core' },
    pl: { '🍎': 'jabłko', '💎': 'klejnot', '🍇': 'winogrona', '🍋': 'cytryna', '🍒': 'wiśnie',
          bomb: 'bomba', cross: 'krzyż', color: 'błyskawica',
          ice: 'w lodzie', thickIce: 'w grubym lodzie', core: 'rdzeń wirusa' }
};
// Kolory czasteczek dopasowane do owocow.
const GEM_PARTICLE_COLORS = {
    '🍎': ['#ff8a8a', '#e63b3b', '#a11212'],
    '💎': ['#a5f3fc', '#22d3ee', '#0369a1'],
    '🍇': ['#d8b4fe', '#9333ea', '#581c87'],
    '🍋': ['#fef08a', '#facc15', '#ca8a04'],
    '🍒': ['#fda4af', '#e11d48', '#881337'],
    '⚡': ['#fef9c3', '#fde047', '#f97316']
};

function gemIconSvg(iconId, className) {
    return `<svg class="${className}" aria-hidden="true" focusable="false"><use href="#${iconId}"></use></svg>`;
}

function tileAriaLabel(base, power, iceHp, thick) {
    const names = GEM_NAMES[(typeof settings !== 'undefined' && settings.lang === 'pl') ? 'pl' : 'en'];
    let label = power === 'color' ? names.color : (names[base] || '');
    if (power === 'bomb' || power === 'cross') label += ' + ' + names[power];
    if (iceHp > 0) label += ' (' + (thick ? names.thickIce : names.ice) + ')';
    return label;
}

function applyGemVisuals(tileDom, r, c) {
    const gemString = board[r][c];
    const iceHp = iceBoard[r] ? iceBoard[r][c] : 0;
    const core = coreBoard[r] ? coreBoard[r][c] : null;

    tileDom.className = 'tile';
    if (tileDom.setAttribute) tileDom.setAttribute('role', 'gridcell');

    // Rdzen wirusa (v1.5): pulsujacy kafelek z licznikiem do zarazenia.
    // Klejnot pod nim jest ukryty i nie bierze udzialu w grze.
    if (core) {
        tileDom.classList.add('frozen', 'virus-core');
        if (core.hp <= 1) tileDom.classList.add('core-cracked');
        if (core.counter === 1) tileDom.classList.add('core-warning');
        const names = GEM_NAMES[(typeof settings !== 'undefined' && settings.lang === 'pl') ? 'pl' : 'en'];
        tileDom.setAttribute('aria-label', `${names.core}, ${core.counter}`);
        tileDom.innerHTML = gemIconSvg('icon-core', 'core-icon')
            + `<span class="core-counter">${core.counter}</span>`;
        return;
    }

    if (!gemString) {
        tileDom.textContent = '';
        tileDom.removeAttribute && tileDom.removeAttribute('aria-label');
        return;
    }
    const base = getBase(gemString);
    const power = getPower(gemString);
    const thick = !!(thickIceBoard[r] && thickIceBoard[r][c]);

    if (iceHp > 0) {
        tileDom.classList.add('frozen');
        if (thick) {
            tileDom.classList.add('thick-ice');
            if (iceHp === 1) tileDom.classList.add('ice-cracked');
        }
    }

    tileDom.setAttribute('aria-label', tileAriaLabel(base, power, iceHp, thick));

    let html;
    if (power === 'color') {
        tileDom.classList.add('power-color');
        html = gemIconSvg('icon-bolt', 'gem-icon gem-icon-bolt');
    } else {
        html = gemIconSvg(GEM_ICONS[base] || 'icon-gem', 'gem-icon');
        if (power === 'bomb') {
            tileDom.classList.add('power-bomb');
            html += gemIconSvg('icon-bomb', 'power-badge');
        } else if (power === 'cross') {
            tileDom.classList.add('power-cross');
            html += gemIconSvg('icon-cross', 'power-badge');
        }
    }
    if (iceHp > 0) {
        const iceIcon = thick
            ? (iceHp === 1 ? 'icon-thick-ice-cracked' : 'icon-thick-ice')
            : 'icon-ice';
        html += gemIconSvg(iceIcon, 'ice-overlay');
    }
    tileDom.innerHTML = html;
}

// ── CZASTECZKI I EFEKTY (v1.8) ─────────────────────────────────────────────
// Czysto wizualne: elementy DOM animowane transform/opacity (WAAPI), usuwane
// po animacji. Nie dotykaja timerow ani logiki gry; przy „Przyspiesz”
// (animSpeed > 1) jest ich mniej i zyja krocej, przy prefers-reduced-motion
// nie powstaja wcale.
function prefersReducedMotion() {
    try {
        return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
            && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) { return false; }
}

let particleBudget = 0; // licznik zywych czasteczek — sufit wydajnosci

function spawnParticles(r, c, colors, count, opts = {}) {
    if (prefersReducedMotion()) return 0;
    const boardElement = document.getElementById('game-board');
    if (!boardElement || !boardElement.appendChild) return 0;
    const speed = (typeof animSpeed !== 'undefined' && animSpeed > 1) ? animSpeed : 1;
    let n = Math.max(1, Math.round(count / speed));
    n = Math.min(n, Math.max(0, 72 - particleBudget)); // sufit 72 (v2.0)
    const spread = opts.spread || 0.55;      // zasieg w jednostkach kafelka
    const size = opts.size || 0.11;          // rozmiar w jednostkach kafelka
    const duration = (opts.duration || 520) / speed;
    // Rozmiar kafelka liczony RAZ przed petla — clientWidth w petli po
    // appendChild wymuszal reflow przy kazdej czasteczce (klatkowanie).
    const tilePx = (boardElement.clientWidth || 512) / 8;
    let spawned = 0;
    for (let i = 0; i < n; i++) {
        const el = document.createElement('div');
        el.className = 'particle' + (opts.shard ? ' particle-shard' : '');
        el.style.left = `${(c * 12.5) + 6.25}%`;
        el.style.top = `${(r * 12.5) + 6.25}%`;
        el.style.width = `${size * 12.5}%`;
        el.style.height = `${size * 12.5}%`;
        el.style.background = colors[Math.floor(Math.random() * colors.length)];
        boardElement.appendChild(el);
        particleBudget++;
        spawned++;
        const angle = Math.random() * Math.PI * 2;
        const dist = (0.25 + Math.random() * spread) * tilePx;
        const dx = Math.cos(angle) * dist;
        const dy = Math.sin(angle) * dist - tilePx * 0.35;
        let doneCalled = false;
        const done = () => {
            if (doneCalled) return;
            doneCalled = true;
            particleBudget = Math.max(0, particleBudget - 1);
            el.remove && el.remove();
        };
        if (typeof el.animate === 'function') {
            const anim = el.animate([
                { transform: 'translate(-50%, -50%) scale(1) rotate(0deg)', opacity: 1 },
                { transform: `translate(calc(-50% + ${dx.toFixed(1)}px), calc(-50% + ${(dy + tilePx * 0.55).toFixed(1)}px)) scale(0.25) rotate(${(Math.random() * 260 - 130).toFixed(0)}deg)`, opacity: 0 }
            ], { duration: duration * (0.7 + Math.random() * 0.6), easing: 'cubic-bezier(0.17, 0.67, 0.35, 1)' });
            if (anim) { anim.onfinish = done; anim.oncancel = done; }
            else gameSetTimeout(done, duration);
        } else {
            gameSetTimeout(done, duration);
        }
    }
    return spawned;
}

function spawnShockwave(r, c, color) {
    if (prefersReducedMotion()) return;
    if (particleBudget >= 72) return;
    particleBudget++;
    const boardElement = document.getElementById('game-board');
    if (!boardElement || !boardElement.appendChild) return;
    const speed = (typeof animSpeed !== 'undefined' && animSpeed > 1) ? animSpeed : 1;
    const el = document.createElement('div');
    el.className = 'shockwave';
    el.style.left = `${(c * 12.5) + 6.25}%`;
    el.style.top = `${(r * 12.5) + 6.25}%`;
    if (color) el.style.borderColor = color;
    boardElement.appendChild(el);
    let doneCalled = false;
    const done = () => {
        if (doneCalled) return;
        doneCalled = true;
        particleBudget = Math.max(0, particleBudget - 1);
        el.remove && el.remove();
    };
    if (typeof el.animate === 'function') {
        const anim = el.animate([
            { transform: 'translate(-50%, -50%) scale(0.25)', opacity: 0.9 },
            { transform: 'translate(-50%, -50%) scale(2.6)', opacity: 0 }
        ], { duration: 420 / speed, easing: 'ease-out' });
        if (anim) { anim.onfinish = done; anim.oncancel = done; }
        else gameSetTimeout(done, 420 / speed);
    } else gameSetTimeout(done, 420 / speed);
}

function shakeBoard() {
    if (prefersReducedMotion()) return;
    const boardElement = document.getElementById('game-board');
    if (!boardElement || !boardElement.classList) return;
    boardElement.classList.remove('board-shake');
    void boardElement.offsetWidth; // restart animacji
    boardElement.classList.add('board-shake');
    gameSetTimeout(() => boardElement.classList.remove('board-shake'), 320);
}

// Efekty zniszczenia kaskady: czasteczki w kolorze owocu, wiekszy wybuch
// z fala przy bombie/krzyzu, blysk przy blyskawicy, pierscien przy combo.
// destroyed: [{r, c, gem}] — gem sprzed wyzerowania planszy.
function spawnDestructionEffects(destroyed, comboMultiplier) {
    if (!destroyed || destroyed.length === 0 || prefersReducedMotion()) return;
    let bigBlast = false;
    destroyed.forEach(({ r, c, gem }) => {
        const base = getBase(gem);
        const power = getPower(gem);
        const colors = GEM_PARTICLE_COLORS[base] || GEM_PARTICLE_COLORS['⚡'];
        if (power === 'bomb' || power === 'cross') {
            bigBlast = true;
            spawnParticles(r, c, ['#fef9c3', '#facc15', '#f97316', '#ef4444'], 18,
                { spread: 1.15, size: 0.14, duration: 620 });
            spawnShockwave(r, c, power === 'bomb' ? 'rgba(250,204,21,0.85)' : 'rgba(249,115,22,0.85)');
        } else if (power === 'color') {
            spawnParticles(r, c, GEM_PARTICLE_COLORS['⚡'], 16,
                { spread: 1.0, size: 0.12, duration: 560 });
            spawnShockwave(r, c, 'rgba(253,224,71,0.9)');
        } else {
            spawnParticles(r, c, colors, 6, { spread: 0.6, size: 0.10, duration: 500 });
        }
    });
    if (bigBlast) shakeBoard();
    if (comboMultiplier >= 2) {
        const centerR = destroyed.reduce((a, d) => a + d.r, 0) / destroyed.length;
        const centerC = destroyed.reduce((a, d) => a + d.c, 0) / destroyed.length;
        spawnShockwave(centerR, centerC, 'rgba(45,212,191,0.8)');
        spawnParticles(centerR, centerC, ['#99f6e4', '#2dd4bf', '#facc15'],
            8 + comboMultiplier * 3, { spread: 0.9, size: 0.11, duration: 600 });
    }
}

// Odlamki lodu / iskry rdzenia po trafieniu przeszkody.
function spawnObstacleEffects(r, c, kind, destroyed) {
    if (prefersReducedMotion()) return;
    if (kind === 'core') {
        spawnParticles(r, c, ['#bbf7d0', '#22c55e', '#14532d'], destroyed ? 20 : 8,
            { spread: destroyed ? 1.1 : 0.6, size: 0.12, duration: 580 });
        if (destroyed) { spawnShockwave(r, c, 'rgba(74,222,128,0.9)'); shakeBoard(); }
    } else {
        spawnParticles(r, c, ['#f0f9ff', '#bae6fd', '#38bdf8'], destroyed ? 14 : 7,
            { spread: 0.75, size: 0.11, duration: 540, shard: true });
    }
}

function createDOMBoard() {
    const boardElement = document.getElementById('game-board');
    boardElement.innerHTML = '';
    particleBudget = 0; // reset budzetu: restart w trakcie wybuchu nie kurczy go
    domBoard = [];

    for (let r = 0; r < BOARD_SIZE; r++) {
        let domRow = [];
        for (let c = 0; c < BOARD_SIZE; c++) {
            const tile = document.createElement('div');
            applyGemVisuals(tile, r, c);
            attachTileControls(tile);
            boardElement.appendChild(tile);
            domRow.push(tile);
            updateTilePosition(tile, r, c);
        }
        domBoard.push(domRow);
    }
    if (typeof renderKbCursor === 'function') renderKbCursor();
}

// Pozycjonowanie transformem (v2.0 etap 1): top/left wymuszaly layout+paint
// co klatke przy spadaniu. Kafelek ma szerokosc plansza/8 - 5px i margin
// 2.5px, wiec krok o jedno pole to translate o (100% + 5px) wlasnej
// szerokosci. --tx/--ty pozwalaja animacjom (shake, spawn-pop...) zachowac
// pozycje zamiast skakac do lewego gornego rogu.
function updateTilePosition(tileDom, row, col) {
    if (!tileDom) return;
    tileDom.dataset.row = row;
    tileDom.dataset.col = col;
    const tx = `calc(${col} * (100% + 5px))`;
    const ty = `calc(${row} * (100% + 5px))`;
    if (tileDom.style.setProperty) {
        tileDom.style.setProperty('--tx', tx);
        tileDom.style.setProperty('--ty', ty);
    }
    tileDom.style.transform = `translate(${tx}, ${ty})`;
}

function updateScoreUI(currentCombo) {
    if (typeof updateMusicMode === 'function') updateMusicMode();
    document.getElementById('score-display').innerText = score;
    
    const comboElement = document.getElementById('combo-display');
    comboElement.innerText = `${currentCombo}x`;
    if (currentCombo > 1) comboElement.classList.add('combo-active');
    else comboElement.classList.remove('combo-active');
    
    const movesElement = document.getElementById('moves-display');
    if (gameMode === 'relax') {
        movesElement.innerText = "∞";
        movesElement.classList.remove('low-moves');
    } else {
        movesElement.innerText = movesLeft;
        if (movesLeft <= 5 && movesLeft > 0) movesElement.classList.add('low-moves');
        else movesElement.classList.remove('low-moves');
    }
    
    if ((gameMode === 'story' || gameMode === 'daily') && currentLevelData) {
        let goalText = "";
        
        if (currentLevelData.targetScore > 0) {
            goalText += `${score}/${currentLevelData.targetScore} `;
        }
        
        if ((currentLevelData.coreCount || 0) > 0) {
            goalText += `🦠 ${coresTotal - coresRemaining}/${coresTotal}`;
        } else if (currentLevelData.targetIce > 0) {
            let totalIceEverExisted = currentLevelData.targetIce + (currentLevelData.virusSpawned || 0);
            let iceDestroyed = totalIceEverExisted - iceRemaining;
            if (iceDestroyed < 0) iceDestroyed = 0; 
            goalText += `🧊 ${iceDestroyed}/${totalIceEverExisted}`;
        }
        
        document.getElementById('goal-display').innerText = goalText;
    }
}

function showGameOver(isVictory = false) {
    if (typeof stopMusic === 'function') stopMusic();
    isGameOver = true;
    isProcessingSwap = true;
    // Detonacja koncowa dobiegla konca - wynik (z punktami z detonacji)
    // dopiero teraz trafia do gwiazdek/rekordu ponizej.
    endgameDetonationActive = false;
    endgameDetonationScheduled = false;
    endgameConversionActive = false;
    endgameConversionDone = false;
    // Zapas ruchow sprzed konwersji na bomby - do gwiazdek/rekordu ponizej.
    const movesForRecord = movesBeforeEndgameConversion !== null
        ? movesBeforeEndgameConversion : movesLeft;
    movesBeforeEndgameConversion = null;
    
    // Detonacja skonczona - chowamy "Przyspiesz" i wracamy do normalnego tempa.
    animSpeed = 1;
    const skipBtn = document.getElementById('skip-endgame-btn');
    if (skipBtn) skipBtn.classList.add('hidden');
    
    const modal = document.getElementById('game-over-modal');
    const title = document.getElementById('end-title');
    const subtitle = document.getElementById('end-subtitle');
    const recordMsg = document.getElementById('new-record-msg');
    const playBtn = document.getElementById('play-again-btn');
    const nextBtn = document.getElementById('next-level-btn');
    
    document.getElementById('final-score-display').innerText = score;
    recordMsg.classList.add('hidden');
    nextBtn.classList.add('hidden');
    playBtn.classList.remove('hidden');
    const starsDisplay = document.getElementById('level-stars-display');
    const levelBestDisplay = document.getElementById('level-best-display');
    const mapBtn = document.getElementById('level-map-btn');
    const shareBtn = document.getElementById('share-daily-btn');
    if (starsDisplay) starsDisplay.classList.add('hidden');
    if (levelBestDisplay) levelBestDisplay.classList.add('hidden');
    if (mapBtn) mapBtn.classList.toggle('hidden', gameMode !== 'story');
    if (shareBtn) shareBtn.classList.toggle('hidden', gameMode !== 'daily');
    if (typeof cancelActiveBooster === 'function') cancelActiveBooster();
    
    if (gameMode === 'arcade') {
        playSound('lose');
        title.innerText = t('out_of_moves');
        title.style.color = "#e74c3c";
        if (score > bestScore) {
            bestScore = score;
            try { localStorage.setItem('match3_bestScore', bestScore); } catch (e) {}
            document.getElementById('best-display').innerText = bestScore;
            recordMsg.classList.remove('hidden');
            launchConfetti();
        }
        recordGameStat('arcade', score);
        if (score > 0) {
            submitScore(getNick(), score, 'arcade');
        }
    } else if (gameMode === 'story') {
        if (isVictory) {
            playSound('win');
            title.innerText = t('level_complete');
            title.style.color = "#2ecc71";
            subtitle.innerText = t('awesome_job');
            launchConfetti();
            recordGameStat('story', score, true);

            // v1.4: gwiazdki za tę próbę + rekord poziomu (tylko w górę).
            const result = recordLevelResult(currentLevelData, score, movesForRecord);
            if (result.stars > 0) gameSetTimeout(() => playSound('star'), 650);
            if (starsDisplay) {
                starsDisplay.innerText = starsText(result.stars);
                starsDisplay.classList.remove('hidden');
            }
            if (levelBestDisplay) {
                levelBestDisplay.innerText = `${t('level_best')}: ${result.record.bestScore}`
                    + (result.isNewBest ? ' 🎉' : '');
                levelBestDisplay.classList.remove('hidden');
            }

            // Odblokowanie następnego poziomu. Powtarzanie starego poziomu
            // niczego nie cofa, a ukończenie finału nie wyrzuca poza listę.
            if (currentLevelData.id >= unlockedLevel && currentLevelData.id < STORY_LEVELS.length) {
                unlockedLevel = currentLevelData.id + 1;
                if (unlockedLevel > maxLevelReached) maxLevelReached = unlockedLevel;
                saveCampaignProgress();
            }
            if (typeof updateCampaignUI === 'function') updateCampaignUI();
            // Osiągnięcia po wygranej (odznaki, bez nagród boosterowych).
            if (typeof checkAchievements === 'function') checkAchievements();

            if (currentLevelData.id < STORY_LEVELS.length) {
                nextBtn.classList.remove('hidden');
                // "Zagraj Ponownie" zostaje widoczne — można od razu
                // poprawiać gwiazdki na tym samym poziomie.
            } else {
                subtitle.innerText = t('you_beat');
            }
        } else {
            playSound('lose');
            title.innerText = t('level_failed');
            title.style.color = "#e74c3c";
            subtitle.innerText = t('ran_out');
        }
    }
    
    if (gameMode === 'daily') {
        playSound('win');
        title.innerText = t('daily_complete');
        title.style.color = '#e67e22';
        subtitle.innerText = t('daily_complete_sub');
        launchConfetti();
        markDailyPlayed(score);
        recordGameStat('daily', score);
        // v1.6: seria dni, nagroda-booster i osiągnięcia Daily.
        if (typeof onDailyCompleted === 'function') onDailyCompleted();
        if (typeof updateDailyStatus === 'function') updateDailyStatus();
        submitScore(getNick(), score, 'daily');
    }

    if (typeof announce === 'function') {
        announce(`${title.innerText} ${t('announce_score')}: ${score}`);
    }
    if (typeof openModal === 'function') openModal('game-over-modal');
    else modal.classList.remove('hidden');
}
// ── CONFETTI ──────────────────────────────────────────────────────
function launchConfetti() {
    if (prefersReducedMotion()) return; // v2.0 etap 2
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    canvas.style.display = 'block';

    const colors = ['#e74c3c','#2ecc71','#3498db','#f39c12','#9b59b6','#1abc9c','#e67e22'];
    const pieces = Array.from({length: 120}, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * -canvas.height,
        w: 8 + Math.random() * 8,
        h: 5 + Math.random() * 5,
        color: colors[Math.floor(Math.random() * colors.length)],
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.2,
        vx: (Math.random() - 0.5) * 3,
        vy: 2 + Math.random() * 4
    }));

    let frame = 0;
    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        pieces.forEach(p => {
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.angle);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.w/2, -p.h/2, p.w, p.h);
            ctx.restore();
            p.x += p.vx; p.y += p.vy; p.angle += p.spin;
        });
        frame++;
        if (frame < 180) requestAnimationFrame(draw);
        else canvas.style.display = 'none';
    }
    draw();
}
