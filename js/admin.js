// Игроки, баны, жалобы

// ══ УПРАВЛЕНИЕ ИГРОКАМИ ══
async function adminSearchUser() {
    const query = document.getElementById('admin-search-input').value.trim();
    const res = document.getElementById('admin-user-result');
    if (!query) { res.innerHTML = ''; return; }
    res.innerHTML = '<p style="color:#555;font-size:13px;padding:8px 0;">Поиск...</p>';
    const list = await findPlayers(query, 10);
    const found = list.find(p => unesc(p.nick).toLowerCase() === query.toLowerCase()) || list[0] || null;
    const foundUid = found ? found.uid : null;
    if (!found) { res.innerHTML = '<p style="color:#555;font-size:13px;">Игрок не найден.</p>'; return; }

    _nickByUid[foundUid] = unesc(found.nick);
    // ── Проверяем активный игровой бан ──
    const gameBanSnap = await db.ref('playerBans/' + foundUid).once('value');
    const gameBanData = gameBanSnap.val();
    const email = await db.ref('privateUsers/' + foundUid + '/email').once('value').then(x => x.val(), () => null) || found.email || '';
    const hasActiveGameBan = gameBanData && gameBanData.gameBanUntil && gameBanData.gameBanUntil > serverNow();

    const isBanned = found.isBannedSite === true, isAdm = found.isAdmin === true;
    const avIdx = found.avatarIndex ?? -1;
    const avItem4 = getAvatarById(String(avIdx));
    const avHtml = avItem4
        ? `<img src="${getAvatarUrl(avItem4)}" style="width:100%;height:100%;object-fit:contain;background:#111;">`
        : '👤';

    const gameBanInfo = hasActiveGameBan
        ? `<div style="background:rgba(241,196,15,0.1);border:1px solid #f1c40f;border-radius:8px;padding:8px 12px;margin-top:8px;font-size:12px;color:#f1c40f;">
             ⏱ ${gameBanData.site ? 'Бан на сайте и в игре' : 'Игровой бан'} до ${new Date(gameBanData.gameBanUntil).toLocaleString('ru-RU')}<br>
             Причина: ${esc(gameBanData.gameBanReason || '—')}
           </div>`
        : '';

    res.innerHTML = `<div class="user-row">
        <div class="user-av">${avHtml}</div>
        <div class="user-info">
            <div class="user-nick-row">${esc(found.nick)}
                ${isBanned ? '<span style="background:rgba(231,76,60,0.2);border:1px solid #e74c3c;color:#e74c3c;font-size:10px;padding:2px 7px;border-radius:10px;margin-left:6px;">⛔ БАН</span>' : ''}
                ${hasActiveGameBan ? '<span style="background:rgba(241,196,15,0.2);border:1px solid #f1c40f;color:#f1c40f;font-size:10px;padding:2px 7px;border-radius:10px;margin-left:6px;">⏱ ИГРОВОЙ БАН</span>' : ''}
                ${isAdm   ? '<span style="background:rgba(241,196,15,0.2);border:1px solid #f1c40f;color:#f1c40f;font-size:10px;padding:2px 7px;border-radius:10px;margin-left:6px;">👑 АДМИН</span>' : ''}
            </div>
            <div class="user-meta">${shortId(foundUid)} · ${esc(email)}</div>
            ${gameBanInfo}
        </div>
        <div class="user-actions">
            ${isBanned
                ? `<button class="ua-btn ua-btn-green" onclick="unbanUser('${foundUid}')">✅ Разбанить</button>`
                : `<button class="ua-btn ua-btn-red" onclick="openBanModal('${foundUid}')">⛔ Забанить</button>`}
            ${isAdm
                ? `<button class="ua-btn ua-btn-gray" onclick="setAdminRole('${foundUid}',false)">Снять админа</button>`
                : `<button class="ua-btn ua-btn-gold" onclick="setAdminRole('${foundUid}',true)">👑 Сделать админом</button>`}
            ${hasActiveGameBan
                ? `<button class="ua-btn ua-btn-green" onclick="removeGameBan('${foundUid}')">✅ Снять бан на время</button>`
                : `<button class="ua-btn ua-btn-gold" style="background:#f1c40f;" onclick="openGameBanModal('${foundUid}')">⏱ Бан в игре</button>`}
            ${found.isSupporter
                ? `<button class="ua-btn ua-btn-gray" onclick="setSupporterRole('${foundUid}',false)">🍃 Снять саппорта</button>`
                : `<button class="ua-btn" style="background:#2ecc71;color:black;" onclick="setSupporterRole('${foundUid}',true)">🍃 Сделать саппортом</button>`}
        </div>
    </div>`;
}
// Ник для окон бана берём отсюда: подставлять его в onclick опасно
const _nickByUid = {};
function openBanModal(uid) {
    _banTargetUid = uid;
    document.getElementById('banuser-nick-display').innerText = 'Игрок: ' + (_nickByUid[uid] || shortId(uid));
    document.getElementById('banuser-reason').value = '';
    document.getElementById('banuser-duration').value = '0';
    document.getElementById('banuser-modal').classList.add('show');
}
async function confirmBanUser() {
    if (!_banTargetUid) return;
    const reason = document.getElementById('banuser-reason').value.trim() || 'Нарушение правил';
    const hours = parseFloat(document.getElementById('banuser-duration').value) || 0;
    try {
        if (hours > 0) {
            // Бан на время: тот же, что в игре, но с пометкой «и сайт тоже». Истекает сам.
            await db.ref('playerBans/' + _banTargetUid).set({
                gameBanUntil: Math.round(serverNow() + hours * 60 * 60 * 1000),
                gameBanReason: reason, gameBannedBy: 'admin', site: true
            });
        } else {
            await db.ref('users/' + _banTargetUid).update({ isBannedSite: true, banReason: reason });
        }
    } catch (e) { console.error(e); alert('Не получилось забанить. Проверь интернет и права администратора.'); return; }
    document.getElementById('banuser-modal').classList.remove('show');
    _banTargetUid = null;
    adminSearchUser();
}
async function unbanUser(uid) {
    if (!confirm('Разбанить игрока?')) return;
    await db.ref('users/' + uid).update({ isBannedSite: false, banReason: '' });
    adminSearchUser();
}
async function setAdminRole(uid, val) {
    if (!confirm(val ? 'Сделать администратором?' : 'Снять права администратора?')) return;
    await db.ref('users/' + uid + '/isAdmin').set(val);
    adminSearchUser();
}
async function setSupporterRole(uid, val) {
    if (!confirm(val ? 'Назначить саппортом?' : 'Снять статус саппорта?')) return;
    await db.ref('users/' + uid + '/isSupporter').set(val);
    adminSearchUser();
}


// ══ ВРЕМЕННЫЙ БАН В ИГРЕ ══
let _gameBanTargetUid = null;

function openGameBanModal(uid) {
    _gameBanTargetUid = uid;
    document.getElementById('gameban-nick-display').innerText = 'Игрок: ' + (_nickByUid[uid] || shortId(uid));
    document.getElementById('gameban-hours-input').value = '24';
    document.getElementById('gameban-reason-input').value = '';
    document.getElementById('gameban-modal').classList.add('show');
}
function setGameBanDuration(hours) {
    document.getElementById('gameban-hours-input').value = +hours.toFixed(5);
}
async function confirmGameBan() {
    if (!_gameBanTargetUid) return;
    const hoursInput = parseFloat(document.getElementById('gameban-hours-input').value);
    if (!(hoursInput > 0)) { alert('Укажи длительность бана в часах.'); return; }
    const reason = document.getElementById('gameban-reason-input').value.trim() || 'Нарушение правил';
    const until = Math.round(serverNow() + hoursInput * 60 * 60 * 1000); // целое число
    await db.ref('playerBans/' + _gameBanTargetUid).set({
        gameBanUntil: until,
        gameBanReason: reason,
        gameBannedBy: 'admin'
    });
    document.getElementById('gameban-modal').classList.remove('show');
    _gameBanTargetUid = null;
    alert(`Игрок забанен до ${new Date(until).toLocaleString('ru-RU')}.`);
    adminSearchUser();
}
async function removeGameBan(uid) {
    if (!confirm('Снять бан на время?')) return;
    await db.ref('playerBans/' + uid).remove();
    adminSearchUser();
}

// ══ СИСТЕМА ЖАЛОБ ══
const REPORT_THRESHOLD = 5; // показывать начиная с 5 жалоб

function listenReports() {
    sub(db.ref('reports'), snap => {
        const list = document.getElementById('reports-list');
        const empty = document.getElementById('reports-empty');
        const badge = document.getElementById('reports-count-badge');
        if (!list) return;
        list.innerHTML = '';
        let shown = 0;

        snap.forEach(child => {
            const d = child.val();
            const uid = child.key;
            // Считаем самих жалобщиков: поле count можно подделать
            const count = Object.keys(d.reporters || {}).length;
            if (count < REPORT_THRESHOLD) return;
            shown++;

            const row = document.createElement('div');
            row.className = 'report-card';
            row.id = 'report-row-' + uid;

            // Загружаем ник и аватар асинхронно
            row.innerHTML = `
                <div class="report-count">${count}</div>
                <div style="width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,#e74c3c,#8e44ad);display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0;overflow:hidden;" id="rep-av-${uid}">👤</div>
                <div class="report-info">
                    <div class="report-nick" id="rep-nick-${uid}">Загрузка...</div>
                    <div class="report-meta" id="rep-meta-${uid}">${shortId(uid)}</div>
                </div>
                <div class="report-actions">
                    <button class="ua-btn ua-btn-gold" style="background:#f1c40f;" onclick="openGameBanModal('${uid}')">⏱ Бан в игре</button>
                    <button class="ua-btn ua-btn-red" onclick="openBanModal('${uid}')">⛔ Бан на сайте</button>
                    <button class="ua-btn ua-btn-gray" onclick="clearReports('${uid}')">🗑 Сбросить жалобы</button>
                </div>`;
            list.appendChild(row);

            // Загружаем данные пользователя
            db.ref('users/' + uid).once('value').then(uSnap => {
                if (!uSnap.exists()) return;
                const u = uSnap.val();
                const nickEl = document.getElementById('rep-nick-' + uid);
                const metaEl = document.getElementById('rep-meta-' + uid);
                const avEl   = document.getElementById('rep-av-' + uid);
                if (nickEl) nickEl.innerText = unesc(u.nick) || '?';
                _nickByUid[uid] = unesc(u.nick);
                if (metaEl) metaEl.innerText = shortId(uid) + (u.isBannedSite ? ' · ⛔ забанен на сайте' : '');
                if (avEl && (u.avatarIndex ?? -1) >= 0) {
                    const idx = u.avatarIndex;
                    const repAvItem = getAvatarById(String(idx));
                    if (repAvItem) avEl.innerHTML = `<img src="${getAvatarUrl(repAvItem)}" style="width:100%;height:100%;object-fit:contain;background:#111;">`;
                }
            });
        });

        badge.innerText = shown > 0 ? `(${shown})` : '';
        empty.style.display = shown === 0 ? 'block' : 'none';
    });
}
