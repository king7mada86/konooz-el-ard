/* ==========================================================================
   عطارة كنوز الأرض — شريط الأخبار اللحظي (عناوين فقط مع رابط المصدر الأصلي)
   يحمّل لقطة محلية سريعة ثم يحدّثها تلقائياً من BBC عربي عبر rss2json عند التوفر
   ========================================================================== */
(function () {
  var bar = document.getElementById('newsTickerBar');
  if (!bar) return;
  var track = document.getElementById('newsTickerTrack');
  var closeBtn = document.getElementById('newsTickerClose');
  var timeEl = document.getElementById('newsTickerTime');
  var HIDE_KEY = 'kunuz_news_hidden';

  try {
    if (sessionStorage.getItem(HIDE_KEY) === '1') {
      bar.style.display = 'none';
      return;
    }
  } catch (e) {}

  if (closeBtn) {
    closeBtn.addEventListener('click', function () {
      bar.style.display = 'none';
      try { sessionStorage.setItem(HIDE_KEY, '1'); } catch (e) {}
    });
  }

  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderItems(items, label) {
    if (!items || !items.length || !track) return;
    var chunk = items.map(function (it) {
      var safeUrl = /^https:\/\//i.test(it.url) ? it.url : '#';
      return (
        '<a class="news-item" href="' + escapeHtml(safeUrl) + '" target="_blank" rel="noopener noreferrer">' +
          '<span class="news-src">' + escapeHtml(it.source || 'أخبار') + '</span>' +
          '<span class="news-ttl">' + escapeHtml(it.title) + '</span>' +
        '</a>'
      );
    }).join('<span class="news-sep" aria-hidden="true">•</span>');

    // Duplicate once for seamless infinite CSS marquee
    track.innerHTML = chunk + '<span class="news-sep" aria-hidden="true">•</span>' + chunk;
    if (timeEl && label) timeEl.textContent = label;
  }

  function formatAgo(iso) {
    if (!iso) return '';
    try {
      var d = new Date(iso);
      return d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
    } catch (e) { return ''; }
  }

  var basePrefix = bar.getAttribute('data-base') || '';
  var localUrl = basePrefix + 'assets/data/news.json';

  fetch(localUrl, { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (data) {
      if (data && data.items && data.items.length) {
        renderItems(data.items, data.updatedAt ? ('آخر تحديث ' + formatAgo(data.updatedAt)) : '');
      }
    })
    .catch(function () {});

  // Try live refresh from BBC Arabic RSS via CORS-friendly rss2json (optional progressive enhancement)
  var rssBridge = 'https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent('https://feeds.bbci.co.uk/arabic/rss.xml');
  fetch(rssBridge)
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (res) {
      if (!res || res.status !== 'ok' || !res.items || !res.items.length) return;
      var liveItems = res.items.slice(0, 12).map(function (it) {
        return {
          title: (it.title || '').trim(),
          url: it.link || '',
          source: 'BBC عربي'
        };
      }).filter(function (x) { return x.title && /^https:\/\//i.test(x.url); });
      if (liveItems.length >= 4) {
        renderItems(liveItems, 'مباشر الآن');
      }
    })
    .catch(function () {});
})();
