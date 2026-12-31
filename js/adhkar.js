/* ==========================================================================
   عطارة كنوز الأرض — السبحة الإلكترونية + أذكار الصباح والمساء والنوم وأدعية رمضان
   ========================================================================== */
(function () {
  var PRESETS = [
    'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
    'سُبْحَانَ اللَّهِ',
    'الْحَمْدُ لِلَّهِ',
    'اللَّهُ أَكْبَرُ',
    'لَا إِلَهَ إِلَّا اللَّهُ',
    'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ',
    'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ',
    'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ'
  ];

  var ADHKAR_DATA = {
    morning: [
      { text: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ.', count: 1, virtue: 'ذكر الصباح الجامع' },
      { text: 'اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ.', count: 1, virtue: 'تفويض اليوم لله' },
      { text: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ.', count: 3, virtue: 'من أعظم الأذكار أجراً' },
      { text: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ.', count: 3, virtue: 'حفظ وبركة طوال اليوم' },
      { text: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا.', count: 3, virtue: 'رضا وتوفيق' },
      { text: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ.', count: 1, virtue: 'دعاء التوفيق والاعتماد على الله' },
      { text: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا.', count: 1, virtue: 'يُقال بعد صلاة الفجر' },
      { text: 'حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ.', count: 7, virtue: 'كفاية من الهم والغم' }
    ],
    evening: [
      { text: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ.', count: 1, virtue: 'ذكر المساء الجامع' },
      { text: 'اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ.', count: 1, virtue: 'سكون المساء' },
      { text: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ.', count: 3, virtue: 'حفظ بإذن الله في الليل' },
      { text: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ.', count: 3, virtue: 'حفظ وأمان' },
      { text: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي.', count: 1, virtue: 'سيد الاستغفار' },
      { text: 'اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَهَ إِلَّا أَنْتَ.', count: 3, virtue: 'دعاء العافية' },
      { text: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ.', count: 10, virtue: 'الصلاة على النبي ﷺ' }
    ],
    sleep: [
      { text: 'بِاسْمِكَ رَبِّي وَضَعْتُ جَنْبِي، وَبِكَ أَرْفَعُهُ، فَإِنْ أَمْسَكْتَ نَفْسِي فَارْحَمْهَا، وَإِنْ أَرْسَلْتَهَا فَاحْفَظْهَا بِمَا تَحْفَظُ بِهِ عِبَادَكَ الصَّالِحِينَ.', count: 1, virtue: 'دعاء النوم' },
      { text: 'اللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ.', count: 3, virtue: 'يُقال عند النوم' },
      { text: 'سُبْحَانَ اللَّهِ (33) • الْحَمْدُ لِلَّهِ (33) • اللَّهُ أَكْبَرُ (34).', count: 1, virtue: 'وصية النبي ﷺ لفاطمة وعلي' },
      { text: 'اللَّهُمَّ أَسْلَمْتُ نَفْسِي إِلَيْكَ، وَفَوَّضْتُ أَمْرِي إِلَيْكَ، وَوَجَّهْتُ وَجْهِي إِلَيْكَ، وَأَلْجَأْتُ ظَهْرِي إِلَيْكَ، رَغْبَةً وَرَهْبَةً إِلَيْكَ.', count: 1, virtue: 'طمأنينة القلب قبل النوم' }
    ],
    ramadan: [
      { text: 'اللَّهُمَّ بَلِّغْنَا رَمَضَانَ وَأَنْتَ رَاضٍ عَنَّا، وَأَعِنَّا فِيهِ عَلَى الصِّيَامِ وَالْقِيَامِ وَغَضِّ الْبَصَرِ وَحِفْظِ اللِّسَانِ.', count: 1, virtue: 'دعاء استقبال رمضان' },
      { text: 'ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ، وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ.', count: 1, virtue: 'دعاء عند الإفطار' },
      { text: 'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنَّا.', count: 3, virtue: 'دعاء ليلة القدر والعشر الأواخر' },
      { text: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ.', count: 3, virtue: 'جامع خيري الدنيا والآخرة' },
      { text: 'اللَّهُمَّ بَارِكْ لَنَا فِي أَرْزَاقِنَا وَأَوْلَادِنَا وَبُيُوتِنَا، وَتَقَبَّلْ مِنَّا صَالِحَ الْأَعْمَالِ.', count: 1, virtue: 'دعاء البركة والقبول' }
    ]
  };

  var STORAGE_KEY = 'kunuz_tasbeeh_v1';
  function todayStr() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function loadState() {
    try {
      var o = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return {
        phrase: o.phrase || PRESETS[0],
        count: Number(o.count || 0),
        totalToday: o.date === todayStr() ? Number(o.totalToday || 0) : 0,
        target: o.target !== undefined ? Number(o.target) : 33,
        vibe: o.vibe !== false,
        date: todayStr()
      };
    } catch (e) {
      return { phrase: PRESETS[0], count: 0, totalToday: 0, target: 33, vibe: true, date: todayStr() };
    }
  }
  function saveState(st) {
    st.date = todayStr();
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(st)); } catch (e) {}
  }

  var state = loadState();
  var presetsEl = document.getElementById('tasbeehPresets');
  var phraseEl = document.getElementById('tasbeehPhrase');
  var countEl = document.getElementById('tasbeehCount');
  var totalEl = document.getElementById('tasbeehTotal');
  var targetEl = document.getElementById('tasbeehTarget');
  var progressEl = document.getElementById('tasbeehProgress');
  var tapBtn = document.getElementById('tasbeehTapBtn');
  var resetBtn = document.getElementById('tasbeehResetBtn');
  var vibeBtn = document.getElementById('tasbeehVibeBtn');

  function renderTasbeeh() {
    phraseEl.textContent = state.phrase;
    countEl.textContent = state.count;
    totalEl.textContent = state.totalToday;
    targetEl.value = String(state.target);
    vibeBtn.textContent = state.vibe ? '📳 الاهتزاز: مفعّل' : '📴 الاهتزاز: متوقف';
    var pct = state.target > 0 ? Math.min(100, Math.round((state.count / state.target) * 100)) : 0;
    progressEl.style.width = pct + '%';
    presetsEl.innerHTML = PRESETS.map(function (p) {
      return '<button type="button" class="story-filter-chip' + (p === state.phrase ? ' active' : '') + '" data-preset="' + p.replace(/"/g, '&quot;') + '">' + p + '</button>';
    }).join('');
  }

  presetsEl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-preset]');
    if (!b) return;
    state.phrase = b.getAttribute('data-preset');
    state.count = 0;
    saveState(state);
    renderTasbeeh();
  });

  tapBtn.addEventListener('click', function () {
    state.count++;
    state.totalToday++;
    if (state.vibe && navigator.vibrate) {
      navigator.vibrate(state.target > 0 && state.count === state.target ? [40, 40, 60] : 18);
    }
    tapBtn.classList.remove('pulse-tap');
    void tapBtn.offsetWidth;
    tapBtn.classList.add('pulse-tap');
    saveState(state);
    renderTasbeeh();
  });

  targetEl.addEventListener('change', function () {
    state.target = Number(targetEl.value);
    saveState(state);
    renderTasbeeh();
  });

  resetBtn.addEventListener('click', function () {
    state.count = 0;
    saveState(state);
    renderTasbeeh();
  });

  vibeBtn.addEventListener('click', function () {
    state.vibe = !state.vibe;
    saveState(state);
    renderTasbeeh();
  });

  // Adhkar tabs
  var listEl = document.getElementById('adhkarList');
  var tabsEl = document.getElementById('adhkarTabs');
  function renderTab(key) {
    var items = ADHKAR_DATA[key] || [];
    listEl.innerHTML = items.map(function (item, idx) {
      return (
        '<article class="dhikr-item-card" data-remaining="' + item.count + '" data-max="' + item.count + '">' +
          '<p class="dhikr-item-text">' + item.text + '</p>' +
          '<div class="dhikr-item-footer">' +
            '<span class="dhikr-item-virtue">✨ ' + item.virtue + '</span>' +
            '<button type="button" class="dhikr-count-btn" data-idx="' + idx + '">المتبقي: ' + item.count + '</button>' +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  tabsEl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-tab]');
    if (!b) return;
    tabsEl.querySelectorAll('[data-tab]').forEach(function (x) { x.classList.toggle('active', x === b); });
    renderTab(b.getAttribute('data-tab'));
  });

  listEl.addEventListener('click', function (e) {
    var btn = e.target.closest('.dhikr-count-btn');
    if (!btn) return;
    var card = btn.closest('.dhikr-item-card');
    var rem = Number(card.getAttribute('data-remaining'));
    if (rem > 0) {
      rem--;
      card.setAttribute('data-remaining', String(rem));
      if (navigator.vibrate) navigator.vibrate(rem === 0 ? [30, 30, 40] : 12);
      if (rem === 0) {
        btn.textContent = '✓ تم';
        card.classList.add('is-done');
      } else {
        btn.textContent = 'المتبقي: ' + rem;
      }
    }
  });

  renderTasbeeh();
  renderTab('morning');
})();
