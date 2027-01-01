// Реплеи: список матчей и встроенный просмотрщик (Unity WebGL, папка replay/).
// Просмотрщик тяжёлый (~57 МБ при первом заходе), поэтому iframe создаётся только по клику.

let _replaysLoaded = false;

function replayFmtTime(sec) {
    const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
    return m + ':' + String(s).padStart(2, '0');
}

function replayEsc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

async function loadReplays() {
    const box = document.getElementById('replays-list');
    if (!box || _replaysLoaded) return;
    _replaysLoaded = true;
    try {
        const res = await fetch('replay/replays.json', { cache: 'no-cache' });
        if (!res.ok) throw new Error(res.status);
        const data = await res.json();
        renderReplays(data.replays || []);
    } catch (e) {
        _replaysLoaded = false;
        box.innerHTML = '<p class="replays-empty">' + replayEsc(t('replays_error')) + '</p>';
    }
}

function renderReplays(list) {
    const box = document.getElementById('replays-list');
    if (!list.length) { box.innerHTML = '<p class="replays-empty">' + replayEsc(t('replays_empty')) + '</p>'; return; }
    box.innerHTML = '';
    for (const r of list) {
        const card = document.createElement('div');
        card.className = 'card replay-card';
        const players = (r.players || []).map(p => '<span class="replay-player team' + (p.team === 2 ? '2' : '1') + '">' + replayEsc(p.nick) + '</span>').join('');
        card.innerHTML =
            '<div class="card-info">' +
            '<div class="replay-mode">' + replayEsc(r.mode || t('replays_match')) + '</div>' +
            '<div class="replay-result">' + replayEsc(r.result || '') + '</div>' +
            '<div class="replay-players">' + players + '</div>' +
            '<div class="card-meta"><span>' + replayEsc(r.date || '') + '</span><span>' + replayFmtTime(r.duration || 0) + '</span><span>' + Math.round((r.sizeKB || 0) / 102.4) / 10 + ' MB</span></div>' +
            '<button class="button replay-watch-btn" type="button">' + replayEsc(t('replays_watch')) + '</button>' +
            '</div>';
        card.querySelector('button').onclick = () => openReplay(r.file);
        box.appendChild(card);
    }
}

function openReplay(file) {
    const stage = document.getElementById('replay-stage');
    const frame = document.getElementById('replay-frame');
    if (!stage || !frame) return;
    // file уже относительный к replay/ (data/xxx.cxw); без file просмотрщик просит выбрать свой файл
    frame.src = 'replay/index.html' + (file ? '?replay=' + file : '');
    stage.style.display = 'block';
    document.getElementById('replays-list-wrap').style.display = 'none';
    stage.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function closeReplay() {
    const stage = document.getElementById('replay-stage');
    const frame = document.getElementById('replay-frame');
    if (!stage || !frame) return;
    frame.src = 'about:blank'; // остановить игру и звук
    stage.style.display = 'none';
    const wrap = document.getElementById('replays-list-wrap');
    if (wrap) wrap.style.display = 'block';
}

function replayFullscreen() {
    const frame = document.getElementById('replay-frame');
    if (frame && frame.requestFullscreen) frame.requestFullscreen();
}

// Ушли со страницы реплеев — гасим просмотрщик, иначе он играет музыку в фоне.
(function () {
    const original = window.showPage;
    window.showPage = function (id) {
        if (id !== 'replays-page') closeReplay();
        else loadReplays();
        return original.apply(this, arguments);
    };
})();
