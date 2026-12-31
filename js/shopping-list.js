(function () {
  const STORAGE_KEY = 'konooz_shopping_list_v1';
  const WA_PHONE = '201115988939';

  const QUICK_ITEMS = [
    ['أرز مصرى', '1 كيلو'], ['سكر أبيض', '1 كيلو'], ['زيت طعام', '1 لتر'],
    ['سمنة', '1 كيلو'], ['شاي العروسة', 'ربع كيلو'], ['فول تدميس', '1 كيلو'],
    ['عدس أصفر', 'نص كيلو'], ['مكرونة', '2 كيس'], ['دقيق أبيض', '1 كيلو'],
    ['كمون مطحون', '100 جرام'], ['فلفل أسود', '100 جرام'], ['ملح طعام', '1 كيس'],
    ['خل طعام', '1 زجاجة'], ['صابون وش', 'لفة'], ['مسحوق غسيل', '1 عبوة'],
    ['تمر هندي / سوبيا', '1 كيلو'], ['كركديه أسواني', 'ربع كيلو'], ['طحينة خام', '1 برطمان']
  ];

  const form = document.getElementById('shopAddForm');
  const nameInput = document.getElementById('shopItemName');
  const qtyInput = document.getElementById('shopItemQty');
  const quickChipsEl = document.getElementById('shopQuickChips');
  const filtersEl = document.getElementById('shopFilters');
  const listEl = document.getElementById('shopItemsList');
  const emptyEl = document.getElementById('shopEmptyState');
  const cntAll = document.getElementById('cntAll');
  const cntTodo = document.getElementById('cntTodo');
  const cntDone = document.getElementById('cntDone');
  const progressFill = document.getElementById('shopProgressFill');
  const clearDoneBtn = document.getElementById('shopClearDoneBtn');
  const copyBtn = document.getElementById('shopCopyBtn');
  const waBtn = document.getElementById('shopWhatsappBtn');

  let filter = 'all';
  let items = [];
  try {
    items = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (!Array.isArray(items)) {
      items = [
        { id: 1, name: 'سكر أبيض', qty: '2 كيلو', done: false },
        { id: 2, name: 'أرز مصرى', qty: '2 كيلو', done: false },
        { id: 3, name: 'كمون مطحون طازج', qty: '100 جرام', done: false }
      ];
    }
  } catch (e) {
    items = [];
  }

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch (e) {}
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function renderQuick() {
    quickChipsEl.innerHTML = QUICK_ITEMS.map(([name, qty], i) =>
      `<button type="button" class="shoplist-chip" data-qi="${i}">+ ${name}</button>`
    ).join('');
    quickChipsEl.querySelectorAll('.shoplist-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [name, qty] = QUICK_ITEMS[parseInt(btn.dataset.qi, 10)];
        addItem(name, qty);
      });
    });
  }

  function addItem(name, qty) {
    name = (name || '').trim();
    qty = (qty || '').trim();
    if (!name) return;
    const existing = items.find((x) => !x.done && x.name === name);
    if (existing) {
      if (qty) existing.qty = qty;
    } else {
      items.unshift({ id: Date.now() + Math.random(), name, qty, done: false });
    }
    save();
    render();
  }

  function render() {
    const total = items.length;
    const doneCnt = items.filter((x) => x.done).length;
    const todoCnt = total - doneCnt;
    cntAll.textContent = total;
    cntTodo.textContent = todoCnt;
    cntDone.textContent = doneCnt;
    progressFill.style.width = total ? Math.round((doneCnt / total) * 100) + '%' : '0%';

    const visible = items.filter((x) => filter === 'all' ? true : (filter === 'done' ? x.done : !x.done));
    emptyEl.hidden = visible.length > 0;
    listEl.innerHTML = visible.map((item) => `
      <li class="shoplist-row ${item.done ? 'is-done' : ''}" data-id="${item.id}">
        <label class="shoplist-check">
          <input type="checkbox" ${item.done ? 'checked' : ''} />
          <span class="shoplist-name">${escapeHtml(item.name)}</span>
          ${item.qty ? `<span class="shoplist-qty">${escapeHtml(item.qty)}</span>` : ''}
        </label>
        <button type="button" class="shoplist-del" aria-label="حذف">×</button>
      </li>
    `).join('');

    listEl.querySelectorAll('.shoplist-row').forEach((row) => {
      const id = row.dataset.id;
      row.querySelector('input[type="checkbox"]').addEventListener('change', (e) => {
        const it = items.find((x) => String(x.id) === id);
        if (it) { it.done = e.target.checked; save(); render(); }
      });
      row.querySelector('.shoplist-del').addEventListener('click', () => {
        items = items.filter((x) => String(x.id) !== id);
        save();
        render();
      });
    });
  }

  function buildText() {
    const pending = items.filter((x) => !x.done);
    const list = pending.length ? pending : items;
    if (!list.length) return '';
    const lines = list.map((x, i) => `${i + 1}- ${x.name}${x.qty ? ' (' + x.qty + ')' : ''}`);
    return `مرحباً عطارة كنوز الأرض،\nأريد تجهيز قائمة نواقص البيت التالية:\n\n${lines.join('\n')}\n\nيرجى تأكيد الإجمالي والتوصيل.`;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    addItem(nameInput.value, qtyInput.value);
    nameInput.value = '';
    qtyInput.value = '';
    nameInput.focus();
  });

  filtersEl.querySelectorAll('.story-filter-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      filtersEl.querySelectorAll('.story-filter-chip').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      filter = btn.dataset.filter;
      render();
    });
  });

  clearDoneBtn.addEventListener('click', () => {
    items = items.filter((x) => !x.done);
    save();
    render();
  });

  copyBtn.addEventListener('click', async () => {
    const txt = buildText();
    if (!txt) return alert('القائمة فارغة أولاً.');
    try {
      await navigator.clipboard.writeText(txt);
      copyBtn.textContent = '✅ تم النسخ!';
      setTimeout(() => { copyBtn.textContent = '📋 نسخ القائمة'; }, 1800);
    } catch (e) {
      prompt('انسخ القائمة:', txt);
    }
  });

  waBtn.addEventListener('click', () => {
    const txt = buildText();
    if (!txt) return alert('أضف صنفاً واحداً على الأقل لإرسال الطلب.');
    window.open(`https://wa.me/${WA_PHONE}?text=${encodeURIComponent(txt)}`, '_blank', 'noopener');
  });

  renderQuick();
  render();
})();
