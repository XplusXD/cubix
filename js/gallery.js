// Галерея, скачивание, модерация

// ══════════════════════════════════════════════
// ГАЛЕРЕЯ — работает БЕЗ логина (из db.ref прямо)
// ══════════════════════════════════════════════
const ITEMS_PER_PAGE_G = 10;

// Публичная галерея — подписка при загрузке страницы
function startGallery() {
db.ref('gallery').on('value', snap => {
    allGalleryItems=[];
    snap.forEach(child=>{ const d=child.val(); if(!d.hidden) allGalleryItems.push({key:child.key,...d}); });
    allGalleryItems.reverse();
    renderHomeGallery();
    renderGalleryPage();
});
}


// Главная — 5 последних
function renderHomeGallery(){
    const h=document.getElementById('home-gallery');
    if(h){ h.innerHTML=''; allGalleryItems.slice(0,5).forEach(d=>h.appendChild(makeCard(d))); }
}

function renderGalleryPage(){
    const grid=document.getElementById('full-gallery'),pag=document.getElementById('gallery-pagination');
    if(!grid||!pag)return;
    const total=Math.ceil(allGalleryItems.length/ITEMS_PER_PAGE_G)||1;
    if(currentPage>total)currentPage=total;
    grid.innerHTML='';
    allGalleryItems.slice((currentPage-1)*ITEMS_PER_PAGE_G,currentPage*ITEMS_PER_PAGE_G).forEach(d=>grid.appendChild(makeCard(d)));
    pag.innerHTML='';
    for(let i=1;i<=total;i++){const btn=document.createElement('button');btn.className='page-btn'+(i===currentPage?' active':'');btn.textContent=i;btn.onclick=()=>{currentPage=i;renderGalleryPage();};pag.appendChild(btn);}
}

function makeCard(d) {
    const meta = (d.width && d.height) ? `${d.width}x${d.height}` : '';
    const idBadge = d.authorId ? `<span class="card-author-id">${esc(d.authorId)}</span>` : '';
    const isSens = d.sensitive === true;
    const card = document.createElement('div');
    card.className = 'card' + (isSens ? ' sensitive-card' : '');
    const img = document.createElement('img');
    img.src = d.url;
    img.loading = 'lazy';
    img.style.cssText = 'width:100%;aspect-ratio:16/9;object-fit:cover;cursor:pointer;display:block;';
    img.onclick = () => openFull(d.url);
    if (isSens) {
        img.setAttribute('data-sensitive', 'true');
        if (_blurEnabled) img.classList.add('img-blur');
        img.onclick = () => {
            if (_blurEnabled && img.classList.contains('img-blur')) {
                img.classList.remove('img-blur');
                setTimeout(() => { if (_blurEnabled) img.classList.add('img-blur'); }, 4000);
            } else {
                openFull(d.url);
            }
        };
    }

    // ↓ Создаем HTML для иконки саппорта, если у автора есть этот статус в базе (authorIsSupporter)
    const supportBadge = d.authorIsSupporter ? `<span class="support-icon" data-i18n-tip="${esc(supporterTooltip())}" style="margin-left:5px; vertical-align:middle; display:inline-block; width:20px; height:20px;"><span style="display:block;width:100%;height:100%;text-align:center;font-size:15px;line-height:20px;">💚</span></span>` : '';

    // Здесь мы вставили ${supportBadge} сразу после ${idBadge}
    card.innerHTML = `${isSens ? '<span class="sensitive-badge">sensitive</span>' : ''}<div class="card-info"><div class="card-author" style="${safeColor(d.authorNickColor) ? `color:${d.authorNickColor}` : ''}">${esc(d.author)}${idBadge}${supportBadge}</div><div class="card-desc">${esc(d.desc) || `<em style="color:#555">${_lang === 'en' ? 'no description' : 'нет описания'}</em>`}</div><div class="card-meta"><span>📅 ${esc(fmtTime(d.time))}</span><span>📐 ${meta}</span></div></div>`;
    
    card.insertBefore(img, card.firstChild);
    return card;
}


function loadMyGallery(uid) {
    const grid  = document.getElementById('my-gallery');
    const empty = document.getElementById('my-gallery-empty');
    if (!grid) return;
    // Сначала очищаем
    grid.innerHTML = '';
    if (empty) empty.style.display = 'none';

    sub(db.ref('gallery').orderByChild('uid').equalTo(uid), snap => {
        grid.innerHTML = '';
        let all = [];
        snap.forEach(c => { const v = c.val(); if (v) all.push(v); });
        all.reverse();
        const visible = all.filter(d => !d.hidden);
        visible.forEach(d => {
            const meta = (d.width && d.height) ? `${d.width}x${d.height}` : '';
            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `<img src="${esc(d.url)}" onclick="openFull(this.src)" loading="lazy">
                <div class="card-info">
                    <div class="card-desc">${esc(d.desc) || ''}</div>
                    <div class="card-meta">
                        <span>📅 ${esc(fmtTime(d.time))}</span>
                        <span>📐 ${meta}</span>
                    </div>
                </div>`;
            grid.appendChild(card);
        });
        if (empty) empty.style.display = visible.length === 0 ? 'block' : 'none';
    });
}

let _dlCount = 0;

function updateDlCount() {
    const el = document.getElementById('dl-count');
    if (el) el.innerText = _lang === 'en'
        ? `⬇ downloads: ${_dlCount}`
        : `⬇ загрузок: ${_dlCount}`;
}

let _dlVersion = '';

function updateDlVersionLabel() {
    const lbl = document.getElementById('dl-version-label');
    if (!lbl) return;
    lbl.innerText = _dlVersion
        ? (_lang === 'en' ? 'Version: ' : 'Версия: ') + _dlVersion
        : '';
}
    
// ══════════════════════════════════════════════
// СКАЧИВАНИЕ
// ══════════════════════════════════════════════
async function downloadGame() {
    const link = window._downloadLink;
    if (!link || link === '#') {
        alert(_lang === 'en' ? 'Download link is not available yet. Try again later.' : 'Ссылка на скачивание пока недоступна. Попробуй позже.');
        return;
    }
    // Сначала открываем: после await браузер блокирует окно, а ошибка счётчика срывала скачивание
    window.open(link, '_blank');
    try { await db.ref('downloads/v05').transaction(c => (c || 0) + 1); } catch (e) { console.error(e); }
}

// Читаем счётчик при загрузке страницы
function startDownloads() {
db.ref('downloads/v05').on('value', snap => {
    _dlCount = snap.val() || 0;
    updateDlCount();
});
}

// ══════════════════════════════════════════════
// ЗАГРУЗКА СКРИНШОТА
// ══════════════════════════════════════════════
async function checkAuthAndTriggerUpload(){
    if(!auth.currentUser || !_isAdmin) return;
    document.getElementById('fileInput').click();
}
async function handleUpload() {
    const user = auth.currentUser;
    if (!user || !_isAdmin) return;

    const file = document.getElementById('fileInput').files[0];
    if (!file) return;
    const status = document.getElementById('statusMsg'), btn = document.getElementById('uploadBtn');
    if (!file.type.startsWith('image/')) { status.innerText = '❌ Только изображения!'; return; }
    if (file.size > 5 * 1024 * 1024) { status.innerText = '❌ Файл слишком большой (макс. 5 МБ).'; return; }

    status.innerText = '⏳ Загрузка...'; btn.disabled = true;
    try {
        const imgInfo = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res({ w: i.width, h: i.height }); i.onerror = () => rej(new Error('bad image')); i.src = URL.createObjectURL(file); });
        const storagePath = 'gallery/' + Date.now() + '_' + file.name;
        const ref = storage.ref(storagePath);
        await ref.put(file);
        const url = await ref.getDownloadURL();
        const ud = window._currentUserData || {};

        await db.ref('gallery').push({
            url, storagePath,
            author: esc(ud.nick || 'Admin'),
            authorId: esc(ud.id || ''),
            uid: user.uid,
            authorIsSupporter: _myIsSupporter,
            authorNickColor: _myNickColor || null,
            desc: esc(document.getElementById('userDesc').value),
            width: imgInfo.w,
            height: imgInfo.h,
            time: new Date().toLocaleString()
        });

        status.innerText = '✅ Опубликовано!';
        document.getElementById('userDesc').value = '';
        document.getElementById('fileInput').value = '';
    } catch (e) {
        status.innerText = '❌ Ошибка загрузки.';
        console.error(e);
    }
    document.getElementById('fileInput').value = '';
    btn.disabled = false;
}

// ══════════════════════════════════════════════
// МОДЕРАЦИЯ
// ══════════════════════════════════════════════
function loadModeration(){
    const grid=document.getElementById('moderation-grid'),empty=document.getElementById('mod-empty'),badge=document.getElementById('mod-count'),qcount=document.getElementById('mod-queue-count');
    if(!grid)return;
    sub(db.ref('moderation'),snap=>{
        grid.innerHTML='';const count=snap.numChildren();
        badge.style.display=count>0?'inline-block':'none';badge.innerText=count;
        qcount.innerText=count>0?`(${count})`:'';
        empty.style.display=count===0?'block':'none';if(count===0)return;
        snap.forEach(child=>{
            const d=child.val(),key=child.key;
            const card=document.createElement('div');card.className='card';card.id='modcard-'+key;
            // Античит игры пишет сюда же, но это не фото: одобрять нечего
            if(d.type==='antiCheat'){
                const tUid=String(d.targetUid||'');
                card.innerHTML=`<div class="card-info"><div class="card-author" style="color:#e74c3c;">🛡 Античит: ${esc(d.targetNick||'?')} <span class="card-author-id">${esc(tUid?shortId(tUid):'')}</span></div><div class="card-desc">${esc(d.reasonCode)}<br>${esc(d.details)}</div><div class="card-meta" style="margin-bottom:10px;"><span>📅 ${esc(d.createdAt?new Date(d.createdAt).toLocaleString('ru-RU'):'---')}</span><span>от ${esc(d.uid?shortId(String(d.uid)):'?')}</span></div><div style="display:flex;gap:6px;flex-wrap:wrap;"><button class="mod-btn mod-btn-edit">⏱ Бан в игре</button><button class="mod-btn mod-btn-reject" onclick="rejectPhoto('${key}')">🗑 Удалить</button></div><p id="mod-status-${key}" style="color:#f1c40f;font-size:13px;margin-top:8px;min-height:1em;"></p></div>`;
                card.querySelector('.mod-btn-edit').onclick=()=>{if(!tUid)return;_nickByUid[tUid]=unesc(d.targetNick);openGameBanModal(tUid);};
                grid.appendChild(card);
                return;
            }
            card.innerHTML=`<img src="${esc(d.url)}" onclick="openFull(this.src)"><div class="card-info"><div class="card-author">${esc(d.author)} <span class="card-author-id">${esc(d.authorId||'')}</span></div><div id="mod-view-${key}"><div class="card-desc">${esc(d.desc)||'<em style="color:#555">нет описания</em>'}</div><div class="card-meta" style="margin-bottom:10px;"><span>📅 ${esc(fmtTime(d.time))}</span><span>📐 ${d.width&&d.height?d.width+'x'+d.height:''}</span></div><div style="display:flex;gap:6px;flex-wrap:wrap;"><button class="mod-btn mod-btn-approve" onclick="approvePhoto('${key}')">✅ Одобрить</button><button class="mod-btn mod-btn-reject" onclick="rejectPhoto('${key}')">🗑 Удалить</button><button class="mod-btn mod-btn-edit" onclick="startEditMod('${key}')">✏️ Изменить</button></div></div><div id="mod-edit-${key}" style="display:none;"><textarea class="edit-field" id="mod-edit-desc-${key}" style="min-height:60px;resize:vertical;">${esc(d.desc||'')}</textarea><input class="edit-field" id="mod-edit-time-${key}" value="${esc(d.time||'')}"><div style="display:flex;gap:6px;margin-top:4px;"><button class="mod-btn mod-btn-approve" onclick="saveMod('${key}')">💾 Сохранить</button><button class="mod-btn mod-btn-hide" onclick="cancelEditMod('${key}')">✕ Отмена</button></div></div><p id="mod-status-${key}" style="color:#f1c40f;font-size:13px;margin-top:8px;min-height:1em;"></p></div>`;
            grid.appendChild(card);
        });
    });
}
function startEditMod(k){document.getElementById('mod-view-'+k).style.display='none';document.getElementById('mod-edit-'+k).style.display='block';}
function cancelEditMod(k){document.getElementById('mod-view-'+k).style.display='block';document.getElementById('mod-edit-'+k).style.display='none';}
async function saveMod(k){const desc=document.getElementById('mod-edit-desc-'+k).value,time=document.getElementById('mod-edit-time-'+k).value,st=document.getElementById('mod-status-'+k);st.innerText='⏳';try{await db.ref('moderation/'+k).update({desc,time});cancelEditMod(k);st.innerText='✅ Сохранено!';setTimeout(()=>{st.innerText='';},2000);}catch(e){st.innerText='❌ Ошибка.';}}
async function approvePhoto(k){const st=document.getElementById('mod-status-'+k);st.innerText='⏳';try{const s=await db.ref('moderation/'+k).once('value');if(!s.exists())return;await db.ref('gallery').push(s.val());await db.ref('moderation/'+k).remove();}catch(e){st.innerText='❌ Ошибка.';}}
async function rejectPhoto(k){if(!confirm('Удалить запись навсегда?'))return;const st=document.getElementById('mod-status-'+k);st.innerText='⏳';try{const s=await db.ref('moderation/'+k).once('value');if(s.exists()){const data=s.val();if(data.storagePath){try{await storage.ref(data.storagePath).delete();}catch(_){}}await db.ref('moderation/'+k).remove();}}catch(e){st.innerText='❌ Ошибка.';}}

// ══════════════════════════════════════════════
// АДМИН ГАЛЕРЕЯ
// ══════════════════════════════════════════════
function loadAdminGallery() {
    const grid = document.getElementById('admin-gallery-grid');
    const pag  = document.getElementById('admin-gallery-pagination');
    if (!grid) return;
    sub(db.ref('gallery'), snap => {
        adminAllItems = [];
        snap.forEach(c => {
            const v = c.val();
            if (v && v.url) adminAllItems.push({ key: c.key, ...v });
        });
        adminAllItems.reverse();
        renderAdminPage(grid, pag);
    });
}
function renderAdminPage(grid,pag){
    const total=Math.ceil(adminAllItems.length/ITEMS_PER_PAGE)||1;
    if(adminPage>total)adminPage=total;
    grid.innerHTML='';
    adminAllItems.slice((adminPage-1)*ITEMS_PER_PAGE,adminPage*ITEMS_PER_PAGE).forEach(d=>{
        const isH=d.hidden===true,meta=(d.width&&d.height)?`${d.width}x${d.height}`:'';
        const card=document.createElement('div');card.className='card'+(isH?' hidden-card':'');card.id='admcard-'+d.key;
        card.innerHTML=`<div style="position:relative;"><img src="${esc(d.url)}" onclick="openFull(this.src)" loading="lazy">${isH?'<div style="position:absolute;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.65);display:flex;align-items:center;justify-content:center;pointer-events:none;font-size:16px;color:#e74c3c;">🚫 СКРЫТО</div>':''}</div><div class="card-info"><div class="card-author">${esc(d.author)} <span class="card-author-id">${esc(d.authorId||'')}</span></div><div id="admview-${d.key}"><div class="card-desc">${esc(d.desc)||'<em style="color:#555">нет описания</em>'}</div><div class="card-meta"><span>📅 ${esc(fmtTime(d.time))}</span><span>📐 ${meta}</span></div><div class="card-actions"><button class="icon-btn" onclick="toggleHide('${d.key}',${isH})">${isH?'👁':'🙈'}</button><button class="icon-btn" onclick="toggleSensitive('${d.key}',${d.sensitive===true})" title="Sensitive" style="color:${d.sensitive===true?'#e74c3c':'#555'}">${d.sensitive===true?'🔞':'👁‍🗨'}</button><button class="icon-btn" onclick="startEditGallery('${d.key}')">✏️</button><span class="card-actions-spacer"></span><button class="icon-btn del" onclick="deleteFromGallery('${d.key}')">🗑️</button></div></div><div id="admedit-${d.key}" style="display:none;"><textarea class="edit-field" id="adm-edit-desc-${d.key}" style="min-height:60px;resize:vertical;">${esc(d.desc||'')}</textarea><input class="edit-field" id="adm-edit-time-${d.key}" value="${esc(d.time||'')}"><div style="display:flex;gap:6px;margin-top:6px;"><button class="mod-btn mod-btn-approve" onclick="saveGalleryEdit('${d.key}')">💾 Сохранить</button><button class="mod-btn mod-btn-hide" onclick="cancelEditGallery('${d.key}')">✕ Отмена</button></div></div><p id="adm-status-${d.key}" style="color:#f1c40f;font-size:13px;margin-top:6px;min-height:1em;"></p></div>`;
        grid.appendChild(card);
    });
    pag.innerHTML='';
    for(let i=1;i<=total;i++){const btn=document.createElement('button');btn.className='page-btn'+(i===adminPage?' active':'');btn.textContent=i;btn.onclick=()=>{adminPage=i;renderAdminPage(grid,pag);};pag.appendChild(btn);}
}
async function toggleHide(key,cur){try{await db.ref('gallery/'+key).update({hidden:!cur});}catch(e){console.error(e);}}
function startEditGallery(k){document.getElementById('admview-'+k).style.display='none';document.getElementById('admedit-'+k).style.display='block';}
function cancelEditGallery(k){document.getElementById('admview-'+k).style.display='block';document.getElementById('admedit-'+k).style.display='none';}
async function saveGalleryEdit(k){const desc=document.getElementById('adm-edit-desc-'+k).value,time=document.getElementById('adm-edit-time-'+k).value,st=document.getElementById('adm-status-'+k);st.innerText='⏳';try{await db.ref('gallery/'+k).update({desc,time});cancelEditGallery(k);st.innerText='✅ Сохранено!';setTimeout(()=>{st.innerText='';},2000);}catch(e){st.innerText='❌ Ошибка.';}}
async function deleteFromGallery(key){if(!confirm('Удалить фото навсегда?'))return;const st=document.getElementById('adm-status-'+key);st.innerText='⏳';try{const s=await db.ref('gallery/'+key).once('value');if(s.exists()){const data=s.val();if(data.storagePath){try{await storage.ref(data.storagePath).delete();}catch(_){}}await db.ref('gallery/'+key).remove();}}catch(e){st.innerText='❌ Ошибка.';}}
