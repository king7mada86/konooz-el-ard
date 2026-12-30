const CACHE_NAME = 'kunuz-al-ard-v11';
const CORE_ASSETS = [
  './',
  './index.html',
  './rates.html',
  './about.html',
  './privacy.html',
  './terms.html',
  './articles/index.html',
  './css/styles.css',
  './js/data.js',
  './js/app.js',
  './manifest.webmanifest',
  './assets/icons/favicon-64.png',
  './assets/icons/logo.jpg',
  './assets/icons/apple-touch-icon.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/images/hero-apothecary.jpg',
  './assets/images/spices.jpg',
  './assets/images/wells-spices.jpg',
  './assets/images/herbs.jpg',
  './assets/images/oils.jpg',
  './assets/images/honey.jpg',
  './assets/images/nuts.jpg',
  './assets/images/blends.jpg',
  './assets/images/grains.jpg',
  './assets/images/cooking-oils.jpg',
  './assets/images/sugar-grocery.jpg',
  './assets/images/tea-coffee.jpg',
  './assets/images/juices.jpg',
  './assets/images/chocolates.jpg',
  './assets/images/nutella.jpg',
  './assets/images/baking-cake.jpg',
  './assets/images/snacks.jpg',
  './assets/images/soap-care.jpg',
  './assets/images/detergents.jpg',
  './assets/images/farm-grains.jpg',
  './assets/images/feeds.jpg',
  './assets/images/saffron.jpg',
  './assets/images/cardamom.jpg',
  './assets/images/sumac.jpg',
  './assets/images/cinnamon.jpg',
  './assets/images/hibiscus.jpg',
  './assets/images/chamomile.jpg',
  './assets/images/mint.jpg',
  './assets/images/blackseed-oil.jpg',
  './assets/images/rosemary-oil.jpg',
  './assets/images/honeycomb.jpg',
  './assets/images/pistachio.jpg',
  './assets/images/dates.jpg',
  './assets/images/turmeric.jpg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const reqUrl = new URL(event.request.url);
  if (reqUrl.origin !== location.origin) return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return res;
        })
        .catch(() => caches.match('./index.html'));
    })
  );
});
