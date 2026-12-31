// Подключение Firebase, общие функции, аватарки, навигация

// ═══════════════════════════════════════════
// FIREBASE
// ═══════════════════════════════════════════
const firebaseConfig = {
    apiKey:"AIzaSyCA7XdMGOwDx_OQ8lGHyz0ttw5952KZHM8",
    authDomain:"cubix-web.firebaseapp.com",
    databaseURL:"https://cubix-web-default-rtdb.europe-west1.firebasedatabase.app",
    projectId:"cubix-web",
    storageBucket:"cubix-web.firebasestorage.app",
    messagingSenderId:"230148294770",
    appId:"1:230148294770:web:e9cd48f457359039dd5aeb"
};
firebase.initializeApp(firebaseConfig);
const db=firebase.database(), storage=firebase.storage(), auth=firebase.auth();
//auth.languageCode = _lang;

function startAvatars() {
db.ref('avatarsList').on('value', snap => {
    _avatarsList = [];
    snap.forEach(child => {
        const val = child.val();
        if (val && val.url) { // Только записи с URL
            _avatarsList.push({ id: child.key, ...val });
        }
    });
    _avatarsList.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    _avatarsLoaded = true;

    // Обновляем аватарку профиля
    if (_myUid && _myAvatar !== -1 && _myAvatar !== undefined) {
        renderAvatarById(document.getElementById('myAvatarRing'), _myAvatar, 84);
    }

    // Обновляем sensitive набор
    
    refreshBlurImages();

    // Обновляем список в админке
    if (_isAdmin) {
        renderAvatarsAdminList();
        loadSensitiveAvatarGrid();
    }
});
}

    
// ══ ИНИЦИАЛИЗАЦИЯ ЯЗЫКА И БЛЮРА (ПЕРВЫМИ!) ══
let _blurEnabled = localStorage.getItem('cubix_blur') !== 'off';
let _sensitiveAvatars = new Set(); // индексы аватарок которые надо блюрить
// При первом посещении — определяем язык системы и сохраняем
let _lang = (() => {
    const saved = localStorage.getItem('cubix_lang');
    if (saved) return saved;
    const detected = navigator.language.startsWith('ru') ? 'ru' : 'en';
    localStorage.setItem('cubix_lang', detected);
    return detected;
})();

// Тултип для значка саппортера (используется в нескольких местах)
function supporterTooltip() {
    return _lang === 'en' ? 'This player supports CubiX 💚' : 'Этот игрок поддержал CubiX 💚';
}

// ══════════════════════════════════════════════
// КОНСТАНТЫ
// ══════════════════════════════════════════════
// Папка с аватарами на GitHub. Файлы: 1.jpg/png ... 127.jpg/png
// Если добавишь 128.jpg — просто измени AVATAR_COUNT на 128
// Аватарки теперь из Firebase Storage
let _avatarsList = []; // массив {id, order, url, urlEn, sensitive, name}
let _avatarsLoaded = false;

function getAvatarUrl(item) {
    if (_lang === 'en' && item.urlEn && item.urlEn.trim()) return item.urlEn;
    return item.url;
}

// Новая функция — sensitive с учётом языка
function isAvatarSensitive(item) {
    if (_lang === 'en' && item.urlEn && item.urlEn.trim()) {
        return item.sensitiveEn === true;
    }
    return item.sensitive === true;
}

function getAvatarById(id) {
    return _avatarsList.find(a => a.id === id) || null;
}

const TOTAL_ACHIEVEMENTS = 20;
const ONLINE_MS   = 5 * 60 * 1000;
const ITEMS_PER_PAGE = 10;

// ══════════════════════════════════════════════
// УТИЛИТЫ
// ══════════════════════════════════════════════
// Ники и описания в базе уже могут лежать экранированными, поэтому сначала раскодируем
function unesc(s){ if(s===null||s===undefined)return''; return String(s).replace(/&#0?39;/g,"'").replace(/&quot;/g,'"').replace(/&gt;/g,'>').replace(/&lt;/g,'<').replace(/&amp;/g,'&'); }
function safeColor(c){ return /^#[0-9a-f]{3,8}$/i.test(c||'') ? c : ''; }
function esc(s){ if(!s)return''; return unesc(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;'); }
function shortId(uid){ return '#'+uid.slice(0,8).toUpperCase(); }
let _toastTimer;
function toast(msg, isError) {
    const el = document.getElementById('toast');
    el.innerText = msg;
    el.className = 'show' + (isError ? ' error' : '');
    clearTimeout(_toastTimer);
    _toastTimer = setTimeout(() => { el.className = ''; }, 3000);
}
function fmtTime(t){ return t||'---'; }
function showErr(id,msg){ const el=document.getElementById(id); el.innerText=msg; el.style.display='block'; }

function renderAvatar(container, avatarItem, size=84) {
    container.innerHTML = '';
    container.style.fontSize = Math.round(size * 0.36) + 'px';
    if (avatarItem && avatarItem.url) {
        const url = getAvatarUrl(avatarItem);
        const img = document.createElement('img');
        img.style.cssText = 'width:100%;height:100%;object-fit:fill;display:block;transition:filter 0.3s;';
        img.src = url;
        img.setAttribute('data-cubix-avatar', 'true');
        img.setAttribute('data-avatar-id', avatarItem.id);
        if (_blurEnabled && isAvatarSensitive(avatarItem)) {
            img.style.filter = 'blur(12px)';
        }
        container.appendChild(img);
    } else {
        container.innerText = '👤';
    }
}

// Хелпер для рендера по ID аватарки
function renderAvatarById(container, avatarId, size=84) {
    const item = getAvatarById(String(avatarId));
    if (item) {
        renderAvatar(container, item, size);
    } else {
        // Аватарки ещё не загрузились — подождём
        if (!_avatarsLoaded) {
            setTimeout(() => renderAvatarById(container, avatarId, size), 500);
        } else {
            container.innerText = '👤';
        }
    }
}

// ── ЦВЕТА НИКА ──
const NICK_COLORS = [
    { name:'Красный',    nameEn:'Red',      hex:'#e74c3c' },
    { name:'Оранжевый',  nameEn:'Orange',   hex:'#e67e22' },
    { name:'Золотой',    nameEn:'Gold',     hex:'#f1c40f' },
    { name:'Лаймовый',   nameEn:'Lime',     hex:'#2ecc71' },
    { name:'Бирюзовый',  nameEn:'Teal',     hex:'#1abc9c' },
    { name:'Голубой',    nameEn:'Sky Blue', hex:'#3498db' },
    { name:'Синий',      nameEn:'Blue',     hex:'#2980b9' },
    { name:'Фиолетовый', nameEn:'Purple',   hex:'#9b59b6' },
    { name:'Розовый',    nameEn:'Pink',     hex:'#e91e8c' },
    { name:'Малиновый',  nameEn:'Crimson',  hex:'#c0392b' },
    { name:'Мятный',     nameEn:'Mint',     hex:'#00b894' },
    { name:'Небесный',   nameEn:'Sky',      hex:'#74b9ff' },
    { name:'Лиловый',    nameEn:'Lilac',    hex:'#a29bfe' },
    { name:'Персиковый', nameEn:'Peach',    hex:'#fd79a8' },
    { name:'Серебряный', nameEn:'Silver',   hex:'#b2bec3' },
    { name:'Платиновый', nameEn:'Platinum', hex:'#dfe6e9' },
];

let _myNickColor = null; // текущий цвет ника

function openNickColorModal() {
    if (!_myIsSupporter) return;
    const grid = document.getElementById('color-grid');
    grid.innerHTML = '';
    NICK_COLORS.forEach(c => {
        const sw = document.createElement('div');
        sw.className = 'color-swatch' + (c.hex === _myNickColor ? ' selected' : '');
        sw.style.background = c.hex;
        const cName = (_lang === 'en' ? c.nameEn : c.name) || c.name;
        sw.title = cName;
        sw.innerText = cName;
        sw.onclick = () => selectNickColor(c.hex);
        grid.appendChild(sw);
    });
    document.getElementById('nick-color-modal').classList.add('show');
}

function closeNickColorModal() {
    document.getElementById('nick-color-modal').classList.remove('show');
}

async function selectNickColor(hex) {
    _myNickColor = hex;
    await db.ref('users/' + _myUid + '/nickColor').set(hex);
    applyMyNickColor();
    // Обновляем выделение в гриде
    document.querySelectorAll('.color-swatch').forEach(sw => {
        sw.classList.toggle('selected', sw.style.background === hex || sw.style.background === hexToRgb(hex));
    });
}

async function resetNickColor() {
    _myNickColor = null;
    await db.ref('users/' + _myUid + '/nickColor').remove();
    applyMyNickColor();
    closeNickColorModal();
}

function applyMyNickColor() {
    const nickEl = document.getElementById('dispNick');
    if (nickEl) nickEl.style.color = _myNickColor || 'white';
}

// Вспомогательная функция для сравнения цветов
function hexToRgb(hex) {
    const r = parseInt(hex.slice(1,3),16);
    const g = parseInt(hex.slice(3,5),16);
    const b = parseInt(hex.slice(5,7),16);
    return `rgb(${r}, ${g}, ${b})`;
}

// Переменная — является ли юзер саппортером
let _myIsSupporter = false;

const RANKS=[
    {name:'Бронза',  nameEn:'Bronze',   min:0,    max:299,   cls:'rank-bronze'},
    {name:'Серебро', nameEn:'Silver',   min:300,  max:699,   cls:'rank-silver'},
    {name:'Золото',  nameEn:'Gold',     min:700,  max:1199,  cls:'rank-gold'},
    {name:'Платина', nameEn:'Platinum', min:1200, max:1999,  cls:'rank-plat'},
    {name:'Алмаз',   nameEn:'Diamond',  min:2000, max:2999,  cls:'rank-diamond'},
    {name:'Мастер',  nameEn:'Master',   min:3000, max:99999, cls:'rank-master'},
];
function getRankInfo(cups){
    cups=Math.max(0,Math.floor(Number(cups)||0));
    for(let i=0;i<RANKS.length;i++){
        if(cups>=RANKS[i].min&&cups<=RANKS[i].max){
            const nx=RANKS[i+1];
            const pct=nx?Math.round(((cups-RANKS[i].min)/(nx.min-RANKS[i].min))*100):100;
            const rankName = _lang === 'en' ? RANKS[i].nameEn : RANKS[i].name;
            const nextName = nx ? (_lang === 'en' ? nx.nameEn : nx.name) : null;
            return{...RANKS[i], name: rankName, nextName, nextMin:nx?.min||null, pct};
        }
    }
    const last = RANKS[RANKS.length-1];
    return{...last, name: _lang === 'en' ? last.nameEn : last.name, nextName:null, nextMin:null, pct:100};
}
function fmtPlaytime(sec){
    if (_lang === 'en') {
        if(!sec||sec<60) return (sec||0)+' sec';
        const h=Math.floor(sec/3600),m=Math.floor((sec%3600)/60);
        return h>0?`${h} h ${m} min`:`${m} min`;
    } else {
        if(!sec||sec<60) return (sec||0)+' сек';
        const h=Math.floor(sec/3600),m=Math.floor((sec%3600)/60);
        return h>0?`${h} ч ${m} мин`:`${m} мин`;
    }
}
function fmtOnline(ts){
    if(!ts) return t('online_unknown');
    const d=Date.now()-ts;
    if(d<ONLINE_MS) return t('online_lbl');
    const mins=Math.floor(d/60000);
    if(mins<60) return mins+t('online_ago_min');
    const hrs=Math.floor(mins/60);
    if(hrs<24) return hrs+t('online_ago_h');
    return Math.floor(hrs/24)+t('online_ago_d');
}
function isOnline(ts){ return ts&&(Date.now()-ts)<ONLINE_MS; }

// ══════════════════════════════════════════════
// СОСТОЯНИЕ
// ══════════════════════════════════════════════
let _banTargetUid = null;
// Подписки текущего аккаунта: снимаем при выходе и смене аккаунта
let _subs = [], _authRun = 0, _lastStats;
function sub(ref, cb, group) { ref.on('value', cb); _subs.push({ group, off: () => ref.off('value', cb) }); }
function clearSubs() { _subs.forEach(x => x.off()); _subs = []; _giInit = false; _lastStats = undefined; }
function clearFriendSubs() { _subs = _subs.filter(x => { if (x.group === 'friends') x.off(); return x.group !== 'friends'; }); }
let _isAdmin=false,_myUid=null,_myNick=null,_myShortId=null,_myAvatar=0;
let _selectedAvatar=-1;
let allGalleryItems=[],currentPage=1,adminAllItems=[],adminPage=1;

// ══════════════════════════════════════════════
// НАВИГАЦИЯ / ФОРМЫ
// ══════════════════════════════════════════════
function showPage(id,bg,el){
    document.getElementById('bgLayer').style.backgroundImage=`url('${bg}')`;
    document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
    document.getElementById(id).classList.add('active');
    document.querySelectorAll('.nav-btn').forEach(b=>b.classList.remove('active-link'));
    if(el)el.classList.add('active-link');
}
function showForm(id){
    ['login-form','reg-form','reset-form','google-finish-form'].forEach(f=>{const el=document.getElementById(f);if(el)el.style.display='none';});
    document.getElementById('auth-forms').style.display='block';
    document.getElementById('verify-screen').style.display='none';
    document.getElementById('profile-data').style.display='none';
    document.getElementById(id).style.display='block';
    document.querySelectorAll('.err-box').forEach(e=>{e.style.display='none';e.innerText='';});
    const rs=document.getElementById('reset-success');if(rs)rs.style.display='none';
}
// Часы на компьютере могут врать, поэтому сроки банов считаем по времени сервера
let _serverOffset=0;
db.ref('.info/serverTimeOffset').on('value',s=>{_serverOffset=s.val()||0;});
function serverNow(){return Date.now()+_serverOffset;}
// Бан на время закрывает сайт, только если админ выбрал «сайт и игра»
function isSiteTempBan(b){return !!b&&b.site===true&&Number(b.gameBanUntil)>serverNow();}
function showTempBanModal(b){showBanModal((b.gameBanReason||t('ban_reason_default'))+'\n'+t('ban_until')+new Date(b.gameBanUntil).toLocaleString(_lang==='en'?'en-GB':'ru-RU'));}
function showBanModal(r){document.getElementById('ban-reason-text').innerText=r||t('ban_reason_default');document.getElementById('ban-modal').classList.add('show');}
function showVerifyScreen(email){
    document.getElementById('auth-forms').style.display='none';
    document.getElementById('profile-data').style.display='none';
    document.getElementById('verify-screen').style.display='block';
    document.getElementById('verify-email-text').innerText=t('verify_sent')+email;
    document.getElementById('resend-msg').style.display='none';
}
async function checkVerified(){const user=auth.currentUser;if(!user){showForm('login-form');return;}await user.reload();if(user.emailVerified){await user.getIdToken(true);authStateHandler(user);}else alert(_lang === 'en' ? 'Email not confirmed yet.' : 'Email ещё не подтверждён.');}
async function resendVerification(){
    const user=auth.currentUser;
    if(!user)return;
    
    auth.languageCode = _lang; // ← язык письма
    
    const actionCodeSettings = {
        url: 'https://xplusxd.github.io/cubix',
        handleCodeInApp: true
    };
    
    try{
        await user.sendEmailVerification(actionCodeSettings);
        const m=document.getElementById('resend-msg');
        m.style.display='block';
        setTimeout(()=>{m.style.display='none';},4000);
    }catch(e){alert(_lang==='en'?'Please wait a moment.':'Подожди немного.');}
}
async function cancelVerify(){await auth.signOut();showForm('login-form');}

// ══════════════════════════════════════════════
// ВЫБОР АВАТАРА
// ══════════════════════════════════════════════
function openAvatarPicker(){
    if(!_myUid) return;
    _selectedAvatar = _myAvatar;
    const picker = document.getElementById('avatar-picker');
    picker.innerHTML = '';

    if (_avatarsList.length === 0) {
        picker.innerHTML = `<p style="color:#555;text-align:center;padding:20px;grid-column:1/-1;">${_lang === 'en' ? 'Loading avatars...' : 'Загрузка аватарок...'}</p>`;
        // Ждём загрузки и пробуем снова
        setTimeout(() => { if (_avatarsList.length > 0) openAvatarPicker(); }, 1000);
        return;
    }

    _avatarsList.forEach(item => {
        const url = getAvatarUrl(item);
        const div = document.createElement('div');
        div.className = 'av-opt' + (String(item.id) === String(_myAvatar) ? ' selected' : '');

        const img = document.createElement('img');
        img.loading = 'lazy';
        img.src = url;
        img.setAttribute('data-cubix-avatar', 'true');
        img.setAttribute('data-avatar-id', item.id);
        // cover — растянуть 1:1
        img.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;object-fit:fill;';

        if (_blurEnabled && isAvatarSensitive(item)) {
            img.style.filter = 'blur(12px)';
            div.title = _lang === 'en' ? '⚠️ Sensitive' : '⚠️ 18+ контент';
        }

        div.appendChild(img);
        div.onclick = () => {
            picker.querySelectorAll('.av-opt').forEach(o => o.classList.remove('selected'));
            div.classList.add('selected');
            _selectedAvatar = item.id; // Храним id как строку
        };
        picker.appendChild(div);
    });

    document.getElementById('avatar-modal').classList.add('show');
}
    
function closeAvatarPicker(){document.getElementById('avatar-modal').classList.remove('show');}
async function saveAvatar(){
    if(!_myUid || _selectedAvatar === -1) return;
    await db.ref('users/'+_myUid+'/avatarIndex').set(_selectedAvatar);
    _myAvatar = _selectedAvatar;
    renderAvatarById(document.getElementById('myAvatarRing'), _myAvatar, 84);
    closeAvatarPicker();
}
