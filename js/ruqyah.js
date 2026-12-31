(function () {
  // Public verified Quran text is fetched dynamically from api.alquran.cloud so it stays exact.
  const RUQYAH_QURAN_REFS = [
    { id: 'r_fatiha', title: 'سورة الفاتحة', api: 'https://api.alquran.cloud/v1/surah/1/quran-uthmani', type: 'surah', count: 7, note: 'تُقرأ بخشوع ويقين بالشفاء — سورة الشافية والكافية.' },
    { id: 'r_kursi', title: 'آية الكرسي (البقرة: 255)', api: 'https://api.alquran.cloud/v1/ayah/2:255/quran-uthmani', type: 'ayah', count: 3, note: 'آية عظيمة للحفظ والطمأنينة.' },
    { id: 'r_baqarah_end', title: 'خواتيم سورة البقرة (285–286)', api: 'https://api.alquran.cloud/v1/ayah/2:286/quran-uthmani', type: 'ayah', count: 1, note: 'من قرأ الآيتين في ليلة كفتاه.' },
    { id: 'r_ikhlas', title: 'سورة الإخلاص', api: 'https://api.alquran.cloud/v1/surah/112/quran-uthmani', type: 'surah', count: 3, note: 'تعدل ثلث القرآن الكريم.' },
    { id: 'r_falaq', title: 'سورة الفلق', api: 'https://api.alquran.cloud/v1/surah/113/quran-uthmani', type: 'surah', count: 3, note: 'من المعوذات للتحصين بإذن الله.' },
    { id: 'r_nas', title: 'سورة الناس', api: 'https://api.alquran.cloud/v1/surah/114/quran-uthmani', type: 'surah', count: 3, note: 'من المعوذات للحفظ من الوسواس.' }
  ];

  const DATA = {
    ruqyah_duas: [
      { id: 'rd1', title: 'دعاء التحصين النبوي', text: 'بِسْمِ اللهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ.', count: 3, note: 'ثلاث مرات صباحاً ومساءً.' },
      { id: 'rd2', title: 'الاستعاذة بكلمات الله التامات', text: 'أَعُوذُ بِكَلِمَاتِ اللهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ.', count: 3, note: 'للحفظ والأمان بإذن الله.' },
      { id: 'rd3', title: 'رقية جبريل عليه السلام', text: 'بِسْمِ اللهِ أَرْقِيكَ، مِنْ كُلِّ شَيْءٍ يُؤْذِيكَ، مِنْ شَرِّ كُلِّ نَفْسٍ أَوْ عَيْنِ حَاسِدٍ، اللهُ يَشْفِيكَ، بِسْمِ اللهِ أَرْقِيكَ.', count: 3, note: 'يُدعى بها للنفس وللأهل والأبناء.' },
      { id: 'rd4', title: 'دعاء الشفاء التام', text: 'اللَّهُمَّ رَبَّ النَّاسِ، أَذْهِبِ الْبَاسَ، اشْفِهِ وَأَنْتَ الشَّافِي، لَا شِفَاءَ إِلَّا شِفَاؤُكَ، شِفَاءً لَا يُغَادِرُ سَقَماً.', count: 3, note: 'يُقال مع وضع اليد على موضع الألم.' }
    ],
    rezq: [
      { id: 'rz1', title: 'دعاء الرزق الحلال الطيب', text: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْماً نَافِعاً، وَرِزْقاً طَيِّباً، وَعَمَلاً مُتَقَبَّلاً.', count: 1, note: 'يُستحب بعد صلاة الفجر.' },
      { id: 'rz2', title: 'دعاء الكفاية وقضاء الدين', text: 'اللَّهُمَّ اكْفِنِي بِحَلَالِكَ عَنْ حَرَامِكَ، وَأَغْنِنِي بِفَضْلِكَ عَمَّنْ سِوَاكَ.', count: 3, note: 'دعاء مبارك لطلب الغنى والكفاية.' },
      { id: 'rz3', title: 'دعاء البركة في المال والأهل', text: 'اللَّهُمَّ بَارِكْ لَنَا فِيمَا رَزَقْتَنَا، وَافْتَحْ لَنَا أَبْوَابَ فَضْلِكَ وَرَحْمَتِكَ وَرِزْقِكَ الْوَاسِعِ.', count: 3, note: 'طلب البركة مع الأخذ بالأسباب.' },
      { id: 'rz4', title: 'دعاء توسيع الصدر وتيسير الأمر', text: 'رَبِّ اشْرَحْ لِي صَدْرِي، وَيَسِّرْ لِي أَمْرِي، وَارْزُقْنِي مِنْ حَيْثُ لَا أَحْتَسِبُ.', count: 3, note: 'قبل العمل أو السعي للرزق.' }
    ],
    healing: [
      { id: 'hl1', title: 'دعاء موضع الألم', text: 'بِسْمِ اللهِ (ثلاثاً)، أَعُوذُ بِاللهِ وَقُدْرَتِهِ مِنْ شَرِّ مَا أَجِدُ وَأُحَاذِرُ (سبع مرات).', count: 7, note: 'مع وضع اليد اليمنى على موضع الألم.' },
      { id: 'hl2', title: 'دعاء عيادة المريض', text: 'أَسْأَلُ اللهَ الْعَظِيمَ رَبَّ الْعَرْشِ الْعَظِيمِ أَنْ يَشْفِيَكَ.', count: 7, note: 'يُقال عند زيارة المريض والدعاء له.' },
      { id: 'hl3', title: 'دعاء العافية اليومي', text: 'اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَهَ إِلَّا أَنْتَ.', count: 3, note: 'صباحاً ومساءً.' },
      { id: 'hl4', title: 'دعاء الشفاء والسكينة', text: 'اللَّهُمَّ أَلْبِسْنَا ثَوْبَ الصِّحَّةِ وَالْعَافِيَةِ عَاجِلاً غَيْرَ آجِلٍ، وَارْحَمْنَا يَا أَرْحَمَ الرَّاحِمِينَ.', count: 1, note: 'مع التداوي والأخذ بالأسباب الطبية.' }
    ],
    relief: [
      { id: 'rf1', title: 'دعاء يونس عليه السلام', text: 'لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ.', count: 3, note: 'يُفرّج به الكرب بإذن الله.' },
      { id: 'rf2', title: 'دعاء الحوقلة والتوكل', text: 'حَسْبُنَا اللهُ وَنِعْمَ الْوَكِيلُ.', count: 7, note: 'للطمأنينة عند الشدائد.' },
      { id: 'rf3', title: 'دعاء الهم والحزن', text: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَغَلَبَةِ الدَّيْنِ وَقَهْرِ الرِّجَالِ.', count: 3, note: 'صباحاً ومساءً.' },
      { id: 'rf4', title: 'دعاء التيسير', text: 'اللَّهُمَّ لَا سَهْلَ إِلَّا مَا جَعَلْتَهُ سَهْلاً، وَأَنْتَ تَجْعَلُ الْحَزْنَ إِذَا شِئْتَ سَهْلاً.', count: 3, note: 'عند مواجهة أمر صعب.' }
    ],
    daily: [
      { id: 'dl1', title: 'دعاء الخروج من المنزل', text: 'بِسْمِ اللهِ، تَوَكَّلْتُ عَلَى اللهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللهِ.', count: 1, note: 'يُحفظ بها العبد في يومه.' },
      { id: 'dl2', title: 'دعاء المذاكرة والامتحان', text: 'اللَّهُمَّ انْفَعْنِي بِمَا عَلَّمْتَنِي، وَعَلِّمْنِي مَا يَنْفَعُنِي، وَزِدْنِي عِلْماً، وَذَكِّرْنِي إِذَا نَسِيتُ.', count: 1, note: 'مع المذاكرة والاجتهاد.' },
      { id: 'dl3', title: 'دعاء الركوب والسفر', text: 'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ، وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ.', count: 1, note: 'عند بدء السفر أو ركوب السيارة.' },
      { id: 'dl4', title: 'دعاء الاستخارة (مختصر)', text: 'اللَّهُمَّ إِنِّي أَسْتَخِيرُكَ بِعِلْمِكَ وَأَسْتَقْدِرُكَ بِقُدْرَتِكَ، فَإِنْ كَانَ هَذَا الْأَمْرُ خَيْراً لِي فَاقْدُرْهُ لِي وَيَسِّرْهُ لِي وَبَارِكْ لِي فِيهِ.', count: 1, note: 'يُقال بعد ركعتين من غير الفريضة.' }
    ]
  };

  const tabsBar = document.getElementById('ruqyahTabs');
  const listEl = document.getElementById('ruqyahList');
  const resetBtn = document.getElementById('ruqyahResetBtn');
  const shareBtn = document.getElementById('ruqyahShareBtn');

  let activeTab = 'ruqyah';
  const remaining = {};
  const quranCache = {};

  function getRem(item) {
    if (remaining[item.id] === undefined) remaining[item.id] = item.count;
    return remaining[item.id];
  }

  function bindCardClicks(items) {
    listEl.querySelectorAll('.ruqyah-card').forEach((card) => {
      card.addEventListener('click', () => {
        const id = card.dataset.id;
        const item = items.find((x) => x.id === id);
        if (!item) return;
        const r = getRem(item);
        if (r > 0) {
          remaining[id] = r - 1;
          const badge = card.querySelector('.ruqyah-count-btn');
          if (badge) {
            if (remaining[id] === 0) {
              badge.textContent = '✅ تم';
              card.classList.add('is-done');
            } else {
              badge.textContent = `المتبقي: ${remaining[id]}`;
            }
          }
        }
      });
    });
  }

  async function fetchQuranText(ref) {
    if (quranCache[ref.id]) return quranCache[ref.id];
    const storeKey = 'konooz_rq_' + ref.id;
    try {
      const saved = localStorage.getItem(storeKey);
      if (saved) { quranCache[ref.id] = saved; return saved; }
    } catch (e) {}
    const res = await fetch(ref.api);
    const json = await res.json();
    let txt = '';
    if (json && json.code === 200 && json.data) {
      if (ref.type === 'surah' && Array.isArray(json.data.ayahs)) {
        txt = json.data.ayahs.map((a) => (a.text || '').replace(/^\uFEFF/, '').trim()).join(' ﴿•﴾ ');
      } else if (json.data.text) {
        txt = json.data.text.replace(/^\uFEFF/, '').trim();
      }
    }
    if (txt) {
      quranCache[ref.id] = txt;
      try { localStorage.setItem(storeKey, txt); } catch (e) {}
    }
    return txt;
  }

  async function render() {
    if (activeTab === 'ruqyah') {
      const allItems = [...RUQYAH_QURAN_REFS, ...DATA.ruqyah_duas];
      listEl.innerHTML = allItems.map((it) => {
        const rem = getRem(it);
        const bodyHtml = it.text
          ? `<p class="ruqyah-text">${it.text}</p>`
          : `<p class="ruqyah-text quran-font" id="txt_${it.id}">جارٍ تحميل النص القرآني...</p>`;
        return `<article class="ruqyah-card ${rem === 0 ? 'is-done' : ''}" data-id="${it.id}">
          <div class="ruqyah-head">
            <h3>${it.title}</h3>
            <span class="ruqyah-count-btn">${rem === 0 ? '✅ تم' : 'المتبقي: ' + rem}</span>
          </div>
          ${bodyHtml}
          <p class="ruqyah-note">${it.note}</p>
        </article>`;
      }).join('');
      bindCardClicks(allItems);

      for (const ref of RUQYAH_QURAN_REFS) {
        fetchQuranText(ref).then((txt) => {
          const el = document.getElementById('txt_' + ref.id);
          if (el) el.textContent = txt || 'تعذّر التحميل — افتح صفحة المصحف الشريف للقراءة.';
        }).catch(() => {
          const el = document.getElementById('txt_' + ref.id);
          if (el) el.textContent = 'تعذّر التحميل — تأكّد من الإنترنت أو افتح المصحف الشريف.';
        });
      }
    } else {
      const items = DATA[activeTab] || [];
      listEl.innerHTML = items.map((it) => {
        const rem = getRem(it);
        return `<article class="ruqyah-card ${rem === 0 ? 'is-done' : ''}" data-id="${it.id}">
          <div class="ruqyah-head">
            <h3>${it.title}</h3>
            <span class="ruqyah-count-btn">${rem === 0 ? '✅ تم' : 'المتبقي: ' + rem}</span>
          </div>
          <p class="ruqyah-text">${it.text}</p>
          <p class="ruqyah-note">${it.note}</p>
        </article>`;
      }).join('');
      bindCardClicks(items);
    }
  }

  tabsBar.querySelectorAll('.story-filter-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      tabsBar.querySelectorAll('.story-filter-chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      activeTab = chip.dataset.tab;
      render();
    });
  });

  resetBtn.addEventListener('click', () => {
    Object.keys(remaining).forEach((k) => delete remaining[k]);
    render();
  });

  shareBtn.addEventListener('click', () => {
    const msg = `🤲 الرقية الشرعية وأدعية الرزق والشفاء وتفريج الهم بخط كبير ومريح للعين من عطارة كنوز الأرض:\n${location.href}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  });

  render();
})();
