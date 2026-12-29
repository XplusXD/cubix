// Управление аватарками

// ══ SENSITIVE АВАТАРКИ (АДМИН) ══
function loadSensitiveAvatarGrid() {
    const grid = document.getElementById('sensitive-avatar-grid');
    if (!grid) return;
    grid.innerHTML = '';
    
    if (_avatarsList.length === 0) {
        grid.innerHTML = '<p style="color:#555;font-size:13px;">Загрузка...</p>';
        return;
    }

    _avatarsList.forEach(item => {
        const isSens = item.sensitive === true;
        const i = Number(item.id);

        const outer = document.createElement('div');
        outer.style.cssText = 'position:relative;aspect-ratio:1;cursor:pointer;';
        outer.title = `Аватарка #${item.id}`;

        const wrap = document.createElement('div');
        wrap.id = 'sav-wrap-' + item.id;
        wrap.style.cssText = `width:100%;height:100%;border-radius:50%;overflow:hidden;
            border:3px solid ${isSens ? '#e74c3c' : 'rgba(255,255,255,0.1)'};
            transition:border-color 0.2s, transform 0.15s;background:rgba(255,255,255,0.05);`;

        const img = document.createElement('img');
        img.src = item.url;
        img.id = 'sav-img-' + item.id;
        img.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;transition:filter 0.3s;';
        if (isSens) img.style.filter = 'blur(8px)';
        wrap.appendChild(img);

        const overlay = document.createElement('div');
        overlay.id = 'sav-overlay-' + item.id;
        overlay.style.cssText = `position:absolute;top:0;left:0;width:100%;height:100%;
            border-radius:50%;display:flex;align-items:center;justify-content:center;
            background:rgba(231,76,60,0.45);font-size:22px;pointer-events:none;
            opacity:${isSens ? '1' : '0'};transition:opacity 0.2s;`;
        overlay.innerText = '🔞';

        outer.appendChild(wrap);
        outer.appendChild(overlay);
        outer.onclick = () => toggleSensitiveAvatar(item.id);
        outer.onmouseenter = () => { wrap.style.transform = 'scale(1.08)'; };
        outer.onmouseleave = () => { wrap.style.transform = 'scale(1)'; };
        grid.appendChild(outer);
    });
}

async function toggleSensitiveAvatar(id) {
    const item = getAvatarById(String(id));
    if (!item) return;
    const isSens = item.sensitive === true;
    const wrap = document.getElementById('sav-wrap-' + id);
    const img = document.getElementById('sav-img-' + id);
    const overlay = document.getElementById('sav-overlay-' + id);
    if (wrap) wrap.style.borderColor = isSens ? 'rgba(255,255,255,0.1)' : '#e74c3c';
    if (img) img.style.filter = isSens ? '' : 'blur(8px)';
    if (overlay) overlay.style.opacity = isSens ? '0' : '1';
    await db.ref(`avatarsList/${id}/sensitive`).set(!isSens);
}

// ── САППОРТ ИКОНКА ──
const SUPPORT_ICON_URL = 'https://xplusxd.github.io/cubix/leaves.png';

function makeSupportBadge() {
    const span = document.createElement('span');
    span.className = 'support-icon';
    span.setAttribute('data-i18n-tip', supporterTooltip());
    const img = document.createElement('img');
    img.src = SUPPORT_ICON_URL;
    span.appendChild(img);
    return span;
}

// ══ УПРАВЛЕНИЕ АВАТАРКАМИ (АДМИН) ══

// Загрузить новую аватарку
document.addEventListener('DOMContentLoaded', () => {
    const inp = document.getElementById('av-upload-main');
    if (inp) inp.addEventListener('change', uploadNewAvatar);
});

async function uploadNewAvatar() {
    const inp = document.getElementById('av-upload-main');
    const files = Array.from(inp.files);
    if (!files.length) return;

    const status = document.getElementById('av-upload-status');
    const progress = document.getElementById('av-upload-progress');
    status.innerText = `⏳ Загрузка ${files.length} файлов...`;

    // Стартовый ID — следующий после максимального
    let nextId = _avatarsList.length > 0
        ? Math.max(..._avatarsList.map(a => Number(a.id))) + 1
        : 0;

    let done = 0;
    let errors = 0;

    for (const file of files) {
        progress.innerText = `Загружается ${done + 1} из ${files.length}: ${file.name}`;
        try {
            const ext = file.name.split('.').pop().toLowerCase();
            const path = `avatars/${nextId}.${ext}`;
            const ref = storage.ref(path);
            await ref.put(file);
            const url = await ref.getDownloadURL();

            await db.ref(`avatarsList/${nextId}`).set({
                order: nextId,
                url: url,
                urlEn: '',
                urlEnSensitive: false,
                sensitive: false,
                name: String(nextId)
            });

            done++;
            nextId++;
        } catch(e) {
            errors++;
            console.error('Ошибка загрузки', file.name, e);
        }
    }

    status.innerText = errors > 0
        ? `✅ Загружено ${done}, ❌ ошибок: ${errors}`
        : `✅ Загружено ${done} аватарок!`;
    progress.innerText = '';
    setTimeout(() => { status.innerText = ''; }, 4000);
    inp.value = '';
}

// Отрисовать список аватарок в админке
function renderAvatarsAdminList() {
    const list = document.getElementById('avatars-admin-list');
    if (!list) return;
    list.innerHTML = '';

    _avatarsList.forEach((item, index) => {
        const urlMain = item.url || '';
        const urlEn   = item.urlEn || '';
        const isSens  = item.sensitive === true;

        const row = document.createElement('div');
        row.className = 'user-row';
        row.id = 'av-row-' + item.id;
        row.draggable = true;
        row.style.cssText = 'cursor:grab;gap:12px;';

        row.innerHTML = `
            <div style="color:#555;font-size:12px;min-width:24px;text-align:center;">${index}</div>

            <!-- Основная аватарка -->
            <div style="display:flex;flex-direction:column;align-items:center;gap:4px;">
                <div style="width:48px;height:48px;border-radius:10px;overflow:hidden;background:#111;border:2px solid ${isSens?'#e74c3c':'#333'};">
                    <img src="${urlMain}" style="width:100%;height:100%;object-fit:contain;" onerror="this.style.display='none'">
                </div>
                <span style="font-size:9px;color:#555;">RU/основная</span>
            </div>

            <!-- EN аватарка -->
            <div style="display:flex;flex-direction:column;align-items:center;gap:4px;">
                <div style="width:48px;height:48px;border-radius:10px;overflow:hidden;background:#111;border:2px solid ${urlEn?'#3498db':'#222'};cursor:pointer;" onclick="triggerEnUpload('${item.id}')" title="Нажми чтобы загрузить EN-альтернативу">
                    ${urlEn
                        ? `<img src="${urlEn}" style="width:100%;height:100%;object-fit:contain;">`
                        : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:#333;font-size:18px;">+</div>`
                    }
                </div>
                <span style="font-size:9px;color:#555;">EN альтернатива</span>
            </div>

            <!-- Скрытый инпут EN -->
            <input type="file" id="av-en-input-${item.id}" accept="image/*" style="display:none" onchange="uploadEnAvatar('${item.id}')">

            <!-- Инфо -->
            <div class="user-info">
                <div class="user-nick-row">#${item.id} ${item.name || ''}</div>
                <div class="user-meta">${isSens ? '🔞 Sensitive' : 'Обычная'}</div>
            </div>

            <!-- Действия -->
            <div class="user-actions">
                <button class="ua-btn ${isSens ? 'ua-btn-red' : 'ua-btn-gray'}"
                    onclick="toggleAvatarSensitive('${item.id}', ${isSens})">
                    ${isSens ? '🔞 RU: убрать 18+' : '🔞 RU: 18+'}
                </button>
                ${urlEn ? `
                <button class="ua-btn ${item.sensitiveEn ? 'ua-btn-red' : 'ua-btn-gray'}"
                    onclick="toggleAvatarSensitiveEn('${item.id}', ${!!item.sensitiveEn})">
                    ${item.sensitiveEn ? '🔞 EN: убрать 18+' : '🔞 EN: 18+'}
                </button>
                <button class="ua-btn ua-btn-gray" onclick="removeEnAvatar('${item.id}')">✕ Убрать EN</button>
                ` : ''}
                <button class="ua-btn ua-btn-red" onclick="deleteAvatar('${item.id}')" title="Удалить навсегда">🗑</button>
            </div>
        `;

        // Drag & Drop
        row.addEventListener('dragstart', e => {
            e.dataTransfer.setData('avId', item.id);
            row.style.opacity = '0.4';
        });
        row.addEventListener('dragend', () => { row.style.opacity = '1'; });
        row.addEventListener('dragover', e => { e.preventDefault(); row.style.background = 'rgba(52,152,219,0.1)'; });
        row.addEventListener('dragleave', () => { row.style.background = ''; });
        row.addEventListener('drop', async e => {
            e.preventDefault();
            row.style.background = '';
            const fromId = e.dataTransfer.getData('avId');
            if (fromId === item.id) return;
            await swapAvatarOrder(fromId, item.id);
        });

        list.appendChild(row);
    });
}

function triggerEnUpload(id) {
    document.getElementById('av-en-input-' + id)?.click();
}

async function uploadEnAvatar(id) {
    const inp = document.getElementById('av-en-input-' + id);
    const file = inp?.files[0];
    if (!file) return;

    const status = document.getElementById('av-upload-status');
    status.innerText = '⏳ Загрузка EN...';

    try {
        const ext = file.name.split('.').pop();
        const path = `avatars/${id}-en.${ext}`;
        const ref = storage.ref(path);
        await ref.put(file);
        const url = await ref.getDownloadURL();
        await db.ref(`avatarsList/${id}/urlEn`).set(url);
        status.innerText = '✅ EN аватарка загружена!';
        setTimeout(() => { status.innerText = ''; }, 3000);
    } catch(e) {
        status.innerText = '❌ Ошибка';
        console.error(e);
    }
    if (inp) inp.value = '';
}

async function removeEnAvatar(id) {
    if (!confirm('Убрать EN альтернативу?')) return;
    await db.ref(`avatarsList/${id}/urlEn`).set('');
}

async function toggleAvatarSensitive(id, cur) {
    await db.ref(`avatarsList/${id}/sensitive`).set(!cur);
}

async function toggleAvatarSensitiveEn(id, cur) {
    await db.ref(`avatarsList/${id}/sensitiveEn`).set(!cur);
}

async function deleteAvatar(id) {
    if (!confirm(`Удалить аватарку #${id} навсегда?`)) return;
    await db.ref(`avatarsList/${id}`).remove();
    // Пересчитываем order
    await reorderAvatars();
}

async function swapAvatarOrder(fromId, toId) {
    const fromItem = getAvatarById(fromId);
    const toItem   = getAvatarById(toId);
    if (!fromItem || !toItem) return;
    const fromOrder = fromItem.order;
    const toOrder   = toItem.order;
    await db.ref().update({
        [`avatarsList/${fromId}/order`]: toOrder,
        [`avatarsList/${toId}/order`]: fromOrder,
    });
}

async function reorderAvatars() {
    const updates = {};
    _avatarsList.forEach((item, i) => {
        updates[`avatarsList/${item.id}/order`] = i;
    });
    await db.ref().update(updates);
}
