// leaderboard.js
const JSONBIN_BIN_ID = '69ab414d43b1c97be9bb547b';
// Access Key (READ + UPDATE only — no DELETE, no CREATE).
// Nadal widoczny publicznie, ale nie pozwala skasowac bina ani grzebac w koncie.
// Docelowo: proxy serwerowe, zeby klucz w ogole nie trafial do klienta.
const JSONBIN_API_KEY = '$2a$10$UfCIixC6Mw9g7rX0XQoky.8JK8nFRBbFrdR2NF/coON/fBdonsDcK';
const JSONBIN_URL = `https://api.jsonbin.io/v3/b/${JSONBIN_BIN_ID}`;

function normalizeNick(value) {
    return String(value ?? '').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 20);
}
let playerNick = '';
try { playerNick = normalizeNick(localStorage.getItem('gemvirus_nick')); } catch (e) {}

// Zabezpieczenie XSS: zamienia znaki specjalne HTML na ich bezpieczne odpowiedniki,
// dzieki czemu nick gracza jest zawsze wyswietlany jako TEKST, a nigdy wykonywany
// jako kod. Uzywac ZAWSZE przy wstawianiu danych od gracza do innerHTML.
function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"'`=\/]/g, ch => ({
        '&': '&amp;',  '<': '&lt;',   '>': '&gt;',
        '"': '&quot;', "'": '&#39;',  '`': '&#96;',
        '=': '&#61;',  '/': '&#47;'
    })[ch]);
}

// Wynik moze przyjsc z sieci jako tekst - wymuszamy liczbe, zeby uniknac bledu
// przy formatowaniu i zeby nikt nie przemycil kodu w polu ze wynikiem.
function formatScore(value) {
    const n = Number(value);
    return Number.isFinite(n) ? n.toLocaleString() : '0';
}

function getNick() { return playerNick; }

// Modal nicka (v2.0 etap 2): pierwszy raz (wymagany do Arcade/Daily,
// Esc/Anuluj = powrot bez startu gry) oraz edycja istniejacego nicka
// z ustawien (Anuluj zostawia stary). Handlery przez onclick/onkeydown,
// zeby nie kumulowaly sie przy kolejnych otwarciach.
let nickModalState = null; // { callback, onCancel }
function openNickModal(callback, opts = {}) {
    let existing = '';
    try { existing = normalizeNick(localStorage.getItem('gemvirus_nick')); } catch (e) {}
    if (existing && !opts.force) { playerNick = existing; callback(); return; }

    nickModalState = { callback, onCancel: opts.onCancel || null };
    const confirmBtn = document.getElementById('nick-confirm-btn');
    const cancelBtn = document.getElementById('nick-cancel-btn');
    const input = document.getElementById('nick-input');
    input.value = existing || '';
    input.style.borderColor = '';
    if (typeof openModal === 'function') openModal('nick-modal');
    else document.getElementById('nick-modal').classList.remove('hidden');
    if (input.focus) input.focus();
    if (input.select) { try { input.select(); } catch (e) {} }

    const confirm = () => {
        const val = normalizeNick(input.value);
        if (!val) { input.style.borderColor = '#e74c3c'; return; }
        playerNick = val;
        try { localStorage.setItem('gemvirus_nick', val); } catch (e) {}
        const cb = nickModalState && nickModalState.callback;
        nickModalState = null;
        if (typeof closeModal === 'function') closeModal('nick-modal');
        else document.getElementById('nick-modal').classList.add('hidden');
        const nickBtn = document.getElementById('setting-nick-btn');
        if (nickBtn) nickBtn.textContent = val;
        if (cb) cb();
    };
    confirmBtn.onclick = confirm;
    if (cancelBtn) cancelBtn.onclick = () => cancelNickModal();
    input.onkeydown = (e) => {
        if (e.key === 'Enter') confirm();
        else if (e.key === 'Escape') { e.stopPropagation && e.stopPropagation(); cancelNickModal(); }
    };
}
function cancelNickModal() {
    const state = nickModalState;
    nickModalState = null;
    if (typeof closeModal === 'function') closeModal('nick-modal');
    else {
        const modal = document.getElementById('nick-modal');
        if (modal) modal.classList.add('hidden');
    }
    // Anulowanie NIE startuje gry bez nicka; edycja zostawia stary nick.
    if (state && state.onCancel) state.onCancel();
}
// Zmiana nicka z ustawien.
function editNick() {
    openNickModal(() => {}, { force: true });
}

// Endpoint rankingu w jednym miejscu — gotowy na podmiane na proxy
// (decyzja o rotacji klucza/proxy odlozona; v2.0 etap 1 tylko guardy).
const LEADERBOARD_ENDPOINT = JSONBIN_URL;
const LEADERBOARD_TIMEOUT_MS = 12000;
const LEADERBOARD_RETRY_DELAY_MS = 700;

function sanitizeScores(raw) {
    if (!Array.isArray(raw)) return null; // zly ksztalt danych = blad, nie pusty ranking
    const clean = [];
    raw.forEach(entry => {
        if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return;
        const nick = normalizeNick(entry.nick);
        const score = Number(entry.score);
        if (!nick || !Number.isFinite(score) || score < 0 || score > 100000000) return;
        const mode = entry.mode === 'daily' ? 'daily' : 'arcade';
        const date = typeof entry.date === 'string'
            && /^\d{4}-\d{2}-\d{2}$/.test(entry.date) ? entry.date : '';
        clean.push({ nick, score: Math.floor(score), mode, date });
    });
    return clean;
}

async function leaderboardFetch(url, options = {}) {
    const controller = typeof AbortController !== 'undefined'
        ? new AbortController() : null;
    let timedOut = false;
    const timer = controller
        ? setTimeout(() => { timedOut = true; controller.abort(); },
                     LEADERBOARD_TIMEOUT_MS) : null;
    try {
        const res = await fetch(url, {
            ...options,
            headers: { 'X-Access-Key': JSONBIN_API_KEY, ...(options.headers || {}) },
            signal: controller ? controller.signal : undefined
        });
        if (!res.ok) {
            const err = new Error('Leaderboard HTTP ' + res.status);
            err.diagnostic = 'HTTP ' + res.status;
            throw err;
        }
        return res;
    } catch (e) {
        if (!e.diagnostic) {
            e.diagnostic = (timedOut || e.name === 'AbortError')
                ? 'timeout' : 'network';
        }
        throw e;
    } finally {
        if (timer) clearTimeout(timer);
    }
}

// Zwraca { ok, scores, error }: ok=false przy bledzie sieci/HTTP/ksztaltu
// danych, zeby UI odroznialo blad pobrania od naprawde pustego rankingu.
// v2.0.1: jedna automatyczna ponowna proba po krotkiej przerwie (sieci
// graczy/adblocki czasem ubijaja pierwsze zapytanie) + diagnostyka bledu
// (HTTP kod / timeout / network / bad data) do malego dopisku w modalu.
async function fetchScoresResult() {
    let lastError = null;
    for (let attempt = 0; attempt < 2; attempt++) {
        if (attempt > 0) {
            await new Promise(resolve =>
                setTimeout(resolve, LEADERBOARD_RETRY_DELAY_MS));
        }
        try {
            const res = await leaderboardFetch(LEADERBOARD_ENDPOINT + '/latest');
            const data = await res.json();
            const scores = sanitizeScores(
                data && data.record ? data.record.scores : null);
            if (scores === null) {
                const err = new Error('Leaderboard: bad data shape');
                err.diagnostic = 'bad data';
                throw err;
            }
            return { ok: true, scores, error: null };
        } catch (e) {
            lastError = e;
        }
    }
    console.error('Leaderboard fetch error:', lastError);
    return { ok: false, scores: [],
             error: (lastError && lastError.diagnostic) || 'network' };
}

async function fetchScores() {
    const result = await fetchScoresResult();
    return result.scores;
}

async function submitScore(nick, score, mode) {
    const cleanNick = normalizeNick(nick);
    const value = Math.floor(Number(score));
    if (!cleanNick || !Number.isFinite(value) || value <= 0) return false;
    try {
        const fetched = await fetchScoresResult();
        // GUARD: blad GET nie moze kasowac rankingu PUT-em z jednym wpisem.
        if (!fetched.ok) return false;
        const date = mode === 'daily'
            && typeof dailySessionDate !== 'undefined' && dailySessionDate
            ? dailySessionDate
            : (typeof getDailyDateKey === 'function'
                ? getDailyDateKey() : new Date().toISOString().slice(0, 10));
        const entry = {
            nick: cleanNick, score: value,
            mode: mode === 'daily' ? 'daily' : 'arcade', date
        };
        // Merge: istniejace wpisy zostaja, nowy dokladany, duplikat tego
        // samego wpisu (podwojna wysylka) nie mnozy sie.
        const merged = fetched.scores.filter(s =>
            !(s.nick === entry.nick && s.score === entry.score
              && s.mode === entry.mode && s.date === entry.date));
        merged.push(entry);
        merged.sort((a, b) => b.score - a.score);
        const top = merged.slice(0, 100);
        await leaderboardFetch(LEADERBOARD_ENDPOINT, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ scores: top })
        });
        return true;
    } catch (e) {
        console.error('Leaderboard submit error:', e);
        return false;
    }
}

let leaderboardRequestId = 0;

async function showLeaderboard(mode = 'arcade') {
    const requestId = ++leaderboardRequestId;
    const modal = document.getElementById('leaderboard-modal');
    const tbody = document.getElementById('leaderboard-tbody');
    const title = document.getElementById('leaderboard-title');
    if (typeof openModal === 'function') openModal('leaderboard-modal');
    else modal.classList.remove('hidden');
    tbody.innerHTML = `<tr><td colspan="4" style="text-align:center;padding:20px;">${t('loading')}</td></tr>`;

    document.querySelectorAll('.lb-filter-btn').forEach(btn => {
        btn.style.opacity = btn.dataset.mode === mode ? '1' : '0.4';
    });

    const result = await fetchScoresResult();
    if (requestId !== leaderboardRequestId) return; // nowsze zapytanie wygrywa
    let filtered;
    if (mode === 'daily') {
        const today = typeof getDailyDateKey === 'function'
            ? getDailyDateKey() : new Date().toISOString().slice(0, 10);
        filtered = result.scores.filter(s => s.mode === 'daily' && s.date === today);
        title.innerText = `📅 Daily — ${today}`;
    } else {
        filtered = result.scores.filter(s => s.mode === 'arcade');
        title.innerText = (typeof t === 'function') ? t('leaderboard_title') : '🏆 Arcade Leaderboard';
    }

    if (!result.ok) {
        const diag = result.error
            ? `<div style="font-size:0.75rem;opacity:0.65;margin-top:6px;">(${escapeHtml(result.error)})</div>`
            : '';
        tbody.innerHTML = `<tr><td colspan="4" style="text-align:center;padding:20px;">${t('leaderboard_error')}${diag}</td></tr>`;
        return;
    }
    if (filtered.length === 0) {
        const msg = mode === 'daily' ? t('no_scores_daily') : t('no_scores');
        tbody.innerHTML = `<tr><td colspan="4" style="text-align:center;padding:20px;">${msg}</td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.slice(0, 20).map((s, i) => {
        const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i+1}.`;
        const isMe = s.nick === playerNick;
        return `<tr style="${isMe ? 'color:#2ecc71;font-weight:bold;' : ''}">
            <td style="padding:6px 10px;">${medal}</td>
            <td style="padding:6px 10px;">${escapeHtml(s.nick)}</td>
            <td style="padding:6px 10px;text-align:right;">${formatScore(s.score)}</td>
            <td style="padding:6px 10px;color:#b8ccd6;font-size:0.85rem;">${escapeHtml(s.date)}</td>
        </tr>`;
    }).join('');
}

function closeLeaderboard() {
    if (typeof closeModal === 'function') closeModal('leaderboard-modal');
    else document.getElementById('leaderboard-modal').classList.add('hidden');
}
