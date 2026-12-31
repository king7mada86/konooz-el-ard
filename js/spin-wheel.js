(function () {
  const STORAGE_KEY = 'konooz_spin_wheel_v1';
  const WA_PHONE = '201115988939';

  const SEGMENTS = [
    { label: 'خصم 10%', color: '#0E3D28', code: 'KUNUZ10', title: '🎉 مبروك! خصم 10% على طلبك', desc: 'استخدم الكود KUNUZ10 عند تأكيد طلبك من المتجر (للطلبات فوق 300 ج.م).' },
    { label: 'عينة هدية', color: '#C6932E', code: 'SPICE-GIFT', title: '🌿 مبروك! عينة بهارات مجانية', desc: 'تحصل على عينة بهارات طازجة هدية مجانية مع أي طلب بقيمة 250 ج.م فأكثر.' },
    { label: 'خصم 5%', color: '#1E546E', code: 'KUNUZ5', title: '✨ مبروك! خصم 5% فوري', desc: 'خصم 5% على إجمالي طلبك من العطارة والبقالة عبر واتساب.' },
    { label: 'شحن 500+', color: '#7A4B2A', code: 'FREE500', title: '🚚 شحن مجاني لطلبك!', desc: 'استمتع بشحن مجاني تماماً لطلباتك بقيمة 500 ج.م فأكثر.' },
    { label: 'باكت هدية', color: '#1B6B46', code: 'TEA-GIFT', title: '🍵 مبروك! باكت عشب هدية', desc: 'هدية باكت نعناع أو ينسون مجاني مع طلبك القادم من المتجر.' },
    { label: 'بركة وخصم 5%', color: '#9E5E24', code: 'BARAKA5', title: '💚 الله يبارك لك + خصم 5%', desc: 'رزقك الله الخير والبركة، ولك خصم 5% هدية عند طلبك اليوم عبر واتساب.' }
  ];

  const canvas = document.getElementById('spinCanvas');
  const ctx = canvas.getContext('2d');
  const spinBtn = document.getElementById('spinBtn');
  const statusText = document.getElementById('wheelStatusText');
  const prizePanel = document.getElementById('wheelPrizePanel');
  const prizeTitle = document.getElementById('wheelPrizeTitle');
  const prizeDesc = document.getElementById('wheelPrizeDesc');
  const codeBox = document.getElementById('wheelCodeBox');
  const codeText = document.getElementById('wheelCodeText');
  const copyBtn = document.getElementById('wheelCopyCodeBtn');
  const claimWaBtn = document.getElementById('wheelClaimWaBtn');

  const todayKey = new Date().toISOString().slice(0, 10);
  let currentAngle = 0;
  let spinning = false;
  let lastPrize = null;

  function drawWheel(rotAngle) {
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const r = cx - 16;
    const slice = (Math.PI * 2) / SEGMENTS.length;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Outer gold ring
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r + 10, 0, Math.PI * 2);
    ctx.fillStyle = '#D9A438';
    ctx.fill();
    ctx.restore();

    SEGMENTS.forEach((seg, i) => {
      const start = rotAngle + i * slice;
      const end = start + slice;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, end);
      ctx.closePath();
      ctx.fillStyle = seg.color;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Text
      ctx.translate(cx, cy);
      ctx.rotate(start + slice / 2);
      ctx.direction = 'rtl';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 21px Tajawal, sans-serif';
      ctx.fillText(seg.label, r * 0.61, 0);
      ctx.restore();
    });

    // Center hub
    ctx.beginPath();
    ctx.arc(cx, cy, 38, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#D9A438';
    ctx.stroke();
    ctx.fillStyle = '#0E3D28';
    ctx.font = 'bold 20px Tajawal, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('كنوز', cx, cy + 1);
  }

  function showPrize(seg, alreadyPlayed) {
    lastPrize = seg;
    statusText.textContent = alreadyPlayed
      ? '✅ لقد استخدمت محاولتك اليوم — عد غداً لمحاولة جديدة! وهذه جائزتك المحفوظة لليوم:'
      : '🎊 تهانينا! هذه جائزتك لليوم:';
    prizePanel.hidden = false;
    prizeTitle.textContent = seg.title;
    prizeDesc.textContent = seg.desc;
    if (seg.code) {
      codeBox.hidden = false;
      codeText.textContent = seg.code;
    } else {
      codeBox.hidden = true;
    }
    spinBtn.disabled = true;
    spinBtn.textContent = 'عد غداً لمحاولة جديدة ⏳';
  }

  function checkSavedSpin() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (saved && saved.date === todayKey && typeof saved.idx === 'number' && SEGMENTS[saved.idx]) {
        showPrize(SEGMENTS[saved.idx], true);
      }
    } catch (e) {}
  }

  spinBtn.addEventListener('click', () => {
    if (spinning || spinBtn.disabled) return;
    spinning = true;
    spinBtn.disabled = true;

    const winnerIdx = Math.floor(Math.random() * SEGMENTS.length);
    const slice = (Math.PI * 2) / SEGMENTS.length;
    // Pointer is at top (-PI/2). Align center of winnerIdx slice with -PI/2.
    const targetMod = ((-Math.PI / 2) - (winnerIdx + 0.5) * slice) % (Math.PI * 2);
    const normalizedTarget = (targetMod + Math.PI * 2) % (Math.PI * 2);
    const startAngle = currentAngle;
    const totalRotation = Math.PI * 2 * 6 + ((normalizedTarget - (startAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2));
    const duration = 4200;
    const startTime = performance.now();

    function frame(now) {
      const t = Math.min(1, (now - startTime) / duration);
      const ease = 1 - Math.pow(1 - t, 4);
      currentAngle = startAngle + totalRotation * ease;
      drawWheel(currentAngle);
      if (t < 1) {
        requestAnimationFrame(frame);
      } else {
        spinning = false;
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify({ date: todayKey, idx: winnerIdx }));
        } catch (e) {}
        showPrize(SEGMENTS[winnerIdx], false);
      }
    }
    requestAnimationFrame(frame);
  });

  copyBtn.addEventListener('click', async () => {
    if (!lastPrize || !lastPrize.code) return;
    try {
      await navigator.clipboard.writeText(lastPrize.code);
      copyBtn.textContent = '✅ تم!';
      setTimeout(() => { copyBtn.textContent = 'نسخ'; }, 1500);
    } catch (e) {
      prompt('انسخ الكود:', lastPrize.code);
    }
  });

  claimWaBtn.addEventListener('click', () => {
    if (!lastPrize) return;
    const msg = `مرحباً عطارة كنوز الأرض،\nفُزت اليوم في عجلة الحظ بـ:\n«${lastPrize.title}»\nالكود: ${lastPrize.code}\nتاريخ اليوم: ${todayKey}`;
    window.open(`https://wa.me/${WA_PHONE}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  });

  drawWheel(0);
  checkSavedSpin();
})();
