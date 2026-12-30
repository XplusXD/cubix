// Топ игроков и счётчик «сейчас играют». Списки готовит сервер, сайт только читает.

// ══════════════════════════════════════════════
// СЕЙЧАС В ИГРЕ
// ══════════════════════════════════════════════
let _onlineInfo=null;
function renderOnline(){
    const box=document.getElementById('online-now');
    // Сервер обновляет число каждые 2 минуты. Если молчит дольше 10 — не показываем устаревшее
    const fresh=_onlineInfo&&Date.now()-(_onlineInfo.onlineAt||0)<10*60*1000;
    box.style.display=fresh?'flex':'none';
    if(fresh)document.getElementById('online-now-text').innerText=t('online_now')+' '+(Number(_onlineInfo.online)||0);
}
db.ref('leaderboard/info').on('value',s=>{_onlineInfo=s.val();renderOnline();renderTopTotal();},()=>{});
setInterval(renderOnline,60000);

// ══════════════════════════════════════════════
// ТОП
// ══════════════════════════════════════════════
const TOP_PAGES=10,TOP_PAGE_SIZE=50; // 500 мест, дальше список не показываем
let _topPage=0,_topLoading=false,_topEnd=false,_topRun=0,_topAt=0,_topUid=null;

function renderTopTotal(){
    const el=document.getElementById('top-total');
    el.innerText=_onlineInfo?.total?t('top_total')+' '+_onlineInfo.total:'';
}
function topRow(p,mine){
    const div=document.createElement('div');
    div.className='top-row'+(mine?' top-mine':'');
    const place=document.createElement('div');
    place.className='top-place top-place-'+(p.p<=3?p.p:'n');
    place.innerText=p.p||'—';
    const av=document.createElement('div');av.className='friend-avatar-wrap';
    fillFriendAvatar(av,p.a??null,false);
    const nick=document.createElement('div');nick.className='top-nick';
    nick.innerText=p.u?unesc(p.n||'?'):t('top_hidden');
    if(!p.u)nick.style.color='#777';
    else if(safeColor(p.k))nick.style.color=p.k;
    const cups=document.createElement('div');cups.className='top-cups';
    cups.innerText=(Number(p.c)||0)+' 🏆';
    div.append(place,av,nick,cups);
    if(p.u&&!mine){div.style.cursor='pointer';div.onclick=()=>openFPM(p.u,p.n,shortId(p.u));}
    return div;
}
function topStatus(m){const el=document.getElementById('top-status');el.innerText=m;el.style.display=m?'block':'none';}

async function loadTopPage(){
    if(_topLoading||_topEnd||!_myUid)return;
    if(_topPage>=TOP_PAGES){_topEnd=true;return;}
    const run=_topRun;_topLoading=true;
    if(!_topPage)topStatus(t('loading'));
    try{
        const snap=await db.ref('leaderboard/pages/p'+_topPage).once('value');
        if(run!==_topRun)return;
        const list=document.getElementById('top-list');let n=0;
        snap.forEach(c=>{const p=c.val();n++;list.appendChild(topRow(p,p.u===_myUid));});
        _topPage++;_topLoading=false;
        if(n<TOP_PAGE_SIZE)_topEnd=true;
        topStatus(list.childElementCount?'':t('top_empty'));
        // Экран высокий, и конец списка всё ещё виден — сразу берём следующий кусок
        if(!_topEnd&&document.getElementById('top-more').getBoundingClientRect().top<innerHeight+400)loadTopPage();
    }catch(e){
        console.error(e);
        if(run===_topRun){_topLoading=false;_topEnd=true;topStatus(t('fr_error'));_topAt=0;}
    }
}
async function loadMyPlace(){
    const box=document.getElementById('top-me'),uid=_myUid;
    box.innerHTML='';
    if(!uid)return;
    try{
        const [place,stats,user]=await Promise.all([
            db.ref('leaderboard/places/'+uid).once('value'),
            db.ref('playerStats/'+uid+'/cups').once('value'),
            db.ref('users/'+uid).once('value')
        ]);
        if(uid!==_myUid)return;
        const u=user.val()||{};
        box.innerHTML='';
        box.appendChild(topRow({u:uid,n:u.nick,a:u.avatarIndex,k:u.nickColor,c:stats.val(),p:place.val()||0},true));
    }catch(e){console.error(e);}
}
function openTop(el){
    showPage('top-page','background-yellow.png',el);
    // Повторно открыли в течение двух минут — показываем то, что уже загружено
    if(_myUid&&_topUid===_myUid&&Date.now()-_topAt<120000)return;
    _topRun++;_topPage=0;_topLoading=_topEnd=false;_topAt=Date.now();_topUid=_myUid;
    document.getElementById('top-list').innerHTML='';
    loadMyPlace();
    if(!_myUid){topStatus(t('top_sign_in'));return;}
    loadTopPage();
}
new IntersectionObserver(e=>{if(e[0].isIntersecting&&_topPage)loadTopPage();},{rootMargin:'400px'}).observe(document.getElementById('top-more'));

// ══════════════════════════════════════════════
// НАСТРОЙКИ ЗАЯВОК
// ══════════════════════════════════════════════
async function loadFriendPrivacy(){
    if(!_myUid)return;
    const sel=document.getElementById('fr-from'),hide=document.getElementById('fr-hide-top');
    try{
        const v=(await db.ref('friendPrivacy/'+_myUid).once('value')).val()||{};
        sel.value=v.closed?'none':v.played?'played':'all';
        hide.checked=!!v.hideTop;
        sel.disabled=hide.disabled=false;
    }catch(e){sel.disabled=hide.disabled=true;}
}
async function saveFriendPrivacy(values){
    if(!_myUid)return;
    try{await db.ref('friendPrivacy/'+_myUid).update(values);toast(t('fr_saved'));}
    catch(e){console.error(e);toast(t('fr_error'),true);loadFriendPrivacy();}
}
function saveRequestsFrom(v){saveFriendPrivacy({closed:v==='none'?true:null,played:v==='played'?true:null});}
function saveHideTop(on){saveFriendPrivacy({hideTop:on?true:null});}
