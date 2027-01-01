// Переводы RU и EN, блюр

// ══════════════════════════════════════════════
// ЛОКАЛИЗАЦИЯ
// ══════════════════════════════════════════════
const LANGS = {
ru: {
    // НАВИГАЦИЯ
    nav_home:'Главная', nav_gallery:'Галерея', nav_versions:'Версии',
    nav_top:'Топ', top_title:'🏆 Топ игроков', top_total:'Всего игроков:', top_hidden:'Скрытый игрок',
    top_empty:'Топ ещё готовится. Загляни через пять минут.', top_sign_in:'Войди в аккаунт, чтобы увидеть топ.',
    online_now:'Сейчас в игре:', fr_privacy:'⚙️ Настройки заявок', fr_from:'Кто может присылать заявки',
    fr_from_all:'Все', fr_from_played:'С кем играл', fr_from_none:'Никто', fr_hide_top:'Скрыть меня в топе', fr_saved:'Сохранено.',
    fr_refused:'Игрок не принимает заявки, недавно отклонил твою, или ты отправил слишком много за день.',
    nav_friends:'Друзья', nav_profile:'Профиль', nav_donate:'💜 Поддержать (Сервера)',
    nav_admin:'🛠 Админ', nav_fandom:'Fandom❤️‍🔥',
    // ВХОД / РЕГИСТРАЦИЯ
    login_title:'Вход', reg_title:'Регистрация', reset_title:'Сброс пароля',
    google_finish_title:'Последний шаг!',
    login_btn:'Войти', login_google:'Войти через Google',
    forgot_pass:'Забыл пароль?', no_account:'Нет аккаунта? Регистрация',
    have_account:'← Уже есть аккаунт', back_login:'← Назад ко входу',
    send_reset:'Отправить письмо', cancel_btn:'← Отмена',
    finish_btn:'Готово!', create_account:'Создать аккаунт',
    placeholder_email:'Email', placeholder_pass:'Пароль',
    placeholder_pass_reg:'Пароль (мин. 6 символов)',
    placeholder_nick:'Ник в игре',
    placeholder_reset:'Email',
    reset_success:'✅ Письмо отправлено! Проверь почту и папку "Спам".',
    reset_hint:'Введи email — пришлём ссылку для создания нового пароля.',
    google_finish_hint:'Придумай ник для игры.',
    // ОШИБКИ ВХОДА
    err_enter_email:'Введи email.', err_enter_pass:'Введи пароль.',
    err_enter_nick:'Введи ник.', err_nick_short:'Ник слишком короткий.',
    err_pass_short:'Пароль минимум 6 символов.',
    err_email_used:'Этот email уже зарегистрирован.',
    err_invalid_email:'Некорректный email.',
    err_weak_pass:'Пароль слишком слабый.',
    err_not_found:'Аккаунт не найден.', err_wrong_pass:'Неверный пароль.',
    err_too_many:'Слишком много попыток.',
    err_invalid_cred:'Неверный email или пароль.',
    err_popup_closed:'Окно входа было закрыто.',
    err_popup_blocked:'Разреши всплывающие окна.',
    err_domain:'Домен не авторизован.',
    fr_sign_in:'Сначала войди в аккаунт.',
    fr_min_chars:'Введи хотя бы 2 символа.',
    fr_searching:'Ищем...',
    fr_error:'Не получилось. Попробуй ещё раз.',
    fr_already:'Уже в друзьях',
    fr_already_sent:'Заявка уже отправлена.',
    fr_max:'Максимум 100 друзей.',
    fr_wait:'Подожди 30 секунд.',
    fr_added:'Теперь вы друзья!',
    fr_copied:'ID скопирован.',
    fr_my_tag:'Твой ID для друзей:',
    fr_copy:'Копировать',
    err_nick_chars:'В нике нельзя использовать < > & " \' \\',
    err_reg_closed:'Регистрация временно закрыта администратором.',
    // ПОДТВЕРЖДЕНИЕ EMAIL
    verify_title:'📬 Проверь почту',
    verify_sent:'Письмо отправлено на ',
    verify_hint:'Перейди по ссылке в письме, затем нажми кнопку ниже.',
    verify_btn:'Я подтвердил — войти',
    resend_btn:'Отправить письмо снова',
    resend_ok:'✅ Письмо отправлено!',
    exit_btn:'← Выйти / сменить аккаунт',
    // ПРОФИЛЬ
    profile_cups:'КУБКОВ',
    profile_no_stats:'Статистика появится после первой игры в CubiX',
    profile_logout:'Выйти из аккаунта',
    profile_delete:'Удалить аккаунт',
    profile_change_avatar:'Нажми на аватар чтобы сменить',
    profile_no_rank:'Нет данных из игры',
    profile_max_rank:'Высший ранг!',
    profile_next_rank:'следующий: ',
    my_screenshots:'Мои скриншоты',
    no_screenshots:'Пока нет одобренных скриншотов.',
    stat_wins:'Победы', stat_losses:'Поражения', stat_games:'Всего игр',
    stat_winrate:'Винрейт', stat_playtime:'Плейтайм', stat_ach:'Ачивок',
    // БЛЮР АВАТАРОВ
    blur_label:'👤 Блюр аватарок',
    blur_desc:'Размывает аватары всех игроков',
    warn_title:'ВНИМАНИЕ! 18+',
    warn_text:'Ты собираешься отключить блюр аватарок.<br><br>Аватарки загружают сами игроки. Среди них может встретиться чёрный юмор, сатира и другой контент, способный задеть чувства отдельных людей.<br><br>Автор игры не поддерживает и не пропагандирует какие-либо идеологии, взгляды или высказывания, изображённые в аватарках, шутках или другой пользовательской медиа.<br><br>Нажимая «Отключить блюр», ты подтверждаешь, что тебе есть <strong style="color:white;">18 лет</strong>, и берёшь на себя полную ответственность за просматриваемый контент.',
    warn_cancel:'Отмена', warn_confirm:'Мне есть 18, отключить блюр',
    // ДРУЗЬЯ
    find_player:'🔍 Найти игрока',
    search_placeholder:'Введи ID (#AB12CD34) или ник',
    search_btn:'Найти',
    player_not_found:'Игрок не найден.',
    incoming_title:'📨 Входящие заявки',
    clear_requests:'Очистить все заявки',
    outgoing_title:'📤 Исходящие заявки',
    friends_title:'👥 Друзья',
    no_friends:'Пока нет друзей. Найди кого-нибудь выше!',
    btn_add:'Добавить', btn_remove:'Удалить', btn_accept:'✓ Принять',
    btn_cancel:'Отменить', btn_sent:'Отправлено', btn_remove_friend:'Удалить из друзей',
    online_lbl:'🟢 Онлайн', request_sent:'Заявка отправлена!',
    // ГАЛЕРЕЯ
    share_title:'Поделиться скриншотом',
    desc_placeholder:'Напиши что-нибудь о кадре...',
    upload_btn:'Выбрать файл',
    gallery_versions:'Архив Версий',
    gallery_dl:'Скачать последнюю версию',
    // АВАТАР
    avatar_title:'Выбери аватар',
    avatar_hint:'Нажми на любой, затем «Сохранить»',
    avatar_save:'Сохранить',
    // АДМИНИСТРАТОР
    admin_title:'🛠 Панель администратора',
    admin_sys:'⚙️ Системные настройки',
    admin_maintenance_title:'🔧 Технический перерыв (Unity)',
    admin_maintenance_desc:'При включении — в игре Unity появится окно «Сервер на перерыве». На сайте не влияет.',
    admin_update_title:'🚀 Обновление игры (Unity)',
    admin_update_desc:'Unity сравнивает свою версию с latestVersion в Firebase. Если устарела — показывает окно обновления.',
    admin_announce_title:'📢 Объявление на сайте',
    admin_announce_desc:'Жёлтая полоса вверху страницы для всех посетителей.',
    admin_dl_title:'⬇️ Ссылка и версия для скачивания',
    admin_dl_desc:'URL файла и подпись на странице «Версии»',
    admin_reg_title:'🚫 Запретить регистрацию',
    admin_reg_desc:'Новые игроки не смогут создавать аккаунты',
    admin_players:'👥 Управление игроками',
    admin_search_placeholder:'Ник или #ID игрока',
    admin_find:'Найти',
    admin_reports:'🚨 Жалобы на игроков',
    admin_reports_desc:'Показываются игроки, на которых пожаловались 5+ разных людей. Жалобы хранятся, пока ты их не сбросишь.',
    admin_no_reports:'Жалоб нет 🎉',
    admin_moderation:'📥 Очередь модерации',
    admin_mod_empty:'Очередь пуста 😴',
    admin_gallery:'🖼 Управление галереей',
    admin_gallery_hint:'Скрытые фото видны только тебе. Удаление — навсегда.',
    admin_change:'Изменить', admin_save:'Сохранить',
    // КНОПКИ
    btn_ban:'⛔ Забанить', btn_unban:'✅ Разбанить',
    btn_gameban:'⏱ Бан в игре', btn_make_admin:'👑 Сделать админом',
    btn_remove_admin:'Снять админа', btn_reset_reports:'🗑 Сбросить жалобы',
    btn_approve:'✅ Одобрить', btn_reject:'🗑 Удалить', btn_edit:'✏️ Изменить',
    btn_save:'💾 Сохранить', btn_hide:'🙈', btn_show:'👁',
    btn_close:'Закрыть',
    // БАН МОДАЛКИ
    ban_title:'⛔ Бан',
    ban_text:'Твой аккаунт заблокирован.',
    ban_reason_default:'Причина не указана.', ban_until:'Бан до ',
    ban_contact:'Если считаешь это ошибкой — свяжись с администратором.',
    banuser_title:'⛔ Забанить',
    banuser_placeholder:'Причина бана...',
    banuser_btn:'Забанить',
    gameban_title:'⏱ Бан в игре',
    gameban_duration:'Длительность:',
    gameban_manual:'Или введи часы вручную:',
    gameban_placeholder_reason:'Причина бана в игре...',
    gameban_btn:'Забанить в игре',
    gameban_hours_placeholder:'Например: 48',
    // ОНЛАЙН
    online_ago_min:' мин назад', online_ago_h:' ч назад', online_ago_d:' дн назад',
    online_unknown:'не известно',
    loading:'Загрузка...',
    // DONATE
    donate_title:'💜 Пожертвовать серверам',
    donate_desc:'Серверы CubiX работают за счёт донатов. Если хочешь помочь, любая сумма важна!',
    // ВЕРСИИ
    versions_title:'Архив Версий',
    nav_replays:'🎬 Реплеи', replays_title:'🎬 Реплеи', replays_desc:'Смотри записи матчей прямо в браузере: любая камера, скорость, перемотка, как в игре.',
    replays_hint:'Лучше открывать с компьютера. Первый запуск скачивает около 57 МБ, потом просмотрщик берётся из кэша браузера.',
    replays_own:'Открыть свой реплей (.cubixreplay)', replays_watch:'▶ Смотреть', replays_back:'← К списку реплеев', replays_fullscreen:'Во весь экран',
    replays_empty:'Пока нет реплеев.', replays_error:'Не удалось загрузить список реплеев.', replays_match:'Матч',
    // ПРОФИЛЬ — ЯЗЫК
    lang_setting_label: '🌐 Язык интерфейса',
    lang_setting_desc: 'Влияет на аватарки и интерфейс',
    // НАВИГАЦИЯ (русские кнопки)
    nav_home:'Главная', nav_gallery:'Галерея', nav_versions:'Версии',
    nav_friends:'Друзья', nav_profile:'Профиль',
    nav_donate:'💜 Поддержать (Сервера)',
    // КНОПКИ ДРУЗЕЙ
    btn_remove:'Удалить', btn_accept:'✓ Принять',
    btn_cancel_req:'Отменить', btn_sent:'Отправлено',
    btn_add_friend:'Добавить', btn_remove_friend:'Удалить из друзей',
    // ПРОФИЛЬ — доп.
    profile_change_avatar:'Нажми на аватар чтобы сменить',
    // ГАЛЕРЕЯ
    no_desc:'нет описания',
    // ADMIN
    clear_reports:'🗑 Сбросить жалобы',
    
    stat_winrate: 'Винрейт',

    profile_reset_pass: '🔑 Сбросить пароль',
    profile_reset_sent: '✅ Письмо отправлено на твой email!',

    err_reg_closed:'Регистрация временно закрыта администратором.',
    err_consent_required:'Подтверди согласие с соглашением и политикой.',
    consent_text:'Я согласен с {eula} и {privacy}',
    consent_eula:'Пользовательским соглашением',
    consent_privacy:'Политикой конфиденциальности',
    cc_text:'Мы используем только необходимое хранилище браузера (язык, настройки). Виджет Ko-fi — сторонний сервис, он получает твой IP-адрес и может ставить свои cookie — загружается только с твоего согласия. Подробнее: {privacy}.',
    cc_nec:'Только необходимое', cc_all:'Принять Ko-fi', cc_settings:'Настройки cookie',
    kofi_ph:'Виджет Ko-fi — сторонний сервис: при загрузке он получает твой IP-адрес и может использовать свои cookie. Поэтому он не загружается, пока ты не разрешишь.',
    kofi_show:'Показать виджет Ko-fi', kofi_open:'или открыть страницу на ko-fi.com',
    // ЦВЕТ НИКА
    nickcolor_title:'🎨 Цвет ника',
    nickcolor_desc:'Доступно саппортерам CubiX',
    nickcolor_reset:'Сбросить (белый)',
    nickcolor_close:'Закрыть',
    
    },
en: {
    nav_home:'Home', nav_gallery:'Gallery', nav_versions:'Versions',
    nav_top:'Top', top_title:'🏆 Top players', top_total:'Players:', top_hidden:'Hidden player',
    top_empty:'The top is being prepared. Check back in five minutes.', top_sign_in:'Sign in to see the top.',
    online_now:'In game now:', fr_privacy:'⚙️ Request settings', fr_from:'Who can send requests',
    fr_from_all:'Everyone', fr_from_played:'Played with', fr_from_none:'Nobody', fr_hide_top:'Hide me in the top', fr_saved:'Saved.',
    fr_refused:'This player does not accept requests, declined yours recently, or you sent too many today.',
    nav_friends:'Friends', nav_profile:'Profile', nav_donate:'💜 Support',
    nav_admin:'🛠 Admin', nav_fandom:'Fandom❤️‍🔥',
    login_title:'Login', reg_title:'Register', reset_title:'Reset Password',
    google_finish_title:'One last step!',
    login_btn:'Sign In', login_google:'Sign in with Google',
    forgot_pass:'Forgot password?', no_account:'No account? Register',
    have_account:'← Already have an account', back_login:'← Back to login',
    send_reset:'Send email', cancel_btn:'← Cancel',
    finish_btn:'Done!', create_account:'Create account',
    placeholder_email:'Email', placeholder_pass:'Password',
    placeholder_pass_reg:'Password (min. 6 characters)',
    placeholder_nick:'In-game nickname',
    placeholder_reset:'Email',
    reset_success:'✅ Email sent! Check your inbox and spam folder.',
    reset_hint:'Enter your email — we will send a reset link.',
    google_finish_hint:'Choose a nickname for the game.',
    err_enter_email:'Enter email.', err_enter_pass:'Enter password.',
    err_enter_nick:'Enter nickname.', err_nick_short:'Nickname is too short.',
    err_pass_short:'Password must be at least 6 characters.',
    err_email_used:'This email is already registered.',
    err_invalid_email:'Invalid email.',
    err_weak_pass:'Password is too weak.',
    err_not_found:'Account not found.', err_wrong_pass:'Wrong password.',
    err_too_many:'Too many attempts.',
    err_invalid_cred:'Invalid email or password.',
    err_popup_closed:'Login window was closed.',
    err_popup_blocked:'Please allow popups.',
    err_domain:'Domain not authorized.',
    fr_sign_in:'Sign in first.',
    fr_min_chars:'Type at least 2 characters.',
    fr_searching:'Searching...',
    fr_error:'Something went wrong. Try again.',
    fr_already:'Already friends',
    fr_already_sent:'Request already sent.',
    fr_max:'100 friends maximum.',
    fr_wait:'Wait 30 seconds.',
    fr_added:'You are friends now!',
    fr_copied:'ID copied.',
    fr_my_tag:'Your friend ID:',
    fr_copy:'Copy',
    err_nick_chars:'Nickname cannot contain < > & " \' \\',
    err_reg_closed:'Registration is temporarily closed by administrator.',
    verify_title:'📬 Check your email',
    verify_sent:'Email sent to ',
    verify_hint:'Click the link in the email, then press the button below.',
    verify_btn:'I confirmed — sign in',
    resend_btn:'Resend email',
    resend_ok:'✅ Email sent!',
    exit_btn:'← Sign out / switch account',
    profile_cups:'CUPS',
    profile_no_stats:'Stats will appear after your first CubiX match',
    profile_logout:'Sign out',
    profile_delete:'Delete account',
    profile_change_avatar:'Click avatar to change',
    profile_no_rank:'No game data',
    profile_max_rank:'Top rank!',
    profile_next_rank:'next: ',
    my_screenshots:'My screenshots',
    no_screenshots:'No approved screenshots yet.',
    stat_wins:'Wins', stat_losses:'Losses', stat_games:'Total games',
    stat_winrate:'Win rate', stat_playtime:'Playtime', stat_ach:'Achievements',
    blur_label:'👤 Avatar blur',
    blur_desc:'Blurs all player avatars',
    warn_title:'WARNING! 18+',
    warn_text:'You are about to disable avatar blur.<br><br>Some Avatars contain dark humor, satire, or other content that could be considered offensive by some people.<br><br>The game\'s author does not support or promote any ideology, viewpoint, or statement depicted in avatars, jokes, or other user-generated media.<br><br>By clicking "Disable blur", you confirm that you are <strong style="color:white;">18 years of age or older</strong> and accept full responsibility for the content you view.',
    warn_cancel:'Cancel', warn_confirm:'I am 18+, disable blur',
    find_player:'🔍 Find player',
    search_placeholder:'Enter ID (#AB12CD34) or nickname',
    search_btn:'Search',
    player_not_found:'Player not found.',
    incoming_title:'📨 Incoming requests',
    clear_requests:'Clear all requests',
    outgoing_title:'📤 Outgoing requests',
    friends_title:'👥 Friends',
    no_friends:'No friends yet. Find someone above!',
    btn_add:'Add', btn_remove:'Remove', btn_accept:'✓ Accept',
    btn_cancel:'Cancel', btn_sent:'Sent', btn_remove_friend:'Remove friend',
    online_lbl:'🟢 Online', request_sent:'Request sent!',
    share_title:'Share a screenshot',
    desc_placeholder:'Write something about the screenshot...',
    upload_btn:'Choose file',
    gallery_versions:'Version Archive',
    gallery_dl:'Download latest version',
    avatar_title:'Choose avatar',
    avatar_hint:'Click one, then press Save',
    avatar_save:'Save',
    admin_title:'🛠 Admin Panel',
    admin_sys:'⚙️ System settings',
    admin_maintenance_title:'🔧 Maintenance mode (Unity)',
    admin_maintenance_desc:'When enabled — Unity players will see a "Server under maintenance" window. No effect on website.',
    admin_update_title:'🚀 Game update (Unity)',
    admin_update_desc:'Unity compares its version with latestVersion in Firebase. Shows update window if outdated.',
    admin_announce_title:'📢 Site announcement',
    admin_announce_desc:'Yellow bar at the top of the page for all visitors.',
    admin_dl_title:'⬇️ Download link and version',
    admin_dl_desc:'File URL and label on the Versions page',
    admin_reg_title:'🚫 Disable registration',
    admin_reg_desc:'New players will not be able to create accounts',
    admin_players:'👥 Player management',
    admin_search_placeholder:'Nickname or #ID',
    admin_find:'Find',
    admin_reports:'🚨 Player reports',
    admin_reports_desc:'Shows players with 5+ reports. Reports automatically decrease every 3 days of game activity.',
    admin_no_reports:'No reports 🎉',
    admin_moderation:'📥 Moderation queue',
    admin_mod_empty:'Queue is empty 😴',
    admin_gallery:'🖼 Gallery management',
    admin_gallery_hint:'Hidden photos are visible only to you. Deletion is permanent.',
    admin_change:'Change', admin_save:'Save',
    btn_ban:'⛔ Ban', btn_unban:'✅ Unban',
    btn_gameban:'⏱ Game ban', btn_make_admin:'👑 Make admin',
    btn_remove_admin:'Remove admin', btn_reset_reports:'🗑 Clear reports',
    btn_approve:'✅ Approve', btn_reject:'🗑 Delete', btn_edit:'✏️ Edit',
    btn_save:'💾 Save', btn_hide:'🙈', btn_show:'👁',
    btn_close:'Close',
    ban_title:'⛔ Banned',
    ban_text:'Your account has been banned.',
    ban_reason_default:'No reason provided.', ban_until:'Banned until ',
    ban_contact:'If you think this is a mistake — contact an administrator.',
    banuser_title:'⛔ Ban player',
    banuser_placeholder:'Ban reason...',
    banuser_btn:'Ban',
    gameban_title:'⏱ Game ban',
    gameban_duration:'Duration:',
    gameban_manual:'Or enter hours manually:',
    gameban_placeholder_reason:'Game ban reason...',
    gameban_btn:'Ban from game',
    gameban_hours_placeholder:'e.g. 48',
    online_ago_min:' min ago', online_ago_h:' h ago', online_ago_d:' d ago',
    online_unknown:'unknown',
    loading:'Loading...',
    donate_title:'💜 Support the servers',
    donate_desc:'CubiX servers run on donations. Any amount helps!',
    versions_title:'Version Archive',
    nav_replays:'🎬 Replays', replays_title:'🎬 Replays', replays_desc:'Watch match recordings right in your browser: any camera, speed and rewind, just like in the game.',
    replays_hint:'Best on a computer. The first launch downloads about 57 MB, after that the viewer loads from your browser cache.',
    replays_own:'Open your own replay (.cubixreplay)', replays_watch:'▶ Watch', replays_back:'← Back to replays', replays_fullscreen:'Fullscreen',
    replays_empty:'No replays yet.', replays_error:'Could not load the replay list.', replays_match:'Match',
    lang_setting_label: '🌐 Interface Language',
    lang_setting_desc: 'Affects avatars and UI',
    nav_home:'Home', nav_gallery:'Gallery', nav_versions:'Versions',
    nav_friends:'Friends', nav_profile:'Profile',
    nav_donate:'💜 Support (Servers)',
    btn_remove:'Remove', btn_accept:'✓ Accept',
    btn_cancel_req:'Cancel', btn_sent:'Sent',
    btn_add_friend:'Add', btn_remove_friend:'Remove friend',
    profile_change_avatar:'Click avatar to change',
    no_desc:'no description',
    clear_reports:'🗑 Clear reports',
    stat_winrate: 'Win rate',
    profile_reset_pass: '🔑 Reset password',
    profile_reset_sent: '✅ Reset link sent to your email!',
    err_reg_closed:'Registration is temporarily closed by administrator.',
    err_consent_required:'Please accept the Terms and Privacy Policy.',
    consent_text:'I agree to the {eula} and {privacy}',
    consent_eula:'Terms of Service',
    consent_privacy:'Privacy Policy',
    cc_text:'We only use strictly necessary browser storage (language, settings). The Ko-fi widget is a third-party service that receives your IP address and may set its own cookies, so it only loads with your consent. More in the {privacy}.',
    cc_nec:'Necessary only', cc_all:'Accept Ko-fi', cc_settings:'Cookie settings',
    kofi_ph:'The Ko-fi widget is a third-party service: when loaded it receives your IP address and may use its own cookies. That is why it stays unloaded until you allow it.',
    kofi_show:'Show Ko-fi widget', kofi_open:'or open the page on ko-fi.com',
    nickcolor_title:'🎨 Nickname color',
    nickcolor_desc:'Available to CubiX supporters',
    nickcolor_reset:'Reset (white)',
    nickcolor_close:'Close',
}
};



function t(key) { return LANGS[_lang]?.[key] || LANGS['ru'][key] || key; }

// ══ СМЕНА ЯЗЫКА ══
let _pendingLang = null;

function requestLangChange(lang) {
    if (lang === _lang) return; // уже этот язык
    _pendingLang = lang;
    // Показываем предупреждение
    const modal = document.getElementById('lang-change-modal');
    const title = document.getElementById('lang-modal-title');
    const desc  = document.getElementById('lang-modal-desc');
    const btn   = document.getElementById('lang-modal-confirm');
    if (lang === 'en') {
        if (title) title.innerText = 'Switch to English?';
        if (desc)  desc.innerHTML  = 'Changing language will affect avatar display.<br>Some avatars have a separate version for English.';
        if (btn)   btn.innerText   = 'Switch';
    } else {
        if (title) title.innerText = 'Сменить на Русский?';
        if (desc)  desc.innerHTML  = 'Смена языка повлияет на отображение аватарок.<br>Некоторые аватарки имеют отдельную версию для другого языка.';
        if (btn)   btn.innerText   = 'Сменить';
    }
    if (modal) modal.style.display = 'flex';
}

function cancelLangChange() {
    _pendingLang = null;
    const modal = document.getElementById('lang-change-modal');
    if (modal) modal.style.display = 'none';
}

async function confirmLangChange() {
    if (!_pendingLang) return;
    const lang = _pendingLang;
    _pendingLang = null;
    const modal = document.getElementById('lang-change-modal');
    if (modal) modal.style.display = 'none';
    
    // Сохраняем в Firebase если залогинен
    if (_myUid) {
        await db.ref('users/' + _myUid + '/lang').set(lang);
    }
    // Сохраняем локально
    localStorage.setItem('cubix_lang', lang);
    _lang = lang;
    applyLang();
    updateLangButtons();
    renderHomeGallery();
    renderGalleryPage();
    if (_lastStats !== undefined) updateProfileStats(_lastStats);
    if (_myUid) { clearFriendSubs(); listenFriends(); listenIncoming(); listenOutgoing(); }
}

function applyConsentText(elId){
    const el = document.getElementById(elId);
    if (!el) return;
    const html = t('consent_text')
        .replace('{eula}', `<a href="EULA_TOS.html" target="_blank">${t('consent_eula')}</a>`)
        .replace('{privacy}', `<a href="PRIVACY_POLICY.html" target="_blank">${t('consent_privacy')}</a>`);
    el.innerHTML = html;
}

function updateLangButtons() {
    const btnRu = document.getElementById('lang-btn-ru');
    const btnEn = document.getElementById('lang-btn-en');
    if (btnRu) {
        btnRu.className = _lang === 'ru' ? 'lang-btn-active' : 'lang-btn-inactive';
    }
    if (btnEn) {
        btnEn.className = _lang === 'en' ? 'lang-btn-active' : 'lang-btn-inactive';
    }
}

function setLang(lang) {
    _lang = lang;
    localStorage.setItem('cubix_lang', lang);
    applyLang();
    updateLangButtons();
}

function applyLang() {
    const el = id => document.getElementById(id);
    // Переключатель языка
    el('lang-ru')?.classList.toggle('active-lang', _lang === 'ru');
    el('lang-en')?.classList.toggle('active-lang', _lang === 'en');
    // Warning modal
    if (el('warn-title')) el('warn-title').innerText = t('warn_title');
    if (el('warn-text'))  el('warn-text').innerHTML  = t('warn_text');
    if (el('warn-cancel-btn'))  el('warn-cancel-btn').innerText  = t('warn_cancel');
    if (el('warn-confirm-btn')) el('warn-confirm-btn').innerText = t('warn_confirm');
    // Аватар пикер
    const avTitle = document.querySelector('#avatar-modal h2');
    const avHint  = document.querySelector('#avatar-modal p');
    const avSave  = document.querySelector('#avatar-modal .button');
    if (avTitle) avTitle.innerText = t('avatar_title');
    if (avHint)  avHint.innerText  = t('avatar_hint');
    if (avSave)  avSave.innerText  = t('avatar_save');
    // Профиль — настройка блюра
    const blurLabelEl = document.getElementById('blur-setting-label');
    const blurDescEl  = document.getElementById('blur-setting-desc');
    if (blurLabelEl) blurLabelEl.innerText = t('blur_label');
    if (blurDescEl)  blurDescEl.innerText  = t('blur_desc');
    // Профиль — кнопки
    const logoutBtn = document.getElementById('profile-logout-btn');
    const deleteBtn = document.querySelector('.profile-btn-delete');
    if (logoutBtn) logoutBtn.innerText = t('profile_logout');
    if (deleteBtn) deleteBtn.innerText = t('profile_delete');
    const changeAvHint = document.querySelector('#myAvatarRing + p');
    if (changeAvHint) changeAvHint.innerText = t('profile_change_avatar');
    const cupsLabel = document.querySelector('.trophy-cups-label');
    if (cupsLabel) cupsLabel.innerText = t('profile_cups');
    // Скриншоты в профиле
    const myGallTitle = document.querySelector('#profile-data h3');
    if (myGallTitle) myGallTitle.innerText = t('my_screenshots');
    const myGallEmpty = el('my-gallery-empty');
    if (myGallEmpty) myGallEmpty.innerText = t('no_screenshots');
    // Вход / регистрация
    const loginH2 = document.querySelector('#login-form h2');
    if (loginH2) loginH2.innerText = t('login_title');
    const loginBtn = document.querySelector('#login-form .button');
    if (loginBtn) loginBtn.innerText = t('login_btn');
    const authEmail = el('authEmail'); if (authEmail) authEmail.placeholder = t('placeholder_email');
    const authPass  = el('authPass');  if (authPass)  authPass.placeholder  = t('placeholder_pass');
    const regH2 = document.querySelector('#reg-form h2');
    if (regH2) regH2.innerText = t('reg_title');
    const regNick = el('regNick'); if (regNick) regNick.placeholder = t('placeholder_nick');
    const regEmail = el('regEmail'); if (regEmail) regEmail.placeholder = t('placeholder_email');
    const regPass = el('regPass'); if (regPass) regPass.placeholder = t('placeholder_pass_reg');
    const regBtn = document.querySelector('#reg-form .button');
    if (regBtn) regBtn.innerText = t('create_account');
    const resetH2 = document.querySelector('#reset-form h2');
    if (resetH2) resetH2.innerText = t('reset_title');
    const resetEmail = el('resetEmail'); if (resetEmail) resetEmail.placeholder = t('placeholder_reset');
    const resetBtn = el('reset-btn'); if (resetBtn) resetBtn.innerText = t('send_reset');
    const gfinishH2 = document.querySelector('#google-finish-form h2');
    if (gfinishH2) gfinishH2.innerText = t('google_finish_title');
    const gNick = el('gNick'); if (gNick) gNick.placeholder = t('placeholder_nick');
    // Друзья
    const fsTitle = document.querySelector('.friends-section h3');
    if (fsTitle) fsTitle.innerText = t('find_player');
    const fsInput = el('friendSearchInput'); if (fsInput) fsInput.placeholder = t('search_placeholder');
    if (el('fr-my-tag-lbl')) el('fr-my-tag-lbl').innerText = t('fr_my_tag');
    if (el('fr-copy-btn')) el('fr-copy-btn').innerText = t('fr_copy');
    const noFriends = el('friends-empty'); if (noFriends) noFriends.innerText = t('no_friends');
    // Галерея — загрузка
    const shareTitle = document.querySelector('#gallery-page h3');
    if (shareTitle) shareTitle.innerText = t('share_title');
    const userDesc = el('userDesc'); if (userDesc) userDesc.placeholder = t('desc_placeholder');
    const uploadBtn = el('uploadBtn'); if (uploadBtn) uploadBtn.innerText = t('upload_btn');
    // Версии
    const versH2 = document.querySelector('#versions-page h2');
    if (versH2) versH2.innerText = t('versions_title');
    // Donate
    const donH2 = document.querySelector('#donate-page h2');
    if (donH2) donH2.innerText = t('donate_title');
    const donP = document.querySelector('#donate-page p');
    if (donP) donP.innerText = t('donate_desc');
    // Бан модалка (публичная)
    const banH2 = document.querySelector('#ban-modal h2');
    const banP  = document.querySelector('#ban-modal p');
    if (banH2) banH2.innerText = t('ban_title');
    if (banP)  banP.innerText  = t('ban_text');
    // Winrate label отдельно (он хардкодный div, не .stat-tile-lbl)
    const wrLabel = document.getElementById('winrate-label');
    if (wrLabel) wrLabel.innerText = t('stat_winrate');

    const resetPassBtn = document.getElementById('profile-reset-pass-btn');
    if (resetPassBtn && !resetPassBtn.disabled) resetPassBtn.innerText = t('profile_reset_pass');

    // Остальные .stat-tile-lbl: wins, losses, games, playtime, ach
    document.querySelectorAll('.stat-tile-lbl').forEach((lbl, i) => {
        const keys = ['stat_wins','stat_losses','stat_games','stat_playtime','stat_ach'];
        if (keys[i]) lbl.innerText = t(keys[i]);
    });
    // Кнопки языка
    updateLangButtons();

    // Настройка языка в профиле
    const langLabelEl = document.getElementById('lang-setting-label');
    const langDescEl  = document.getElementById('lang-setting-desc');
    if (langLabelEl) langLabelEl.innerText = t('lang_setting_label');
    if (langDescEl)  langDescEl.innerText  = t('lang_setting_desc');

    // Подсказка смены аватара
    const changeAvHintEl = document.querySelector('#myAvatarRing + p');
    if (changeAvHintEl) changeAvHintEl.innerText = t('profile_change_avatar');

    // Навигация
    const navBtns = document.querySelectorAll('.nav-btn');
    const navKeys = ['nav_home','nav_gallery','nav_versions','nav_friends','nav_profile','nav_donate','nav_fandom'];
    // Навигация переводится через data-атрибут — пропускаем (статичные тексты)

    // Кнопки в модалках (бан)
    const banH2el = document.querySelector('#ban-modal h2');
    const banPel  = document.querySelector('#ban-modal p');
    if (banH2el) banH2el.innerText = t('ban_title');
    if (banPel)  banPel.innerText  = t('ban_text');

    // Описание на главной
    const homeDesc = document.querySelector('#home > p');
    if (homeDesc) homeDesc.innerText = _lang === 'en' ? 'Latest community screenshots:' : 'Последние кадры сообщества:';

    // Версии
    const dlBtn = document.getElementById('dl-btn');
    if (dlBtn) dlBtn.innerText = _lang === 'en' ? 'Download latest version' : 'Скачать последнюю версию';

    // В конце applyLang():
    const bandanaCount = document.getElementById('bandana-count-input')?.value;
    updateBandanaLabel(bandanaCount || null);
    // Галерея — нет описания (в карточках статично, но для новых карточек через makeCard)
    // Переводим навигацию по data-lang-key
    document.querySelectorAll('[data-lang-key]').forEach(el => {
        const key = el.getAttribute('data-lang-key');
        const translation = t(key);
        if (translation) {
            // Сохраняем дочерние элементы (badges)
            const badges = el.querySelectorAll('.req-badge, .mod-badge');
            el.childNodes.forEach(node => {
                if (node.nodeType === Node.TEXT_NODE) {
                    node.textContent = translation;
                }
            });
            // Если нет текстовых узлов — просто устанавливаем первый текстовый дочерний
            if (!el.childNodes.length || !Array.from(el.childNodes).some(n => n.nodeType === Node.TEXT_NODE)) {
                el.insertBefore(document.createTextNode(translation), el.firstChild);
            }
        }
    });

    updateDlCount();
    updateDlVersionLabel();
    renderOnline();renderTopTotal();_topAt=0;
    // Заголовки секций друзей
    const incomingH3 = document.getElementById('friends-incoming-h3');
    if (incomingH3) incomingH3.childNodes.forEach(n => {
        if (n.nodeType === Node.TEXT_NODE) n.textContent = t('incoming_title') + ' ';
    });
    const friendsMainH3 = document.getElementById('friends-main-h3');
    if (friendsMainH3) friendsMainH3.childNodes.forEach(n => {
        if (n.nodeType === Node.TEXT_NODE) n.textContent = t('friends_title') + ' ';
    });
    // Auth form links и кнопки
    const googleBtn = document.getElementById('google-login-btn');
    if (googleBtn) googleBtn.innerText = t('login_google');
    const forgotBtn = document.getElementById('forgot-pass-btn');
    if (forgotBtn) forgotBtn.innerText = t('forgot_pass');
    const noAccBtn = document.getElementById('no-account-btn');
    if (noAccBtn) noAccBtn.innerText = t('no_account');
    applyConsentText('reg-consent-text');
    applyConsentText('google-consent-text');
    if (typeof ccTranslate === 'function') ccTranslate();
    const resetHintP = document.getElementById('reset-hint-p');
    if (resetHintP) resetHintP.innerText = t('reset_hint');
    const backLoginBtn = document.getElementById('back-login-btn');
    if (backLoginBtn) backLoginBtn.innerText = t('back_login');
    const haveAccBtn = document.getElementById('have-account-btn');
    if (haveAccBtn) haveAccBtn.innerText = t('have_account');
    const gfinishHint = document.getElementById('gfinish-hint-p');
    if (gfinishHint) gfinishHint.innerText = t('google_finish_hint');
    const gfinishCancel = document.getElementById('gfinish-cancel-btn');
    if (gfinishCancel) gfinishCancel.innerText = t('cancel_btn');
    // Verify screen
    const verifyTitleEl = document.getElementById('verify-title-el');
    if (verifyTitleEl) verifyTitleEl.innerText = t('verify_title');
    const verifyHintP = document.getElementById('verify-hint-p');
    if (verifyHintP) verifyHintP.innerText = t('verify_hint');
    const verifyConfirmBtn = document.getElementById('verify-confirm-btn');
    if (verifyConfirmBtn) verifyConfirmBtn.innerText = t('verify_btn');
    const verifyResendBtn = document.getElementById('verify-resend-btn');
    if (verifyResendBtn) verifyResendBtn.innerText = t('resend_btn');
    const verifyExitBtn = document.getElementById('verify-exit-btn');
    if (verifyExitBtn) verifyExitBtn.innerText = t('exit_btn');
    
    // Модалка выбора цвета ника
    const ncTitle = el('nickcolor-title'), ncDesc = el('nickcolor-desc'),
          ncReset = el('nickcolor-reset-btn'), ncClose = el('nickcolor-close-btn');
    if (ncTitle) ncTitle.innerText = t('nickcolor_title');
    if (ncDesc)  ncDesc.innerText  = t('nickcolor_desc');
    if (ncReset) ncReset.innerText = t('nickcolor_reset');
    if (ncClose) ncClose.innerText = t('nickcolor_close');

    // Обновляем тултипы значков саппортера уже на странице
    document.querySelectorAll('.support-icon').forEach(b => b.setAttribute('data-i18n-tip', supporterTooltip()));

    // Обновляем блюр
    refreshBlurImages();
}



function refreshBlurImages() {
    document.querySelectorAll('img[data-cubix-avatar="true"]').forEach(img => {
        const avatarId = img.getAttribute('data-avatar-id');
        const item = getAvatarById(avatarId);
        const isSensitive = item ? isAvatarSensitive(item) : false;
        // При смене языка у аватарки может быть другая картинка
        if (item && img.getAttribute('src') !== getAvatarUrl(item)) img.src = getAvatarUrl(item);
        img.style.filter = (isSensitive && _blurEnabled) ? 'blur(12px)' : '';
    });
    document.querySelectorAll('img[data-sensitive="true"]').forEach(img => img.classList.toggle('img-blur', _blurEnabled));
    const tog = document.getElementById('toggle-blur');
    if (tog) tog.checked = _blurEnabled;
}

function onBlurToggleChange(checked) {
    if (!checked) {
        // Показываем предупреждение
        document.getElementById('blur-warning-modal').classList.add('show');
        // Возвращаем переключатель в ON пока не подтверждено
        document.getElementById('toggle-blur').checked = true;
    } else {
        _blurEnabled = true;
        localStorage.setItem('cubix_blur', 'on');
        refreshBlurImages();
    }
}

function cancelDisableBlur() {
    document.getElementById('blur-warning-modal').classList.remove('show');
}

function confirmDisableBlur() {
    _blurEnabled = false;
    localStorage.setItem('cubix_blur', 'off');
    document.getElementById('toggle-blur').checked = false;
    document.getElementById('blur-warning-modal').classList.remove('show');
    refreshBlurImages();
}

async function toggleSensitive(key, cur) {
    await db.ref('gallery/' + key).update({ sensitive: !cur });
}
