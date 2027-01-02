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
    visibleCount: 12,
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
      list.sort((a, b) => {
        const ma = getProductRatingMeta(a);
        const mb = getProductRatingMeta(b);
        return mb.rating - ma.rating || mb.reviews - ma.reviews;
      });
    } else {
      list.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
    }
    return list;
  }

  // =========================================================================
  // تقييمات وتعليقات المنتجات (الطريقة الآمنة: حفظ محلي + إرسال واتساب للمراجعة)
  // لإضافة تقييم حقيقي معتمد يظهر لجميع الزوار، أضفه داخل PUBLISHED_PRODUCT_REVIEWS
  // بمفتاح المنتج (مثال: 'saffron-kashmir': [{ name: '...', stars: 5, text: '...', date: '2027-01-01' }])
  // =========================================================================
  const PRODUCT_REVIEWS_KEY = 'konooz_product_reviews_v1';
  const PUBLISHED_PRODUCT_REVIEWS = {};
  const RATING_TEXTS = {
    1: '1 / 5 — يحتاج تحسين',
    2: '2 / 5 — مقبول',
    3: '3 / 5 — جيد',
    4: '4 / 5 — جيد جداً',
    5: '5 / 5 — ممتاز جداً',
  };

  function getLocalProductReviewsMap() {
    try {
      const m = JSON.parse(localStorage.getItem(PRODUCT_REVIEWS_KEY) || '{}');
      return m && typeof m === 'object' ? m : {};
    } catch {
      return {};
    }
  }

  function saveLocalProductReview(productId, rec) {
    const map = getLocalProductReviewsMap();
    const list = Array.isArray(map[productId]) ? map[productId] : [];
    list.unshift(rec);
    map[productId] = list.slice(0, 5);
    try {
      localStorage.setItem(PRODUCT_REVIEWS_KEY, JSON.stringify(map));
    } catch {}
  }

  function getProductRatingMeta(p) {
    const pub = Array.isArray(PUBLISHED_PRODUCT_REVIEWS[p.id]) ? PUBLISHED_PRODUCT_REVIEWS[p.id] : [];
    const live = window.KonoozFirebase ? window.KonoozFirebase.getProductReviews(p.id) : [];
    const localMap = getLocalProductReviewsMap();
    const loc = Array.isArray(localMap[p.id]) ? localMap[p.id] : [];
    const extra = [...live, ...pub, ...loc];
    if (!extra.length) {
      return { rating: Number(p.rating) || 0, reviews: Number(p.reviews) || 0, live, pub, loc, hasLocal: false };
    }
    const baseSum = (Number(p.rating) || 0) * (Number(p.reviews) || 0);
    const extraSum = extra.reduce((s, r) => s + (Number(r.stars) || 5), 0);
    const totalCount = (Number(p.reviews) || 0) + extra.length;
    const avg = totalCount ? Math.min(5, (baseSum + extraSum) / totalCount) : Number(p.rating) || 0;
    return { rating: Math.round(avg * 10) / 10, reviews: totalCount, live, pub, loc, hasLocal: loc.length > 0 || live.length > 0 };
  }

  function renderStarsText(n) {
    const v = Math.max(1, Math.min(5, Math.round(Number(n) || 5)));
    return '★'.repeat(v) + '☆'.repeat(5 - v);
  }

  function renderProducts() {
    const grid = document.getElementById('productsGrid');
    const summary = document.getElementById('resultsSummary');
    const moreWrap = document.getElementById('productsLoadMoreWrap');
    if (!grid) return;

    const list = getFilteredProducts();
    const isDefaultUnfiltered =
      state.department === 'all' && state.category === 'all' && !state.search.trim();
    const visibleList = isDefaultUnfiltered
      ? list.slice(0, state.visibleCount)
      : list;
    const remaining = list.length - visibleList.length;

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
      if (isDefaultUnfiltered && remaining > 0) {
        summary.textContent = `عرض ${visibleList.length} من أصل ${countLabel}`;
      } else {
        summary.textContent = `عرض ${countLabel}${state.category !== 'all' ? ` في قسم «${activeCatObj?.name}»` : ''}${state.search ? ` لنتائج البحث «${state.search}»` : ''}`;
      }
    }

    if (!list.length) {
      if (moreWrap) moreWrap.innerHTML = '';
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
        state.visibleCount = 12;
        const si = document.getElementById('searchInput');
        if (si) si.value = '';
        renderDepartments();
        renderCategories();
        renderProducts();
      });
      return;
    }

    grid.innerHTML = visibleList
      .map((p) => {
        const vIdx = state.selectedVariants[p.id] ?? 0;
        const variant = p.variants[vIdx] || p.variants[0];
        const isFav = state.wishlist.includes(p.id);
        const rMeta = getProductRatingMeta(p);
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
            <button type="button" class="share-toggle" data-share-product="${p.id}"
              aria-label="مشاركة المنتج" title="مشاركة المنتج" id="share-btn-${p.id}">
              ${SHARE_ICONS.share}
            </button>
          </div>
          <div class="product-body">
            <div class="product-origin-row">
              <span>${escapeHtml(p.origin)}</span>
              <button type="button" class="product-rating-btn ${rMeta.hasLocal ? 'has-my-rate' : ''}" data-rate-product="${p.id}" title="اضغط لتقييم المنتج أو قراءة الآراء">★ ${rMeta.rating.toFixed(1)} (${rMeta.reviews})${rMeta.hasLocal ? ' ✓' : ''}</button>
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

    if (moreWrap) {
      if (isDefaultUnfiltered && remaining > 0) {
        const nextStep = Math.min(12, remaining);
        moreWrap.innerHTML = `
          <button type="button" class="btn btn-primary btn-load-more" id="loadMoreProductsBtn">عرض المزيد (+${nextStep} منتجاً)</button>
          <button type="button" class="btn btn-outline btn-sm" id="showAllProductsBtn">عرض الكل (${list.length})</button>`;
        document.getElementById('loadMoreProductsBtn')?.addEventListener('click', () => {
          state.visibleCount += 12;
          renderProducts();
        });
        document.getElementById('showAllProductsBtn')?.addEventListener('click', () => {
          state.visibleCount = list.length;
          renderProducts();
        });
      } else if (isDefaultUnfiltered && list.length > 12 && state.visibleCount > 12) {
        moreWrap.innerHTML = `
          <button type="button" class="btn btn-outline btn-sm" id="collapseProductsBtn">↑ اختصار العرض لأول 12 منتجاً</button>`;
        document.getElementById('collapseProductsBtn')?.addEventListener('click', () => {
          state.visibleCount = 12;
          renderProducts();
          document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      } else {
        moreWrap.innerHTML = '';
      }
    }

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

    grid.querySelectorAll('[data-share-product]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        shareProductById(btn.getAttribute('data-share-product'));
      });
    });

    grid.querySelectorAll('[data-rate-product]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openQuickView(btn.getAttribute('data-rate-product'), true);
      });
    });

    grid.querySelectorAll('[data-quickview]').forEach((el) => {
      el.addEventListener('click', () => openQuickView(el.getAttribute('data-quickview'), false));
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


  // =========================================================================
  // المشاركة على تطبيقات التواصل الاجتماعي والروابط المباشرة
  // =========================================================================
  const SHARE_ICONS = {
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.59 13.51 15.42 17.49M15.41 6.51 8.59 10.49"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.85 9.85 0 0 0 12.04 2Zm5.8 14.12c-.24.68-1.42 1.3-1.95 1.38-.5.08-1.13.11-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.38-.14-.19-1.18-1.57-1.18-2.99 0-1.42.74-2.12 1.01-2.41.26-.29.58-.36.77-.36h.56c.18 0 .42-.07.66.5.24.58.82 2 .89 2.14.07.14.12.31.02.5-.1.19-.15.31-.29.48-.14.17-.3.38-.43.51-.14.14-.29.3-.12.59.17.29.74 1.22 1.59 1.98 1.09.97 2.01 1.27 2.3 1.42.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.27.1 1.68.79 1.97.94.29.14.48.22.55.34.07.12.07.7-.17 1.38Z"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.87.24-1.46 1.5-1.46H16.7V4.95c-.3-.04-1.32-.13-2.5-.13-2.47 0-4.17 1.51-4.17 4.28V11H7.2v3h2.83v8h3.47Z"/></svg>',
    telegram: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.9 4.6 18.7 19.7c-.24 1.07-.88 1.33-1.78.83l-4.92-3.63-2.37 2.28c-.26.26-.48.48-.98.48l.35-5 9.1-8.22c.4-.35-.09-.55-.62-.2L6.23 13.3 1.38 11.78c-1.05-.33-1.07-1.05.22-1.56l18.96-7.3c.88-.32 1.65.2 1.34 1.68Z"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2H21.5l-7.11 8.126L22.75 22h-6.54l-5.12-6.695L5.23 22H1.97l7.6-8.69L1.5 2h6.7l4.63 6.118L18.244 2Zm-1.14 18h1.8L7.22 3.9H5.29L17.104 20Z"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
  };

  function getBaseShareUrl() {
    return `${window.location.origin}${window.location.pathname}`;
  }

  function buildSocialUrls(url, title, text) {
    const msg = `${title}${text ? '\n' + text : ''}`;
    return {
      whatsapp: `https://wa.me/?text=${encodeURIComponent(msg + '\n' + url)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(msg)}`,
      telegram: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(msg)}`,
      x: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
    };
  }

  function copyShareLink(url) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url)
        .then(() => showToast('تم نسخ الرابط! شاركه الآن مع أصدقائك'))
        .catch(() => fallbackCopyUrl(url));
    } else {
      fallbackCopyUrl(url);
    }
  }

  function fallbackCopyUrl(url) {
    const inp = document.createElement('input');
    inp.value = url;
    document.body.appendChild(inp);
    inp.select();
    try {
      document.execCommand('copy');
      showToast('تم نسخ الرابط! شاركه الآن مع أصدقائك');
    } catch (_) {
      showToast('انسخ الرابط يدوياً من مربع المشاركة');
    }
    document.body.removeChild(inp);
  }

  function buildInlineShareMarkup(url, title, text, label = 'شارك:') {
    const links = buildSocialUrls(url, title, text);
    return `
      <div class="share-inline-row" data-inline-share>
        <span class="share-inline-label">${escapeHtml(label)}</span>
        ${typeof navigator.share === 'function' ? `<button type="button" class="share-chip native" data-inline-native>${SHARE_ICONS.share}<span>مشاركة</span></button>` : ''}
        <a class="share-chip whatsapp" href="${links.whatsapp}" target="_blank" rel="noopener">${SHARE_ICONS.whatsapp}<span>واتساب</span></a>
        <a class="share-chip facebook" href="${links.facebook}" target="_blank" rel="noopener">${SHARE_ICONS.facebook}<span>فيسبوك</span></a>
        <a class="share-chip telegram" href="${links.telegram}" target="_blank" rel="noopener">${SHARE_ICONS.telegram}<span>تليجرام</span></a>
        <a class="share-chip x-net" href="${links.x}" target="_blank" rel="noopener">${SHARE_ICONS.x}<span>إكس</span></a>
        <button type="button" class="share-chip copy" data-inline-copy>${SHARE_ICONS.copy}<span>نسخ الرابط</span></button>
      </div>`;
  }

  function bindInlineShare(container, url, title, text) {
    container.querySelector('[data-inline-native]')?.addEventListener('click', () => {
      navigator.share({ title, text, url }).catch(() => {});
    });
    container.querySelector('[data-inline-copy]')?.addEventListener('click', () => {
      copyShareLink(url);
    });
  }

  function openShareModal({ title, text, url, image, subtext }) {
    const body = document.getElementById('shareModalBody');
    if (!body) return;
    const links = buildSocialUrls(url, title, text);
    const hasNative = typeof navigator.share === 'function';
    body.innerHTML = `
      <div class="share-modal-preview">
        <img src="${escapeHtml(image)}" alt="${escapeHtml(title)}" />
        <div>
          <h4>${escapeHtml(title)}</h4>
          <p>${escapeHtml(subtext || text)}</p>
        </div>
      </div>
      ${hasNative ? `<button type="button" class="btn btn-primary btn-block" id="nativeShareAction" style="margin-bottom:0.85rem; display:inline-flex; align-items:center; justify-content:center; gap:0.45rem;">${SHARE_ICONS.share}<span>مشاركة عبر تطبيقات الهاتف</span></button>` : ''}
      <div class="share-net-grid">
        <a class="share-chip whatsapp" href="${links.whatsapp}" target="_blank" rel="noopener">${SHARE_ICONS.whatsapp}<span>واتساب</span></a>
        <a class="share-chip facebook" href="${links.facebook}" target="_blank" rel="noopener">${SHARE_ICONS.facebook}<span>فيسبوك</span></a>
        <a class="share-chip telegram" href="${links.telegram}" target="_blank" rel="noopener">${SHARE_ICONS.telegram}<span>تليجرام</span></a>
        <a class="share-chip x-net" href="${links.x}" target="_blank" rel="noopener">${SHARE_ICONS.x}<span>إكس (تويتر)</span></a>
      </div>
      <div class="share-copy-bar">
        <input type="text" readonly value="${escapeHtml(url)}" id="shareLinkInput" aria-label="رابط المشاركة" />
        <button type="button" class="share-chip copy" id="copyShareBtn">${SHARE_ICONS.copy}<span>نسخ</span></button>
      </div>`;

    document.getElementById('nativeShareAction')?.addEventListener('click', () => {
      navigator.share({ title, text, url }).catch(() => {});
    });
    document.getElementById('copyShareBtn')?.addEventListener('click', () => {
      copyShareLink(url);
    });
    document.getElementById('shareLinkInput')?.addEventListener('click', (e) => e.target.select());
    openModal('shareModal');
  }

  function shareProductById(pid) {
    const p = PRODUCTS.find((x) => x.id === pid);
    if (!p) return;
    const vIdx = state.selectedVariants[p.id] ?? 0;
    const v = p.variants[vIdx] || p.variants[0];
    const url = `${getBaseShareUrl()}?product=${encodeURIComponent(p.id)}`;
    openShareModal({
      title: `${p.name} — ${STORE_CONFIG.brandName}`,
      text: `${p.shortDesc} (${v.label}: ${fmtPrice(v.price)})`,
      subtext: `${v.label} — ${fmtPrice(v.price)} • ${p.origin}`,
      url,
      image: p.image,
    });
  }

  function shareRecipeById(rid) {
    const r = RECIPES.find((x) => x.id === rid);
    if (!r) return;
    const url = `${getBaseShareUrl()}?recipe=${encodeURIComponent(r.id)}`;
    openShareModal({
      title: `${r.title} — ${STORE_CONFIG.brandName}`,
      text: r.summary,
      subtext: `${r.tag} • ⏱ ${r.time}`,
      url,
      image: r.image,
    });
  }

  function openModal(id) {
    closeAllOverlays();
    document.getElementById(id)?.classList.add('open');
    openBackdrop();
  }

  function openQuickView(productId, scrollToReviews) {
    const p = PRODUCTS.find((x) => x.id === productId);
    if (!p) return;
    const modalBody = document.getElementById('quickViewBody');
    const modalTitle = document.getElementById('quickViewTitle');
    if (!modalBody) return;

    let selectedIdx = state.selectedVariants[p.id] ?? 0;
    let draftStars = 5;

    function buildReviewsHtml(meta) {
      const fb = window.KonoozFirebase;
      const user = fb ? fb.getUser() : null;
      const liveHtml = (meta.live || [])
        .map((r) => {
          const avatar = r.photoURL
            ? `<img src="${escapeHtml(r.photoURL)}" alt="" class="qv-rev-avatar" referrerpolicy="no-referrer" />`
            : `<span class="qv-rev-avatar-fallback">👤</span>`;
          const delBtn = fb && fb.canDelete(r)
            ? `<button type="button" class="qv-rev-del" data-del-live="${escapeHtml(r.id)}" title="حذف التعليق">🗑️ حذف</button>`
            : '';
          return `
        <div class="qv-rev-item is-live">
          <div class="qv-rev-item-head">
            <div class="qv-rev-author">${avatar}<strong>${escapeHtml(r.name || 'عميل')}</strong></div>
            <span class="rev-stars">${renderStarsText(r.stars)}</span>
          </div>
          <p>${escapeHtml(r.text || '')}</p>
          <div class="qv-rev-meta"><span>تقييم موثّق بحساب Google • ${escapeHtml(r.date || '')}</span>${delBtn}</div>
        </div>`;
        })
        .join('');
      const pubHtml = meta.pub
        .map(
          (r) => `
        <div class="qv-rev-item">
          <div class="qv-rev-item-head">
            <strong>${escapeHtml(r.name || 'عميل')}</strong>
            <span class="rev-stars">${renderStarsText(r.stars)}</span>
          </div>
          <p>${escapeHtml(r.text || '')}</p>
          ${r.date ? `<div class="qv-rev-meta">${escapeHtml(r.date)}</div>` : ''}
        </div>`
        )
        .join('');
      const locHtml = meta.loc
        .map(
          (r) => `
        <div class="qv-rev-item is-draft">
          <div class="qv-rev-item-head">
            <strong>${escapeHtml(r.name || 'تقييمك')}</strong>
            <span class="rev-stars">${renderStarsText(r.stars)}</span>
          </div>
          <p>${escapeHtml(r.text || '')}</p>
          <div class="qv-rev-meta">محفوظ على جهازك • قيد مراجعة الإدارة للنشر العام (${escapeHtml(r.date || '')})</div>
        </div>`
        )
        .join('');

      const listBody = liveHtml + pubHtml + locHtml || `<p class="qv-rev-empty">كن أول من يضيف تعليقاً مكتوباً على «${escapeHtml(p.name)}»!</p>`;

      const authBarHtml = user
        ? `<div class="qv-auth-bar is-signed">
             <span>${user.photoURL ? `<img src="${escapeHtml(user.photoURL)}" class="qv-rev-avatar" alt="" referrerpolicy="no-referrer" />` : '👤'} مرحباً <strong>${escapeHtml(user.displayName || 'بك')}</strong> — تقييمك سيظهر فوراً للجميع باسمك!</span>
             <button type="button" class="kauth-out-btn" id="qvSignOutBtn">خروج</button>
           </div>`
        : `<div class="qv-auth-bar">
             <span>للنشر المباشر للجميع باسمك (اختياري):</span>
             <button type="button" class="kauth-google-inline" id="qvGoogleSignInBtn">
               <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.56-5.17 3.56-8.83Z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.94-2.9l-3.88-3c-1.08.72-2.45 1.15-4.06 1.15-3.13 0-5.78-2.11-6.73-4.96H1.26v3.11A12 12 0 0 0 12 24Z"/><path fill="#FBBC05" d="M5.27 14.29A7.2 7.2 0 0 1 4.9 12c0-.8.14-1.57.37-2.29V6.6H1.26A12 12 0 0 0 0 12c0 1.94.46 3.77 1.26 5.4l4.01-3.11Z"/><path fill="#EA4335" d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.26 6.6l4.01 3.11c.95-2.85 3.6-4.96 6.73-4.96Z"/></svg>
               دخول بجوجل
             </button>
           </div>`;

      return `
        <section class="qv-reviews-section" id="qvReviewSection">
          <div class="qv-rev-head">
            <h4>⭐ آراء وتقييمات هذا المنتج</h4>
            <span class="qv-rev-pill">★ ${meta.rating.toFixed(1)} (${meta.reviews} تقييم)</span>
          </div>
          <div class="qv-rev-list">${listBody}</div>
          <form class="qv-rev-form" id="qvReviewForm">
            <div class="qv-rev-form-title">✍️ قيّم «${escapeHtml(p.name)}»</div>
            ${authBarHtml}
            <div class="qv-star-picker" id="qvStarPicker" role="radiogroup" aria-label="اختر عدد النجوم">
              ${[5, 4, 3, 2, 1]
                .map(
                  (n) =>
                    `<button type="button" class="qv-star-btn ${n <= draftStars ? 'active' : ''}" data-qv-star="${n}" aria-label="${n} نجوم">★</button>`
                )
                .join('')}
              <span class="qv-star-label" id="qvStarLabel">${RATING_TEXTS[draftStars]}</span>
            </div>
            <input type="text" id="qvRevName" maxlength="40" value="${user ? escapeHtml(user.displayName || '') : ''}" placeholder="اسمك (اختياري)" />
            <textarea id="qvRevText" rows="2" maxlength="320" required placeholder="اكتب رأيك في المنتج (الطعم، الجودة، السعر...)"></textarea>
            <button type="submit" class="btn btn-primary btn-sm" id="qvRevSubmitBtn">${user ? '🚀 نشر التقييم فوراً للجميع' : '💬 حفظ وإرسال التقييم واتساب (بدون دخول)'}</button>
            <p class="qv-rev-note">${user ? 'سيُنشر تقييمك مباشرةً باسمك وصورة حسابك في Google.' : 'تسجيل الدخول اختياري تماماً — يمكنك إرسال تقييمك مباشرة عبر واتساب دون تسجيل دخول.'}</p>
          </form>
        </section>`;
    }

    function draw() {
      const v = p.variants[selectedIdx];
      const meta = getProductRatingMeta(p);
      modalTitle.textContent = p.name;
      modalBody.innerHTML = `
        <div class="quickview-grid">
          <div class="quickview-img">
            <img src="${p.image}" alt="${escapeHtml(p.name)}" />
          </div>
          <div>
            <div style="font-size:0.84rem; color:var(--gold); font-weight:700; margin-bottom:0.35rem;">${escapeHtml(p.origin)} • ★ ${meta.rating.toFixed(1)} (${meta.reviews} تقييم)</div>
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
            ${buildInlineShareMarkup(`${getBaseShareUrl()}?product=${encodeURIComponent(p.id)}`, `${p.name} — ${STORE_CONFIG.brandName}`, `${p.shortDesc} (${v.label}: ${fmtPrice(v.price)})`, 'شارك المنتج:')}
          </div>
        </div>
        ${buildReviewsHtml(meta)}`;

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

      // Auth & live delete handlers inside modal
      document.getElementById('qvGoogleSignInBtn')?.addEventListener('click', () => {
        window.KonoozFirebase?.signInWithGoogle().then(() => draw()).catch(() => {});
      });
      document.getElementById('qvSignOutBtn')?.addEventListener('click', () => {
        window.KonoozFirebase?.signOut().then(() => draw());
      });
      modalBody.querySelectorAll('[data-del-live]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const docId = btn.getAttribute('data-del-live');
          if (!confirm('هل تريد حذف هذا التعليق نهائياً؟')) return;
          window.KonoozFirebase?.deleteProductReview(docId)
            .then(() => window.KonoozFirebase.fetchAllProductReviews())
            .then(() => {
              showToast('تم حذف التعليق');
              renderProducts();
              draw();
            })
            .catch(() => alert('تعذّر حذف التعليق.'));
        });
      });

      // Interactive star picker
      const paintQvStars = () => {
        modalBody.querySelectorAll('[data-qv-star]').forEach((sb) => {
          sb.classList.toggle('active', Number(sb.getAttribute('data-qv-star')) <= draftStars);
        });
        const lbl = document.getElementById('qvStarLabel');
        if (lbl) lbl.textContent = RATING_TEXTS[draftStars] || '';
      };
      modalBody.querySelectorAll('[data-qv-star]').forEach((sb) => {
        sb.addEventListener('click', () => {
          draftStars = Number(sb.getAttribute('data-qv-star')) || 5;
          paintQvStars();
        });
      });
      document.getElementById('qvReviewForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const nm = (document.getElementById('qvRevName')?.value || '').trim() || 'عميل';
        const tx = (document.getElementById('qvRevText')?.value || '').trim();
        if (tx.length < 2) return alert('اكتب تعليقاً قصيراً (حرفين على الأقل).');
        const fb = window.KonoozFirebase;
        const user = fb ? fb.getUser() : null;
        if (user) {
          const sBtn = document.getElementById('qvRevSubmitBtn');
          if (sBtn) { sBtn.disabled = true; sBtn.textContent = 'جارٍ النشر...'; }
          fb.addProductReview({ productId: p.id, name: nm, stars: draftStars, text: tx })
            .then(() => fb.fetchAllProductReviews())
            .then(() => {
              showToast('تم نشر تقييمك فوراً للجميع باسمك! شكراً لك');
              renderProducts();
              draw();
            })
            .catch(() => {
              if (sBtn) { sBtn.disabled = false; sBtn.textContent = '🚀 نشر التقييم فوراً للجميع'; }
              alert('تعذّر نشر التقييم حالياً — تأكّد من اتصالك بالإنترنت أو من حفظ Rules في Firebase.');
            });
          return;
        }
        // Optional fallback: no login required
        const today = new Date().toISOString().slice(0, 10);
        saveLocalProductReview(p.id, { name: nm, stars: draftStars, text: tx, date: today });
        const waMsg = `⭐ تقييم منتج جديد — عطارة كنوز الأرض\nالمنتج: ${p.name}\nالمعرف: ${p.id}\nالاسم: ${nm}\nالتقييم: ${renderStarsText(draftStars)} (${draftStars}/5)\nالتعليق: ${tx}\nالتاريخ: ${today}`;
        window.open(`https://wa.me/${STORE_CONFIG.whatsappPhone}?text=${encodeURIComponent(waMsg)}`, '_blank', 'noopener');
        showToast('شكراً لتقييمك! تم حفظه لديك وتجهيز الإرسال عبر واتساب');
        renderProducts();
        draw();
      });

      bindInlineShare(
        modalBody,
        `${getBaseShareUrl()}?product=${encodeURIComponent(p.id)}`,
        `${p.name} — ${STORE_CONFIG.brandName}`,
        `${p.shortDesc} (${v.label}: ${fmtPrice(v.price)})`
      );
    }

    draw();
    openModal('quickViewModal');
    if (scrollToReviews) {
      setTimeout(() => {
        document.getElementById('qvReviewSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    }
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
          <div class="article-card-footer">
            <button type="button" class="recipe-link" data-recipe="${r.id}">اقرأ الوصفة وتسوق مكوناتها ←</button>
            <button type="button" class="share-card-btn" data-share-recipe="${r.id}" aria-label="مشاركة الوصفة">${SHARE_ICONS.share}<span>مشاركة</span></button>
          </div>
        </div>
      </article>`
    ).join('');

    grid.querySelectorAll('[data-recipe]').forEach((btn) => {
      btn.addEventListener('click', () => openRecipeModal(btn.getAttribute('data-recipe')));
    });
    grid.querySelectorAll('[data-share-recipe]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        shareRecipeById(btn.getAttribute('data-share-recipe'));
      });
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

    body.insertAdjacentHTML(
      'beforeend',
      buildInlineShareMarkup(
        `${getBaseShareUrl()}?recipe=${encodeURIComponent(r.id)}`,
        `${r.title} — ${STORE_CONFIG.brandName}`,
        r.summary,
        'شارك الوصفة:'
      )
    );
    bindInlineShare(
      body,
      `${getBaseShareUrl()}?recipe=${encodeURIComponent(r.id)}`,
      `${r.title} — ${STORE_CONFIG.brandName}`,
      r.summary
    );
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
      // Fallback registration in case js/pwa.js did not run yet
      if (!window.__konoozPwaInited) {
        navigator.serviceWorker
          .register('./sw.js?v=22', { updateViaCache: 'none' })
          .then((reg) => reg.update().catch(() => {}))
          .catch(() => {});
      }
    }

    const syncInstallUI = () => {
      const isRunningStandalone = Boolean(
        window.matchMedia && window.matchMedia('(display-mode: standalone)').matches
      ) || window.navigator.standalone === true;
      const isJustInstalled = Boolean(window.__wasJustInstalled);
      const hasPrompt = Boolean(window.__deferredInstallPrompt || state.deferredPrompt);
      const directBtn = document.getElementById('modalDirectInstallBtn');
      const inAppBox = document.getElementById('inAppBrowserWarn');
      const installedBox = document.getElementById('alreadyInstalledNote');

      if (inAppBox) inAppBox.hidden = !window.__isInAppBrowser || isRunningStandalone || isJustInstalled;
      if (installedBox) {
        installedBox.hidden = !(isRunningStandalone || isJustInstalled);
        if (isRunningStandalone) {
          installedBox.innerHTML = '✅ التطبيق مثبّت ويعمل الآن بوضع التطبيق الكامل.';
        } else if (isJustInstalled) {
          installedBox.innerHTML = 'ℹ️ <strong>تم إرسال طلب التثبيت للمتصفح.</strong><br><span style="font-weight:500; font-size:0.86rem; display:block; margin-top:0.35rem; line-height:1.6;">• إذا ضغطت <strong>«إلغاء»</strong> ولم تجد الأيقونة على الشاشة الرئيسية أو في قائمة التطبيقات: <strong>أغلق هذا التبويب</strong> وأعد فتح الموقع في تبويب جديد ثم اضغط <strong>تثبيت ← إضافة</strong>.<br>• لو كان التثبيت قد اكتمل، افتح قائمة التطبيقات وابحث عن <strong>«كنوز الأرض»</strong>.</span>';
        }
      }
      if (directBtn) directBtn.hidden = !hasPrompt || isRunningStandalone || isJustInstalled;

      document.querySelectorAll('.js-install-app').forEach((btn) => {
        if (isRunningStandalone) {
          btn.setAttribute('data-installed', 'true');
          btn.setAttribute('aria-label', 'التطبيق مثبّت بالفعل');
        } else if (hasPrompt) {
          btn.setAttribute('data-ready', 'true');
        }
      });
    };

    if (window.__deferredInstallPrompt) {
      state.deferredPrompt = window.__deferredInstallPrompt;
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      state.deferredPrompt = e;
      window.__deferredInstallPrompt = e;
      syncInstallUI();
    });

    window.addEventListener('konooz:install-ready', () => {
      if (window.__deferredInstallPrompt) {
        state.deferredPrompt = window.__deferredInstallPrompt;
      }
      syncInstallUI();
    });

    window.addEventListener('konooz:app-installed', () => {
      state.deferredPrompt = null;
      window.__deferredInstallPrompt = null;
      window.__wasJustInstalled = true;
      showToast('تم إرسال طلب التثبيت — اضغط «إضافة» عند ظهور نافذة النظام');
      syncInstallUI();
    });

    const triggerInstall = async () => {
      const promptEvent = state.deferredPrompt || window.__deferredInstallPrompt;
      if (promptEvent) {
        try {
          promptEvent.prompt();
          const { outcome } = await promptEvent.userChoice;
          if (outcome === 'accepted') {
            showToast('جاري تثبيت تطبيق عطارة كنوز الأرض على جهازك!');
            closeAllOverlays();
          }
        } catch (err) {}
        state.deferredPrompt = null;
        window.__deferredInstallPrompt = null;
        syncInstallUI();
      } else {
        syncInstallUI();
        openModal('installGuideModal');
      }
    };

    document.querySelectorAll('.js-install-app').forEach((btn) => {
      btn.addEventListener('click', triggerInstall);
    });

    const modalDirectBtn = document.getElementById('modalDirectInstallBtn');
    if (modalDirectBtn) {
      modalDirectBtn.addEventListener('click', triggerInstall);
    }

    const openInChromeBtn = document.getElementById('openInChromeBtn');
    if (openInChromeBtn) {
      const targetUrl = location.origin + location.pathname;
      const intentHostPath = targetUrl.replace(/^https?:\/\//i, '');
      const fallbackEnc = encodeURIComponent(targetUrl);
      if (/Android/i.test(navigator.userAgent || '')) {
        openInChromeBtn.href = `intent://${intentHostPath}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${fallbackEnc};end`;
      } else {
        openInChromeBtn.href = targetUrl;
        openInChromeBtn.hidden = true;
      }
    }

    const copySiteLinkBtn = document.getElementById('copySiteLinkBtn');
    if (copySiteLinkBtn) {
      copySiteLinkBtn.addEventListener('click', async () => {
        const url = location.origin + location.pathname;
        try {
          await navigator.clipboard.writeText(url);
          showToast('تم نسخ الرابط — الصقه في Google Chrome لتثبيت التطبيق');
        } catch (err) {
          window.prompt('انسخ الرابط وافتحه في Chrome:', url);
        }
      });
    }

    syncInstallUI();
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
    if (window.KonoozFirebase) {
      window.KonoozFirebase.fetchAllProductReviews().then(() => {
        renderProducts();
      });
    }

    // فتح المنتج أو الوصفة مباشرة عند الدخول عبر رابط مُشارك
    const urlParams = new URLSearchParams(window.location.search);
    const sharedProdId = urlParams.get('product');
    const sharedRecipeId = urlParams.get('recipe');
    if (sharedProdId && PRODUCTS.some((x) => x.id === sharedProdId)) {
      setTimeout(() => openQuickView(sharedProdId), 180);
    } else if (sharedRecipeId && RECIPES.some((x) => x.id === sharedRecipeId)) {
      setTimeout(() => openRecipeModal(sharedRecipeId), 180);
    }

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
