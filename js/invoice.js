(function () {
  const DRAFTS_KEY = 'konooz_invoice_drafts_v1';
  const WA_PHONE = '201115988939';

  const invType = document.getElementById('invType');
  const invNumber = document.getElementById('invNumber');
  const invDate = document.getElementById('invDate');
  const invPayment = document.getElementById('invPayment');
  const invCustName = document.getElementById('invCustName');
  const invCustPhone = document.getElementById('invCustPhone');
  const invCustAddr = document.getElementById('invCustAddr');
  const prodSearch = document.getElementById('invProdSearch');
  const prodSelect = document.getElementById('invProdSelect');
  const addCatBtn = document.getElementById('invAddCatalogBtn');
  const manName = document.getElementById('invManualName');
  const manQty = document.getElementById('invManualQty');
  const manPrice = document.getElementById('invManualPrice');
  const addManBtn = document.getElementById('invAddManualBtn');
  const invDiscount = document.getElementById('invDiscount');
  const invShipping = document.getElementById('invShipping');
  const invNotes = document.getElementById('invNotes');
  const printBtn = document.getElementById('invPrintBtn');
  const waBtn = document.getElementById('invWaBtn');
  const saveBtn = document.getElementById('invSaveBtn');
  const clearBtn = document.getElementById('invClearBtn');

  const tbody = document.getElementById('invTableBody');
  const pvType = document.getElementById('pvType');
  const pvNumber = document.getElementById('pvNumber');
  const pvDate = document.getElementById('pvDate');
  const pvPayment = document.getElementById('pvPayment');
  const pvCustName = document.getElementById('pvCustName');
  const pvCustPhone = document.getElementById('pvCustPhone');
  const pvCustAddr = document.getElementById('pvCustAddr');
  const pvNotes = document.getElementById('pvNotes');
  const pvSubtotal = document.getElementById('pvSubtotal');
  const pvDiscountRow = document.getElementById('pvDiscountRow');
  const pvDiscount = document.getElementById('pvDiscount');
  const pvShippingRow = document.getElementById('pvShippingRow');
  const pvShipping = document.getElementById('pvShipping');
  const pvTotal = document.getElementById('pvTotal');
  const draftsCard = document.getElementById('invDraftsCard');
  const draftsList = document.getElementById('invDraftsList');

  // Flatten real catalog items from js/data.js
  const catalogItems = [];
  if (typeof PRODUCTS !== 'undefined' && Array.isArray(PRODUCTS)) {
    PRODUCTS.forEach((p) => {
      if (Array.isArray(p.variants) && p.variants.length) {
        p.variants.forEach((v) => {
          catalogItems.push({ label: `${p.name} (${v.label})`, price: Number(v.price) || 0 });
        });
      }
    });
  }

  let rows = [
    { name: 'كمون بلدي مطحون (100 جم)', qty: 2, price: 30 },
    { name: 'أرز مصري فاخر (1 كجم)', qty: 3, price: 35 }
  ];

  const todayIso = new Date().toISOString().slice(0, 10);
  invDate.value = todayIso;
  invNumber.value = 'KE-' + String(Math.floor(1000 + Math.random() * 9000));

  function fmt(n) {
    return (Math.round((Number(n) || 0) * 100) / 100).toLocaleString('en-US') + ' ج.م';
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function populateCatalog(q) {
    const query = (q || '').trim();
    const list = catalogItems.filter((x) => !query || x.label.includes(query)).slice(0, 150);
    prodSelect.innerHTML = list.map((x, i) =>
      `<option value="${escapeHtml(x.label)}" data-price="${x.price}">${escapeHtml(x.label)} — ${x.price} ج.م</option>`
    ).join('');
    if (!list.length) prodSelect.innerHTML = '<option value="">لا توجد أصناف مطابقة</option>';
  }

  function render() {
    pvType.textContent = invType.value;
    pvNumber.textContent = invNumber.value || '—';
    pvDate.textContent = invDate.value || todayIso;
    pvPayment.textContent = invPayment.value;
    pvCustName.textContent = invCustName.value.trim() || 'عميل نقدي';
    pvCustPhone.textContent = invCustPhone.value.trim() || '—';
    pvCustAddr.textContent = invCustAddr.value.trim() || '—';
    pvNotes.textContent = invNotes.value.trim() || '—';

    tbody.innerHTML = rows.length ? rows.map((r, i) => {
      const sub = (Number(r.qty) || 0) * (Number(r.price) || 0);
      return `<tr>
        <td>${i + 1}</td>
        <td><input type="text" class="inv-cell-input inv-cell-name" data-i="${i}" value="${escapeHtml(r.name)}" /></td>
        <td><input type="number" class="inv-cell-input inv-cell-num" data-i="${i}" data-f="qty" min="0.1" step="0.25" value="${r.qty}" /></td>
        <td><input type="number" class="inv-cell-input inv-cell-num" data-i="${i}" data-f="price" min="0" step="0.5" value="${r.price}" /></td>
        <td><strong>${fmt(sub)}</strong></td>
        <td class="no-print"><button type="button" class="shoplist-del" data-del="${i}" aria-label="حذف">×</button></td>
      </tr>`;
    }).join('') : '<tr><td colspan="6" style="text-align:center;padding:1.2rem;color:#666;">لا توجد أصناف بعد — أضف صنفاً من المتجر أو يدوياً بالأعلى.</td></tr>';

    const subtotal = rows.reduce((s, r) => s + (Number(r.qty) || 0) * (Number(r.price) || 0), 0);
    const disc = Math.max(0, Number(invDiscount.value) || 0);
    const ship = Math.max(0, Number(invShipping.value) || 0);
    const total = Math.max(0, subtotal - disc + ship);

    pvSubtotal.textContent = fmt(subtotal);
    pvDiscountRow.hidden = disc <= 0;
    pvDiscount.textContent = '- ' + fmt(disc);
    pvShippingRow.hidden = ship <= 0;
    pvShipping.textContent = '+ ' + fmt(ship);
    pvTotal.textContent = fmt(total);

    tbody.querySelectorAll('.inv-cell-name').forEach((inp) => {
      inp.addEventListener('change', () => { rows[inp.dataset.i].name = inp.value; });
    });
    tbody.querySelectorAll('.inv-cell-num').forEach((inp) => {
      inp.addEventListener('change', () => {
        rows[inp.dataset.i][inp.dataset.f] = Number(inp.value) || 0;
        render();
      });
    });
    tbody.querySelectorAll('[data-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        rows.splice(parseInt(btn.dataset.del, 10), 1);
        render();
      });
    });
  }

  function renderDrafts() {
    let drafts = [];
    try { drafts = JSON.parse(localStorage.getItem(DRAFTS_KEY) || '[]'); } catch (e) {}
    draftsCard.hidden = !drafts.length;
    draftsList.innerHTML = drafts.map((d, i) => `
      <div class="inv-draft-row">
        <div>
          <strong>${escapeHtml(d.type)} #${escapeHtml(d.number)}</strong> — ${escapeHtml(d.custName || 'عميل نقدي')} (${escapeHtml(d.date)})
          <span class="inv-draft-total">${fmt(d.total)}</span>
        </div>
        <div style="display:flex;gap:0.4rem;">
          <button type="button" class="btn btn-outline btn-sm" data-load="${i}">فتح</button>
          <button type="button" class="shoplist-del" data-rmdraft="${i}">×</button>
        </div>
      </div>
    `).join('');

    draftsList.querySelectorAll('[data-load]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const d = drafts[parseInt(btn.dataset.load, 10)];
        if (!d) return;
        invType.value = d.type; invNumber.value = d.number; invDate.value = d.date;
        invPayment.value = d.payment; invCustName.value = d.custName;
        invCustPhone.value = d.custPhone; invCustAddr.value = d.custAddr;
        invDiscount.value = d.discount || 0; invShipping.value = d.shipping || 0;
        invNotes.value = d.notes || ''; rows = d.rows || [];
        render();
        document.getElementById('invoiceSheet').scrollIntoView({ behavior: 'smooth' });
      });
    });
    draftsList.querySelectorAll('[data-rmdraft]').forEach((btn) => {
      btn.addEventListener('click', () => {
        drafts.splice(parseInt(btn.dataset.rmdraft, 10), 1);
        localStorage.setItem(DRAFTS_KEY, JSON.stringify(drafts));
        renderDrafts();
      });
    });
  }

  prodSearch.addEventListener('input', () => populateCatalog(prodSearch.value));
  addCatBtn.addEventListener('click', () => {
    const opt = prodSelect.options[prodSelect.selectedIndex];
    if (!opt || !opt.value) return;
    rows.push({ name: opt.value, qty: 1, price: Number(opt.dataset.price) || 0 });
    render();
  });
  addManBtn.addEventListener('click', () => {
    const nm = manName.value.trim();
    if (!nm) return alert('اكتب اسم الصنف أولاً.');
    rows.push({ name: nm, qty: Number(manQty.value) || 1, price: Number(manPrice.value) || 0 });
    manName.value = ''; manQty.value = '1'; manPrice.value = '';
    render();
  });

  [invType, invNumber, invDate, invPayment, invCustName, invCustPhone, invCustAddr, invDiscount, invShipping, invNotes].forEach((el) => {
    el.addEventListener('input', render);
  });

  printBtn.addEventListener('click', () => {
    render();
    window.print();
  });

  waBtn.addEventListener('click', () => {
    const subtotal = rows.reduce((s, r) => s + (Number(r.qty) || 0) * (Number(r.price) || 0), 0);
    const disc = Math.max(0, Number(invDiscount.value) || 0);
    const ship = Math.max(0, Number(invShipping.value) || 0);
    const total = Math.max(0, subtotal - disc + ship);
    const lines = rows.map((r, i) => `${i + 1}- ${r.name} × ${r.qty} = ${(r.qty * r.price)} ج.م`);
    const msg = `${invType.value} رقم ${invNumber.value}\nالتاريخ: ${invDate.value}\nالعميل: ${invCustName.value || 'عميل نقدي'}\n\nالأصناف:\n${lines.join('\n')}\n\nالمجموع: ${subtotal} ج.م${disc ? '\nالخصم: -' + disc + ' ج.م' : ''}${ship ? '\nالتوصيل: +' + ship + ' ج.م' : ''}\nالإجمالي النهائي: ${total} ج.م\nالدفع: ${invPayment.value}\n\n— عطارة كنوز الأرض (01115988939)`;
    const targetPhone = (invCustPhone.value || '').replace(/\D/g, '');
    const waTarget = targetPhone.length >= 10 ? (targetPhone.startsWith('0') ? '2' + targetPhone : targetPhone) : WA_PHONE;
    window.open(`https://wa.me/${waTarget}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  });

  saveBtn.addEventListener('click', () => {
    const subtotal = rows.reduce((s, r) => s + (Number(r.qty) || 0) * (Number(r.price) || 0), 0);
    const total = Math.max(0, subtotal - (Number(invDiscount.value) || 0) + (Number(invShipping.value) || 0));
    let drafts = [];
    try { drafts = JSON.parse(localStorage.getItem(DRAFTS_KEY) || '[]'); } catch (e) {}
    drafts.unshift({
      type: invType.value, number: invNumber.value, date: invDate.value,
      payment: invPayment.value, custName: invCustName.value, custPhone: invCustPhone.value,
      custAddr: invCustAddr.value, discount: Number(invDiscount.value) || 0,
      shipping: Number(invShipping.value) || 0, notes: invNotes.value,
      rows: rows.slice(), total
    });
    localStorage.setItem(DRAFTS_KEY, JSON.stringify(drafts.slice(0, 15)));
    renderDrafts();
    saveBtn.textContent = '✅ تم الحفظ';
    setTimeout(() => { saveBtn.textContent = '💾 حفظ مسودة'; }, 1500);
  });

  clearBtn.addEventListener('click', () => {
    rows = [];
    invNumber.value = 'KE-' + String(Math.floor(1000 + Math.random() * 9000));
    invCustName.value = ''; invCustPhone.value = ''; invCustAddr.value = '';
    invDiscount.value = 0; invShipping.value = 0;
    render();
  });

  populateCatalog('');
  render();
  renderDrafts();
})();
