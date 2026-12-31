(function () {
  const STORAGE_KEY = 'konooz_social_plan_done_v1';
  const BASE = 'https://king7mada86.github.io/';
  const CAT_LABELS = {
    engage: '🎉 تفاعل وفوازير',
    faith: '🌙 ديني ورمضان',
    kitchen: '🍲 مطبخ وخلطات',
    store: '🛒 مبيعات وعروض',
    story: '📖 روايات وقصص'
  };

  const POSTS = [
    { d: 1, cat: 'engage', title: 'بطاقة تهنئة باسمك', path: 'cards.html', text: '✨ اصنع بطاقة تهنئة فخمة باسمك أو اسم عائلتك في ثوانٍ (رمضان كريم، جمعة مباركة، صباح الخير) وحمّلها بجودة عالية لحالتك على واتساب وفيسبوك 🎁👇' },
    { d: 2, cat: 'kitchen', title: 'بهارات المشويات البيتية', path: 'blends.html', text: '🔥 سر طعم المشويات زي المطاعم في البيت! شوف خلطة بهارات المشويات المصرية الكاملة بالمقادير المضبوطة واطلب مكوناتها طازجة في رسالة واحدة 👇' },
    { d: 3, cat: 'faith', title: 'المصحف وختمة رمضان', path: 'quran.html', text: '📖 استعد لختمة رمضان من بدري! مصحف إلكتروني بخط عثماني واضح ومريح للعين، بيحفظ آخر سورة وآية تلقائياً ومعاه جدول متابعة الـ 30 جزءاً 👇' },
    { d: 4, cat: 'engage', title: 'فزورة اليوم (تحدّي)', path: 'quiz.html', text: '🧠 فزورة النهارده: «أنا ابن الماء، وإن تُركتُ في الماء أذوب وأموت.. فمن أنا؟»\nاكتب إجابتك في تعليق وتعالى جرّب باقي الفوازير والـ 40 سؤالاً على الموقع 👇' },
    { d: 5, cat: 'store', title: 'عجلة الحظ اليومية', path: 'spin-wheel.html', text: '🎡 جرّب حظك النهارده مجاناً! لفّ عجلة الحظ في عطارة كنوز الأرض واكسب خصم 5% أو 10% أو عينة بهارات هدية على طلبك عبر واتساب 👇' },
    { d: 6, cat: 'story', title: 'رواية البئر المهجور', path: 'stories/seven-well-ch1.html', text: '📖 لما قرر أهل القرية يردموا البئر السباعي، لقوا حاجة ما كانتش في الحسبان!\nابدأ الفصل الأول من رواية الغموض الحصرية «البئر السباعي» — 8 فصول متكاملة 👇' },
    { d: 7, cat: 'faith', title: 'بطاقة جمعة مباركة', path: 'cards.html', text: '🕌 جمعة مباركة معطّرة بذكر الله!\nلا تنسوا سورة الكهف والإكثار من الصلاة على النبي ﷺ. اعمل بطاقة جمعة مباركة باسمك وشاركها مع أهلك وأصحابك 👇' },
    { d: 8, cat: 'kitchen', title: 'هتطبخ إيه النهارده؟', path: 'recipes-picker.html', text: '🍲 الحيرة اليومية انتهت! اضغط زر واحد وهتطلع لك أكلة مصرية لذيذة (أو فطار وسحور رمضان) بالمكونات والأسعار الفعلية جاهزة 👇' },
    { d: 9, cat: 'store', title: 'كرتونة رمضان الذكية', path: 'ramadan-box.html', text: '🧺 احسب كرتونة وشنطة رمضان على قد عدد أفراد بيتك بالظبط!\nاختار اقتصادية أو متوازنة أو البركة بأسعار المتجر الحقيقية وشحن مجاني فوق 500 ج.م 👇' },
    { d: 10, cat: 'faith', title: 'الرقية الشرعية والأدعية', path: 'ruqyah.html', text: '🤲 اللهم احفظ بيوتنا وأهلنا وارزقنا الشفاء والبركة!\nصفحة الرقية الشرعية وأدعية الرزق وتفريج الهم بخط كبير ومريح مع عدّاد قراءة تفاعلي 👇' },
    { d: 11, cat: 'engage', title: 'رسالة اليوم وحِكم وأمثال', path: 'daily-quote.html', text: '💬 «إيد لوحدها ما تسقفش»!\nمحتاج كلام طيب لحالة واتساب أو مثل مصري أصيل؟ ادخل خد رسالة يومك جاهزة للنسخ والمشاركة 👇' },
    { d: 12, cat: 'store', title: 'أسعار الذهب والزكاة', path: 'rates.html', text: '🪙 تابع أسعار الذهب والعملات لحظياً في مصر، واحسب زكاة مالك وذهبك وسعر الجرام بالمصنعية في ثانية واحدة أوتوماتيك 👇' },
    { d: 13, cat: 'kitchen', title: 'نواقص البيت الذكية', path: 'shopping-list.html', text: '📋 ما تنساش ولا حاجة وانت بتشتري طلبات البيت!\nمفكرة نواقص البيت تحفظ قائمتك على تليفونك وتبعتها كلها واتساب لنا بضغطة واحدة 👇' },
    { d: 14, cat: 'faith', title: 'السبحة الإلكترونية والأذكار', path: 'adhkar.html', text: '📿 ألا بذكر الله تطمئن القلوب!\nسبحة إلكترونية باللمس مع اهتزاز وحفظ تلقائي + أذكار الصباح والمساء والنوم وأدعية رمضان في مكان واحد 👇' },
    { d: 15, cat: 'story', title: 'رواية القبو الأحمر', path: 'stories/red-cellar-ch1.html', text: '🕯️ باب مقفول من سنين.. ومفتاح واحد قديم رجّع كل الأسرار!\nاقرأ الفصل الأول من رواية الرعب والتشويق الحصرية «القبو الأحمر» بخط واضح ومريح 👇' },
    { d: 16, cat: 'faith', title: 'جدول رمضان للأطفال', path: 'kids-ramadan.html', text: '🌟 شجّع أولادك على الصلاة والصيام والأذكار في رمضان!\nجدول «شجرة النجوم» للأطفال مع شهادة تقدير جميلة باسم طفلك للتحميل والمشاركة 👇' },
    { d: 17, cat: 'kitchen', title: 'محوّل مقادير المطبخ', path: 'calculators.html', text: '⚖️ الكوب فيه كام جرام دقيق؟ وكام جرام سكر أو زيت أو عسل؟\nمحوّل مقادير المطبخ + حاسبة الوزن المثالي + ميزانية الشهر في صفحة واحدة 👇' },
    { d: 18, cat: 'store', title: 'البهارات الطازجة والتوابل', path: 'index.html#shop', text: '🌿 ريحة التوابل المطحونة طازجة بتفرق 180 درجة في الأكل!\nكمون، فلفل برازيلي، كركم، توابل ويلز، بقوليات، زيوت، وسمنة بأفضل الأسعار — شحن لكل مصر 👇' },
    { d: 19, cat: 'faith', title: 'مواقيت الصلاة وإمساكية رمضان', path: 'prayer.html', text: '🕌 اعرف مواقيت الصلاة في محافظتك مع عدّاد تنازلي واتجاه القبلة، وإمساكية رمضان 1448 هـ كاملة وجاهزة للطباعة 👇' },
    { d: 20, cat: 'engage', title: 'عدّاد الأيام لرمضان', path: 'hijri.html', text: '📅 فاضل كام يوم على رمضان وعيد الفطر وعرفة؟\nاعرف تاريخ اليوم الهجري والميلادي وحوّل أي تاريخ فوراً مع عدّاد المناسبات القادمة 👇' },
    { d: 21, cat: 'kitchen', title: 'خلطة الكركديه الأسواني', path: 'blends.html', text: '🌺 كركديه أسواني أصلي بلونه الأحمر وريحته المميزة!\nشوف طريقة التحضير البارد والساخن وباقي خلطات المشروبات الصحية الطبيعية 👇' },
    { d: 22, cat: 'story', title: 'رواية محطة إدفو', path: 'stories/edfu-station-ch1.html', text: '🚂 قطر الصعيد ما بيستناش.. لكن الرسالة اللي وقعت على الرصيف غيّرت كل حاجة!\nابدأ رواية الدراما الصعيدية الحصرية «محطة إدفو» الآن 👇' },
    { d: 23, cat: 'engage', title: 'مسابقة دينية وثقافية', path: 'quiz.html', text: '🏆 يا ترى تعرف إجابة سؤال النهارده: «أي محافظة مصرية يقع فيها معبد إدفو الشهير؟»\nجرّب جولة من 10 أسئلة وشارك نتيجتك وتحدَّ أصحابك 👇' },
    { d: 24, cat: 'store', title: 'طلبات الجملة والمطاعم', path: 'index.html#wholesale', text: '📦 عندك مطعم أو كافيه أو محل؟ نوفر لك بهارات وكركديه وأعشاب وبقوليات وزيت وسكر بأسعار جملة مباشرة من إدفو — تواصل واتساب: 01115988939 👇' },
    { d: 25, cat: 'kitchen', title: 'حاسبة ميزانية البيت', path: 'calculators.html#budgetCalc', text: '💰 إزاي تقسم مرتبك بين التموين والبقالة والفواتير والادخار من غير زنقة آخر الشهر؟\nجرّب حاسبة ميزانية البيت الشهرية الذكية الآن 👇' },
    { d: 26, cat: 'faith', title: 'أدعية الشفاء وتفريج الهم', path: 'ruqyah.html', text: '🕊️ «لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ»\nاحفظ صفحة الأدعية عندك واقرأها وقت الضيق والصباح والمساء 👇' },
    { d: 27, cat: 'store', title: 'أخبار الطقس والجو اليوم', path: 'weather.html', text: '☀️ شوف درجة الحرارة وتوقعات الأسبوع لمحافظتك مع نصيحة مشروبات وأعشاب تناسب الجو النهارده 👇' },
    { d: 28, cat: 'kitchen', title: 'وصفة العناية بالشعر والبشرة', path: 'blends.html', text: '✨ وصفات طبيعية 100% من العطارة: تونيك الروزماري والقرنفل، ماسك الكركم والعسل، ومنقوع اللبان الدكر!\nاطلع على الطريقة الكاملة والمكونات 👇' },
    { d: 29, cat: 'store', title: 'دليل الأعشاب والمنتجات', path: 'articles/index.html', text: '📚 20 مقالاً مفيداً يجاوبك على كل سؤال: الفرق بين العسل الأصلي والمغشوش، أسرار الكركديه، فوائد حبة البركة، واستخدامات التوابل 👇' },
    { d: 30, cat: 'engage', title: 'جولة في كل الأدوات الـ 24', path: 'tools.html', text: '🧭 موقع عطارة كنوز الأرض بقى فيه 24 أداة وخدمة مجانية في مكان واحد: المصحف، الأذكار، الفوازير، بطاقات التهنئة، الفواتير، الذهب، الطقس، والخلطات!\nاحفظ الصفحة عندك وشاركها مع من تحب 👇' }
  ];

  const grid = document.getElementById('socialPlanGrid');
  const catBar = document.getElementById('spCatBar');
  const progText = document.getElementById('spProgressText');
  const progFill = document.getElementById('spProgressFill');
  const resetBtn = document.getElementById('spResetBtn');

  let activeCat = 'all';
  let doneSet = new Set();
  try {
    const arr = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (Array.isArray(arr)) doneSet = new Set(arr);
  } catch (e) {}

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(doneSet))); } catch (e) {}
  }

  function fullLink(p) {
    // Keeps base aligned to current deployment if subpath or root
    const isSub = location.pathname.includes('/konooz-el-ard/');
    return BASE + (isSub ? 'konooz-el-ard/' : '') + p;
  }

  function render() {
    const doneCnt = doneSet.size;
    progText.textContent = `${doneCnt} من 30 منشوراً`;
    progFill.style.width = Math.round((doneCnt / 30) * 100) + '%';

    const list = POSTS.filter((x) => activeCat === 'all' || x.cat === activeCat);
    grid.innerHTML = list.map((p) => {
      const done = doneSet.has(p.d);
      const url = fullLink(p.path);
      const copyBody = `${p.text}\n${url}`;
      return `<article class="sp-card ${done ? 'is-done' : ''}">
        <div class="sp-head">
          <span class="sp-day">اليوم ${p.d}</span>
          <span class="sp-cat">${CAT_LABELS[p.cat]}</span>
          <label class="sp-done-toggle">
            <input type="checkbox" data-day="${p.d}" ${done ? 'checked' : ''} />
            <span>تم النشر</span>
          </label>
        </div>
        <h3>${p.title}</h3>
        <p class="sp-text">${p.text.replace(/\n/g, '<br>')}</p>
        <div class="sp-link-box" dir="ltr">${url}</div>
        <div class="sp-actions">
          <button type="button" class="btn btn-primary btn-sm" data-copy="${p.d}">📋 نسخ المنشور</button>
          <a class="btn btn-outline btn-sm" href="https://wa.me/?text=${encodeURIComponent(copyBody)}" target="_blank" rel="noopener">📤 واتساب</a>
        </div>
      </article>`;
    }).join('');

    grid.querySelectorAll('[data-day]').forEach((cb) => {
      cb.addEventListener('change', () => {
        const d = parseInt(cb.dataset.day, 10);
        if (cb.checked) doneSet.add(d); else doneSet.delete(d);
        save();
        render();
      });
    });

    grid.querySelectorAll('[data-copy]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const p = POSTS.find((x) => x.d === parseInt(btn.dataset.copy, 10));
        if (!p) return;
        const txt = `${p.text}\n${fullLink(p.path)}`;
        try {
          await navigator.clipboard.writeText(txt);
          btn.textContent = '✅ تم النسخ!';
          setTimeout(() => { btn.textContent = '📋 نسخ المنشور'; }, 1600);
        } catch (e) {
          prompt('انسخ المنشور:', txt);
        }
      });
    });
  }

  catBar.querySelectorAll('.story-filter-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      catBar.querySelectorAll('.story-filter-chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      activeCat = chip.dataset.cat;
      render();
    });
  });

  resetBtn.addEventListener('click', () => {
    if (confirm('هل تريد مسح علامات «تم النشر» لبدء شهر جديد؟')) {
      doneSet.clear(); save(); render();
    }
  });

  render();
})();
