'use strict';

const API_URL = 'https://catfact.ninja/fact';
const MAX_HISTORY = 5;

// “Interesting” additions:
const TIMEOUT_MS = 6000;         // request timeout
const MAX_RETRIES = 2;           // total attempts = 1 + MAX_RETRIES
const STORAGE_KEY = 'catfacts_dashboard_v1';

// DOM
const factText = document.getElementById('factText');
const errorText = document.getElementById('errorText');
const btnLoad = document.getElementById('btnLoad');
const btnCopy = document.getElementById('btnCopy');
const statusBadge = document.getElementById('statusBadge');

const metaUrl = document.getElementById('metaUrl');
const metaHttp = document.getElementById('metaHttp');
const metaTime = document.getElementById('metaTime');
const metaLen = document.getElementById('metaLen');
const metaUpdated = document.getElementById('metaUpdated');

const historyList = document.getElementById('historyList');

// State
const history = [];
let lastMeta = null;
let lastFact = '';

function setStatus(text) {
    statusBadge.textContent = text;
}

function clearError() {
    errorText.textContent = '';
}

function showError(message) {
    errorText.textContent = message;
}

function setLoading(isLoading) {
    btnLoad.disabled = isLoading;
    btnCopy.disabled = isLoading || !lastFact;
    setStatus(isLoading ? 'LOADING' : 'READY');
}

function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchJsonWithTimeout(url, timeoutMs) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    const started = performance.now();
    try {
        const response = await fetch(url, { method: 'GET', signal: controller.signal });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status} - cererea a esuat`);
        }

        const data = await response.json();
        const elapsed = performance.now() - started;

        return { data, httpStatus: response.status, elapsed };
    } finally {
        clearTimeout(timeoutId);
    }
}

function updateMeta({ httpStatus, ms, length }) {
    metaUrl.textContent = API_URL;
    metaHttp.textContent = httpStatus ?? '-';
    metaTime.textContent = ms != null ? `${ms.toFixed(0)} ms` : '-';
    metaLen.textContent = length ?? '-';
    metaUpdated.textContent = new Date().toLocaleString();

    lastMeta = { url: API_URL, httpStatus, ms, length, updatedAt: new Date().toISOString() };
}

function renderHistory() {
    historyList.innerHTML = '';

    if (history.length === 0) {
        const li = document.createElement('li');
        li.className = 'muted';
        li.textContent = 'Istoricul va apărea după prima cerere.';
        historyList.appendChild(li);
        return;
    }

    history.forEach((f) => {
        const li = document.createElement('li');
        li.textContent = f;
        historyList.appendChild(li);
    });
}

function updateHistory(newFact) {
    history.unshift(newFact);
    if (history.length > MAX_HISTORY) history.pop();
    renderHistory();
}

function saveToCache() {
    try {
        const payload = {
            fact: lastFact,
            history,
            meta: lastMeta,
            savedAt: new Date().toISOString(),
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
        console.log('[CatFacts] Cache salvat:', payload);
    } catch (err) {
        console.warn('[CatFacts] Nu pot salva in localStorage:', err);
    }
}

function loadFromCache() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return false;

        const cached = JSON.parse(raw);
        console.log('[CatFacts] Cache incarcat:', cached);

        if (cached.fact) {
            lastFact = cached.fact;
            factText.textContent = cached.fact;
        }

        if (Array.isArray(cached.history)) {
            history.splice(0, history.length, ...cached.history.slice(0, MAX_HISTORY));
            renderHistory();
        }

        if (cached.meta) {
            updateMeta({
                httpStatus: cached.meta.httpStatus ?? '-',
                ms: cached.meta.ms ?? null,
                length: cached.meta.length ?? null,
            });
        } else {
            metaUrl.textContent = API_URL;
        }

        setStatus('CACHED');
        setTimeout(() => setStatus('READY'), 900);
        btnCopy.disabled = !lastFact;

        return true;
    } catch (err) {
        console.warn('[CatFacts] Cache invalid, ignor:', err);
        return false;
    }
}

async function fetchCatFact() {
    console.log('[CatFacts] Cerere pornita...');
    console.log('[CatFacts] URL:', API_URL);

    setLoading(true);
    clearError();

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
        const attemptNo = attempt + 1;
        const total = MAX_RETRIES + 1;

        console.log(`[CatFacts] Attempt ${attemptNo}/${total}`);

        try {
            const { data, httpStatus, elapsed } = await fetchJsonWithTimeout(API_URL, TIMEOUT_MS);

            console.log('[CatFacts] Date primite cu succes:', data);

            lastFact = data.fact ?? 'Nu am primit campul "fact".';
            factText.textContent = lastFact;

            updateMeta({
                httpStatus,
                ms: elapsed,
                length: data.length ?? (data.fact ? data.fact.length : null),
            });

            if (data.fact) updateHistory(data.fact);

            btnCopy.disabled = false;

            console.log('[CatFacts] Randare DOM: OK');
            saveToCache();

            setLoading(false);
            console.log('[CatFacts] Cerere finalizata.');
            return; // success

        } catch (err) {
            const isTimeout = err && err.name === 'AbortError';
            console.warn('[CatFacts] Eroare pe attempt:', attemptNo, err);

            if (attempt < MAX_RETRIES) {
                const backoff = 400 + attempt * 500; // 400ms, 900ms...
                console.warn(`[CatFacts] Retry in ${backoff} ms...`);
                await sleep(backoff);
                continue;
            }

            // Final fail
            console.error('[CatFacts] Eroare finala:', err);

            setStatus(isTimeout ? 'TIMEOUT' : 'ERROR');
            updateMeta({ httpStatus: isTimeout ? 'TIMEOUT' : 'ERROR', ms: null, length: null });

            const msg = isTimeout
                ? `Eroare: cererea a depășit ${TIMEOUT_MS / 1000}s (timeout). Încearcă din nou.`
                : 'Eroare: Nu am putut incarca datele. Verifica internetul sau incearca din nou.';

            showError(msg);
            alert(msg);

            setLoading(false);
            console.log('[CatFacts] Cerere finalizata (fail).');
            return;
        }
    }
}

async function copyFact() {
    try {
        await navigator.clipboard.writeText(lastFact);
        console.log('[CatFacts] Fact copiat in clipboard.');
        setStatus('COPIED');
        setTimeout(() => setStatus('READY'), 900);
    } catch (err) {
        console.error('[CatFacts] Clipboard error:', err);
        alert('Nu pot copia textul. Rulează pagina prin Live Server / HTTPS.');
    }
}

btnLoad.addEventListener('click', fetchCatFact);
btnCopy.addEventListener('click', copyFact);

// Refresh cu Enter
document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !btnLoad.disabled) fetchCatFact();
});

// init
setStatus('IDLE');
metaUrl.textContent = API_URL;

// load cached demo first (optional, but looks great)
loadFromCache();

// auto-load
fetchCatFact();
