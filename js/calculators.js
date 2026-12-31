(function () {
  // 1. Kitchen Converter (grams per 1 metric cup 240ml)
  const INGREDIENTS = [
    { id: 'flour', name: 'دقيق أبيض', cupG: 120 },
    { id: 'sugar', name: 'سكر أبيض ناعم', cupG: 200 },
    { id: 'powder_sugar', name: 'سكر بودرة', cupG: 120 },
    { id: 'rice', name: 'أرز مصري جاف', cupG: 185 },
    { id: 'oil', name: 'زيت طعام', cupG: 215 },
    { id: 'ghee', name: 'سمنة / زبدة ذائبة', cupG: 210 },
    { id: 'milk', name: 'حليب / ماء', cupG: 240 },
    { id: 'honey', name: 'عسل نحل خام', cupG: 340 },
    { id: 'cocoa', name: 'كاكاو خام', cupG: 85 },
    { id: 'starch', name: 'نشا ذرة', cupG: 128 },
    { id: 'sesame', name: 'سمسم', cupG: 144 },
    { id: 'oats', name: 'شوفان', cupG: 90 },
    { id: 'salt', name: 'ملح طعام', cupG: 270 },
    { id: 'spice', name: 'بهارات / كمون مطحون', cupG: 110 }
  ];

  const kcItem = document.getElementById('kcItem');
  const kcAmount = document.getElementById('kcAmount');
  const kcUnit = document.getElementById('kcUnit');
  const kcResult = document.getElementById('kcResult');
  const kcBreakdown = document.getElementById('kcBreakdown');

  kcItem.innerHTML = INGREDIENTS.map((x) => `<option value="${x.id}">${x.name}</option>`).join('');

  function fmt(n) {
    if (n >= 100) return Math.round(n).toLocaleString('en-US');
    return (Math.round(n * 10) / 10).toLocaleString('en-US');
  }

  function updateKitchen() {
    const ing = INGREDIENTS.find((x) => x.id === kcItem.value) || INGREDIENTS[0];
    const amt = Math.max(0, parseFloat(kcAmount.value) || 0);
    const unit = kcUnit.value;
    let grams = 0;
    if (unit === 'cup') grams = amt * ing.cupG;
    else if (unit === 'tbsp') grams = amt * (ing.cupG / 16);
    else if (unit === 'tsp') grams = amt * (ing.cupG / 48);
    else if (unit === 'kg') grams = amt * 1000;
    else grams = amt;

    const cups = grams / ing.cupG;
    const tbsp = cups * 16;
    const tsp = cups * 48;
    const kg = grams / 1000;

    kcResult.innerHTML = `<strong>${fmt(grams)} جرام</strong><span>تقريباً من ${ing.name}</span>`;
    kcBreakdown.innerHTML = `
      <div><span>بالكوب المعياري</span><strong>${fmt(cups)} كوب</strong></div>
      <div><span>بالمعلقة الكبيرة</span><strong>${fmt(tbsp)} ملعقة</strong></div>
      <div><span>بالمعلقة الصغيرة</span><strong>${fmt(tsp)} ملعقة</strong></div>
      <div><span>بالكيلو جرام</span><strong>${(kg).toFixed(3)} كجم</strong></div>
    `;
  }
  [kcItem, kcAmount, kcUnit].forEach((el) => el.addEventListener('input', updateKitchen));
  updateKitchen();

  // 2. BMI & Calories Calculator
  const bmiGender = document.getElementById('bmiGender');
  const bmiAge = document.getElementById('bmiAge');
  const bmiHeight = document.getElementById('bmiHeight');
  const bmiWeight = document.getElementById('bmiWeight');
  const bmiActivity = document.getElementById('bmiActivity');
  const bmiResult = document.getElementById('bmiResult');

  function updateBMI() {
    const g = bmiGender.value;
    const age = Math.max(12, Math.min(100, parseFloat(bmiAge.value) || 30));
    const hCm = Math.max(100, Math.min(230, parseFloat(bmiHeight.value) || 170));
    const wKg = Math.max(25, Math.min(250, parseFloat(bmiWeight.value) || 70));
    const act = parseFloat(bmiActivity.value) || 1.375;

    const hM = hCm / 100;
    const bmi = wKg / (hM * hM);
    const idealMin = Math.round(18.5 * hM * hM);
    const idealMax = Math.round(24.9 * hM * hM);
    const bmr = g === 'm' ? (10 * wKg + 6.25 * hCm - 5 * age + 5) : (10 * wKg + 6.25 * hCm - 5 * age - 161);
    const tdee = Math.round(bmr * act);

    let status = 'وزن مثالي وصحي', color = '#0E3D28', herb = 'حافظ على نشاطك وتناول مشروبات طبيعية مثل الكركديه الأسواني أو البابونج والنعناع والزنجبيل.';
    if (bmi < 18.5) {
      status = 'نحافة (أقل من المعدل المثالي)';
      color = '#1E546E';
      herb = 'احرص على وجبات متوازنة ومفيدة مثل عسل السدر الخام، المكسرات، التمر السيوي، والسمسم المحمص.';
    } else if (bmi >= 25 && bmi < 30) {
      status = 'زيادة بسيطة في الوزن';
      color = '#9E5E24';
      herb = 'قلّل السكريات المضافة، وجرّب مشروبات دافئة غير محلاة مثل الزنجبيل والقرفة والكمون والينسون.';
    } else if (bmi >= 30) {
      status = 'سمنة (يُنصح بمتابعة طبيب وتنظيم الغذاء)';
      color = '#A63A2E';
      herb = 'ابدأ بخطوات بسيطة في المشي وتقليل المقليات، مع استبدال المشروبات الغازية بالأعشاب الطبيعية مثل القرفة والزنجبيل.';
    }

    bmiResult.innerHTML = `
      <div class="bmi-metrics">
        <div><span>مؤشر كتلة الجسم (BMI)</span><strong style="color:${color};">${bmi.toFixed(1)}</strong><small style="color:${color};">${status}</small></div>
        <div><span>الوزن المثالي لطولك</span><strong>${idealMin} – ${idealMax} كجم</strong><small>حسب المعادلة القياسية</small></div>
        <div><span>سعرات الثبات اليومية</span><strong>${tdee.toLocaleString('en-US')} سعرة</strong><small>لإنقاص تدريجي: ~${Math.max(1200, tdee - 400).toLocaleString('en-US')} سعرة</small></div>
      </div>
      <div class="bmi-herb-tip">🌿 <strong>نصيحة من كنوز الأرض:</strong> ${herb} <a href="index.html#shop">تصفّح الأعشاب والعسل ←</a></div>
    `;
  }
  [bmiGender, bmiAge, bmiHeight, bmiWeight, bmiActivity].forEach((el) => el.addEventListener('input', updateBMI));
  updateBMI();

  // 3. Household Budget Calculator
  const bgIncome = document.getElementById('bgIncome');
  const bgFamily = document.getElementById('bgFamily');
  const bgMode = document.getElementById('bgMode');
  const bgPerPerson = document.getElementById('bgPerPerson');
  const budgetBars = document.getElementById('budgetBars');

  const PLANS = {
    balanced: [
      { label: '🛒 البقالة والتموين والطعام', pct: 40, color: '#0E3D28' },
      { label: '⚡ فواتير وخدمات ومواصلات', pct: 25, color: '#1E546E' },
      { label: '💰 ادخار وطوارئ', pct: 20, color: '#C6932E' },
      { label: '☕ مصاريف شخصية وعلاج وترفيه', pct: 15, color: '#7A4B2A' }
    ],
    saving: [
      { label: '🛒 البقالة والتموين والطعام', pct: 35, color: '#0E3D28' },
      { label: '⚡ فواتير وخدمات ومواصلات', pct: 25, color: '#1E546E' },
      { label: '💰 ادخار وطوارئ', pct: 30, color: '#C6932E' },
      { label: '☕ مصاريف شخصية وعلاج وترفيه', pct: 10, color: '#7A4B2A' }
    ],
    family: [
      { label: '🛒 البقالة والتموين والطعام', pct: 50, color: '#0E3D28' },
      { label: '⚡ فواتير وخدمات ومواصلات', pct: 25, color: '#1E546E' },
      { label: '💰 ادخار وطوارئ', pct: 15, color: '#C6932E' },
      { label: '☕ مصاريف شخصية وعلاج وترفيه', pct: 10, color: '#7A4B2A' }
    ]
  };

  function updateBudget() {
    const inc = Math.max(0, parseFloat(bgIncome.value) || 0);
    const fam = Math.max(1, parseInt(bgFamily.value, 10) || 1);
    const plan = PLANS[bgMode.value] || PLANS.balanced;
    const foodAmt = Math.round((inc * plan[0].pct) / 100);
    const perPersonFood = Math.round(foodAmt / fam);

    bgPerPerson.innerHTML = `<strong>${perPersonFood.toLocaleString('en-US')} ج.م</strong><span>ميزانية طعام للفرد شهرياً</span>`;
    budgetBars.innerHTML = plan.map((row) => {
      const amt = Math.round((inc * row.pct) / 100);
      return `<div class="budget-bar-item">
        <div class="budget-bar-head"><span>${row.label} (${row.pct}%)</span><strong>${amt.toLocaleString('en-US')} ج.م</strong></div>
        <div class="budget-track"><div class="budget-fill" style="width:${row.pct}%;background:${row.color};"></div></div>
      </div>`;
    }).join('');
  }
  [bgIncome, bgFamily, bgMode].forEach((el) => el.addEventListener('input', updateBudget));
  updateBudget();
})();
