(function () {
  'use strict';

  var WA_PHONE = '201115988939';
  var GMAPS_URL = 'https://maps.app.goo.gl/dXpxp73bh3AWJaDx5';
  var DRAFTS_KEY = 'konooz_my_reviews_v1';
  var PUBLISHED_REVIEWS = [];

  var RATING_LABELS = {
    1: '1 / 5 — يحتاج تحسين',
    2: '2 / 5 — مقبول',
    3: '3 / 5 — جيد',
    4: '4 / 5 — جيد جداً',
    5: '5 / 5 — ممتاز جداً'
  };

  var rating = 5;
  var liveReviews = [];
  var picker = document.getElementById('starPicker');
  var starLabel = document.getElementById('starLabel');
  var form = document.getElementById('reviewForm');
  var nameInput = document.getElementById('revName');
  var cityInput = document.getElementById('revCity');
  var topicSelect = document.getElementById('revTopic');
  var textInput = document.getElementById('revText');
  var copyBtn = document.getElementById('revCopyBtn');
  var submitBtn = form ? form.querySelector('button[type="submit"]') : null;
  var sentBanner = document.getElementById('revSentBanner');
  var pubList = document.getElementById('publishedReviewsList');
  var myCard = document.getElementById('myDraftReviewsCard');
  var myList = document.getElementById('myDraftReviewsList');
  var authBar = document.getElementById('reviewsAuthBar');

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function starsStr(n) {
    n = Math.max(1, Math.min(5, parseInt(n, 10) || 5));
    return '★'.repeat(n) + '☆'.repeat(5 - n);
  }

  function paintStars() {
    picker.querySelectorAll('.star-btn').forEach(function (btn) {
      var v = parseInt(btn.getAttribute('data-val'), 10);
      btn.classList.toggle('active', v <= rating);
    });
    starLabel.textContent = RATING_LABELS[rating] || '';
  }

  picker.querySelectorAll('.star-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      rating = parseInt(btn.getAttribute('data-val'), 10) || 5;
      paintStars();
    });
  });

  function renderAuthBar() {
    if (!authBar) return;
    var fb = window.KonoozFirebase;
    var user = fb ? fb.getUser() : null;
    if (user) {
      authBar.className = 'qv-auth-bar is-signed';
      authBar.innerHTML =
        '<span>' + (user.photoURL ? '<img src="' + esc(user.photoURL) + '" class="qv-rev-avatar" alt="" referrerpolicy="no-referrer" />' : '👤') +
        ' مرحباً <strong>' + esc(user.displayName || 'بك') + '</strong> — تقييمك سيظهر فوراً للجميع باسمك!</span>' +
        '<button type="button" class="kauth-out-btn" id="revSignOutBtn">خروج</button>';
      authBar.querySelector('#revSignOutBtn').addEventListener('click', function () {
        fb.signOut();
      });
      if (!nameInput.value.trim() && user.displayName) {
        nameInput.value = user.displayName;
      }
      if (submitBtn) submitBtn.textContent = '🚀 نشر التقييم فوراً للجميع';
    } else {
      authBar.className = 'qv-auth-bar';
      authBar.innerHTML =
        '<span>للنشر المباشر للجميع باسمك (اختياري):</span>' +
        '<button type="button" class="kauth-google-inline" id="revGoogleSignInBtn">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.56-5.17 3.56-8.83Z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.94-2.9l-3.88-3c-1.08.72-2.45 1.15-4.06 1.15-3.13 0-5.78-2.11-6.73-4.96H1.26v3.11A12 12 0 0 0 12 24Z"/><path fill="#FBBC05" d="M5.27 14.29A7.2 7.2 0 0 1 4.9 12c0-.8.14-1.57.37-2.29V6.6H1.26A12 12 0 0 0 0 12c0 1.94.46 3.77 1.26 5.4l4.01-3.11Z"/><path fill="#EA4335" d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.26 6.6l4.01 3.11c.95-2.85 3.6-4.96 6.73-4.96Z"/></svg>' +
          'دخول بجوجل' +
        '</button>';
      authBar.querySelector('#revGoogleSignInBtn').addEventListener('click', function () {
        if (fb) fb.signInWithGoogle().catch(function () {});
      });
      if (submitBtn) submitBtn.textContent = '💬 إرسال التقييم عبر واتساب (بدون دخول)';
    }
  }

  function renderPublished() {
    var fb = window.KonoozFirebase;
    var all = liveReviews.concat(PUBLISHED_REVIEWS);
    if (!all.length) {
      pubList.innerHTML =
        '<div class="rev-empty-box">' +
          '<div style="font-size:2rem;margin-bottom:0.4rem;">🌟</div>' +
          '<strong>كن أول من يشاركنا تجربته هنا!</strong>' +
          '<p>سجّل دخول اختياري بحساب Google لنشر تقييمك فوراً للجميع باسمك، أو أرسله عبر واتساب، أو قيّمنا مباشرة على خرائط جوجل.</p>' +
          '<a href="' + GMAPS_URL + '" target="_blank" rel="noopener" class="btn btn-primary btn-sm">⭐ تصفّح وقيّم على خرائط جوجل</a>' +
        '</div>';
      return;
    }
    pubList.innerHTML = '<div class="rev-cards-stack">' + all.map(function (r) {
      var avatar = r.photoURL
        ? '<img src="' + esc(r.photoURL) + '" alt="" class="qv-rev-avatar" referrerpolicy="no-referrer" />'
        : (r.id ? '<span class="qv-rev-avatar-fallback">👤</span>' : '');
      var delBtn = (r.id && fb && fb.canDelete(r))
        ? '<button type="button" class="qv-rev-del" data-del-site="' + esc(r.id) + '" title="حذف التعليق">🗑️ حذف</button>'
        : '';
      return '<article class="rev-card ' + (r.id ? 'is-live' : '') + '">' +
        '<div class="rev-card-head">' +
          '<div class="qv-rev-author">' + avatar + '<strong>' + esc(r.name) + '</strong>' + (r.city ? ' <span class="rev-city">• ' + esc(r.city) + '</span>' : '') + '</div>' +
          '<span class="rev-stars" aria-label="' + r.stars + ' من 5">' + starsStr(r.stars) + '</span>' +
        '</div>' +
        '<div class="rev-topic-pill">' + esc(r.topic || 'تقييم عام') + (r.id ? ' • موثّق بجوجل' : '') + '</div>' +
        '<p class="rev-body">' + esc(r.text) + '</p>' +
        '<div class="qv-rev-meta"><span>' + esc(r.date || '') + '</span>' + delBtn + '</div>' +
      '</article>';
    }).join('') + '</div>';

    pubList.querySelectorAll('[data-del-site]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var docId = btn.getAttribute('data-del-site');
        if (!confirm('هل تريد حذف هذا التعليق نهائياً؟')) return;
        fb.deleteSiteReview(docId)
          .then(loadLive)
          .catch(function () { alert('تعذّر حذف التعليق.'); });
      });
    });
  }

  function loadLive() {
    if (!window.KonoozFirebase) return;
    window.KonoozFirebase.fetchSiteReviews().then(function (list) {
      liveReviews = list || [];
      renderPublished();
    });
  }

  function renderMyDrafts() {
    var list = [];
    try { list = JSON.parse(localStorage.getItem(DRAFTS_KEY) || '[]'); } catch (e) {}
    if (!Array.isArray(list) || !list.length) {
      myCard.hidden = true;
      return;
    }
    myCard.hidden = false;
    myList.innerHTML = list.map(function (r) {
      return '<article class="rev-card is-draft">' +
        '<div class="rev-card-head">' +
          '<strong>' + esc(r.name) + '</strong>' +
          '<span class="rev-stars">' + starsStr(r.stars) + '</span>' +
        '</div>' +
        '<div class="rev-topic-pill">' + esc(r.topic) + ' — قيد المراجعة</div>' +
        '<p class="rev-body">' + esc(r.text) + '</p>' +
        '<div class="rev-date">' + esc(r.date) + '</div>' +
      '</article>';
    }).join('');
  }

  function buildMessage() {
    var nm = (nameInput.value || '').trim();
    var ct = (cityInput.value || '').trim();
    var tp = topicSelect.value;
    var tx = (textInput.value || '').trim();
    return '⭐ تقييم / تعليق جديد لمتجر عطارة كنوز الأرض\n' +
      'الاسم: ' + nm + (ct ? ' (' + ct + ')' : '') + '\n' +
      'التقييم: ' + starsStr(rating) + ' (' + rating + '/5)\n' +
      'الموضوع: ' + tp + '\n' +
      'التعليق: ' + tx + '\n' +
      'التاريخ: ' + new Date().toISOString().slice(0, 10);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var nm = (nameInput.value || '').trim();
    var tx = (textInput.value || '').trim();
    if (!nm || tx.length < 2) return;

    var fb = window.KonoozFirebase;
    var user = fb ? fb.getUser() : null;
    if (user) {
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'جارٍ النشر...'; }
      fb.addSiteReview({
        name: nm,
        city: (cityInput.value || '').trim(),
        topic: topicSelect.value,
        stars: rating,
        text: tx
      }).then(function () {
        sentBanner.innerHTML = '<strong>🎉 تم نشر تقييمك فوراً للجميع باسمك!</strong><p>شكراً لك! يمكنك أيضاً نشر تقييمك على <a href="' + GMAPS_URL + '" target="_blank" rel="noopener">خرائط جوجل ←</a></p>';
        sentBanner.hidden = false;
        form.reset();
        rating = 5;
        paintStars();
        renderAuthBar();
        loadLive();
      }).catch(function () {
        alert('تعذّر نشر التقييم حالياً — تأكّد من اتصالك بالإنترنت أو من حفظ Rules في Firebase.');
      }).finally(function () {
        if (submitBtn) { submitBtn.disabled = false; renderAuthBar(); }
      });
      return;
    }

    var rec = {
      name: nm,
      city: (cityInput.value || '').trim(),
      topic: topicSelect.value,
      stars: rating,
      text: tx,
      date: new Date().toISOString().slice(0, 10)
    };
    try {
      var list = JSON.parse(localStorage.getItem(DRAFTS_KEY) || '[]');
      if (!Array.isArray(list)) list = [];
      list.unshift(rec);
      localStorage.setItem(DRAFTS_KEY, JSON.stringify(list.slice(0, 10)));
    } catch (err) {}

    sentBanner.hidden = false;
    renderMyDrafts();
    window.open('https://wa.me/' + WA_PHONE + '?text=' + encodeURIComponent(buildMessage()), '_blank', 'noopener');
    form.reset();
    rating = 5;
    paintStars();
  });

  copyBtn.addEventListener('click', async function () {
    if (!(nameInput.value || '').trim() || !(textInput.value || '').trim()) {
      alert('اكتب الاسم والتعليق أولاً للنسخ.');
      return;
    }
    var msg = buildMessage();
    try {
      await navigator.clipboard.writeText(msg);
      copyBtn.textContent = '✅ تم النسخ!';
      setTimeout(function () { copyBtn.textContent = '📋 نسخ التقييم'; }, 1600);
    } catch (err) {
      prompt('انسخ التقييم:', msg);
    }
  });

  paintStars();
  renderPublished();
  renderMyDrafts();
  renderAuthBar();
  if (window.KonoozFirebase) {
    window.KonoozFirebase.onAuthChange(function () {
      renderAuthBar();
      renderPublished();
    });
    loadLive();
  }
})();
