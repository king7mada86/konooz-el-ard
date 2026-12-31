/* ==========================================================================
   عطارة كنوز الأرض — تذكيرات بذكر الله الهادئة أثناء التصفح
   (غير حاجبة للشاشة، بعيدة عن الإعلانات، مع زر إغلاق وكتم فوري)
   ========================================================================== */
(function () {
  var STORAGE_MUTE = 'kunuz_dhikr_muted_date';
  var ADHKAR = [
    { text: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ', sub: 'كلمتان خفيفتان على اللسان ثقيلتان في الميزان' },
    { text: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ', sub: 'بالشكر تدوم النعم وتزيد البركة' },
    { text: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ', sub: 'له الملك وله الحمد وهو على كل شيء قدير' },
    { text: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ', sub: 'الاستغفار باب رزق وفرج وطمأنينة' },
    { text: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ', sub: 'أكثروا من الصلاة على النبي ﷺ' },
    { text: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', sub: 'كنز من كنوز الجنة' },
    { text: 'سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَلَا إِلَهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ', sub: 'أحب الكلام إلى الله' },
    { text: 'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ', sub: 'اطمئنان للقلب وتوكل على الله' }
  ];

  function todayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }

  function isMutedToday() {
    try { return localStorage.getItem(STORAGE_MUTE) === todayKey(); } catch (e) { return false; }
  }

  function setMuted(mute) {
    try {
      if (mute) localStorage.setItem(STORAGE_MUTE, todayKey());
      else localStorage.removeItem(STORAGE_MUTE);
    } catch (e) {}
  }

  var idx = Math.floor(Math.random() * ADHKAR.length);
  var card = null;
  var hideTimer = null;
  var cycleTimer = null;

  function ensureCard() {
    if (card) return card;
    card = document.createElement('aside');
    card.id = 'dhikrToast';
    card.className = 'dhikr-toast';
    card.setAttribute('role', 'status');
    card.setAttribute('aria-live', 'polite');
    card.innerHTML =
      '<div class="dhikr-top">' +
        '<span class="dhikr-badge">🌿 تذكير بذكر الله</span>' +
        '<div class="dhikr-controls">' +
          '<button type="button" class="dhikr-mute" id="dhikrMuteBtn" title="إيقاف التذكيرات اليوم">كتم اليوم</button>' +
          '<button type="button" class="dhikr-close" id="dhikrCloseBtn" aria-label="إغلاق">×</button>' +
        '</div>' +
      '</div>' +
      '<p class="dhikr-text" id="dhikrText"></p>' +
      '<span class="dhikr-sub" id="dhikrSub"></span>';
    document.body.appendChild(card);

    card.querySelector('#dhikrCloseBtn').addEventListener('click', function () {
      hide();
    });
    card.querySelector('#dhikrMuteBtn').addEventListener('click', function () {
      setMuted(true);
      hide();
      updateToggleButtons();
    });
    return card;
  }

  function showNext() {
    if (isMutedToday()) return;
    var el = ensureCard();
    var item = ADHKAR[idx % ADHKAR.length];
    idx++;
    el.querySelector('#dhikrText').textContent = item.text;
    el.querySelector('#dhikrSub').textContent = item.sub;
    el.classList.add('show');
    clearTimeout(hideTimer);
    hideTimer = setTimeout(hide, 9500);
  }

  function hide() {
    if (card) card.classList.remove('show');
    clearTimeout(hideTimer);
  }

  function updateToggleButtons() {
    var muted = isMutedToday();
    document.querySelectorAll('[data-dhikr-toggle]').forEach(function (btn) {
      btn.textContent = muted ? '🔔 تفعيل تذكيرات الذكر' : '🔕 إيقاف تذكيرات الذكر';
    });
  }

  function startCycle() {
    clearInterval(cycleTimer);
    if (isMutedToday()) return;
    setTimeout(showNext, 18000);
    cycleTimer = setInterval(showNext, 75000);
  }

  document.addEventListener('click', function (e) {
    var toggle = e.target.closest && e.target.closest('[data-dhikr-toggle]');
    if (toggle) {
      var nowMuted = !isMutedToday();
      setMuted(nowMuted);
      updateToggleButtons();
      if (nowMuted) hide();
      else showNext();
      return;
    }
    var trigger = e.target.closest && e.target.closest('[data-dhikr-now]');
    if (trigger) {
      setMuted(false);
      updateToggleButtons();
      showNext();
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { updateToggleButtons(); startCycle(); });
  } else {
    updateToggleButtons();
    startCycle();
  }
})();
