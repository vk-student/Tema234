'use strict';

const API_URL = 'https://catfact.ninja/fact';
const MAX_HISTORY = 5;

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

const history = [];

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
    btnCopy.disabled = isLoading || !factText.textContent || factText.textContent.includes('Apasă');
    setStatus(isLoading ? 'LOADING' : 'READY');
}

function updateMeta({ httpStatus, ms, length }) {
    metaUrl.textContent = API_URL;
    metaHttp.textContent = httpStatus ?? '-';
    metaTime.textContent = ms != null ? `${ms.toFixed(0)} ms` : '-';
    metaLen.textContent = length ?? '-';
    metaUpdated.textContent = new Date().toLocaleString();
}

function updateHistory(newFact) {
    history.unshift(newFact);
    if (history.length > MAX_HISTORY) history.pop();

    historyList.innerHTML = '';
    history.forEach((f) => {
        const li = document.createElement('li');
        li.textContent = f;
        historyList.appendChild(li);
    });
}

async function fetchCatFact() {
    const t0 = performance.now();
    console.log('[CatFacts] Cerere pornita...');
    console.log('[CatFacts] URL:', API_URL);

    try {
        setLoading(true);
        clearError();

        const response = await fetch(API_URL, { method: 'GET' });
        console.log('[CatFacts] HTTP status:', response.status);

        if (!response.ok) {
            // ex: 500, 404 etc
            throw new Error(`HTTP ${response.status} - cererea a esuat`);
        }

        const data = await response.json();
        console.log('[CatFacts] Date primite cu succes:', data);

        const t1 = performance.now();
        const elapsed = t1 - t0;

        // API returns: { fact: "...", length: number }
        factText.textContent = data.fact ?? 'Nu am primit campul "fact".';
        updateMeta({ httpStatus: response.status, ms: elapsed, length: data.length });

        if (data.fact) updateHistory(data.fact);

        btnCopy.disabled = false;
        console.log('[CatFacts] Randare DOM: OK');

    } catch (err) {
        console.error('[CatFacts] Eroare:', err);

        setStatus('ERROR');
        updateMeta({ httpStatus: 'ERROR', ms: null, length: null });

        const msg = 'Eroare: Nu am putut incarca datele. Verifica internetul sau incearca din nou.';
        showError(msg);

        // UI alert required by assignment example (clear for user)
        alert(msg);
    } finally {
        setLoading(false);
        console.log('[CatFacts] Cerere finalizata.');
    }
}

async function copyFact() {
    try {
        await navigator.clipboard.writeText(factText.textContent);
        console.log('[CatFacts] Fact copiat in clipboard.');
        setStatus('COPIED');
        setTimeout(() => setStatus('READY'), 900);
    } catch (err) {
        console.error('[CatFacts] Clipboard error:', err);
        alert('Nu pot copia textul. Browserul poate bloca clipboard-ul.');
    }
}

btnLoad.addEventListener('click', fetchCatFact);
btnCopy.addEventListener('click', copyFact);

// initial state
setStatus('IDLE');
metaUrl.textContent = API_URL;
