// Картинки в игре

// ══ КАРТИНКИ В ИГРЕ (АДМИН): gameImages/{ru|en}/pNNN = {pos,url,path,blur}; превью: gameImagesThumbs/{ru|en}/pNNN = dataURL ══
const GI_LANGS = ['ru','en'];
let _giData = { ru:{}, en:{} };    // lang -> { позиция: {url,path,blur} }
let _giThumbs = { ru:{}, en:{} };  // lang -> { позиция: dataURL }
let _giInit = false, _giBound = false, _giBusy = false, _giFilter = 'all', _giSel = null;

function giKey(pos) { return 'p' + String(pos).padStart(3, '0'); }

function initGameImagesAdmin() {
    if (_giInit) return;
    _giInit = true;

    sub(db.ref('gameImages'), snap => {
        const v = snap.val() || {};
        _giData = { ru:{}, en:{} };
        GI_LANGS.forEach(l => {
            const node = v[l] || {};
            Object.keys(node).forEach(k => {
                const it = node[k];
                if (!it || !it.url) return;
                const pos = Number(it.pos !== undefined ? it.pos : k.slice(1));
                if (!pos) return;
                _giData[l][pos] = { url: it.url, path: it.path || '', blur: it.blur === true, orient: it.orient === 'v' ? 'v' : 'h', w: it.w || 0, h: it.h || 0, man: it.man === true };
            });
        });
        renderGameImagesAdmin();
        giRenderModal();
    });

    sub(db.ref('gameImagesThumbs'), snap => {
        const v = snap.val() || {};
        _giThumbs = { ru:{}, en:{} };
        GI_LANGS.forEach(l => {
            const node = v[l] || {};
            Object.keys(node).forEach(k => {
                if (typeof node[k] === 'string') _giThumbs[l][Number(k.slice(1))] = node[k];
            });
        });
        renderGameImagesAdmin();
    });

    if (_giBound) return;
    _giBound = true;
    const dz = document.getElementById('gi-dropzone');
    if (dz) {
        dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('over'); });
        dz.addEventListener('dragleave', () => dz.classList.remove('over'));
        dz.addEventListener('drop', e => {
            e.preventDefault();
            dz.classList.remove('over');
            if (e.dataTransfer.files && e.dataTransfer.files.length) giHandleFiles(e.dataTransfer.files);
        });
    }
    document.addEventListener('keydown', e => { if (e.key === 'Escape') giCloseModal(); });
}

// "1-rus.png" -> {pos:1, lang:'ru'}
function giParseName(name) {
    const m = name.toLowerCase().match(/^\s*0*(\d+)\s*[-_ ]\s*(rus|ru|eng|en)(?![a-z])/);
    if (!m) return null;
    const pos = parseInt(m[1], 10);
    if (!pos || pos < 1) return null;
    return { pos, lang: (m[2] === 'rus' || m[2] === 'ru') ? 'ru' : 'en' };
}

// Основная картинка: до 2048 px (PNG остаётся PNG, остальное -> JPEG).
// Лимит Storage-правил 5 МБ: если файл всё равно больше ~4.5 МБ, пережимаем в JPEG (прозрачность теряется).
async function giPrepare(file, compress) {
    const isPng = file.type === 'image/png';
    let res = { blob: file, ext: isPng ? 'png' : 'jpg', type: file.type };
    const LIMIT = 4.5 * 1024 * 1024;
    let bmp = null;
    try {
        bmp = await createImageBitmap(file);
        let scale = compress ? Math.min(1, 2048 / Math.max(bmp.width, bmp.height)) : 1;
        if (scale < 1) {
            const c = document.createElement('canvas');
            c.width = Math.round(bmp.width * scale);
            c.height = Math.round(bmp.height * scale);
            c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
            const type = isPng ? 'image/png' : 'image/jpeg';
            const blob = await new Promise(r => c.toBlob(r, type, 0.9));
            if (blob) res = { blob, ext: isPng ? 'png' : 'jpg', type };
        }
        // слишком тяжёлый файл -> JPEG, при необходимости чуть уменьшаем
        let tries = 0;
        while (res.blob.size > LIMIT && tries < 4) {
            const k = Math.min(1, (compress ? 2048 : 4096) / Math.max(bmp.width, bmp.height)) * Math.pow(0.8, tries);
            const c = document.createElement('canvas');
            c.width = Math.max(1, Math.round(bmp.width * k));
            c.height = Math.max(1, Math.round(bmp.height * k));
            const ctx = c.getContext('2d');
            ctx.fillStyle = '#fff';
            ctx.fillRect(0, 0, c.width, c.height);
            ctx.drawImage(bmp, 0, 0, c.width, c.height);
            const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.88));
            if (!blob) break;
            res = { blob, ext: 'jpg', type: 'image/jpeg' };
            tries++;
        }
    } catch (e) {
        console.warn('Подготовка картинки не удалась, грузим оригинал', e);
    }
    if (bmp && bmp.close) bmp.close();
    return res;
}

// Маленькое превью (~160 px) для админки + размеры оригинала (для определения ориентации)
async function giMakeThumb(file) {
    try {
        const bmp = await createImageBitmap(file);
        const w = bmp.width, h = bmp.height;
        const s = Math.min(1, 160 / Math.max(w, h));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(w * s));
        c.height = Math.max(1, Math.round(h * s));
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#111';
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(bmp, 0, 0, c.width, c.height);
        bmp.close && bmp.close();
        return { thumb: c.toDataURL('image/jpeg', 0.7), w, h };
    } catch (e) { return { thumb: '', w: 0, h: 0 }; }
}

async function giUploadOne(pos, lang, file) {
    const compress = document.getElementById('gi-compress').checked;
    const prep = await giPrepare(file, compress);
    const info = await giMakeThumb(file);
    const orient = info.h > info.w ? 'v' : 'h';   // автоопределение: по длинной стороне (квадрат = горизонтальная)
    const path = `gameImages/${lang}/${giKey(pos)}-${Date.now()}.${prep.ext}`;
    const ref = storage.ref(path);
    await ref.put(prep.blob, { contentType: prep.type });
    const url = await ref.getDownloadURL();
    const old = _giData[lang][pos];
    const blur = old ? old.blur === true : false;
    const rec = { pos, url, path, blur, orient, w: info.w, h: info.h, man: false };
    const updates = {};
    updates[`gameImages/${lang}/${giKey(pos)}`] = rec;
    updates[`gameImagesThumbs/${lang}/${giKey(pos)}`] = info.thumb || null;
    await db.ref().update(updates);
    _giData[lang][pos] = { url, path, blur, orient, w: info.w, h: info.h, man: false };
    if (old && old.path) storage.ref(old.path).delete().catch(() => {});
}

function giSetProgress(done, total) {
    const w = document.getElementById('gi-bar-wrap'), b = document.getElementById('gi-bar');
    if (!w || !b) return;
    w.style.display = total ? 'block' : 'none';
    b.style.width = total ? Math.round(done / total * 100) + '%' : '0';
}

async function giHandleFiles(fileList) {
    if (_giBusy) { alert('Загрузка уже идёт, подожди.'); return; }
    const files = Array.from(fileList);
    if (!files.length) return;

    const status = document.getElementById('gi-status');
    const log = document.getElementById('gi-log');
    log.innerText = '';

    const skipped = [], seen = new Set(), jobs = [];
    files.forEach(f => {
        const p = giParseName(f.name);
        const okType = f.type === 'image/png' || f.type === 'image/jpeg';
        if (!p) { skipped.push(`${f.name} — не понял имя (нужно вида 1-rus.png)`); return; }
        if (!okType) { skipped.push(`${f.name} — только PNG/JPG`); return; }
        const k = p.lang + ':' + p.pos;
        if (seen.has(k)) { skipped.push(`${f.name} — дубль позиции ${p.pos} (${p.lang.toUpperCase()}) в этой пачке`); return; }
        seen.add(k);
        jobs.push({ ...p, file: f });
    });
    jobs.sort((a, b) => a.pos - b.pos || a.lang.localeCompare(b.lang));

    _giBusy = true;
    let done = 0, errors = 0;
    const errList = [];
    giSetProgress(0, jobs.length);
    for (const j of jobs) {
        status.innerText = `⏳ ${done + errors + 1} из ${jobs.length}: ${j.file.name}`;
        try { await giUploadOne(j.pos, j.lang, j.file); done++; }
        catch (e) { errors++; errList.push(`${j.file.name} — ошибка загрузки`); console.error('Ошибка загрузки', j.file.name, e); }
        giSetProgress(done + errors, jobs.length);
    }
    _giBusy = false;
    setTimeout(() => giSetProgress(0, 0), 1500);

    status.innerText = `✅ Загружено: ${done}` + (errors ? `, ❌ ошибок: ${errors}` : '') + (skipped.length ? `, пропущено: ${skipped.length}` : '');
    const lines = [...skipped, ...errList];
    if (lines.length) log.innerText = lines.join('\n');
}

// Выбор одного файла для конкретной позиции/языка (замена или загрузка в пустую клетку)
function giPickFile(lang, pos) {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = 'image/png,image/jpeg';
    inp.onchange = async () => {
        const f = inp.files[0];
        if (!f) return;
        if (_giBusy) { alert('Загрузка уже идёт, подожди.'); return; }
        _giBusy = true;
        const status = document.getElementById('gi-status');
        status.innerText = `⏳ Загрузка: позиция ${pos} (${lang.toUpperCase()})...`;
        try { await giUploadOne(pos, lang, f); status.innerText = `✅ Позиция ${pos} (${lang.toUpperCase()}) загружена`; }
        catch (e) { console.error(e); status.innerText = '❌ Ошибка загрузки'; }
        _giBusy = false;
    };
    inp.click();
}

// Куда уедет каждая позиция при переносе A -> B. Если B занята — остальные сдвигаются (вставка), без обмена.
function giComputeMove(map, A, B) {
    const busy = !!map[B];
    const res = {};
    Object.keys(map).forEach(k => {
        const p = Number(k);
        let n = p;
        if (p === A) n = B;
        else if (busy && A < B && p > A && p <= B) n = p - 1;
        else if (busy && A > B && p >= B && p < A) n = p + 1;
        res[p] = n;
    });
    return res;
}

async function giMove(lang, from, rawTo) {
    const to = parseInt(rawTo, 10);
    if (!to || to < 1 || to > 999) { alert('Введи позицию — число от 1 до 999'); return; }
    if (to === from) return;
    const both = document.getElementById('gi-move-both').checked;
    const langs = both ? GI_LANGS.filter(l => _giData[l][from]) : [lang];

    const updates = {};
    langs.forEach(l => {
        const mapping = giComputeMove(_giData[l], from, to);
        const node = {}, tn = {};
        Object.keys(_giData[l]).forEach(p => {
            const np = mapping[p], it = _giData[l][p];
            node[giKey(np)] = { pos: np, url: it.url, path: it.path || '', blur: it.blur === true, orient: it.orient === 'v' ? 'v' : 'h', w: it.w || 0, h: it.h || 0, man: it.man === true };
            const th = _giThumbs[l][p];
            if (th) tn[giKey(np)] = th;
        });
        updates[`gameImages/${l}`] = Object.keys(node).length ? node : null;
        updates[`gameImagesThumbs/${l}`] = Object.keys(tn).length ? tn : null;
    });
    try { await db.ref().update(updates); giCloseModal(); }
    catch (e) { console.error(e); alert('Не удалось переставить'); }
}

async function giToggleBlur(lang, pos) {
    const it = _giData[lang][pos];
    if (!it) return;
    try { await db.ref(`gameImages/${lang}/${giKey(pos)}/blur`).set(!it.blur); }
    catch (e) { console.error(e); alert('Не удалось сохранить блюр'); }
}

async function giDelete(lang, pos) {
    const it = _giData[lang][pos];
    if (!it) return;
    if (!confirm(`Удалить картинку ${pos} (${lang.toUpperCase()}) навсегда?`)) return;
    const updates = {};
    updates[`gameImages/${lang}/${giKey(pos)}`] = null;
    updates[`gameImagesThumbs/${lang}/${giKey(pos)}`] = null;
    try {
        await db.ref().update(updates);
        if (it.path) storage.ref(it.path).delete().catch(() => {});
        giCloseModal();
    } catch (e) { console.error(e); alert('Не удалось удалить'); }
}

// Ориентация: вручную ('h' / 'v') или авто (null -> по размерам файла)
async function giSetOrient(lang, pos, val) {
    const it = _giData[lang][pos];
    if (!it) return;
    const base = `gameImages/${lang}/${giKey(pos)}`;
    const updates = {};
    if (val === null) {
        updates[base + '/orient'] = it.h > it.w ? 'v' : 'h';
        updates[base + '/man'] = false;
    } else {
        updates[base + '/orient'] = val;
        updates[base + '/man'] = true;
    }
    try { await db.ref().update(updates); }
    catch (e) { console.error(e); alert('Не удалось сохранить ориентацию'); }
}

// ── Окно действий ──
function giOpen(lang, pos) {
    if (!_giData[lang][pos]) { giPickFile(lang, pos); return; }
    _giSel = { lang, pos };
    giRenderModal();
    document.getElementById('gi-modal').classList.add('show');
}
function giCloseModal() {
    _giSel = null;
    const m = document.getElementById('gi-modal');
    if (m) m.classList.remove('show');
}
function giRenderModal() {
    const box = document.getElementById('gi-modal-box');
    if (!box || !_giSel) return;
    const { lang, pos } = _giSel;
    const it = _giData[lang][pos];
    if (!it) { giCloseModal(); return; }
    box.innerHTML = `
        <button class="modal-close-btn" onclick="giCloseModal()">✕</button>
        <h2 style="font-size:22px;margin:0;">Позиция ${pos} · ${lang === 'ru' ? '🇷🇺 RU' : '🇬🇧 EN'}</h2>
        <img class="gi-prev" src="${esc(it.url)}" alt="">
        <button class="gi-btn ${it.blur ? 'on' : ''}" onclick="giToggleBlur('${lang}',${pos})">🌫 Блюр: ${it.blur ? 'ВКЛ (нажми, чтобы выключить)' : 'выкл (нажми, чтобы включить)'}</button>
        <div style="display:flex;gap:8px;margin-top:8px;">
            <button class="gi-btn ${it.orient !== 'v' ? 'on' : ''}" style="margin-top:0;" onclick="giSetOrient('${lang}',${pos},'h')">↔ Горизонтально</button>
            <button class="gi-btn ${it.orient === 'v' ? 'on' : ''}" style="margin-top:0;" onclick="giSetOrient('${lang}',${pos},'v')">↕ Вертикально</button>
        </div>
        <div style="color:#777;font-size:12px;margin-top:4px;">${it.man ? 'Задано вручную.' : 'Определено автоматически по размеру файла' + (it.w ? ` (${it.w}×${it.h})` : '') + '.'}
            ${it.man ? `<a href="#" style="color:#7c9cff;" onclick="giSetOrient('${lang}',${pos},null);return false;">↺ вернуть авто</a>` : ''}</div>
        <button class="gi-btn blue" onclick="giPickFile('${lang}',${pos})">🔄 Заменить файл</button>
        <div class="gi-row">
            <input type="number" min="1" max="999" inputmode="numeric" placeholder="Новая позиция" id="gi-move-input"
                onkeydown="if(event.key==='Enter')giMove('${lang}',${pos},this.value)">
            <button class="gi-btn gold" onclick="giMove('${lang}',${pos},document.getElementById('gi-move-input').value)">Переставить</button>
        </div>
        <a href="${esc(it.url)}" target="_blank" rel="noopener" class="gi-btn" style="text-decoration:none;text-align:center;">🔗 Открыть оригинал</a>
        <button class="gi-btn red" onclick="giDelete('${lang}',${pos})">🗑 Удалить</button>
    `;
}

function giSetFilter(f) {
    _giFilter = f;
    ['all', 'incomplete', 'blur'].forEach(n => {
        const c = document.getElementById('gi-chip-' + n);
        if (c) c.classList.toggle('active', n === f);
    });
    renderGameImagesAdmin();
}

function renderGameImagesAdmin() {
    const grid = document.getElementById('gi-grid');
    if (!grid) return;
    const maxPos = Math.max(0, ...GI_LANGS.flatMap(l => Object.keys(_giData[l]).map(Number)));

    const cnt = document.getElementById('gi-counts');
    if (cnt) cnt.innerText = `🇷🇺 RU: ${Object.keys(_giData.ru).length} · 🇬🇧 EN: ${Object.keys(_giData.en).length} · последняя позиция: ${maxPos}`;

    if (maxPos === 0) {
        grid.style.display = 'block';
        grid.innerHTML = '<p style="color:#555;text-align:center;">Пока ничего не загружено.</p>';
        return;
    }
    grid.style.display = '';

    const half = (lang, pos) => {
        const it = _giData[lang][pos];
        const flag = lang.toUpperCase();
        if (!it) return `<div class="gi-half ${lang} empty" onclick="giOpen('${lang}',${pos})" title="Загрузить ${flag}">+<span class="gi-flag">${flag}</span></div>`;
        const src = _giThumbs[lang][pos] || it.url;
        return `<div class="gi-half ${lang}" onclick="giOpen('${lang}',${pos})">
            <img src="${esc(src)}" loading="lazy" alt="">
            <span class="gi-flag">${flag}</span>${it.blur ? '<span class="gi-blurmark">🌫</span>' : ''}${it.orient === 'v' ? '<span class="gi-orientmark">↕</span>' : ''}
        </div>`;
    };

    let html = '', shown = 0;
    for (let pos = 1; pos <= maxPos; pos++) {
        const r = _giData.ru[pos], e = _giData.en[pos];
        const incomplete = !r || !e;
        if (_giFilter === 'incomplete' && !incomplete) continue;
        if (_giFilter === 'blur' && !((r && r.blur) || (e && e.blur))) continue;
        shown++;
        html += `<div class="gi-tile ${incomplete ? 'incomplete' : ''}">
            <div class="gi-num">${pos}</div>
            <div class="gi-pair">${half('ru', pos)}${half('en', pos)}</div>
        </div>`;
    }
    if (!shown) {
        grid.style.display = 'block';
        html = '<p style="color:#555;text-align:center;">Ничего не найдено по этому фильтру 👌</p>';
    }
    grid.innerHTML = html;
}
