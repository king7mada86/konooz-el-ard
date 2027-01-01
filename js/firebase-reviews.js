/* ==========================================================================
   عطارة كنوز الأرض — تكامل Firebase (اختياري بالكامل لتسجيل الدخول بجوجل والتقييمات الحية)
   - تسجيل الدخول اختياري تماماً ولا يمنع التصفح أو الشراء أو الإرسال عبر واتساب.
   - يمكن للزائر إخفاء زر الدخول العائم بالضغط على ×.
   - صلاحية حذف أي تعليق مخالف: المالك (hamadan457@gmail.com) أو صاحب التعليق نفسه.
   ========================================================================== */
(function () {
  'use strict';

  var ADMIN_EMAIL = 'hamadan457@gmail.com';
  var DISMISS_KEY = 'konooz_auth_pill_dismissed_v1';

  var FIREBASE_CONFIG = {
    apiKey: 'AIzaSyA8kM13LU-TGNH7x2FYb08_FOKuqkpl9Ug',
    authDomain: 'konooz-el-ard.firebaseapp.com',
    projectId: 'konooz-el-ard',
    storageBucket: 'konooz-el-ard.firebasestorage.app',
    messagingSenderId: '207633010786',
    appId: '1:207633010786:web:aa8e66eaa137e20cdfc13b',
    measurementId: 'G-CQK6Q59P17'
  };

  var state = {
    ready: false,
    user: null,
    db: null,
    auth: null,
    productReviewsMap: {},
    productReviewsLoaded: false,
    siteReviews: [],
    listeners: []
  };

  function isAdmin(user) {
    return !!(user && user.email === ADMIN_EMAIL && user.emailVerified);
  }

  function formatTs(ts) {
    try {
      if (!ts) return new Date().toISOString().slice(0, 10);
      if (typeof ts.toDate === 'function') return ts.toDate().toISOString().slice(0, 10);
      if (typeof ts === 'string') return ts.slice(0, 10);
    } catch (e) {}
    return '';
  }

  function notify() {
    state.listeners.forEach(function (fn) {
      try { fn(state.user); } catch (e) {}
    });
    renderFloatingPill();
  }

  function init() {
    if (state.ready) return true;
    if (typeof window.firebase === 'undefined') return false;
    try {
      if (!window.firebase.apps || !window.firebase.apps.length) {
        window.firebase.initializeApp(FIREBASE_CONFIG);
      }
      state.auth = window.firebase.auth();
      state.db = window.firebase.firestore();
      state.ready = true;

      state.auth.onAuthStateChanged(function (u) {
        state.user = u || null;
        notify();
      });

      // Handle redirect result silently on mobile browsers
      state.auth.getRedirectResult().catch(function () {});
      return true;
    } catch (err) {
      return false;
    }
  }

  function signInWithGoogle() {
    if (!init()) {
      alert('تعذّر تحميل خدمة تسجيل الدخول حالياً. تأكّد من اتصال الإنترنت وحاول مرة أخرى.');
      return Promise.reject(new Error('firebase_unavailable'));
    }
    var provider = new window.firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    return state.auth.signInWithPopup(provider).catch(function (err) {
      var code = err && err.code;
      if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
        return state.auth.signInWithRedirect(provider);
      }
      if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        alert('لم يكتمل تسجيل الدخول: ' + (err.message || code));
      }
      throw err;
    });
  }

  function signOut() {
    if (!init()) return Promise.resolve();
    return state.auth.signOut();
  }

  function fetchSiteReviews() {
    if (!init()) return Promise.resolve([]);
    return state.db.collection('siteReviews')
      .orderBy('createdAt', 'desc')
      .limit(60)
      .get()
      .then(function (snap) {
        var list = [];
        snap.forEach(function (doc) {
          var d = doc.data() || {};
          list.push({
            id: doc.id,
            uid: d.uid || '',
            name: d.name || 'عميل',
            photoURL: d.photoURL || '',
            city: d.city || '',
            topic: d.topic || 'تقييم عام',
            stars: Number(d.stars) || 5,
            text: d.text || '',
            date: formatTs(d.createdAt)
          });
        });
        state.siteReviews = list;
        return list;
      })
      .catch(function () {
        return state.siteReviews;
      });
  }

  function addSiteReview(payload) {
    if (!init() || !state.user) return Promise.reject(new Error('auth_required'));
    var cleanName = String(payload.name || state.user.displayName || 'عميل').trim().slice(0, 60);
    var cleanText = String(payload.text || '').trim().slice(0, 500);
    var stars = Math.max(1, Math.min(5, parseInt(payload.stars, 10) || 5));
    if (cleanText.length < 2) return Promise.reject(new Error('short_text'));

    return state.db.collection('siteReviews').add({
      uid: state.user.uid,
      name: cleanName || 'عميل',
      photoURL: String(state.user.photoURL || '').slice(0, 500),
      city: String(payload.city || '').trim().slice(0, 40),
      topic: String(payload.topic || 'تقييم عام').trim().slice(0, 60),
      stars: stars,
      text: cleanText,
      createdAt: window.firebase.firestore.FieldValue.serverTimestamp()
    });
  }

  function deleteSiteReview(docId) {
    if (!init() || !state.user) return Promise.reject(new Error('auth_required'));
    return state.db.collection('siteReviews').doc(docId).delete();
  }

  function fetchAllProductReviews() {
    if (!init()) return Promise.resolve({});
    return state.db.collection('productReviews')
      .orderBy('createdAt', 'desc')
      .limit(300)
      .get()
      .then(function (snap) {
        var map = {};
        snap.forEach(function (doc) {
          var d = doc.data() || {};
          var pid = d.productId;
          if (!pid) return;
          if (!map[pid]) map[pid] = [];
          map[pid].push({
            id: doc.id,
            productId: pid,
            uid: d.uid || '',
            name: d.name || 'عميل',
            photoURL: d.photoURL || '',
            stars: Number(d.stars) || 5,
            text: d.text || '',
            date: formatTs(d.createdAt)
          });
        });
        state.productReviewsMap = map;
        state.productReviewsLoaded = true;
        return map;
      })
      .catch(function () {
        return state.productReviewsMap;
      });
  }

  function addProductReview(payload) {
    if (!init() || !state.user) return Promise.reject(new Error('auth_required'));
    var pid = String(payload.productId || '').trim().slice(0, 80);
    var cleanName = String(payload.name || state.user.displayName || 'عميل').trim().slice(0, 60);
    var cleanText = String(payload.text || '').trim().slice(0, 400);
    var stars = Math.max(1, Math.min(5, parseInt(payload.stars, 10) || 5));
    if (!pid || cleanText.length < 2) return Promise.reject(new Error('invalid'));

    return state.db.collection('productReviews').add({
      productId: pid,
      uid: state.user.uid,
      name: cleanName || 'عميل',
      photoURL: String(state.user.photoURL || '').slice(0, 500),
      stars: stars,
      text: cleanText,
      createdAt: window.firebase.firestore.FieldValue.serverTimestamp()
    });
  }

  function deleteProductReview(docId) {
    if (!init() || !state.user) return Promise.reject(new Error('auth_required'));
    return state.db.collection('productReviews').doc(docId).delete();
  }

  function canDelete(review) {
    if (!state.user || !review) return false;
    return isAdmin(state.user) || (review.uid && review.uid === state.user.uid);
  }

  function onAuthChange(fn) {
    if (typeof fn === 'function') {
      state.listeners.push(fn);
      if (state.ready) fn(state.user);
    }
  }

  // Optional dismissible floating sign-in pill (NEVER forced, hides cleanly with ×)
  function renderFloatingPill() {
    var existing = document.getElementById('konoozAuthPill');
    if (document.body && document.body.hasAttribute('data-no-auth-pill')) {
      if (existing) existing.remove();
      return;
    }
    var dismissed = false;
    try { dismissed = localStorage.getItem(DISMISS_KEY) === '1'; } catch (e) {}

    if (dismissed && !state.user) {
      if (existing) existing.remove();
      return;
    }

    if (!existing) {
      existing = document.createElement('div');
      existing.id = 'konoozAuthPill';
      existing.className = 'kauth-pill no-print';
      document.body.appendChild(existing);
    }

    if (state.user) {
      var nm = (state.user.displayName || state.user.email || 'حسابك').split(' ')[0];
      var photo = state.user.photoURL
        ? '<img src="' + String(state.user.photoURL).replace(/"/g, '&quot;') + '" alt="" class="kauth-avatar" referrerpolicy="no-referrer" />'
        : '<span class="kauth-avatar-fallback">👤</span>';
      var admBadge = isAdmin(state.user) ? ' <span class="kauth-admin-tag">إدارة</span>' : '';
      existing.innerHTML =
        photo +
        '<span class="kauth-name">' + String(nm).replace(/[<>]/g, '') + admBadge + '</span>' +
        '<button type="button" class="kauth-out-btn" id="kauthSignOutBtn" title="تسجيل الخروج">خروج</button>' +
        '<button type="button" class="kauth-close-btn" id="kauthCloseBtn" aria-label="إخفاء">×</button>';
      existing.querySelector('#kauthSignOutBtn').addEventListener('click', signOut);
      existing.querySelector('#kauthCloseBtn').addEventListener('click', function () {
        existing.remove();
      });
    } else {
      existing.innerHTML =
        '<button type="button" class="kauth-google-btn" id="kauthSignInBtn" title="تسجيل دخول اختياري لنشر التقييمات باسمك">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.56-5.17 3.56-8.83Z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.94-2.9l-3.88-3c-1.08.72-2.45 1.15-4.06 1.15-3.13 0-5.78-2.11-6.73-4.96H1.26v3.11A12 12 0 0 0 12 24Z"/><path fill="#FBBC05" d="M5.27 14.29A7.2 7.2 0 0 1 4.9 12c0-.8.14-1.57.37-2.29V6.6H1.26A12 12 0 0 0 0 12c0 1.94.46 3.77 1.26 5.4l4.01-3.11Z"/><path fill="#EA4335" d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.26 6.6l4.01 3.11c.95-2.85 3.6-4.96 6.73-4.96Z"/></svg>' +
          '<span>دخول اختياري (Google)</span>' +
        '</button>' +
        '<button type="button" class="kauth-close-btn" id="kauthDismissBtn" aria-label="إخفاء زر تسجيل الدخول" title="إخفاء">×</button>';
      existing.querySelector('#kauthSignInBtn').addEventListener('click', function () {
        signInWithGoogle().catch(function () {});
      });
      existing.querySelector('#kauthDismissBtn').addEventListener('click', function () {
        try { localStorage.setItem(DISMISS_KEY, '1'); } catch (e) {}
        existing.remove();
      });
    }
  }

  window.KonoozFirebase = {
    init: init,
    getUser: function () { return state.user; },
    isAdmin: isAdmin,
    canDelete: canDelete,
    onAuthChange: onAuthChange,
    signInWithGoogle: signInWithGoogle,
    signOut: signOut,
    fetchSiteReviews: fetchSiteReviews,
    addSiteReview: addSiteReview,
    deleteSiteReview: deleteSiteReview,
    fetchAllProductReviews: fetchAllProductReviews,
    getProductReviews: function (pid) { return state.productReviewsMap[pid] || []; },
    addProductReview: addProductReview,
    deleteProductReview: deleteProductReview
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      init();
      renderFloatingPill();
    });
  } else {
    init();
    renderFloatingPill();
  }
})();
