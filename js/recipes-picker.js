/* ==========================================================================
   عطارة كنوز الأرض — مولّد «هتطبخ إيه النهارده؟» وفطار وسحور رمضان
   ========================================================================== */
(function () {
  var MEALS = [
    { cat: 'iftar', catLabel: 'فطار رمضان', title: 'فراخ مشوية بالفرن مع أرز بسمتي وملوخية', desc: 'وجبة عائلية مشبعة تجمع طعم التتبيلة الأصيلة مع الأرز المفلفل.', time: '⏱ 60 دقيقة', spice: 'بهارات ويلز فراخ ومشويات', ing: ['أرز بسمتي طويل الحبة (80 ج.م/كجم)', 'توابل ويلز فراخ ومشويات (300 ج.م/كجم)', 'فلفل أسود مطحون برازيلي', 'سمنة الأصيل أو جنة', 'كركم + ثوم وبصل بودر'], tip: 'تبّل الفراخ بساعتين قبل الشوي مع رشة لبن وزيت وبهارات ويلز.' },
    { cat: 'iftar', catLabel: 'فطار رمضان', title: 'مكرونة بشاميل بالسمنة البلدي مع بانيه مقرمش', desc: 'أشهر وجبة عزومات في مصر ورمضان بطعم غني وقرمشة لذيذة.', time: '⏱ 55 دقيقة', spice: 'توابل ويلز بانيه', ing: ['مكرونة فرن (35 ج.م/كجم)', 'سمنة جنة أو الهانم', 'توابل ويلز بانيه (300 ج.م/كجم)', 'فلفل أسود مطحون', 'لبن بودرة + دقيق'], tip: 'اضبط البشاميل بمعلقة سمنة وملح وفلفل أسود مطحون طازج.' },
    { cat: 'iftar', catLabel: 'فطار رمضان', title: 'فاصوليا بيضاء بالصلصة مع أرز بالشعرية', desc: 'أكلة بيتوتية دافئة وموفّرة وغنية بالبروتين النباتي.', time: '⏱ 50 دقيقة', spice: 'كمون مطحون + شطة', ing: ['فاصوليا بيضاء بلدي (70 ج.م/كجم)', 'أرز مصري أبيض (35 ج.م/كجم)', 'مكرونة شعرية (35 ج.م/كجم)', 'كمون مطحون + فلفل أسود', 'سمنة الأصيل + زيت شذا'], tip: 'انقع الفاصوليا من بالليل مع رشة كمون لتقليل الانتفاخ وسرعة النضج.' },
    { cat: 'iftar', catLabel: 'فطار رمضان', title: 'كفتة مشوية مع بطاطس متبّلة وسلطة طحينة', desc: 'مناسبة لفطار سريع ومشبع مع عيش بلدي ساخن ومشروب تمر هندي.', time: '⏱ 40 دقيقة', spice: 'توابل ويلز لحمة ومشويات', ing: ['توابل ويلز لحمة وبطاطس (300 ج.م/كجم)', 'طحينة خام أكيان برطمان', 'كمون مطحون + خل طعام مصري', 'عصير نكتار تمر هندي (120 ج.م/كجم)'], tip: 'خفف الطحينة بماء دافئ وخل وكمون وليمون لقوام كريمي زي المطاعم.' },
    { cat: 'lunch', catLabel: 'غداء مصري', title: 'كشري مصري أصيل مع دقة الكمون والخل', desc: 'أكلة الشعب المصري المحبوبة بتكلفة بسيطة وطعم لا يُقاوم.', time: '⏱ 50 دقيقة', spice: 'كمون بلدي + شطة', ing: ['أرز مصري (35 ج.م/كجم)', 'مكرونة ناعمة + شعرية (35 ج.م/كجم)', 'حمص الشام (60 ج.م/كجم)', 'خل طعام مصري (25 ج.م)', 'كمون مطحون + شطة مطحونة'], tip: 'لا تكشف الدقة بدون كمون محمص وثوم وخل أبيض.' },
    { cat: 'lunch', catLabel: 'غداء مصري', title: 'لوبيا بلدي مع لحمة وأرز أبيض مفلفل', desc: 'طبخة مصرية أصيلة تملأ البيت بريحة زمان الحلوة.', time: '⏱ 60 دقيقة', spice: 'فلفل أسود + حبهان', ing: ['لوبيا بلدي (55 ج.م/كجم)', 'أرز روزيتا أو مصري (35 ج.م/كجم)', 'زيت شذا أو سمنة جنة', 'فلفل أسود مطحون + كمون'], tip: 'أضف حبهان صحيح وورق لورا للشوربة لنكهة صعيدية أصيلة.' },
    { cat: 'lunch', catLabel: 'غداء مصري', title: 'صينية بطاطس بالفراخ وتتبيلة الثوم والبصل البودر', desc: 'أسهل غداء بيتي يناسب كل أيام الأسبوع بمكونات متوفرة دائماً.', time: '⏱ 45 دقيقة', spice: 'ثوم بودر + بصل بودر', ing: ['توابل ويلز بطاطس وفراخ', 'ثوم بودر (250 ج.م/كجم)', 'بصل بودر (250 ج.م/كجم)', 'فلفل أسود مطحون + زيت الطباخ'], tip: 'رشّ توابل ويلز بطاطس في آخر 10 دقائق على الوجه للون ذهبي رائع.' },
    { cat: 'lunch', catLabel: 'غداء مصري', title: 'شوربة عدس أصفر مع عيش محمص بالكمون', desc: 'أفضل وجبة دافئة في الشتاء وسريعة التحضير ومغذية جداً.', time: '⏱ 30 دقيقة', spice: 'كمون + كركم', ing: ['عدس أصفر مجروش (74 ج.م/كجم)', 'كركم طازج (220 ج.م/كجم)', 'كمون مطحون (300 ج.م/كجم)', 'سمنة الأصيل + فلفل أسود'], tip: 'رشة كركم وكمون على الطشّة ترفع طعم العدس وقيمته الغذائية.' },
    { cat: 'suhoor', catLabel: 'سحور رمضان', title: 'فول مدمّس صعيدي بالزيت الحار والكمون والطحينة', desc: 'البطل الأول لسحور رمضان: يشبع لساعات طويلة طول النهار.', time: '⏱ 15 دقيقة تجهيز', spice: 'كمون + شطة', ing: ['فول كامل بلدي تدميس (60 ج.م/كجم)', 'طحينة خام برطمان أو أكياس', 'كمون مطحون طازج', 'زيت شذا + ملح طعام ناعم'], tip: 'اهرس الفول خفيفاً مع كمون وطحينة وقطرات ليمون قبل الأذان بنصف ساعة.' },
    { cat: 'suhoor', catLabel: 'سحور رمضان', title: 'طعمية بيتي مقرمشة بالفول المدشوش والسمسم', desc: 'أنظف وأوفر من الجاهز، وبطعم طازج وريحة تجوع البيت كله.', time: '⏱ 25 دقيقة', spice: 'كزبرة + كمون + سمسم', ing: ['فول مكسور مدشوش (55 ج.م/كجم)', 'سمسم أبيض (250 ج.م/كجم)', 'كمون + كزبرة ناشفة', 'زيت الطباخ للقلي'], tip: 'قلّب قرص الطعمية في السمسم قبل القلي مباشرة لقرمشة رهيبة.' },
    { cat: 'suhoor', catLabel: 'سحور رمضان', title: 'عسل ومربى وجبنة قريش مع كوب سوبيا أو زبادي', desc: 'سحور خفيف وهادئ على المعدة يمنحك طاقة متوازنة بدون عطش.', time: '⏱ 10 دقائق', spice: 'بدون بهارات ثقيلة', ing: ['مربى فراولة أو تين برطمان', 'عصير نكتار سوبيا (120 ج.م/كجم)', 'عسل سدر طبيعي', 'شاي العروسة وسط'], tip: 'قلّل الملح والمخللات في السحور لتقليل الإحساس بالعطش نهاراً.' },
    { cat: 'budget', catLabel: 'أكلات اقتصادية', title: 'بصارة بلدي مقرمشة بالبصل والنعناع', desc: 'أكلة مصرية تراثية غنية ومغذية جداً بتكلفة اقتصادية.', time: '⏱ 35 دقيقة', spice: 'كمون + نعناع', ing: ['فول مكسور مدشوش (55 ج.م/كجم)', 'كمون مطحون + فلفل أسود', 'زيت الطباخ للبصل المقرمش', 'ملح طعام ناعم (2.5 ج.م/كيس)'], tip: 'رش بصل محمّر مقرمش على الوجه قبل التقديم مباشرة.' },
    { cat: 'budget', catLabel: 'أكلات اقتصادية', title: 'مكرونة محمّرة أو لسان عصفور بالصلصة والخضار', desc: 'وجبة إنقاذ سريعة في 20 دقيقة ومحبوبة من الأطفال جداً.', time: '⏱ 20 دقيقة', spice: 'فلفل أسود + كمون', ing: ['مكرونة شعرية أو لسان عصفور (35 ج.م/كجم)', 'زيت شذا (90 ج.م)', 'كمون + ثوم وبصل بودر', 'خل مصري خفيف'], tip: 'حمّر المكرونة حتى اللون الذهبي ثم أضف الماء الساخن وملعقة صلصة.' },
    { cat: 'budget', catLabel: 'أكلات اقتصادية', title: 'أرز بعدس أصفر (كشري إسكندراني) مع سلطة', desc: 'بروتين نباتي متكامل وسهل الهضم وسريع في حلة واحدة.', time: '⏱ 30 دقيقة', spice: 'كمون + كركم', ing: ['أرز مصري أبيض (35 ج.م/كجم)', 'عدس أصفر (74 ج.م/كجم)', 'كمون + كركم', 'خل مصري للسلطة'], tip: 'اخلط كوبين أرز لكل كوب عدس لقوام مفلفل وممتاز.' },
    { cat: 'budget', catLabel: 'أكلات اقتصادية', title: 'تورتة بيتي أو كيكة شيكولاتة سريعة للعائلة', desc: 'أوفر من المحلات وتفرح الأولاد في الويك إند أو بعد الفطار.', time: '⏱ 45 دقيقة', spice: 'كاكاو خام + فارمسيلا', ing: ['كاكاو خام (250 ج.م/كجم)', 'فارمسيلا تزيين (220 ج.م/كجم)', 'لبن بودرة (400 ج.م/كجم)', 'سكر ناعم + سمنة + مستلزمات تورتة'], tip: 'استخدم كاكاو خام أصلي مع رشة قهوة لإبراز طعم الشيكولاتة.' }
  ];

  var currentCat = 'all';
  var currentMeal = MEALS[0];

  var pillEl = document.getElementById('mealCatPill');
  var titleEl = document.getElementById('mealTitle');
  var descEl = document.getElementById('mealDesc');
  var timeEl = document.getElementById('mealTime');
  var spiceEl = document.getElementById('mealSpice');
  var ingEl = document.getElementById('mealIngredients');
  var tipEl = document.getElementById('mealTip');
  var pickBtn = document.getElementById('pickAnotherMealBtn');
  var waBtn = document.getElementById('orderMealWaBtn');
  var shareBtn = document.getElementById('shareMealBtn');
  var gridEl = document.getElementById('mealsMiniGrid');

  function filtered() {
    return currentCat === 'all' ? MEALS : MEALS.filter(function (m) { return m.cat === currentCat; });
  }

  function showMeal(m) {
    currentMeal = m;
    pillEl.textContent = m.catLabel;
    titleEl.textContent = m.title;
    descEl.textContent = m.desc;
    timeEl.textContent = m.time;
    spiceEl.textContent = '🌿 ' + m.spice;
    ingEl.innerHTML = m.ing.map(function (x) { return '<li>' + x + '</li>'; }).join('');
    tipEl.innerHTML = '<strong>💡 سر الطعم:</strong> ' + m.tip;
    var waMsg = 'مرحباً عطارة كنوز الأرض، أريد طلب مكونات وجبة (' + m.title + '):\n' + m.ing.map(function (x) { return '• ' + x; }).join('\n');
    waBtn.href = 'https://wa.me/201115988939?text=' + encodeURIComponent(waMsg);
  }

  function pickRandom() {
    var list = filtered();
    if (!list.length) return;
    var next = list[Math.floor(Math.random() * list.length)];
    if (list.length > 1 && next.title === currentMeal.title) {
      next = list[(list.indexOf(next) + 1) % list.length];
    }
    showMeal(next);
  }

  function renderGrid() {
    var list = filtered();
    gridEl.innerHTML = list.map(function (m, i) {
      return (
        '<button type="button" class="meal-mini-card" data-meal-idx="' + MEALS.indexOf(m) + '">' +
          '<span class="story-cat-pill">' + m.catLabel + '</span>' +
          '<strong>' + m.title + '</strong>' +
          '<small>' + m.time + '</small>' +
        '</button>'
      );
    }).join('');
  }

  document.getElementById('mealFilters').addEventListener('click', function (e) {
    var b = e.target.closest('[data-meal-cat]');
    if (!b) return;
    currentCat = b.getAttribute('data-meal-cat');
    document.querySelectorAll('#mealFilters [data-meal-cat]').forEach(function (x) { x.classList.toggle('active', x === b); });
    renderGrid();
    pickRandom();
  });

  gridEl.addEventListener('click', function (e) {
    var card = e.target.closest('[data-meal-idx]');
    if (!card) return;
    showMeal(MEALS[Number(card.getAttribute('data-meal-idx'))]);
    document.getElementById('mealPickerCard').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  pickBtn.addEventListener('click', pickRandom);

  shareBtn.addEventListener('click', function () {
    var text = '🍲 فكرة أكلة النهارده من عطارة كنوز الأرض:\n' + currentMeal.title + '\n' + currentMeal.desc + '\n' + window.location.href;
    if (navigator.share) {
      navigator.share({ title: currentMeal.title, text: text, url: window.location.href }).catch(function () {});
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text);
      var orig = shareBtn.textContent;
      shareBtn.textContent = '✓ تم النسخ للمشاركة';
      setTimeout(function () { shareBtn.textContent = orig; }, 2200);
    }
  });

  renderGrid();
  pickRandom();
})();
