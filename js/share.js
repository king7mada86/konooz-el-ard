/* ==========================================================================
   عطارة كنوز الأرض — مشاركة المقالات على تطبيقات التواصل الاجتماعي
   ========================================================================== */
(function () {
  function ensureToast() {
    let el = document.getElementById('articleShareToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'articleShareToast';
      el.className = 'share-toast';
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    return el;
  }

  function showShareToast(msg) {
    const el = ensureToast();
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function buildShareLinks(url, title, text) {
    const fullText = `${title}${text ? ' — ' + text : ''}`;
    return {
      whatsapp: `https://wa.me/?text=${encodeURIComponent(fullText + '\n' + url)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(fullText)}`,
      telegram: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(fullText)}`,
      x: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(fullText)}`,
    };
  }

  function copyLink(url) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url)
        .then(() => showShareToast('تم نسخ الرابط! شاركه الآن مع أصدقائك'))
        .catch(() => fallbackCopy(url));
    } else {
      fallbackCopy(url);
    }
  }

  function fallbackCopy(url) {
    const inp = document.createElement('input');
    inp.value = url;
    document.body.appendChild(inp);
    inp.select();
    try {
      document.execCommand('copy');
      showShareToast('تم نسخ الرابط! شاركه الآن مع أصدقائك');
    } catch (_) {
      showShareToast('انسخ الرابط من شريط العنوان أعلاه');
    }
    document.body.removeChild(inp);
  }

  function initArticleShareBoxes() {
    document.querySelectorAll('.article-share-box').forEach((box) => {
      const url = window.location.href.split('#')[0];
      const title = box.getAttribute('data-share-title') || document.title;
      const text = box.getAttribute('data-share-text') || 'اقرأ هذا المقال المفيد من عطارة كنوز الأرض';
      const links = buildShareLinks(url, title, text);

      const map = {
        whatsapp: links.whatsapp,
        facebook: links.facebook,
        telegram: links.telegram,
        x: links.x,
      };
      Object.keys(map).forEach((net) => {
        const a = box.querySelector(`[data-net="${net}"]`);
        if (a) a.setAttribute('href', map[net]);
      });

      const nativeBtn = box.querySelector('[data-net="native"]');
      if (nativeBtn) {
        if (typeof navigator.share === 'function') {
          nativeBtn.style.display = 'inline-flex';
          nativeBtn.addEventListener('click', () => {
            navigator.share({ title, text, url }).catch(() => {});
          });
        } else {
          nativeBtn.style.display = 'none';
        }
      }

      const copyBtn = box.querySelector('[data-net="copy"]');
      copyBtn?.addEventListener('click', () => copyLink(url));
    });

    // أزرار مشاركة بطاقات المقالات في صفحة دليل الأعشاب
    document.querySelectorAll('[data-card-share]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const rel = btn.getAttribute('data-share-url') || '';
        const url = new URL(rel, window.location.href).href;
        const title = btn.getAttribute('data-share-title') || 'عطارة كنوز الأرض';
        const text = 'مقال مفيد من دليل الأعشاب — عطارة كنوز الأرض';
        if (typeof navigator.share === 'function') {
          navigator.share({ title, text, url }).catch(() => {});
        } else {
          copyLink(url);
        }
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initArticleShareBoxes);
  } else {
    initArticleShareBoxes();
  }
})();
