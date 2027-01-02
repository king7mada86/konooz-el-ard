/* ==========================================================================
   عطارة كنوز الأرض — نظام الباركود الداخلي والطباعة (EAN-13)
   أداة خاصة بصاحب المحل — لا تظهر في القائمة الرئيسية للعملاء
   ========================================================================== */
(function () {
  'use strict';

  const STORAGE_KEY = 'konooz_barcode_state_v1';
  const PAGE_STEP = 40;

  // جداول الترميز القياسية لباركود EAN-13 (GS1)
  const L_CODES = [
    '0001101', '0011001', '0010011', '0111101', '0100011',
    '0110001', '0101111', '0111011', '0110111', '0001011'
  ];
  const G_CODES = [
    '0100111', '0110011', '0011011', '0100001', '0011101',
    '0111001', '0000101', '0010001', '0001001', '0010111'
  ];
  const R_CODES = [
    '1110010', '1100110', '1101100', '1000010', '1011100',
    '1001110', '1010000', '1000100', '1001000', '1110100'
  ];
  const PARITY = [
    'LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG',
    'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'
  ];

  const LAYOUTS = {
    'a4-24': { label: 'A4 — 3×8 (24 ملصق/صفحة)', perPage: 24, type: 'a4' },
    'a4-30': { label: 'A4 — 3×10 (30 ملصق/صفحة)', perPage: 30, type: 'a4' },
    'thermal-40x30': { label: 'حراري رول 40×30 مم', perPage: 1, type: 'thermal' },
    'thermal-50x25': { label: 'حراري رول 50×25 مم', perPage: 1, type: 'thermal' },
  };

  function calcEan13CheckDigit(first12) {
    let sum = 0;
    for (let i = 0; i < 12; i++) {
      sum += Number(first12[i]) * (i % 2 === 0 ? 1 : 3);
    }
    return (10 - (sum % 10)) % 10;
  }

  function isValidEan13(code) {
    if (!/^\d{13}$/.test(code)) return false;
    return calcEan13CheckDigit(code.slice(0, 12)) === Number(code[12]);
  }

  function makeInternalCode(seq) {
    const first12 = '200' + String(seq).padStart(9, '0');
    return first12 + String(calcEan13CheckDigit(first12));
  }

  function buildEan13Bits(code) {
    const d0 = Number(code[0]);
    const pat = PARITY[d0];
    let bits = '101';
    for (let i = 1; i <= 6; i++) {
      const digit = Number(code[i]);
      bits += pat[i - 1] === 'L' ? L_CODES[digit] : G_CODES[digit];
    }
    bits += '01010';
    for (let i = 7; i <= 12; i++) {
      bits += R_CODES[Number(code[i])];
    }
    bits += '101';
    return bits;
  }

  function renderEan13Svg(code, opts) {
    const o = opts || {};
    const barH = o.barHeight || 38;
    const guardH = barH + 5;
    const fontSize = o.fontSize || 10.5;
    const totalH = guardH + fontSize + 1;
    const quietL = 11;
    const quietR = 7;
    const totalW = quietL + 95 + quietR; // 113 modules

    if (!isValidEan13(code)) {
      return '<div class="bc-invalid-code" dir="ltr">' + escapeHtml(code) + '</div>';
    }

    const bits = buildEan13Bits(code);
    const rects = [];
    let i = 0;
    while (i < bits.length) {
      if (bits[i] === '1') {
        const start = i;
        while (i < bits.length && bits[i] === '1') i++;
        const len = i - start;
        const isGuard =
          (start >= 0 && i <= 3) ||
          (start >= 45 && i <= 50) ||
          (start >= 92 && i <= 95);
        const h = isGuard ? guardH : barH;
        rects.push('<rect x="' + (quietL + start) + '" y="0" width="' + len + '" height="' + h + '"/>');
      } else {
        i++;
      }
    }

    const textY = guardH + fontSize - 1;
    const svg =
      '<svg class="bc-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + totalW + ' ' + totalH + '" ' +
      'preserveAspectRatio="xMidYMid meet" shape-rendering="crispEdges" role="img" aria-label="باركود ' + code + '">' +
      '<rect width="' + totalW + '" height="' + totalH + '" fill="#FFFFFF"/>' +
      '<g fill="#000000">' + rects.join('') + '</g>' +
      '<g fill="#000000" font-family="Courier New, monospace" font-weight="700" font-size="' + fontSize + '" text-anchor="middle">' +
      '<text x="5.5" y="' + textY + '">' + code[0] + '</text>' +
      '<text x="35" y="' + textY + '" textLength="38" lengthAdjust="spacing">' + code.slice(1, 7) + '</text>' +
      '<text x="82" y="' + textY + '" textLength="38" lengthAdjust="spacing">' + code.slice(7, 13) + '</text>' +
      '</g>' +
      '</svg>';
    return svg;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeAr(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[\u064B-\u065F\u0670]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function csvCell(val) {
    const s = String(val == null ? '' : val).replace(/"/g, '""');
    return '"' + s + '"';
  }

  function loadState() {
    const fallback = {
      overrides: {},
      manualItems: [],
      qty: {},
      nextManualSeq: 900001,
      prefs: {
        layout: 'a4-24',
        showPrice: true,
        showStore: true,
        showWeight: true,
      },
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        overrides: parsed.overrides && typeof parsed.overrides === 'object' ? parsed.overrides : {},
        manualItems: Array.isArray(parsed.manualItems) ? parsed.manualItems : [],
        qty: parsed.qty && typeof parsed.qty === 'object' ? parsed.qty : {},
        nextManualSeq: Number(parsed.nextManualSeq) >= 900001 ? Number(parsed.nextManualSeq) : 900001,
        prefs: Object.assign({}, fallback.prefs, parsed.prefs || {}),
      };
    } catch (_) {
      return fallback;
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      /* ignore quota errors */
    }
  }

  function playBeep(ok) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = ok ? 'sine' : 'square';
      osc.frequency.value = ok ? 1046 : 260;
      gain.gain.value = 0.08;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + (ok ? 0.11 : 0.18));
      setTimeout(() => {
        try { ctx.close(); } catch (_) {}
      }, 300);
    } catch (_) {}
  }

  // الحالة العامة
  const state = loadState();
  let canonicalCodes = {};
  let nextCanonicalSeq = 502;
  let catalogItems = [];
  let filteredItems = [];
  let visibleLimit = PAGE_STEP;
  let activeChip = 'all';
  let editTargetSku = null;
  let categoryMap = {};
  let dynamicPrintStyleEl = null;

  // عناصر DOM
  const els = {};

  function bindEls() {
    [
      'statProducts', 'statSkus', 'statSelected', 'statPages',
      'layoutSelect', 'togglePrice', 'toggleStore', 'toggleWeight',
      'previewStage', 'previewMeta',
      'scanInput', 'scanBtn', 'scanResult',
      'searchInput', 'categorySelect', 'clearFiltersBtn',
      'selectVisibleBtn', 'selectAllBtn', 'clearSelectionBtn',
      'printSelectedBtn', 'printSelectedBadge', 'exportCsvBtn',
      'openManualBtn', 'itemsList', 'listSummary', 'loadMoreBtn', 'loadMoreWrap',
      'printRoot',
      'editModal', 'editItemInfo', 'editBarcodeInput', 'editError', 'editPreview',
      'editSaveBtn', 'editRestoreBtn', 'editCancelBtn', 'editCloseX',
      'manualModal', 'mName', 'mWeight', 'mCategory', 'mPrice', 'mBarcode',
      'manualError', 'manualSaveBtn', 'manualCancelBtn', 'manualCloseX',
      'toastMsg', 'printAllBtn'
    ].forEach((id) => {
      els[id] = document.getElementById(id);
    });
  }

  let toastTimer = null;
  function showToast(msg) {
    if (!els.toastMsg) return;
    els.toastMsg.textContent = msg;
    els.toastMsg.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toastMsg.classList.remove('show'), 2800);
  }

  function buildCatalog() {
    categoryMap = {};
    if (typeof CATEGORIES !== 'undefined' && Array.isArray(CATEGORIES)) {
      CATEGORIES.forEach((c) => {
        if (c.id !== 'all') categoryMap[c.id] = c.name;
      });
    }

    const list = [];
    let tempSeq = nextCanonicalSeq;
    if (typeof PRODUCTS !== 'undefined' && Array.isArray(PRODUCTS)) {
      PRODUCTS.forEach((p) => {
        const catName = categoryMap[p.category] || p.category;
        const variants = Array.isArray(p.variants) && p.variants.length ? p.variants : [{ label: 'قطعة', price: 0 }];
        variants.forEach((v, idx) => {
          const sku = p.id + '__' + idx;
          let canonical = canonicalCodes[sku];
          if (!canonical) {
            canonical = makeInternalCode(tempSeq++);
          }
          const customCode = state.overrides[sku] || '';
          const code = customCode || canonical;
          list.push({
            sku,
            productId: p.id,
            name: p.name,
            weight: v.label || '',
            categoryId: p.category,
            categoryName: catName,
            price: Number(v.price) || 0,
            canonicalCode: canonical,
            code,
            isCustom: Boolean(customCode),
            isManual: false,
            searchBlob: normalizeAr([p.name, v.label, catName, sku, canonical, code].join(' ')),
          });
        });
      });
    }

    state.manualItems.forEach((m) => {
      list.push({
        sku: m.sku,
        productId: m.id || m.sku,
        name: m.name,
        weight: m.weight || '',
        categoryId: '__manual__',
        categoryName: m.categoryName || 'أصناف يدوية',
        price: Number(m.price) || 0,
        canonicalCode: m.code,
        code: state.overrides[m.sku] || m.code,
        isCustom: Boolean(state.overrides[m.sku]),
        isManual: true,
        searchBlob: normalizeAr([m.name, m.weight, m.categoryName, m.sku, m.code, state.overrides[m.sku] || ''].join(' ')),
      });
    });

    catalogItems = list;
  }

  function populateCategories() {
    if (!els.categorySelect) return;
    const current = els.categorySelect.value || 'all';
    const opts = ['<option value="all">كل الأقسام (' + catalogItems.length + ')</option>'];
    if (typeof CATEGORIES !== 'undefined' && Array.isArray(CATEGORIES)) {
      CATEGORIES.forEach((c) => {
        if (c.id === 'all') return;
        const count = catalogItems.filter((it) => it.categoryId === c.id).length;
        opts.push('<option value="' + escapeHtml(c.id) + '">' + escapeHtml(c.name) + ' (' + count + ')</option>');
      });
    }
    if (state.manualItems.length) {
      opts.push('<option value="__manual__">أصناف يدوية مضافة (' + state.manualItems.length + ')</option>');
    }
    els.categorySelect.innerHTML = opts.join('');
    if ([...els.categorySelect.options].some((o) => o.value === current)) {
      els.categorySelect.value = current;
    }

    // تعبئة قائمة الأقسام داخل نافذة إضافة صنف يدوي
    if (els.mCategory && !els.mCategory.dataset.filled) {
      const mOpts = [];
      if (typeof CATEGORIES !== 'undefined') {
        CATEGORIES.forEach((c) => {
          if (c.id !== 'all') mOpts.push('<option value="' + escapeHtml(c.name) + '">' + escapeHtml(c.name) + '</option>');
        });
      }
      mOpts.push('<option value="أصناف عامة بالمحل">أصناف عامة بالمحل</option>');
      els.mCategory.innerHTML = mOpts.join('');
      els.mCategory.dataset.filled = '1';
    }
  }

  function getSelectedCount() {
    let total = 0;
    catalogItems.forEach((it) => {
      const q = Number(state.qty[it.sku]) || 0;
      if (q > 0) total += q;
    });
    return total;
  }

  function updateStats() {
    const productCount = (typeof PRODUCTS !== 'undefined' ? PRODUCTS.length : 0) + state.manualItems.length;
    const selected = getSelectedCount();
    const layoutInfo = LAYOUTS[state.prefs.layout] || LAYOUTS['a4-24'];
    const pages = selected > 0 ? Math.ceil(selected / layoutInfo.perPage) : 0;

    if (els.statProducts) els.statProducts.textContent = String(productCount);
    if (els.statSkus) els.statSkus.textContent = String(catalogItems.length);
    if (els.statSelected) els.statSelected.textContent = String(selected);
    if (els.statPages) els.statPages.textContent = String(pages);
    if (els.printSelectedBadge) els.printSelectedBadge.textContent = String(selected);
    if (els.printSelectedBtn) els.printSelectedBtn.disabled = selected === 0;
  }

  function buildLabelHtml(item, isPreview) {
    const showPrice = state.prefs.showPrice;
    const showStore = state.prefs.showStore;
    const showWeight = state.prefs.showWeight;
    const layout = state.prefs.layout;
    const barHeight = layout === 'a4-30' ? 28 : (layout === 'thermal-50x25' ? 30 : 35);
    const fontSize = layout === 'a4-30' ? 9.5 : 10.5;
    const priceText = item.price > 0 ? item.price.toLocaleString('en-US') + ' ج.م' : '';
    const metaRight = showWeight && item.weight ? '<span class="lbl-weight">' + escapeHtml(item.weight) + '</span>' : '<span></span>';
    const metaLeft = showPrice && priceText ? '<span class="lbl-price">' + escapeHtml(priceText) + '</span>' : '<span></span>';

    return (
      '<div class="bc-label bc-label--' + layout + (isPreview ? ' bc-label--preview' : '') + '">' +
        (showStore ? '<div class="lbl-store">عطارة كنوز الأرض</div>' : '') +
        '<div class="lbl-name">' + escapeHtml(item.name) + '</div>' +
        '<div class="lbl-code-wrap">' + renderEan13Svg(item.code, { barHeight, fontSize }) + '</div>' +
        ((metaRight || metaLeft) && (showWeight || showPrice)
          ? '<div class="lbl-meta">' + metaRight + metaLeft + '</div>'
          : '') +
      '</div>'
    );
  }

  function renderPreview() {
    if (!els.previewStage) return;
    const firstSelected = catalogItems.find((it) => (Number(state.qty[it.sku]) || 0) > 0);
    const sample = firstSelected || filteredItems[0] || catalogItems[0];
    if (!sample) return;
    els.previewStage.innerHTML = buildLabelHtml(sample, true);
    const info = LAYOUTS[state.prefs.layout] || LAYOUTS['a4-24'];
    if (els.previewMeta) {
      els.previewMeta.textContent =
        info.label + (firstSelected ? ' — يعرض أول صنف محدد' : ' — معاينة نموذجية');
    }
  }

  function applyFilters() {
    const q = normalizeAr(els.searchInput ? els.searchInput.value : '');
    const cat = els.categorySelect ? els.categorySelect.value : 'all';

    filteredItems = catalogItems.filter((it) => {
      if (cat !== 'all' && it.categoryId !== cat) return false;
      if (activeChip === 'selected' && !(Number(state.qty[it.sku]) > 0)) return false;
      if (activeChip === 'custom' && !it.isCustom) return false;
      if (activeChip === 'manual' && !it.isManual) return false;
      if (q && !it.searchBlob.includes(q)) return false;
      return true;
    });
  }

  function renderList() {
    if (!els.itemsList) return;
    applyFilters();
    const total = filteredItems.length;
    const shown = filteredItems.slice(0, visibleLimit);

    if (els.listSummary) {
      els.listSummary.textContent = total === 0
        ? 'لا توجد أصناف مطابقة للبحث'
        : 'عرض ' + shown.length + ' من أصل ' + total + ' باركود';
    }

    if (!total) {
      els.itemsList.innerHTML = '<div class="bc-empty">لم يتم العثور على أصناف مطابقة. جرّب مسح البحث أو تغيير القسم.</div>';
      if (els.loadMoreWrap) els.loadMoreWrap.hidden = true;
      return;
    }

    const html = shown.map((it) => {
      const q = Number(state.qty[it.sku]) || 0;
      const badge = it.isManual
        ? '<span class="bc-tag bc-tag--manual">يدوي</span>'
        : (it.isCustom ? '<span class="bc-tag bc-tag--custom">مصنع/معدّل</span>' : '');
      return (
        '<article class="bc-item-card' + (q > 0 ? ' is-selected' : '') + '" data-sku="' + escapeHtml(it.sku) + '">' +
          '<div class="bc-item-main">' +
            '<div class="bc-item-info">' +
              '<div class="bc-item-title-row">' +
                '<h3>' + escapeHtml(it.name) + '</h3>' +
                badge +
              '</div>' +
              '<div class="bc-item-sub">' +
                '<span>⚖️ ' + escapeHtml(it.weight || '—') + '</span>' +
                '<span>📂 ' + escapeHtml(it.categoryName) + '</span>' +
                '<strong>' + (it.price > 0 ? it.price.toLocaleString('en-US') + ' ج.م' : '—') + '</strong>' +
              '</div>' +
              '<div class="bc-item-sku" dir="ltr">' + escapeHtml(it.code) + ' · <span>' + escapeHtml(it.sku) + '</span></div>' +
            '</div>' +
            '<div class="bc-item-svg">' + renderEan13Svg(it.code, { barHeight: 30, fontSize: 10 }) + '</div>' +
          '</div>' +
          '<div class="bc-item-actions">' +
            '<div class="bc-qty-ctrl" aria-label="عدد الملصقات للطباعة">' +
              '<button type="button" class="bc-qty-btn" data-action="dec" title="إنقاص">−</button>' +
              '<input type="number" min="0" max="500" class="bc-qty-input" value="' + q + '" data-action="qty" aria-label="كمية الملصقات" />' +
              '<button type="button" class="bc-qty-btn" data-action="inc" title="إضافة ملصق">+</button>' +
            '</div>' +
            '<div class="bc-row-btns">' +
              '<button type="button" class="btn btn-outline btn-sm" data-action="print-one" title="طباعة هذا الملصق فوراً">🖨️ ملصق واحد</button>' +
              '<button type="button" class="btn btn-outline btn-sm" data-action="edit" title="تعديل أو إدخال باركود المصنع">✏️ تعديل الكود</button>' +
              (it.isManual ? '<button type="button" class="btn btn-outline btn-sm bc-del-btn" data-action="delete" title="حذف الصنف اليدوي">🗑️ حذف</button>' : '') +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    els.itemsList.innerHTML = html;

    if (els.loadMoreWrap) {
      const rem = total - shown.length;
      els.loadMoreWrap.hidden = rem <= 0;
      if (els.loadMoreBtn && rem > 0) {
        els.loadMoreBtn.textContent = 'عرض المزيد (+' + Math.min(rem, PAGE_STEP) + ' — المتبقي ' + rem + ')';
      }
    }
  }

  function setQty(sku, value) {
    const n = Math.max(0, Math.min(500, Math.floor(Number(value) || 0)));
    if (n === 0) delete state.qty[sku];
    else state.qty[sku] = n;
    saveState();
    updateStats();
  }

  function updateCardQtyUI(card, sku) {
    const q = Number(state.qty[sku]) || 0;
    card.classList.toggle('is-selected', q > 0);
    const inp = card.querySelector('.bc-qty-input');
    if (inp && Number(inp.value) !== q) inp.value = String(q);
  }

  function injectPrintPageRule(layout) {
    if (!dynamicPrintStyleEl) {
      dynamicPrintStyleEl = document.createElement('style');
      dynamicPrintStyleEl.id = 'bcDynamicPrintStyle';
      document.head.appendChild(dynamicPrintStyleEl);
    }
    if (layout === 'thermal-40x30') {
      dynamicPrintStyleEl.textContent = '@page { size: 40mm 30mm; margin: 0; }';
    } else if (layout === 'thermal-50x25') {
      dynamicPrintStyleEl.textContent = '@page { size: 50mm 25mm; margin: 0; }';
    } else {
      dynamicPrintStyleEl.textContent = '@page { size: A4 portrait; margin: 8mm 6mm; }';
    }
  }

  function runPrint(itemsWithQty) {
    if (!els.printRoot) return;
    const labels = [];
    itemsWithQty.forEach((entry) => {
      for (let c = 0; c < entry.qty; c++) {
        labels.push(entry.item);
      }
    });
    if (!labels.length) {
      showToast('حدّد صنفاً واحداً على الأقل للطباعة أولاً.');
      return;
    }

    const layout = state.prefs.layout;
    injectPrintPageRule(layout);

    if (layout === 'thermal-40x30' || layout === 'thermal-50x25') {
      els.printRoot.className = 'bc-print-root is-' + layout;
      els.printRoot.innerHTML = labels.map((it) =>
        '<div class="bc-thermal-page">' + buildLabelHtml(it, false) + '</div>'
      ).join('');
    } else {
      const perPage = layout === 'a4-30' ? 30 : 24;
      const pagesHtml = [];
      for (let i = 0; i < labels.length; i += perPage) {
        const chunk = labels.slice(i, i + perPage);
        pagesHtml.push(
          '<div class="bc-a4-page bc-a4-grid--' + layout + '">' +
          chunk.map((it) => buildLabelHtml(it, false)).join('') +
          '</div>'
        );
      }
      els.printRoot.className = 'bc-print-root is-' + layout;
      els.printRoot.innerHTML = pagesHtml.join('');
    }

    setTimeout(() => {
      window.print();
    }, 80);
  }

  function handlePrintSelected() {
    const queue = [];
    catalogItems.forEach((it) => {
      const q = Number(state.qty[it.sku]) || 0;
      if (q > 0) queue.push({ item: it, qty: q });
    });
    runPrint(queue);
  }

  function handlePrintAllOnce() {
    const queue = catalogItems.map((it) => ({ item: it, qty: 1 }));
    if (queue.length > 200) {
      const ok = window.confirm('سيتم تجهيز ' + queue.length + ' ملصق (حوالي 21 صفحة A4) للطباعة. هل تريد المتابعة؟');
      if (!ok) return;
    }
    runPrint(queue);
  }

  function exportCsv() {
    const header = ['الباركود (EAN-13)', 'اسم الصنف', 'الوزن / الحجم', 'القسم', 'السعر (ج.م)', 'رمز المنتج (SKU)', 'نوع الكود'];
    const lines = [header.map(csvCell).join(',')];
    catalogItems.forEach((it) => {
      const typeLabel = it.isManual ? 'يدوي بالمحل' : (it.isCustom ? 'مصنع/معدّل' : 'داخلي كنوز الأرض');
      lines.push([
        it.code,
        it.name,
        it.weight,
        it.categoryName,
        it.price,
        it.sku,
        typeLabel,
      ].map(csvCell).join(','));
    });
    const csv = '\uFEFF' + lines.join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'konooz-barcodes.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('✅ تم تحميل ملف Excel/CSV (' + catalogItems.length + ' باركود).');
  }

  function performScanLookup(raw) {
    const code = String(raw || '').trim().replace(/\s+/g, '');
    if (!code) {
      els.scanResult.hidden = true;
      return;
    }
    const found = catalogItems.find((it) => it.code === code || it.canonicalCode === code || it.sku === code);
    els.scanResult.hidden = false;
    if (found) {
      playBeep(true);
      els.scanResult.className = 'bc-scan-result is-found';
      els.scanResult.innerHTML =
        '<div class="bc-scan-found-body">' +
          '<div>' +
            '<div class="bc-scan-status">✅ تم التعرّف على الصنف بنجاح!</div>' +
            '<h4>' + escapeHtml(found.name) + ' — <span>' + escapeHtml(found.weight) + '</span></h4>' +
            '<p>📂 ' + escapeHtml(found.categoryName) + ' &nbsp;|&nbsp; 💰 <strong>' + found.price.toLocaleString('en-US') + ' ج.م</strong> &nbsp;|&nbsp; <code dir="ltr">' + escapeHtml(found.code) + '</code></p>' +
          '</div>' +
          '<div class="bc-scan-found-actions">' +
            '<button type="button" class="btn btn-primary btn-sm" id="scanAddPrintBtn">+1 للطباعة</button>' +
            '<button type="button" class="btn btn-outline btn-sm" id="scanPrintOneBtn">🖨️ طباعة الآن</button>' +
          '</div>' +
        '</div>';
      const addBtn = document.getElementById('scanAddPrintBtn');
      if (addBtn) {
        addBtn.onclick = () => {
          setQty(found.sku, (Number(state.qty[found.sku]) || 0) + 1);
          renderList();
          renderPreview();
          showToast('تمت إضافة ملصق «' + found.name + '» لقائمة الطباعة.');
        };
      }
      const printBtn = document.getElementById('scanPrintOneBtn');
      if (printBtn) {
        printBtn.onclick = () => runPrint([{ item: found, qty: 1 }]);
      }
    } else {
      playBeep(false);
      els.scanResult.className = 'bc-scan-result is-missing';
      els.scanResult.innerHTML =
        '<div class="bc-scan-status">⚠️ الكود <code dir="ltr">' + escapeHtml(code) + '</code> غير مسجّل في الكتالوج حالياً.</div>' +
        '<p>يمكنك إضافته كصنف جديد يدوي أو ربطه بأحد الأصناف الحالية عبر زر «✏️ تعديل الكود».</p>';
    }
  }

  function openEditModal(sku) {
    const it = catalogItems.find((x) => x.sku === sku);
    if (!it || !els.editModal) return;
    editTargetSku = sku;
    els.editItemInfo.textContent = it.name + ' (' + (it.weight || '—') + ') — الكود الافتراضي: ' + it.canonicalCode;
    els.editBarcodeInput.value = it.code;
    els.editError.textContent = '';
    els.editPreview.innerHTML = renderEan13Svg(it.code, { barHeight: 36, fontSize: 10.5 });
    els.editRestoreBtn.hidden = !it.isCustom;
    els.editModal.hidden = false;
    setTimeout(() => els.editBarcodeInput.focus(), 50);
  }

  function closeEditModal() {
    editTargetSku = null;
    if (els.editModal) els.editModal.hidden = true;
  }

  function saveEditModal() {
    if (!editTargetSku) return;
    const it = catalogItems.find((x) => x.sku === editTargetSku);
    if (!it) return;
    let val = els.editBarcodeInput.value.replace(/\D/g, '');
    if (val.length === 12) {
      val = val + String(calcEan13CheckDigit(val));
      els.editBarcodeInput.value = val;
    }
    if (!isValidEan13(val)) {
      els.editError.textContent = 'أدخل باركود EAN-13 صحيحاً (13 رقماً مع رقم تدقيق سليم، أو 12 رقماً لحساب الرقم الأخير تلقائياً).';
      return;
    }
    const dup = catalogItems.find((x) => x.sku !== editTargetSku && x.code === val);
    if (dup) {
      els.editError.textContent = 'هذا الكود مستخدم بالفعل لصنف: ' + dup.name + ' (' + dup.weight + ').';
      return;
    }
    if (val === it.canonicalCode) {
      delete state.overrides[editTargetSku];
    } else {
      state.overrides[editTargetSku] = val;
    }
    saveState();
    buildCatalog();
    renderList();
    renderPreview();
    closeEditModal();
    showToast('✅ تم حفظ الباركود الجديد لصنف «' + it.name + '».');
  }

  function openManualModal() {
    if (!els.manualModal) return;
    els.mName.value = '';
    els.mWeight.value = '';
    els.mPrice.value = '';
    els.mBarcode.value = '';
    els.manualError.textContent = '';
    els.manualModal.hidden = false;
    setTimeout(() => els.mName.focus(), 50);
  }

  function closeManualModal() {
    if (els.manualModal) els.manualModal.hidden = true;
  }

  function saveManualItem() {
    const name = els.mName.value.trim();
    const weight = els.mWeight.value.trim() || 'قطعة';
    const catName = els.mCategory.value || 'أصناف عامة بالمحل';
    const price = Number(els.mPrice.value) || 0;
    let rawCode = els.mBarcode.value.replace(/\D/g, '');

    if (!name) {
      els.manualError.textContent = 'يرجى كتابة اسم الصنف.';
      return;
    }
    if (rawCode.length === 12) rawCode += String(calcEan13CheckDigit(rawCode));
    let code = rawCode;
    if (code) {
      if (!isValidEan13(code)) {
        els.manualError.textContent = 'كود المصنع غير صحيح كـ EAN-13. اتركه فارغاً لتوليد كود داخلي تلقائياً.';
        return;
      }
      const dup = catalogItems.find((x) => x.code === code);
      if (dup) {
        els.manualError.textContent = 'هذا الكود مسجّل بالفعل لصنف: ' + dup.name;
        return;
      }
    } else {
      do {
        code = makeInternalCode(state.nextManualSeq++);
      } while (catalogItems.some((x) => x.code === code));
    }

    const sku = 'manual__' + Date.now();
    state.manualItems.unshift({ id: sku, sku, name, weight, categoryName: catName, price, code });
    state.qty[sku] = 1;
    saveState();
    buildCatalog();
    populateCategories();
    updateStats();
    renderList();
    renderPreview();
    closeManualModal();
    showToast('✅ تمت إضافة «' + name + '» بكود ' + code);
  }

  function bindEvents() {
    // إعدادات القالب والعرض
    if (els.layoutSelect) {
      els.layoutSelect.value = state.prefs.layout;
      els.layoutSelect.addEventListener('change', () => {
        state.prefs.layout = els.layoutSelect.value;
        saveState();
        updateStats();
        renderPreview();
      });
    }
    [
      ['togglePrice', 'showPrice'],
      ['toggleStore', 'showStore'],
      ['toggleWeight', 'showWeight'],
    ].forEach(([elId, key]) => {
      if (!els[elId]) return;
      els[elId].checked = Boolean(state.prefs[key]);
      els[elId].addEventListener('change', () => {
        state.prefs[key] = els[elId].checked;
        saveState();
        renderPreview();
      });
    });

    // البحث والفلاتر
    if (els.searchInput) {
      els.searchInput.addEventListener('input', () => {
        visibleLimit = PAGE_STEP;
        renderList();
      });
    }
    if (els.categorySelect) {
      els.categorySelect.addEventListener('change', () => {
        visibleLimit = PAGE_STEP;
        renderList();
      });
    }
    if (els.clearFiltersBtn) {
      els.clearFiltersBtn.addEventListener('click', () => {
        if (els.searchInput) els.searchInput.value = '';
        if (els.categorySelect) els.categorySelect.value = 'all';
        activeChip = 'all';
        document.querySelectorAll('.bc-chip').forEach((b) => b.classList.toggle('active', b.dataset.chip === 'all'));
        visibleLimit = PAGE_STEP;
        renderList();
      });
    }
    document.querySelectorAll('.bc-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeChip = btn.dataset.chip || 'all';
        document.querySelectorAll('.bc-chip').forEach((b) => b.classList.toggle('active', b === btn));
        visibleLimit = PAGE_STEP;
        renderList();
      });
    });

    // التحديد الجماعي
    if (els.selectVisibleBtn) {
      els.selectVisibleBtn.addEventListener('click', () => {
        applyFilters();
        filteredItems.forEach((it) => {
          state.qty[it.sku] = (Number(state.qty[it.sku]) || 0) || 1;
        });
        saveState();
        updateStats();
        renderList();
        renderPreview();
        showToast('تم تحديد ' + filteredItems.length + ' باركود ظاهر للطباعة (×1).');
      });
    }
    if (els.selectAllBtn) {
      els.selectAllBtn.addEventListener('click', () => {
        catalogItems.forEach((it) => {
          state.qty[it.sku] = 1;
        });
        saveState();
        updateStats();
        renderList();
        renderPreview();
        showToast('تم تحديد كل الأصناف (' + catalogItems.length + ' باركود ×1).');
      });
    }
    if (els.clearSelectionBtn) {
      els.clearSelectionBtn.addEventListener('click', () => {
        state.qty = {};
        saveState();
        updateStats();
        renderList();
        renderPreview();
        showToast('تم مسح تحديد الطباعة.');
      });
    }

    // أزرار الطباعة والتصدير
    if (els.printSelectedBtn) els.printSelectedBtn.addEventListener('click', handlePrintSelected);
    if (els.printAllBtn) els.printAllBtn.addEventListener('click', handlePrintAllOnce);
    if (els.exportCsvBtn) els.exportCsvBtn.addEventListener('click', exportCsv);
    if (els.loadMoreBtn) {
      els.loadMoreBtn.addEventListener('click', () => {
        visibleLimit += PAGE_STEP;
        renderList();
      });
    }

    // اختبار السكانر
    if (els.scanBtn) {
      els.scanBtn.addEventListener('click', () => performScanLookup(els.scanInput.value));
    }
    if (els.scanInput) {
      els.scanInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          performScanLookup(els.scanInput.value);
        }
      });
    }

    // تفاعلات القائمة
    if (els.itemsList) {
      els.itemsList.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-action]');
        if (!btn) return;
        const card = btn.closest('.bc-item-card');
        if (!card) return;
        const sku = card.dataset.sku;
        const action = btn.dataset.action;

        if (action === 'inc') {
          setQty(sku, (Number(state.qty[sku]) || 0) + 1);
          updateCardQtyUI(card, sku);
          renderPreview();
        } else if (action === 'dec') {
          setQty(sku, (Number(state.qty[sku]) || 0) - 1);
          updateCardQtyUI(card, sku);
          renderPreview();
        } else if (action === 'print-one') {
          const it = catalogItems.find((x) => x.sku === sku);
          if (it) runPrint([{ item: it, qty: Math.max(1, Number(state.qty[sku]) || 1) }]);
        } else if (action === 'edit') {
          openEditModal(sku);
        } else if (action === 'delete') {
          const it = catalogItems.find((x) => x.sku === sku);
          if (!it || !it.isManual) return;
          if (!window.confirm('حذف الصنف اليدوي «' + it.name + '»؟')) return;
          state.manualItems = state.manualItems.filter((m) => m.sku !== sku);
          delete state.qty[sku];
          delete state.overrides[sku];
          saveState();
          buildCatalog();
          populateCategories();
          updateStats();
          renderList();
          renderPreview();
          showToast('تم حذف الصنف اليدوي.');
        }
      });

      els.itemsList.addEventListener('change', (e) => {
        if (e.target.dataset.action === 'qty') {
          const card = e.target.closest('.bc-item-card');
          if (!card) return;
          const sku = card.dataset.sku;
          setQty(sku, e.target.value);
          updateCardQtyUI(card, sku);
          renderPreview();
        }
      });
    }

    // نافذة تعديل الكود
    if (els.editBarcodeInput) {
      els.editBarcodeInput.addEventListener('input', () => {
        let v = els.editBarcodeInput.value.replace(/\D/g, '');
        if (v.length === 12) v += String(calcEan13CheckDigit(v));
        els.editPreview.innerHTML = isValidEan13(v)
          ? renderEan13Svg(v, { barHeight: 36, fontSize: 10.5 })
          : '<div class="bc-invalid-code" style="color:#a54830;">اكتب 12 أو 13 رقماً صحيحاً</div>';
      });
    }
    if (els.editSaveBtn) els.editSaveBtn.addEventListener('click', saveEditModal);
    if (els.editRestoreBtn) {
      els.editRestoreBtn.addEventListener('click', () => {
        if (!editTargetSku) return;
        delete state.overrides[editTargetSku];
        saveState();
        buildCatalog();
        renderList();
        renderPreview();
        closeEditModal();
        showToast('تمت استعادة كود كنوز الأرض الأصلي.');
      });
    }
    [els.editCancelBtn, els.editCloseX].forEach((b) => b && b.addEventListener('click', closeEditModal));
    if (els.editModal) {
      els.editModal.addEventListener('click', (e) => {
        if (e.target === els.editModal) closeEditModal();
      });
    }

    // نافذة إضافة صنف يدوي
    if (els.openManualBtn) els.openManualBtn.addEventListener('click', openManualModal);
    if (els.manualSaveBtn) els.manualSaveBtn.addEventListener('click', saveManualItem);
    [els.manualCancelBtn, els.manualCloseX].forEach((b) => b && b.addEventListener('click', closeManualModal));
    if (els.manualModal) {
      els.manualModal.addEventListener('click', (e) => {
        if (e.target === els.manualModal) closeManualModal();
      });
    }
  }

  async function init() {
    bindEls();
    try {
      const res = await fetch('assets/data/barcodes.json?v=53', { cache: 'no-cache' });
      if (res.ok) {
        const data = await res.json();
        canonicalCodes = data.codes || {};
        nextCanonicalSeq = Number(data.nextSeq) || 502;
      }
    } catch (_) {
      /* fallback assigns sequential codes */
    }
    buildCatalog();
    populateCategories();
    bindEvents();
    updateStats();
    renderList();
    renderPreview();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
