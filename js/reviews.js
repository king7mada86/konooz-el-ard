(function () {
  'use strict';

  var WA_PHONE = '201115988939';
  var GMAPS_URL = 'https://maps.app.goo.gl/dXpxp73bh3AWJaDx5';
  var DRAFTS_KEY = 'konooz_my_reviews_v1';

  // قائمة التقييمات المعتمدة من الإدارة للنشر العام للجميع.
  // لا نضع أي تقييمات وهمية؛ عند اعتماد تقييم حقيقي من واتساب أضفه هنا بصيغة:
  // { name: 'الاسم', city: 'إدفو', topic: 'المنتجات والجودة', stars: 5, text: 'نص التقييم', date: '2027-01-01' }
  var PUBLISHED_REVIEWS = [];

  var RATING_LABELS = {
    1: '1 / 5 — يحتاج تحسين',
    2: '2 / 5 — مقبول',
    3: '3 / 5 — جيد',
    4: '4 / 5 — جيد جداً',
    5: '5 / 5 — ممتاز جداً'
  };

  var rating = 5;
  var picker = document.getElementById('starPicker');
  var starLabel = document.getElementById('starLabel');
  var form = document.getElementById('reviewForm');
  var nameInput = document.getElementById('revName');
  var cityInput = document.getElementById('revCity');
  var topicSelect = document.getElementById('revTopic');
  var textInput = document.getElementById('revText');
  var copyBtn = document.getElementById('revCopyBtn');
  var sentBanner = document.getElementById('revSentBanner');
  var pubList = document.getElementById('publishedReviewsList');
  var myCard = document.getElementById('myDraftReviewsCard');
  var myList = document.getElementById('myDraftReviewsList');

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

  function renderPublished() {
    if (!PUBLISHED_REVIEWS.length) {
      pubList.innerHTML =
        '<div class="rev-empty-box">' +
          '<div style="font-size:2rem;margin-bottom:0.4rem;">🌟</div>' +
          '<strong>كن أول من يشاركنا تجربته هنا!</strong>' +
          '<p>ننشر فقط التقييمات الحقيقية بعد مراجعتها، ويمكنك مشاهدة أو إضافة التقييمات العامة مباشرة على خرائط جوجل.</p>' +
          '<a href="' + GMAPS_URL + '" target="_blank" rel="noopener" class="btn btn-primary btn-sm">⭐ تصفّح وقيّم على خرائط جوجل</a>' +
        '</div>';
      return;
    }
    pubList.innerHTML = '<div class="rev-cards-stack">' + PUBLISHED_REVIEWS.map(function (r) {
      return '<article class="rev-card">' +
        '<div class="rev-card-head">' +
          '<div><strong>' + esc(r.name) + '</strong>' + (r.city ? ' <span class="rev-city">• ' + esc(r.city) + '</span>' : '') + '</div>' +
          '<span class="rev-stars" aria-label="' + r.stars + ' من 5">' + starsStr(r.stars) + '</span>' +
        '</div>' +
        '<div class="rev-topic-pill">' + esc(r.topic || 'تقييم عام') + '</div>' +
        '<p class="rev-body">' + esc(r.text) + '</p>' +
        (r.date ? '<div class="rev-date">' + esc(r.date) + '</div>' : '') +
      '</article>';
    }).join('') + '</div>';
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
    if (!nm || !tx) return;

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
})();
