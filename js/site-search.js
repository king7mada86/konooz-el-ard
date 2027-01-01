(function () {
  'use strict';

  var bar = document.getElementById('siteUniversalSearch');
  if (!bar) return;

  var base = bar.getAttribute('data-base') || '';
  var input = bar.querySelector('#susInput');
  var clearBtn = bar.querySelector('#susClearBtn');
  var dropdown = bar.querySelector('#susDropdown');
  var indexData = null;
  var loadingPromise = null;
  var activeIdx = -1;
  var currentResults = [];

  var KIND_META = {
    feature:  { label: 'ميزة مباشرة', cls: 'sus-k-feature' },
    tool:     { label: 'أداة / خدمة', cls: 'sus-k-tool' },
    article:  { label: 'مقال', cls: 'sus-k-article' },
    story:    { label: 'قصة / رواية', cls: 'sus-k-story' },
    category: { label: 'قسم', cls: 'sus-k-cat' },
    product:  { label: 'منتج', cls: 'sus-k-prod' },
    info:     { label: 'معلومات', cls: 'sus-k-info' },
    contact:  { label: 'تواصل', cls: 'sus-k-contact' }
  };

  var QUICK_LINKS = [
    { label: '📻 راديو القرآن', q: 'راديو' },
    { label: '🪙 الذهب والعملات', q: 'عملات' },
    { label: '📖 المصحف', q: 'المصحف' },
    { label: '🕌 مواقيت الصلاة', q: 'الصلاة' },
    { label: '🧺 كرتونة رمضان', q: 'كرتونة رمضان' },
    { label: '🎆 بطاقة 2027', q: '2027' },
    { label: '📚 القصص والروايات', q: 'روايات' },
    { label: '🧭 كل الأدوات (24)', q: 'دليل كل الأدوات' }
  ];

  function normalizeAr(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/[^\u0600-\u06FFa-z0-9\s]/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function stripAl(tok) {
    return (tok.length > 3 && tok.indexOf('ال') === 0) ? tok.slice(2) : tok;
  }

  function escHtml(s) {
    return String(s || '').replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function resolveUrl(u) {
    if (/^https?:\/\//i.test(u)) return u;
    return base + u;
  }

  function loadIndex() {
    if (indexData) return Promise.resolve(indexData);
    if (loadingPromise) return loadingPromise;
    loadingPromise = fetch(base + 'assets/data/search-index.json?v=37')
      .then(function (r) { return r.json(); })
      .then(function (json) {
        var list = (json && Array.isArray(json.items)) ? json.items : [];
        indexData = list.map(function (it) {
          var nt = normalizeAr(it.t);
          var nq = normalizeAr(it.q);
          var nd = normalizeAr(it.d);
          return {
            raw: it,
            nt: nt,
            ntNoAl: nt.split(' ').map(stripAl).join(' '),
            hay: nt + ' ' + nq + ' ' + nd
          };
        });
        return indexData;
      })
      .catch(function () {
        indexData = [];
        return indexData;
      });
    return loadingPromise;
  }

  function scoreItem(rec, normQ, tokens) {
    var nt = rec.nt;
    var hay = rec.hay;
    var k = rec.raw.k;
    var score = 0;

    // Require every token (with or without leading ال) to match somewhere
    var matchedAll = true;
    for (var i = 0; i < tokens.length; i++) {
      var tk = tokens[i];
      var tNoAl = stripAl(tk);
      if (hay.indexOf(tk) === -1 && hay.indexOf(tNoAl) === -1) {
        matchedAll = false;
        break;
      }
      if (nt.indexOf(tk) !== -1 || rec.ntNoAl.indexOf(tNoAl) !== -1) score += 28;
      else if (normalizeAr(rec.raw.q).indexOf(tk) !== -1) score += 14;
      else score += 6;
    }
    if (!matchedAll) return 0;

    if (nt === normQ) score += 120;
    else if (nt.indexOf(normQ) === 0) score += 70;
    else if (nt.indexOf(normQ) !== -1) score += 45;

    // Slight priority to tools/features/articles/stories when query is general
    if (k === 'feature') score += 26;
    else if (k === 'tool') score += 22;
    else if (k === 'category') score += 12;
    else if (k === 'article' || k === 'story') score += 10;
    else if (k === 'info' || k === 'contact') score += 8;

    return score;
  }

  function renderEmptyState() {
    currentResults = [];
    activeIdx = -1;
    var chips = QUICK_LINKS.map(function (c) {
      return '<button type="button" class="sus-quick-chip" data-q="' + escHtml(c.q) + '">' + escHtml(c.label) + '</button>';
    }).join('');
    dropdown.innerHTML =
      '<div class="sus-quick-wrap">' +
        '<div class="sus-quick-title">اختصارات سريعة للوصول لأي شيء في الموقع:</div>' +
        '<div class="sus-quick-chips">' + chips + '</div>' +
      '</div>';
    dropdown.hidden = false;
    dropdown.querySelectorAll('.sus-quick-chip').forEach(function (btn) {
      btn.addEventListener('click', function () {
        input.value = btn.getAttribute('data-q');
        clearBtn.hidden = false;
        runSearch();
        input.focus();
      });
    });
  }

  function triggerItemAction(item) {
    if (item.a === 'radio') {
      var fab = document.querySelector('.quran-radio-fab');
      if (fab) {
        dropdown.hidden = true;
        input.blur();
        var panel = document.querySelector('.quran-radio-panel');
        if (!panel || !panel.classList.contains('open')) {
          fab.click();
        }
        var playBtn = document.querySelector('#qrPlayBtn');
        if (playBtn && playBtn.textContent.indexOf('تشغيل') !== -1) {
          playBtn.click();
        }
        return true;
      }
    }
    if (item.a === 'news') {
      var nb = document.getElementById('newsTickerBar');
      if (nb) {
        dropdown.hidden = true;
        nb.style.display = '';
        nb.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return true;
      }
    }
    // Same-page product search optimization when already on index.html
    if (item.pq && document.getElementById('searchInput')) {
      dropdown.hidden = true;
      var si = document.getElementById('searchInput');
      si.value = item.pq;
      si.dispatchEvent(new Event('input', { bubbles: true }));
      var shop = document.getElementById('shop');
      if (shop) shop.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return true;
    }
    return false;
  }

  function renderResults(results, rawQ) {
    currentResults = results;
    activeIdx = -1;
    if (!results.length) {
      dropdown.innerHTML =
        '<div class="sus-empty">' +
          '<p>لا توجد نتائج مطابقة لـ <strong>«' + escHtml(rawQ) + '»</strong></p>' +
          '<a href="' + escHtml(resolveUrl('tools.html')) + '" class="sus-all-link">🧭 تصفّح دليل كل الأدوات والخدمات (24 أداة) ←</a>' +
        '</div>';
      dropdown.hidden = false;
      return;
    }

    var shown = results.slice(0, 14);
    var html = '<div class="sus-res-head"><span>أفضل النتائج (' + results.length + ')</span><span class="sus-kbd-hint">Enter للفتح • Esc للإغلاق</span></div>';
    html += shown.map(function (it, idx) {
      var meta = KIND_META[it.k] || { label: 'صفحة', cls: 'sus-k-info' };
      var href = resolveUrl(it.u);
      var ext = /^https?:\/\//i.test(it.u) ? ' target="_blank" rel="noopener"' : '';
      return '<a href="' + escHtml(href) + '"' + ext + ' class="sus-item" data-idx="' + idx + '">' +
        '<span class="sus-icon" aria-hidden="true">' + escHtml(it.i || '🔎') + '</span>' +
        '<span class="sus-body">' +
          '<span class="sus-title">' + escHtml(it.t) + '</span>' +
          (it.d ? '<span class="sus-desc">' + escHtml(it.d) + '</span>' : '') +
        '</span>' +
        '<span class="sus-badge ' + meta.cls + '">' + meta.label + '</span>' +
      '</a>';
    }).join('');
    if (results.length > shown.length) {
      html += '<div class="sus-more-note">يُعرض أول ' + shown.length + ' نتيجة — اكتب كلمة إضافية لتضييق البحث.</div>';
    }
    dropdown.innerHTML = html;
    dropdown.hidden = false;

    dropdown.querySelectorAll('.sus-item').forEach(function (el) {
      el.addEventListener('click', function (e) {
        var idx = parseInt(el.getAttribute('data-idx'), 10);
        var item = currentResults[idx];
        if (item && triggerItemAction(item)) {
          e.preventDefault();
        }
      });
    });
  }

  function runSearch() {
    var rawQ = (input.value || '').trim();
    clearBtn.hidden = !rawQ;
    if (!rawQ) {
      renderEmptyState();
      return;
    }
    loadIndex().then(function (records) {
      var normQ = normalizeAr(rawQ);
      var tokens = normQ.split(' ').filter(Boolean);
      if (!tokens.length) { renderEmptyState(); return; }
      var scored = [];
      for (var i = 0; i < records.length; i++) {
        var s = scoreItem(records[i], normQ, tokens);
        if (s > 0) scored.push({ s: s, item: records[i].raw });
      }
      scored.sort(function (a, b) { return b.s - a.s; });
      renderResults(scored.map(function (x) { return x.item; }), rawQ);
    });
  }

  function updateActiveHighlight() {
    var nodes = dropdown.querySelectorAll('.sus-item');
    nodes.forEach(function (n, i) {
      n.classList.toggle('is-active', i === activeIdx);
      if (i === activeIdx) n.scrollIntoView({ block: 'nearest' });
    });
  }

  input.addEventListener('focus', function () {
    loadIndex();
    runSearch();
  });
  input.addEventListener('input', runSearch);

  clearBtn.addEventListener('click', function () {
    input.value = '';
    clearBtn.hidden = true;
    input.focus();
    renderEmptyState();
  });

  input.addEventListener('keydown', function (e) {
    var nodes = dropdown.querySelectorAll('.sus-item');
    if (e.key === 'ArrowDown' && nodes.length) {
      e.preventDefault();
      activeIdx = (activeIdx + 1) % nodes.length;
      updateActiveHighlight();
    } else if (e.key === 'ArrowUp' && nodes.length) {
      e.preventDefault();
      activeIdx = (activeIdx - 1 + nodes.length) % nodes.length;
      updateActiveHighlight();
    } else if (e.key === 'Enter' && nodes.length) {
      e.preventDefault();
      var target = nodes[activeIdx >= 0 ? activeIdx : 0];
      if (target) target.click();
    } else if (e.key === 'Escape') {
      dropdown.hidden = true;
      input.blur();
    }
  });

  document.addEventListener('click', function (e) {
    if (!bar.contains(e.target)) {
      dropdown.hidden = true;
    }
  });

  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      input.focus();
      input.select();
    } else if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName)) {
      e.preventDefault();
      input.focus();
    }
  });

  // Handle deep-linked ?q=... or ?cat=... on index.html storefront
  if (document.getElementById('searchInput')) {
    try {
      var params = new URLSearchParams(window.location.search);
      var qParam = params.get('q');
      var catParam = params.get('cat');
      if (catParam) {
        setTimeout(function () {
          var chip = document.querySelector('[data-cat="' + catParam + '"], [data-category="' + catParam + '"]');
          if (chip) chip.click();
          var shop = document.getElementById('shop');
          if (shop) shop.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 350);
      } else if (qParam) {
        setTimeout(function () {
          var si = document.getElementById('searchInput');
          if (si) {
            si.value = qParam;
            si.dispatchEvent(new Event('input', { bubbles: true }));
          }
          var shop = document.getElementById('shop');
          if (shop) shop.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 350);
      }
    } catch (e) {}
  }
})();
