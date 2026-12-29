// Настройки сайта и сервера, бандана

// Загружаем список sensitive аватарок (публично)
function startSensitive() {
db.ref('sensitiveAvatars').on('value', snap => {
    _sensitiveAvatars = new Set();
    snap.forEach(child => {
        if (child.val() === true) _sensitiveAvatars.add(Number(child.key));
    });
    refreshBlurImages();
});
}


// ══ СИСТЕМНЫЕ НАСТРОЙКИ ══
function startSettings() {
db.ref('systemSettings').on('value', snap => {
    const s = snap.val() || {};
    _serverVersion = Number(s.serverVersion) || 0;
    renderServerState();
    // Объявление
    const bar = document.getElementById('announcement-bar');
    if (s.announcement && s.announcement.trim()) {
        bar.innerText = '📢  ' + s.announcement;
        bar.style.display = 'block';
        document.querySelector('.container').style.paddingTop = '60px';
    } else {
        bar.style.display = 'none';
        document.querySelector('.container').style.paddingTop = '40px';
    }
    // Ссылка скачивания
    window._downloadLink = s.downloadLink || '#';
    const dlLbl = document.getElementById('dl-version-label');
    _dlVersion = s.downloadVersion || '';
    updateDlVersionLabel();
    // Синхронизируем переключатели
    const el = id => document.getElementById(id);
    if (el('toggle-maintenance'))   el('toggle-maintenance').checked   = !!s.maintenance;
    if (el('toggle-update'))        el('toggle-update').checked        = !!s.updateAvailable;
    if (el('toggle-reg-disabled'))  el('toggle-reg-disabled').checked  = !!s.registrationDisabled;
    if (el('toggle-announcement'))  el('toggle-announcement').checked  = !!(s.announcement && s.announcement.trim());
    // Показываем sub-box если включено
    if (el('maintenance-sub'))  el('maintenance-sub').style.display  = s.maintenance      ? 'block' : 'none';
    if (el('update-sub'))       el('update-sub').style.display       = s.updateAvailable  ? 'block' : 'none';
    if (el('announcement-sub')) el('announcement-sub').style.display = (s.announcement && s.announcement.trim()) ? 'block' : 'none';
    // Заполняем поля
    if (el('maintenance-msg-input'))  el('maintenance-msg-input').value  = s.maintenanceMsg   || '';
    if (el('latest-version-input'))   el('latest-version-input').value   = s.latestVersion    || '';
    if (el('update-msg-input'))       el('update-msg-input').value       = s.updateMsg        || '';
    if (el('update-link-input'))      el('update-link-input').value      = s.updateLink       || '';
    if (el('dl-link-input'))          el('dl-link-input').value          = s.downloadLink     || '';
    if (el('dl-version-input'))       el('dl-version-input').value       = s.downloadVersion  || '';
    if (el('announcement-input'))     el('announcement-input').value     = s.announcement     || '';
    if (el('toggle-bandana')) el('toggle-bandana').checked = s.bandanaVisible !== false;
    if (el('bandana-count-input') && s.bandanaCount !== undefined) el('bandana-count-input').value = s.bandanaCount;
});
}


function checkHcaptcha(id, errBoxId) {
    const token = document.querySelector(`#${id} [name="h-captcha-response"]`)?.value;
    if (!token) {
        showErr(errBoxId, _lang === 'en' ? 'Please complete the captcha.' : 'Пройди проверку капчи.');
        return false;
    }
    return true;
}

// ── БАНДАНА ──
function startBandana() {
db.ref('systemSettings/bandanaVisible').on('value', snap => {
    const btn = document.getElementById('bandana-btn');
    if (btn) btn.style.display = (snap.val() === false) ? 'none' : 'flex';
});
db.ref('systemSettings/bandanaCount').on('value', snap => {
    const label = document.getElementById('bandana-label');
    if (!label) return;
    const count = snap.val();
    updateBandanaLabel(count);
});
}

function updateBandanaLabel(count) {
    const label = document.getElementById('bandana-label');
    if (!label) return;
    if (_lang === 'en') {
        label.innerHTML = count !== null && count !== undefined
            ? `⚡ Special offer!<br>Only <b style="color:#fff;">${count}</b> left!`
            : '⚡ Special offer!<br>Limited quantity!';
    } else {
        label.innerHTML = count !== null && count !== undefined
            ? `⚡ Спец. предложение!<br>Осталось <b style="color:#fff;">${count}</b> шт!`
            : '⚡ Спец. предложение!<br>Ограниченное количество!';
    }
}
// ── СЕРВЕР (Cloud Functions) ──
let _serverVersion = 0;
function renderServerState() {
    const on = _serverVersion >= 1, st = document.getElementById('server-state'), btn = document.getElementById('server-btn');
    if (st) { st.innerText = on ? 'включён' : 'выключен'; st.style.color = on ? '#2ecc71' : '#e74c3c'; }
    if (btn) btn.innerText = on ? 'Выключить' : 'Включить';
}
async function toggleServer() {
    const on = _serverVersion >= 1;
    if (!confirm(on
        ? 'Выключить сервер? Кубки снова будет записывать сама игра.'
        : 'Включить сервер? Игроки со старой версией игры перестанут получать кубки, пока не обновятся.')) return;
    const msg = document.getElementById('server-msg'), btn = document.getElementById('server-btn');
    btn.disabled = true; msg.innerText = '⏳ Ждём ответ сервера...';
    const ref = db.ref('serverTasks').push();
    let timer;
    const finish = text => { clearTimeout(timer); ref.off(); btn.disabled = false; msg.innerText = text; };
    timer = setTimeout(() => finish('❌ Сервер не ответил. Функции точно опубликованы?'), 60000);
    try {
        await ref.set({ type: on ? 'disable' : 'enable', at: Date.now() });
        ref.on('value', s => {
            const v = s.val() || {};
            if (v.status === 'done') finish(on ? '✅ Выключен' : `✅ Включён, обработано игроков: ${v.users}`);
            if (v.status === 'error') finish('❌ ' + v.error);
        });
    } catch (e) { finish('❌ Нет доступа. Опубликованы ли новые правила?'); }
}

async function setSetting(key, val) {
    await db.ref('systemSettings/' + key).set(val);
}
async function saveTextSetting(key, inputId, savedId) {
    const val = document.getElementById(inputId).value.trim();
    await db.ref('systemSettings/' + key).set(val);
    const el = document.getElementById(savedId);
    if (el) { el.innerText = '✅ Сохранено!'; setTimeout(() => { el.innerText = ''; }, 2500); }
}
async function saveUpdateSettings() {
    const v    = document.getElementById('latest-version-input').value.trim();
    const msg  = document.getElementById('update-msg-input').value.trim();
    const link = document.getElementById('update-link-input').value.trim();
    await db.ref('systemSettings').update({ latestVersion: v, updateMsg: msg, updateLink: link });
    const el = document.getElementById('update-saved');
    if (el) { el.innerText = '✅ Сохранено!'; setTimeout(() => { el.innerText = ''; }, 2500); }
}
async function saveDlSettings() {
    const link = document.getElementById('dl-link-input').value.trim();
    const ver  = document.getElementById('dl-version-input').value.trim();
    await db.ref('systemSettings').update({ downloadLink: link, downloadVersion: ver });
    const el = document.getElementById('dl-link-saved');
    if (el) { el.innerText = '✅ Сохранено!'; setTimeout(() => { el.innerText = ''; }, 2500); }
}
function toggleSubBox(id) {
    const el = document.getElementById(id);
    if (el) el.style.display = el.style.display === 'block' ? 'none' : 'block';
}
function toggleAnnouncementBox(on) {
    const sub = document.getElementById('announcement-sub');
    if (sub) sub.style.display = on ? 'block' : 'none';
    if (!on) db.ref('systemSettings/announcement').set('');
}
async function saveBandanaCount() {
    const val = parseInt(document.getElementById('bandana-count-input').value);
    if (isNaN(val)) return;
    await db.ref('systemSettings/bandanaCount').set(val);
    const el = document.getElementById('bandana-saved');
    if (el) { el.innerText = '✅ Сохранено!'; setTimeout(() => { el.innerText = ''; }, 2500); }
}
