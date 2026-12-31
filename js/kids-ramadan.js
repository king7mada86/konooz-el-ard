(function () {
  const STORAGE_KEY = 'konooz_kids_ramadan_v1';
  const TASKS = [
    { id: 'salah', icon: '🕌', label: 'أدّيت صلواتي في وقتها' },
    { id: 'fast', icon: '🌙', label: 'صمت اليوم (أو تدربت على الصيام)' },
    { id: 'quran', icon: '📖', label: 'قرأت أو حفظت آيات من القرآن' },
    { id: 'adhkar', icon: '📿', label: 'قلت أذكار الصباح أو المساء' },
    { id: 'help', icon: '🤝', label: 'ساعدت ماما أو بابا في البيت' },
    { id: 'kind', icon: '💚', label: 'تصدقت أو قلت كلمة طيبة' }
  ];
  const MAX_STARS = 30 * TASKS.length;

  const nameInput = document.getElementById('kidNameInput');
  const daySelect = document.getElementById('kidDaySelect');
  const totalStarsEl = document.getElementById('kidTotalStars');
  const progressFill = document.getElementById('kidProgressFill');
  const badgesRow = document.getElementById('kidBadgesRow');
  const dayHeading = document.getElementById('kidDayHeading');
  const tasksGrid = document.getElementById('kidTasksGrid');
  const daysGrid = document.getElementById('kidDaysGrid');
  const resetBtn = document.getElementById('kidResetBtn');
  const certCanvas = document.getElementById('kidCertCanvas');
  const ctx = certCanvas.getContext('2d');
  const dlBtn = document.getElementById('kidDownloadCertBtn');
  const shareBtn = document.getElementById('kidShareBtn');

  let state = { name: '', day: 1, done: {} };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (saved && typeof saved === 'object') {
      state = { name: saved.name || '', day: saved.day || 1, done: saved.done || {} };
    }
  } catch (e) {}

  nameInput.value = state.name;
  daySelect.innerHTML = Array.from({ length: 30 }, (_, i) =>
    `<option value="${i + 1}" ${state.day === i + 1 ? 'selected' : ''}>اليوم ${i + 1} من رمضان</option>`
  ).join('');

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  function countDayStars(d) {
    const arr = state.done[d] || [];
    return arr.length;
  }

  function countAllStars() {
    let total = 0;
    for (let d = 1; d <= 30; d++) total += countDayStars(d);
    return total;
  }

  function drawCert() {
    const w = certCanvas.width, h = certCanvas.height;
    const total = countAllStars();
    const kidName = state.name.trim() || 'بطل رمضان الصغير';

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#0E3A26');
    grad.addColorStop(0.5, '#175237');
    grad.addColorStop(1, '#092619');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Inner cream panel
    ctx.fillStyle = '#FFFBF1';
    ctx.beginPath();
    ctx.roundRect(42, 42, w - 84, h - 84, 24);
    ctx.fill();

    // Gold frames
    ctx.strokeStyle = '#C9962E';
    ctx.lineWidth = 6;
    ctx.strokeRect(62, 62, w - 124, h - 124);
    ctx.lineWidth = 2;
    ctx.strokeRect(76, 76, w - 152, h - 152);

    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = '#C9962E';
    ctx.font = 'bold 34px Tajawal, sans-serif';
    ctx.fillText('★  شهادة تقدير وتشجيع رمضانية  ★', w / 2, 165);

    ctx.fillStyle = '#0E3D28';
    ctx.font = 'bold 68px Amiri, Tajawal, serif';
    ctx.fillText(kidName, w / 2, 285);

    ctx.strokeStyle = '#C9962E';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(310, 345); ctx.lineTo(890, 345); ctx.stroke();

    ctx.fillStyle = '#333';
    ctx.font = '500 32px Tajawal, sans-serif';
    ctx.fillText('بكل فخر وسعادة نكرّم بطلنا المميز على التزامه الرائع في شهر رمضان', w / 2, 420);
    ctx.fillText('وإنجاز مهام الصلاة والأذكار وقراءة القرآن وبر الوالدين.', w / 2, 470);

    ctx.fillStyle = '#0E3D28';
    ctx.beginPath();
    ctx.roundRect(310, 520, 580, 78, 39);
    ctx.fill();
    ctx.fillStyle = '#F7DC94';
    ctx.font = 'bold 34px Tajawal, sans-serif';
    ctx.fillText(`الرصيد الحالي: ${total} نجمة من ${MAX_STARS}`, w / 2, 560);

    ctx.fillStyle = '#6B5A36';
    ctx.font = 'bold 26px Tajawal, sans-serif';
    ctx.fillText('إهداء من أسرة عطارة كنوز الأرض • رمضان كريم 1448 هـ', w / 2, 668);
  }

  function render() {
    const d = state.day;
    const total = countAllStars();
    const pct = Math.round((total / MAX_STARS) * 100);
    totalStarsEl.textContent = `${total} ⭐`;
    progressFill.style.width = pct + '%';

    const badges = [
      { label: '🌱 بداية مباركة (6+ نجوم)', unlocked: total >= 6 },
      { label: '⭐ بطل الأسبوع (25+ نجمة)', unlocked: total >= 25 },
      { label: '🌙 نجم منتصف الشهر (70+ نجمة)', unlocked: total >= 70 },
      { label: '🏆 بطل العشر الأواخر (120+ نجمة)', unlocked: total >= 120 },
      { label: '👑 ختم الشجرة الذهبية (160+ نجمة)', unlocked: total >= 160 }
    ];
    badgesRow.innerHTML = badges.map((b) =>
      `<span class="kid-badge ${b.unlocked ? 'unlocked' : ''}">${b.label}</span>`
    ).join('');

    dayHeading.textContent = `✨ مهام اليوم ${d} من رمضان (${countDayStars(d)} / ${TASKS.length} نجوم)`;
    const doneArr = state.done[d] || [];
    tasksGrid.innerHTML = TASKS.map((t) => {
      const checked = doneArr.includes(t.id);
      return `<button type="button" class="kid-task-card ${checked ? 'done' : ''}" data-tid="${t.id}">
        <span class="kid-task-icon">${t.icon}</span>
        <span class="kid-task-label">${t.label}</span>
        <span class="kid-task-star">${checked ? '⭐ تم!' : '☆'}</span>
      </button>`;
    }).join('');

    tasksGrid.querySelectorAll('.kid-task-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tid = btn.dataset.tid;
        const cur = new Set(state.done[d] || []);
        if (cur.has(tid)) cur.delete(tid); else cur.add(tid);
        state.done[d] = Array.from(cur);
        save();
        render();
      });
    });

    daysGrid.innerHTML = Array.from({ length: 30 }, (_, i) => {
      const n = i + 1;
      const sc = countDayStars(n);
      const cls = sc === TASKS.length ? 'full' : (sc > 0 ? 'part' : '');
      return `<button type="button" class="kid-day-cell ${cls} ${n === d ? 'active' : ''}" data-d="${n}">
        <strong>يوم ${n}</strong>
        <span>${sc > 0 ? sc + ' ⭐' : '—'}</span>
      </button>`;
    }).join('');

    daysGrid.querySelectorAll('.kid-day-cell').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.day = parseInt(btn.dataset.d, 10);
        daySelect.value = String(state.day);
        save();
        render();
      });
    });

    drawCert();
  }

  nameInput.addEventListener('input', () => { state.name = nameInput.value; save(); drawCert(); });
  daySelect.addEventListener('change', () => { state.day = parseInt(daySelect.value, 10) || 1; save(); render(); });
  resetBtn.addEventListener('click', () => {
    if (confirm('هل تريد تصفير جميع النجوم لبدء جدول جديد؟')) {
      state.done = {}; state.day = 1; daySelect.value = '1'; save(); render();
    }
  });
  dlBtn.addEventListener('click', () => {
    drawCert();
    const a = document.createElement('a');
    a.download = `ramadan-certificate-${(state.name || 'kid').replace(/\s+/g, '-')}.png`;
    a.href = certCanvas.toDataURL('image/png');
    a.click();
  });
  shareBtn.addEventListener('click', () => {
    const nm = state.name.trim() || 'بطلنا الصغير';
    const msg = `🌟 ما شاء الله! جمع ${nm} حتى الآن ${countAllStars()} نجمة في جدول رمضان للأطفال على عطارة كنوز الأرض!\nجرّبوه مع أولادكم:\n${location.href}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  });

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawCert);
  render();
})();
