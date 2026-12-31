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
      quranAyahs.innerHTML = `<div class="quran-error"><p>تعذّر تحميل السورة حالياً. تأكّد من اتصالك بالإنترنت ثم أعد المحاولة.</p><button type="button" class="btn btn-primary btn-sm" id="retrySurahBtn">إعادة المحاولة</button></div>`;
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
    const text = `اقرأ ${currentName} بخط عثماني واضح من مصحف عطارة كنوز الأرض:\n${shareUrl}`;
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

  applyAppearance();
  renderKhatma();
  if (location.hash === '#khatma') switchTab('khatma');
  initSurahList();
})();
