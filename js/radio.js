/* ==========================================================================
   عطارة كنوز الأرض — مشغّل الراديو المباشر (28 محطة موثّقة • بدون محطات أغاني)
   • روابط بث MP3 + HLS (.m3u8) تم التحقق من عملها مباشرة (200 OK)
   • مكتبة hls.js تُحمَّل تلقائياً فقط عند اختيار محطة .m3u8 على غير Safari
   ========================================================================== */
(function () {
  var STORAGE_STATION = 'konooz_radio_station_v1';
  var HLS_CDN = 'https://cdn.jsdelivr.net/npm/hls.js@1.5.17/dist/hls.min.js';

  var STATION_GROUPS = [
    {
      label: '🕌 إذاعات القرآن الكريم والتفسير والأذكار',
      items: [
        { id: 'cairo', name: 'إذاعة القرآن الكريم — القاهرة', url: 'https://stream.radiojar.com/8s5u5tpdtwzuv' },
        { id: 'qatar_fm', name: 'إذاعة القرآن الكريم — قطر (103.4 FM)', url: 'https://live.kwikmotion.com/qmcquranradiolive/quranradio/playlist.m3u8', hls: true },
        { id: 'saudi_quran', name: 'إذاعة القرآن الكريم — السعودية', url: 'https://stream.radiojar.com/0tpy1h0kxtzuv' },
        { id: 'awwab_doha', name: 'إذاعة أوّاب القرآن — الدوحة', url: 'https://awwabradio.com/doha' },
        { id: 'awwab_cairo', name: 'أوّاب زمان — القاهرة (عمالقة الإذاعة)', url: 'https://awwabradio.com/cairo-z' },
        { id: 'roqiah', name: 'الرقية الشرعية 24 ساعة', url: 'https://backup.qurango.net/radio/roqiah' },
        { id: 'tafseer', name: 'المختصر في تفسير القرآن الكريم', url: 'https://backup.qurango.net/radio/mukhtasartafsir' },
        { id: 'athkar_am', name: 'أذكار الصباح', url: 'https://backup.qurango.net/radio/athkar_sabah' },
        { id: 'athkar_pm', name: 'أذكار المساء', url: 'https://backup.qurango.net/radio/athkar_masa' }
      ]
    },
    {
      label: '🎙️ إذاعات القراء 24 ساعة (مصر والعالم العربي)',
      items: [
        { id: 'hussary', name: 'محمود خليل الحصري (مرتل)', url: 'https://backup.qurango.net/radio/mahmoud_khalil_alhussary' },
        { id: 'minshawi', name: 'محمد صديق المنشاوي (مرتل)', url: 'https://backup.qurango.net/radio/mohammed_siddiq_alminshawi' },
        { id: 'abdulbasit', name: 'عبد الباسط عبد الصمد (مجود)', url: 'https://backup.qurango.net/radio/abdulbasit_abdulsamad_mojawwad' },
        { id: 'ismail', name: 'مصطفى إسماعيل', url: 'https://backup.qurango.net/radio/mustafa_ismail' },
        { id: 'tablaway', name: 'محمد محمود الطبلاوي', url: 'https://backup.qurango.net/radio/mohammad_altablaway' },
        { id: 'banna', name: 'محمود علي البنا (مجود)', url: 'https://backup.qurango.net/radio/mahmoud_ali__albanna_mojawwad' },
        { id: 'naina', name: 'أحمد نعينع', url: 'https://backup.qurango.net/radio/ahmad_nauina' },
        { id: 'jibreel', name: 'محمد جبريل', url: 'https://backup.qurango.net/radio/mohammed_jibreel' },
        { id: 'afasy', name: 'مشاري راشد العفاسي', url: 'https://backup.qurango.net/radio/mishary_alafasi' },
        { id: 'maher', name: 'ماهر المعيقلي', url: 'https://backup.qurango.net/radio/maher_almeaqli' },
        { id: 'dosari', name: 'ياسر الدوسري', url: 'https://backup.qurango.net/radio/yasser_aldosari' },
        { id: 'baleela', name: 'بندر بليلة', url: 'https://backup.qurango.net/radio/bandar_balilah' },
        { id: 'jalil', name: 'خالد الجليل', url: 'https://backup.qurango.net/radio/khalid_aljileel' },
        { id: 'qatami', name: 'ناصر القطامي', url: 'https://backup.qurango.net/radio/nasser_alqatami' },
        { id: 'bukhatir', name: 'صلاح بو خاطر', url: 'https://backup.qurango.net/radio/slaah_bukhatir' }
      ]
    },
    {
      label: '🇪🇬 محطات من القاهرة (رياضة وبرامج)',
      items: [
        { id: 'onsport', name: 'On Sport FM — القاهرة (رياضة)', url: 'https://carina.streamerr.co:2020/stream/OnSportFM' },
        { id: 'radio9090', name: 'راديو 9090 — القاهرة', url: 'https://9090streaming.mobtada.com/9090FMEGYPT' }
      ]
    },
    {
      label: '🌍 إذاعات إخبارية عالمية',
      items: [
        { id: 'aj_ar', name: 'الجزيرة عربي — صوت مباشر', url: 'https://live-hls-audio-web-aja.getaj.net/VOICE-AJA/01.m3u8', hls: true },
        { id: 'aj_en', name: 'Al Jazeera English — Audio', url: 'https://live-hls-audio-web-aje.getaj.net/VOICE-AJE/01.m3u8', hls: true }
      ]
    }
  ];

  var STATIONS = [];
  STATION_GROUPS.forEach(function (g) {
    g.items.forEach(function (s) { STATIONS.push(s); });
  });

  var audio = null;
  var hlsInstance = null;
  var hlsLoading = null;
  var playing = false;
  var currentId = 'cairo';
  try {
    var saved = localStorage.getItem(STORAGE_STATION);
    if (saved && STATIONS.some(function (s) { return s.id === saved; })) currentId = saved;
  } catch (e) {}
  var panel = null;
  var fab = null;

  function getStation(id) {
    for (var i = 0; i < STATIONS.length; i++) {
      if (STATIONS[i].id === id) return STATIONS[i];
    }
    return STATIONS[0];
  }

  function destroyHls() {
    if (hlsInstance) {
      try { hlsInstance.destroy(); } catch (e) {}
      hlsInstance = null;
    }
  }

  function loadHlsLib() {
    if (window.Hls) return Promise.resolve(window.Hls);
    if (hlsLoading) return hlsLoading;
    hlsLoading = new Promise(function (resolve, reject) {
      var sc = document.createElement('script');
      sc.src = HLS_CDN;
      sc.async = true;
      sc.onload = function () { resolve(window.Hls); };
      sc.onerror = function () {
        hlsLoading = null;
        reject(new Error('hls load failed'));
      };
      document.head.appendChild(sc);
    });
    return hlsLoading;
  }

  function pauseQuranPagePlayer() {
    var qAudio = document.getElementById('quranAudioEl');
    if (qAudio && !qAudio.paused) {
      try { qAudio.pause(); } catch (e) {}
    }
  }

  function buildUI() {
    if (panel) return;
    audio = document.createElement('audio');
    audio.preload = 'none';
    audio.id = 'qrLiveAudioEl';
    document.body.appendChild(audio);

    fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'quran-radio-fab';
    fab.id = 'quranRadioFab';
    fab.setAttribute('aria-label', 'راديو مباشر — 28 محطة قرآنية وقاهرية وعالمية');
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

    var optionsHtml = STATION_GROUPS.map(function (g) {
      return (
        '<optgroup label="' + g.label + '">' +
          g.items.map(function (s) {
            return '<option value="' + s.id + '"' + (s.id === currentId ? ' selected' : '') + '>' + s.name + '</option>';
          }).join('') +
        '</optgroup>'
      );
    }).join('');

    panel = document.createElement('aside');
    panel.className = 'quran-radio-panel';
    panel.id = 'quranRadioPanel';
    panel.setAttribute('aria-label', 'مشغل الإذاعات المباشرة');
    panel.innerHTML =
      '<div class="qr-head">' +
        '<strong>📻 الراديو المباشر • ' + STATIONS.length + ' محطة</strong>' +
        '<button type="button" class="qr-close" id="qrCloseBtn" aria-label="إغلاق">×</button>' +
      '</div>' +
      '<select id="qrStationSelect" class="qr-select" aria-label="اختر الإذاعة">' +
        optionsHtml +
      '</select>' +
      '<div class="qr-controls">' +
        '<button type="button" class="qr-play-btn" id="qrPlayBtn">▶ تشغيل البث</button>' +
        '<span class="qr-status" id="qrStatus">متوقف • بدون أغاني تجارية</span>' +
      '</div>';
    document.body.appendChild(panel);

    fab.addEventListener('click', function () {
      panel.classList.toggle('open');
    });
    panel.querySelector('#qrCloseBtn').addEventListener('click', function () {
      panel.classList.remove('open');
    });
    panel.querySelector('#qrStationSelect').addEventListener('change', function (e) {
      currentId = e.target.value;
      try { localStorage.setItem(STORAGE_STATION, currentId); } catch (err) {}
      if (playing) startPlay();
      else updateUI('جاهز • ' + getStation(currentId).name);
    });
    panel.querySelector('#qrPlayBtn').addEventListener('click', function () {
      if (playing) stopPlay();
      else startPlay();
    });
    audio.addEventListener('error', function () {
      if (hlsInstance) return;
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

  function playNative(url) {
    audio.src = url;
    audio.play().then(function () {
      playing = true;
      updateUI('يعمل الآن • بث مباشر');
    }).catch(function () {
      playing = false;
      updateUI('اضغط تشغيل مرة أخرى');
    });
  }

  function startPlay() {
    var st = getStation(currentId);
    pauseQuranPagePlayer();
    destroyHls();
    audio.pause();
    updateUI('جارٍ الاتصال بـ ' + st.name + '...');

    var isHls = Boolean(st.hls || /\.m3u8(\?|$)/i.test(st.url));
    if (isHls) {
      // Only use native HLS directly on real Safari/iOS; Chrome/Android/Desktop use hls.js
      var isRealSafari = /^((?!chrome|android|crios|fxios|edg).)*safari/i.test(navigator.userAgent || '');
      if (isRealSafari && audio.canPlayType('application/vnd.apple.mpegurl')) {
        playNative(st.url);
        return;
      }
      // Chrome / Android / Desktop: lazy-load hls.js only when needed
      loadHlsLib().then(function (Hls) {
        if (!Hls || !Hls.isSupported()) {
          playing = false;
          updateUI('متصفحك لا يدعم بث HLS لهذه المحطة');
          return;
        }
        hlsInstance = new Hls({ enableWorker: true, lowLatencyMode: false });
        hlsInstance.loadSource(st.url);
        hlsInstance.attachMedia(audio);
        hlsInstance.on(Hls.Events.MANIFEST_PARSED, function () {
          audio.play().then(function () {
            playing = true;
            updateUI('يعمل الآن • بث مباشر');
          }).catch(function () {
            playing = false;
            updateUI('اضغط تشغيل مرة أخرى');
          });
        });
        hlsInstance.on(Hls.Events.ERROR, function (_evt, data) {
          if (data && data.fatal) {
            destroyHls();
            playing = false;
            updateUI('تعذر الاتصال بالبث — جرّب محطة أخرى');
          }
        });
      }).catch(function () {
        playing = false;
        updateUI('تعذر تحميل مشغل البث (تأكد من الإنترنت)');
      });
      return;
    }

    playNative(st.url);
  }

  function stopPlay() {
    destroyHls();
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    playing = false;
    updateUI('متوقف');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', buildUI);
  else buildUI();
})();
