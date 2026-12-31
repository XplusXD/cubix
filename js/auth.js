// Регистрация, вход, профиль, удаление аккаунта

// ══════════════════════════════════════════════
// РЕГИСТРАЦИЯ / ВХОД
// ══════════════════════════════════════════════
async function ensurePlayerStats(uid){
    const snap=await db.ref('playerStats/'+uid).once('value');
    if(!snap.exists()){
        await db.ref('playerStats/'+uid).set({cups:0,rank:'Бронза',wins:0,losses:0,gamesPlayed:0,playtimeSeconds:0,lastOnline:Date.now(),achievements:{}});
    }
    // lastOnline отмечает только игра: иначе открытый сайт считался бы игроком в сети
}
// Email видят только сам игрок и админ. Если правила базы ещё старые — пишем по-прежнему
async function savePrivateEmail(uid,email){
    try{await db.ref('privateUsers/'+uid+'/email').set(email);}
    catch(e){await db.ref('users/'+uid+'/email').set(email);}
}
async function register(){


    
    const regDisabledSnap = await db.ref('systemSettings/registrationDisabled').once('value');

    if (regDisabledSnap.val() === true) {
        showErr('reg-err', t('err_reg_closed'));
        return;
    }

    if (!document.getElementById('regConsent').checked) {
        return showErr('reg-err', t('err_consent_required'));
    }

    const nick=document.getElementById('regNick').value.trim();
    const email=document.getElementById('regEmail').value.trim();
    const pass=document.getElementById('regPass').value;

    if(!nick)return showErr('reg-err', t('err_enter_nick'));
    if(nick.length<2)return showErr('reg-err', t('err_nick_short'));
    if(!email)return showErr('reg-err', t('err_enter_email'));
    if(/[<>&"'\\]/.test(nick))return showErr('reg-err', t('err_nick_chars'));
    if(pass.length<6)return showErr('reg-err', t('err_pass_short'));

    try{
        const res=await auth.createUserWithEmailAndPassword(email,pass);

        await db.ref('users/'+res.user.uid).set({
            nick:esc(nick),
            isBannedSite:false,
            banReason:'',
            isAdmin:false,
            avatarIndex:0
        });

        await savePrivateEmail(res.user.uid,email);
        await db.ref('playerStats/'+res.user.uid).set({
            cups:0,
            rank:'Бронза',
            wins:0,
            losses:0,
            gamesPlayed:0,
            playtimeSeconds:0,
            lastOnline:Date.now(),
            achievements:{}
        });

        auth.languageCode = _lang;
        const actionCodeSettings = {
            url: 'https://xplusxd.github.io/cubix',
            handleCodeInApp: true
        };
        await res.user.sendEmailVerification(actionCodeSettings);

        showVerifyScreen(email);

    }catch(e){
        if (window.hcaptcha) window.hcaptcha.reset();

        const msgs={
            'auth/email-already-in-use': t('err_email_used'),
            'auth/invalid-email': t('err_invalid_email'),
            'auth/weak-password': t('err_weak_pass')
        };

        showErr('reg-err',msgs[e.code]||e.message);
    }
}
async function login(){
    const email=document.getElementById('authEmail').value.trim();
    const pass=document.getElementById('authPass').value;
    if(!email)return showErr('login-err', t('err_enter_email'));
    if(!pass)return showErr('login-err', t('err_enter_pass'));
    try{
        const res=await auth.signInWithEmailAndPassword(email,pass);
        if(!res.user.emailVerified)showVerifyScreen(email);
    }catch(e){
        if (window.hcaptcha) window.hcaptcha.reset();
        const msgs={'auth/user-not-found': t('err_not_found'),'auth/wrong-password': t('err_wrong_pass'),'auth/invalid-email': t('err_invalid_email'),'auth/too-many-requests': t('err_too_many'),'auth/invalid-credential': t('err_invalid_cred')};
        showErr('login-err',msgs[e.code]||e.message);
    }
}
function loginGoogle(){
    if (!document.getElementById('googleConsent')?.checked) {
        return showErr('login-err', t('err_consent_required'));
    }
    const p=new firebase.auth.GoogleAuthProvider();
    p.setCustomParameters({prompt:'select_account'});
    auth.signInWithPopup(p).catch(e=>{
        const msgs={'auth/popup-closed-by-user':t('err_popup_closed'),'auth/popup-blocked':t('err_popup_blocked'),'auth/unauthorized-domain':t('err_domain'),'auth/cancelled-popup-request':''};
        const msg=msgs[e.code];if(msg!=='')showErr('login-err',msg||e.message);
    });
}

function onGoogleConsentChange(checked){
    const btn = document.getElementById('google-login-btn');
    if (btn) btn.disabled = !checked;
}
function onRegConsentChange(checked){
    const btn = document.getElementById('reg-submit-btn');
    if (btn) btn.disabled = !checked;
}

async function finishGoogleReg(){
    const user=auth.currentUser;
    const nick=document.getElementById('gNick').value.trim();
    if(!nick)return showErr('gfinish-err', t('err_enter_nick'));
    if(nick.length<2)return showErr('gfinish-err', t('err_nick_short'));
    if(/[<>&"'\\]/.test(nick))return showErr('gfinish-err', t('err_nick_chars'));
    try{
        const regOff=await db.ref('systemSettings/registrationDisabled').once('value');
        if(regOff.val()===true)return showErr('gfinish-err', t('err_reg_closed'));
        await db.ref('users/'+user.uid).set({nick:esc(nick),isBannedSite:false,banReason:'',isAdmin:false,avatarIndex:0});
        await savePrivateEmail(user.uid,user.email||'');
        await db.ref('playerStats/'+user.uid).set({cups:0,rank:'Бронза',wins:0,losses:0,gamesPlayed:0,playtimeSeconds:0,lastOnline:Date.now(),achievements:{}});
        authStateHandler(user);
    }catch(e){showErr('gfinish-err', _lang==='en' ? 'Error. Please try again.' : 'Ошибка. Попробуй снова.');}
}

let resetCooldownTimer=null;
async function resetPassword(){

    const email = document.getElementById('resetEmail').value.trim();
    if (!email) return showErr('reset-err', t('err_enter_email'));

    const lastReset = parseInt(localStorage.getItem('lastReset')||'0'), now = Date.now();
    if (now - lastReset < 60000) { 
        startResetCooldown(Math.ceil((60000-(now-lastReset))/1000)); 
        return; 
    }

    auth.languageCode = _lang;
    const actionCodeSettings = { url: 'https://cubix-web.web.app/auth', handleCodeInApp: false };

    try {
        await auth.sendPasswordResetEmail(email, actionCodeSettings);
        localStorage.setItem('lastReset', String(now));
        document.getElementById('reset-success').style.display = 'block';
        document.getElementById('reset-err').style.display = 'none';
        startResetCooldown(60);
    } catch(e) {
        if (window.hcaptcha) window.hcaptcha.reset();
        const msgs = {
            'auth/invalid-email':  t('err_invalid_email'),
            'auth/user-not-found': t('err_not_found')
        };
        showErr('reset-err', msgs[e.code] || e.message);
    }
}
function startResetCooldown(sec){
    const btn=document.getElementById('reset-btn'),msg=document.getElementById('reset-cooldown');
    if(!btn||!msg)return;
    btn.disabled=true;msg.style.display='block';
    if(resetCooldownTimer)clearInterval(resetCooldownTimer);
    const cooldownMsg = s => _lang==='en' ? `You can retry in ${s} sec.` : `Повторно можно через ${s} сек.`;
    let left=sec;msg.innerText=cooldownMsg(left);
    resetCooldownTimer=setInterval(()=>{left--;if(left<=0){clearInterval(resetCooldownTimer);btn.disabled=false;msg.style.display='none';}else{msg.innerText=cooldownMsg(left);}},1000);
}
(function(){const left=Math.ceil((60000-(Date.now()-parseInt(localStorage.getItem('lastReset')||'0')))/1000);if(left>0)startResetCooldown(left);})();
function logout(){auth.signOut();}
async function deleteAccount(){
    const confirmText = _lang === 'en' ? 'Delete account permanently?' : 'Удалить аккаунт навсегда?';
    const confirmText2 = _lang === 'en' ? 'Are you sure? This cannot be undone.' : 'Точно уверен? Это нельзя отменить.';
    if(!confirm(confirmText)) return;
    if(!confirm(confirmText2)) return;

    const user = auth.currentUser;
    if (!user) return;
    try {
        // Firebase удаляет аккаунт только при свежем входе (5 минут).
        // Проверяем это ДО удаления данных, иначе данные сотрутся, а аккаунт останется
        const token = await user.getIdTokenResult();
        if (Date.now() - new Date(token.authTime).getTime() > 4 * 60 * 1000) throw { code: 'auth/requires-recent-login' };
        // Статистика первой: если база откажет (игровой бан), остальное не тронем
        await db.ref('playerStats/' + user.uid).remove();
        try {
            const [fr, inc, out] = await Promise.all(['friends', 'friendRequests', 'outgoingRequests'].map(n => db.ref(n + '/' + user.uid).once('value')));
            const upd = {};
            fr.forEach(c => { upd[`friends/${c.key}/${user.uid}`] = null; upd[`friends/${user.uid}/${c.key}`] = null; });
            inc.forEach(c => { upd[`outgoingRequests/${c.key}/${user.uid}`] = null; upd[`friendRequests/${user.uid}/${c.key}`] = null; });
            out.forEach(c => { upd[`friendRequests/${c.key}/${user.uid}`] = null; upd[`outgoingRequests/${user.uid}/${c.key}`] = null; });
            if (Object.keys(upd).length) await db.ref().update(upd);
        } catch (e) { console.error(e); }
        await db.ref('users/' + user.uid).remove();
        await db.ref('privateUsers/' + user.uid).remove().catch(() => {});
        await user.delete();
        alert(_lang === 'en' ? 'Account deleted.' : 'Аккаунт удалён.');
    } catch(e) {
        if (e.code === 'auth/requires-recent-login') {
            alert(_lang === 'en' 
                ? 'For security, please sign out and sign in again before deleting your account.' 
                : 'Для безопасности выйди и снова войди в аккаунт, затем повтори удаление.');
        } else {
            alert(_lang === 'en' ? 'Error. Try again.' : 'Ошибка. Попробуй снова.');
        }
    }
}

// ══════════════════════════════════════════════
// СТАТИСТИКА ПРОФИЛЯ
// ══════════════════════════════════════════════
function updateProfileStats(s){
    _lastStats=s;
    const tb=document.getElementById('profile-trophy-block'),sg=document.getElementById('profile-stats-grid'),ns=document.getElementById('no-stats-hint'),rb=document.getElementById('dispRankBadge');
    if(!s){tb.style.display='none';sg.style.display='none';if(ns)ns.style.display='block';rb.style.display='none';return;}
    tb.style.display='block';sg.style.display='grid';if(ns)ns.style.display='none';
    const cups=s.cups??0,wins=s.wins??0,losses=s.losses??0,games=s.gamesPlayed??0,playSec=s.playtimeSeconds??0;
    const achCount=Object.keys(s.achievements||{}).length,rank=getRankInfo(cups);
    document.getElementById('disp-cups').innerText=cups;
    // s.rank хранится в Firebase на русском — всегда используем переведённое имя из getRankInfo
    document.getElementById('disp-rank').innerText = rank.name;
    document.getElementById('disp-rank').className='trophy-rank-name '+rank.cls;
    document.getElementById('disp-rank-sub').innerText = rank.nextName 
        ? (_lang === 'en' 
            ? `To ${rank.nextName}: ${rank.nextMin-cups} more 🏆` 
            : `До ${rank.nextName}: ещё ${rank.nextMin-cups} 🏆`)
        : t('profile_max_rank');
    document.getElementById('rank-prog-cur').innerText = rank.name;
    document.getElementById('rank-prog-next').innerText = rank.nextName 
        ? (_lang === 'en'
            ? `next: ${rank.nextName} (${rank.nextMin} 🏆)`
            : `следующий: ${rank.nextName} (${rank.nextMin} 🏆)`)
        : (_lang === 'en' ? '🏆 Max rank!' : '🏆 Макс. ранг!');
    document.getElementById('rank-prog-fill').style.width=rank.pct+'%';
    rb.innerText=rank.name;rb.className='profile-rank-badge '+rank.cls;rb.style.display='inline-block';rb.style.border='1px solid currentColor';
    document.getElementById('disp-wins').innerText=wins;
    document.getElementById('disp-losses').innerText=losses;
    document.getElementById('disp-games').innerText=games;
    document.getElementById('disp-playtime').innerText=fmtPlaytime(playSec);
    const wr=games>0?Math.round((wins/games)*100):0;
    document.getElementById('disp-winrate').innerText=games>0?wr+'%':'—';
    document.getElementById('winrate-bar').style.width=wr+'%';
    document.getElementById('disp-ach').innerText=achCount;
    document.getElementById('ach-label-cur').innerText=achCount;
    document.getElementById('ach-label-total').innerText='/ '+TOTAL_ACHIEVEMENTS;
    document.getElementById('ach-bar-fill').style.width=Math.min(100,Math.round((achCount/TOTAL_ACHIEVEMENTS)*100))+'%';
}

async function resetPasswordFromProfile() {
    const user = auth.currentUser;
    if (!user || !user.email) return;

    const COOLDOWN = 20 * 60 * 1000; // 20 минут
    const lastReset = parseInt(localStorage.getItem('lastProfileReset') || '0');
    const now = Date.now();
    const left = COOLDOWN - (now - lastReset);

    if (left > 0) {
        const mins = Math.ceil(left / 60000);
        alert(_lang === 'en'
            ? `Please wait ${mins} more minute(s) before requesting another reset.`
            : `Подожди ещё ${mins} мин. перед повторным запросом.`);
        return;
    }

    const btn = document.getElementById('profile-reset-pass-btn');
    try {
        auth.languageCode = _lang;
        const actionCodeSettings = { url: 'https://cubix-web.web.app/auth', handleCodeInApp: false };
        await auth.sendPasswordResetEmail(user.email, actionCodeSettings);
        localStorage.setItem('lastProfileReset', String(now));
        if (btn) {
            btn.innerText = t('profile_reset_sent');
            btn.disabled = true;
            setTimeout(() => { btn.innerText = t('profile_reset_pass'); btn.disabled = false; }, 5000);
        }
    } catch(e) {
        alert(_lang === 'en' ? 'Error sending email.' : 'Ошибка отправки.');
    }
}

// ══════════════════════════════════════════════
// AUTH STATE
// ══════════════════════════════════════════════
async function authStateHandler(user){
    const run=++_authRun;
    clearSubs();
    const af=document.getElementById('auth-forms'),pd=document.getElementById('profile-data'),vs=document.getElementById('verify-screen');
    const ab=document.getElementById('admin-nav-btn'),fb=document.getElementById('friends-nav-btn');
    const ib=document.getElementById('images-nav-btn'); if(ib) ib.style.display='none';
    ab.style.display='none';fb.style.display='none';_isAdmin=false;_myUid=null;
    document.getElementById('upload-box').style.display='none';

    _myIsSupporter=false;_myNickColor=null;
    document.getElementById('nick-color-pencil')?.remove();
    if(!user&&['admin-page','images-page','friends-page'].some(id=>document.getElementById(id).classList.contains('active')))showPage('home','background-red.png',document.querySelector('.nav-btn'));

    if(!user){af.style.display='block';pd.style.display='none';vs.style.display='none';showForm('login-form');return;}
    const isGoogle=user.providerData.some(p=>p.providerId==='google.com');
    if(!user.emailVerified&&!isGoogle){af.style.display='none';pd.style.display='none';vs.style.display='block';document.getElementById('verify-email-text').innerText=t('verify_sent')+user.email;return;}
    const snap=await db.ref('users/'+user.uid).once('value');
    if(run!==_authRun)return;
    if(!snap.exists()){af.style.display='block';pd.style.display='none';vs.style.display='none';showForm('google-finish-form');return;}
    const d=snap.val();
    if(d.isBannedSite){await auth.signOut();showBanModal(d.banReason);af.style.display='block';pd.style.display='none';vs.style.display='none';showForm('login-form');return;}
    const tempBan=(await db.ref('playerBans/'+user.uid).once('value').catch(()=>null))?.val();
    if(run!==_authRun)return;
    if(isSiteTempBan(tempBan)){await auth.signOut();showTempBanModal(tempBan);af.style.display='block';pd.style.display='none';vs.style.display='none';showForm('login-form');return;}

    af.style.display='none';vs.style.display='none';pd.style.display='block';
    _myUid=user.uid;_myNick=unesc(d.nick);_myShortId=shortId(user.uid);_myAvatar = (d.avatarIndex !== undefined && d.avatarIndex !== null) ? d.avatarIndex : -1;

    document.getElementById('dispNick').innerText=_myNick;
    document.getElementById('dispId').innerText=_myShortId;
    document.getElementById('fr-my-tag').innerText=_myShortId;
    document.getElementById('dispEmail').innerText=user.email;
    document.getElementById('userNick').value=_myNick;
    window._currentUserData={uid:user.uid,nick:_myNick,id:_myShortId};

    // ──────────────────────────────────────────────
    // ВСТАВКА ОТ КЛОДА (Данные саппортера и карандашик)
    // ──────────────────────────────────────────────
    _myIsSupporter = d.isSupporter === true;
    _myNickColor = d.nickColor || null;
    // Загружаем язык из Firebase (приоритет над localStorage)
    if (d.lang && (d.lang === 'ru' || d.lang === 'en')) {
        const changed = d.lang !== _lang;
        _lang = d.lang;
        localStorage.setItem('cubix_lang', d.lang);
        if (changed) { renderHomeGallery(); renderGalleryPage(); }
    }
    updateLangButtons();
    applyLang();
    applyMyNickColor();

    // Добавляем кнопку карандашика к нику если саппортер
    if (_myIsSupporter) {
        const oldBtn = document.getElementById('nick-color-pencil');
        if (oldBtn) oldBtn.remove();
    
        const pencilBtn = document.createElement('span');
        pencilBtn.id = 'nick-color-pencil';
        pencilBtn.className = 'nick-color-btn';
        pencilBtn.title = _lang === 'en' ? 'Change nickname color' : 'Сменить цвет ника';
        pencilBtn.innerHTML = '✏️';
        pencilBtn.onclick = (e) => { e.stopPropagation(); openNickColorModal(); };
    
        // Вставляем в profile-meta после #dispId
        const metaEl = document.querySelector('.profile-meta');
        if (metaEl) metaEl.appendChild(pencilBtn);
    }
    // ──────────────────────────────────────────────

    // Аватар в профиле
    // Если список уже загружен — рендерим сразу, иначе ждём
    if (_avatarsLoaded) {
        renderAvatarById(document.getElementById('myAvatarRing'), _myAvatar, 84);
    } else {
        // Покажем заглушку, аватарка подтянется когда загрузится avatarsList
        document.getElementById('myAvatarRing').innerText = '👤';
    }

    // Слушатель бана
    sub(db.ref('users/'+user.uid+'/isBannedSite'),async s=>{
        if(s.val()!==true)return;
        const rs=await db.ref('users/'+user.uid+'/banReason').once('value').catch(()=>null);
        await auth.signOut();showBanModal(rs&&rs.val());
    });
    sub(db.ref('playerBans/'+user.uid),async s=>{
        const ban=s.val();
        if(isSiteTempBan(ban)){await auth.signOut();showTempBanModal(ban);}
    });

    try{await ensurePlayerStats(user.uid);}catch(e){console.error(e);}
    if(run!==_authRun)return;
    sub(db.ref('playerStats/'+user.uid),s=>updateProfileStats(s.exists()?s.val():null));

    fb.style.display='inline-block';
    listenFriends();listenIncoming();listenOutgoing();loadFriendPrivacy();

    if(d.isAdmin===true){_isAdmin=true;ab.style.display='inline-block';document.getElementById('upload-box').style.display='block';loadModeration();loadAdminGallery();listenReports();loadSensitiveAvatarGrid();renderAvatarsAdminList();document.getElementById('images-nav-btn').style.display='inline-block';initGameImagesAdmin();}
    loadMyGallery(user.uid);
}
