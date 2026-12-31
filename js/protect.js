/* ==========================================================================
   عطارة كنوز الأرض — حماية مبسّطة ضد النسخ المباشر في صفحات القصص والروايات
   (لا تؤثر على محركات البحث SEO أو إعلانات AdSense أو أزرار المشاركة)
   ========================================================================== */
(function () {
  var toastTimer = null;

  function showNotice(msg) {
    var el = document.getElementById('copyProtectToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'copyProtectToast';
      el.className = 'copy-protect-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove('show');
    }, 2600);
  }

  function isProtectedTextTarget(target) {
    if (!target || !target.closest) return false;
    // Allow interactive controls, links, share chips, and form fields
    if (target.closest('a, button, input, textarea, select, .article-share-box, .story-pagination, .sponsor-slot')) {
      return false;
    }
    return Boolean(target.closest('.story-protected'));
  }

  document.addEventListener('contextmenu', function (e) {
    if (isProtectedTextTarget(e.target)) {
      e.preventDefault();
      showNotice('© المحتوى محمي بحقوق النشر — شارك الرابط عبر أزرار المشاركة');
    }
  });

  document.addEventListener('copy', function (e) {
    var sel = window.getSelection && window.getSelection();
    if (!sel || !sel.rangeCount || sel.isCollapsed) return;
    var node = sel.anchorNode;
    var el = node && node.nodeType === 1 ? node : (node ? node.parentElement : null);
    if (el && isProtectedTextTarget(el)) {
      e.preventDefault();
      showNotice('© يُمنع نسخ نص القصة — يمكنك مشاركة الرابط مع أصدقائك');
    }
  });

  document.addEventListener('cut', function (e) {
    if (isProtectedTextTarget(e.target)) {
      e.preventDefault();
    }
  });

  document.addEventListener('dragstart', function (e) {
    if (e.target && e.target.tagName === 'IMG' && e.target.closest('.story-protected')) {
      e.preventDefault();
    }
  });
})();
