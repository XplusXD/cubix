// Друзья, заявки, поиск игроков

// ══════════════════════════════════════════════
// ПРОСМОТР ПРОФИЛЯ ДРУГА
// ══════════════════════════════════════════════
async function openFPM(uid,nick,fId){
    const modal=document.getElementById('fpm-modal'),content=document.getElementById('fpm-content');
    modal.classList.add('show');
    content.innerHTML='<p style="color:#555;text-align:center;padding:30px 0;">'+t('loading')+'</p>';
    try{
        const [statsSnap,userSnap]=await Promise.all([
            db.ref('playerStats/'+uid).once('value'),
            db.ref('users/'+uid).once('value')
        ]);
        const s=statsSnap.exists()?statsSnap.val():null;
        const u=userSnap.exists()?userSnap.val():null;
        const friendNickColor=safeColor(u?.nickColor);
        const cups=s?.cups??0,wins=s?.wins??0,losses=s?.losses??0,games=s?.gamesPlayed??0;
        const rank=getRankInfo(cups);
        const online=isOnline(s?.lastOnline);
        const onlineLbl=fmtOnline(s?.lastOnline);
        const wr=games>0?Math.round((wins/games)*100):0;
        const avIdx=u?.avatarIndex??null;

        let isFriend=false,sentReq=false;
        if(_myUid&&uid!==_myUid){
            const [fSnap,outSnap]=await Promise.all([
                db.ref(`friends/${_myUid}/${uid}`).once('value'),
                db.ref(`outgoingRequests/${_myUid}/${uid}`).once('value')
            ]);
            isFriend=fSnap.exists();sentReq=outSnap.exists();
        }

        // Вычисляем всё ДО шаблона — чтобы избежать вложенных шаблонов
        let actionBtn='';
        if(_myUid&&uid!==_myUid){
            if(isFriend)
                actionBtn='<button class="f-btn f-btn-red" style="flex:1;" onclick="removeFriend(\''+uid+'\');closeFPM()">'+t('btn_remove_friend')+'</button>';
            else if(sentReq)
                actionBtn='<button class="f-btn f-btn-gray" style="flex:1;" disabled>'+t('btn_sent')+'</button>';
            else
                actionBtn='<button class="f-btn f-btn-blue" style="flex:1;" onclick="sendRequest(\''+uid+'\',this)">'+t('btn_add')+'</button>';
        }

        const rankSubText = rank.nextName
            ? (_lang==='en'
                ? 'To '+rank.nextName+': '+(rank.nextMin-cups)+' more 🏆'
                : 'До '+rank.nextName+': ещё '+(rank.nextMin-cups)+' 🏆')
            : t('profile_max_rank');

        const noDataHtml = '<p style="color:#555;text-align:center;font-size:14px;margin:10px 0 16px;">'
            + (_lang==='en' ? 'No game data' : 'Нет данных игры') + '</p>';

        const avItem3=getAvatarById(String(avIdx));
        const avHtml=avItem3
            ? '<img src="'+getAvatarUrl(avItem3)+'" style="width:100%;height:100%;object-fit:contain;background:#111;" data-cubix-avatar="true" data-avatar-id="'+avItem3.id+'">'
            : '<span style="font-size:26px;">👤</span>';

        const onlineDot=online
            ? '<div style="position:absolute;bottom:0;right:0;width:12px;height:12px;border-radius:50%;background:#2ecc71;border:2px solid #0f0f0f;"></div>'
            : '';
        const supportBadge=u?.isSupporter
            ? '<span class="support-icon" data-i18n-tip="'+esc(supporterTooltip())+'"><img src="'+SUPPORT_ICON_URL+'"></span>'
            : '';
        const nickColorStyle=friendNickColor ? 'color:'+friendNickColor : '';

        const statsHtml = s ? `
        <div class="fpm-cups-row">
            <div><div class="fpm-cups-num">${cups}</div><div style="font-size:12px;color:#888;">${t('profile_cups')}</div></div>
            <div><div class="fpm-rank-name ${rank.cls}">${rank.name}</div><div class="fpm-rank-sub">${rankSubText}</div></div>
        </div>
        <div class="fpm-stats">
            <div class="fpm-stat"><div class="fpm-stat-val" style="color:#2ecc71;">${wins}</div><div class="fpm-stat-lbl">${t('stat_wins')}</div></div>
            <div class="fpm-stat"><div class="fpm-stat-val" style="color:#e74c3c;">${losses}</div><div class="fpm-stat-lbl">${t('stat_losses')}</div></div>
            <div class="fpm-stat"><div class="fpm-stat-val" style="color:#f1c40f;">${games>0?wr+'%':'—'}</div><div class="fpm-stat-lbl">${t('stat_winrate')}</div></div>
        </div>` : noDataHtml;

        content.innerHTML = `
        <div class="fpm-header">
            <div class="fpm-avatar" style="position:relative;">${avHtml}${onlineDot}</div>
            <div class="fpm-info">
                <div class="fpm-nick" style="${nickColorStyle}">${esc(u?.nick||nick||'?')}${supportBadge}</div>
                <div class="fpm-id">${esc(fId||shortId(uid))}</div>
                <div class="fpm-online" style="color:${online?'#2ecc71':'#555'};">${onlineLbl}</div>
            </div>
        </div>
        ${statsHtml}
        <div class="fpm-actions">
            ${actionBtn}
            <button class="f-btn f-btn-gray" style="flex:1;" onclick="closeFPM()">${t('btn_close')}</button>
        </div>`;
        refreshBlurImages();
    }catch(e){content.innerHTML='<p style="color:#e74c3c;text-align:center;padding:20px;">'+(_lang==='en'?'Failed to load profile.':'Ошибка загрузки профиля.')+'</p>';console.error(e);}
}
function closeFPM(){document.getElementById('fpm-modal').classList.remove('show');}

async function clearReports(uid) {
    if (!confirm('Сбросить все жалобы на этого игрока?')) return;
    await db.ref('reports/' + uid).remove();
}

// ══════════════════════════════════════════════
// ДРУЗЬЯ — АТОМАРНЫЕ ОПЕРАЦИИ
// ══════════════════════════════════════════════
function fillFriendAvatar(wrap,avId,online){
    wrap.innerHTML='';
    const item=(avId===null||avId===undefined)?null:getAvatarById(String(avId));
    if(item){
        const img=document.createElement('img');
        img.src=getAvatarUrl(item);
        img.setAttribute('data-cubix-avatar','true');
        img.setAttribute('data-avatar-id',item.id);
        img.style.cssText='width:100%;height:100%;object-fit:fill;background:#111;transition:filter 0.3s;';
        if(_blurEnabled&&isAvatarSensitive(item))img.style.filter='blur(12px)';
        wrap.appendChild(img);
    }else{
        wrap.innerText='👤';
        // Список аватарок ещё грузится — нарисуем, когда придёт
        if(!_avatarsLoaded&&avId!==null&&avId!==undefined)setTimeout(()=>fillFriendAvatar(wrap,avId,online),500);
    }
    if(online){const dot=document.createElement('div');dot.className='online-dot';wrap.appendChild(dot);}
}
// В friends и заявках лежит копия ника на момент добавления, актуальный — в users
function setCardNick(div,nick){
    const el=div.querySelector('.friend-nick');
    if(!el||!nick)return;
    [...el.childNodes].forEach(n=>{if(n.nodeType===Node.TEXT_NODE)n.remove();});
    el.insertBefore(document.createTextNode(unesc(nick)),el.firstChild);
}
function loadCardNick(div,uid){
    db.ref('users/'+uid+'/nick').once('value').then(s=>setCardNick(div,s.val())).catch(e=>console.error(e));
}
function makeFriendCard(uid,nick,fId,avIdx,online,onlineLbl,buttons){
    const div=document.createElement('div');div.className='friend-card';
    const avWrap=document.createElement('div');avWrap.className='friend-avatar-wrap';avWrap.style.overflow='hidden';
    fillFriendAvatar(avWrap,avIdx,online);
    div.appendChild(avWrap);
    div.insertAdjacentHTML('beforeend',`<div class="friend-info"><div class="friend-nick">${esc(nick)}<span class="friend-badge"></span></div><div class="friend-id">${esc(fId)}</div><div class="friend-online-lbl" style="color:${online?'#2ecc71':'#555'};">${onlineLbl}</div></div><div class="friend-actions">${buttons}</div>`);
    div.onclick=(e)=>{if(!e.target.closest('.f-btn'))openFPM(uid,nick,fId);};
    return div;
}

// Поиск по тегу (#AB12CD34) или по началу ника. С сервером — быстрый запрос по индексу,
// без него — перебор всех игроков, как раньше.
async function findPlayers(query,limit){
    const q=query.trim(),byTag=q.startsWith('#'),tag=q.toUpperCase(),low=q.toLowerCase(),out=[];
    let ref=db.ref('users');
    if(_serverVersion>=1)ref=byTag
        ?ref.orderByChild('id').equalTo(tag).limitToFirst(limit)
        :ref.orderByChild('nickLower').startAt(low).endAt(low+'\uf8ff').limitToFirst(limit);
    const snap=await ref.once('value');
    snap.forEach(c=>{
        const d=c.val();if(!d||typeof d!=='object')return;
        const nick=unesc(d.nick).toLowerCase();
        if(byTag?shortId(c.key)===tag:nick.includes(low))out.push({...d,uid:c.key});
    });
    // Точное совпадение ника — первым
    out.sort((a,b)=>(unesc(b.nick).toLowerCase()===low)-(unesc(a.nick).toLowerCase()===low));
    return out.slice(0,limit);
}

let _searchRun=0;
async function searchPlayer(){
    if(!_myUid){toast(t('fr_sign_in'),true);return;}
    const query=document.getElementById('friendSearchInput').value.trim();
    const rBox=document.getElementById('search-result'),mBox=document.getElementById('search-msg');
    const run=++_searchRun;
    const msg=m=>{mBox.innerText=m;mBox.style.display=m?'block':'none';};
    rBox.style.display='none';rBox.innerHTML='';msg('');
    if(!query)return;
    if(query.length<2){msg(t('fr_min_chars'));return;}
    msg(t('fr_searching'));
    try{
        const uid=_myUid;
        const [found,friends,outgoing,incoming]=await Promise.all([
            findPlayers(query,11),
            db.ref(`friends/${uid}`).once('value'),
            db.ref(`outgoingRequests/${uid}`).once('value'),
            db.ref(`friendRequests/${uid}`).once('value')
        ]);
        if(run!==_searchRun)return;
        const list=found.filter(p=>p.uid!==uid).slice(0,10);
        if(!list.length){msg(t('player_not_found'));return;}
        msg('');
        list.forEach(p=>{
            let btn;
            if(friends.hasChild(p.uid))btn=`<button class="f-btn f-btn-gray" disabled>${t('fr_already')}</button>`;
            else if(incoming.hasChild(p.uid))btn=`<button class="f-btn f-btn-green" onclick="acceptRequest('${p.uid}').then(searchPlayer)">${t('btn_accept')}</button>`;
            else if(outgoing.hasChild(p.uid))btn=`<button class="f-btn f-btn-gray" disabled>${t('btn_sent')}</button>`;
            else btn=`<button class="f-btn f-btn-blue" onclick="sendRequest('${p.uid}',this)">${t('btn_add')}</button>`;
            const card=makeFriendCard(p.uid,p.nick||'?',shortId(p.uid),p.avatarIndex??null,false,'…',btn);
            if(safeColor(p.nickColor))card.querySelector('.friend-nick').style.color=p.nickColor;
            rBox.appendChild(card);
            db.ref('playerStats/'+p.uid+'/lastOnline').once('value').then(s=>setCardOnline(card,p.uid,p.avatarIndex??null,s.val()||0)).catch(()=>{});
        });
        rBox.style.display='block';
    }catch(e){console.error(e);if(run===_searchRun)msg(t('fr_error'));}
}

function setCardOnline(card,uid,avId,ts){
    const online=!!isOnline(ts),lbl=card.querySelector('.friend-online-lbl'),wrap=card.querySelector('.friend-avatar-wrap');
    if(lbl){lbl.innerText=fmtOnline(ts);lbl.style.color=online?'#2ecc71':'#555';}
    if(online&&wrap)fillFriendAvatar(wrap,avId,true);
}

function copyMyTag(){
    if(!_myShortId)return;
    const ok=()=>toast(t('fr_copied'));
    if(navigator.clipboard)navigator.clipboard.writeText(_myShortId).then(ok,()=>prompt('ID',_myShortId));
    else prompt('ID',_myShortId);
}

// ОТПРАВКА
async function sendRequest(toUid,btn){
    if(!_myUid||toUid===_myUid)return;
    if(btn)btn.disabled=true;
    const fail=m=>{toast(m,true);if(btn)btn.disabled=false;};
    try{
        const [friends,incoming,sent]=await Promise.all([
            db.ref(`friends/${_myUid}`).once('value'),
            db.ref(`friendRequests/${_myUid}/${toUid}`).once('value'),
            db.ref(`friendRequests/${toUid}/${_myUid}`).once('value')
        ]);
        if(friends.hasChild(toUid))return fail(t('fr_already'));
        // Этот игрок уже прислал заявку — просто принимаем её
        if(incoming.exists()){await acceptRequest(toUid);return;}
        if(sent.exists()){if(btn)btn.innerText=t('btn_sent');toast(t('fr_already_sent'));return;}
        if(friends.numChildren()>=100)return fail(t('fr_max'));
        const key='lastReq_'+toUid;
        if(Date.now()-parseInt(localStorage.getItem(key)||'0')<30000)return fail(t('fr_wait'));

        const nick=(await db.ref(`users/${toUid}/nick`).once('value')).val();
        await db.ref().update({
            [`friendRequests/${toUid}/${_myUid}`]:{nick:_myNick,id:_myShortId,time:Date.now()},
            [`outgoingRequests/${_myUid}/${toUid}`]:{nick:esc(nick||'?'),id:shortId(toUid),time:Date.now()}
        });
        localStorage.setItem(key,String(Date.now()));
        if(btn)btn.innerText=t('btn_sent');
        toast(t('request_sent'));
    }catch(e){console.error(e);fail(t(/denied/i.test(e.code+' '+e.message)?'fr_refused':'fr_error'));}
}

// ПРИНЯТИЕ — атомарное
async function acceptRequest(fromUid){
    if(!_myUid)return;
    const myFSnap=await db.ref(`friends/${_myUid}`).once('value');
    if(myFSnap.numChildren()>=100){toast(t('fr_max'),true);return;}
    const reqSnap=await db.ref(`friendRequests/${_myUid}/${fromUid}`).once('value');
    if(!reqSnap.exists())return;
    const req=reqSnap.val(),since=Date.now();
    await db.ref().update({
        [`friends/${_myUid}/${fromUid}`]:{nick:req.nick,id:req.id,since},
        [`friends/${fromUid}/${_myUid}`]:{nick:_myNick,id:_myShortId,since},
        [`friendRequests/${_myUid}/${fromUid}`]:null,
        [`friendRequests/${fromUid}/${_myUid}`]:null,
        [`outgoingRequests/${fromUid}/${_myUid}`]:null,
        [`outgoingRequests/${_myUid}/${fromUid}`]:null
    });
    toast(t('fr_added'));
}

// ОТМЕНА ИСХОДЯЩЕЙ
async function cancelRequest(toUid){
    if(!_myUid)return;
    await db.ref().update({[`friendRequests/${toUid}/${_myUid}`]:null,[`outgoingRequests/${_myUid}/${toUid}`]:null});
}

// ОТКЛОНЕНИЕ
// Отметка об отказе: неделю база не пропустит от этого игрока новую заявку
async function declineRequest(fromUid){if(!_myUid)return;db.ref(`friendPrivacy/${_myUid}/declined/${fromUid}`).set(firebase.database.ServerValue.TIMESTAMP).catch(e=>console.error(e));await db.ref(`friendRequests/${_myUid}/${fromUid}`).remove();await db.ref(`outgoingRequests/${fromUid}/${_myUid}`).remove().catch(e=>console.error(e));}

// УДАЛЕНИЕ ИЗ ДРУЗЕЙ — атомарное
async function removeFriend(fUid){
    if(!_myUid)return;
    if(!confirm(_lang==='en'?'Remove from friends?':'Удалить из друзей?'))return;
    await db.ref().update({[`friends/${_myUid}/${fUid}`]:null,[`friends/${fUid}/${_myUid}`]:null});
}

async function clearAllRequests(){if(!_myUid)return;if(!confirm(_lang==='en'?'Clear all incoming requests?':'Удалить все входящие заявки?'))return;const s=await db.ref(`friendRequests/${_myUid}`).once('value'),upd={};s.forEach(c=>{upd[`friendRequests/${_myUid}/${c.key}`]=null;upd[`outgoingRequests/${c.key}/${_myUid}`]=null;});if(Object.keys(upd).length)await db.ref().update(upd);}

// СЛУШАТЕЛЬ ДРУЗЕЙ
function listenFriends(){
    if(!_myUid) return;
    sub(db.ref(`friends/${_myUid}`), snap => {
        const list = document.getElementById('friends-list'),
              empty = document.getElementById('friends-empty'),
              count = document.getElementById('friends-count');
        if(!list) return;
        
        list.innerHTML = '';
        const n = snap.numChildren();
        count.innerText = n > 0 ? `(${n}/100)` : '';
        empty.style.display = n === 0 ? 'block' : 'none';
        
        snap.forEach(child => {
            const d = child.val(), fUid = child.key;
            
            // Создаем карточку (изначально со старым ником из d.nick)
            const div = makeFriendCard(fUid, d.nick, d.id, null, false, '...',
                `<button class="f-btn f-btn-red" onclick="removeFriend('${fUid}');event.stopPropagation()">${t('btn_remove')}</button>`
            );
            list.appendChild(div);
            
            // Объединяем запросы: аватар, онлайн, саппортер, цвет и актуальный ник
            Promise.all([
                db.ref('users/'+fUid+'/avatarIndex').once('value'),
                db.ref('playerStats/'+fUid+'/lastOnline').once('value'),
                db.ref('users/'+fUid+'/isSupporter').once('value'),
                db.ref('users/'+fUid+'/nickColor').once('value'),
                db.ref('users/'+fUid+'/nick').once('value')
            ]).then(([avSnap, olSnap, supSnap, colorSnap, nickSnap]) => {
                const avId = avSnap.val();
                const ts = olSnap.val() || 0;
                const ol = isOnline(ts);
                const isSup = supSnap.val() === true;
                const nickColor = colorSnap.val() || null;
                const actualNick = unesc(nickSnap.val() || d.nick); // Актуальный ник (или старый как запасной)

                // 1. ОБНОВЛЯЕМ НИК И ЦВЕТ В DOM
                const nickEl2 = div.querySelector('.friend-nick');
                if (nickEl2) {
                    setCardNick(div, actualNick);

                    // Применяем цвет ника, если он есть
                    if (safeColor(nickColor)) nickEl2.style.color = nickColor;
                }
                
                // 2. ОБНОВЛЯЕМ АВАТАР И ОНЛАЙН-ТОЧКУ
                const wrap = div.querySelector('.friend-avatar-wrap');
                if (wrap) fillFriendAvatar(wrap, avId, ol);

                // 3. ОБНОВЛЯЕМ ТЕКСТ ПОСЛЕДНЕГО ОНЛАЙНА
                const olLbl = div.querySelector('.friend-online-lbl');
                if (olLbl) { 
                    olLbl.innerText = fmtOnline(ts); 
                    olLbl.style.color = ol ? '#2ecc71' : '#555'; 
                }
                // Кто был в сети недавно — выше
                div.style.order = String(ts ? Math.min(1e7, Math.floor((Date.now() - ts) / 60000)) : 1e7);

                // 4. ОБНОВЛЯЕМ СТАТУС SUPPORTER (ИКОНКУ СЕРДЦА)
                if (isSup) {
                    const badge = div.querySelector('.friend-badge');
                    if (badge) {
                        badge.className = 'support-icon';
                        badge.setAttribute('data-i18n-tip', supporterTooltip());
                        badge.style.cssText = 'margin-left:6px;vertical-align:middle;display:inline-block;width:20px;height:20px;margin-top:-2px;';
                        badge.innerHTML = `<span style="display:block;width:100%;height:100%;text-align:center;font-size:15px;line-height:20px;">💚</span>`;
                    }
                }
            });
        });
    }, 'friends');
}

// СЛУШАТЕЛЬ ВХОДЯЩИХ
function listenIncoming(){
    if(!_myUid)return;
    sub(db.ref(`friendRequests/${_myUid}`),snap=>{
        const section=document.getElementById('incoming-section'),list=document.getElementById('incoming-list'),countEl=document.getElementById('incoming-count'),badge=document.getElementById('req-badge');
        if(!list)return;
        list.innerHTML='';const n=snap.numChildren();
        section.style.display=n>0?'block':'none';countEl.innerText=n>0?`(${n})`:'';
        badge.style.display=n>0?'inline-block':'none';badge.innerText=n;
        snap.forEach(child=>{
            const d=child.val(),fromUid=child.key;
            const div=makeFriendCard(fromUid,d.nick,d.id,null,false,'',
                `<button class="f-btn f-btn-green" onclick="acceptRequest('${fromUid}');event.stopPropagation()">${t('btn_accept')}</button><button class="f-btn f-btn-red" onclick="declineRequest('${fromUid}');event.stopPropagation()">✕</button>`
            );
            list.appendChild(div);
            loadCardNick(div,fromUid);
            db.ref('users/'+fromUid+'/avatarIndex').once('value').then(avSnap=>{
                const wrap = div.querySelector('.friend-avatar-wrap');
                if (wrap) fillFriendAvatar(wrap, avSnap.val(), false);
            });
        });
    }, 'friends');
}

// СЛУШАТЕЛЬ ИСХОДЯЩИХ
function listenOutgoing(){
    if(!_myUid)return;
    sub(db.ref(`outgoingRequests/${_myUid}`),snap=>{
        const section=document.getElementById('outgoing-section'),list=document.getElementById('outgoing-list');
        if(!list)return;
        list.innerHTML='';const n=snap.numChildren();
        section.style.display=n>0?'block':'none';
        snap.forEach(child=>{
            const d=child.val(),toUid=child.key;
            const div=makeFriendCard(toUid,d.nick,d.id,null,false,'',
                `<button class="f-btn f-btn-gray" onclick="cancelRequest('${toUid}');event.stopPropagation()">${t('btn_cancel_req')}</button>`
            );
            list.appendChild(div);
            loadCardNick(div,toUid);
            db.ref('users/'+toUid+'/avatarIndex').once('value').then(avSnap=>{
                const wrap = div.querySelector('.friend-avatar-wrap');
                if (wrap) fillFriendAvatar(wrap, avSnap.val(), false);
            });
        });
    }, 'friends');
}
