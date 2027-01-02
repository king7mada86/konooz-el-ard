/* ==========================================================================
   عطارة كنوز الأرض — مشغّل إذاعة القرآن الكريم (بث مباشر 24 ساعة)
   روابط بث صوتي MP3 تم التحقق من عملها مباشرة (200 OK audio/mpeg)
   ========================================================================== */
(function () {
  var STATIONS = [
    { id: 'cairo', name: 'إذاعة القرآن الكريم — القاهرة', url: 'https://stream.radiojar.com/8s5u5tpdtwzuv' },
    { id: 'hussary', name: 'الشيخ محمود خليل الحصري', url: 'https://backup.qurango.net/radio/mahmoud_khalil_alhussary' },
    { id: 'minshawi', name: 'الشيخ محمد صديق المنشاوي', url: 'https://backup.qurango.net/radio/mohammed_siddiq_alminshawi' },
    { id: 'abdulbasit', name: 'الشيخ عبد الباسط عبد الصمد (مجود)', url: 'https://backup.qurango.net/radio/abdulbasit_abdulsamad_mojawwad' }
  ];

  var audio = null;
  var playing = false;
  var currentIdx = 0;
  var panel = null;
  var fab = null;

  function buildUI() {
    if (panel) return;
    audio = document.createElement('audio');
    audio.preload = 'none';
    audio.id = 'quranAudioEl';
    document.body.appendChild(audio);

    fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'quran-radio-fab';
    fab.id = 'quranRadioFab';
    fab.setAttribute('aria-label', 'إذاعة القرآن الكريم بث مباشر');
    fab.innerHTML =
      '<svg class="qr-fab-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/>' +
        '<path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/>' +
        '<rect x="5" y="9" width="14" height="11" rx="2" fill="rgba(244,220,165,0.16)"/>' +
        '<path d="m7 9 9-5"/>' +
        '<circle cx="9.5" cy="14.5" r="2.2"/>' +
        '<path d="M14.5 13h2.5M14.5 16h2.5"/>' +
      '</svg>' +
      '<span class="qr-fab-label"><span class="qr-fab-text-full">راديو القرآن</span><span class="qr-fab-text-short">راديو</span></span>' +
      '<span class="qr-live-badge" aria-hidden="true"><span class="qr-live-dot"></span>مباشر</span>';
    document.body.appendChild(fab);

    panel = document.createElement('aside');
    panel.className = 'quran-radio-panel';
    panel.id = 'quranRadioPanel';
    panel.setAttribute('aria-label', 'مشغل إذاعة القرآن الكريم');
    panel.innerHTML =
      '<div class="qr-head">' +
        '<strong>📻 إذاعة القرآن الكريم • بث مباشر</strong>' +
        '<button type="button" class="qr-close" id="qrCloseBtn" aria-label="إغلاق">×</button>' +
      '</div>' +
      '<select id="qrStationSelect" class="qr-select" aria-label="اختر الإذاعة أو القارئ">' +
        STATIONS.map(function (s, i) { return '<option value="' + i + '">' + s.name + '</option>'; }).join('') +
      '</select>' +
      '<div class="qr-controls">' +
        '<button type="button" class="qr-play-btn" id="qrPlayBtn">▶ تشغيل البث</button>' +
        '<span class="qr-status" id="qrStatus">متوقف</span>' +
      '</div>';
    document.body.appendChild(panel);

    fab.addEventListener('click', function () {
      panel.classList.toggle('open');
    });
    panel.querySelector('#qrCloseBtn').addEventListener('click', function () {
      panel.classList.remove('open');
    });
    panel.querySelector('#qrStationSelect').addEventListener('change', function (e) {
      currentIdx = Number(e.target.value);
      if (playing) startPlay();
    });
    panel.querySelector('#qrPlayBtn').addEventListener('click', function () {
      if (playing) stopPlay();
      else startPlay();
    });
    audio.addEventListener('error', function () {
      playing = false;
      updateUI('تعذر الاتصال بالبث — جرّب محطة أخرى');
    });
    audio.addEventListener('playing', function () {
      playing = true;
      updateUI('يعمل الآن • بث مباشر');
    });
  }

  function updateUI(statusText) {
    if (!panel) return;
    var playBtn = panel.querySelector('#qrPlayBtn');
    var st = panel.querySelector('#qrStatus');
    playBtn.textContent = playing ? '⏸ إيقاف البث' : '▶ تشغيل البث';
    playBtn.classList.toggle('is-playing', playing);
    fab.classList.toggle('is-playing', playing);
    if (st) st.textContent = statusText || (playing ? 'يعمل الآن' : 'متوقف');
  }

  function startPlay() {
    var st = STATIONS[currentIdx];
    audio.src = st.url;
    updateUI('جارٍ الاتصال بالبث...');
    audio.play().then(function () {
      playing = true;
      updateUI('يعمل الآن • بث مباشر');
    }).catch(function () {
      playing = false;
      updateUI('اضغط تشغيل مرة أخرى');
    });
  }

  function stopPlay() {
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    playing = false;
    updateUI('متوقف');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', buildUI);
  else buildUI();
})();
