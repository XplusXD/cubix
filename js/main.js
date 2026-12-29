// Запуск. Подключается последним: ответы Firebase могут прийти в любой момент,
// поэтому к этому времени должны быть загружены все остальные файлы.

applyLang();
startAvatars();
startSensitive();
startSettings();
startBandana();
startGallery();
startDownloads();
auth.onAuthStateChanged(authStateHandler);
