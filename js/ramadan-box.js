/* ==========================================================================
   عطارة كنوز الأرض — حاسبة كرتونة وشنطة رمضان الذكية (بأسعار المتجر الحقيقية)
   ========================================================================== */
(function () {
  var CATALOG = [
    { id: 'rice',     name: 'أرز مصري أبيض فاخر',    unit: '1 كجم',   price: 35,  per2: 2, tier: 'economy' },
    { id: 'pasta',    name: 'مكرونة شعرية / فرن / ناعمة', unit: '1 كجم', price: 35, per2: 1, tier: 'economy' },
    { id: 'sugar',    name: 'سكر أبيض ناعم نقي',     unit: '1 كجم',   price: 36,  per2: 1, tier: 'economy' },
    { id: 'fava',     name: 'فول كامل بلدي (تدميس)', unit: '1 كجم',   price: 60,  per2: 1, tier: 'economy' },
    { id: 'lentils',  name: 'عدس أصفر مجروش نقي',    unit: '1 كجم',   price: 74,  per2: 0.5, tier: 'economy' },
    { id: 'oil',      name: 'زيت طعام الطباخ (1 لتر)', unit: 'زجاجة 1 لتر', price: 90, per2: 1, tier: 'economy' },
    { id: 'ghee',     name: 'سمنة الأصيل (1 كيلو)',   unit: 'علبة 1 كجم', price: 90, per2: 0.5, tier: 'balanced' },
    { id: 'beans',    name: 'فاصوليا بيضاء بلدي',    unit: '1 كجم',   price: 70,  per2: 0.5, tier: 'balanced' },
    { id: 'cowpeas',  name: 'لوبيا بلدي ممتازة',     unit: '1 كجم',   price: 55,  per2: 0.5, tier: 'balanced' },
    { id: 'tea',      name: 'شاي العروسة ربع كيلو',  unit: '250 جم',  price: 55,  per2: 0.5, tier: 'balanced' },
    { id: 'vinegar',  name: 'خل طعام مصري',          unit: 'زجاجة',   price: 25,  per2: 0.5, tier: 'balanced' },
    { id: 'salt',     name: 'ملح طعام ناعم مدعّم',   unit: 'كيس',     price: 2.5, per2: 2, tier: 'economy' },
    { id: 'tamarind', name: 'عصير نكتار تمر هندي',   unit: '250 جم',  price: 30,  per2: 1, tier: 'balanced' },
    { id: 'sobia',    name: 'عصير نكتار سوبيا فاخر', unit: '250 جم',  price: 30,  per2: 1, tier: 'baraka' },
    { id: 'hibiscus', name: 'كركديه أسواني زهرة كاملة', unit: '250 جم', price: 75, per2: 0.5, tier: 'baraka' },
    { id: 'basmati',  name: 'أرز بسمتي طويل الحبة',  unit: '1 كجم',   price: 80,  per2: 0.5, tier: 'baraka' },
    { id: 'cumin',    name: 'كمون مطحون طازج',       unit: '100 جم',  price: 30,  per2: 0.5, tier: 'baraka' }
  ];

  var TIER_RANK = { economy: 1, balanced: 2, baraka: 3 };
  var currentFamily = 4;
  var currentTier = 'balanced';
  var qtys = {};

  var rangeEl = document.getElementById('familySizeRange');
  var famValEl = document.getElementById('familySizeVal');
  var bodyEl = document.getElementById('ramadanBoxBody');
  var totalEl = document.getElementById('boxGrandTotal');
  var countEl = document.getElementById('sumItemsCount');
  var shipHintEl = document.getElementById('boxShippingHint');
  var waBtn = document.getElementById('orderBoxWaBtn');
  var copyBtn = document.getElementById('copyBoxListBtn');

  function recomputeDefaults() {
    qtys = {};
    var maxRank = TIER_RANK[currentTier];
    CATALOG.forEach(function (it) {
      if (TIER_RANK[it.tier] <= maxRank) {
        var q = Math.ceil((it.per2 * (currentFamily / 2)) - 0.01);
        qtys[it.id] = Math.max(1, q);
      } else {
        qtys[it.id] = 0;
      }
    });
  }

  function fmt(n) {
    return Number.isInteger(n) ? n.toLocaleString('en-US') : n.toFixed(1);
  }

  function buildMessage(selected, total) {
    var lines = ['مرحباً عطارة كنوز الأرض، أريد طلب كرتونة رمضان (' + currentFamily + ' أفراد):'];
    selected.forEach(function (s) {
      lines.push('• ' + s.item.name + ' (' + s.item.unit + ') × ' + s.qty + ' = ' + fmt(s.sub) + ' ج.م');
    });
    lines.push('الإجمالي التقديري: ' + fmt(total) + ' ج.م');
    return lines.join('\n');
  }

  function render() {
    famValEl.textContent = currentFamily === 1 ? 'فرد واحد' : (currentFamily === 2 ? 'فردان' : currentFamily + ' أفراد');
    var total = 0;
    var selected = [];
    bodyEl.innerHTML = CATALOG.map(function (it) {
      var q = qtys[it.id] || 0;
      var sub = q * it.price;
      if (q > 0) {
        total += sub;
        selected.push({ item: it, qty: q, sub: sub });
      }
      return (
        '<tr class="' + (q === 0 ? 'box-row-off' : '') + '">' +
          '<td style="text-align:right;font-weight:700;">' + it.name + '</td>' +
          '<td>' + it.unit + '</td>' +
          '<td>' + fmt(it.price) + ' ج.م</td>' +
          '<td><div class="box-qty-ctrl">' +
            '<button type="button" data-step="-1" data-id="' + it.id + '" aria-label="تقليل">-</button>' +
            '<span>' + q + '</span>' +
            '<button type="button" data-step="1" data-id="' + it.id + '" aria-label="زيادة">+</button>' +
          '</div></td>' +
          '<td><strong>' + fmt(sub) + ' ج.م</strong></td>' +
        '</tr>'
      );
    }).join('');

    totalEl.textContent = fmt(total) + ' ج.م';
    countEl.textContent = selected.length;
    if (total >= 500) {
      shipHintEl.textContent = '✓ مؤهل للشحن المجاني (الطلب فوق 500 ج.م)!';
      shipHintEl.style.color = '#145338';
    } else {
      shipHintEl.textContent = 'أضف ' + fmt(500 - total) + ' ج.م للحصول على شحن مجاني';
      shipHintEl.style.color = '#8A1E3F';
    }
    var msg = buildMessage(selected, total);
    waBtn.href = 'https://wa.me/201115988939?text=' + encodeURIComponent(msg);
    copyBtn._msg = msg;
  }

  bodyEl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-step]');
    if (!b) return;
    var id = b.getAttribute('data-id');
    var step = Number(b.getAttribute('data-step'));
    qtys[id] = Math.max(0, (qtys[id] || 0) + step);
    render();
  });

  rangeEl.addEventListener('input', function () {
    currentFamily = Number(rangeEl.value);
    document.querySelectorAll('#quickFamilyBtns [data-fam]').forEach(function (x) {
      x.classList.toggle('active', Number(x.getAttribute('data-fam')) === currentFamily);
    });
    recomputeDefaults();
    render();
  });

  document.getElementById('quickFamilyBtns').addEventListener('click', function (e) {
    var b = e.target.closest('[data-fam]');
    if (!b) return;
    currentFamily = Number(b.getAttribute('data-fam'));
    rangeEl.value = String(currentFamily);
    document.querySelectorAll('#quickFamilyBtns [data-fam]').forEach(function (x) { x.classList.toggle('active', x === b); });
    recomputeDefaults();
    render();
  });

  document.getElementById('tierBtns').addEventListener('click', function (e) {
    var b = e.target.closest('[data-tier]');
    if (!b) return;
    currentTier = b.getAttribute('data-tier');
    document.querySelectorAll('#tierBtns [data-tier]').forEach(function (x) { x.classList.toggle('active', x === b); });
    recomputeDefaults();
    render();
  });

  copyBtn.addEventListener('click', function () {
    var text = copyBtn._msg || '';
    var orig = copyBtn.textContent;
    function ok() { copyBtn.textContent = '✓ تم نسخ القائمة!'; setTimeout(function () { copyBtn.textContent = orig; }, 2200); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(ok).catch(function () { ok(); });
    } else ok();
  });

  recomputeDefaults();
  render();
})();
