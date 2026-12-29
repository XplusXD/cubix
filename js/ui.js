// Мелочи интерфейса

// Инициализируем кнопки языка при загрузке
document.addEventListener('DOMContentLoaded', () => {
    updateLangButtons();
    applyLang();
});
    
function openFull(u){document.getElementById('viewer').style.display='flex';document.getElementById('viewImg').src=u;}

    document.addEventListener('DOMContentLoaded', () => {
    const wrap = document.getElementById('music-wrap');
    const btn  = document.getElementById('music-btn');
    if (!wrap || !btn) return;
    btn.addEventListener('click', e => { e.stopPropagation(); wrap.classList.toggle('open'); });
    document.addEventListener('click', e => { if (!wrap.contains(e.target)) wrap.classList.remove('open'); });
});
    
