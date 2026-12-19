// audio.js — syntezator efektów i muzyki (v1.9, bez zewnętrznych assetów).
// Architektura: master gain -> kompresor -> wyjście; równolegle
// delay-pogłos. Kompresor trzyma nakładające się kaskady w ryzach,
// żeby przy wielu wybuchach naraz nie zrobiła się „pijana orkiestra”.
let audioCtx = null;
let audioMaster = null;
const lastSoundAt = {}; // throttle identycznych efektów w tej samej kaskadzie

function initAudio() {
    if (typeof settings !== 'undefined' && !settings.sound && !settings.music) return;
    try {
        if (!audioCtx) {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return;
            audioCtx = new AC();
            const comp = audioCtx.createDynamicsCompressor();
            comp.threshold.value = -18;
            comp.ratio.value = 6;
            comp.connect(audioCtx.destination);
            audioMaster = audioCtx.createGain();
            audioMaster.gain.value = 0.85;
            audioMaster.connect(comp);
            // Pogłos z delay + sprzężenie zwrotne.
            const delay = audioCtx.createDelay(1);
            delay.delayTime.value = 0.16;
            const fb = audioCtx.createGain();
            fb.gain.value = 0.32;
            const wet = audioCtx.createGain();
            wet.gain.value = 0.18;
            const filt = audioCtx.createBiquadFilter();
            filt.type = 'lowpass';
            filt.frequency.value = 3200;
            audioMaster.connect(delay);
            delay.connect(filt);
            filt.connect(fb);
            fb.connect(delay);
            filt.connect(wet);
            wet.connect(comp);
        }
        if (audioCtx.state === 'suspended') audioCtx.resume();
    } catch (e) { /* audio to dodatek — gra działa bez niego */ }
    updateMusicMode();
}

function audioTone(freq, dur, type = 'sine', vol = 0.25, slideTo = null, delay = 0, when = null) {
    if (!audioCtx || !audioMaster) return;
    const t = (when !== null ? when : audioCtx.currentTime) + delay;
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(audioMaster);
    o.start(t);
    o.stop(t + dur + 0.05);
}

function audioNoise(dur, vol = 0.3, filterFreq = 1000, q = 1, delay = 0, filterType = 'lowpass', slideTo = null, when = null) {
    if (!audioCtx || !audioMaster) return;
    const t = (when !== null ? when : audioCtx.currentTime) + delay;
    const len = Math.max(1, Math.floor(audioCtx.sampleRate * dur));
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 1.4);
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    const f = audioCtx.createBiquadFilter();
    f.type = filterType;
    f.frequency.setValueAtTime(filterFreq, t);
    if (slideTo) f.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), t + dur);
    f.Q.value = q;
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f);
    f.connect(g);
    g.connect(audioMaster);
    src.start(t);
}

function playSound(type, combo = 1) {
    if (typeof settings !== 'undefined' && !settings.sound) return;
    if (!audioCtx || !audioMaster) return;
    // Te same wybuchy w jednej kaskadzie nie nakładają się w kółko.
    const nowMs = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    const minGap = { bomb: 70, cross: 70, bolt: 90, iceCrack: 60, iceBreak: 60, coreHit: 80 }[type] || 0;
    if (minGap && lastSoundAt[type] && nowMs - lastSoundAt[type] < minGap) return;
    lastSoundAt[type] = nowMs;
    try {
        switch (type) {
            case 'match': {
                if (combo >= 4) {
                    [523, 659, 784, 1047, 1319, 1568, 2093].forEach((f, i) => audioTone(f, 0.38, 'triangle', 0.22, null, i * 0.055));
                    audioTone(131, 0.7, 'sine', 0.16);
                    audioNoise(0.5, 0.07, 6500, 1, 0.08, 'highpass');
                } else if (combo >= 2) {
                    [523, 659, 784, 1047].forEach((f, i) => audioTone(f, 0.3, 'triangle', 0.22, null, i * 0.06));
                    audioTone(262, 0.4, 'sine', 0.12);
                } else {
                    [659, 880, 1175].forEach((f, i) => audioTone(f, 0.28, 'triangle', 0.22, null, i * 0.05));
                    audioNoise(0.18, 0.05, 7000, 1, 0.02, 'highpass');
                }
                break;
            }
            case 'bomb':
            case 'explosion':
                audioNoise(0.85, 0.55, 1100, 1, 0, 'lowpass', 60);
                audioTone(130, 0.8, 'sine', 0.55, 32);
                audioTone(65, 0.9, 'triangle', 0.4, 28, 0.02);
                audioNoise(0.3, 0.18, 3500, 2, 0, 'bandpass', 500);
                break;
            case 'cross':
                audioNoise(0.6, 0.45, 1600, 2, 0, 'bandpass', 250);
                audioTone(220, 0.55, 'sawtooth', 0.16, 55);
                audioTone(880, 0.4, 'square', 0.07, 180, 0.03);
                audioTone(110, 0.6, 'sine', 0.35, 40);
                break;
            case 'bolt':
            case 'electric':
                audioNoise(0.55, 0.32, 5200, 4, 0, 'highpass');
                audioTone(2000, 0.5, 'sawtooth', 0.13, 240);
                [0, 0.07, 0.14, 0.22].forEach(d => audioNoise(0.1, 0.2, 7500, 6, d, 'highpass'));
                audioTone(1568, 0.4, 'sine', 0.1, 2093, 0.18);
                break;
            case 'iceCrack':
            case 'ice':
                audioNoise(0.2, 0.32, 3400, 8, 0, 'bandpass');
                audioNoise(0.16, 0.24, 5200, 10, 0.06, 'bandpass');
                audioTone(2400, 0.22, 'sine', 0.06, 1800, 0.03);
                break;
            case 'iceBreak':
                audioNoise(0.5, 0.38, 2800, 3, 0, 'bandpass', 700);
                [1700, 2300, 3000, 3800].forEach((f, i) => audioTone(f, 0.32, 'sine', 0.09, null, i * 0.05));
                break;
            case 'coreHit':
                audioTone(233, 0.3, 'square', 0.16, 155);
                audioNoise(0.25, 0.22, 750, 2, 0, 'bandpass');
                audioTone(117, 0.35, 'sine', 0.2, 80);
                break;
            case 'coreDestroy':
                audioNoise(1, 0.55, 1100, 1, 0, 'lowpass', 50);
                audioTone(98, 1, 'sine', 0.55, 28);
                [392, 523, 659, 784].forEach((f, i) => audioTone(f, 0.5, 'triangle', 0.2, null, 0.18 + i * 0.1));
                break;
            case 'coreWarn':
                [0, 0.22].forEach(d => {
                    audioTone(880, 0.16, 'square', 0.12, null, d);
                    audioTone(1175, 0.16, 'square', 0.07, null, d);
                });
                break;
            case 'virus':
                audioTone(311, 0.55, 'sawtooth', 0.15, 138);
                audioTone(208, 0.55, 'sawtooth', 0.11, 98, 0.06);
                audioNoise(0.4, 0.06, 500, 3, 0.05, 'bandpass');
                break;
            case 'swap':
                audioNoise(0.2, 0.14, 1100, 2, 0, 'bandpass', 2600);
                audioTone(520, 0.16, 'sine', 0.08, 700);
                break;
            case 'select':
                audioTone(740, 0.12, 'sine', 0.16, 920);
                audioTone(1480, 0.1, 'sine', 0.05, null, 0.02);
                break;
            case 'error':
                audioTone(185, 0.28, 'square', 0.15, 138);
                audioTone(139, 0.28, 'square', 0.1, 104, 0.04);
                break;
            case 'booster':
                [440, 554, 659, 880, 1109].forEach((f, i) => audioTone(f, 0.3, 'triangle', 0.22, null, i * 0.055));
                break;
            case 'hammer':
                audioNoise(0.4, 0.5, 650, 1, 0, 'lowpass', 80);
                audioTone(98, 0.4, 'sine', 0.5, 36);
                audioNoise(0.12, 0.2, 2800, 3, 0, 'bandpass');
                break;
            case 'moves':
                [523, 659, 784, 1047, 1319].forEach((f, i) => audioTone(f, 0.34, 'sine', 0.22, null, i * 0.07));
                break;
            case 'spawn':
                audioTone(494, 0.26, 'sine', 0.22, 988);
                audioNoise(0.16, 0.1, 3200, 4, 0.1, 'highpass');
                audioTone(1480, 0.2, 'sine', 0.08, null, 0.12);
                break;
            case 'shuffle':
                for (let i = 0; i < 8; i++) audioNoise(0.1, 0.13, 800 + i * 320, 3, i * 0.07, 'bandpass');
                break;
            case 'star':
                [1319, 1760, 2217].forEach((f, i) => audioTone(f, 0.45, 'sine', 0.2, null, i * 0.09));
                break;
            case 'win':
                [523, 659, 784, 1047].forEach((f, i) => audioTone(f, 0.55, 'triangle', 0.27, null, i * 0.14));
                audioTone(1319, 0.9, 'sine', 0.22, null, 0.58);
                audioTone(262, 1, 'sine', 0.14, null, 0.1);
                break;
            case 'lose':
            case 'gameover':
                [392, 330, 262, 196].forEach((f, i) => audioTone(f, 0.55, 'triangle', 0.25, null, i * 0.18));
                audioTone(98, 0.9, 'sine', 0.16, null, 0.55);
                break;
            case 'click':
                audioTone(620, 0.1, 'triangle', 0.16, 780);
                break;
        }
    } catch (e) { /* efekt nie może wywrócić gry */ }
}

// ── MUZYKA W TLE (v1.9) ────────────────────────────────────────────────────
// Progresja 16 taktów w a-moll: Am F C G | Am F Dm E | Am Em F G | Am Dm F E
// (demo miało 8 taktów; Michał prosił o parę taktów więcej, żeby pętla
// mniej męczyła). Trzy tryby: normal / low (kończą się ruchy) / finale
// (konwersja ruchów i detonacja końcowa). Głośność wyraźnie pod efektami.
const MUSIC_CHORDS = [
    [110, 220, 261.63, 329.63],   // Am
    [87.31, 174.61, 220, 261.63], // F
    [130.81, 196, 261.63, 329.63],// C
    [98, 196, 246.94, 293.66],    // G
    [110, 220, 261.63, 329.63],   // Am
    [87.31, 174.61, 220, 349.23], // F
    [73.42, 146.83, 220, 293.66], // Dm
    [82.41, 164.81, 207.65, 246.94], // E
    [110, 220, 261.63, 329.63],   // Am
    [82.41, 164.81, 196, 246.94], // Em
    [87.31, 174.61, 220, 261.63], // F
    [98, 196, 246.94, 293.66],    // G
    [110, 220, 261.63, 329.63],   // Am
    [73.42, 146.83, 220, 293.66], // Dm
    [87.31, 174.61, 220, 349.23], // F
    [82.41, 164.81, 207.65, 246.94], // E
];
const MUSIC_TEMPOS = { normal: 250, low: 185, finale: 150 };
let musicWanted = false;   // czy trwa rozgrywka (menu/koniec gry = false)
let musicFinale = false;   // konwersja ruchów / detonacja końcowa
let musicMode = null;      // aktualny tryb pętli
let musicTimer = null;
let musicStep = 0;
let musicGeneration = 0; // token petli: stary tick po restarcie/menu = no-op

function desiredMusicMode() {
    if (musicFinale) return 'finale';
    if ((gameMode === 'story' || gameMode === 'arcade' || gameMode === 'daily')
        && movesLeft <= 5 && movesLeft > 0) return 'low';
    return 'normal';
}

// Lookahead scheduler (v2.0 etap 2): kroki planowane z wyprzedzeniem
// na zegarze AudioContext, wiec zajety watek glowny nie powoduje jittera
// tempa. Timer tylko doglada kolejki co 25 ms.
let musicNextStepTime = 0;
const MUSIC_LOOKAHEAD_S = 0.12;

function scheduleMusicStep(step, when) {
    try {
        const bar = Math.floor(step / 8) % MUSIC_CHORDS.length;
        const chord = MUSIC_CHORDS[bar];
        const s = step % 8;
        if (s === 0) audioTone(chord[0], 1.9, 'sine', musicMode === 'finale' ? 0.2 : 0.15, null, 0, when);
        if (musicMode === 'normal') {
            if (s % 2 === 0) audioTone(chord[1 + (s / 2) % 3], 0.5, 'triangle', 0.07, null, 0, when);
            if (s === 4) audioNoise(0.05, 0.015, 6000, 1, 0, 'highpass', null, when);
        } else if (musicMode === 'low') {
            audioTone(chord[1 + s % 3], 0.32, 'triangle', 0.08, null, 0, when);
            if (s % 2 === 0) audioTone(chord[0] * 2, 0.25, 'sine', 0.1, null, 0, when);
            if (s % 4 === 2) audioNoise(0.06, 0.035, 6500, 1, 0, 'highpass', null, when);
            if (bar >= MUSIC_CHORDS.length - 2 && s === 0) audioTone(880, 0.3, 'square', 0.045, null, 0, when);
        } else if (musicMode === 'finale') {
            audioTone(chord[1 + s % 3] * 2, 0.3, 'triangle', 0.09, null, 0, when);
            if (s % 2 === 0) audioTone(chord[0] * 2, 0.3, 'sine', 0.13, null, 0, when);
            audioNoise(0.05, 0.04, 7000, 1, 0, 'highpass', null, when);
            if (s === 0) [0, 1, 2].forEach(i => audioTone(chord[1 + i] * 2, 0.7, 'triangle', 0.06, null, i * 0.03, when));
        }
    } catch (e) { /* muzyka nie może wywrócić gry */ }
}

function musicScheduler(generation) {
    if (generation !== undefined && generation !== musicGeneration) return;
    musicTimer = null;
    if (!musicWanted || !musicMode) return;
    if (typeof settings !== 'undefined' && !settings.music) return;
    if (!audioCtx || !audioMaster) return;
    // Po dluzszej przerwie (karta w tle) nie nadrabiamy zaleglych krokow.
    if (musicNextStepTime < audioCtx.currentTime - 0.25) {
        musicNextStepTime = audioCtx.currentTime + 0.05;
    }
    while (musicNextStepTime < audioCtx.currentTime + MUSIC_LOOKAHEAD_S) {
        scheduleMusicStep(musicStep, musicNextStepTime);
        musicStep++;
        musicNextStepTime += MUSIC_TEMPOS[musicMode] / 1000;
    }
    const gen = musicGeneration;
    musicTimer = setTimeout(() => musicScheduler(gen), 25);
}
// Zgodnosc wsteczna nazwy (testy/stare wywolania).
function musicTick(generation) { musicScheduler(generation); }

// Synchronizuje pętlę ze stanem gry. Wołane przy starcie gry, zmianie
// liczby ruchów (updateScoreUI), boosterze +5, ustawieniach i initAudio.
function updateMusicMode() {
    if (!musicWanted) return;
    const mode = desiredMusicMode();
    if (mode !== musicMode) {
        musicMode = mode;
        // Zmiana tempa od następnego kroku; przy wejściu w finale
        // restartujemy takt, żeby akcent wszedł od razu.
        if (mode === 'finale') { musicStep = 0; musicNextStepTime = 0; }
    }
    if (typeof settings !== 'undefined' && !settings.music) {
        if (musicTimer) { clearTimeout(musicTimer); musicTimer = null; }
        return;
    }
    if (audioCtx && audioMaster && !musicTimer) musicScheduler();
}

function startMusicForGame() {
    musicGeneration++;
    musicWanted = true;
    musicFinale = false;
    musicMode = null;
    musicStep = 0;
    musicNextStepTime = 0;
    if (musicTimer) { clearTimeout(musicTimer); musicTimer = null; }
    updateMusicMode();
}

function setMusicFinale() {
    musicFinale = true;
    updateMusicMode();
}

function stopMusic() {
    musicGeneration++;
    musicWanted = false;
    musicFinale = false;
    musicMode = null;
    if (musicTimer) { clearTimeout(musicTimer); musicTimer = null; }
}
