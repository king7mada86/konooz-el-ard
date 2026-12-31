(function () {
  const HIJRI_MONTHS = [
    'محرّم', 'صفر', 'ربيع الأول', 'ربيع الآخر',
    'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان',
    'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'
  ];

  const hijriPartsFmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
    day: 'numeric', month: 'numeric', year: 'numeric'
  });
  const gregArFmt = new Intl.DateTimeFormat('ar-EG', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });
  const hijriArFmt = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });

  function getHijriParts(date) {
    const parts = hijriPartsFmt.formatToParts(date);
    const get = (t) => parseInt((parts.find((p) => p.type === t) || {}).value || '0', 10);
    return { y: get('year'), m: get('month'), d: get('day') };
  }

  function hijriToGreg(hy, hm, hd) {
    // Approximate Gregorian date using standard civil offset, then refine day-by-day with Intl umalqura
    const approxDays = Math.floor((hy - 1) * 354.367 + (hm - 1) * 29.5306 + hd);
    const base = new Date(Date.UTC(622, 6, 16) + approxDays * 86400000);
    const targetKey = hy * 10000 + hm * 100 + hd;
    for (let offset = -5; offset <= 5; offset++) {
      const cand = new Date(base.getTime() + offset * 86400000);
      const p = getHijriParts(cand);
      const k = p.y * 10000 + p.m * 100 + p.d;
      if (k === targetKey) return cand;
    }
    // Broader fallback search
    for (let offset = -20; offset <= 20; offset++) {
      const cand = new Date(base.getTime() + offset * 86400000);
      const p = getHijriParts(cand);
      if (p.y === hy && p.m === hm && p.d === hd) return cand;
    }
    return null;
  }

  // Today banner
  const now = new Date();
  const todayUtc = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  document.getElementById('todayGregText').textContent = gregArFmt.format(now);
  document.getElementById('todayHijriText').textContent = hijriArFmt.format(now);

  // Upcoming occasions dynamically computed from Hijri calendar
  const curH = getHijriParts(todayUtc);
  const OCCASIONS = [
    { icon: '🌙', name: 'بداية شهر رمضان', hm: 9, hd: 1 },
    { icon: '✨', name: 'بداية العشر الأواخر (ليلة القدر)', hm: 9, hd: 21 },
    { icon: '🎉', name: 'عيد الفطر المبارك', hm: 10, hd: 1 },
    { icon: '🤲', name: 'يوم عرفة المبارك', hm: 12, hd: 9 },
    { icon: '🐑', name: 'عيد الأضحى المبارك', hm: 12, hd: 10 },
    { icon: '📅', name: 'رأس السنة الهجرية', hm: 1, hd: 1 },
    { icon: '💚', name: 'ذكرى المولد النبوي الشريف', hm: 3, hd: 12 }
  ];

  const events = OCCASIONS.map((ev) => {
    let gDate = hijriToGreg(curH.y, ev.hm, ev.hd);
    let hy = curH.y;
    if (!gDate || gDate.getTime() < todayUtc.getTime()) {
      hy = curH.y + 1;
      gDate = hijriToGreg(hy, ev.hm, ev.hd);
    }
    const diffDays = gDate ? Math.round((gDate.getTime() - todayUtc.getTime()) / 86400000) : 0;
    return { ...ev, hy, gDate, diffDays };
  }).sort((a, b) => a.diffDays - b.diffDays);

  document.getElementById('eventsGrid').innerHTML = events.map((ev) => {
    const label = ev.diffDays === 0 ? 'اليوم 🎉' : ev.diffDays === 1 ? 'غداً بإذن الله' : `باقي ${ev.diffDays} يوماً`;
    const gTxt = ev.gDate ? gregArFmt.format(ev.gDate) : '—';
    return `<article class="event-card ${ev.hm === 9 && ev.hd === 1 ? 'is-featured' : ''}">
      <div class="event-top">
        <span class="event-icon">${ev.icon}</span>
        <span class="event-days-pill">${label}</span>
      </div>
      <h3>${ev.name} ${ev.hy} هـ</h3>
      <p class="event-sub">${ev.hd} ${HIJRI_MONTHS[ev.hm - 1]} ${ev.hy} هـ</p>
      <p class="event-greg">${gTxt}</p>
    </article>`;
  }).join('');

  // G -> H converter
  const gToHInput = document.getElementById('gToHInput');
  const gToHResult = document.getElementById('gToHResult');
  const isoToday = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  gToHInput.value = isoToday;

  function updateGtoH() {
    if (!gToHInput.value) return;
    const [yy, mm, dd] = gToHInput.value.split('-').map(Number);
    const d = new Date(Date.UTC(yy, mm - 1, dd, 12));
    const p = getHijriParts(d);
    gToHResult.innerHTML = `<strong>${p.d} ${HIJRI_MONTHS[p.m - 1] || ''} ${p.y} هـ</strong><span>${hijriArFmt.format(d)}</span>`;
  }
  gToHInput.addEventListener('input', updateGtoH);
  updateGtoH();

  // H -> G converter
  const hDay = document.getElementById('hDay');
  const hMonth = document.getElementById('hMonth');
  const hYear = document.getElementById('hYear');
  const hToGResult = document.getElementById('hToGResult');
  hMonth.innerHTML = HIJRI_MONTHS.map((m, i) => `<option value="${i + 1}" ${i === 8 ? 'selected' : ''}>${i + 1}. ${m}</option>`).join('');
  hYear.value = curH.y;

  function updateHtoG() {
    const d = Math.max(1, Math.min(30, parseInt(hDay.value, 10) || 1));
    const m = Math.max(1, Math.min(12, parseInt(hMonth.value, 10) || 1));
    const y = Math.max(1350, Math.min(1500, parseInt(hYear.value, 10) || curH.y));
    const gd = hijriToGreg(y, m, d);
    if (gd) {
      hToGResult.innerHTML = `<strong>${gregArFmt.format(gd)}</strong><span>${gd.getUTCFullYear()}/${String(gd.getUTCMonth() + 1).padStart(2, '0')}/${String(gd.getUTCDate()).padStart(2, '0')}</span>`;
    } else {
      hToGResult.innerHTML = `<strong>غير متاح</strong><span>تحقّق من رقم اليوم (بعض الأشهر 29 يوماً)</span>`;
    }
  }
  [hDay, hMonth, hYear].forEach((el) => el.addEventListener('input', updateHtoG));
  updateHtoG();
})();
