/* ==========================================================================
   عطارة كنوز الأرض — المنطق التفاعلي للموقع والتطبيق (Vanilla JS)
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEYS = {
    cart: 'kunuz_cart_v1',
    wishlist: 'kunuz_wishlist_v1',
    orders: 'kunuz_orders_v1',
    coupon: 'kunuz_coupon_v1',
  };

  // الحالة العامة للمتجر
  const state = {
    department: 'all',
    category: 'all',
    search: '',
    sort: 'featured',
    selectedVariants: {}, // productId -> variantIndex
    cart: loadJSON(STORAGE_KEYS.cart, []),
    wishlist: loadJSON(STORAGE_KEYS.wishlist, []),
    orders: loadJSON(STORAGE_KEYS.orders, [...SAMPLE_ORDERS]),
    appliedCoupon: loadJSON(STORAGE_KEYS.coupon, null),
    selectedPayment: 'الدفع عند الاستلام',
    selectedGov: GOVERNORATES[0].name,
    phoneTab: 'home',
    deferredPrompt: null,
  };

  // أدوات مساعدة
  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* تجاهل أخطاء التخزين في الوضع الخاص */
    }
  }

  function fmtPrice(num) {
    const val = Number(num);
    const formatted = Number.isInteger(val)
      ? val.toLocaleString('en-US')
      : val.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 2 });
    return `${formatted} ${STORE_CONFIG.currency}`;
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function showToast(message) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'all 0.25s ease';
      setTimeout(() => toast.remove(), 260);
    }, 2800);
  }

  // =========================================================================
  // عرض القطاعات والأقسام وفلاتر المتجر
  // =========================================================================
  function renderDepartments() {
    const wrap = document.getElementById('deptTabs');
    if (!wrap || typeof DEPARTMENTS === 'undefined') return;
    wrap.innerHTML = DEPARTMENTS.map(
      (d) => `<button type="button" class="dept-tab ${state.department === d.id ? 'active' : ''}" data-dept="${d.id}">${escapeHtml(d.name)}</button>`
    ).join('');
    wrap.querySelectorAll('[data-dept]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.department = btn.getAttribute('data-dept');
        state.category = 'all';
        renderDepartments();
        renderCategories();
        renderProducts();
      });
    });
  }

  function renderCategories() {
    const grid = document.getElementById('categoriesGrid');
    const pills = document.getElementById('categoryPills');
    const showcaseCats = CATEGORIES.filter(
      (c) => c.id !== 'all' && (state.department === 'all' || c.department === state.department)
    );
    const pillCats = [
      CATEGORIES[0],
      ...showcaseCats,
    ];

    if (grid) {
      grid.innerHTML = showcaseCats
        .map(
          (cat) => `
          <button type="button" class="category-card ${state.category === cat.id ? 'active' : ''}"
            data-cat="${cat.id}" id="cat-card-${cat.id}">
            <div class="category-img-wrap">
              <img src="${cat.image}" alt="${escapeHtml(cat.name)}" loading="lazy" />
            </div>
            <div class="category-info">
              <h3>${escapeHtml(cat.name)}</h3>
              <span>${escapeHtml(cat.subtitle)}</span>
            </div>
          </button>`
        )
        .join('');
    }

    if (pills) {
      pills.innerHTML = pillCats.map(
        (cat) => `
        <button type="button" class="filter-pill ${state.category === cat.id ? 'active' : ''}"
          data-cat="${cat.id}" id="filter-pill-${cat.id}">
          ${escapeHtml(cat.shortName)}
        </button>`
      ).join('');
    }

    document.querySelectorAll('[data-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.category = btn.getAttribute('data-cat');
        renderCategories();
        renderProducts();
        if (btn.classList.contains('category-card')) {
          document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  function getFilteredProducts() {
    let list = [...PRODUCTS];
    if (state.department !== 'all') {
      const deptCatIds = new Set(CATEGORIES.filter((c) => c.department === state.department).map((c) => c.id));
      list = list.filter((p) => deptCatIds.has(p.category));
    }
    if (state.category !== 'all') {
      list = list.filter((p) => p.category === state.category);
    }
    const q = state.search.trim().toLowerCase();
    if (q) {
      list = list.filter((p) => {
        const catObj = CATEGORIES.find((c) => c.id === p.category);
        return (
          p.name.toLowerCase().includes(q) ||
          p.shortDesc.toLowerCase().includes(q) ||
          p.origin.toLowerCase().includes(q) ||
          (catObj && catObj.name.toLowerCase().includes(q))
        );
      });
    }

    if (state.sort === 'price-asc') {
      list.sort((a, b) => a.variants[0].price - b.variants[0].price);
    } else if (state.sort === 'price-desc') {
      list.sort((a, b) => b.variants[0].price - a.variants[0].price);
    } else if (state.sort === 'rating') {
      list.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
    } else {
      list.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
    }
    return list;
  }

  function renderProducts() {
    const grid = document.getElementById('productsGrid');
    const summary = document.getElementById('resultsSummary');
    if (!grid) return;

    const list = getFilteredProducts();
    const activeCatObj = CATEGORIES.find((c) => c.id === state.category);
    if (summary) {
      const countLabel =
        list.length === 1
          ? 'منتج واحد'
          : list.length === 2
          ? 'منتجين'
          : list.length <= 10
          ? `${list.length} منتجات`
          : `${list.length} منتجاً`;
      summary.textContent = `عرض ${countLabel}${state.category !== 'all' ? ` في قسم «${activeCatObj?.name}»` : ''}${state.search ? ` لنتائج البحث «${state.search}»` : ''}`;
    }

    if (!list.length) {
      grid.innerHTML = `
        <div class="empty-state">
          <h3>لم نعثر على منتجات مطابقة</h3>
          <p>جرّب البحث بكلمة أخرى أو تصفح جميع أقسام عطارة كنوز الأرض.</p>
          <button type="button" class="btn btn-primary btn-sm" id="resetFiltersBtn">عرض كل المنتجات</button>
        </div>`;
      document.getElementById('resetFiltersBtn')?.addEventListener('click', () => {
        state.department = 'all';
        state.category = 'all';
        state.search = '';
        const si = document.getElementById('searchInput');
        if (si) si.value = '';
        renderDepartments();
        renderCategories();
        renderProducts();
      });
      return;
    }

    grid.innerHTML = list
      .map((p) => {
        const vIdx = state.selectedVariants[p.id] ?? 0;
        const variant = p.variants[vIdx] || p.variants[0];
        const isFav = state.wishlist.includes(p.id);
        return `
        <article class="product-card" id="prod-${p.id}">
          <div class="product-media" data-quickview="${p.id}">
            <img src="${p.image}" alt="${escapeHtml(p.name)}" loading="lazy" />
            ${p.badge ? `<span class="product-badge ${p.badgeType || 'emerald'}">${escapeHtml(p.badge)}</span>` : ''}
            <button type="button" class="wishlist-toggle ${isFav ? 'active' : ''}" data-wish="${p.id}"
              aria-label="إضافة إلى المفضلة" id="wish-btn-${p.id}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
              </svg>
            </button>
          </div>
          <div class="product-body">
            <div class="product-origin-row">
              <span>${escapeHtml(p.origin)}</span>
              <span class="product-rating">★ ${p.rating.toFixed(1)} (${p.reviews})</span>
            </div>
            <h3 class="product-title" data-quickview="${p.id}">${escapeHtml(p.name)}</h3>
            <p class="product-short">${escapeHtml(p.shortDesc)}</p>
            <div class="variant-row">
              ${p.variants
                .map(
                  (v, idx) => `
                <button type="button" class="variant-chip ${idx === vIdx ? 'active' : ''}"
                  data-product-id="${p.id}" data-vidx="${idx}">
                  ${escapeHtml(v.label)}
                </button>`
                )
                .join('')}
            </div>
            <div class="product-footer">
              <div class="product-price">
                <strong>${variant.price}</strong>
                <span>${STORE_CONFIG.currency}</span>
              </div>
              <button type="button" class="add-btn" data-add="${p.id}" id="add-btn-${p.id}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                  <path d="M12 5v14M5 12h14"/>
                </svg>
                أضف للسلة
              </button>
            </div>
          </div>
        </article>`;
      })
      .join('');

    // أحداث البطاقات
    grid.querySelectorAll('.variant-chip').forEach((chip) => {
      chip.addEventListener('click', (e) => {
        e.stopPropagation();
        const pid = chip.getAttribute('data-product-id');
        const idx = Number(chip.getAttribute('data-vidx'));
        state.selectedVariants[pid] = idx;
        renderProducts();
      });
    });

    grid.querySelectorAll('[data-add]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const pid = btn.getAttribute('data-add');
        const p = PRODUCTS.find((x) => x.id === pid);
        if (!p) return;
        const vIdx = state.selectedVariants[pid] ?? 0;
        const v = p.variants[vIdx] || p.variants[0];
        addToCart({
          id: p.id,
          name: p.name,
          image: p.image,
          variant: v.label,
          price: v.price,
        });
      });
    });

    grid.querySelectorAll('[data-wish]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleWishlist(btn.getAttribute('data-wish'));
      });
    });

    grid.querySelectorAll('[data-quickview]').forEach((el) => {
      el.addEventListener('click', () => openQuickView(el.getAttribute('data-quickview')));
    });
  }

  // =========================================================================
  // السلة والكوبونات والمفضلة
  // =========================================================================
  function addToCart(item) {
    const key = `${item.id}::${item.variant}`;
    const existing = state.cart.find((x) => `${x.id}::${x.variant}` === key);
    if (existing) {
      existing.qty += 1;
    } else {
      state.cart.push({ ...item, qty: 1 });
    }
    saveJSON(STORAGE_KEYS.cart, state.cart);
    updateBadges();
    renderCart();
    showToast(`تمت إضافة «${item.name}» (${item.variant}) للسلة`);
  }

  function changeCartQty(key, delta) {
    const idx = state.cart.findIndex((x) => `${x.id}::${x.variant}` === key);
    if (idx === -1) return;
    state.cart[idx].qty += delta;
    if (state.cart[idx].qty <= 0) {
      state.cart.splice(idx, 1);
    }
    saveJSON(STORAGE_KEYS.cart, state.cart);
    updateBadges();
    renderCart();
  }

  function removeCartItem(key) {
    state.cart = state.cart.filter((x) => `${x.id}::${x.variant}` !== key);
    saveJSON(STORAGE_KEYS.cart, state.cart);
    updateBadges();
    renderCart();
  }

  function getCartTotals() {
    const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const couponInfo = state.appliedCoupon ? STORE_CONFIG.coupons[state.appliedCoupon] : null;
    const discount = couponInfo ? Math.round((subtotal * couponInfo.discountPercent) / 100) : 0;
    const afterDiscount = Math.max(0, subtotal - discount);
    const gov = GOVERNORATES.find((g) => g.name === state.selectedGov) || GOVERNORATES[0];
    const freeShip = afterDiscount >= STORE_CONFIG.freeShippingThreshold || subtotal === 0;
    const shipping = freeShip ? 0 : gov.fee;
    const total = afterDiscount + shipping;
    return { subtotal, discount, afterDiscount, shipping, freeShip, total, gov, couponInfo };
  }

  function updateBadges() {
    const totalQty = state.cart.reduce((sum, i) => sum + i.qty, 0);
    const wishCount = state.wishlist.length;

    const headerCartBadge = document.getElementById('cartBadge');
    const mobileCartBadge = document.getElementById('mobileCartBadge');
    const wishBadge = document.getElementById('wishBadge');

    if (headerCartBadge) {
      headerCartBadge.textContent = totalQty;
      headerCartBadge.classList.toggle('hidden', totalQty === 0);
    }
    if (mobileCartBadge) {
      mobileCartBadge.textContent = totalQty;
      mobileCartBadge.classList.toggle('hidden', totalQty === 0);
    }
    if (wishBadge) {
      wishBadge.textContent = wishCount;
      wishBadge.classList.toggle('hidden', wishCount === 0);
    }
  }

  function renderCart() {
    const body = document.getElementById('cartDrawerBody');
    const footer = document.getElementById('cartDrawerFooter');
    const shipBox = document.getElementById('shippingProgress');
    if (!body || !footer) return;

    const totals = getCartTotals();
    const remain = Math.max(0, STORE_CONFIG.freeShippingThreshold - totals.afterDiscount);
    const pct = Math.min(100, (totals.afterDiscount / STORE_CONFIG.freeShippingThreshold) * 100);

    if (shipBox) {
      if (state.cart.length === 0) {
        shipBox.innerHTML = `شحن مجاني للطلبات فوق <strong>${fmtPrice(STORE_CONFIG.freeShippingThreshold)}</strong>`;
      } else if (remain === 0) {
        shipBox.innerHTML = `🎉 مبروك! حصلت على <strong>شحن مجاني</strong> لطلبك!
          <div class="progress-track"><div class="progress-fill" style="width:100%"></div></div>`;
      } else {
        shipBox.innerHTML = `أضف منتجات بقيمة <strong>${fmtPrice(remain)}</strong> للحصول على شحن مجاني
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>`;
      }
    }

    if (state.cart.length === 0) {
      body.innerHTML = `
        <div style="text-align:center; padding:3rem 1rem;">
          <div style="font-size:2.4rem; margin-bottom:0.75rem;">🧺</div>
          <h4 style="font-family:var(--font-display); font-size:1.4rem; color:var(--emerald); margin-bottom:0.35rem;">سلة التسوق فارغة حالياً</h4>
          <p style="font-size:0.9rem; color:var(--ink-muted); margin-bottom:1.25rem;">اكتشف أجود البهارات والأعشاب الطبيعية والزيوت المعصورة على البارد.</p>
          <button type="button" class="btn btn-primary btn-sm" id="browseFromCartBtn">تصفح المتجر</button>
        </div>`;
      footer.innerHTML = '';
      document.getElementById('browseFromCartBtn')?.addEventListener('click', () => {
        closeAllOverlays();
        document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
      });
      return;
    }

    body.innerHTML = state.cart
      .map((item) => {
        const key = `${item.id}::${item.variant}`;
        return `
        <div class="cart-item">
          <img src="${item.image}" alt="${escapeHtml(item.name)}" />
          <div class="cart-item-info">
            <h4>${escapeHtml(item.name)}</h4>
            <div class="cart-item-variant">${escapeHtml(item.variant)} • ${fmtPrice(item.price)}</div>
            <div class="cart-item-bottom">
              <div class="qty-control">
                <button type="button" data-qty-minus="${escapeHtml(key)}" aria-label="إنقاص">−</button>
                <span>${item.qty}</span>
                <button type="button" data-qty-plus="${escapeHtml(key)}" aria-label="زيادة">+</button>
              </div>
              <strong style="color:var(--emerald); font-size:0.96rem;">${fmtPrice(item.price * item.qty)}</strong>
            </div>
            <button type="button" class="remove-item-btn" data-remove="${escapeHtml(key)}">حذف من السلة</button>
          </div>
        </div>`;
      })
      .join('');

    body.querySelectorAll('[data-qty-plus]').forEach((b) =>
      b.addEventListener('click', () => changeCartQty(b.getAttribute('data-qty-plus'), 1))
    );
    body.querySelectorAll('[data-qty-minus]').forEach((b) =>
      b.addEventListener('click', () => changeCartQty(b.getAttribute('data-qty-minus'), -1))
    );
    body.querySelectorAll('[data-remove]').forEach((b) =>
      b.addEventListener('click', () => removeCartItem(b.getAttribute('data-remove')))
    );

    footer.innerHTML = `
      <div class="coupon-row">
        <input type="text" id="couponInput" placeholder="كود الخصم (جرّب KUNUZ10)" value="${state.appliedCoupon || ''}" />
        <button type="button" class="btn btn-outline btn-sm" id="applyCouponBtn">تطبيق</button>
      </div>
      ${state.appliedCoupon && totals.couponInfo ? `<div style="font-size:0.78rem; color:var(--emerald); margin:-0.5rem 0 0.7rem; font-weight:700;">✓ تم تفعيل ${state.appliedCoupon}: ${totals.couponInfo.label}</div>` : ''}
      <div class="summary-row"><span>المجموع الفرعي</span><strong>${fmtPrice(totals.subtotal)}</strong></div>
      ${totals.discount > 0 ? `<div class="summary-row discount"><span>الخصم (${state.appliedCoupon})</span><strong>− ${fmtPrice(totals.discount)}</strong></div>` : ''}
      <div class="summary-row"><span>الشحن التقديري (${totals.gov.name})</span><strong>${totals.freeShip ? 'مجاني' : fmtPrice(totals.shipping)}</strong></div>
      <div class="summary-row total"><span>الإجمالي</span><strong>${fmtPrice(totals.total)}</strong></div>
      <button type="button" class="btn btn-primary btn-block" id="openCheckoutBtn">إتمام الطلب الآن</button>
    `;

    document.getElementById('applyCouponBtn')?.addEventListener('click', () => {
      const code = (document.getElementById('couponInput')?.value || '').trim().toUpperCase();
      if (!code) {
        state.appliedCoupon = null;
        saveJSON(STORAGE_KEYS.coupon, null);
        renderCart();
        return;
      }
      if (STORE_CONFIG.coupons[code]) {
        state.appliedCoupon = code;
        saveJSON(STORAGE_KEYS.coupon, code);
        showToast(`تم تفعيل كود الخصم ${code} بنجاح!`);
      } else {
        showToast('كود الخصم غير صالح. جرّب KUNUZ10 أو WELCOME15');
      }
      renderCart();
    });

    document.getElementById('openCheckoutBtn')?.addEventListener('click', openCheckoutModal);
  }

  function toggleWishlist(productId) {
    const idx = state.wishlist.indexOf(productId);
    if (idx === -1) {
      state.wishlist.push(productId);
      showToast('تمت الإضافة إلى قائمة المفضلة');
    } else {
      state.wishlist.splice(idx, 1);
      showToast('تمت الإزالة من المفضلة');
    }
    saveJSON(STORAGE_KEYS.wishlist, state.wishlist);
    updateBadges();
    renderProducts();
    renderWishlistDrawer();
  }

  function renderWishlistDrawer() {
    const body = document.getElementById('wishDrawerBody');
    if (!body) return;
    if (!state.wishlist.length) {
      body.innerHTML = `<div style="text-align:center; padding:3rem 1rem; color:var(--ink-muted);">
        <div style="font-size:2.2rem; margin-bottom:0.6rem;">🌿</div>
        <p>قائمة المفضلة فارغة حالياً. اضغط على القلب في أي منتج لحفظه هنا.</p>
      </div>`;
      return;
    }

    const items = PRODUCTS.filter((p) => state.wishlist.includes(p.id));
    body.innerHTML = items
      .map(
        (p) => `
      <div class="cart-item">
        <img src="${p.image}" alt="${escapeHtml(p.name)}" />
        <div class="cart-item-info">
          <h4>${escapeHtml(p.name)}</h4>
          <div class="cart-item-variant">${escapeHtml(p.origin)} • يبدأ من ${fmtPrice(p.variants[0].price)}</div>
          <div style="display:flex; gap:0.5rem; margin-top:0.4rem;">
            <button type="button" class="btn btn-primary btn-sm" style="padding:0.35rem 0.8rem; font-size:0.78rem;" data-wish-add="${p.id}">أضف للسلة</button>
            <button type="button" class="remove-item-btn" style="margin-top:0;" data-wish-rm="${p.id}">إزالة</button>
          </div>
        </div>
      </div>`
      )
      .join('');

    body.querySelectorAll('[data-wish-add]').forEach((b) =>
      b.addEventListener('click', () => {
        const p = PRODUCTS.find((x) => x.id === b.getAttribute('data-wish-add'));
        if (p) addToCart({ id: p.id, name: p.name, image: p.image, variant: p.variants[0].label, price: p.variants[0].price });
      })
    );
    body.querySelectorAll('[data-wish-rm]').forEach((b) =>
      b.addEventListener('click', () => toggleWishlist(b.getAttribute('data-wish-rm')))
    );
  }

  // =========================================================================
  // النوافذ المنبثقة: تفاصيل المنتج، الوصفات، إتمام الطلب
  // =========================================================================
  function openBackdrop() {
    document.getElementById('backdrop')?.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeAllOverlays() {
    document.getElementById('backdrop')?.classList.remove('open');
    document.querySelectorAll('.drawer.open, .modal.open').forEach((el) => el.classList.remove('open'));
    document.body.style.overflow = '';
  }

  function openDrawer(id) {
    closeAllOverlays();
    document.getElementById(id)?.classList.add('open');
    openBackdrop();
  }

  function openModal(id) {
    closeAllOverlays();
    document.getElementById(id)?.classList.add('open');
    openBackdrop();
  }

  function openQuickView(productId) {
    const p = PRODUCTS.find((x) => x.id === productId);
    if (!p) return;
    const modalBody = document.getElementById('quickViewBody');
    const modalTitle = document.getElementById('quickViewTitle');
    if (!modalBody) return;

    let selectedIdx = state.selectedVariants[p.id] ?? 0;

    function draw() {
      const v = p.variants[selectedIdx];
      modalTitle.textContent = p.name;
      modalBody.innerHTML = `
        <div class="quickview-grid">
          <div class="quickview-img">
            <img src="${p.image}" alt="${escapeHtml(p.name)}" />
          </div>
          <div>
            <div style="font-size:0.84rem; color:var(--gold); font-weight:700; margin-bottom:0.35rem;">${escapeHtml(p.origin)} • ★ ${p.rating} (${p.reviews} تقييم)</div>
            <p style="font-size:0.95rem; color:var(--ink-secondary); margin-bottom:0.9rem;">${escapeHtml(p.shortDesc)}</p>
            <div style="font-size:0.85rem; font-weight:700; color:var(--emerald); margin-bottom:0.45rem;">اختر الحجم أو الوزن:</div>
            <div class="variant-row" style="margin-bottom:1rem;">
              ${p.variants
                .map(
                  (vr, idx) => `
                <button type="button" class="variant-chip ${idx === selectedIdx ? 'active' : ''}" data-qv-idx="${idx}">
                  ${escapeHtml(vr.label)} — ${fmtPrice(vr.price)}
                </button>`
                )
                .join('')}
            </div>
            <div style="font-size:1.55rem; font-weight:800; color:var(--emerald); margin-bottom:0.75rem;">${fmtPrice(v.price)}</div>
            <ul class="qv-benefits">
              ${p.benefits.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
            </ul>
            <div class="qv-usage"><strong>طريقة الاستخدام:</strong> ${escapeHtml(p.usage)}</div>
            <button type="button" class="btn btn-primary btn-block" id="qvAddBtn">إضافة للسلة — ${fmtPrice(v.price)}</button>
          </div>
        </div>`;

      modalBody.querySelectorAll('[data-qv-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedIdx = Number(btn.getAttribute('data-qv-idx'));
          state.selectedVariants[p.id] = selectedIdx;
          draw();
          renderProducts();
        });
      });

      document.getElementById('qvAddBtn')?.addEventListener('click', () => {
        addToCart({ id: p.id, name: p.name, image: p.image, variant: v.label, price: v.price });
        closeAllOverlays();
      });
    }

    draw();
    openModal('quickViewModal');
  }

  function renderRecipes() {
    const grid = document.getElementById('recipesGrid');
    if (!grid) return;
    grid.innerHTML = RECIPES.map(
      (r) => `
      <article class="recipe-card">
        <div class="recipe-media"><img src="${r.image}" alt="${escapeHtml(r.title)}" loading="lazy" /></div>
        <div class="recipe-body">
          <div class="recipe-meta">
            <span>${escapeHtml(r.tag)}</span>
            <span>⏱ ${escapeHtml(r.time)}</span>
          </div>
          <h3>${escapeHtml(r.title)}</h3>
          <p>${escapeHtml(r.summary)}</p>
          <button type="button" class="recipe-link" data-recipe="${r.id}">اقرأ الوصفة وتسوق مكوناتها ←</button>
        </div>
      </article>`
    ).join('');

    grid.querySelectorAll('[data-recipe]').forEach((btn) => {
      btn.addEventListener('click', () => openRecipeModal(btn.getAttribute('data-recipe')));
    });
  }

  function openRecipeModal(recipeId) {
    const r = RECIPES.find((x) => x.id === recipeId);
    if (!r) return;
    const title = document.getElementById('recipeModalTitle');
    const body = document.getElementById('recipeModalBody');
    if (!title || !body) return;

    title.textContent = r.title;
    const linked = PRODUCTS.filter((p) => r.linkedProductIds.includes(p.id));
    body.innerHTML = `
      <img src="${r.image}" alt="${escapeHtml(r.title)}" style="width:100%; height:240px; object-fit:cover; border-radius:16px; margin-bottom:1.25rem;" />
      <h4 style="color:var(--emerald); font-size:1.05rem; margin-bottom:0.5rem;">المكونات الطبيعية:</h4>
      <ul class="qv-benefits" style="margin-top:0;">
        ${r.ingredients.map((i) => `<li>${escapeHtml(i)}</li>`).join('')}
      </ul>
      <h4 style="color:var(--emerald); font-size:1.05rem; margin-bottom:0.5rem;">خطوات التحضير:</h4>
      <ol style="padding-right:1.25rem; color:var(--ink-secondary); font-size:0.92rem; display:flex; flex-direction:column; gap:0.45rem; margin-bottom:1.35rem;">
        ${r.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
      </ol>
      <h4 style="color:var(--emerald); font-size:1rem; margin-bottom:0.6rem;">اطلب مكونات الوصفة مباشرة:</h4>
      <div style="display:flex; flex-direction:column; gap:0.6rem;">
        ${linked
          .map(
            (p) => `
          <div style="display:flex; align-items:center; justify-content:space-between; gap:0.75rem; padding:0.65rem 0.85rem; background:var(--bg-ivory); border:1px solid var(--border); border-radius:12px;">
            <div style="display:flex; align-items:center; gap:0.65rem;">
              <img src="${p.image}" alt="${escapeHtml(p.name)}" style="width:46px; height:46px; border-radius:10px; object-fit:cover;" />
              <div>
                <strong style="font-size:0.88rem; color:var(--emerald); display:block;">${escapeHtml(p.name)}</strong>
                <span style="font-size:0.78rem; color:var(--ink-muted);">${p.variants[0].label} — ${fmtPrice(p.variants[0].price)}</span>
              </div>
            </div>
            <button type="button" class="btn btn-primary btn-sm" data-recipe-add="${p.id}">أضف</button>
          </div>`
          )
          .join('')}
      </div>`;

    body.querySelectorAll('[data-recipe-add]').forEach((b) => {
      b.addEventListener('click', () => {
        const p = PRODUCTS.find((x) => x.id === b.getAttribute('data-recipe-add'));
        if (p) addToCart({ id: p.id, name: p.name, image: p.image, variant: p.variants[0].label, price: p.variants[0].price });
      });
    });

    openModal('recipeModal');
  }

  function openCheckoutModal() {
    if (!state.cart.length) {
      showToast('أضف منتجات للسلة أولاً لإتمام الطلب');
      return;
    }
    const body = document.getElementById('checkoutBody');
    const title = document.getElementById('checkoutTitle');
    if (!body) return;
    title.textContent = 'إتمام الطلب وتأكيد الشحن';

    const payments = [
      { id: 'الدفع عند الاستلام', icon: '💵', label: 'الدفع عند الاستلام' },
      { id: 'فودافون كاش', icon: '📱', label: 'فودافون كاش' },
      { id: 'إنستاباي InstaPay', icon: '⚡', label: 'إنستاباي InstaPay' },
      { id: 'بطاقة بنكية', icon: '💳', label: 'بطاقة بنكية' },
    ];

    const totals = getCartTotals();

    body.innerHTML = `
      <form id="checkoutForm">
        <div class="form-grid">
          <div class="form-group">
            <label for="custName">الاسم الكامل *</label>
            <input id="custName" required placeholder="مثال: محمد أحمد علي" />
          </div>
          <div class="form-group">
            <label for="custPhone">رقم الموبايل (واتساب) *</label>
            <input id="custPhone" required type="tel" pattern="^01[0-9]{9}$" placeholder="01012345678" />
          </div>
          <div class="form-group">
            <label for="custGov">المحافظة *</label>
            <select id="custGov">
              ${GOVERNORATES.map(
                (g) => `<option value="${g.name}" ${g.name === state.selectedGov ? 'selected' : ''}>${g.name} (${g.fee} ج.م — ${g.eta})</option>`
              ).join('')}
            </select>
          </div>
          <div class="form-group">
            <label for="custCity">المدينة / المنطقة *</label>
            <input id="custCity" required placeholder="مثال: مصر الجديدة / سموحة" />
          </div>
          <div class="form-group full">
            <label for="custAddress">العنوان التفصيلي *</label>
            <input id="custAddress" required placeholder="اسم الشارع، رقم العمارة، الدور، الشقة" />
          </div>
          <div class="form-group full">
            <label>طريقة الدفع المفضلة</label>
            <div class="payment-options">
              ${payments
                .map(
                  (pm) => `
                <button type="button" class="payment-card ${state.selectedPayment === pm.id ? 'selected' : ''}" data-pay="${pm.id}">
                  <span>${pm.icon}</span>
                  <span>${pm.label}</span>
                </button>`
                )
                .join('')}
            </div>
          </div>
          <div class="form-group full">
            <label for="custNotes">ملاحظات إضافية (اختياري)</label>
            <textarea id="custNotes" rows="2" placeholder="مثال: يُفضّل الطحن الناعم أو الاتصال قبل الوصول"></textarea>
          </div>
        </div>

        <div id="checkoutSummaryBox" style="margin-top:1.25rem; padding:1rem; background:var(--bg-ivory); border:1px solid var(--border); border-radius:14px;">
          ${buildCheckoutSummaryHtml(totals)}
        </div>

        <button type="submit" class="btn btn-primary btn-block" style="margin-top:1.15rem;">تأكيد الطلب الآن</button>
      </form>`;

    body.querySelectorAll('[data-pay]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedPayment = btn.getAttribute('data-pay');
        body.querySelectorAll('[data-pay]').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
      });
    });

    document.getElementById('custGov')?.addEventListener('change', (e) => {
      state.selectedGov = e.target.value;
      const box = document.getElementById('checkoutSummaryBox');
      if (box) box.innerHTML = buildCheckoutSummaryHtml(getCartTotals());
    });

    document.getElementById('checkoutForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('custName').value.trim();
      const phone = document.getElementById('custPhone').value.trim();
      const gov = document.getElementById('custGov').value;
      const city = document.getElementById('custCity').value.trim();
      const address = document.getElementById('custAddress').value.trim();
      const notes = document.getElementById('custNotes').value.trim();
      const finalTotals = getCartTotals();

      const orderId = `KE-${Math.floor(1100 + Math.random() * 8800)}`;
      const newOrder = {
        id: orderId,
        date: new Date().toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' }),
        customerName: name,
        phone,
        governorate: gov,
        address: `${city}، ${address}`,
        notes,
        paymentMethod: state.selectedPayment,
        statusIndex: 0,
        items: state.cart.map((i) => ({ name: i.name, variant: i.variant, qty: i.qty, price: i.price })),
        subtotal: finalTotals.subtotal,
        discount: finalTotals.discount,
        shipping: finalTotals.shipping,
        total: finalTotals.total,
      };

      state.orders.unshift(newOrder);
      saveJSON(STORAGE_KEYS.orders, state.orders);
      state.cart = [];
      state.appliedCoupon = null;
      saveJSON(STORAGE_KEYS.cart, []);
      saveJSON(STORAGE_KEYS.coupon, null);
      updateBadges();
      renderCart();
      renderRecentOrderChips();
      showTrackingResult(orderId);

      const waMsg = encodeURIComponent(
        `مرحباً عطارة كنوز الأرض، أود تأكيد طلبي رقم ${orderId} باسم ${name} — الإجمالي: ${fmtPrice(newOrder.total)} (${gov}).`
      );
      title.textContent = 'تم استلام طلبك بنجاح';
      body.innerHTML = `
        <div class="order-confirm-box">
          <div class="confirm-icon">✓</div>
          <h4 style="font-family:var(--font-display); font-size:1.65rem; color:var(--emerald);">شكراً لاختيارك عطارة كنوز الأرض</h4>
          <p style="color:var(--ink-muted); font-size:0.95rem;">سنبدأ تجهيز وتعبئة منتجاتك طازجة والتواصل معك عبر الرقم ${escapeHtml(phone)}.</p>
          <div class="order-id-pill">رقم الطلب: ${orderId}</div>
          <div style="text-align:right; background:var(--bg-ivory); padding:1rem; border-radius:12px; border:1px solid var(--border); font-size:0.88rem; margin-bottom:1.25rem;">
            <div><strong>المحافظة:</strong> ${escapeHtml(gov)} (${finalTotals.gov.eta})</div>
            <div><strong>طريقة الدفع:</strong> ${escapeHtml(newOrder.paymentMethod)}</div>
            <div><strong>الإجمالي:</strong> ${fmtPrice(newOrder.total)}</div>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:0.75rem; justify-content:center;">
            <a class="btn btn-primary" href="https://wa.me/${STORE_CONFIG.whatsappPhone}?text=${waMsg}" target="_blank" rel="noopener">إرسال التأكيد عبر واتساب</a>
            <button type="button" class="btn btn-outline" id="trackNowAfterOrder">تتبع حالة الطلب</button>
          </div>
        </div>`;

      document.getElementById('trackNowAfterOrder')?.addEventListener('click', () => {
        closeAllOverlays();
        document.getElementById('track')?.scrollIntoView({ behavior: 'smooth' });
      });
    });

    openModal('checkoutModal');
  }

  function buildCheckoutSummaryHtml(t) {
    return `
      <div class="summary-row"><span>عدد المنتجات</span><strong>${state.cart.reduce((s, i) => s + i.qty, 0)} قطعة</strong></div>
      <div class="summary-row"><span>المجموع الفرعي</span><strong>${fmtPrice(t.subtotal)}</strong></div>
      ${t.discount > 0 ? `<div class="summary-row discount"><span>خصم (${state.appliedCoupon})</span><strong>− ${fmtPrice(t.discount)}</strong></div>` : ''}
      <div class="summary-row"><span>الشحن (${t.gov.name} • ${t.gov.eta})</span><strong>${t.freeShip ? 'مجاني' : fmtPrice(t.shipping)}</strong></div>
      <div class="summary-row total" style="margin-bottom:0;"><span>الإجمالي المستحق</span><strong>${fmtPrice(t.total)}</strong></div>`;
  }

  // =========================================================================
  // تتبع الطلبات
  // =========================================================================
  function renderRecentOrderChips() {
    const row = document.getElementById('recentOrdersChips');
    if (!row) return;
    const recent = state.orders.slice(0, 4);
    if (!recent.length) {
      row.innerHTML = '';
      return;
    }
    row.innerHTML = `<span>طلبات محفوظة لتجربة التتبع:</span> ${recent
      .map((o) => `<button type="button" class="order-chip" data-track-id="${o.id}">${o.id}</button>`)
      .join('')}`;
    row.querySelectorAll('[data-track-id]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.getAttribute('data-track-id');
        const inp = document.getElementById('trackingInput');
        if (inp) inp.value = id;
        showTrackingResult(id);
      });
    });
  }

  function showTrackingResult(rawId) {
    const box = document.getElementById('trackingResult');
    if (!box) return;
    const id = (rawId || '').trim().toUpperCase().replace('#', '');
    const order = state.orders.find((o) => o.id.toUpperCase() === id);
    if (!order) {
      box.innerHTML = `<div style="text-align:center; padding:1.5rem; color:var(--ink-muted);">
        لم نجد طلباً برقم «${escapeHtml(rawId)}». جرّب الكود <strong>KE-1042</strong> أو أكمل طلباً جديداً من المتجر.
      </div>`;
      return;
    }

    box.innerHTML = `
      <div class="tracking-meta-grid">
        <div><span>رقم الطلب</span><strong>#${escapeHtml(order.id)}</strong></div>
        <div><span>العميل والمحافظة</span><strong>${escapeHtml(order.customerName)} — ${escapeHtml(order.governorate)}</strong></div>
        <div><span>تاريخ الطلب</span><strong>${escapeHtml(order.date)}</strong></div>
        <div><span>الإجمالي وطريقة الدفع</span><strong>${fmtPrice(order.total)} • ${escapeHtml(order.paymentMethod)}</strong></div>
      </div>
      <div class="order-timeline">
        ${ORDER_STEPS.map((st, idx) => {
          const cls = idx < order.statusIndex ? 'done' : idx === order.statusIndex ? 'done current' : '';
          return `
          <div class="timeline-step ${cls}">
            <div class="timeline-dot">${idx <= order.statusIndex ? '✓' : idx + 1}</div>
            <h4>${st.title}</h4>
            <p>${st.desc}</p>
          </div>`;
        }).join('')}
      </div>
      <div style="margin-top:1.25rem; padding-top:1rem; border-top:1px solid var(--border); font-size:0.86rem; color:var(--ink-secondary);">
        <strong>محتويات الطلب:</strong>
        ${order.items.map((i) => `${escapeHtml(i.name)} (${escapeHtml(i.variant)} × ${i.qty})`).join(' • ')}
      </div>`;
  }

  // =========================================================================
  // محاكي شاشة تطبيق الهاتف التفاعلي
  // =========================================================================
  function renderPhonePreview() {
    const body = document.getElementById('phoneScreenBody');
    if (!body) return;

    document.querySelectorAll('.phone-tab').forEach((tab) => {
      tab.classList.toggle('active', tab.getAttribute('data-ptab') === state.phoneTab);
    });

    if (state.phoneTab === 'home') {
      const top = PRODUCTS.filter((p) => p.isFeatured).slice(0, 4);
      body.innerHTML = `
        <div class="phone-banner">
          <img src="assets/images/hero-apothecary.jpg" alt="عرض التطبيق" />
          <div class="phone-banner-overlay">
            <strong>خصم 15% على أول طلب</strong>
            <span>استخدم الكود WELCOME15</span>
          </div>
        </div>
        <div style="font-size:0.78rem; font-weight:700; color:var(--emerald); margin-bottom:0.5rem;">الأكثر مبيعاً الآن</div>
        <div class="phone-mini-grid">
          ${top
            .map(
              (p) => `
            <div class="phone-mini-card">
              <img src="${p.image}" alt="${escapeHtml(p.name)}" />
              <div class="phone-mini-card-body">
                <strong>${escapeHtml(p.name)}</strong>
                <span class="pm-price">${fmtPrice(p.variants[0].price)}</span>
              </div>
            </div>`
            )
            .join('')}
        </div>`;
    } else if (state.phoneTab === 'cats') {
      body.innerHTML = CATEGORIES.filter((c) => c.id !== 'all')
        .map(
          (c) => `
        <div class="phone-list-card">
          <img src="${c.image}" alt="${escapeHtml(c.name)}" />
          <div>
            <strong>${escapeHtml(c.name)}</strong>
            <span>${escapeHtml(c.subtitle)} • ${c.count} منتجات</span>
          </div>
        </div>`
        )
        .join('');
    } else if (state.phoneTab === 'offers') {
      body.innerHTML = `
        <div class="phone-banner" style="height:130px;">
          <img src="assets/images/honey.jpg" alt="بوكس المناعة" />
          <div class="phone-banner-overlay">
            <strong>${escapeHtml(BUNDLE_DEAL.name)}</strong>
            <span>${fmtPrice(BUNDLE_DEAL.price)} بدلاً من ${fmtPrice(BUNDLE_DEAL.oldPrice)}</span>
          </div>
        </div>
        <div class="phone-list-card" style="justify-content:space-between;">
          <div>
            <strong>كود KUNUZ10</strong>
            <span>خصم 10% على جميع الأقسام</span>
          </div>
          <span style="background:var(--gold-soft); color:var(--emerald); font-weight:800; padding:0.2rem 0.5rem; border-radius:8px; font-size:0.7rem;">فعّال</span>
        </div>
        <div class="phone-list-card" style="justify-content:space-between;">
          <div>
            <strong>كود WELCOME15</strong>
            <span>خصم 15% لمستخدمي التطبيق</span>
          </div>
          <span style="background:var(--emerald-tint); color:var(--emerald); font-weight:800; padding:0.2rem 0.5rem; border-radius:8px; font-size:0.7rem;">جديد</span>
        </div>`;
    } else {
      body.innerHTML = state.orders
        .slice(0, 3)
        .map(
          (o) => `
        <div class="phone-list-card" style="flex-direction:column; align-items:flex-start;">
          <div style="display:flex; width:100%; justify-content:space-between; align-items:center;">
            <strong>طلب #${escapeHtml(o.id)}</strong>
            <span style="color:var(--gold); font-weight:700;">${ORDER_STEPS[o.statusIndex]?.title || 'قيد التجهيز'}</span>
          </div>
          <span>${escapeHtml(o.date)} • ${fmtPrice(o.total)}</span>
        </div>`
        )
        .join('');
    }
  }

  // =========================================================================
  // PWA Service Worker & تثبيت التطبيق على الهاتف
  // =========================================================================
  function initPWA() {
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      const hadController = Boolean(navigator.serviceWorker.controller);
      let reloading = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!hadController || reloading) return;
        reloading = true;
        window.location.reload();
      });
      navigator.serviceWorker
        .register('./sw.js?v=16', { updateViaCache: 'none' })
        .then((reg) => {
          reg.update().catch(() => {});
        })
        .catch(() => {});
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      state.deferredPrompt = e;
      document.querySelectorAll('.js-install-app').forEach((btn) => {
        btn.setAttribute('data-ready', 'true');
      });
    });

    document.querySelectorAll('.js-install-app').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (state.deferredPrompt) {
          state.deferredPrompt.prompt();
          const { outcome } = await state.deferredPrompt.userChoice;
          if (outcome === 'accepted') {
            showToast('جاري تثبيت تطبيق عطارة كنوز الأرض على جهازك!');
          }
          state.deferredPrompt = null;
        } else {
          openModal('installGuideModal');
        }
      });
    });
  }

  // =========================================================================
  // تهيئة الصفحة والأحداث
  // =========================================================================
  function init() {
    renderDepartments();
    renderCategories();
    renderProducts();
    renderRecipes();
    renderCart();
    renderWishlistDrawer();
    renderRecentOrderChips();
    showTrackingResult('KE-1042');
    renderPhonePreview();
    updateBadges();
    initPWA();

    // تفاعل الهيدر عند التمرير
    const header = document.getElementById('siteHeader');
    window.addEventListener(
      'scroll',
      () => header?.classList.toggle('scrolled', window.scrollY > 18),
      { passive: true }
    );

    // البحث والترتيب
    document.getElementById('searchInput')?.addEventListener('input', (e) => {
      state.search = e.target.value;
      renderProducts();
    });
    document.getElementById('sortSelect')?.addEventListener('change', (e) => {
      state.sort = e.target.value;
      renderProducts();
    });

    // نسخ الكوبون من الشريط العلوي
    document.getElementById('copyTopCoupon')?.addEventListener('click', () => {
      navigator.clipboard?.writeText('KUNUZ10').catch(() => {});
      state.appliedCoupon = 'KUNUZ10';
      saveJSON(STORAGE_KEYS.coupon, 'KUNUZ10');
      renderCart();
      showToast('تم نسخ وتفعيل كود الخصم KUNUZ10 (خصم 10%)!');
    });

    // عرض البوكس الحصري
    document.getElementById('addBundleBtn')?.addEventListener('click', () => {
      addToCart({
        id: BUNDLE_DEAL.id,
        name: BUNDLE_DEAL.name,
        image: BUNDLE_DEAL.image,
        variant: BUNDLE_DEAL.variantLabel,
        price: BUNDLE_DEAL.price,
      });
      openDrawer('cartDrawer');
    });

    // تتبع الطلب
    document.getElementById('trackingForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      showTrackingResult(document.getElementById('trackingInput')?.value);
    });

    // طلبات الجملة للمطاعم والمحلات عبر واتساب
    document.getElementById('wholesaleForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('wsName').value.trim();
      const business = document.getElementById('wsBusiness').value.trim();
      const gov = document.getElementById('wsGov').value.trim();
      const phone = document.getElementById('wsPhone').value.trim();
      const items = document.getElementById('wsItems').value.trim();
      const msg = encodeURIComponent(
        `مرحباً عطارة كنوز الأرض — طلب عرض سعر جملة:\n` +
        `• الاسم: ${name}\n` +
        `• المطعم/المحل: ${business}\n` +
        `• المحافظة: ${gov}\n` +
        `• الهاتف: ${phone}\n` +
        `• الأصناف والكميات: ${items}`
      );
      showToast('جاري فتح واتساب لإرسال طلب الجملة...');
      window.open(`https://wa.me/${STORE_CONFIG.whatsappPhone}?text=${msg}`, '_blank', 'noopener');
    });

    // تبويبات محاكي الهاتف
    document.querySelectorAll('.phone-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        state.phoneTab = tab.getAttribute('data-ptab');
        renderPhonePreview();
      });
    });

    // فتح/إغلاق الأدراج والنوافذ
    document.getElementById('openCartBtn')?.addEventListener('click', () => openDrawer('cartDrawer'));
    document.getElementById('mobileCartBtn')?.addEventListener('click', () => openDrawer('cartDrawer'));
    document.getElementById('openWishBtn')?.addEventListener('click', () => {
      renderWishlistDrawer();
      openDrawer('wishDrawer');
    });
    document.getElementById('openSearchIconBtn')?.addEventListener('click', () => {
      document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => document.getElementById('searchInput')?.focus(), 420);
    });

    document.getElementById('backdrop')?.addEventListener('click', closeAllOverlays);
    document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closeAllOverlays));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAllOverlays();
    });

    // تفعيل عنصر الشريط السفلي على الموبايل
    document.querySelectorAll('.mobile-nav-item[href^="#"]').forEach((link) => {
      link.addEventListener('click', () => {
        document.querySelectorAll('.mobile-nav-item').forEach((i) => i.classList.remove('active'));
        link.classList.add('active');
      });
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
