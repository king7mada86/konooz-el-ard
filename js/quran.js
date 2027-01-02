(function () {
  const STORAGE_BOOKMARK = 'konooz_quran_bookmark_v1';
  const STORAGE_KHATMA = 'konooz_quran_khatma_v1';
  const STORAGE_FONT = 'konooz_quran_font_v1';
  const STORAGE_THEME = 'konooz_quran_theme_v1';
  const CACHE_PREFIX = 'konooz_surah_cache_';

  const surahSearch = document.getElementById('surahSearch');
  const surahSelect = document.getElementById('surahSelect');
  const surahTitle = document.getElementById('surahTitle');
  const surahMeta = document.getElementById('surahMeta');
  const quranBasmala = document.getElementById('quranBasmala');
  const quranAyahs = document.getElementById('quranAyahs');
  const readerCard = document.getElementById('quranReaderCard');
  const prevBtn = document.getElementById('prevSurahBtn');
  const nextBtn = document.getElementById('nextSurahBtn');
  const shareBtn = document.getElementById('shareSurahBtn');
  const saveBmBtn = document.getElementById('saveSurahBookmarkBtn');
  const bmBar = document.getElementById('quranBookmarkBar');
  const bmText = document.getElementById('quranBookmarkText');
  const resumeBtn = document.getElementById('quranResumeBtn');
  const fontDecBtn = document.getElementById('fontDecBtn');
  const fontIncBtn = document.getElementById('fontIncBtn');
  const themeToggleBtn = document.getElementById('themeToggleBtn');

  const tabReadBtn = document.getElementById('tabReadBtn');
  const tabKhatmaBtn = document.getElementById('tabKhatmaBtn');
  const readPanel = document.getElementById('quranReadPanel');
  const khatmaPanel = document.getElementById('quranKhatmaPanel');
  const khatmaGrid = document.getElementById('khatmaGrid');
  const khatmaDoneCount = document.getElementById('khatmaDoneCount');
  const khatmaPercent = document.getElementById('khatmaPercent');
  const khatmaProgressFill = document.getElementById('khatmaProgressFill');
  const khatmaEncourage = document.getElementById('khatmaEncourage');
  const resetKhatmaBtn = document.getElementById('resetKhatmaBtn');

  const JUZ_START = [
    'الفاتحة 1', 'البقرة 142', 'البقرة 253', 'آل عمران 93', 'النساء 24',
    'النساء 148', 'المائدة 82', 'الأنعام 111', 'الأعراف 88', 'الأنفال 41',
    'التوبة 93', 'هود 6', 'يوسف 53', 'الحجر 1', 'الإسراء 1',
    'الكهف 75', 'الأنبياء 1', 'المؤمنون 1', 'الفرقان 21', 'النمل 56',
    'العنكبوت 46', 'الأحزاب 31', 'يس 28', 'الزمر 32', 'فصلت 47',
    'الأحقاف 1', 'الذاريات 31', 'المجادلة 1', 'الملك 1', 'النبأ 1'
  ];

  const toArDigits = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
  const revTypeAr = (t) => (t === 'Meccan' ? 'مكية' : 'مدنية');

  let surahList = [];
  let currentSurah = 1;
  let currentAyahs = [];
  let currentName = 'سورة الفاتحة';
  let fontSize = parseFloat(localStorage.getItem(STORAGE_FONT) || '1.85');
  if (isNaN(fontSize) || fontSize < 1.2 || fontSize > 3.2) fontSize = 1.85;
  let isSepia = localStorage.getItem(STORAGE_THEME) === 'sepia';

  function applyAppearance() {
    quranAyahs.style.fontSize = fontSize.toFixed(2) + 'rem';
    readerCard.classList.toggle('sepia-mode', isSepia);
    themeToggleBtn.textContent = isSepia ? '☀️ خلفية بيضاء' : '📜 مريح للعين';
  }

  function loadBookmark() {
    try {
      const bm = JSON.parse(localStorage.getItem(STORAGE_BOOKMARK) || 'null');
      if (bm && bm.surah) {
        bmBar.hidden = false;
        const ayahPart = bm.ayah ? ` — آية ${toArDigits(bm.ayah)}` : '';
        bmText.textContent = `${bm.name || 'سورة رقم ' + bm.surah}${ayahPart}`;
        return bm;
      }
    } catch (e) {}
    return null;
  }

  function saveBookmark(surahNum, surahName, ayahNum) {
    const bm = { surah: surahNum, name: surahName, ayah: ayahNum || 1, ts: Date.now() };
    try { localStorage.setItem(STORAGE_BOOKMARK, JSON.stringify(bm)); } catch (e) {}
    loadBookmark();
  }

  function populateSelect(filterText) {
    const q = (filterText || '').trim().replace(/^سورة\s+/, '');
    const items = surahList.filter((s) => {
      if (!q) return true;
      const cleanName = s.name.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '');
      return cleanName.includes(q) || String(s.number) === q || (s.englishName || '').toLowerCase().includes(q.toLowerCase());
    });
    surahSelect.innerHTML = items.map((s) =>
      `<option value="${s.number}" ${s.number === currentSurah ? 'selected' : ''}>${s.number}. ${s.name.replace(/^سُورَةُ\s+/, '')} (${s.numberOfAyahs} آية)</option>`
    ).join('');
    if (!items.length) {
      surahSelect.innerHTML = '<option value="">لا توجد نتائج مطابقة</option>';
    }
  }

  function renderSurah(data) {
    currentSurah = data.number;
    currentName = data.name;
    currentAyahs = data.ayahs || [];
    surahTitle.textContent = data.name;
    surahMeta.textContent = `${revTypeAr(data.revelationType)} • ${data.numberOfAyahs} آية • ترتيب النزول بالمصحف: ${data.number}`;
    surahSelect.value = String(data.number);

    // Show Basmala above ayahs except Surah 1 (already part of Ayah 1) and Surah 9 (At-Tawbah)
    if (data.number === 9) {
      quranBasmala.hidden = true;
    } else if (data.number === 1) {
      quranBasmala.hidden = true;
    } else {
      quranBasmala.hidden = false;
    }

    const html = currentAyahs.map((a) => {
      let text = (a.text || '').replace(/^\uFEFF/, '').trim();
      if (data.number !== 1 && data.number !== 9 && a.numberInSurah === 1) {
        text = text.replace(/^بِسْمِ\s+ٱللَّهِ\s+ٱلرَّحْمَٰنِ\s+ٱلرَّحِيمِ\s*/, '').trim();
      }
      return `<span class="q-ayah" data-ayah="${a.numberInSurah}" title="اضغط لحفظ موضع القراءة عند هذه الآية">${text} <span class="q-num">﴿${toArDigits(a.numberInSurah)}﴾</span></span>`;
    }).join(' ');
    quranAyahs.innerHTML = html;

    quranAyahs.querySelectorAll('.q-ayah').forEach((el) => {
      el.addEventListener('click', () => {
        quranAyahs.querySelectorAll('.q-ayah.is-marked').forEach((x) => x.classList.remove('is-marked'));
        el.classList.add('is-marked');
        const an = parseInt(el.dataset.ayah, 10);
        saveBookmark(currentSurah, currentName, an);
      });
    });

    prevBtn.disabled = currentSurah <= 1;
    nextBtn.disabled = currentSurah >= 114;

    // Highlight saved ayah if matches
    const bm = loadBookmark();
    if (bm && bm.surah === currentSurah && bm.ayah) {
      const target = quranAyahs.querySelector(`[data-ayah="${bm.ayah}"]`);
      if (target) target.classList.add('is-marked');
    }

    // Update optional audio player source URL (no auto-download unless playing)
    if (typeof syncAudioForSurah === 'function') syncAudioForSurah(data.number, autoAdvancePending);
    autoAdvancePending = false;
  }

  // ==================== Optional Quran Audio Player (20 Verified Reciters) ====================
  const STORAGE_RECITER = 'konooz_quran_reciter_v1';
  const STORAGE_AUTONEXT = 'konooz_quran_autonext_v1';
  const RECITER_GROUPS = [
    {
      group: '🇪🇬 عمالقة القراء المصريين',
      items: [
        { id: 'husary_m', name: 'محمود خليل الحصري (مرتل)', base: 'https://cdn.mp3quran.net/audio/mahmoud-husary/r1/' },
        { id: 'husary_j', name: 'محمود خليل الحصري (مجوّد)', base: 'https://cdn.mp3quran.net/audio/mahmoud-husary/r2/' },
        { id: 'husary_t', name: 'محمود خليل الحصري (المصحف المعلم)', base: 'https://cdn.mp3quran.net/audio/mahmoud-husary/r6/' },
        { id: 'minshawi_m', name: 'محمد صديق المنشاوي (مرتل)', base: 'https://cdn.mp3quran.net/audio/muhammad-minshawi/r1/' },
        { id: 'minshawi_j', name: 'محمد صديق المنشاوي (مجوّد)', base: 'https://cdn.mp3quran.net/audio/muhammad-minshawi/r2/' },
        { id: 'basit_j', name: 'عبد الباسط عبد الصمد (مجوّد)', base: 'https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r1/' },
        { id: 'basit_m', name: 'عبد الباسط عبد الصمد (مرتل)', base: 'https://cdn.mp3quran.net/audio/abdulbasit-abdulsamad/r3/' },
        { id: 'ismail_j', name: 'مصطفى إسماعيل (مجوّد)', base: 'https://cdn.mp3quran.net/audio/mustafa-ismail/r2/' },
        { id: 'tablawi_j', name: 'محمد محمود الطبلاوي (مجوّد)', base: 'https://cdn.mp3quran.net/audio/muhammad-tablawi/r2/' },
        { id: 'banna_j', name: 'محمود علي البنا (مجوّد)', base: 'https://cdn.mp3quran.net/audio/mahmoud-banna/r2/' },
        { id: 'naina_m', name: 'أحمد نعينع (مرتل)', base: 'https://cdn.mp3quran.net/audio/ahmad-naina/r1/' },
        { id: 'jibreel_m', name: 'محمد جبريل (مرتل)', base: 'https://cdn.mp3quran.net/audio/muhammad-jibreel/r1/' }
      ]
    },
    {
      group: '🌟 أشهر القراء العرب والحرمين',
      items: [
        { id: 'afasy', name: 'مشاري راشد العفاسي', base: 'https://cdn.mp3quran.net/audio/mishary-alafasy/r1/' },
        { id: 'maher', name: 'ماهر المعيقلي', base: 'https://cdn.mp3quran.net/audio/maher-muaiqly/r1/' },
        { id: 'yasser', name: 'ياسر الدوسري', base: 'https://cdn.mp3quran.net/audio/yasser-dosari/r1/' },
        { id: 'bandar', name: 'بندر بليلة', base: 'https://cdn.mp3quran.net/audio/bandar-baleela/r1/' },
        { id: 'jalil', name: 'خالد الجليل', base: 'https://cdn.mp3quran.net/audio/khalid-jalil/r1/' },
        { id: 'qatami', name: 'ناصر القطامي', base: 'https://cdn.mp3quran.net/audio/nasser-qatami/r1/' },
        { id: 'bukhatir', name: 'صلاح بو خاطر', base: 'https://cdn.mp3quran.net/audio/salah-bukhatir/r1/' },
        { id: 'ghamdi', name: 'سعد الغامدي', base: 'https://cdn.mp3quran.net/audio/saad-ghamdi/r1/' }
      ]
    }
  ];
  const ALL_RECITERS = RECITER_GROUPS.reduce((acc, g) => acc.concat(g.items), []);

  const reciterSelect = document.getElementById('quranReciterSelect');
  const audioEl = document.getElementById('quranAudioEl');
  const qaPlayBtn = document.getElementById('qaPlayBtn');
  const qaSpeedBtn = document.getElementById('qaSpeedBtn');
  const qaDlLink = document.getElementById('qaDownloadLink');
  const qaSeekBar = document.getElementById('qaSeekBar');
  const qaCurTime = document.getElementById('qaCurTime');
  const qaDurTime = document.getElementById('qaDurTime');
  const qaAutoNext = document.getElementById('qaAutoNext');
  const qaStatus = document.getElementById('qaStatus');

  const SPEEDS = [1, 1.25, 1.5, 0.85];
  let speedIdx = 0;
  let loadedAudioUrl = '';
  let autoAdvancePending = false;
  let currentReciterId = localStorage.getItem(STORAGE_RECITER) || 'husary_m';
  if (!ALL_RECITERS.some((r) => r.id === currentReciterId)) currentReciterId = 'husary_m';

  function getReciter() {
    return ALL_RECITERS.find((r) => r.id === currentReciterId) || ALL_RECITERS[0];
  }
  function buildSurahAudioUrl(surahNum) {
    const padded = String(surahNum).padStart(3, '0');
    return `${getReciter().base}${padded}.mp3`;
  }
  function fmtTime(sec) {
    if (!isFinite(sec) || sec < 0) return '00:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }
  function stopFloatingRadioIfPlaying() {
    const radioBtn = document.getElementById('qrPlayBtn');
    if (radioBtn && /إيقاف/.test(radioBtn.textContent || '')) {
      radioBtn.click();
    }
  }
  function setPlayUi(playing) {
    if (!qaPlayBtn) return;
    qaPlayBtn.classList.toggle('is-playing', playing);
    qaPlayBtn.textContent = playing ? '⏸ إيقاف مؤقت' : '▶ استماع للسورة';
  }
  function syncAudioForSurah(surahNum, shouldAutoPlay) {
    if (!audioEl) return;
    const url = buildSurahAudioUrl(surahNum);
    if (qaDlLink) {
      qaDlLink.href = url;
      qaDlLink.download = `surah-${String(surahNum).padStart(3, '0')}-${currentReciterId}.mp3`;
    }
    const wasPlaying = !audioEl.paused;
    if (loadedAudioUrl !== url) {
      audioEl.pause();
      qaSeekBar.value = '0';
      qaCurTime.textContent = '00:00';
      qaDurTime.textContent = '00:00';
      setPlayUi(false);
      if (shouldAutoPlay || wasPlaying) {
        loadedAudioUrl = url;
        audioEl.src = url;
        audioEl.playbackRate = SPEEDS[speedIdx];
        stopFloatingRadioIfPlaying();
        qaStatus.textContent = `جارٍ تشغيل تلاوة ${getReciter().name}...`;
        audioEl.play().then(() => {
          setPlayUi(true);
          qaStatus.textContent = `يُتلى الآن بصوت: ${getReciter().name}`;
        }).catch(() => {
          qaStatus.textContent = 'اضغط «استماع للسورة» لبدء التلاوة';
        });
      } else {
        loadedAudioUrl = '';
        qaStatus.textContent = `جاهز بصوت ${getReciter().name} — القراءة بدون صوت متاحة دائماً`;
      }
    }
  }

  if (reciterSelect && audioEl) {
    reciterSelect.innerHTML = RECITER_GROUPS.map((g) =>
      `<optgroup label="${g.group}">` +
      g.items.map((r) => `<option value="${r.id}" ${r.id === currentReciterId ? 'selected' : ''}>${r.name}</option>`).join('') +
      `</optgroup>`
    ).join('');

    qaAutoNext.checked = localStorage.getItem(STORAGE_AUTONEXT) === '1';
    qaAutoNext.addEventListener('change', () => {
      localStorage.setItem(STORAGE_AUTONEXT, qaAutoNext.checked ? '1' : '0');
    });

    reciterSelect.addEventListener('change', () => {
      currentReciterId = reciterSelect.value;
      localStorage.setItem(STORAGE_RECITER, currentReciterId);
      const wasPlaying = !audioEl.paused;
      loadedAudioUrl = '';
      syncAudioForSurah(currentSurah, wasPlaying);
    });

    qaPlayBtn.addEventListener('click', () => {
      if (!audioEl.paused) {
        audioEl.pause();
        setPlayUi(false);
        qaStatus.textContent = 'تم الإيقاف المؤقت';
        return;
      }
      const url = buildSurahAudioUrl(currentSurah);
      if (loadedAudioUrl !== url) {
        loadedAudioUrl = url;
        audioEl.src = url;
      }
      audioEl.playbackRate = SPEEDS[speedIdx];
      stopFloatingRadioIfPlaying();
      qaStatus.textContent = `جارٍ تحميل تلاوة ${getReciter().name}...`;
      audioEl.play().then(() => {
        setPlayUi(true);
        qaStatus.textContent = `يُتلى الآن بصوت: ${getReciter().name}`;
      }).catch(() => {
        setPlayUi(false);
        qaStatus.textContent = 'تعذّر تشغيل الصوت — تأكّد من الإنترنت وحاول مجدداً';
      });
    });

    qaSpeedBtn.addEventListener('click', () => {
      speedIdx = (speedIdx + 1) % SPEEDS.length;
      audioEl.playbackRate = SPEEDS[speedIdx];
      qaSpeedBtn.textContent = SPEEDS[speedIdx] + 'x';
    });

    audioEl.addEventListener('loadedmetadata', () => {
      qaDurTime.textContent = fmtTime(audioEl.duration);
    });
    audioEl.addEventListener('timeupdate', () => {
      if (audioEl.duration) {
        qaSeekBar.value = String((audioEl.currentTime / audioEl.duration) * 100);
        qaCurTime.textContent = fmtTime(audioEl.currentTime);
      }
    });
    audioEl.addEventListener('pause', () => setPlayUi(false));
    audioEl.addEventListener('play', () => setPlayUi(true));
    audioEl.addEventListener('error', () => {
      setPlayUi(false);
      qaStatus.textContent = 'تعذّر جلب الملف الصوتي حالياً — جرّب قارئاً آخر أو أعد المحاولة';
    });
    audioEl.addEventListener('ended', () => {
      setPlayUi(false);
      if (qaAutoNext.checked && currentSurah < 114) {
        autoAdvancePending = true;
        loadSurah(currentSurah + 1, true);
      } else {
        qaStatus.textContent = 'انتهت تلاوة السورة — تقبّل الله منك';
      }
    });
    qaSeekBar.addEventListener('input', () => {
      if (audioEl.duration) {
        audioEl.currentTime = (Number(qaSeekBar.value) / 100) * audioEl.duration;
      }
    });
  }

  const OFFLINE_CACHE_NAME = 'konooz-quran-offline-v1';
  const OFFLINE_FLAG_KEY = 'konooz_quran_offline_ready_v1';
  const OFFLINE_BASE = 'https://konooz-offline.local/';

  async function readOfflineSurah(num) {
    if (!('caches' in window)) return null;
    try {
      const cache = await caches.open(OFFLINE_CACHE_NAME);
      const match = await cache.match(`${OFFLINE_BASE}surah/${num}.json`);
      if (match) return await match.json();
    } catch (e) {}
    return null;
  }

  async function readOfflineSurahList() {
    if (!('caches' in window)) return null;
    try {
      const cache = await caches.open(OFFLINE_CACHE_NAME);
      const match = await cache.match(`${OFFLINE_BASE}surah-list.json`);
      if (match) return await match.json();
    } catch (e) {}
    return null;
  }

  async function loadSurah(num, scrollTop) {
    num = Math.max(1, Math.min(114, parseInt(num, 10) || 1));
    quranAyahs.innerHTML = '<p class="quran-loading">جارٍ تحميل السورة الكريمة...</p>';
    const cacheKey = CACHE_PREFIX + num;
    try {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        renderSurah(JSON.parse(cached));
        if (scrollTop) readerCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    } catch (e) {}

    const offlineData = await readOfflineSurah(num);
    if (offlineData) {
      renderSurah(offlineData);
      if (scrollTop) readerCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    try {
      const res = await fetch(`https://api.alquran.cloud/v1/surah/${num}/quran-uthmani`);
      const json = await res.json();
      if (json && json.code === 200 && json.data) {
        try { localStorage.setItem(cacheKey, JSON.stringify(json.data)); } catch (e) {}
        renderSurah(json.data);
        if (scrollTop) readerCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        throw new Error('bad response');
      }
    } catch (err) {
      quranAyahs.innerHTML = `<div class="quran-error"><p>تعذّر تحميل السورة حالياً. تأكّد من اتصالك بالإنترنت (أو استخدم زر «تحميل المصحف كاملاً» بالأعلى للقراءة بدون إنترنت).</p><button type="button" class="btn btn-primary btn-sm" id="retrySurahBtn">إعادة المحاولة</button></div>`;
      const rb = document.getElementById('retrySurahBtn');
      if (rb) rb.addEventListener('click', () => loadSurah(num, false));
    }
  }

  async function initSurahList() {
    try {
      const cached = localStorage.getItem('konooz_surah_list_v1');
      if (cached) {
        surahList = JSON.parse(cached);
        populateSelect('');
      }
    } catch (e) {}
    if (!surahList.length) {
      const offList = await readOfflineSurahList();
      if (Array.isArray(offList) && offList.length === 114) {
        surahList = offList;
        populateSelect('');
      }
    }
    if (!surahList.length) {
      try {
        const res = await fetch('https://api.alquran.cloud/v1/surah');
        const json = await res.json();
        if (json && json.code === 200 && Array.isArray(json.data)) {
          surahList = json.data;
          try { localStorage.setItem('konooz_surah_list_v1', JSON.stringify(surahList)); } catch (e) {}
          populateSelect('');
        }
      } catch (e) {}
    }
    const bm = loadBookmark();
    const hashMatch = (location.hash || '').match(/surah=(\d+)/);
    const startNum = hashMatch ? parseInt(hashMatch[1], 10) : (bm ? bm.surah : 1);
    await loadSurah(startNum, false);
  }

  // Khatma 30 Juz tracker
  function getKhatmaDone() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KHATMA) || '[]'); } catch (e) { return []; }
  }
  function saveKhatmaDone(arr) {
    try { localStorage.setItem(STORAGE_KHATMA, JSON.stringify(arr)); } catch (e) {}
  }
  function renderKhatma() {
    const done = new Set(getKhatmaDone());
    khatmaGrid.innerHTML = Array.from({ length: 30 }, (_, i) => {
      const n = i + 1;
      const isDone = done.has(n);
      return `<button type="button" class="khatma-juz ${isDone ? 'done' : ''}" data-juz="${n}">
        <span class="khatma-juz-num">${isDone ? '✅ ' : ''}الجزء ${n}</span>
        <span class="khatma-juz-start">يبدأ بـ: ${JUZ_START[i]}</span>
      </button>`;
    }).join('');

    const count = done.size;
    const pct = Math.round((count / 30) * 100);
    khatmaDoneCount.textContent = count;
    khatmaPercent.textContent = pct + '%';
    khatmaProgressFill.style.width = pct + '%';
    if (count === 0) khatmaEncourage.textContent = 'ابدأ بالجزء الأول وتوكّل على الله — اللهم بارك في وقتك وتلاوتك.';
    else if (count < 10) khatmaEncourage.textContent = 'بداية مباركة! واصل على وتيرة ثابتة يومياً بعد كل صلاة.';
    else if (count < 20) khatmaEncourage.textContent = 'ما شاء الله! قطعت شوطاً جميلاً واقتربت من نصف المصحف.';
    else if (count < 30) khatmaEncourage.textContent = 'أوشكت على الختم! أسأل الله أن يتقبل منك ويكتب لك الأجر كاملاً.';
    else khatmaEncourage.textContent = '🎉 ما شاء الله تبارك الله! أتممت ختمة القرآن الكريم — تقبّل الله منك!';

    khatmaGrid.querySelectorAll('.khatma-juz').forEach((btn) => {
      btn.addEventListener('click', () => {
        const j = parseInt(btn.dataset.juz, 10);
        const set = new Set(getKhatmaDone());
        if (set.has(j)) set.delete(j); else set.add(j);
        saveKhatmaDone(Array.from(set).sort((a, b) => a - b));
        renderKhatma();
      });
    });
  }

  // Events
  surahSearch.addEventListener('input', () => populateSelect(surahSearch.value));
  surahSelect.addEventListener('change', () => {
    if (surahSelect.value) loadSurah(surahSelect.value, true);
  });
  prevBtn.addEventListener('click', () => { if (currentSurah > 1) loadSurah(currentSurah - 1, true); });
  nextBtn.addEventListener('click', () => { if (currentSurah < 114) loadSurah(currentSurah + 1, true); });
  saveBmBtn.addEventListener('click', () => {
    saveBookmark(currentSurah, currentName, 1);
    saveBmBtn.textContent = '✅ تم حفظ الموضع';
    setTimeout(() => { saveBmBtn.textContent = '🔖 حفظ هذه السورة'; }, 1800);
  });
  resumeBtn.addEventListener('click', () => {
    const bm = loadBookmark();
    if (bm && bm.surah) {
      switchTab('read');
      loadSurah(bm.surah, true);
    }
  });
  fontDecBtn.addEventListener('click', () => {
    fontSize = Math.max(1.25, fontSize - 0.15);
    localStorage.setItem(STORAGE_FONT, fontSize.toFixed(2));
    applyAppearance();
  });
  fontIncBtn.addEventListener('click', () => {
    fontSize = Math.min(3.1, fontSize + 0.15);
    localStorage.setItem(STORAGE_FONT, fontSize.toFixed(2));
    applyAppearance();
  });
  themeToggleBtn.addEventListener('click', () => {
    isSepia = !isSepia;
    localStorage.setItem(STORAGE_THEME, isSepia ? 'sepia' : 'light');
    applyAppearance();
  });
  shareBtn.addEventListener('click', async () => {
    const shareUrl = `${location.origin}${location.pathname}#surah=${currentSurah}`;
    const text = `اقرأ واستمع إلى ${currentName} بأصوات 20 قارئاً مصرياً وعربياً من مصحف عطارة كنوز الأرض:\n${shareUrl}`;
    if (navigator.share) {
      try { await navigator.share({ title: currentName, text, url: shareUrl }); return; } catch (e) {}
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  });

  function switchTab(tab) {
    const isRead = tab === 'read';
    tabReadBtn.classList.toggle('active', isRead);
    tabKhatmaBtn.classList.toggle('active', !isRead);
    readPanel.hidden = !isRead;
    khatmaPanel.hidden = isRead;
  }
  tabReadBtn.addEventListener('click', () => switchTab('read'));
  tabKhatmaBtn.addEventListener('click', () => switchTab('khatma'));
  resetKhatmaBtn.addEventListener('click', () => {
    if (confirm('هل تريد تصفير جدول الختمة لبدء ختمة جديدة؟')) {
      saveKhatmaDone([]);
      renderKhatma();
    }
  });

  // ==================== Optional Full Quran Offline Download (114 Surahs, Text Only) ====================
  const offlineBar = document.getElementById('quranOfflineBar');
  const offlineStatus = document.getElementById('quranOfflineStatus');
  const dlFullQuranBtn = document.getElementById('downloadFullQuranBtn');
  const delOfflineQuranBtn = document.getElementById('deleteOfflineQuranBtn');

  function syncOfflineUi(isReady) {
    if (!offlineBar || !offlineStatus || !dlFullQuranBtn || !delOfflineQuranBtn) return;
    offlineBar.classList.toggle('is-ready', isReady);
    if (isReady) {
      dlFullQuranBtn.textContent = '✅ المصحف الكامل محفوظ (114 سورة)';
      dlFullQuranBtn.disabled = true;
      delOfflineQuranBtn.hidden = false;
      offlineStatus.textContent = 'تم حفظ نص القرآن الكريم كاملاً على جهازك — يمكنك القراءة بدون إنترنت في أي وقت (التلاوة الصوتية تحتاج إنترنت).';
    } else {
      dlFullQuranBtn.textContent = '📥 تحميل المصحف كاملاً';
      dlFullQuranBtn.disabled = false;
      delOfflineQuranBtn.hidden = true;
      offlineStatus.textContent = 'يمكنك حفظ نص المصحف كاملاً (114 سورة • ~2 MB فقط، النص بدون الصوت) للقراءة في أي وقت بدون إنترنت.';
    }
  }

  async function initOfflineQuran() {
    if (!dlFullQuranBtn) return;
    if (!('caches' in window)) {
      offlineStatus.textContent = 'متصفحك لا يدعم الحفظ الكامل، لكن السور التي تفتحها تُحفظ تلقائياً.';
      dlFullQuranBtn.disabled = true;
      return;
    }

    let isReady = localStorage.getItem(OFFLINE_FLAG_KEY) === '1';
    if (isReady) {
      const check = await readOfflineSurah(114);
      if (!check) {
        isReady = false;
        localStorage.removeItem(OFFLINE_FLAG_KEY);
      }
    }
    syncOfflineUi(isReady);

    dlFullQuranBtn.addEventListener('click', async () => {
      dlFullQuranBtn.disabled = true;
      dlFullQuranBtn.textContent = '⏳ جارٍ تحميل المصحف...';
      offlineStatus.textContent = 'جارٍ تحميل نص الـ 114 سورة من AlQuran Cloud (~2 MB)... يُرجى الانتظار لحظات.';
      try {
        const res = await fetch('https://api.alquran.cloud/v1/quran/quran-uthmani');
        if (!res.ok) throw new Error('network');
        const json = await res.json();
        const surahs = json && json.code === 200 && json.data && Array.isArray(json.data.surahs) ? json.data.surahs : null;
        if (!surahs || surahs.length !== 114) throw new Error('invalid');

        const cache = await caches.open(OFFLINE_CACHE_NAME);
        const listMeta = surahs.map((s) => ({
          number: s.number,
          name: s.name,
          englishName: s.englishName,
          englishNameTranslation: s.englishNameTranslation,
          revelationType: s.revelationType,
          numberOfAyahs: Array.isArray(s.ayahs) ? s.ayahs.length : 0
        }));

        await cache.put(
          `${OFFLINE_BASE}surah-list.json`,
          new Response(JSON.stringify(listMeta), { headers: { 'Content-Type': 'application/json' } })
        );

        for (let i = 0; i < surahs.length; i++) {
          const s = surahs[i];
          const payload = {
            number: s.number,
            name: s.name,
            englishName: s.englishName,
            revelationType: s.revelationType,
            numberOfAyahs: Array.isArray(s.ayahs) ? s.ayahs.length : 0,
            ayahs: s.ayahs
          };
          await cache.put(
            `${OFFLINE_BASE}surah/${s.number}.json`,
            new Response(JSON.stringify(payload), { headers: { 'Content-Type': 'application/json' } })
          );
          if ((i + 1) % 20 === 0 || i === 113) {
            offlineStatus.textContent = `جارٍ الحفظ على جهازك... (${i + 1} / 114 سورة)`;
          }
        }

        try { localStorage.setItem(OFFLINE_FLAG_KEY, '1'); } catch (e) {}
        if (!surahList.length) {
          surahList = listMeta;
          populateSelect('');
        }
        syncOfflineUi(true);
      } catch (err) {
        syncOfflineUi(false);
        offlineStatus.textContent = 'تعذّر تحميل المصحف الآن — تأكّد من اتصال الإنترنت وأعد المحاولة.';
      }
    });

    delOfflineQuranBtn.addEventListener('click', async () => {
      if (!confirm('هل تريد حذف نسخة المصحف المحفوظة للقراءة بدون إنترنت؟')) return;
      try { await caches.delete(OFFLINE_CACHE_NAME); } catch (e) {}
      try { localStorage.removeItem(OFFLINE_FLAG_KEY); } catch (e) {}
      syncOfflineUi(false);
    });
  }

  applyAppearance();
  renderKhatma();
  initOfflineQuran();
  if (location.hash === '#khatma') switchTab('khatma');
  initSurahList();
})();
