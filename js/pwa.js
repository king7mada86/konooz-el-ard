(function () {
  if (window.__konoozPwaInited) return;
  window.__konoozPwaInited = true;

  var scriptEl = document.currentScript;
  var base = (scriptEl && scriptEl.getAttribute('data-pwa-base')) || './';
  if (!base.endsWith('/')) base += '/';

  // Capture beforeinstallprompt immediately before other scripts load
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    window.__deferredInstallPrompt = e;
    document.querySelectorAll('.js-install-app').forEach(function (btn) {
      btn.setAttribute('data-ready', 'true');
    });
    window.dispatchEvent(new CustomEvent('konooz:install-ready'));
  });

  window.addEventListener('appinstalled', function () {
    window.__deferredInstallPrompt = null;
    document.querySelectorAll('.js-install-app').forEach(function (btn) {
      btn.setAttribute('data-installed', 'true');
    });
    window.dispatchEvent(new CustomEvent('konooz:app-installed'));
  });

  // Register unified Service Worker from any page (root, articles/, stories/)
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    var swUrl = base + 'sw.js?v=22';
    window.addEventListener('load', function () {
      navigator.serviceWorker
        .register(swUrl, { updateViaCache: 'none', scope: base })
        .then(function (reg) {
          reg.update().catch(function () {});
        })
        .catch(function () {});
    });
  }

  // Detect if running inside an in-app browser (Facebook, WhatsApp, Instagram, TikTok, etc.)
  var ua = navigator.userAgent || '';
  window.__isInAppBrowser = /FBAN|FBAV|Instagram|Line\/|Twitter|TikTok|Snapchat|MicroMessenger|Telegram|; wv\)/i.test(ua);
  window.__isStandaloneApp =
    (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
    window.navigator.standalone === true;
})();
