// Согласие на cookie и Ko-fi

// ══════════════════════════════════════════════
// COOKIE / СОГЛАСИЕ (Ko-fi грузится только после согласия)
// ══════════════════════════════════════════════
let _kofiLoaded = false;
function ccGet() { try { return localStorage.getItem('cubix_cc'); } catch (e) { return null; } }
function ccSet(v) { try { localStorage.setItem('cubix_cc', v); } catch (e) {} }

function drawKofiFloating() {
    if (!window.kofiWidgetOverlay) return;
    kofiWidgetOverlay.draw('cubixd', {
        'type': 'floating-chat',
        'floating-chat.donateButton.text': _lang === 'en' ? 'Support' : 'Поддержать',
        'floating-chat.donateButton.background-color': '#794bc4',
        'floating-chat.donateButton.text-color': '#fff'
    });
}
function loadKofi() {
    if (_kofiLoaded) return;
    _kofiLoaded = true;
    const s = document.createElement('script');
    s.src = 'https://storage.ko-fi.com/cdn/scripts/overlay-widget.js';
    s.onload = drawKofiFloating;
    document.head.appendChild(s);
}
function ccChoose(v) {
    const was = ccGet();
    ccSet(v);
    document.getElementById('cc-banner').style.display = 'none';
    // Если согласие отозвали — перезагружаем, чтобы выгрузить Ko-fi
    if (v !== 'all' && (was === 'all' || _kofiLoaded)) { location.reload(); return; }
    if (v === 'all') loadKofi();
    ccRenderKofiHolder();
}
function ccOpen() { document.getElementById('cc-banner').style.display = 'block'; }

function ccRenderKofiHolder() {
    const h = document.getElementById('kofi-holder');
    if (!h) return;
    if (ccGet() === 'all') {
        h.innerHTML = `<iframe id="kofiframe" src="https://ko-fi.com/cubixd/?hidefeed=false&widget=true&embed=true&preview=true"
            style="border:none;width:100%;max-width:650px;padding:4px;background:#0f0f0f;border-radius:16px;"
            height="712" title="cubixd"></iframe>`;
    } else {
        h.innerHTML = `<div style="max-width:650px;margin:0 auto;background:rgba(20,20,20,0.9);border:1px solid #333;border-radius:16px;padding:22px;">
            <p style="color:#aaa;font-size:15px;line-height:1.5;margin:0 0 14px;">${t('kofi_ph')}</p>
            <button class="button" style="font-size:18px;padding:12px 28px;" onclick="ccChoose('all')">${t('kofi_show')}</button><br>
            <a href="https://ko-fi.com/cubixd" target="_blank" rel="noopener" style="color:#7c9cff;font-size:14px;">${t('kofi_open')}</a>
        </div>`;
    }
}

let _ccStarted = false;
function ccTranslate() {
    if (!document.getElementById('cc-text')) return; // баннер ещё не создан — повторим на событии load
    const priv = `<a href="PRIVACY_POLICY.html" target="_blank" style="color:#7c9cff;text-decoration:underline;">${t('consent_privacy')}</a>`;
    document.getElementById('cc-text').innerHTML = t('cc_text').replace('{privacy}', priv);
    document.getElementById('cc-btn-nec').innerText = t('cc_nec');
    document.getElementById('cc-btn-all').innerText = t('cc_all');
    document.getElementById('cc-open').innerText = '🍪 ' + t('cc_settings');
    document.getElementById('cc-priv').innerText = t('consent_privacy');
    ccRenderKofiHolder();
    if (!_ccStarted) {
        _ccStarted = true;
        const c = ccGet();
        if (c === 'all') loadKofi();
        if (c !== 'all' && c !== 'necessary') ccOpen();
    }
}
window.addEventListener('load', ccTranslate);
