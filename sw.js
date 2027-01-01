const CACHE_NAME = 'kunuz-al-ard-v42';
const CORE_ASSETS = [
  './',
  './index.html',
  './rates.html',
  './js/pwa.js?v=42',
  './js/news-ticker.js?v=39',
  './js/dhikr.js?v=39',
  './js/prayer.js?v=39',
  './prayer.html',
  './js/radio.js?v=39',
  './weather.html',
  './recipes-picker.html',
  './ramadan-box.html',
  './blends.html',
  './ruqyah.html',
  './hijri.html',
  './daily-quote.html',
  './spin-wheel.html',
  './js/blends.js?v=39',
  './js/ruqyah.js?v=39',
  './js/hijri.js?v=39',
  './js/daily-quote.js?v=39',
  './js/spin-wheel.js?v=39',
  './invoice.html',
  './kids-ramadan.html',
  './social-plan.html',
  './js/invoice.js?v=39',
  './js/kids-ramadan.js?v=39',
  './js/social-plan.js?v=39',
  './js/site-search.js?v=39',
  './assets/data/search-index.json?v=39',
  './js/firebase-reviews.js?v=39',
  './reviews.html',
  './js/reviews.js?v=39',
  './tools.html',
  './quran.html',
  './cards.html',
  './quiz.html',
  './shopping-list.html',
  './calculators.html',
  './js/quran.js?v=41',
  './js/cards.js?v=39',
  './js/quiz.js?v=39',
  './js/shopping-list.js?v=39',
  './js/calculators.js?v=39',
  './adhkar.html',
  './about.html',
  './privacy.html',
  './terms.html',
  './articles/index.html',
  './stories/index.html',
  './stories/seven-well-ch1.html',
  './css/styles.css?v=39',
  './js/data.js?v=39',
  './js/app.js?v=42',
  './js/share.js?v=39',
  './js/protect.js?v=39',
  './manifest.webmanifest',
  './assets/icons/favicon-64.png?v=40',
  './assets/icons/logo.jpg?v=40',
  './assets/icons/apple-touch-icon.png?v=40',
  './assets/icons/icon-192.png?v=40',
  './assets/icons/icon-512.png?v=40',
  './assets/icons/icon-maskable-512.png?v=40'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const reqUrl = new URL(event.request.url);
  if (reqUrl.origin !== location.origin) return;

  const isCodeOrPage =
    event.request.mode === 'navigate' ||
    reqUrl.pathname.endsWith('/') ||
    reqUrl.pathname.endsWith('.html') ||
    reqUrl.pathname.endsWith('.js') ||
    reqUrl.pathname.endsWith('.css') ||
    reqUrl.pathname.endsWith('.webmanifest');

  if (isCodeOrPage) {
    // Network-First: دائماً يجلب أحدث نسخة من الكتالوج والأسعار، ويعود للكاش عند انقطاع الإنترنت فقط
    event.respondWith(
      fetch(event.request, { cache: 'no-store' })
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return res;
        })
        .catch(() => caches.match(event.request).then((c) => c || caches.match('./index.html')))
    );
    return;
  }

  // الصور والأيقونات: سريع من الكاش مع تحديث تلقائي في الخلفية
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
