(function () {
  const BEST_KEY = 'konooz_quiz_best_v1';

  const DAILY_RIDDLES = [
    { q: 'ما هو الشيء الذي كلما أخذت منه كَبُر، وكلما أضفت إليه صَغُر؟', a: 'الحُفرة! كلما أخذت منها تراباً اتّسعت وكبرت.' },
    { q: 'له أسنان كثيرة ولا يعضّ أبداً.. فما هو؟', a: 'المشط!' },
    { q: 'ما هو الشيء الذي يكتب ولا يقرأ؟', a: 'القلم!' },
    { q: 'شهر إذا حذفت أول حرف منه صار فاكهة.. فما هو؟', a: 'رمضان → مضان؟ بل: شهر تموز (تمور) أو «رجب ← جب» — والأشهر في الفوازير: «شعبان» أو «بلح» لا، الصحيح الأشهر: «صفر ← فر» و«مارس ← ارس»، والأدق: كلمة «رُمّان» لو عكست.. والأجمل فزورة: ما الشيء الذي يجري ولا يمشي؟ الماء!' },
    { q: 'ما هو الشيء الذي ترى فيه كل شيء وليس له عيون؟', a: 'المرآة!' },
    { q: 'أنا ابن الماء، وإن تُركتُ في الماء أذوب وأموت.. فمن أنا؟', a: 'الثلج (أو الملح)!' },
    { q: 'ما هو الشيء الذي يسير أمامك دائماً ولا يمكنك رؤيته؟', a: 'المستقبل!' },
    { q: 'ما هي الكلمة التي ينطقها الجميع بنفس الطريقة خطأ؟', a: 'كلمة «خطأ» نفسها!' },
    { q: 'بيت بلا أبواب ولا نوافذ، فإذا دخلتَه أكلتَه.. ما هو؟', a: 'البطيخة أو البيضة!' },
    { q: 'له أوراق وليس بنبات، وله جلد وليس بحيوان.. ما هو؟', a: 'الكتاب!' }
  ];
  // Clean daily riddle #4 to be crisp and 100% classic
  DAILY_RIDDLES[3] = { q: 'ما هو الشيء الذي يمشي ويقف وليس له أرجل؟', a: 'الساعة!' };

  const CAT_NAMES = {
    ramadan: '🌙 فوازير رمضان',
    islamic: '🕌 معلومات دينية',
    egypt: '🇪🇬 مصر وثقافة عامة',
    spices: '🌿 توابل ومطبخ'
  };

  const QUESTIONS = [
    // فوازير رمضان (10)
    { cat: 'ramadan', q: 'ما هو الشيء الذي ينبض بلا قلب؟', o: ['الساعة', 'النهر', 'المصباح', 'الجرس'], a: 0, e: 'الساعة تنبض بدقاتها ولا تملك قلباً.' },
    { cat: 'ramadan', q: 'ما هو الشيء الذي تشتريه لتأكل منه ولا تأكله أبداً؟', o: ['الخبز', 'الصحن (الطبق)', 'الفول', 'التمر'], a: 1, e: 'الصحن نضع فيه الطعام ولا يُؤكل.' },
    { cat: 'ramadan', q: 'شيء أخضر في الأرض، أسود في السوق، أحمر في البيت.. ما هو؟', o: ['الفلفل', 'النعناع', 'الشاي', 'الكركديه'], a: 2, e: 'أوراق الشاي خضراء عند قطفها، سوداء عند بيعها، وحمراء بعد غليها!' },
    { cat: 'ramadan', q: 'ما هو الشيء الذي يصعد إلى الأعلى دائماً ولا ينزل أبداً؟', o: ['الدخان', 'الطائرة', 'العمر', 'المطر'], a: 2, e: 'العمر يزداد ولا يعود للوراء أبداً.' },
    { cat: 'ramadan', q: 'في أي شهر هجري تُفترض صيامه وهو تاسع شهور السنة؟', o: ['شعبان', 'رمضان', 'شوال', 'رجب'], a: 1, e: 'شهر رمضان هو الشهر التاسع في التقويم الهجري.' },
    { cat: 'ramadan', q: 'أين يقع البحر الذي لا يوجد به ماء ولا سمك؟', o: ['في الصحراء', 'على الخريطة', 'تحت الأرض', 'في السماء'], a: 1, e: 'البحر المرسوم على الخريطة بلا ماء!' },
    { cat: 'ramadan', q: 'ما هو الشيء الذي يدور حول الغرفة دون أن يتحرك من مكانه؟', o: ['المروحة', 'السجادة', 'الجدار', 'المصباح'], a: 2, e: 'الجدار يحيط بالغرفة كلها وهو ثابت في مكانه.' },
    { cat: 'ramadan', q: 'ما هو الشيء الذي إذا لمسته صرخ؟', o: ['الباب', 'الجرس', 'الماء', 'النافذة'], a: 1, e: 'الجرس يصدر صوتاً فور الضغط عليه.' },
    { cat: 'ramadan', q: 'ما هو الشيء الذي يلبس مائة ثوب ولا يشعر بالبرد؟', o: ['البصل أو الكرنب', 'القمر', 'الجبل', 'السحابة'], a: 0, e: 'رأس الكرنب أو البصل مكون من طبقات كثيرة.' },
    { cat: 'ramadan', q: 'من أي بلد عربي انطلقت أول عادة لفانوس رمضان؟', o: ['المغرب', 'مصر', 'العراق', 'الشام'], a: 1, e: 'انتشرت عادة فانوس رمضان من مصر في العصر الفاطمي.' },

    // معلومات دينية (10)
    { cat: 'islamic', q: 'ما هي السورة التي تُسمّى «قلب القرآن»؟', o: ['سورة الملك', 'سورة يس', 'سورة الكهف', 'سورة الواقعة'], a: 1, e: 'سورة يس اشتهرت بوصفها قلب القرآن الكريم.' },
    { cat: 'islamic', q: 'كم عدد سور القرآن الكريم؟', o: ['110 سور', '112 سورة', '114 سورة', '120 سورة'], a: 2, e: 'يضم القرآن الكريم 114 سورة موزّعة على 30 جزءاً.' },
    { cat: 'islamic', q: 'ما هي السورة الوحيدة التي لا تبدأ بالبسملة؟', o: ['سورة الأنفال', 'سورة التوبة', 'سورة الفيل', 'سورة الفتح'], a: 1, e: 'سورة التوبة هي السورة الوحيدة التي لا تبدأ ببسم الله الرحمن الرحيم.' },
    { cat: 'islamic', q: 'كم عدد أجزاء القرآن الكريم؟', o: ['28 جزءاً', '29 جزءاً', '30 جزءاً', '31 جزءاً'], a: 2, e: 'المصحف الشريف مقسم إلى 30 جزءاً و60 حزباً.' },
    { cat: 'islamic', q: 'في أي سورة تكررت البسملة مرتين؟', o: ['سورة النمل', 'سورة يوسف', 'سورة البقرة', 'سورة مريم'], a: 0, e: 'ذُكرت البسملة في بداية سورة النمل وفي رسالة سليمان عليه السلام لبلقيس.' },
    { cat: 'islamic', q: 'ما هي أطول سورة في القرآن الكريم؟', o: ['آل عمران', 'النساء', 'البقرة', 'الأنعام'], a: 2, e: 'سورة البقرة أطول سور القرآن بـ 286 آية.' },
    { cat: 'islamic', q: 'كم عدد الصلوات المفروضة في اليوم والليلة؟', o: ['3 صلوات', '4 صلوات', '5 صلوات', '6 صلوات'], a: 2, e: 'الصلوات المفروضة خمس: الفجر والظهر والعصر والمغرب والعشاء.' },
    { cat: 'islamic', q: 'ما هي الليلة التي وصفها القرآن بأنها «خيرٌ من ألف شهر»؟', o: ['ليلة الإسراء', 'ليلة القدر', 'ليلة النصف من شعبان', 'ليلة عرفة'], a: 1, e: 'ليلة القدر في العشر الأواخر من رمضان خير من ألف شهر.' },
    { cat: 'islamic', q: 'ما هي السورة التي يُستحب قراءتها كل يوم جمعة؟', o: ['سورة الضحى', 'سورة الكهف', 'سورة القمر', 'سورة النجم'], a: 1, e: 'يُستحب قراءة سورة الكهف يوم الجمعة.' },
    { cat: 'islamic', q: 'ما هو نصاب زكاة المال بالذهب عيار 21 تقريباً؟', o: ['40 جراماً', '60 جراماً', '85 جراماً', '120 جراماً'], a: 2, e: 'نصاب الزكاة يعادل قيمة 85 جراماً من الذهب عيار 21.' },

    // مصر وثقافة عامة (10)
    { cat: 'egypt', q: 'في أي محافظة يقع معبد إدفو الشهير (معبد حورس)؟', o: ['الأقصر', 'قنا', 'أسوان', 'سوهاج'], a: 2, e: 'يقع معبد إدفو في مدينة إدفو بمحافظة أسوان، وهو من أكمل المعابد المصرية القديمة حفظاً.' },
    { cat: 'egypt', q: 'ما هو أطول نهر في العالم؟', o: ['الأمازون', 'النيل', 'المسيسيبي', 'اليانغتسي'], a: 1, e: 'نهر النيل يُعد أطول أنهار العالم ويمر عبر مصر من الجنوب للشمال.' },
    { cat: 'egypt', q: 'بأي مدينة مصرية يبدأ خط السد العالي لتوليد الكهرباء؟', o: ['المنيا', 'أسيوط', 'أسوان', 'دمياط'], a: 2, e: 'يقع السد العالي في جنوب مصر بمدينة أسوان.' },
    { cat: 'egypt', q: 'كم عدد محافظات جمهورية مصر العربية؟', o: ['24 محافظة', '26 محافظة', '27 محافظة', '29 محافظة'], a: 2, e: 'تنقسم مصر إدارياً إلى 27 محافظة.' },
    { cat: 'egypt', q: 'ما هي عاصمة مصر التاريخية التي أسسها جوهر الصقلي؟', o: ['الإسكندرية', 'القاهرة', 'الفيوم', 'طنطا'], a: 1, e: 'أُسّست مدينة القاهرة سنة 969م في العصر الفاطمي.' },
    { cat: 'egypt', q: 'أين تقع واحة سيوة المشهورة بالتمور والزيتون؟', o: ['محافظة مطروح', 'شمال سيناء', 'البحر الأحمر', 'الإسماعيلية'], a: 0, e: 'تقع واحة سيوة في الصحراء الغربية تابعة لمحافظة مطروح.' },
    { cat: 'egypt', q: 'ما هي أكبر قارة في العالم من حيث المساحة؟', o: ['أفريقيا', 'أوروبا', 'آسيا', 'أمريكا الشمالية'], a: 2, e: 'قارة آسيا هي أكبر قارات العالم مساحةً وسكاناً.' },
    { cat: 'egypt', q: 'كم عدد أيام السنة الكبيسة؟', o: ['364 يوماً', '365 يوماً', '366 يوماً', '367 يوماً'], a: 2, e: 'تأتي السنة الكبيسة كل 4 سنوات ويكون شهر فبراير فيها 29 يوماً.' },
    { cat: 'egypt', q: 'ما هو الكوكب الأقرب إلى الشمس؟', o: ['الزهرة', 'عطارد', 'المريخ', 'الأرض'], a: 1, e: 'عطارد هو أقرب كواكب المجموعة الشمسية إلى الشمس.' },
    { cat: 'egypt', q: 'كم دقيقة في اليوم الكامل (24 ساعة)؟', o: ['1200 دقيقة', '1440 دقيقة', '1600 دقيقة', '1800 دقيقة'], a: 1, e: '24 × 60 = 1440 دقيقة يومياً.' },

    // توابل ومطبخ (10)
    { cat: 'spices', q: 'ما هو أغلى توابل العالم ويُستخرج من مياسم زهرة؟', o: ['الحبهان', 'الزعفران', 'القرنفل', 'الكركم'], a: 1, e: 'الزعفران يُقطف يدوياً من أزهار رقيقة جداً لذلك يُسمّى الذهب الأحمر.' },
    { cat: 'spices', q: 'بأي مدينة مصرية يشتهر الكركديه الأحمر الفاخر؟', o: ['الإسكندرية', 'أسوان', 'بورسعيد', 'الشرقية'], a: 1, e: 'كركديه أسوان هو الأشهر في مصر لجودته ولونه القرمزي وطعمه المركز.' },
    { cat: 'spices', q: 'أي بهار يعطي اللون الأصفر الذهبي للأرز والشوربة؟', o: ['الكمون', 'الكركم', 'السماق', 'الينسون'], a: 1, e: 'الكركم غني بمادة الكركمين ذات اللون الذهبي والفوائد المعروفة.' },
    { cat: 'spices', q: 'ما هو التابل الأساسي في دقة الكشري والفول المصري؟', o: ['القرفة', 'الكمون', 'الحبهان', 'المستكة'], a: 1, e: 'الكمون أساسي في الفول والكشري ويساعد على الهضم.' },
    { cat: 'spices', q: 'مِمَّ تُصنع الطحينة الخام الأصلية؟', o: ['الفول السوداني', 'بذور السمسم', 'الحمص', 'اللوز'], a: 1, e: 'الطحينة الخام تُحضّر بطحن السمسم المحمّص حتى يصبح سائلاً ناعماً.' },
    { cat: 'spices', q: 'ما هو المشروب الرمضاني الأبيض المصنوع من جوز الهند والحليب والفانيليا؟', o: ['تمر هندي', 'قمر الدين', 'السوبيا', 'الخروب'], a: 2, e: 'السوبيا من أشهر المشروبات الرمضانية الباردة في مصر.' },
    { cat: 'spices', q: 'أي عشبة تُشتهر بتهدئة الأعصاب والمساعدة على النوم الهادئ؟', o: ['البابونج (الكموميل)', 'الفلفل الأسود', 'الشطة', 'الزنجبيل'], a: 0, e: 'شاي البابونج الدافئ معروف بخصائصه المهدّئة قبل النوم.' },
    { cat: 'spices', q: 'من أي شجرة تُستخرج القرفة؟', o: ['أوراق الشجر', 'لحاء الشجر الداخلي', 'جذور النبات', 'الثمرة'], a: 1, e: 'أعواد القرفة هي اللحاء الداخلي المجفّف لشجرة القرفة.' },
    { cat: 'spices', q: 'ما هي البذرة التي تُسمّى «الحبة السوداء»؟', o: ['السمسم', 'حبة البركة', 'الخردل', 'الفلفل'], a: 1, e: 'حبة البركة هي الحبة السوداء المعروفة بفوائدها وزيتها الطبيعي.' },
    { cat: 'spices', q: 'لماذا يُنصح بشراء التوابل سليمة وطحنها عند الاستخدام؟', o: ['لتوفير الوزن', 'للحفاظ على الزيوت الطيارة والنكهة', 'لتغيير لونها', 'لتقليل السعر'], a: 1, e: 'الطحن الطازج يحفظ الرائحة والزيوت العطرية القيمة للتوابل.' }
  ];

  // Daily riddle deterministic by date
  const today = new Date();
  const daySeed = today.getFullYear() * 1000 + Math.floor((today - new Date(today.getFullYear(), 0, 0)) / 86400000);
  const dailyRiddle = DAILY_RIDDLES[daySeed % DAILY_RIDDLES.length];
  const dailyQEl = document.getElementById('dailyRiddleQ');
  const dailyAEl = document.getElementById('dailyRiddleAnswer');
  const revealBtn = document.getElementById('revealRiddleBtn');
  const shareRiddleBtn = document.getElementById('shareRiddleBtn');
  dailyQEl.textContent = dailyRiddle.q;
  revealBtn.addEventListener('click', () => {
    const shown = !dailyAEl.hidden;
    dailyAEl.textContent = 'الإجابة: ' + dailyRiddle.a;
    dailyAEl.hidden = shown;
    revealBtn.textContent = shown ? '💡 اعرف الإجابة' : 'إخفاء الإجابة';
  });
  shareRiddleBtn.addEventListener('click', () => {
    const txt = `🧠 فزورة اليوم من عطارة كنوز الأرض:\n«${dailyRiddle.q}»\nهل تعرف الإجابة؟ شوف الحل وجرّب باقي الفوازير:\n${location.href}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, '_blank', 'noopener');
  });

  // Quiz state
  const scoreEl = document.getElementById('quizScore');
  const streakEl = document.getElementById('quizStreak');
  const bestEl = document.getElementById('quizBest');
  const progEl = document.getElementById('quizProgressText');
  const catBar = document.getElementById('quizCategoryBar');
  const quizCard = document.getElementById('quizCard');
  const catLabel = document.getElementById('quizCatLabel');
  const stepLabel = document.getElementById('quizStepLabel');
  const qEl = document.getElementById('quizQuestion');
  const optsEl = document.getElementById('quizOptions');
  const fbEl = document.getElementById('quizFeedback');
  const nextBtn = document.getElementById('quizNextBtn');
  const restartBtn = document.getElementById('quizRestartBtn');
  const resultCard = document.getElementById('quizResultCard');
  const trophyEl = document.getElementById('quizTrophy');
  const resTitleEl = document.getElementById('quizResultTitle');
  const resSumEl = document.getElementById('quizResultSummary');
  const playAgainBtn = document.getElementById('quizPlayAgainBtn');
  const shareScoreBtn = document.getElementById('quizShareScoreBtn');

  let selectedCat = 'all';
  let deck = [];
  let idx = 0;
  let score = 0;
  let streak = 0;
  let answered = false;
  let best = parseInt(localStorage.getItem(BEST_KEY) || '0', 10) || 0;
  bestEl.textContent = best;

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function startRound() {
    const pool = selectedCat === 'all' ? QUESTIONS : QUESTIONS.filter((x) => x.cat === selectedCat);
    deck = shuffle(pool).slice(0, 10);
    idx = 0;
    score = 0;
    streak = 0;
    answered = false;
    scoreEl.textContent = '0';
    streakEl.textContent = '0';
    resultCard.hidden = true;
    quizCard.hidden = false;
    renderQuestion();
  }

  function renderQuestion() {
    const item = deck[idx];
    answered = false;
    fbEl.hidden = true;
    nextBtn.hidden = true;
    catLabel.textContent = CAT_NAMES[item.cat] || '';
    stepLabel.textContent = `سؤال ${idx + 1} من ${deck.length}`;
    progEl.textContent = `${idx} / ${deck.length}`;
    qEl.textContent = item.q;
    optsEl.innerHTML = item.o.map((opt, i) =>
      `<button type="button" class="quiz-opt-btn" data-idx="${i}">${opt}</button>`
    ).join('');
    optsEl.querySelectorAll('.quiz-opt-btn').forEach((btn) => {
      btn.addEventListener('click', () => handleAnswer(parseInt(btn.dataset.idx, 10), btn));
    });
  }

  function handleAnswer(choice, btn) {
    if (answered) return;
    answered = true;
    const item = deck[idx];
    const buttons = optsEl.querySelectorAll('.quiz-opt-btn');
    buttons.forEach((b) => (b.disabled = true));
    buttons[item.a].classList.add('is-correct');

    if (choice === item.a) {
      score += 10;
      streak += 1;
      btn.classList.add('is-correct');
      fbEl.className = 'quiz-feedback ok';
      fbEl.innerHTML = `✅ <strong>إجابة صحيحة! (+10 نقاط)</strong><br>${item.e}`;
    } else {
      streak = 0;
      btn.classList.add('is-wrong');
      fbEl.className = 'quiz-feedback wrong';
      fbEl.innerHTML = `❌ <strong>الإجابة الصحيحة: ${item.o[item.a]}</strong><br>${item.e}`;
    }
    scoreEl.textContent = score;
    streakEl.textContent = streak;
    progEl.textContent = `${idx + 1} / ${deck.length}`;
    if (score > best) {
      best = score;
      localStorage.setItem(BEST_KEY, String(best));
      bestEl.textContent = best;
    }
    fbEl.hidden = false;
    nextBtn.hidden = false;
    nextBtn.textContent = idx + 1 >= deck.length ? 'عرض النتيجة النهائية 🏆' : 'السؤال التالي ←';
  }

  function finishRound() {
    quizCard.hidden = true;
    resultCard.hidden = false;
    const maxScore = deck.length * 10;
    const pct = Math.round((score / maxScore) * 100);
    if (pct >= 80) { trophyEl.textContent = '🏆'; resTitleEl.textContent = 'ممتاز ما شاء الله!'; }
    else if (pct >= 50) { trophyEl.textContent = '🌟'; resTitleEl.textContent = 'نتيجة جميلة جداً!'; }
    else { trophyEl.textContent = '💡'; resTitleEl.textContent = 'جولة ممتعة — جرّب مرة أخرى!'; }
    resSumEl.textContent = `حصلت على ${score} من ${maxScore} نقطة (${pct}%). أعلى نتيجة لك حتى الآن: ${best} نقطة.`;
  }

  catBar.querySelectorAll('.story-filter-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      catBar.querySelectorAll('.story-filter-chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      selectedCat = chip.dataset.cat;
      startRound();
    });
  });

  nextBtn.addEventListener('click', () => {
    if (idx + 1 >= deck.length) finishRound();
    else { idx += 1; renderQuestion(); }
  });
  restartBtn.addEventListener('click', startRound);
  playAgainBtn.addEventListener('click', startRound);
  shareScoreBtn.addEventListener('click', () => {
    const maxScore = deck.length * 10;
    const txt = `🏆 حصلت على ${score} من ${maxScore} في مسابقة وفوازير عطارة كنوز الأرض! تقدر تكسر رقمي؟\n${location.href}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, '_blank', 'noopener');
  });

  startRound();
})();
