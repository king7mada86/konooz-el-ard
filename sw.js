const CACHE_NAME = 'kunuz-al-ard-v35';
const CORE_ASSETS = [
  './',
  './index.html',
  './rates.html',
  './js/news-ticker.js?v=35',
  './js/dhikr.js?v=35',
  './js/prayer.js?v=35',
  './prayer.html',
  './js/radio.js?v=35',
  './weather.html',
  './recipes-picker.html',
  './ramadan-box.html',
  './blends.html',
  './ruqyah.html',
  './hijri.html',
  './daily-quote.html',
  './spin-wheel.html',
  './js/blends.js?v=35',
  './js/ruqyah.js?v=35',
  './js/hijri.js?v=35',
  './js/daily-quote.js?v=35',
  './js/spin-wheel.js?v=35',
  './invoice.html',
  './kids-ramadan.html',
  './social-plan.html',
  './js/invoice.js?v=35',
  './js/kids-ramadan.js?v=35',
  './js/social-plan.js?v=35',
  './tools.html',
  './quran.html',
  './cards.html',
  './quiz.html',
  './shopping-list.html',
  './calculators.html',
  './js/quran.js?v=35',
  './js/cards.js?v=35',
  './js/quiz.js?v=35',
  './js/shopping-list.js?v=35',
  './js/calculators.js?v=35',
  './adhkar.html',
  './about.html',
  './privacy.html',
  './terms.html',
  './articles/index.html',
  './stories/index.html',
  './stories/seven-well-ch1.html',
  './css/styles.css?v=35',
  './js/data.js?v=35',
  './js/app.js?v=35',
  './js/share.js?v=35',
  './js/protect.js?v=35',
  './manifest.webmanifest',
  './assets/icons/favicon-64.png',
  './assets/icons/logo.jpg',
  './assets/icons/apple-touch-icon.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png'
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
