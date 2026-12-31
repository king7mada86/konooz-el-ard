(function () {
  const ITEMS = {
    messages: [
      { t: 'ما ضاق أمرٌ ثم استعنتَ بالله فيه إلا أتاك الفرجُ من حيث لا تحتسب.', s: 'اطمئن وتوكّل على الله' },
      { t: 'اللهم اجعل هذا اليوم مليئاً بالخير والرضا والرزق الحلال الطيب.', s: 'دعاء صباحي' },
      { t: 'تأخيرُ بعض الأماني لا يعني رفضَها، بل قد تكونُ تُجهَّز لك في وقتٍ أجمل.', s: 'رسالة أمل' },
      { t: 'جبر الخواطر لا يكلّفك شيئاً، لكنه يترك أثراً طيباً يدوم عمراً.', s: 'كلمة طيبة' },
      { t: 'من رضي بقسمة الله رزقه الله طمأنينةً لا يشتريها مال الدنيا.', s: 'رضا وقناعة' },
      { t: 'كلما أثقلك اليوم تذكّر أن مع العسر يسراً وأن رحمة الله أوسع من كل ضيق.', s: 'بشارة يومية' },
      { t: 'اللهم بارك في بيوتنا وأهلنا وأرزاقنا، واحفظ لنا من نحب.', s: 'دعاء للبيت والأهل' },
      { t: 'الخطوة الصغيرة التي تتكرر كل يوم تصنع فرقاً كبيراً بعد شهور.', s: 'تشجيع عملي' },
      { t: 'لا تنسَ نصيبك من الدعاء الصادق، فربّ دعوة خفيفة بدّلت أقداراً.', s: 'تذكير لطيف' },
      { t: 'السعادة في أبسط التفاصيل: كوب شاي دافئ، قلب هادئ، وبيت عامر بالخير.', s: 'دفء اليوم' }
    ],
    wisdom: [
      { t: 'الرِّفقُ ما كان في شيءٍ إلا زانه، وما نُزع من شيءٍ إلا شانه.', s: 'من هدي النبوة' },
      { t: 'البركة في البكور، وفي القليل الحلال الذي يطمئن له القلب.', s: 'حكمة مجرّبة' },
      { t: 'قيمة الإنسان فيما يُضيفه من نفعٍ وخير للناس، لا فيما يملكه وحده.', s: 'حكمة حياتية' },
      { t: 'استعن على قضاء حوائجك بالصبر والعمل المتقن، ولا تستعجل الثمرة قبل نضجها.', s: 'رأي حكيم' },
      { t: 'الكلمة اللطيفة تفتح أبواباً تعجز عنها أشدّ المعاتبات.', s: 'أدب التعامل' },
      { t: 'احفظ وقتك كما تحفظ مالك؛ فالوقت إذا مضى لا يعود.', s: 'إدارة العمر' },
      { t: 'الجار الطيب والصحبة الصالحة من أكبر أرزاق الدنيا.', s: 'حكمة اجتماعية' },
      { t: 'من أتقن عمله بأمانة كسب ثقة الناس ورضا ربه.', s: 'قيمة الإتقان' },
      { t: 'القناعة كنز لا ينفد، والتوفير في الرخاء سترٌ عند الشدة.', s: 'حكمة البيت' },
      { t: 'العقل الهادئ يرى الحلول في اللحظة التي يرى فيها الغضب العقبات فقط.', s: 'اتزان وحكمة' }
    ],
    proverbs: [
      { t: '«اللي بيته من إزاز ما يحدفش الناس بالطوب»', s: 'معناه: لا تعب غيرك بأمر قد يكون فيك مثله.' },
      { t: '«إيد لوحدها ما تسقفش»', s: 'معناه: التعاون والتكاتف هما سر النجاح في العمل والأسرة.' },
      { t: '«المية تكدب الغطاس»', s: 'معناه: التجربة والعمل الحقيقي هما ما يثبتان صحة الكلام.' },
      { t: '«اللى فات مات»', s: 'معناه: لا تتوقف عند أخطاء الماضي وابدأ صفحة جديدة.' },
      { t: '«أكل العيش يحب الخفية»', s: 'معناه: النشاط والهمة وسرعة الحركة سرّ الرزق والنجاح.' },
      { t: '«يا خبر بفلوس بكرة يبقى ببلاش»', s: 'معناه: لا تتعجّل معرفة كل شيء فالأيام تكشف الحقائق.' },
      { t: '«الجار قبل الدار»', s: 'معناه: حسن الجوار أهم من جمال المكان نفسه.' },
      { t: '«على قد لحافك مد رجليك»', s: 'معناه: عش وتصرّف في حدود إمكانياتك دون إرهاق نفسك.' },
      { t: '«اللي يعمل خير يلاقيه»', s: 'معناه: المعروف لا يضيع أبداً ويعود لصاحبه في وقته.' },
      { t: '«القرد في عين أمه غزال»', s: 'معناه: المحبّ يرى من يحبه دائماً بأجمل صورة.' }
    ]
  };

  const ALL = [
    ...ITEMS.messages.map((x) => ({ ...x, badge: '🤲 رسالة وطمأنينة' })),
    ...ITEMS.wisdom.map((x) => ({ ...x, badge: '🌿 حكمة اليوم' })),
    ...ITEMS.proverbs.map((x) => ({ ...x, badge: '🇪🇬 مثل مصري أصيل' }))
  ];

  const badgeEl = document.getElementById('dqBadge');
  const textEl = document.getElementById('dqText');
  const subEl = document.getElementById('dqSub');
  const copyBtn = document.getElementById('dqCopyBtn');
  const shareBtn = document.getElementById('dqShareBtn');
  const randomBtn = document.getElementById('dqRandomBtn');
  const tabsBar = document.getElementById('quoteTabs');
  const grid = document.getElementById('quotesGrid');

  const today = new Date();
  const seed = today.getFullYear() * 1000 + Math.floor((today - new Date(today.getFullYear(), 0, 0)) / 86400000);
  let featured = ALL[seed % ALL.length];
  let activeTab = 'messages';

  function showFeatured(item) {
    featured = item;
    badgeEl.textContent = item.badge;
    textEl.textContent = item.t;
    subEl.textContent = item.s;
  }

  async function copyText(str, btn) {
    try {
      await navigator.clipboard.writeText(str);
      if (btn) {
        const old = btn.textContent;
        btn.textContent = '✅ تم النسخ!';
        setTimeout(() => { btn.textContent = old; }, 1600);
      }
    } catch (e) {
      prompt('انسخ العبارة:', str);
    }
  }

  function renderGrid() {
    const arr = ITEMS[activeTab] || [];
    grid.innerHTML = arr.map((it, i) => `
      <article class="quote-mini-card">
        <p class="qm-text">${it.t}</p>
        <p class="qm-sub">${it.s}</p>
        <div class="qm-actions">
          <button type="button" class="btn btn-outline btn-sm" data-copy="${i}">📋 نسخ</button>
          <a class="btn btn-primary btn-sm" href="https://wa.me/?text=${encodeURIComponent(it.t + '\n— ' + it.s + '\n(من عطارة كنوز الأرض: ' + location.href + ')')}" target="_blank" rel="noopener">📤 واتساب</a>
        </div>
      </article>
    `).join('');

    grid.querySelectorAll('[data-copy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const it = arr[parseInt(btn.dataset.copy, 10)];
        copyText(`${it.t}\n— ${it.s}`, btn);
      });
    });
  }

  copyBtn.addEventListener('click', () => copyText(`${featured.t}\n— ${featured.s}`, copyBtn));
  shareBtn.addEventListener('click', () => {
    const msg = `${featured.t}\n— ${featured.s}\n\nمن عطارة كنوز الأرض:\n${location.href}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  });
  randomBtn.addEventListener('click', () => {
    const pick = ALL[Math.floor(Math.random() * ALL.length)];
    showFeatured(pick);
  });

  tabsBar.querySelectorAll('.story-filter-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      tabsBar.querySelectorAll('.story-filter-chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      activeTab = chip.dataset.tab;
      renderGrid();
    });
  });

  showFeatured(featured);
  renderGrid();
})();
